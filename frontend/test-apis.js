const http = require('http');

http.get('http://localhost:8080/api/admin/products', (res) => {
  let data = '';
  res.on('data', chunk => data += chunk);
  res.on('end', () => {
    console.log('Products API status:', res.statusCode);
    console.log('Products data:', data.substring(0, 200));
  });
});

http.get('http://localhost:8080/api/admin/campaigns', (res) => {
  let data = '';
  res.on('data', chunk => data += chunk);
  res.on('end', () => {
    console.log('Campaigns API status:', res.statusCode);
    console.log('Campaigns data:', data.substring(0, 200));
  });
});
