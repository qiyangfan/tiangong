import type { Readable } from 'node:stream';

/** 存储适配层注入 token（元数据与物理存储分离，spec file-management）。 */
export const STORAGE_SERVICE = Symbol('STORAGE_SERVICE');

/**
 * 物理存储抽象：key 由调用方生成（随机 + 日期分区，非用户可控）。
 * 实现必须保证任何 key 解析出的绝对路径不越出存储根目录。
 */
export interface StorageService {
  save(key: string, data: Buffer): Promise<void>;
  /** 打开只读流；key 不存在时抛 FILE_NOT_FOUND。 */
  open(key: string): Promise<Readable>;
  remove(key: string): Promise<void>;
}
