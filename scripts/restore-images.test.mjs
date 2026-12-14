import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import {
  copyFileSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, it } from "node:test";
import { fileURLToPath } from "node:url";
import { BUNDLED_IMAGE_FILENAMES, restoreBundledImages } from "./restore-images.mjs";

const projectRoot = fileURLToPath(new URL("..", import.meta.url));
const originalBundle = path.join(projectRoot, "assets", "travel-photos.json");

let rootDir;
let imageDir;
let backupPath;

beforeEach(() => {
  rootDir = mkdtempSync(path.join(os.tmpdir(), "gorizont-photo-test-"));
  imageDir = path.join(rootDir, "public", "images");
  backupPath = path.join(rootDir, "assets", "travel-photos.json");
  mkdirSync(path.dirname(backupPath), { recursive: true });
  copyFileSync(originalBundle, backupPath);
});

afterEach(() => {
  rmSync(rootDir, { recursive: true, force: true });
});

function restore() {
  return restoreBundledImages({ rootDir, quiet: true });
}

function editBundle(edit) {
  const bundle = JSON.parse(readFileSync(backupPath, "utf8"));
  edit(bundle);
  writeFileSync(backupPath, JSON.stringify(bundle));
}

describe("Portable stock photo restoration", () => {
  it("restores all 10 photographs when public/images was omitted from the download", () => {
    assert.equal(existsSync(imageDir), false);
    const result = restore();
    assert.equal(result.restored.length, 10);
    const bundle = JSON.parse(readFileSync(backupPath, "utf8"));
    for (const entry of bundle.images) {
      const bytes = readFileSync(path.join(imageDir, entry.filename));
      assert.equal(bytes.length, entry.byteLength);
      assert.equal(createHash("sha256").update(bytes).digest("hex"), entry.sha256);
    }
  });

  it("is idempotent and works without the backup if all photographs are already present", () => {
    restore();
    rmSync(backupPath);
    const result = restore();
    assert.deepEqual(result.restored, []);
    assert.equal(result.present.length, BUNDLED_IMAGE_FILENAMES.length);
  });

  it("repairs missing, truncated and HTML files saved as JPEGs", () => {
    restore();
    rmSync(path.join(imageDir, "news-kamchatka.jpg"));
    writeFileSync(path.join(imageDir, "news-baikal.jpg"), "<!DOCTYPE html><h1>404</h1>");
    const original = readFileSync(path.join(imageDir, "news-kyoto.jpg"));
    writeFileSync(path.join(imageDir, "news-kyoto.jpg"), original.subarray(0, 1000));
    const result = restore();
    assert.deepEqual(result.restored.sort(), ["news-baikal.jpg", "news-kamchatka.jpg", "news-kyoto.jpg"]);
  });

  it("keeps complete custom JPEG replacements and user-uploaded files", () => {
    restore();
    const target = path.join(imageDir, "hero-altai.jpg");
    const customBytes = readFileSync(path.join(imageDir, "news-baikal.jpg"));
    writeFileSync(target, customBytes);
    writeFileSync(path.join(imageDir, "my-photo.jpg"), "custom user file");
    restore();
    assert.deepEqual(readFileSync(target), customBytes);
    assert.equal(readFileSync(path.join(imageDir, "my-photo.jpg"), "utf8"), "custom user file");
  });

  it("rejects corrupted backups before writing partial files", () => {
    editBundle((bundle) => {
      bundle.images[1].sha256 = "invalid-checksum";
    });
    assert.throws(restore, /Повреждена резервная копия/);
    assert.equal(existsSync(imageDir), false);
  });

  it("rejects path traversal entries in the backup", () => {
    editBundle((bundle) => {
      bundle.images[0].filename = "../outside.jpg";
    });
    assert.throws(restore, /неизвестное имя/);
    assert.equal(existsSync(path.join(rootDir, "public", "outside.jpg")), false);
  });

  it("gives an actionable error when both photographs and backup are missing", () => {
    rmSync(backupPath);
    assert.throws(restore, /Скопируйте папку assets/);
  });
});
