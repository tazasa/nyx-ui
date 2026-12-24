// A whole script inside a link: squeezed, then written with letters a link may hold.
const pipe = async (bytes, by) => new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(by)).arrayBuffer());
const to64 = (b) => { let s = ''; for (let i = 0; i < b.length; i += 8192) s += String.fromCharCode(...b.subarray(i, i + 8192)); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
const from64 = (s) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));

export async function pack(text) {
  const raw = new TextEncoder().encode(text);
  if (typeof CompressionStream === 'undefined') return 't=' + to64(raw);
  return 's=' + to64(await pipe(raw, new CompressionStream('deflate-raw')));
}
// the script in a link's end, or null when there is none or it got cut off
export async function unpack(hash) {
  const m = /[#&]([st])=([\w-]+)/.exec(hash);
  if (!m) return null;
  try {
    const b = from64(m[2]), raw = m[1] === 't' ? b : await pipe(b, new DecompressionStream('deflate-raw'));
    return raw.length > 400000 ? null : new TextDecoder('utf-8', { fatal: true }).decode(raw);
  } catch { return null; }
}
