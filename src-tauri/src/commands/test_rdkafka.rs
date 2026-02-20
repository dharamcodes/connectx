use crate::models::cluster_metadata::{ClusterMetadata, ClusterMode, ClusterState};
use crate::state::SharedState;
use tauri::State;
use rdkafka::consumer::{BaseConsumer, Consumer};
use rdkafka::config::ClientConfig;
use std::time::Duration;

pub async fn check_rdkafka(state: State<'_, SharedState>, cluster_id: String) {
    let config = {
        let state = state.0.lock().unwrap();
        state
            .clusters
            .iter()
            .find(|c| c.id == cluster_id)
            .cloned()
            .unwrap()
    };
    
    let rd_config = crate::kafka::create_rdkafka_config(&config);
    let consumer: BaseConsumer = rd_config.create().unwrap();
    
    let metadata = consumer.fetch_metadata(None, Duration::from_secs(5)).unwrap();
    let mut off = 0;
    let mut ur = 0;
    
    for t in metadata.topics() {
        for p in t.partitions() {
            if p.leader() < 0 { off += 1; }
            if p.isr().len() < p.replicas().len() { ur += 1; }
        }
    }
}
