// Turns an example from the docs into a whole script: what it leaves out goes in front of it.
import { compile, outline } from './luau.js';
import { LOAD } from './lua.js';
import { options, nested } from './known.js';

const free = (code) => new Set([...compile(code).code.matchAll(/\$g\("([^"]+)"\)/g)].map((m) => m[1]));
const indent = (s) => s.replace(/^(?=.)/gm, '\t');
const WINDOW = 'local Window = Nyx:CreateWindow({ Title = "My Hub", Credit = "Below" })';
const SETTLED = 'local function settled(seconds, fn)\n\tlocal pending\n\treturn function(...)\n\t\tlocal args = table.pack(...)\n\t\tif pending then task.cancel(pending) end\n\t\tpending = task.delay(seconds, function()\n\t\t\tfn(table.unpack(args, 1, args.n))\n\t\tend)\n\tend\nend\n';
const filling = (w) => `local Main = ${w}:AddTab({ Name = "Main", Icon = "home" })
local Player = Main:AddSection({ Name = "Player", Icon = "user" })
Player:AddToggle({ Name = "Auto farm", Default = true })
Player:AddSlider({ Name = "Walk speed", Min = 16, Max = 100, Default = 40 })
Player:AddDropdown({ Name = "Area", Options = { "Beach", "Forest", "Cave" }, Default = "Beach" })`;
// names the examples use without making them
const THINGS = {
  Aim: 'local Aim = Tab:AddSection({ Name = "Aim", Icon = "crosshair" })',
  Smoothness: 'local Smoothness = Section:AddSlider({ Name = "Smoothness", Min = 0, Max = 10, Default = 4 })',
  Slider: 'local Slider = Section:AddSlider({ Name = "Walk speed", Min = 16, Max = 100, Default = 40, Description = "How fast you walk." })',
  Paragraph: 'local Paragraph = Section:AddParagraph({ Title = "About", Content = "A few words about your script." })',
};
const LISTS = {
  items: '{ "Sword", "Bow", "Axe", "Lantern", "Shield", "Map", "Rope", "Torch", "Compass", "Boat" }',
  rarities: '{ "Common", "Uncommon", "Rare", "Epic", "Legendary" }', pets: '{ "Cat", "Dog", "Owl", "Fox", "Bat", "Frog", "Moth", "Hare", "Seal", "Crab" }',
  effects: '{ "Glow", "Smoke", "Sparks", "Trail" }', espBoxes: '{}', Done: '3', Paused: 'false', Wave: '1',
};

// the whole script, or null for an example that isn't one
export function complete(src) {
  let code = src.trim().replace(/^Nyx:CreateWindow/m, 'local Window = Nyx:CreateWindow'), names;
  // options without anything around them
  const m = /^([A-Z]\w*) = /.exec(code.replace(/^(\s*--[^\n]*\n)+/, ''));
  if (m) {
    if (!/[,;]\s*(--[^\n]*)?$/.test(code)) code += ',';
    const knows = (list) => list.some((o) => o[0] === m[1]);
    if (knows(options.CreateWindow)) code = `local Window = Nyx:CreateWindow({\n${/^Title = /m.test(code) ? '' : '\tTitle = "My Hub",\n'}${/^Credit = /m.test(code) ? '' : '\tCredit = "Below",\n'}${indent(code)}\n})`;
    else if (knows(nested.KeySystem)) code = `local Window = Nyx:CreateWindow({\n\tTitle = "My Hub",\n\tCredit = "Below",\n\tKeySystem = {\n\t\tKeys = { "DEMO-KEY" },\n\t\tNote = "The key is DEMO-KEY.",\n${indent(indent(code))}\n\t},\n})`;
    else if (m[1] === 'Rows') code = `Nyx:AddPlayerBillboards({\n${indent(code)}\n})`;
    else return null;
  }
  try { names = free(code); } catch { return null; }
  const head = [], tail = [], need = (n) => names.has(n);
  let own = outline(code), window = own.find((s) => s.method === 'CreateWindow' && s.names.length);
  // an example may show the option of the window last
  if (window && own.some((s) => s.from === 'Section' && s.line < window.line)) {
    const l = code.split('\n'), w = l.splice(window.line - 1, window.end - window.line + 1);
    code = [...w, ...l].join('\n'); own = outline(code); window = own[0];
  }
  if (!own.some((s) => s.loads)) head.push(LOAD, '');
  const things = Object.keys(THINGS).filter(need), section = need('Section') || things.length > 0, tab = section || need('Tab');
  const apart = /:(Add(Panel|TargetCard|List|ActionBar|PlayerBillboards|Billboard|UserIcons)|Notify)\(/.test(code);
  if (own.some((s) => s.loads) && !window) return null;
  if (window) {
    if (section) {
      const lines = code.split('\n');
      lines.splice(window.end, 0, `local Section = ${window.names[0]}:AddTab({ Name = "Main", Icon = "home" }):AddSection({ Name = "Example", Icon = "star" })`);
      code = lines.join('\n');
    } else if (!/:AddTab\(/.test(code)) tail.push('', filling(window.names[0]));
  } else if (tab || need('Main') || need('SettingsTab') || need('Window') || !apart) {
    head.push(WINDOW);
    if (tab) head.push('local Tab = Window:AddTab({ Name = "Main", Icon = "home" })');
    if (section) head.push('local Section = Tab:AddSection({ Name = "Example", Icon = "star" })');
    for (const t of things) head.push(THINGS[t]);
    if (need('Main')) head.push('local Main = Window:AddTab({ Name = "Main", Icon = "home" })');
    if (need('SettingsTab')) head.push('local SettingsTab = Window:AddTab({ Name = "Settings", Icon = "settings" })');
    if (!tab && !need('Main') && !need('SettingsTab') && !/:AddTab\(/.test(code)) head.push(filling('Window'));
    head.push('');
  }
  for (const n in LISTS) if (need(n)) head.push(`local ${n} = ${LISTS[n]}`);
  if (need('settled')) head.push(SETTLED);
  // a question only shows once the menu is open
  if (!window && /^\s*(\w+ = )?(local \w+ = )?Window:(Dialog|Open\w+|PreviewBlocked)\(/m.test(code)) head.push('repeat task.wait() until Window.Visible', 'task.wait(1)', '');
  return [...head, code, ...tail].join('\n').replace(/\n{3,}/g, '\n\n') + '\n';
}
