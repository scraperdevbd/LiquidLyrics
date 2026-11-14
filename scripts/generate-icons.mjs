import sharp from "sharp";
import pngToIco from "png-to-ico";
import { mkdir, readFile, writeFile, copyFile } from "node:fs/promises";
import path from "node:path";

const root = process.cwd();
const iconDir = path.join(root, "src-tauri", "icons");
const publicDir = path.join(root, "public", "branding");
const source = path.join(iconDir, "source.svg");

await mkdir(iconDir, { recursive: true });
await mkdir(publicDir, { recursive: true });

const base = await readFile(source);
const render = (size) => sharp(base, { density: 512 }).resize(size, size).png();

const png32 = await render(32).toBuffer();
const png128 = await render(128).toBuffer();
const png256 = await render(256).toBuffer();
const png512 = await render(512).toBuffer();
const png1024 = await render(1024).toBuffer();

await writeFile(path.join(iconDir, "32x32.png"), png32);
await writeFile(path.join(iconDir, "128x128.png"), png128);
await writeFile(path.join(iconDir, "128x128@2x.png"), png256);
await writeFile(path.join(iconDir, "icon.png"), png512);
await writeFile(path.join(iconDir, "icon-1024.png"), png1024);
await writeFile(path.join(publicDir, "logo.png"), png512);

const icoSizes = [16, 24, 32, 48, 64, 128, 256];
const icoBuffers = [];
for (const size of icoSizes) {
  icoBuffers.push(await render(size).toBuffer());
}
const ico = await pngToIco(icoBuffers);
await writeFile(path.join(iconDir, "icon.ico"), ico);

await copyFile(source, path.join(publicDir, "mark.svg"));

const bannerSvg = await readFile(path.join(publicDir, "banner-app.svg"));
await sharp(bannerSvg, { density: 220 }).resize(1200, 500).png().toFile(path.join(publicDir, "banner-app.png"));
await writeFile(path.join(publicDir, "banner-about.svg"), bannerSvg);

const wordmarkSvg = await readFile(path.join(publicDir, "wordmark.svg"));
await sharp(wordmarkSvg, { density: 200 }).resize(1600, 420).png().toFile(path.join(publicDir, "wordmark.png"));

const placeholder = await readFile(path.join(publicDir, "album-placeholder.svg"));
await sharp(placeholder, { density: 200 }).resize(512, 512).png().toFile(path.join(publicDir, "album-placeholder.png"));

console.log("Branding assets generated.");
