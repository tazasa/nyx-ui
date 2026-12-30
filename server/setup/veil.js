// An address without https can be read on the way. So the app locks everything it sends there with a key made from the password, and the
// password itself never leaves this computer. A host that has https in front often passes it on in the open, so servers that can do it get it there too. The other side is in index.js, and the server's own page has the same.
import { createCipheriv, createHmac, pbkdf2, randomBytes, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";

const slow = promisify(pbkdf2), ROUNDS = 100000, sign = (key, text) => createHmac("sha256", key).update(text).digest();
const trouble = (say) => Object.assign(new Error(say), { say });
const scramble = (key, id, body) => createCipheriv("chacha20", key, Buffer.concat([Buffer.alloc(4), Buffer.from(id, "hex")])).update(body);

async function keysOf(password, salt) {
  const main = await slow(password, Buffer.from(salt, "hex"), ROUNDS, 32, "sha256");
  return Object.fromEntries(["ask lock", "ask sign", "answer lock", "answer sign"].map((name) => [name, sign(main, name)]));
}

// which servers can do it. Once one could, nothing is ever sent there in the open again
export function veil(fetch = globalThis.fetch) {
  const met = new Map(), made = new Map(), plain = (v) => String(v || "").trim().replace(/\/+$/, "").toLowerCase();
  let safe = new Set(), keep = () => {};
  const hello = async (address, options) => {
    const back = await fetch(address + "/admin", { ...options, method: "POST", body: '{"hello":true}' });
    if (back.status === 429 || (back.status >= 300 && back.status < 400)) return { back };
    const said = await back.json().catch(() => null);
    if (said && said.sealed === 1 && /^[0-9a-f]{32}$/.test(said.salt) && Number.isFinite(said.time)) return { salt: said.salt, ahead: said.time - Date.now() / 1000, at: Date.now() };
    return { salt: "", at: Date.now() };
  };
  return {
    // the addresses that were remembered from before, and what to do with a new one
    remember(list, save) {
      safe = new Set(list);
      keep = save;
    },
    trust(address) {
      const at = plain(address);
      if (safe.has(at)) return;
      safe.add(at);
      keep([...safe]);
    },
    // which start of which server answers there: the same salt at two addresses means it's the same server
    async salt(address, options) {
      const one = await hello(address, options);
      return one.salt || "";
    },
    forget(address) {
      const at = plain(address);
      met.delete(at);
      if (safe.delete(at)) keep([...safe]);
    },
    async send(address, { password, ...ask }, options) {
      const at = plain(address), text = JSON.stringify({ ...ask, password });
      if (!/^http:/i.test(address) && !safe.has(at)) return fetch(address + "/admin", { ...options, method: "POST", body: text });
      for (let turn = 0; turn < 3; turn++) {
        let one = met.get(at);
        if (!one || (!one.salt && Date.now() - one.at > 60000)) {
          one = await hello(address, options);
          if (one.back) return one.back;
          met.set(at, one);
        }
        if (!one.salt) {
          if (safe.has(at)) {
            met.delete(at);
            throw trouble("Your server used to encrypt everything with this app, and now it doesn't, so nothing was sent. If you put an older version on it yourself, disconnect it here and connect it again. If not, somebody could be in between.");
          }
          return fetch(address + "/admin", { ...options, method: "POST", body: text });
        }
        if (!safe.has(at)) {
          safe.add(at);
          keep([...safe]);
        }
        const name = one.salt + "|" + password;
        if (made.size > 50) made.clear();
        if (!made.has(name)) made.set(name, keysOf(String(password || ""), one.salt));
        const keys = await made.get(name), id = randomBytes(12).toString("hex"), when = Math.floor(Date.now() / 1000 + one.ahead);
        const body = scramble(keys["ask lock"], id, Buffer.from(JSON.stringify(ask))).toString("base64");
        const back = await fetch(address + "/admin", { ...options, method: "POST", body: JSON.stringify({ sealed: { salt: one.salt, id, at: when, body, sign: sign(keys["ask sign"], `${id}|${when}|${body}`).toString("hex") } }) });
        const said = await back.json().catch(() => null), open = (data) => ({ status: back.status, ok: back.ok, json: async () => data });
        if (said && said.stale === true) {
          met.delete(at);
          continue;
        }
        const answer = said && said.sealed;
        if (answer && typeof answer === "object") {
          const want = sign(keys["answer sign"], `${id}|${answer.id}|${back.status}|${answer.body}`), has = Buffer.from(String(answer.sign || ""), "hex");
          if (has.length !== want.length || !timingSafeEqual(has, want)) throw trouble("Somebody changed the server's answer on the way, so it was thrown away.");
          return open(JSON.parse(scramble(keys["answer lock"], answer.id, Buffer.from(answer.body, "base64")).toString()));
        }
        // only a no may come in the open
        if (said && said.ok === true) throw trouble("Something else answered instead of your server, so its answer was thrown away.");
        return open(said);
      }
      throw trouble("Your server didn't take the encrypted question. Try again.");
    },
  };
}
