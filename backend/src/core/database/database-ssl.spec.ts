import { databaseSsl } from './database-ssl';

describe('databaseSsl', () => {
  it('does not read certificates for non-TLS local connections', () => {
    expect(
      databaseSsl({ DB_SSL: 'false', DB_SSL_CA_FILE: 'missing' }),
    ).toBeUndefined();
  });
  it('enables verification with the bundled public CA', () => {
    const options = databaseSsl({ DB_SSL: 'true' });
    expect(options?.rejectUnauthorized).toBe(true);
    expect(options?.verifyIdentity).toBe(true);
    expect(options?.ca).toContain('BEGIN CERTIFICATE');
    expect(options?.ca).not.toContain('PRIVATE KEY');
  });
  it('prefers inline CA and converts escaped newlines', () => {
    expect(
      databaseSsl({
        DB_SSL: 'true',
        DB_SSL_CA: 'a\\nb',
        DB_SSL_CA_FILE: 'missing',
      }),
    ).toEqual({ ca: 'a\nb', rejectUnauthorized: true, verifyIdentity: true });
  });
  it('fails closed on a missing explicit certificate file', () => {
    expect(() =>
      databaseSsl({ DB_SSL: 'true', DB_SSL_CA_FILE: 'missing-ca-file' }),
    ).toThrow();
  });
});
