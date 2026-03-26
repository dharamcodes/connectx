mod commands;
mod kafka;
mod models;
mod state;

use crate::state::SharedState;
use std::sync::atomic::{AtomicBool, Ordering};
use std::sync::Arc;

// Learn more about Tauri commands at https://tauri.app/develop/calling-rust/
#[tauri::command]
fn greet(name: &str) -> String {
    format!("Hello, {}! You've been greeted from Rust!", name)
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    let shutdown_flag = Arc::new(AtomicBool::new(false));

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
            commands::metrics_commands::get_cluster_metrics,
            commands::producer_commands::produce_message,
            commands::consumer_commands::get_consumer_groups,
            commands::consumer_commands::fetch_messages,
            commands::consumer_commands::get_topic_offsets,
            commands::consumer_commands::create_consumer_group,
            commands::consumer_commands::delete_consumer_group,
            commands::consumer_commands::get_topic_stats
        ])
        .on_window_event({
            let shutdown_flag = shutdown_flag.clone();
            move |_window, event| {
                if let tauri::WindowEvent::CloseRequested { .. } = event {
                    println!("[ConnectX] Window close requested — shutting down all processes...");
                    shutdown_flag.store(true, Ordering::SeqCst);

                    // Force-exit the process to ensure all threads (Tokio, rdkafka, rskafka) are terminated.
                    // Without this, background Kafka client threads (librdkafka poll loops, rskafka connections)
                    // can keep the process alive indefinitely after the window closes.
                    println!("[ConnectX] Terminating process.");
                    std::process::exit(0);
                }
            }
        })
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
