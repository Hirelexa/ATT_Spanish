import fs from 'fs';
const content = fs.readFileSync('C:/Users/HP/.gemini/antigravity/brain/5b20b482-47a5-42a6-bfc5-0fcdd9f3396e/.system_generated/steps/6361/content.md', 'utf8');

const headerEnd = content.indexOf('id="intro"');
console.log("BETWEEN HEADER AND INTRO:");
console.log(content.substring(headerEnd - 300, headerEnd + 100));
