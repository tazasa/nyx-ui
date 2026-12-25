// A dropdown with a search bar on top, for lists that are too long to scroll through.
import { h, svg } from "./art.js";

const FIND = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5"/></svg>';
let count = 0;

// options: [{ id, name, art }], art draws the picture in front. seek(text) can give its own order, extra(text) one more option for what was typed
export function chooser({ label, options, get, set, many = false, tiles = false, seek, extra, hint, show, wide = 0 }) {
  const id = "pick" + ++count, words = h("span.lbl"), art = h("span.art"), button = h("button.choose", { type: "button", "aria-label": label, "aria-haspopup": "listbox", "aria-expanded": "false" }, art, words, h("i.down"));
  const input = h("input", { type: "text", role: "combobox", autofocus: true, "aria-label": `Search: ${label}`, "aria-controls": id, "aria-expanded": "true", "aria-autocomplete": "list", placeholder: hint || `Search ${options().length} choices`, autocomplete: "off", spellcheck: "false" });
  const wipe = h("button.wipe", { type: "button", "aria-label": "Clear the search", tabindex: "-1", onclick: () => { input.value = ""; fill(); input.focus(); } }, h("span", { html: svg("x", 2.6) }));
  const list = h("div.found" + (tiles ? ".tiled" : ""), { id, role: "listbox", "aria-label": label, "aria-multiselectable": many ? "true" : null }), none = h("p.nothing", { role: "status" }), foot = h("div.picked-foot");
  const panel = h("div.chooser", { popover: "auto" }, h("label.find", {}, h("span", { html: FIND }), input, wipe), list, none, foot);
  let found = [], drawn = 0, now = 0;

  const has = (o) => (many ? get().includes(o.id) : get() === o.id);
  function row(o, i) {
    const e = h("div.one", { role: "option", id: `${id}-${i}`, "aria-selected": String(has(o)), title: tiles ? o.name : null }, o.art && h("span.art", {}, o.art()), h("span.name", {}, o.name), h("span.tick2", { html: svg("check", 3.4) }));
    e.addEventListener("pointerdown", (x) => x.preventDefault());
    e.addEventListener("click", () => take(i));
    return e;
  }
  function more(to) {
    if (to <= drawn) return;
    list.append(...found.slice(drawn, to).map((o, i) => row(o, drawn + i)));
    drawn = Math.min(to, found.length);
  }
  function at(i, scroll = true) {
    list.children[now]?.classList.remove("now");
    now = Math.max(0, Math.min(i, found.length - 1));
    more(now + 60);
    const e = list.children[now];
    if (!e) return input.removeAttribute("aria-activedescendant");
    e.classList.add("now");
    input.setAttribute("aria-activedescendant", e.id);
    if (scroll) e.scrollIntoView({ block: "nearest" });
  }
  function fill() {
    const text = input.value.trim(), low = text.toLowerCase(), all = options(), own = text && extra?.(text);
    const by = new Map(all.map((o) => [o.id, o]));
    found = !low ? all : seek ? seek(low).map((x) => by.get(x)).filter(Boolean) : all.filter((o) => low.split(/\s+/).every((w) => o.name.toLowerCase().includes(w))).sort((a, b) => b.name.toLowerCase().startsWith(low) - a.name.toLowerCase().startsWith(low));
    if (own) found = [own, ...found];
    wipe.hidden = !text;
    list.replaceChildren();
    list.scrollTop = drawn = 0;
    none.hidden = found.length > 0;
    none.textContent = found.length > 0 ? "" : `Nothing called "${text}".`;
    more(120);
    at(low ? 0 : Math.max(0, found.findIndex(has)));
    count2();
  }
  const count2 = () => { foot.hidden = !many; if (many) foot.replaceChildren(h("span", {}, `${get().length} picked`), h("button.go.small", { type: "button", onclick: () => panel.hidePopover() }, "Done")); };
  function take(i) {
    const o = found[i];
    if (!o) return;
    if (many) {
      set(has(o) ? get().filter((x) => x !== o.id) : [...get(), o.id]);
      list.children[i].setAttribute("aria-selected", String(has(o)));
      at(i, false);
      count2();
      look();
      return;
    }
    panel.hidePopover();
    set(o.id);
    look();
  }
  function place() {
    const r = button.getBoundingClientRect(), width = Math.min(Math.max(r.width, wide), innerWidth - 24), under = innerHeight - r.bottom - 18, over = r.top - 18, up = under < 300 && over > under;
    panel.style.cssText = `width:${width}px;left:${Math.max(12, Math.min(r.left, innerWidth - width - 12))}px;max-height:${Math.min(430, up ? over : under)}px;${up ? `bottom:${innerHeight - r.top + 7}px;top:auto` : `top:${r.bottom + 7}px;bottom:auto`}`;
    panel.classList.toggle("up", up);
  }
  function look() {
    const o = show?.() || options().find((x) => x.id === get()) || { name: "Pick one" };
    words.textContent = o.name;
    art.replaceChildren(...(o.art ? [o.art()] : []));
    art.hidden = !o.art;
  }
  const away = (e) => {
    if (e.type !== "resize" && panel.contains(e.target)) return;
    const r = button.getBoundingClientRect(), top = button.closest("#page")?.getBoundingClientRect().top || 0;
    if (r.width > 0 && r.bottom > top + 10 && r.top < innerHeight - 90) place(); else panel.hidePopover();
  };
  panel.addEventListener("beforetoggle", (e) => { if (e.newState === "open") { button.focus({ preventScroll: true }); input.value = ""; place(); fill(); } });
  panel.addEventListener("toggle", (e) => {
    const open = e.newState === "open";
    button.setAttribute("aria-expanded", String(open));
    for (const kind of ["resize", "scroll"]) window[open ? "addEventListener" : "removeEventListener"](kind, away, true);
    if (open) at(now);
  });
  list.addEventListener("scroll", () => { if (list.scrollTop + list.clientHeight > list.scrollHeight - 300) more(drawn + 120); });
  input.addEventListener("input", fill);
  input.addEventListener("keydown", (e) => {
    const across = tiles ? Math.max(1, getComputedStyle(list).gridTemplateColumns.split(" ").length) : 1;
    const step = { ArrowDown: across, ArrowUp: -across, PageDown: across * 5, PageUp: -across * 5, ...(tiles ? { ArrowRight: 1, ArrowLeft: -1 } : {}) }[e.key];
    if (step && !(tiles && /Left|Right/.test(e.key) && input.value)) { e.preventDefault(); at(now + step); }
    else if (e.key === "Enter") { e.preventDefault(); e.stopPropagation(); take(now); }
  });
  button.popoverTargetElement = panel;
  button.addEventListener("keydown", (e) => { if (e.key === "ArrowDown" && !panel.matches(":popover-open")) { e.preventDefault(); panel.showPopover(); } });
  look();
  const e = h("span.chooses", {}, button, panel);
  return Object.assign(e, { look });
}
