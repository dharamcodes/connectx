mod commands;
mod kafka;
mod models;
mod state;

use crate::state::SharedState;

// Learn more about Tauri commands at https://tauri.app/develop/calling-rust/
#[tauri::command]
fn greet(name: &str) -> String {
    format!("Hello, {}! You've been greeted from Rust!", name)
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .manage(SharedState::new())
        .plugin(tauri_plugin_opener::init())
        .invoke_handler(tauri::generate_handler![
            greet,
            commands::cluster_commands::get_clusters,
            commands::cluster_commands::add_cluster,
            commands::cluster_commands::delete_cluster,
            commands::cluster_commands::edit_cluster,
            commands::topic_commands::get_topics,
            commands::topic_commands::create_topic,
            commands::topic_commands::delete_topic,
            commands::topic_commands::get_topic_configs,
            commands::topic_commands::update_topic_configs,
            commands::metadata_commands::get_cluster_metadata,
            commands::cluster_commands::connect_cluster,
            commands::metrics_commands::get_cluster_metrics
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
