// Script links on the page Script: a line for executors, and a website for everyone who opens it in a browser.
import { h, pic } from "./art.js";
import { glyph } from "./badge.js";

const PART = 180000, TOKEN = "https://github.com/settings/personal-access-tokens/new";
const sized = (n) => (n >= 1e6 ? `${Number((n / 1e6).toFixed(1))} MB` : `${Math.max(1, Math.round(n / 1000))} KB`);
const out = (href, ...words) => h("a", { href, target: "_blank", rel: "noopener noreferrer" }, ...words);

export function loader({ get, doing, sure, toast, line, mono, ago, number, top }) {
  let open = "", from = "", way = "file", box = null, turn = 0;

  const text64 = (bytes) => { let s = ""; for (let i = 0; i < bytes.length; i += 8192) s += String.fromCharCode(...bytes.subarray(i, i + 8192)); return btoa(s); };
  // a file goes up in parts, because a server only takes so much at once
  async function upload(id, file, most, tell) {
    const bytes = new Uint8Array(await file.arrayBuffer()), all = Math.max(1, Math.ceil(bytes.length / PART));
    if (bytes.length === 0) return { ok: false, message: "There's nothing in this file." };
    if (bytes.length > most) return { ok: false, message: `A script can be up to ${sized(most)} here.` };
    let mark = "", back = null;
    for (let i = 0; i < all; i++) {
      if (all > 1) tell(`Uploading, ${Math.round((i / all) * 100)}%`);
      back = await get("run-put", { id, mark, part: i, last: i === all - 1, data: text64(bytes.subarray(i * PART, (i + 1) * PART)), file: file.name });
      if (!back.ok) return back;
      mark = back.mark;
    }
    return back;
  }
  function drop(words, small, take) {
    const said = h("small", {}, small), file = h("input", { type: "file", accept: ".lua,.luau,.txt", hidden: true, onchange: () => { if (file.files[0]) take(file.files[0], tell); file.value = ""; } }), tell = (now) => { said.textContent = now || small; };
    const e = h("div.n-dropfile", {}, h("button", { type: "button", onclick: () => file.click() }, h("span.n-round", {}, glyph("upload", 20)), h("span", {}, h("b", {}, words), said)), file);
    e.addEventListener("dragover", (x) => { if ([...x.dataTransfer.types].includes("Files")) { x.preventDefault(); e.classList.add("n-over"); } });
    e.addEventListener("dragleave", (x) => { if (!e.contains(x.relatedTarget)) e.classList.remove("n-over"); });
    e.addEventListener("drop", (x) => { x.preventDefault(); e.classList.remove("n-over"); if (x.dataTransfer.files[0]) take(x.dataTransfer.files[0], tell); });
    return Object.assign(e, { tell });
  }
  const token = (back) => {
    const t = line(back.token ? "Another GitHub token" : "GitHub token", { secret: true, hint: "github_pat_...", most: 300 }), b = h("button.go.small.calm", { type: "button" }, "Save it");
    b.onclick = async () => { if (!t.input.value.trim()) return void toast("Paste the token first."); if (await doing(b, () => get("run-token", { token: t.input.value.trim() }))) { t.input.value = ""; back.token = true; toast("Saved. Your server can read your private repos now"); } };
    return h("details.n-extra", {}, h("summary", {}, back.token ? "Your GitHub token is saved" : "Is the repo private?"), h("div.fields", {}, h("p.say", {}, "Your server needs a token to read a private repo. ", out(TOKEN, "Make one on GitHub"), ", pick only that repo, and under Permissions turn on Contents, Read-only."), t, h("div.row", {}, b)));
  };
  const lane = (id, art, name, words) => h("button", { type: "button", role: "radio", "data-run": id, "aria-checked": String(way === id) }, h("span.n-sign", {}, art), h("span", {}, h("b", {}, name), h("small", {}, words)));

  // where the script comes from: the same for a new one and for one that's there
  function source(back, act) {
    const place = h("div"), show = () => {
      if (way === "file") return void place.replaceChildren(drop("Pick your script, or drop it here", `A .lua or .txt file, up to ${sized(back.bytes)}. An obfuscated one is fine.`, act.file));
      const link = line("The file on GitHub", { hint: "https://github.com/you/script/blob/main/script.lua", value: act.link || "", most: 400, about: "Its address, or your whole loadstring. A new version on GitHub goes out by itself." });
      place.replaceChildren(h("div.fields", {}, link, h("div.row", {}, h("button.go", { type: "button", onclick: (e) => (link.input.value.trim() ? act.hub(e.currentTarget, link.input.value.trim()) : toast("Paste the address first.")) }, act.word)), token(back)));
    };
    const lanes = h("div.n-lanes.n-from", { role: "radiogroup", "aria-label": "Where it comes from" }, lane("file", glyph("file-code", 22), "From a file", "You put up new versions here"), lane("github", glyph("git-branch", 22), "From GitHub", "Follows your repo by itself"));
    for (const b of lanes.children) b.onclick = () => { way = b.dataset.run; for (const o of lanes.children) o.setAttribute("aria-checked", String(o === b)); show(); };
    show();
    return [lanes, place];
  }

  // the page, like somebody in a browser sees it
  function web(d) {
    const e = h("div.n-web"), short = d.url.replace(/^https?:\/\//, "");
    const draw = () => {
      const color = /^#[0-9a-f]{6}$/i.test(d.color) ? d.color : "", dark = color && [1, 3, 5].reduce((n, i, k) => n + parseInt(color.slice(i, i + 2), 16) * [0.3, 0.59, 0.11][k], 0) < 125, name = d.title || d.name || "Your script", bar = h("div.n-webbar", {}, h("i"), h("i"), h("i"), h("span", {}, d.page === "away" ? (d.away || "https://your-website.com").replace(/^https?:\/\//, "") : short));
      e.style.cssText = color ? `--a:${color};--b:${color};--ink:${dark ? "#fff" : "#14090f"}` : "";
      const words = d.text || (d.line ? "This address is for your executor, not for a browser. Copy the line below and run it there." : "This address is for an executor. There's nothing to see in a browser.");
      e.replaceChildren(bar, d.page === "own" ? h("div.n-websheet", {}, h("span.n-webletter", {}, d.picture ? glyph("image", 22) : [...name][0].toUpperCase()), h("h3", {}, name), h("p", {}, words), d.line && h("code", {}, d.code), d.buttons.filter((b) => b.link || b.name).map((b, i) => h("span.n-webgoes" + (i > 0 || d.line ? ".n-webquiet" : ""), {}, b.name || (/discord\.(gg|com)/i.test(b.link) ? "Join the Discord" : "Open"))), h("small", {}, "Made with ", h("b", {}, "Nyx")))
        : h("div.n-websheet.n-webplain", {}, glyph(d.page === "away" ? "external-link" : "eye-off", 26), h("h3", {}, d.page === "away" ? "Your own website" : "Nothing here"), h("p", {}, d.page === "away" ? "People land there right away." : "This page doesn't exist. Check the address.")));
    };
    draw();
    return { e, draw };
  }

  const back_ = () => h("button.link.n-back", { type: "button", onclick: () => { open = ""; load(box, from); } }, pic("more"), "All script links");
  const head = (words, about) => h("header.n-loads", {}, h("h2", {}, words), about && h("p.say", {}, about));
  // what the server answered is drawn right away, so nothing typed in the meantime gets lost
  const done = (back, run, words, still) => { if (!box.isConnected) return; open = run.id; toast(words); turn++; const i = back.runs.findIndex((x) => x.id === run.id); if (i < 0) back.runs.push(run); else back.runs[i] = run; one(back, run); if (!still) top(); };

  function fresh(back) {
    const name = line("Name", { hint: "My script", most: 60, about: "People see it on the page, and it's in the address." });
    const make = async (work) => {
      if (!name.input.value.trim()) { name.input.focus(); toast("Give it a name first."); return null; }
      return work({ name: name.input.value.trim() });
    };
    const act = {
      word: "Make the link",
      file: (file, tell) => make(async (run) => {
        tell("One moment");
        const made = await get("run-new", { run }), next = made.ok ? await upload(made.run.id, file, back.bytes, tell) : made;
        tell("");
        if (next.ok) return done(back, next.run, "Your link is ready");
        if (made.ok) await get("run-drop", { id: made.run.id });
        if (!next.late) toast(next.message || "That didn't work.");
      }),
      hub: (b, link) => make(async (run) => { const next = await doing(b, () => get("run-new", { run, link })); if (next) done(back, next.run, "Your link is ready"); }),
    };
    box.replaceChildren(...[back.runs.length > 0 && back_(), h("div.n-card.n-talk", {}, head("New script link", "Executors get your script from this link. Everyone who opens it in a browser gets a website."), h("div.fields", {}, name), source(back, act))].filter(Boolean));
  }

  function one(back, r) {
    const d = structuredClone(r), scene = web(d), hub = r.from === "github", look = () => scene.draw(), here = /^https?:\/\/(localhost|127\.)/i.test(r.url);
    const text = (label, field, more) => { const e = line(label, { value: d[field], ...more }); e.input.addEventListener("input", () => { d[field] = e.input.value; look(); }); return e; };
    const tick = (field, words, about) => { const i = h("input", { type: "checkbox" }); i.checked = d[field]; i.onchange = () => { d[field] = i.checked; look(); }; return h("div", {}, h("label.tick", {}, i, words), about && h("small", {}, about)); };
    const save = async (b, more, words) => { const next = await doing(b, () => get("run-set", { id: r.id, run: more })); if (next && box.contains(b)) done(back, next.run, words, true); };
    way = r.from;
    const swap = { word: "Take it from here", link: hub ? `https://github.com/${r.repo}/blob/${r.branch || "HEAD"}/${r.path}` : "", file: async (file, tell) => { tell("One moment"); const next = await upload(r.id, file, back.bytes, tell); tell(""); if (next.ok) done(back, next.run, "Everyone who starts it now gets the new one"); else if (!next.late) toast(next.message || "That didn't work."); }, hub: async (b, link) => { const next = await doing(b, () => get("run-hub", { id: r.id, link })); if (next) done(back, next.run, "It follows this file now"); } };
    while (d.buttons.length < 2) d.buttons.push({ name: "", link: "" });
    const links = d.buttons.map((b, i) => { const n = line(`Button ${i + 1}`, { value: b.name, hint: "Join the Discord", most: 30 }), l = line("Leads to", { value: b.link, hint: i ? "https://" : "https://discord.gg/yourserver", most: 500 }); n.classList.remove("wide"); l.classList.remove("wide"); n.input.oninput = () => { b.name = n.input.value; look(); }; l.input.oninput = () => { b.link = l.input.value; look(); }; return [n, l]; });
    const own = h("div.fields"), kinds = h("div.n-opts", { role: "radiogroup", "aria-label": "What a browser shows" }, back.pages.map((p) => h("button", { type: "button", role: "radio", "aria-checked": String(d.page === p.id), onclick: (e) => { d.page = p.id; for (const b of e.currentTarget.parentNode.children) b.setAttribute("aria-checked", String(b === e.currentTarget)); fill(); look(); } }, h("b", {}, p.name), h("small", {}, p.about))));
    const parts = { own: [text("Title", "title", { hint: r.name, most: 80, need: false }), text("Text", "text", { long: true, most: 600, need: false, hint: "Empty is a normal text" }), h("div.field.wide", {}, tick("line", "Show the line to copy")), ...links.flat(), h("details.n-extra", { open: !!(d.picture || d.color) }, h("summary", {}, "Picture and color"), h("div.fields", {}, text("Picture", "picture", { hint: "https://", most: 500, about: "A link to a square picture. Empty shows the first letter." }), text("Color", "color", { hint: "#ff6b4a", most: 7 })))], away: [text("Your website", "away", { hint: "https://", most: 500 })], empty: [h("p.say", {}, "They see the same as for an address that doesn't exist.")] };
    const fill = () => own.replaceChildren(...parts[d.page]);
    fill();
    const { id } = r, send = (e) => save(e, { name: d.name, title: d.title, text: d.text, page: d.page, away: d.page === "away" ? d.away : r.away, line: d.line, buttons: d.buttons.filter((b) => b.name || b.link), picture: d.picture, color: d.color, steps: d.steps, tools: d.tools, said: d.said }, "Saved");
    box.replaceChildren(back_(), ...[
      h("div.n-card.n-talk", {}, h("header.n-title", {}, h("h2", {}, r.name), h("em.pill" + (r.on && r.ready ? ".good" : ""), {}, !r.ready ? "Empty" : r.on ? "On" : "Switched off")),
        h("p.say", {}, "Put this line where people get your script. It stays the same when you update."), mono(r.code, "Copy the line"),
        here && h("div.item.n-alert", {}, glyph("alert-triangle", 20), h("div", {}, h("b", {}, "This address only works on this computer"), h("small", {}, "Connect your server with the address people use, then the right line shows up here."))),
        h("p.n-facts2", {}, `Loaded ${number(r.loads)} ${r.loads === 1 ? "time" : "times"}${r.last ? `, last ${ago(r.last)}` : ""}. Opened in a browser ${number(r.views)} ${r.views === 1 ? "time" : "times"}.`),
        h("div.row", {}, h("a.go.small.calm", { href: r.url, target: "_blank", rel: "noopener noreferrer" }, "See the page"), h("button.go.small.calm", { type: "button", onclick: (e) => save(e.currentTarget, { on: !r.on }, r.on ? "Nobody can load it now" : "It loads again") }, r.on ? "Switch it off" : "Switch it on"),
          h("button.go.small.calm.n-red", { type: "button", onclick: async (e) => { const b = e.currentTarget; if (await sure("Delete this script link?", "It stops loading for everyone who has the line. This can't be undone.", "Delete it", "Keep it") && await doing(b, () => get("run-drop", { id }))) { open = ""; toast("Deleted"); load(box, from, true); } } }, "Delete it"))),
      r.why && h("div.item.n-alert.n-gap", {}, glyph("alert-triangle", 20), h("div", {}, h("b", {}, "The newest version didn't load"), h("small", {}, `${r.why} People still get the version from before.`))),
      hub && !r.hidden && h("div.item.n-alert.n-gap", {}, glyph("eye", 20), h("div", {}, h("b", {}, "Everybody can still read this on GitHub"), h("small", {}, "The repo is public. Put the script in a new private repo and take it from there. Then replace the old file with the line above, so old loadstrings keep working. A public repo also keeps every old version."))),
      !hub && h("div.item.n-hub.n-gap", {}, glyph("lightbulb", 20), h("div", {}, h("b", {}, "Was it on GitHub before?"), h("small", {}, "Replace the old file there with the line above, so old loadstrings keep working. Old versions stay in a public repo's history until you delete the repo."))),
      h("div.n-card.n-talk.n-gap", {}, head("The script", r.ready ? `${hub ? `${r.path} from ${r.repo}` : r.file || "Your file"}, ${sized(r.size)}, changed ${ago(r.changed)}.` : "There's no script in it yet."), hub && h("div.row", {}, h("button.go.small", { type: "button", onclick: async (e) => { const next = await doing(e.currentTarget, () => get("run-pull", { id })); if (next) done(back, next.run, next.fresh ? "Everyone who starts it now gets the new one" : "It's the newest one already"); } }, "Get the newest now")), source(back, swap)),
      h("div.n-card.n-talk.n-gap", {}, head("What a browser shows"), h("div.n-write", {}, h("div", {}, kinds, own, h("details.n-extra", {}, h("summary", {}, "Protection and more"), h("div.fields.n-ticks", {}, text("Name", "name", { most: 60 }), tick("steps", "Hand it out in two steps", "The line only gets a second address that works for 3 minutes. Copying the line's address into a program isn't enough then."), tick("tools", "Download programs get the page too", "curl, Python, Postman and the like. Turn it off if somebody's executor gets the page by mistake."), text("What it says when it's switched off", "said", { need: false, most: 200, hint: "Back tomorrow" }))), h("div.row.n-gap", {}, h("button.go", { type: "button", onclick: (e) => send(e.currentTarget) }, "Save", pic("next", 2.4)))), h("div.n-peek", {}, scene.e))),
      h("p.say.n-gap", {}, "This keeps your code away from everyone who just opens the link. Somebody who runs it and knows what they're doing can still get at what their executor loads, so keep obfuscating it."),
    ].filter(Boolean));
  }

  async function load(into, where, quick) {
    box = into;
    if (from !== where) [open, from] = ["", where];
    const mine = ++turn, back = await get("runs", {}, quick);
    if (mine !== turn || back.late || !box.isConnected) return;
    if (!back.ok) return void box.replaceChildren(h("p.nothing", {}, back.message));
    const r = back.runs.find((x) => x.id === open);
    if (open === "new") return fresh(back);
    if (r) return one(back, r);
    open = "";
    const add = h("button.go.small", { type: "button", onclick: () => { open = "new"; way = "file"; fresh(back); } }, pic("fresh"), "New script link");
    if (back.runs.length === 0) return void box.replaceChildren(h("div.n-empty.n-small2", {}, h("span.n-round.n-large", {}, glyph("eye-off", 26)), h("h2", {}, "Hide your script's code"), h("p", {}, "People still load it with one line. Whoever opens that link in a browser gets a website with your Discord on it, not the code."), add));
    box.replaceChildren(h("div.row.n-steer", {}, back.runs.length < back.most && add), h("div.n-list", {}, back.runs.map((x) => h("button.n-row.n-thing2" + (x.on && x.ready ? ".n-on" : ""), { type: "button", onclick: () => { open = x.id; one(back, x); top(); } }, h("i.n-lamp" + (x.why ? ".n-bad" : ""), { "aria-hidden": "true" }), h("span", {}, h("b", {}, x.name), h("small", {}, x.why || `${x.from === "github" ? x.repo : x.file || "No file yet"}${x.ready ? `, changed ${ago(x.changed)}` : ""}`)), h("span", {}, !x.on ? "Switched off" : `${number(x.loads)} ${x.loads === 1 ? "start" : "starts"}`)))));
  }
  load.home = () => { open = ""; };
  return load;
}
