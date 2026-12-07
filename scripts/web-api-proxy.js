const http = require('http');
const https = require('https');

const allowedOrigin = 'http://localhost:8084';
const upstream = new URL('https://guia-aventureiro-backend.onrender.com');

const server = http.createServer((request, response) => {
  if (request.headers.origin !== allowedOrigin) {
    response.writeHead(403);
    response.end();
    return;
  }

  const corsHeaders = {
    'Access-Control-Allow-Origin': allowedOrigin,
    'Access-Control-Allow-Methods': 'GET, HEAD, POST, PUT, PATCH, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization, Cache-Control, Pragma',
    Vary: 'Origin',
  };

  if (request.method === 'OPTIONS') {
    response.writeHead(204, corsHeaders);
    response.end();
    return;
  }

  if (!request.url || !(request.url.startsWith('/api/') || request.url === '/health')) {
    response.writeHead(404, corsHeaders);
    response.end();
    return;
  }

  const headers = { ...request.headers, host: upstream.host };
  delete headers.origin;
  delete headers.referer;

  const upstreamRequest = https.request(
    { hostname: upstream.hostname, path: request.url, method: request.method, headers },
    (upstreamResponse) => {
      response.writeHead(upstreamResponse.statusCode || 502, {
        ...upstreamResponse.headers,
        ...corsHeaders,
      });
      upstreamResponse.pipe(response);
    }
  );

  upstreamRequest.on('error', () => {
    if (!response.headersSent) response.writeHead(502, corsHeaders);
    response.end();
  });
  request.pipe(upstreamRequest);
});

server.listen(3001, '127.0.0.1', () => {
  console.log('Proxy web local disponível em http://127.0.0.1:3001');
});
