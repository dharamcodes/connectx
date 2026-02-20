use rskafka::metadata::Topic;
pub fn test_partitions(t: &Topic) {
    let _l = t.partitions[0].leader;
    let _r = &t.partitions[0].replicas;
    let _i = &t.partitions[0].isr;
}
