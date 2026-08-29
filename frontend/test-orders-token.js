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

const encodedSignature = base64url(signature);
const token = `${encodedHeader}.${encodedPayload}.${encodedSignature}`;

http.get('http://localhost:8080/api/orders/my-orders', {
  headers: {
    'Authorization': 'Bearer ' + token
  }
}, (res) => {
  let data = '';
  res.on('data', d => data += d);
  res.on('end', () => {
    console.log('Status:', res.statusCode);
    console.log('Response:', data);
  });
});
