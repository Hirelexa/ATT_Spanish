import https from 'https';

const cssUrl = "https://cdn.wetravel.com/fe-itinerary/_next/static/css/20c728f256d07d49.css";

https.get(cssUrl, (res) => {
  let data = '';
  res.on('data', chunk => data += chunk);
  res.on('end', () => {
    console.log("CSS length:", data.length);
    const keyframes = data.match(/@keyframes[^{]+{[^}]+}/g) || [];
    console.log("Keyframes:", keyframes.slice(0, 10));
    const stickyMatches = data.match(/[^{}]+sticky[^{}]+{[^}]+}/g) || [];
    console.log("Sticky classes:", stickyMatches);
  });
}).on('error', console.error);
