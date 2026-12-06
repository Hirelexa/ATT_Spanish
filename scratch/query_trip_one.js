import http from 'http';

http.get('http://127.0.0.1:8000/we-travel/api/v1/trips/da56b4c4-3ef3-4703-8dcf-943fd9b353dd', (res) => {
  let data = '';
  res.on('data', chunk => data += chunk);
  res.on('end', () => {
    try {
      const json = JSON.parse(data);
      console.log("Trip keys:", Object.keys(json));
      console.log("Title:", json.title);
      console.log("Itineraries count:", json.itineraries?.length);
      if (json.itineraries) {
        console.log("Itineraries sample:", json.itineraries.slice(0, 3));
      }
    } catch (e) {
      console.log(data);
    }
  });
}).on('error', console.error);
