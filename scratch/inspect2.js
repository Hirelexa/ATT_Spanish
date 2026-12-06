import fs from 'fs';
const content = fs.readFileSync('C:/Users/HP/.gemini/antigravity/brain/5b20b482-47a5-42a6-bfc5-0fcdd9f3396e/.system_generated/steps/6361/content.md', 'utf8');

const matches = [...content.matchAll(/data-testid="section-image"/g)];
console.log(`Found ${matches.length} section-image elements`);

for (let i = 0; i < Math.min(3, matches.length); i++) {
  const m = matches[i];
  console.log(`\n--- SECTION ${i} ---`);
  console.log(content.substring(m.index - 100, m.index + 200));
}
