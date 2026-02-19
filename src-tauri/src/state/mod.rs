use crate::models::cluster::AppState;
use std::fs;
use std::sync::Mutex;

const STORAGE_FILENAME: &str = ".connectx_clusters.json";

fn get_storage_path() -> std::path::PathBuf {
    dirs::home_dir()
        .unwrap_or_else(|| std::path::PathBuf::from("."))
        .join(STORAGE_FILENAME)
}

pub struct SharedState(pub Mutex<AppState>);

impl SharedState {
    pub fn new() -> Self {
        let path = get_storage_path();
        let state = if path.exists() {
            match fs::read_to_string(&path) {
                Ok(data) => serde_json::from_str(&data).unwrap_or_default(),
                Err(_) => AppState::default(),
            }
        } else {
            AppState::default()
        };
        Self(Mutex::new(state))
    }
}

pub fn save_state(state: &AppState) -> Result<(), String> {
    let data = serde_json::to_string_pretty(state).map_err(|e| e.to_string())?;
    let path = get_storage_path();
    fs::write(path, data).map_err(|e| e.to_string())?;
    Ok(())
}
