use crate::kafka;
use crate::state::SharedState;
use chrono::Utc;
use rskafka::client::partition::{Compression, UnknownTopicHandling};
use rskafka::record::Record;
use serde::{Deserialize, Serialize};
use std::collections::BTreeMap;
use tauri::{command, State};

#[derive(Debug, Serialize, Deserialize, Clone)]
pub struct MessageHeader {
    pub key: String,
    pub value: String,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct ProduceResult {
    pub partition: i32,
    pub offset: i64,
    pub timestamp_ms: i64,
}

#[command]
pub async fn produce_message(
    state: State<'_, SharedState>,
    cluster_id: String,
    topic: String,
    partition: Option<i32>,
    key: Option<String>,
    value: String,
    headers: Vec<MessageHeader>,
    _compression: String,
) -> Result<ProduceResult, String> {
    let config = {
        let state = state.0.lock().unwrap();
        state
            .clusters
            .iter()
            .find(|c| c.id == cluster_id)
            .cloned()
            .ok_or_else(|| "Cluster not found".to_string())?
    };

    let client = kafka::create_client(&config).await?;
    let target_partition = partition.unwrap_or(0);

    let partition_client = client
        .partition_client(&topic, target_partition, UnknownTopicHandling::Error)
        .await
        .map_err(|e| format!("Failed to get partition client: {}", e))?;

    // Build headers map — rskafka uses BTreeMap<String, Vec<u8>>
    let mut header_map: BTreeMap<String, Vec<u8>> = BTreeMap::new();
    for h in &headers {
        header_map.insert(h.key.clone(), h.value.as_bytes().to_vec());
    }

    let timestamp = Utc::now();
    let record = Record {
        key: key.as_deref().map(|k| k.as_bytes().to_vec()),
        value: Some(value.as_bytes().to_vec()),
        headers: header_map,
        timestamp,
    };

    let offsets = partition_client
        .produce(vec![record], Compression::NoCompression)
        .await
        .map_err(|e| format!("Failed to produce message: {}", e))?;

    let offset = offsets.into_iter().next().unwrap_or(0);

    Ok(ProduceResult {
        partition: target_partition,
        offset,
        timestamp_ms: timestamp.timestamp_millis(),
    })
}
