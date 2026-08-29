const http = require('http');
const crypto = require('crypto');

function base64url(source) {
  let encodedSource = Buffer.isBuffer(source) ? source.toString('base64') : Buffer.from(source).toString('base64');
  encodedSource = encodedSource.replace(/=+$/, '');
  encodedSource = encodedSource.replace(/\+/g, '-');
  encodedSource = encodedSource.replace(/\//g, '_');
  return encodedSource;
}

const header = { alg: 'HS256', typ: 'JWT' };
const payload = {
  sub: "1",
  email: "admin@nutrawell.com",
  role: "ROLE_ADMIN",
  fullName: "Admin",
  iat: Math.floor(Date.now() / 1000),
  exp: Math.floor(Date.now() / 1000) + 86400
};

const encodedHeader = base64url(JSON.stringify(header));
const encodedPayload = base64url(JSON.stringify(payload));
const signature = crypto.createHmac('sha256', 'NutraWellSecretKey2026ForJWTAuthenticationDevelopmentOnlyChangeInProd')
  .update(encodedHeader + '.' + encodedPayload)
  .digest();
const token = `${encodedHeader}.${encodedPayload}.${base64url(signature)}`;

async function run() {
  // 1. Add item to cart
  const addData = JSON.stringify({ productId: 1, quantity: 1 });
  await new Promise(resolve => {
    const req = http.request('http://localhost:8080/api/cart/add', {
      method: 'POST',
      headers: {
        'Authorization': 'Bearer ' + token,
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(addData)
      }
    }, (res) => {
      let data = '';
      res.on('data', d => data += d);
      res.on('end', () => {
        console.log('Add to cart status:', res.statusCode);
        console.log('Add to cart response:', data);
        resolve();
      });
    });
    req.write(addData);
    req.end();
  });

  // 2. Checkout
  const checkoutData = JSON.stringify({ shippingAddress: "123 Street", phone: "0123456789" });
  await new Promise(resolve => {
    const req = http.request('http://localhost:8080/api/orders/checkout', {
      method: 'POST',
      headers: {
        'Authorization': 'Bearer ' + token,
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(checkoutData)
      }
    }, (res) => {
      let data = '';
      res.on('data', d => data += d);
      res.on('end', () => {
        console.log('Checkout status:', res.statusCode);
        console.log('Checkout response:', data);
        resolve();
      });
    });
    req.write(checkoutData);
    req.end();
  });
}

run();
