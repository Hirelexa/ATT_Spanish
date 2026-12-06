import fs from 'fs';

const content = fs.readFileSync('C:/Users/HP/.gemini/antigravity/brain/5b20b482-47a5-42a6-bfc5-0fcdd9f3396e/.system_generated/steps/6361/content.md', 'utf8');

const regex = /<img[^>]+alt="([^">]+)"[^>]+src="([^">]+)"/g;
let m;
while ((m = regex.exec(content)) !== null) {
  console.log(`ALT: "${m[1]}" -> SRC: "${m[2]}"`);
}
