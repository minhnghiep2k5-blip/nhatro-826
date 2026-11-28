import { appConfig } from './app.config';
import { databaseConfig } from './database.config';
import { jwtConfig } from './jwt.config';
import { storageConfig } from './storage.config';
import { llmConfig } from './llm.config';
import { mailConfig } from './mail.config';

export const allConfigs = [
  appConfig,
  databaseConfig,
  jwtConfig,
  storageConfig,
  llmConfig,
  mailConfig,
];

export {
  appConfig,
  databaseConfig,
  jwtConfig,
  storageConfig,
  llmConfig,
  mailConfig,
};
