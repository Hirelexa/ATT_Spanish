import fs from 'fs';

const content = fs.readFileSync('C:/Users/HP/.gemini/antigravity/brain/5b20b482-47a5-42a6-bfc5-0fcdd9f3396e/.system_generated/steps/6361/content.md', 'utf8');

const regex = /<img[^>]+src="([^">]+)"/g;
let m;
const imgs = [];
while ((m = regex.exec(content)) !== null) {
  imgs.push(m[1]);
}
console.log("Found", imgs.length, "images:");
imgs.forEach((img, idx) => console.log(idx, img));
