// Keys, signatures and random tokens. Uses only Web Crypto, so it runs in Node, a worker or a browser.
const text = new TextEncoder();
const toText = bytes => btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const toBytes = string => Uint8Array.from(atob(string.replace(/-/g, '+').replace(/_/g, '/')), character => character.charCodeAt(0));
const digest = async bytes => new Uint8Array(await crypto.subtle.digest('SHA-256', bytes));

// Letters and digits that are hard to confuse over the phone.
const spoken = 'abcdefghjkmnpqrstuvwxyz23456789';
export function reference() {
  // Skip the last few byte values, so every character is equally likely.
  const picked = [];
  while (picked.length < 8) {
    for (const byte of crypto.getRandomValues(new Uint8Array(16))) if (byte < 248 && picked.length < 8) picked.push(spoken[byte % 31]);
  }
  return picked.slice(0, 4).join('') + '-' + picked.slice(4).join('');
}
export const token = () => toText(crypto.getRandomValues(new Uint8Array(18)));
export const hash = async string => toText(await digest(text.encode(string)));

export async function makeKeys() {
  const { publicKey, privateKey } = await crypto.subtle.generateKey('Ed25519', true, ['sign', 'verify']);
  return {
    key: toText(new Uint8Array(await crypto.subtle.exportKey('raw', publicKey))),
    secret: await crypto.subtle.exportKey('jwk', privateKey)
  };
}

// A desk's ID ends with a fingerprint of its key. Nobody can use the ID without holding the key.
export async function idFor(name, key) {
  const bits = [...(await digest(toBytes(key))).slice(0, 20)].map(byte => byte.toString(2).padStart(8, '0')).join('');
  const print = bits.match(/.{5}/g).map(five => 'abcdefghijklmnopqrstuvwxyz234567'[parseInt(five, 2)]).join('');
  const word = name.normalize('NFKD').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 24).replace(/-+$/, '');
  return (word || 'desk') + '-' + print;
}
export async function ownsId(id, key) {
  try { return (await idFor('x', key)).slice(2) === id.slice(-32); } catch { return false; }
}

// The kind is signed too, so a message to another desk can't be replayed as an update to an app.
const signed = (kind, body) => text.encode('missing-network-example/1\n' + kind + '\n' + body);
export async function seal({ key, secret }, kind, value) {
  const body = JSON.stringify(value);
  const signer = await crypto.subtle.importKey('jwk', secret, 'Ed25519', false, ['sign']);
  return JSON.stringify({ body, key, signature: toText(new Uint8Array(await crypto.subtle.sign('Ed25519', signer, signed(kind, body)))) });
}
// An address is signed too, so nobody can hand out a real desk's name and key with their own server in the middle.
export async function signAddress({ secret }, inbox, name) {
  const signer = await crypto.subtle.importKey('jwk', secret, 'Ed25519', false, ['sign']);
  return toText(new Uint8Array(await crypto.subtle.sign('Ed25519', signer, signed('address', JSON.stringify([inbox, name])))));
}
export async function isSigned({ key, signature, inbox, name }) {
  try {
    const signer = await crypto.subtle.importKey('raw', toBytes(key), 'Ed25519', false, ['verify']);
    return await crypto.subtle.verify('Ed25519', signer, toBytes(signature), signed('address', JSON.stringify([inbox, name])));
  } catch { return false; }
}
// Returns what was signed and by which key, or null.
export async function unseal(kind, envelope) {
  try {
    const { body, key, signature } = JSON.parse(envelope);
    const signer = await crypto.subtle.importKey('raw', toBytes(key), 'Ed25519', false, ['verify']);
    return await crypto.subtle.verify('Ed25519', signer, toBytes(signature), signed(kind, body)) ? { key, value: JSON.parse(body) } : null;
  } catch { return null; }
}
