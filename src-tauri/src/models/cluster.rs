use serde::{Deserialize, Serialize};

#[derive(Debug, Serialize, Deserialize, Clone)]
pub enum KafkaAuth {
    None,
    SaslPlain { username: String, password: String },
    SaslScram512 { username: String, password: String },
}

#[derive(Debug, Serialize, Deserialize, Clone)]
pub enum KafkaSecurity {
    Plaintext,
    Ssl,
    SaslPlaintext,
    SaslSsl,
}

#[derive(Debug, Serialize, Deserialize, Clone)]
pub struct ClusterConfig {
    pub id: String,
    pub name: String,
    pub bootstrap_servers: String,
    pub security_protocol: KafkaSecurity,
    pub auth: KafkaAuth,
    pub environment: String,
    pub color: Option<String>,
}

#[derive(Debug, Serialize, Deserialize, Default)]
pub struct AppState {
    pub clusters: Vec<ClusterConfig>,
}
