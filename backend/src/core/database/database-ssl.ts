import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

/** Public trust certificate for this project's Aiven service, never a private key. */
export function databaseSsl(env: NodeJS.ProcessEnv = process.env) {
  if (env.DB_SSL !== 'true') return undefined;
  const inlineCa = env.DB_SSL_CA?.trim();
  const ca = inlineCa
    ? inlineCa.replace(/\\n/g, '\n')
    : readFileSync(
        env.DB_SSL_CA_FILE?.trim() ||
          resolve(__dirname, '../../../assets/certificates/aiven-ca.crt'),
        'utf8',
      );
  return { ca, rejectUnauthorized: true, verifyIdentity: true };
}
