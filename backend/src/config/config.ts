import * as fs from 'fs';
import * as path from 'path';

export interface Config {
  ploiApiToken: string;
  ploiServerId: string;
}

function parseShellConfig(configPath: string): Config {
  const configContent = fs.readFileSync(configPath, 'utf-8');

  const ploiApiTokenMatch = configContent.match(/PLOI_API_TOKEN="([^"]+)"/);
  const ploiServerIdMatch = configContent.match(/PLOI_SERVER_ID="([^"]+)"/);

  const ploiApiToken = ploiApiTokenMatch
    ? ploiApiTokenMatch[1]
    : process.env.PLOI_API_TOKEN || '';

  const ploiServerId = ploiServerIdMatch
    ? ploiServerIdMatch[1]
    : process.env.PLOI_SERVER_ID || '';

  if (!ploiApiToken || !ploiServerId) {
    throw new Error('PLOI_API_TOKEN and PLOI_SERVER_ID must be set in migration-config.sh or environment variables');
  }

  return {
    ploiApiToken,
    ploiServerId
  };
}

const migrationConfigPath = path.join(
  __dirname,
  '../../../migration-config.sh'
);

let config: Config;

try {
  config = parseShellConfig(migrationConfigPath);
} catch (error) {
  // Fallback to environment variables if config file not found
  config = {
    ploiApiToken: process.env.PLOI_API_TOKEN || '',
    ploiServerId: process.env.PLOI_SERVER_ID || ''
  };

  if (!config.ploiApiToken || !config.ploiServerId) {
    throw new Error('Could not load configuration. Please ensure migration-config.sh exists or set PLOI_API_TOKEN and PLOI_SERVER_ID environment variables.');
  }
}

export default config;
