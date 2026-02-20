use tauri::{command, State};
use crate::state::SharedState;

#[command]
pub async fn test_deserialize(
    state: State<'_, SharedState>,
    cluster_id: String,
    requests: Vec<crate::commands::consumer_commands::FetchRequest>,
    max_bytes: i32,
) -> Result<(), String> {
    println!("Deserialized successfully");
    Ok(())
}
