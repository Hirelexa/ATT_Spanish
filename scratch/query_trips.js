import http from 'http';

http.get('http://127.0.0.1:8000/we-travel/api/v1/trips', (res) => {
  let data = '';
  res.on('data', chunk => data += chunk);
  res.on('end', () => {
    try {
      const json = JSON.parse(data);
      console.log(`Found ${json.length} trips:`);
      json.slice(0, 5).forEach(t => console.log(`Trip ID: ${t.id}, Title: ${t.title || t.name}, Cover: ${t.cover_image}, Itinerary days: ${t.itinerary?.length || 0}`));
    } catch (e) {
      console.log("Response:", data.substring(0, 200));
    }
  });
}).on('error', (err) => console.error(err));
