# Public database CA

`aiven-ca.crt` is the public CA certificate supplied by the project owner for
the existing Aiven database. It contains no private key or account credential.
The Docker image already copies `assets/`, so the same certificate is available
to the compiled backend without a manual Render environment change.

When `DB_SSL=true`, runtime, migration CLI and db:create use certificate
verification. `DB_SSL_CA` (PEM, including escaped newlines) overrides
`DB_SSL_CA_FILE`, which overrides this bundled certificate. Missing configured
files fail startup; verification is never silently disabled. Local non-TLS
MySQL continues to use `DB_SSL=false`.

For another database or CA rotation, provide that database's trusted public CA
and test connectivity before deploying. Do not replace this file with a private
key. The certificate expiry is not a service availability guarantee.
