import { HttpStatus, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as fs from 'node:fs/promises';
import * as path from 'node:path';
import { randomUUID } from 'node:crypto';
import sharp from 'sharp';
import { ERROR_CODES } from '../../shared/constants/error-codes';
import { AppException } from '../../shared/exceptions/app.exception';

const ALLOWED_IMAGE_MIMES = new Set(['image/jpeg', 'image/png', 'image/webp']);

@Injectable()
export class StorageService {
  private readonly publicDir: string;
  private readonly privateDir: string;
  private readonly maxFileSizeBytes: number;

  constructor(private readonly config: ConfigService) {
    this.publicDir = path.resolve(
      this.config.get<string>('storage.publicDir', './uploads/public'),
    );
    this.privateDir = path.resolve(
      this.config.get<string>('storage.privateDir', './uploads/private'),
    );
    this.maxFileSizeBytes =
      this.config.get<number>('storage.maxFileSizeMb', 5) * 1024 * 1024;
  }

  validateImageFile(file: Express.Multer.File | undefined): void {
    if (!file) {
      throw new AppException(
        ERROR_CODES.FILE_003,
        HttpStatus.BAD_REQUEST,
        'Vui lòng chọn tệp hình ảnh',
      );
    }
    if (!ALLOWED_IMAGE_MIMES.has(file.mimetype)) {
      throw new AppException(
        ERROR_CODES.FILE_001,
        HttpStatus.BAD_REQUEST,
        'Chỉ hỗ trợ định dạng ảnh JPEG, PNG hoặc WebP',
      );
    }
    if (file.size > this.maxFileSizeBytes) {
      throw new AppException(
        ERROR_CODES.FILE_002,
        HttpStatus.PAYLOAD_TOO_LARGE,
        'Kích thước ảnh vượt quá giới hạn cho phép',
      );
    }
  }

  async savePublicImage(
    file: Express.Multer.File,
    subFolder: string,
    maxWidth = 1600,
  ): Promise<string> {
    this.validateImageFile(file);
    if (this.config.get('storage.provider') === 'supabase') {
      return this.saveRemote(file, subFolder, maxWidth, true);
    }
    const targetDir = path.join(this.publicDir, subFolder);
    await fs.mkdir(targetDir, { recursive: true });

    const fileName = `${randomUUID()}.webp`;
    const filePath = path.join(targetDir, fileName);

    await sharp(file.buffer)
      .rotate()
      .resize({ width: maxWidth, withoutEnlargement: true })
      .webp({ quality: 82 })
      .toFile(filePath);

    return `/uploads/${subFolder}/${fileName}`.replace(/\\/g, '/');
  }

  async savePrivateImage(
    file: Express.Multer.File,
    subFolder: string,
    maxWidth = 1600,
  ): Promise<string> {
    this.validateImageFile(file);
    if (this.config.get('storage.provider') === 'supabase') {
      return this.saveRemote(file, subFolder, maxWidth, false);
    }
    const targetDir = path.join(this.privateDir, subFolder);
    await fs.mkdir(targetDir, { recursive: true });

    const fileName = `${randomUUID()}.webp`;
    const filePath = path.join(targetDir, fileName);

    await sharp(file.buffer)
      .rotate()
      .resize({ width: maxWidth, withoutEnlargement: true })
      .webp({ quality: 85 })
      .toFile(filePath);

    return `${subFolder}/${fileName}`.replace(/\\/g, '/');
  }

  private remoteConfig() {
    const url = new URL(this.config.get<string>('storage.supabaseUrl', ''));
    const key = this.config.get<string>('storage.supabaseKey', '');
    if (
      url.protocol !== 'https:' ||
      !url.hostname.endsWith('.supabase.co') ||
      !key
    ) {
      throw new Error('Invalid Supabase storage configuration');
    }
    return {
      origin: url.origin,
      headers: { apikey: key, Authorization: `Bearer ${key}` },
    };
  }

  private async remoteRequest(route: string, init: RequestInit = {}) {
    const { origin, headers } = this.remoteConfig();
    const response = await fetch(`${origin}/storage/v1/${route}`, {
      ...init,
      headers: { ...headers, ...init.headers },
      signal: AbortSignal.timeout(20000),
    });
    if (!response.ok) {
      throw new AppException(
        ERROR_CODES.FILE_003,
        HttpStatus.BAD_GATEWAY,
        'Không thể truy cập kho ảnh, vui lòng thử lại',
      );
    }
    return response;
  }

  private objectRoute(bucket: string, name: string) {
    if (
      !name ||
      name.split('/').some((part) => !part || part === '.' || part === '..') ||
      name.includes('\\')
    ) {
      throw new AppException(
        ERROR_CODES.FILE_003,
        HttpStatus.NOT_FOUND,
        'Không tìm thấy tệp tin',
      );
    }
    return `${encodeURIComponent(bucket)}/${name.split('/').map(encodeURIComponent).join('/')}`;
  }

  private async saveRemote(
    file: Express.Multer.File,
    folder: string,
    width: number,
    isPublic: boolean,
  ) {
    const bucket = this.config.get<string>(
      isPublic ? 'storage.publicBucket' : 'storage.privateBucket',
      isPublic ? 'nhatro-public' : 'nhatro-private',
    );
    // Verify privacy before each private upload; never put a document in a public bucket.
    if (!isPublic) {
      const info = (await (
        await this.remoteRequest(`bucket/${encodeURIComponent(bucket)}`)
      ).json()) as { public?: boolean };
      if (info.public !== false)
        throw new AppException(
          ERROR_CODES.FILE_003,
          HttpStatus.SERVICE_UNAVAILABLE,
          'Kho hồ sơ phải ở chế độ riêng tư',
        );
    }
    const name = `${folder}/${randomUUID()}.webp`;
    const route = this.objectRoute(bucket, name);
    const buffer = await sharp(file.buffer)
      .rotate()
      .resize({ width, withoutEnlargement: true })
      .webp({ quality: isPublic ? 82 : 85 })
      .toBuffer();
    await this.remoteRequest(`object/${route}`, {
      method: 'POST',
      headers: { 'Content-Type': 'image/webp', 'x-upsert': 'false' },
      body: new Uint8Array(buffer),
    });
    return isPublic
      ? `${this.remoteConfig().origin}/storage/v1/object/public/${route}`
      : `supabase:${name}`;
  }

  async readPrivateImage(reference: string): Promise<Buffer> {
    if (reference.startsWith('supabase:')) {
      const bucket = this.config.get<string>(
        'storage.privateBucket',
        'nhatro-private',
      );
      const route = this.objectRoute(
        bucket,
        reference.slice('supabase:'.length),
      );
      return Buffer.from(
        await (
          await this.remoteRequest(`object/authenticated/${route}`)
        ).arrayBuffer(),
      );
    }
    try {
      return await fs.readFile(this.resolvePrivateFilePath(reference));
    } catch {
      throw new AppException(
        ERROR_CODES.FILE_003,
        HttpStatus.NOT_FOUND,
        'Không tìm thấy tệp ảnh',
      );
    }
  }

  resolvePrivateFilePath(relativePath: string): string {
    const resolved = path.resolve(this.privateDir, relativePath);
    if (!resolved.startsWith(this.privateDir + path.sep)) {
      throw new AppException(
        ERROR_CODES.FILE_003,
        HttpStatus.NOT_FOUND,
        'Không tìm thấy tệp tin',
      );
    }
    return resolved;
  }
}
