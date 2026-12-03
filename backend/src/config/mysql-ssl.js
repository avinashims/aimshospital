import fs from 'fs';

const RDS_CA_PATH = process.env.DB_SSL_CA || '/etc/ssl/certs/rds-global-bundle.pem';

/** SSL options for mysql2 (RDS and local). */
export function getMysqlSsl() {
  if (process.env.DB_SSL !== 'true') return undefined;

  if (process.env.DB_SSL_REJECT_UNAUTHORIZED === 'false') {
    return { rejectUnauthorized: false };
  }

  if (fs.existsSync(RDS_CA_PATH)) {
    return {
      ca: fs.readFileSync(RDS_CA_PATH),
      rejectUnauthorized: true,
    };
  }

  // Fallback if CA bundle missing (e.g. old image)
  return { rejectUnauthorized: false };
}