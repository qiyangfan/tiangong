import { createReadStream } from 'node:fs';
import { mkdir, rm, stat, writeFile } from 'node:fs/promises';
import path from 'node:path';
import type { Readable } from 'node:stream';
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { AppError } from '../app-error';
import type { StorageService } from './storage.service';

/** 本地磁盘存储实现：key 在根目录内解析，越界一律拒绝（防路径遍历）。 */
@Injectable()
export class LocalStorageService implements StorageService {
  private readonly root: string;

  constructor(config: ConfigService) {
    this.root = path.resolve(config.get<string>('STORAGE_DIR') ?? './storage/uploads');
  }

  async save(key: string, data: Buffer): Promise<void> {
    const abs = this.resolveUnderRoot(key);
    await mkdir(path.dirname(abs), { recursive: true });
    await writeFile(abs, data);
  }

  async open(key: string): Promise<Readable> {
    const abs = this.resolveUnderRoot(key);
    try {
      await stat(abs);
    } catch {
      throw new AppError('FILE_NOT_FOUND');
    }
    return createReadStream(abs);
  }

  async remove(key: string): Promise<void> {
    const abs = this.resolveUnderRoot(key);
    await rm(abs, { force: true });
  }

  private resolveUnderRoot(key: string): string {
    const abs = path.resolve(this.root, key);
    if (abs !== this.root && !abs.startsWith(this.root + path.sep)) {
      throw new AppError('FILE_NOT_FOUND', 'storage key escapes the storage root');
    }
    return abs;
  }
}
