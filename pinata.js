'use strict';
// Pins coin logos and metadata to public IPFS through Pinata. On when PINATA_JWT is set; the key stays on the server.
// Links go through the Pinata gateway in PINATA_GATEWAY. They are written into the coin for good, so set it before going live.
const clean = (v) => String(v || '').trim().replace(/^["']+|["']+$/g, '').replace(/^Bearer\s+/i, '').trim();
const jwt = () => clean(process.env.PINATA_JWT);
const enabled = () => !!jwt();
const ownGateway = () => {
  const host = clean(process.env.PINATA_GATEWAY).replace(/^https?:\/\//i, '').replace(/\/.*$/, '').toLowerCase();
  return /^[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(host) ? host : '';
};
const CID = /^[A-Za-z0-9]{46,100}$/;
const url = (cid) => 'https://' + (ownGateway() || 'gateway.pinata.cloud') + '/ipfs/' + cid;

const fail = (message) => Object.assign(new Error(message), { status: 502, expose: true });
async function pin(data, name, type) {
  const form = new FormData();
  form.append('network', 'public');
  form.append('name', name);
  form.append('file', new Blob([data], { type }), name);
  let r, j;
  try {
    r = await fetch((process.env.PINATA_UPLOAD_URL || 'https://uploads.pinata.cloud/v3/files'), { method: 'POST', headers: { Authorization: 'Bearer ' + jwt() }, body: form, signal: AbortSignal.timeout(20000) });
    j = await r.json().catch(() => ({}));
  } catch (e) { console.log('pinata: ' + e.message); throw fail('Pinata did not answer, so the coin was not saved to IPFS. Nothing was launched. Try again.'); }
  if (!r.ok) {
    console.log('pinata ' + r.status + ': ' + JSON.stringify(j).slice(0, 200));
    if (r.status === 401 || r.status === 403) throw fail('Pinata rejected the server\'s key. The site owner needs to check PINATA_JWT. Nothing was launched.');
    throw fail('Pinata refused the upload (error ' + r.status + '). Nothing was launched. Try again.');
  }
  const cid = j.data && j.data.cid;
  if (!CID.test(cid || '')) throw fail('Pinata sent back no IPFS address. Nothing was launched. Try again.');
  return cid;
}
// Asks the gateway for a file once, so it is ready by the time trading sites come looking. A miss does no harm.
const warm = (u) => { if (!process.env.PINATA_UPLOAD_URL) fetch(u, { signal: AbortSignal.timeout(20000) }).then((r) => r.arrayBuffer()).catch(() => {}); };

module.exports = { enabled, ownGateway, url, pin, warm };
