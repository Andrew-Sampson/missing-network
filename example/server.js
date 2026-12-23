// Runs the example on Node with one SQLite file. See README.md for the settings.
import http from 'node:http';
import https from 'node:https';
import dns from 'node:dns';
import { BlockList, isIP } from 'node:net';
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { createApp } from './app.js';
import { fileStore } from './store.js';

const read = file => readFileSync(new URL(file, import.meta.url), 'utf8');
export const assets = {
  '/style.css': { type: 'text/css; charset=utf-8', text: read('./style.css') },
  '/copy.js': { type: 'text/javascript; charset=utf-8', text: read('./copy.js') },
  '/icon.svg': { type: 'image/svg+xml', text: read('./icon.svg') }
};

// Organizers type in addresses, so this server must not be talked into reaching its own private network.
const reserved = new BlockList();
for (const [range, bits] of [['0.0.0.0', 8], ['10.0.0.0', 8], ['100.64.0.0', 10], ['127.0.0.0', 8], ['169.254.0.0', 16], ['172.16.0.0', 12], ['192.0.0.0', 24], ['192.0.2.0', 24], ['192.88.99.0', 24], ['192.168.0.0', 16], ['198.18.0.0', 15], ['198.51.100.0', 24], ['203.0.113.0', 24], ['224.0.0.0', 3]]) reserved.addSubnet(range, bits, 'ipv4');
const global6 = new BlockList(), reserved6 = new BlockList();
global6.addSubnet('2000::', 3, 'ipv6');
// Ranges that wrap or tunnel to other addresses, and documentation.
for (const [range, bits] of [['2001::', 23], ['2001:db8::', 32], ['2002::', 16], ['3fff::', 20]]) reserved6.addSubnet(range, bits, 'ipv6');
export const isPublic = address => isIP(address) === 4 ? !reserved.check(address, 'ipv4') : isIP(address) === 6 && global6.check(address, 'ipv6') && !reserved6.check(address, 'ipv6');

// The check happens on the address actually used, so a name can't change its answer in between.
function publicOnly(name, options, done) {
  dns.lookup(name, { ...options, all: true }, (error, found) => {
    if (error) return done(error);
    if (!found.length || !found.every(({ address }) => isPublic(address))) return done(Error('Not a public address'));
    return options.all ? done(null, found) : done(null, found[0].address, found[0].family);
  });
}
export function mayReach(url) {
  const { protocol, hostname } = new URL(url), host = hostname.replace(/^\[|\]$/g, '');
  return protocol === 'https:' && (!isIP(host) || isPublic(host));
}
export const createPost = ({ allowLocal = false } = {}) => (url, body) => new Promise(resolve => {
  const target = new URL(url);
  if (!allowLocal && !mayReach(url)) return resolve(false);
  const request = (target.protocol === 'https:' ? https : http).request(target, {
    method: 'POST', headers: { 'content-type': 'application/json', 'content-length': Buffer.byteLength(body) }, ...(allowLocal ? {} : { lookup: publicOnly })
  }, response => {
    // Redirects aren't followed, and nothing in the reply is read.
    resolve(response.statusCode >= 200 && response.statusCode < 300);
    response.destroy();
  });
  const timer = setTimeout(() => request.destroy(), 10e3);
  request.on('close', () => { clearTimeout(timer); resolve(false); });
  request.on('error', () => resolve(false));
  request.end(body);
});

// Turns Node's requests into web requests and back. Too many from one address have to wait a minute.
export function listen({ handle, port, host, trustProxy = false, limit = 120 }) {
  const counts = new Map(), sweep = setInterval(() => counts.clear(), 60e3).unref();
  const server = http.createServer(async (incoming, outgoing) => {
    try {
      const from = (trustProxy && incoming.headers['x-forwarded-for']?.split(',').at(-1).trim()) || incoming.socket.remoteAddress;
      if (incoming.method === 'POST') {
        const inbox = incoming.url.endsWith('/inbox'), key = (inbox ? 'inbox ' : '') + from, count = (counts.get(key) || 0) + 1;
        counts.set(key, count);
        if (count > (inbox ? limit * 10 : limit)) return outgoing.writeHead(429, { 'retry-after': '60', 'content-type': 'text/plain' }).end('Too many at once. Please wait a minute.');
      }
      const chunks = [];
      let size = 0;
      for await (const chunk of incoming) {
        if ((size += chunk.length) > 64 * 1024) return outgoing.writeHead(413, { connection: 'close' }).end();
        chunks.push(chunk);
      }
      const response = await handle(new Request(new URL(incoming.url.replace(/^\/+/, '/'), 'http://desk.invalid'), {
        method: incoming.method, headers: Object.entries(incoming.headersDistinct).flatMap(([name, values]) => values.map(value => [name, value])),
        ...(incoming.method === 'POST' ? { body: Buffer.concat(chunks) } : {})
      }));
      outgoing.writeHead(response.status, Object.fromEntries(response.headers));
      outgoing.end(incoming.method === 'HEAD' ? undefined : Buffer.from(await response.arrayBuffer()));
    } catch (error) {
      // Log what broke, never which private link was open.
      console.error(new Date().toISOString(), error.stack);
      if (!outgoing.headersSent) outgoing.writeHead(500, { 'content-type': 'text/plain' });
      outgoing.end('Something went wrong on this server. Please try again.');
    }
  });
  server.on('close', () => clearInterval(sweep));
  return new Promise((resolve, reject) => { server.once('error', reject); server.listen(port, host, () => resolve(server)); });
}
export const quietly = promise => { promise.catch(error => console.error(new Date().toISOString(), error.stack)); };

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { PORT = '4100', HOST = '127.0.0.1', DATA = 'desks.db', ORIGIN = 'http://localhost:' + PORT, TITLE, SIGNUPS = 'on', TRUST_PROXY, ALLOW_LOCAL } = process.env;
  const store = await fileStore(DATA);
  const app = createApp({ store, origin: ORIGIN, title: TITLE, signups: SIGNUPS !== 'off', assets, post: createPost({ allowLocal: ALLOW_LOCAL === 'yes' }), later: quietly });
  const server = await listen({ handle: app.fetch, port: +PORT, host: HOST, trustProxy: TRUST_PROXY === 'yes' });
  const clock = setInterval(() => quietly(app.tick()), 5e3);
  console.log('Desks are at ' + ORIGIN);
  for (const signal of ['SIGINT', 'SIGTERM']) process.once(signal, () => { clearInterval(clock); server.close(() => { store.close(); process.exit(0); }); server.closeIdleConnections(); });
}
