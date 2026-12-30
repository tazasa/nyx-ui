// In-game announcements: writing one, how it looks on people's screens, and the ones from before.
import { h, pic } from "./art.js";
import { glyph } from "./badge.js";
import { chooser } from "./chooser.js";

const ART = { info: "megaphone", good: "check", warn: "alert-triangle", bad: "x-circle" };
const STEPS = [5, 10, 15, 20, 25, 30, 45, 60, 75, 90, 120, 150, 180, 240, 300];
export function lasting(n) {
  const minutes = Math.floor(n / 60), seconds = n % 60;
  return [minutes > 0 && `${minutes} ${minutes === 1 ? "minute" : "minutes"}`, seconds > 0 && `${seconds} seconds`].filter(Boolean).join(" ");
}

export function ingame({ get, chips, line, doing, sure, toast, ago, number, name, calm, settings, bot, top }) {
  let draft = null, from = "";

  // the pop-up like people see it, in the colors of the theme
  function screen(d) {
    const card = h("div.n-pop"), box = h("div.n-screen", {}, card);
    let timer = 0;
    const leave = () => { clearTimeout(timer); box.classList.add("n-away"); timer = setTimeout(() => box.classList.remove("n-away", "n-runs"), calm ? 500 : 1300); };
    const draw = () => {
      const fill = h("i", { style: `--for:${d.show}s` });
      box.dataset.at = d.place || "Top";
      box.dataset.kind = d.tint === "kind" ? d.kind : "";
      card.replaceChildren(h("span.n-round", {}, glyph(ART[d.kind] || ART.info, 19)), h("div", {}, h("p", {}, h("b", {}, "Announcement"), h("span", {}, name())), (d.title || !d.text) && h("h4", {}, d.title || "Your title"), (d.text || !d.title) && h("small", {}, d.text || "Your text")),
        d.pin ? h("span.n-pinned", { title: "Pinned: nobody can close it" }, glyph("pin", 15)) : h("button", { type: "button", "aria-label": "Close it, like people can", onclick: leave }, pic("x")), h("div.n-fuse", {}, fill));
      fill.onanimationend = leave;
    };
    const play = () => {
      clearTimeout(timer);
      box.classList.remove("n-away", "n-runs");
      void box.offsetWidth;
      box.classList.add("n-runs");
    };
    draw();
    return { box, draw, play, still: () => { clearTimeout(timer); box.classList.remove("n-away", "n-runs"); } };
  }

  return async function load(box, spot) {
    const back = await get("notes");
    if (back.late || !box.isConnected) return;
    if (!back.ok) return void box.replaceChildren(h("p.nothing", {}, back.message));
    if (from !== spot) [draft, from] = [null, spot];
    const fresh = () => ({ id: "", live: false, title: "", text: "", kind: "info", below: "", ...back.start });
    draft ||= fresh();
    const d = draft, scene = screen(d), look = () => { scene.still(); scene.draw(); };
    const text = (label, field, more) => { const e = line(label, { value: d[field], ...more }); e.input.addEventListener("input", () => { d[field] = e.input.value; look(); }); return e; };

    const steps = [...new Set([...STEPS, d.show])].filter((n) => n >= back.least && n <= back.most).sort((a, b) => a - b), said = h("output"), slide = h("input", { type: "range", min: "0", max: String(steps.length - 1), step: "1", "aria-label": "How long it's on screen" });
    const sized = () => { said.textContent = lasting(d.show); slide.setAttribute("aria-valuetext", lasting(d.show)); slide.style.setProperty("--at", `${(slide.value / slide.max) * 100}%`); };
    slide.value = String(steps.indexOf(d.show));
    slide.oninput = () => { d.show = steps[Number(slide.value)]; sized(); look(); };
    sized();
    const either = (label, list, now, set) => h("div.n-opts", { role: "radiogroup", "aria-label": label }, list.map(([id, words, about]) => h("button", { type: "button", role: "radio", "aria-checked": String(now() === id), onclick: (e) => { set(id); for (const b of e.currentTarget.parentNode.children) b.setAttribute("aria-checked", String(b === e.currentTarget)); look(); } }, h("b", {}, words), about && h("small", {}, about))));
    const pick = (label, list, field, none) => chooser({ label, options: () => list.map((o) => ({ id: o.id, name: o.name })), get: () => String(d[field] === "" ? none : d[field]), set: (v) => { d[field] = field === "lasts" ? Number(v) : v === none ? "" : v; look(); } });

    const send = async (e, again) => {
      const done = await doing(e, () => get("note", { id: d.id, again, note: { title: d.title, text: d.text, kind: d.kind, show: d.show, pin: d.pin, place: d.place || "own", tint: d.tint || "theme", lasts: d.lasts, below: d.below } }));
      if (!done) return;
      toast(done.sent ? `It's on its way. People see it ${back.soon || "within a few minutes"}` : "Changed. Who saw it already doesn't see it again");
      draft = null;
      load(box, spot);
    };
    const edit = (n) => { draft = { ...fresh(), ...n }; load(box, spot); top(); };
    const rows = back.notes.map((n) => h("div.n-row.n-post", {}, h("button", { type: "button", onclick: () => edit(n) }, h("span", {}, h("b", {}, n.title || n.text), h("small", {}, `${lasting(n.show)}${n.pin ? ", pinned" : ""}. ${number(n.seen)} ${n.seen === 1 ? "person" : "people"} saw it. ${n.live && n.until ? "Ends " + ago(n.until) : n.live ? "Goes on until you stop it" : "Sent " + ago(n.at)}`)), n.live ? h("em.pill.good", {}, "Going out") : h("em.pill", {}, "Over")),
      n.live && h("button.n-icon", { type: "button", title: "Stop it", "aria-label": "Stop it", onclick: async (e) => { if (await doing(e.currentTarget, () => get("unnote", { id: n.id, stop: true }))) { toast("Nobody new sees it anymore"); if (d.id === n.id) draft = null; load(box, spot); } } }, glyph("hand", 17)),
      h("button.n-icon", { type: "button", title: "Delete", "aria-label": "Delete", onclick: async (e) => { const b = e.currentTarget; if (!(await sure("Delete this announcement?", n.live ? "Nobody new sees it anymore, and it's gone from this list." : "It's gone from this list.", "Delete it", "Keep it"))) return; if (await doing(b, () => get("unnote", { id: n.id }))) { if (d.id === n.id) draft = null; load(box, spot); } } }, glyph("trash-2", 17))));

    const every = back.every >= 60 ? (back.every === 60 ? "every minute" : `every ${Math.round(back.every / 60)} minutes`) : `every ${back.every} seconds`;
    box.replaceChildren(h("div.n-write", {},
      h("div", {}, d.id && h("div.item.n-editing", {}, glyph("pencil", 18), h("div", {}, h("b", {}, d.live ? "Changing one that's going out" : "Using one from before")), h("button.go.small.calm", { type: "button", onclick: () => { draft = null; load(box, spot); } }, "Write a new one")),
        chips(back.kinds.map((k) => [k.id, k.name, glyph(ART[k.id] || ART.info, 16)]), () => d.kind, (v) => { d.kind = v; look(); }, "What it's about"),
        h("div.fields", {}, text("Title", "title", { most: 80, hint: "Update in 10 minutes" }), text("Text", "text", { long: true, most: 400, hint: "Save your config, the script restarts by itself." }),
          h("div.field.wide.n-long", {}, h("span", {}, "How long it's on screen", said), slide, h("small", {}, "From 5 seconds to 5 minutes. A long one folds into a slim bar after a while, so it isn't in the way.")),
          h("div.field.wide", {}, h("span", {}, "Can people close it?"), either("Can people close it?", [["no", "Yes, they can close it", "With the X, or by clicking on it"], ["yes", "No, it's pinned", "It goes away by itself"]], () => (d.pin ? "yes" : "no"), (v) => { d.pin = v === "yes"; })),
          h("div.field.wide", {}, h("span", {}, "Who sees it"), pick("Who sees it", back.whom, "lasts", "")),
          h("details.n-extra", { open: !!(d.place || d.tint || d.below) }, h("summary", {}, "Place, colors and versions"), h("div.fields", {}, h("div.field", {}, h("span", {}, "Where it pops up"), pick("Where it pops up", back.places, "place", "own")), h("div.field", {}, h("span", {}, "Its colors"), pick("Its colors", back.tints, "tint", "theme")), text("Only for versions older than", "below", { hint: "1.5", most: 24, need: false, about: "Leave it empty for everyone." })))),
        h("div.row", {}, h("button.go", { type: "button", onclick: (e) => send(e.currentTarget, !d.live) }, d.live ? "Save the change" : "Send it", pic("next", 2.4)), d.live && h("button.go.calm", { type: "button", onclick: (e) => send(e.currentTarget, true) }, "Send it again to everyone"))),
      h("div.n-peek", {}, h("header.n-seen", {}, h("h2", {}, "How it looks in the game"), !calm && h("button.go.small.calm", { type: "button", onclick: scene.play }, glyph("play", 14), "Play it")), scene.box, h("p.say", {}, "It pops up over the game. People keep playing, and nobody has to press anything."))),
    h("div.item.n-hub", {}, glyph("timer", 20), h("div", {}, h("b", {}, back.soon ? `Running scripts hear about it ${back.soon}` : `Scripts ask your server ${every}`), h("small", {}, back.soon ? "The more people play, the longer it can take. They need PlayerLog with Online or Analytics." : "They need PlayerLog with Online or Analytics.")), bot() && h("button.go.small.calm", { type: "button", onclick: settings }, "What new ones start with")),
    h("h2.n-gap", {}, "Your in-game announcements"), rows.length > 0 ? h("div.n-list", {}, rows) : h("p.say", {}, bot() ? "Nothing sent yet. Staff can also use /announce game in Discord." : "Nothing sent yet."));
  };
}
