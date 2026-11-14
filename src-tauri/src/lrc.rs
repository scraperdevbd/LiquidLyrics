use crate::models::{LyricLine, LyricsDoc, WordTiming};

#[derive(Clone, Debug, Default)]
pub struct ParsedLrc {
    pub lines: Vec<LyricLine>,
    pub plain: Option<String>,
    pub synced: bool,
    pub offset_ms: i32,
    pub title: Option<String>,
    pub artist: Option<String>,
    pub album: Option<String>,
}

fn parse_timestamp(value: &str) -> Option<i64> {
    let parts: Vec<&str> = value.split(':').collect();
    if parts.len() < 2 || parts.len() > 3 {
        return None;
    }
    let mut total_ms: i64 = 0;
    for (index, part) in parts.iter().enumerate() {
        if index == parts.len() - 1 {
            let seconds: f64 = part.trim().replace(',', ".").parse().ok()?;
            total_ms += (seconds * 1000.0).round() as i64;
        } else {
            let minutes: i64 = part.trim().parse().ok()?;
            if index == 0 && parts.len() == 3 {
                total_ms += minutes * 3_600_000;
            } else {
                total_ms += minutes * 60_000;
            }
        }
    }
    if total_ms < 0 {
        None
    } else {
        Some(total_ms)
    }
}

fn extract_leading_tags(line: &str) -> (Vec<(String, String)>, String) {
    let mut tags = Vec::new();
    let mut rest = line.trim_start();
    while let Some(stripped) = rest.strip_prefix('[') {
        let Some(end) = stripped.find(']') else { break };
        let inner = &stripped[..end];
        if let Some(stamp) = parse_timestamp(inner) {
            tags.push(("__ts".to_string(), stamp.to_string()));
        } else if let Some((key, value)) = inner.split_once(':') {
            tags.push((key.trim().to_string(), value.trim().to_string()));
        } else {
            break;
        }
        rest = &stripped[end + 1..];
        rest = rest.trim_start();
    }
    (tags, rest.to_string())
}

fn extract_words(text: &str, line_end: i64) -> (String, Option<Vec<WordTiming>>) {
    if !text.contains('<') {
        return (text.trim().to_string(), None);
    }
    let mut words: Vec<WordTiming> = Vec::new();
    let mut plain = String::new();
    let mut cursor = 0usize;
    let mut pending_time: Option<i64> = None;
    let chars: Vec<char> = text.chars().collect();
    let mut i = 0usize;
    while i < chars.len() {
        if chars[i] == '<' {
            if let Some(close_rel) = chars[i + 1..].iter().position(|c| *c == '>') {
                let close = i + 1 + close_rel;
                let inner: String = chars[i + 1..close].iter().collect();
                if let Some(time) = parse_timestamp(&inner) {
                    if let Some(start) = pending_time {
                        let fragment: String = chars[cursor..i].iter().collect();
                        if !fragment.trim().is_empty() {
                            words.push(WordTiming {
                                start_ms: start,
                                end_ms: line_end,
                                text: fragment.trim().to_string(),
                            });
                        }
                    }
                    pending_time = Some(time);
                    cursor = close + 1;
                    i = close + 1;
                    continue;
                }
            }
        }
        i += 1;
    }
    let tail: String = chars[cursor..].iter().collect();
    if let Some(start) = pending_time {
        if !tail.trim().is_empty() {
            words.push(WordTiming {
                start_ms: start,
                end_ms: line_end,
                text: tail.trim().to_string(),
            });
        }
    }
    let cleaned = text
        .split('<')
        .enumerate()
        .map(|(index, part)| {
            if index == 0 {
                part.to_string()
            } else {
                match part.find('>') {
                    Some(close) => part[close + 1..].to_string(),
                    None => part.to_string(),
                }
            }
        })
        .collect::<String>();
    plain.push_str(cleaned.trim());
    for index in 0..words.len() {
        if index + 1 < words.len() {
            words[index].end_ms = words[index + 1].start_ms;
        }
    }
    (plain, if words.is_empty() { None } else { Some(words) })
}

pub fn parse_lrc(text: &str) -> ParsedLrc {
    let mut timed: Vec<LyricLine> = Vec::new();
    let mut plain_lines: Vec<String> = Vec::new();
    let mut offset_ms: i32 = 0;
    let mut title = None;
    let mut artist = None;
    let mut album = None;

    for raw in text.lines() {
        let raw = raw.trim_end_matches(['\r', '\n']);
        if raw.trim().is_empty() {
            continue;
        }
        let (tags, rest) = extract_leading_tags(raw);
        let mut stamps: Vec<i64> = Vec::new();
        for (key, value) in &tags {
            let lower = key.to_ascii_lowercase();
            if lower == "__ts" {
                if let Ok(stamp) = value.parse::<i64>() {
                    stamps.push(stamp);
                }
            } else if let Some(parsed) = parse_timestamp(value) {
                stamps.push(parsed);
            } else {
                match lower.as_str() {
                    "offset" => {
                        offset_ms = value.trim().parse::<i32>().unwrap_or(0);
                    }
                    "ti" => title = Some(value.clone()),
                    "ar" => artist = Some(value.clone()),
                    "al" => album = Some(value.clone()),
                    _ => {}
                }
            }
        }
        if stamps.is_empty() {
            if tags.is_empty() && !rest.trim().is_empty() {
                plain_lines.push(rest.trim().to_string());
            }
            continue;
        }
        if rest.trim().is_empty() {
            continue;
        }
        for stamp in stamps {
            timed.push(LyricLine {
                start_ms: stamp,
                end_ms: 0,
                text: rest.trim().to_string(),
                words: None,
            });
        }
    }

    timed.sort_by_key(|line| line.start_ms);
    for index in 0..timed.len() {
        let end = if index + 1 < timed.len() {
            timed[index + 1].start_ms
        } else {
            timed[index].start_ms + 6_000
        };
        timed[index].end_ms = end.max(timed[index].start_ms + 500);
    }
    for line in &mut timed {
        let (plain, words) = extract_words(&line.text, line.end_ms);
        line.text = plain;
        line.words = words;
    }
    if offset_ms != 0 {
        for line in &mut timed {
            line.start_ms += offset_ms as i64;
            line.end_ms += offset_ms as i64;
            if let Some(words) = &mut line.words {
                for word in words {
                    word.start_ms += offset_ms as i64;
                    word.end_ms += offset_ms as i64;
                }
            }
        }
    }

    let synced = !timed.is_empty();
    let plain = if plain_lines.is_empty() {
        if synced {
            Some(
                timed
                    .iter()
                    .map(|line| line.text.clone())
                    .collect::<Vec<_>>()
                    .join("\n"),
            )
        } else {
            None
        }
    } else {
        Some(plain_lines.join("\n"))
    };

    ParsedLrc {
        lines: timed,
        plain,
        synced,
        offset_ms,
        title,
        artist,
        album,
    }
}

#[allow(clippy::too_many_arguments)]
pub fn doc_from_parsed(
    parsed: ParsedLrc,
    track_key: &str,
    title: &str,
    artist: &str,
    album: &str,
    source: &str,
    source_label: &str,
    instrumental: bool,
    imported: bool,
) -> LyricsDoc {
    let title = if title.trim().is_empty() {
        parsed.title.clone().unwrap_or_default()
    } else {
        title.to_string()
    };
    let artist = if artist.trim().is_empty() {
        parsed.artist.clone().unwrap_or_default()
    } else {
        artist.to_string()
    };
    let album = if album.trim().is_empty() {
        parsed.album.clone().unwrap_or_default()
    } else {
        album.to_string()
    };
    LyricsDoc {
        track_key: track_key.to_string(),
        title,
        artist,
        album,
        synced: parsed.synced,
        source: source.to_string(),
        source_label: source_label.to_string(),
        lines: parsed.lines,
        plain: parsed.plain,
        offset_ms: parsed.offset_ms,
        instrumental,
        imported,
    }
}

pub fn doc_from_plain(
    plain: &str,
    track_key: &str,
    title: &str,
    artist: &str,
    album: &str,
    source: &str,
    source_label: &str,
) -> LyricsDoc {
    LyricsDoc {
        track_key: track_key.to_string(),
        title: title.to_string(),
        artist: artist.to_string(),
        album: album.to_string(),
        synced: false,
        source: source.to_string(),
        source_label: source_label.to_string(),
        lines: Vec::new(),
        plain: Some(plain.to_string()),
        offset_ms: 0,
        instrumental: false,
        imported: source == "local",
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn parses_basic_timestamps() {
        let parsed = parse_lrc("[ti:Test]\n[00:01.50]First line\n[00:05.000]Second line\n");
        assert!(parsed.synced);
        assert_eq!(parsed.title.as_deref(), Some("Test"));
        assert_eq!(parsed.lines.len(), 2);
        assert_eq!(parsed.lines[0].start_ms, 1500);
        assert_eq!(parsed.lines[1].start_ms, 5000);
        assert_eq!(parsed.lines[0].end_ms, 5000);
    }

    #[test]
    fn supports_multiple_timestamps_on_one_line() {
        let parsed = parse_lrc("[00:10.00][00:20.00]Repeated\n");
        assert_eq!(parsed.lines.len(), 2);
        assert_eq!(parsed.lines[1].start_ms, 20000);
    }

    #[test]
    fn parses_enhanced_word_timings() {
        let parsed = parse_lrc("[00:05.00]<00:05.00>Hello <00:05.40>world\n");
        assert_eq!(parsed.lines.len(), 1);
        let words = parsed.lines[0].words.as_ref().unwrap();
        assert_eq!(words.len(), 2);
        assert_eq!(words[0].text, "Hello");
        assert_eq!(words[1].start_ms, 5400);
        assert_eq!(parsed.lines[0].text, "Hello world");
    }

    #[test]
    fn falls_back_to_plain_text() {
        let parsed = parse_lrc("Just a line\nAnother line\n");
        assert!(!parsed.synced);
        assert_eq!(parsed.plain.as_deref(), Some("Just a line\nAnother line"));
    }

    #[test]
    fn applies_offset_tag() {
        let parsed = parse_lrc("[offset:500]\n[00:01.00]Hi\n");
        assert_eq!(parsed.lines[0].start_ms, 1500);
    }

    #[test]
    fn line_lookup_respects_offset() {
        let mut doc = LyricsDoc::default();
        doc.synced = true;
        doc.lines = vec![
            LyricLine {
                start_ms: 1000,
                end_ms: 2000,
                text: "a".into(),
                words: None,
            },
            LyricLine {
                start_ms: 3000,
                end_ms: 4000,
                text: "b".into(),
                words: None,
            },
        ];
        assert_eq!(doc.line_at(2500, 0), Some(0));
        assert_eq!(doc.line_at(2500, 1000), Some(0));
        assert_eq!(doc.line_at(3500, 1000), Some(0));
        assert_eq!(doc.line_at(4000, 1000), Some(1));
        assert_eq!(doc.line_at(500, -1000), Some(0));
    }
}
