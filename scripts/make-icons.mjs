import sharp from 'sharp';
import { mkdir } from 'node:fs/promises';

await mkdir('public', { recursive: true });

const source = 'design/icon-source.jpg';

await sharp(source).resize(192, 192).png({ compressionLevel: 9, palette: true }).toFile('public/icon-192.png');
await sharp(source).resize(512, 512).png({ compressionLevel: 9, palette: true }).toFile('public/icon-512.png');
await sharp(source).resize(180, 180).png({ compressionLevel: 9, palette: true }).toFile('public/apple-touch-icon.png');

console.log('Icons written.');
