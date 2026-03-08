use crate::state::SharedState;
use chrono::Utc;
use rdkafka::message::{Header, OwnedHeaders};
use rdkafka::producer::{FutureProducer, FutureRecord, Producer};
use serde::{Deserialize, Serialize};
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
    compression: String,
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

    let mut producer_config = crate::kafka::create_rdkafka_config(&config);

    // Optimized configuration for compatibility and speed
    producer_config.set("acks", "1");
    producer_config.set("message.timeout.ms", "5000");
    producer_config.set("enable.idempotence", "false");
    producer_config.set("client.id", "connectx-producer");

    if compression != "none" && !compression.is_empty() {
        producer_config.set("compression.type", &compression.to_lowercase());
    }

    let producer: FutureProducer = producer_config
        .create()
        .map_err(|e| format!("Failed to create producer: {}", e))?;

    // Pre-produce check: Verify partition count and metadata
    let metadata = producer
        .client()
        .fetch_metadata(Some(&topic), std::time::Duration::from_secs(5))
        .map_err(|e| format!("Failed to fetch metadata for topic {}: {}", topic, e))?;

    let topic_metadata = metadata
        .topics()
        .iter()
        .find(|t| t.name() == topic)
        .ok_or_else(|| format!("Topic {} not found in metadata", topic))?;

    let partition_count = topic_metadata.partitions().len();
    if let Some(p) = partition {
        if p < 0 || p >= partition_count as i32 {
            println!(
                "✗ Invalid Partition Selected: {} (Topic {} has {} partitions)",
                p, topic, partition_count
            );
            return Err(format!(
                "Invalid partition: Selection {} is out of range. Topic Kafka '{}' only has {} partition(s) (indices 0 to {}).",
                p, topic, partition_count, partition_count - 1
            ));
        }
    }

    // Check if the key is missing for a compacted topic
    if key.as_ref().map_or(true, |k| k.trim().is_empty()) {
        let admin_config = crate::kafka::create_rdkafka_config(&config);
        if let Ok(admin_client) = admin_config
            .create::<rdkafka::admin::AdminClient<rdkafka::client::DefaultClientContext>>()
        {
            let specifier = rdkafka::admin::ResourceSpecifier::Topic(&topic);
            if let Ok(configs_results) = admin_client
                .describe_configs(&[specifier], &rdkafka::admin::AdminOptions::new())
                .await
            {
                if let Some(Ok(resource_config)) = configs_results.into_iter().next() {
                    let cleanup_policy = resource_config
                        .entries
                        .iter()
                        .find(|e| e.name == "cleanup.policy")
                        .and_then(|e| e.value.as_ref());

                    if let Some(policy) = cleanup_policy {
                        if policy.contains("compact") {
                            println!("✗ Missing Key for Compacted Topic: {}", topic);
                            return Err(format!(
                                "Compacted topic '{}' requires a non-empty Message Key. Please provide a key and try again.",
                                topic
                            ));
                        }
                    }
                }
            }
        }
    }

    println!(
        "→ Producing to {} (Total Partitions: {}) | P={:?}, Key={:?}, Headers={}",
        topic,
        partition_count,
        partition,
        key,
        headers.len()
    );

    // Create record.
    let mut record = FutureRecord::to(&topic).payload(&value);

    // Defensive Key handling
    if let Some(ref k) = key {
        if !k.trim().is_empty() {
            record = record.key(k);
        }
    }

    if let Some(p) = partition {
        record = record.partition(p);
    }

    // Defensive Header handling - only attach if non-empty keys exist
    let valid_headers: Vec<&MessageHeader> = headers
        .iter()
        .filter(|h| !h.key.trim().is_empty())
        .collect();

    if !valid_headers.is_empty() {
        let mut rd_headers = OwnedHeaders::new();
        for h in valid_headers {
            rd_headers = rd_headers.insert(Header {
                key: &h.key,
                value: Some(&h.value),
            });
        }
        record = record.headers(rd_headers);
    }

    let produce_future = producer.send(
        record,
        rdkafka::util::Timeout::After(std::time::Duration::from_secs(5)),
    );

    match produce_future.await {
        Ok((p, o)) => {
            println!("✓ Produced Successfully: P={}, O={}", p, o);
            Ok(ProduceResult {
                partition: p,
                offset: o,
                timestamp_ms: Utc::now().timestamp_millis(),
            })
        }
        Err((err, _)) => {
            println!(
                "✗ Produce Failed: {} (Topic: {}, P: {:?})",
                err, topic, partition
            );
            Err(format!("Failed to produce message: {}", err))
        }
    }
}
