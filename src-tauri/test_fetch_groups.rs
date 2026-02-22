use rdkafka::consumer::{BaseConsumer, Consumer};
use std::time::Duration;
use rdkafka::ClientConfig;

fn main() {
    let mut config = ClientConfig::new();
    config.set("bootstrap.servers", "localhost:9092"); // Use simple logic
    config.set("group.id", "test");
    
    let consumer: BaseConsumer = config.create().unwrap();
    match consumer.fetch_group_list(None, Duration::from_secs(5)) {
        Ok(g) => println!("Groups: {}", g.groups().len()),
        Err(e) => println!("Error: {:?}", e),
    }
}
