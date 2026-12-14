import { createHash, randomBytes } from "node:crypto";
import {
  existsSync,
  mkdirSync,
  readFileSync,
  renameSync,
  unlinkSync,
  writeFileSync,
} from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

// Fixed allowlist: backup entries can never write outside public/images.
export const BUNDLED_IMAGE_FILENAMES = Object.freeze([
  "hero-altai.jpg",
  "about-office.jpg",
  "news-kamchatka.jpg",
  "news-baikal.jpg",
  "news-kyoto.jpg",
  "news-cappadocia.jpg",
  "news-amalfi.jpg",
  "news-karelia.jpg",
  "news-patagonia.jpg",
  "news-altai-road.jpg",
]);

function isCompleteJpeg(bytes) {
  return (
    bytes.length >= 512 &&
    bytes[0] === 0xff &&
    bytes[1] === 0xd8 &&
    bytes[2] === 0xff &&
    bytes[bytes.length - 2] === 0xff &&
    bytes[bytes.length - 1] === 0xd9
  );
}

function hasCompleteJpeg(filePath) {
  try {
    return isCompleteJpeg(readFileSync(filePath));
  } catch {
    return false;
  }
}

/**
 * Restore missing/truncated stock photos from a portable text backup.
 * No database, npm dependencies, API keys or network access are needed.
 * Existing, complete JPEGs (including custom replacements) are kept intact.
 */
export function restoreBundledImages({ rootDir = process.cwd(), quiet = false } = {}) {
  const projectRoot = path.resolve(rootDir);
  const imageDir = path.join(projectRoot, "public", "images");
  const bundlePath = path.join(projectRoot, "assets", "travel-photos.json");
  const present = BUNDLED_IMAGE_FILENAMES.filter((filename) =>
    hasCompleteJpeg(path.join(imageDir, filename))
  );
  const presentSet = new Set(present);
  const missing = BUNDLED_IMAGE_FILENAMES.filter((filename) => !presentSet.has(filename));

  if (missing.length === 0) return { restored: [], present };

  if (!existsSync(bundlePath)) {
    throw new Error(
      `[Фото] Не найдены ${missing.length} фотографии и резервная копия assets/travel-photos.json. ` +
        "Скопируйте папку assets из обновлённого проекта и снова запустите npm run dev."
    );
  }

  const bundle = JSON.parse(readFileSync(bundlePath, "utf8"));
  if (bundle.version !== 1 || !Array.isArray(bundle.images)) {
    throw new Error("[Фото] Неверный формат assets/travel-photos.json. Скачайте файл заново.");
  }

  const entries = new Map();
  for (const entry of bundle.images) {
    if (!entry || !BUNDLED_IMAGE_FILENAMES.includes(entry.filename)) {
      throw new Error("[Фото] Резервная копия содержит неизвестное имя изображения.");
    }
    if (entries.has(entry.filename)) {
      throw new Error(`[Фото] Повторяющаяся запись: ${entry.filename}`);
    }
    entries.set(entry.filename, entry);
  }

  // Validate every required backup before making any filesystem changes.
  const decoded = missing.map((filename) => {
    const entry = entries.get(filename);
    if (
      !entry ||
      typeof entry.base64 !== "string" ||
      typeof entry.sha256 !== "string" ||
      !Number.isSafeInteger(entry.byteLength)
    ) {
      throw new Error(`[Фото] В резервной копии отсутствует корректная запись ${filename}.`);
    }
    const bytes = Buffer.from(entry.base64, "base64");
    const hash = createHash("sha256").update(bytes).digest("hex");
    if (!isCompleteJpeg(bytes) || bytes.length !== entry.byteLength || hash !== entry.sha256) {
      throw new Error(`[Фото] Повреждена резервная копия ${filename}. Скачайте assets заново.`);
    }
    return { filename, bytes };
  });

  mkdirSync(imageDir, { recursive: true });
  for (const { filename, bytes } of decoded) {
    const target = path.join(imageDir, filename);
    const temporary = `${target}.${randomBytes(8).toString("hex")}.tmp`;
    try {
      writeFileSync(temporary, bytes, { flag: "wx" });
      renameSync(temporary, target);
    } finally {
      if (existsSync(temporary)) unlinkSync(temporary);
    }
  }

  if (!quiet) {
    console.info(`[Фото] Восстановлено ${missing.length} изображений в public/images (без интернета).`);
  }
  return { restored: missing, present };
}

const invokedDirectly =
  process.argv[1] && pathToFileURL(path.resolve(process.argv[1])).href === import.meta.url;

if (invokedDirectly) {
  try {
    const result = restoreBundledImages();
    console.info(
      `[Фото] Готово: ${result.present.length + result.restored.length} из ` +
        `${BUNDLED_IMAGE_FILENAMES.length} изображений доступны. Теперь выполните npm run dev.`
    );
  } catch (error) {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  }
}
