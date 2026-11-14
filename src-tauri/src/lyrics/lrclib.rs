use anyhow::Result;
use serde::Deserialize;

use crate::models::LyricSearchResult;

const USER_AGENT: &str = "LiquidLyrics/2.0 (https://scraperdevbd.fun)";
const BASE: &str = "https://lrclib.net/api";

#[derive(Clone, Debug, Default)]
pub struct RawLyrics {
    pub synced: Option<String>,
    pub plain: Option<String>,
    pub instrumental: bool,
    pub source: String,
    pub source_label: String,
}

#[derive(Clone, Debug, Deserialize)]
#[serde(rename_all = "camelCase")]
pub(crate) struct LrclibRecord {
    #[serde(default)]
    id: i64,
    #[serde(default)]
    track_name: String,
    #[serde(default)]
    artist_name: String,
    #[serde(default)]
    album_name: String,
    #[serde(default)]
    duration: f64,
    #[serde(default)]
    instrumental: bool,
    #[serde(default)]
    plain_lyrics: Option<String>,
    #[serde(default)]
    synced_lyrics: Option<String>,
}

fn record_to_raw(record: LrclibRecord) -> RawLyrics {
    RawLyrics {
        synced: record.synced_lyrics,
        plain: record.plain_lyrics,
        instrumental: record.instrumental,
        source: "lrclib".into(),
        source_label: "LRCLIB".into(),
    }
}

pub async fn fetch_exact(
    client: &reqwest::Client,
    title: &str,
    artist: &str,
    album: &str,
    duration_ms: i64,
) -> Result<Option<RawLyrics>> {
    let mut query: Vec<(String, String)> = vec![
        ("track_name".into(), title.to_string()),
        ("artist_name".into(), artist.to_string()),
    ];
    if !album.trim().is_empty() {
        query.push(("album_name".into(), album.trim().to_string()));
    }
    if duration_ms > 0 {
        query.push(("duration".into(), (duration_ms / 1000).to_string()));
    }
    let response = client
        .get(format!("{BASE}/get"))
        .query(&query)
        .header(reqwest::header::USER_AGENT, USER_AGENT)
        .timeout(std::time::Duration::from_secs(12))
        .send()
        .await?;
    if response.status() == reqwest::StatusCode::NOT_FOUND {
        return Ok(None);
    }
    if !response.status().is_success() {
        anyhow::bail!("LRCLIB returned {}", response.status());
    }
    let record: LrclibRecord = response.json().await?;
    if record.synced_lyrics.is_none() && record.plain_lyrics.is_none() && !record.instrumental {
        return Ok(None);
    }
    Ok(Some(record_to_raw(record)))
}

pub async fn search(
    client: &reqwest::Client,
    query: &str,
    title: &str,
    artist: &str,
) -> Result<Vec<LrclibRecord>> {
    let mut params: Vec<(String, String)> = Vec::new();
    if !title.trim().is_empty() {
        params.push(("track_name".into(), title.trim().to_string()));
    }
    if !artist.trim().is_empty() {
        params.push(("artist_name".into(), artist.trim().to_string()));
    }
    if params.is_empty() {
        params.push(("q".into(), query.trim().to_string()));
    }
    let response = client
        .get(format!("{BASE}/search"))
        .query(&params)
        .header(reqwest::header::USER_AGENT, USER_AGENT)
        .timeout(std::time::Duration::from_secs(14))
        .send()
        .await?;
    if !response.status().is_success() {
        anyhow::bail!("LRCLIB search returned {}", response.status());
    }
    let records: Vec<LrclibRecord> = response.json().await?;
    Ok(records)
}

pub async fn search_public(
    client: &reqwest::Client,
    query: &str,
) -> Result<Vec<LyricSearchResult>> {
    let records = search(client, query, "", "").await?;
    Ok(records
        .into_iter()
        .take(20)
        .map(|record| LyricSearchResult {
            id: record.id,
            title: record.track_name,
            artist: record.artist_name,
            album: record.album_name,
            duration_ms: (record.duration * 1000.0) as i64,
            instrumental: record.instrumental,
            has_synced: record.synced_lyrics.is_some(),
            has_plain: record.plain_lyrics.is_some(),
        })
        .collect())
}

pub async fn fetch_best_match(
    client: &reqwest::Client,
    title: &str,
    artist: &str,
    album: &str,
    duration_ms: i64,
) -> Result<Option<RawLyrics>> {
    let exact = fetch_exact(client, title, artist, album, duration_ms).await?;
    let exact_fallback = exact.as_ref().and_then(|raw| {
        if raw.plain.is_some() {
            Some(raw.clone())
        } else {
            None
        }
    });
    if let Some(raw) = exact {
        if raw.synced.is_some() || raw.instrumental {
            return Ok(Some(raw));
        }
    }

    let search_title = crate::lyrics::normalize(title);
    let target_artist = crate::lyrics::normalize(artist);
    let mut records = search(client, "", title, artist).await.unwrap_or_default();
    let mut has_synced_result = records
        .iter()
        .any(|record| record.synced_lyrics.is_some() || record.instrumental);

    if !has_synced_result && (!search_title.is_empty() || !target_artist.is_empty()) {
        if let Ok(extra) = search(client, "", &search_title, &target_artist).await {
            for record in extra {
                if !records.iter().any(|existing| existing.id == record.id) {
                    records.push(record);
                }
            }
        }
        has_synced_result = records
            .iter()
            .any(|record| record.synced_lyrics.is_some() || record.instrumental);
    }

    if !has_synced_result && !search_title.is_empty() {
        let q = if !target_artist.is_empty() {
            format!("{search_title} {target_artist}")
        } else {
            search_title.clone()
        };
        if let Ok(extra) = search(client, &q, "", "").await {
            for record in extra {
                if !records.iter().any(|existing| existing.id == record.id) {
                    records.push(record);
                }
            }
        }
        has_synced_result = records
            .iter()
            .any(|record| record.synced_lyrics.is_some() || record.instrumental);
    }

    if !has_synced_result && !search_title.is_empty() && !artist.trim().is_empty() {
        if let Ok(extra) = search(client, "", &search_title, "").await {
            for record in extra {
                if !records.iter().any(|existing| existing.id == record.id) {
                    records.push(record);
                }
            }
        }
    }

    let target_title = crate::lyrics::normalize(title);
    let target_artist = crate::lyrics::normalize(artist);
    let mut best: Option<(f32, LrclibRecord)> = None;
    let mut best_synced: Option<(f32, LrclibRecord)> = None;
    for record in records {
        let title_score = similarity(&target_title, &crate::lyrics::normalize(&record.track_name));
        let artist_score = artist_similarity(&target_artist, &record.artist_name);
        let mut score = title_score * 0.66 + artist_score * 0.34;
        if !record.album_name.is_empty() && !album.is_empty() {
            let album_score = similarity(
                &crate::lyrics::normalize(album),
                &crate::lyrics::normalize(&record.album_name),
            );
            score = score * 0.9 + album_score * 0.1;
        }
        if duration_ms > 0 && record.duration > 0.0 {
            let diff = (record.duration * 1000.0 - duration_ms as f64).abs();
            if diff < 2500.0 {
                score += 0.08;
            } else if diff > 15_000.0 {
                score -= 0.14;
            }
        }
        let usable =
            record.synced_lyrics.is_some() || record.plain_lyrics.is_some() || record.instrumental;
        if !usable {
            continue;
        }
        let is_synced = record.synced_lyrics.is_some() || record.instrumental;
        let ranked = if is_synced { score + 0.08 } else { score };
        if is_synced
            && best_synced
                .as_ref()
                .map(|(value, _)| ranked > *value)
                .unwrap_or(true)
        {
            best_synced = Some((ranked, record.clone()));
        }
        if best
            .as_ref()
            .map(|(value, _)| ranked > *value)
            .unwrap_or(true)
        {
            best = Some((ranked, record));
        }
    }
    if let Some((score, record)) = best_synced {
        if score >= 0.56 {
            return Ok(Some(record_to_raw(record)));
        }
    }
    match best {
        Some((score, record)) if score >= 0.54 => Ok(Some(record_to_raw(record))),
        _ => Ok(exact_fallback),
    }
}

async fn fetch_by_id_record(client: &reqwest::Client, id: i64) -> Result<Option<LrclibRecord>> {
    let response = client
        .get(format!("{BASE}/get/{id}"))
        .header(reqwest::header::USER_AGENT, USER_AGENT)
        .timeout(std::time::Duration::from_secs(12))
        .send()
        .await?;
    if !response.status().is_success() {
        return Ok(None);
    }
    Ok(Some(response.json().await?))
}

pub async fn fetch_by_id_public(client: &reqwest::Client, id: i64) -> Result<Option<RawLyrics>> {
    match fetch_by_id_record(client, id).await? {
        Some(record) => Ok(Some(record_to_raw(record))),
        None => Ok(None),
    }
}

fn levenshtein(a: &[char], b: &[char]) -> usize {
    let mut previous: Vec<usize> = (0..=b.len()).collect();
    let mut current = vec![0usize; b.len() + 1];
    for (row, a_char) in a.iter().enumerate() {
        current[0] = row + 1;
        for (column, b_char) in b.iter().enumerate() {
            let cost = usize::from(a_char != b_char);
            current[column + 1] = (previous[column + 1] + 1)
                .min(current[column] + 1)
                .min(previous[column] + cost);
        }
        std::mem::swap(&mut previous, &mut current);
    }
    previous[b.len()]
}

pub fn similarity(a: &str, b: &str) -> f32 {
    if a == b {
        return 1.0;
    }
    if a.is_empty() || b.is_empty() {
        return 0.0;
    }
    let a_chars: Vec<char> = a.chars().collect();
    let b_chars: Vec<char> = b.chars().collect();
    let distance = levenshtein(&a_chars, &b_chars);
    let max_len = a_chars.len().max(b_chars.len()) as f32;
    let similarity = 1.0 - distance as f32 / max_len;
    let contains_bonus = if a.contains(b) || b.contains(a) {
        0.08
    } else {
        0.0
    };
    (similarity + contains_bonus).clamp(0.0, 1.0)
}

fn artist_similarity(target: &str, candidate: &str) -> f32 {
    let normalized = crate::lyrics::normalize(candidate);
    if target.is_empty() || normalized.is_empty() {
        return 0.5;
    }
    let mut score = similarity(target, &normalized);
    let target_tokens: Vec<&str> = target.split_whitespace().collect();
    let candidate_tokens: Vec<&str> = normalized.split_whitespace().collect();
    if !target_tokens.is_empty() && !candidate_tokens.is_empty() {
        for part in candidate.split(['&', ',']) {
            let part = crate::lyrics::normalize(part);
            if part.is_empty() {
                continue;
            }
            score = score.max(similarity(target, &part) * 0.97);
        }
        let shared = target_tokens
            .iter()
            .filter(|token| candidate_tokens.contains(token))
            .count();
        let overlap = shared as f32 / target_tokens.len().min(candidate_tokens.len()) as f32;
        score = score.max(overlap);
    }
    score
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn similarity_behaves_sensibly() {
        assert_eq!(similarity("hello", "hello"), 1.0);
        assert!(similarity("hello", "hello world") > 0.5);
        assert!(similarity("abc", "xyz") < 0.2);
        assert!(similarity("abc", "cba") < 0.7);
        assert!(similarity("the weeknd", "weeknd") > 0.6);
    }

    #[test]
    fn artist_matching_handles_collaborators() {
        assert!(artist_similarity("the weeknd", "The Weeknd, Ariana Grande") > 0.8);
        assert!(artist_similarity("arijit singh", "Arijit Singh") > 0.95);
    }
}
