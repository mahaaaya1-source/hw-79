import { promises as fs } from 'fs';
import path from 'path';

const dbPath = path.join(__dirname, '..', 'db');

export const readDbFile = async <T>(fileName: string): Promise<T> => {
  const filePath = path.join(dbPath, fileName);
  const fileContent = await fs.readFile(filePath, 'utf-8');
  return JSON.parse(fileContent) as T;
};

export const writeDbFile = async <T>(fileName: string, data: T): Promise<void> => {
  const filePath = path.join(dbPath, fileName);
  await fs.writeFile(filePath, JSON.stringify(data, null, 2));
};

export const getNextId = <T extends { id: string }>(items: T[]): string => {
  if (items.length === 0) {
    return '1';
  }

  const maxId = Math.max(...items.map((item) => Number(item.id)));
  return String(maxId + 1);
};