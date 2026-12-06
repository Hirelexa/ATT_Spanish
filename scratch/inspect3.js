import fs from 'fs';
const content = fs.readFileSync('C:/Users/HP/.gemini/antigravity/brain/5b20b482-47a5-42a6-bfc5-0fcdd9f3396e/.system_generated/steps/6361/content.md', 'utf8');

// Find the Screen div or main wrapper
const screenIdx = content.indexOf('data-sentry-component="Screen"');
console.log(content.substring(screenIdx, screenIdx + 500));
