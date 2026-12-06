import fs from 'fs';

const content = fs.readFileSync('C:/Users/HP/.gemini/antigravity/brain/5b20b482-47a5-42a6-bfc5-0fcdd9f3396e/.system_generated/steps/6361/content.md', 'utf8');

const imgMatches = [...content.matchAll(/srcSet="([^"]+)"/g)];
const urls = new Set();
imgMatches.forEach(m => {
  const parts = m[1].split(',');
  parts.forEach(p => {
    const url = p.trim().split(' ')[0];
    if (url.includes('cdn.filestackcontent.com') || url.includes('wetravel.com')) {
      urls.add(url);
    }
  });
});

console.log("Found", urls.size, "unique CDN image URLs in WeTravel content:");
console.log([...urls]);
