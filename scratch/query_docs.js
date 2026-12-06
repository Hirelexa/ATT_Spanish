import http from 'http';

http.get('http://127.0.0.1:8000/we-travel/api/v1/itinerary-docs', (res) => {
  let data = '';
  res.on('data', chunk => data += chunk);
  res.on('end', () => {
    try {
      const json = JSON.parse(data);
      console.log(`Found ${json.length} itinerary-docs in database:`);
      json.forEach(doc => {
        console.log(`\nID: ${doc.id}, Name: ${doc.name}, TripID: ${doc.trip_id}`);
        if (doc.description) {
          try {
            const sec = JSON.parse(doc.description);
            console.log(`  Sections (${sec.length}):`, sec.map(s => ({ id: s.id, type: s.type, title: s.title, image: s.image, itemsCount: s.items?.length })));
          } catch {
            console.log(`  Description is not JSON: ${doc.description.substring(0, 50)}...`);
          }
        } else {
          console.log(`  No description`);
        }
      });
    } catch (e) {
      console.log("Failed to parse response:", data.substring(0, 300));
    }
  });
}).on('error', (err) => {
  console.error("HTTP error:", err.message);
});
