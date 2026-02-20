export interface Cluster {
    id: string;
    name: string;
    bootstrap_servers: string;
    environment: string;
    security_protocol: 'Plaintext' | 'Ssl' | 'SaslPlaintext' | 'SaslSsl';
    auth: {
        SaslPlain?: { username: string; password: string };
        SaslScram512?: { username: string; password: string };
    } | 'None';
    color?: string;
}

export const ENVIRONMENTS = ['Dev', 'Staging', 'Prod', 'UAT', 'DR', 'Local'];
export const PROTOCOLS = ['Plaintext', 'Ssl', 'SaslPlaintext', 'SaslSsl'];
export const SASL_MECHANISMS = [
    { value: 'SaslScram512', label: 'SCRAM-SHA-512' },
    { value: 'SaslPlain', label: 'PLAIN' }
];

export const INITIAL_FORM_STATE = {
    name: '',
    env: 'Dev',
    bootstrap: '',
    protocol: 'Plaintext' as const,
    tabIndex: 0,
    saslMech: 'SaslScram512',
    saslUser: '',
    saslPass: '',
};
