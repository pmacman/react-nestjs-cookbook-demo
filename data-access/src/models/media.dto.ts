import type { Buffer } from 'node:buffer';

export interface MediaDto {
  id: number;
  fileName: string;
  mimeType: string;
  sizeBytes: number;
  width: number | null;
  height: number | null;
}

export interface MediaContentDto {
  data: Buffer;
  mimeType: string;
}
