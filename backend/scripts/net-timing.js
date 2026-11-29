// Measures DNS and TCP connect time to the database pooler. Prints no secrets.
const dns = require('node:dns');
const net = require('node:net');

const host = 'aws-1-ap-southeast-1.pooler.supabase.com';
const port = 5432;
const rounds = 6;

function lookup() {
  return new Promise((resolve) => {
    const start = Date.now();
    dns.lookup(host, { all: true }, (err, addresses) => {
      resolve({
        ms: Date.now() - start,
        err: err ? err.code : null,
        address: addresses && addresses[0] ? addresses[0].address : null,
      });
    });
  });
}

function connect(address) {
  return new Promise((resolve) => {
    const start = Date.now();
    const socket = net.connect({ host: address, port, timeout: 10000 });
    socket.once('connect', () => {
      socket.destroy();
      resolve({ ms: Date.now() - start, err: null });
    });
    socket.once('timeout', () => {
      socket.destroy();
      resolve({ ms: Date.now() - start, err: 'TIMEOUT' });
    });
    socket.once('error', (e) => {
      resolve({ ms: Date.now() - start, err: e.code });
    });
  });
}

(async () => {
  for (let i = 1; i <= rounds; i++) {
    const d = await lookup();
    let t = { ms: 0, err: 'skipped' };
    if (d.address) {
      t = await connect(d.address);
    }
    console.log(
      `#${i} DNS ${d.ms} ms (${d.err || 'ok'}) | TCP ${t.ms} ms (${t.err || 'ok'})`,
    );
    await new Promise((r) => setTimeout(r, 2000));
  }
})();