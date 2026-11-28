import { registerAs } from '@nestjs/config';

export const storageConfig = registerAs('storage', () => ({
  publicDir: process.env.UPLOAD_PUBLIC_DIR ?? './uploads/public',
  privateDir: process.env.UPLOAD_PRIVATE_DIR ?? './uploads/private',
  maxFileSizeMb: parseInt(process.env.MAX_FILE_SIZE_MB ?? '5', 10),
}));
