use crate::models::cluster::ClusterConfig;
use crate::state::{save_state, SharedState};
use tauri::State;

#[tauri::command]
pub fn get_clusters(state: State<'_, SharedState>) -> Vec<ClusterConfig> {
    let state = state.0.lock().unwrap();
    state.clusters.clone()
}

#[tauri::command]
pub fn add_cluster(state: State<'_, SharedState>, config: ClusterConfig) -> Result<(), String> {
    let mut state = state.0.lock().unwrap();
    state.clusters.push(config);
    save_state(&state)
}

#[tauri::command]
pub fn delete_cluster(state: State<'_, SharedState>, id: String) -> Result<(), String> {
    println!("Backend: Deleting cluster with ID: '{}'", id);
    let mut state = state.0.lock().unwrap();
    let initial_len = state.clusters.len();
    state.clusters.retain(|c| {
        let match_found = c.id != id;
        if !match_found {
            println!("Backend: Found match for ID: {}", id);
        }
        match_found
    });
    if state.clusters.len() == initial_len {
        println!("Backend: No cluster found with ID: {}", id);
    } else {
        println!(
            "Backend: Cluster removed. New count: {}",
            state.clusters.len()
        );
    }
    save_state(&state)
}

#[tauri::command]
pub fn edit_cluster(state: State<'_, SharedState>, config: ClusterConfig) -> Result<(), String> {
    let mut state = state.0.lock().unwrap();
    if let Some(index) = state.clusters.iter().position(|c| c.id == config.id) {
        state.clusters[index] = config;
        save_state(&state)
    } else {
        Err("Cluster not found".to_string())
    }
}

#[tauri::command]
pub async fn connect_cluster(state: State<'_, SharedState>, id: String) -> Result<String, String> {
    let config = {
        let state = state.0.lock().unwrap();
        state
            .clusters
            .iter()
            .find(|c| c.id == id)
            .cloned()
            .ok_or_else(|| "Cluster not found".to_string())?
    };

    crate::kafka::test_connection(&config).await
}
