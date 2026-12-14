export interface RestoreImagesOptions {
  rootDir?: string;
  quiet?: boolean;
}

export interface RestoreImagesResult {
  restored: string[];
  present: string[];
}

export const BUNDLED_IMAGE_FILENAMES: readonly string[];

export function restoreBundledImages(options?: RestoreImagesOptions): RestoreImagesResult;
