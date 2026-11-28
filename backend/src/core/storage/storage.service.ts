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

  resolvePrivateFilePath(relativePath: string): string {
    const resolved = path.resolve(this.privateDir, relativePath);
    if (!resolved.startsWith(this.privateDir)) {
      throw new AppException(
        ERROR_CODES.FILE_003,
        HttpStatus.NOT_FOUND,
        'Không tìm thấy tệp tin',
      );
    }
    return resolved;
  }
}
