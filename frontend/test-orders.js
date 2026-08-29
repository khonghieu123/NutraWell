const http = require('http');

async function test() {
  // Login first
  const loginData = JSON.stringify({
    email: 'admin@nutrawell.com',
    password: 'password'
  });

  const req = http.request('http://localhost:8080/api/auth/login', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Content-Length': Buffer.byteLength(loginData)
    }
  }, (res) => {
    let data = '';
    res.on('data', d => data += d);
    res.on('end', () => {
      console.log('Login status:', res.statusCode);
      if (res.statusCode !== 200) {
          console.log('Login failed:', data);
          return;
      }
      const token = JSON.parse(data).token;
      console.log('Got token');
      
      // Fetch orders
      http.get('http://localhost:8080/api/orders/my-orders', {
        headers: {
          'Authorization': 'Bearer ' + token
        }
      }, (res2) => {
        let orderData = '';
        res2.on('data', d => orderData += d);
        res2.on('end', () => {
          console.log('Orders status:', res2.statusCode);
          console.log('Orders response:', orderData);
        });
      });
    });
  });

  req.write(loginData);
  req.end();
}

test();
