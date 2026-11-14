use parking_lot::Mutex;
use std::fs::{create_dir_all, OpenOptions};
use std::io::Write;
use std::path::{Path, PathBuf};

static LOG_FILE: Mutex<Option<PathBuf>> = Mutex::new(None);

pub fn init(dir: &Path) {
    let logs = dir.join("logs");
    create_dir_all(&logs).ok();
    let path = logs.join("liquidlyrics.log");
    *LOG_FILE.lock() = Some(path);
}

pub fn write(level: &str, message: &str) {
    let line = format!("[{}] [{}] {}\n", chrono_like_now(), level, message);
    if cfg!(debug_assertions) {
        print!("{line}");
    }
    if let Some(path) = LOG_FILE.lock().as_ref() {
        if let Ok(mut file) = OpenOptions::new().create(true).append(true).open(path) {
            let _ = file.write_all(line.as_bytes());
        }
    }
}

fn chrono_like_now() -> String {
    let now = std::time::SystemTime::now()
        .duration_since(std::time::UNIX_EPOCH)
        .unwrap_or_default();
    let secs = now.as_secs();
    format!("{secs}.{:03}", now.subsec_millis())
}

pub fn info(message: impl AsRef<str>) {
    write("INFO", message.as_ref());
}

pub fn warn(message: impl AsRef<str>) {
    write("WARN", message.as_ref());
}

pub fn error(message: impl AsRef<str>) {
    write("ERROR", message.as_ref());
}

pub fn log_path() -> Option<PathBuf> {
    LOG_FILE.lock().clone()
}
