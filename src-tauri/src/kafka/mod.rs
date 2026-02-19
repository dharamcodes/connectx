use crate::models::cluster::ClusterConfig;
use rskafka::client::{Client, ClientBuilder};

pub async fn create_client(cluster: &ClusterConfig) -> Result<Client, String> {
    let brokers: Vec<String> = cluster
        .bootstrap_servers
        .split(',')
        .map(|s| s.trim().to_string())
        .collect();

    let builder = ClientBuilder::new(brokers);

    // TODO: Add complex SASL/SSL logic here for rskafka.
    builder
        .build()
        .await
        .map_err(|e| format!("Failed to create client: {}", e))
}

pub async fn test_connection(cluster: &ClusterConfig) -> Result<String, String> {
    let client = create_client(cluster).await?;
    let topics = client
        .list_topics()
        .await
        .map_err(|e| format!("Failed to list topics: {}", e))?;

    Ok(format!("Connected! Found {} topics.", topics.len()))
}
