import sharp from 'sharp';
import { mkdir } from 'node:fs/promises';

await mkdir('public', { recursive: true });
await mkdir('design', { recursive: true });

const source = 'design/icon-source.jpg';

await sharp(source).resize(192, 192).png({ compressionLevel: 9, palette: true }).toFile('public/icon-192.png');
await sharp(source).resize(512, 512).png({ compressionLevel: 9, palette: true }).toFile('public/icon-512.png');
await sharp(source).resize(180, 180).png({ compressionLevel: 9, palette: true }).toFile('public/apple-touch-icon.png');
// App Store Connect icon: 1024×1024 PNG with no transparency and no rounded corners.
await sharp(source).resize(1024, 1024).png({ compressionLevel: 9 }).toFile('design/app-store-icon-1024.png');

console.log('Icons written.');
