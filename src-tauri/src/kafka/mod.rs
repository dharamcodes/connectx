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

pub fn create_rdkafka_config(cluster: &ClusterConfig) -> rdkafka::config::ClientConfig {
    let mut config = rdkafka::config::ClientConfig::new();
    config.set("bootstrap.servers", &cluster.bootstrap_servers);

    match cluster.security_protocol {
        crate::models::cluster::KafkaSecurity::Plaintext => {
            config.set("security.protocol", "plaintext")
        }
        crate::models::cluster::KafkaSecurity::Ssl => config.set("security.protocol", "ssl"),
        crate::models::cluster::KafkaSecurity::SaslPlaintext => {
            config.set("security.protocol", "sasl_plaintext")
        }
        crate::models::cluster::KafkaSecurity::SaslSsl => {
            config.set("security.protocol", "sasl_ssl")
        }
    };

    match &cluster.auth {
        crate::models::cluster::KafkaAuth::None => {}
        crate::models::cluster::KafkaAuth::SaslPlain { username, password } => {
            config.set("sasl.mechanism", "PLAIN");
            config.set("sasl.username", username);
            config.set("sasl.password", password);
        }
        crate::models::cluster::KafkaAuth::SaslScram512 { username, password } => {
            config.set("sasl.mechanism", "SCRAM-SHA-512");
            config.set("sasl.username", username);
            config.set("sasl.password", password);
        }
    }

    config
}

pub async fn test_connection(cluster: &ClusterConfig) -> Result<String, String> {
    let client = create_client(cluster).await?;
    let topics = client
        .list_topics()
        .await
        .map_err(|e| format!("Failed to list topics: {}", e))?;

    Ok(format!("Connected! Found {} topics.", topics.len()))
}
