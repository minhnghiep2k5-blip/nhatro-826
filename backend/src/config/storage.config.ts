import { registerAs } from '@nestjs/config';

export const storageConfig = registerAs('storage', () => ({
  provider: process.env.STORAGE_PROVIDER ?? 'local',
  supabaseUrl: process.env.SUPABASE_URL ?? '',
  supabaseKey: process.env.SUPABASE_SECRET_KEY ?? '',
  publicBucket: process.env.SUPABASE_PUBLIC_BUCKET ?? 'nhatro-public',
  privateBucket: process.env.SUPABASE_PRIVATE_BUCKET ?? 'nhatro-private',
  publicDir: process.env.UPLOAD_PUBLIC_DIR ?? './uploads/public',
  privateDir: process.env.UPLOAD_PRIVATE_DIR ?? './uploads/private',
  maxFileSizeMb: parseInt(process.env.MAX_FILE_SIZE_MB ?? '5', 10),
}));
