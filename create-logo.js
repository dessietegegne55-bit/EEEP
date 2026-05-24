// eeep-frontend/create-logo.js
const fs = require('fs');
const path = require('path');

// Minimal valid 1x1 pixel PNG (base64 encoded)
// This is a real, valid PNG image (1x1 transparent pixel)
const validPngBase64 = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';

const pngBuffer = Buffer.from(validPngBase64, 'base64');
const publicDir = path.join(__dirname, 'public');

// Ensure public directory exists
if (!fs.existsSync(publicDir)) {
  fs.mkdirSync(publicDir, { recursive: true });
}

// Write the PNG files
fs.writeFileSync(path.join(publicDir, 'logo192.png'), pngBuffer);
fs.writeFileSync(path.join(publicDir, 'logo512.png'), pngBuffer);

console.log('✅ Created valid logo192.png and logo512.png');
console.log('📍 Location:', publicDir);