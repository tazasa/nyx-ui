import { LOOKS, SHAPES } from "./badge.js";
import { also, emoji, names as GLYPHS } from "./icons.js";
const DOCS = "https://tazasa.github.io/nyx-ui/docs.html#";
export const LINKS = {
  deploy: "https://deploy.workers.cloudflare.com/?url=https://github.com/tazasa/nyx-ui/tree/main/server",
  discord: "https://discord.com/developers/applications", wispbyte: "https://wispbyte.com/client",
  bot: DOCS + "setting-up-the-bot", host: DOCS + "on-another-host", server: DOCS + "making-your-server", safe: DOCS + "a-safe-address", keys: DOCS + "key-services", log: DOCS + "player-log", stats: DOCS + "analytics", icons: DOCS + "user-icons",
  trial: DOCS + "free-trial", api: DOCS + "your-own-api-for-the-bot", junkie: DOCS + "junkie", panda: DOCS + "panda", workink: DOCS + "workink", ads: DOCS + "linkvertise-and-lootlabs", keyauth: DOCS + "keyauth", list: DOCS + "a-list-of-keys-online", web: DOCS + "any-other-server",
  card: DOCS + "key-system-options", manage: DOCS + "other-key-services-in-the-bot",
};

const TOKEN = /^(Bot\s+)?[\w-]{18,40}\.[\w-]{4,12}\.[\w-]{20,80}$/i;
const UNITS = "m|min|mins|minute|minutes|h|hour|hours|d|day|days|w|week|weeks|mo|month|months|y|year|years";
const TIME = new RegExp(`^(lifetime|permanent|(\\d{1,6}(\\.\\d{1,3})?\\s*(${UNITS})[\\s,]*)+)$`, "i");
const isLink = (v) => /^https:\/\/[^\s/"'<>]+\.[^\s"'<>]+$/.test(v) || "Paste the whole address, starting with https://";
const isTime = (v) => TIME.test(v) || "Type a time like 12h, 7d, 20mo or lifetime.";
const isNumber = (v) => /^\d{1,15}$/.test(v) || "This is only a number.";
const isNumbers = (v) => /^\d{1,15}(\s*,\s*\d{1,15})*$/.test(v) || "Only numbers, with commas between them.";
const isLong = (v) => /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(v) || "It looks like 1a2b3c4d-1a2b-1a2b-1a2b-1a2b3c4d5e6f.";

// one click for people who start with nothing. use: what it picks
export const STARTS = [
  { id: "both", mark: "bot", name: "Keys and a bot", about: "On Discord, with stats and who plays", use: ["nyx", "bot", "stats", "players"] },
  { id: "keys", mark: "nyx", name: "Only keys", about: "You make them, on your own page", use: ["nyx"] },
  { id: "menu", mark: "home", name: "Only the menu", about: "No keys, no server, just the script", use: [] },
];

export const GROUPS = [
  { id: "systems", step: "keys", name: "Key systems", about: "They make and check your keys" },
  { id: "ads", step: "keys", name: "Ad links", about: "People open your link and get a free key" },
  { id: "shops", step: "keys", name: "Shops", about: "People get a key when they buy" },
  { id: "licenses", step: "keys", name: "License servers", about: "Made for every kind of software" },
  { id: "mine", step: "keys", name: "Your own", about: "No other service needed" },
  { id: "more", step: "extras", name: "", about: "" },
];

const API = { id: "token", label: "API key", secret: true };
const PRODUCT = { id: "more", from: "ProductId" };
const same = (list) => list.map((n, i) => [i === 0 ? "" : n, n]);
const slide = (id, label, low, high, step, more = {}) => ({ id, label, more: true, number: true, slide: [low, high, step], ...more });
const tone = (id, label, more = {}) => ({ id, label, more: true, tone: true, ...more });
// Everything Nyx:AddUserIcons can do, except the options that are functions.
const ICON_FIELDS = [
  { id: "Icon", label: "Icon", icon: true }, { id: "Look", label: "Look", art: "Look", pick: same(LOOKS) }, { id: "Shape", label: "Shape", art: "Shape", image: true, pick: same(Object.keys(SHAPES)) }, tone("Color", "Color", { more: false }),
  slide("Size", "Size", 10, 64, 1, { more: false, unit: " px" }),
  { id: "Who", label: "Who picks the icon", redraw: true, skip: true, pick: [["", "You: everyone wears this one"], ["Twelve", "They do, from 12 icons"], ["Mine", "They do, from icons you choose"]] },
  { id: "Icons", label: "Icons they can choose from", icon: true, many: true, list: true, need: true, when: "Mine" }, { id: "Custom", label: "They can also use any Roblox image by its ID", tick: true, when: "Twelve Mine" },
  tone("IconColor", "Color of the icon itself", { head: "Inside" }), tone("Background", "Background", { none: true }), slide("GradientRotation", "Direction of its colors", 0, 360, 5, { unit: "°" }), slide("Transparency", "See-through", 0, 1, 0.05, { plain: true }), slide("Padding", "Space around the icon", 0, 24, 1, { unit: " px" }), slide("Corner", "Round corners", 0, 40, 1, { unit: " px", off: "From the shape", plain: true }),
  tone("Outline", "Outline", { none: true, head: "Edge" }), slide("OutlineThickness", "Outline thickness", 0, 10, 0.5, { unit: " px" }), slide("OutlineRotation", "Direction of the outline's colors", 0, 360, 5, { unit: "°" }), slide("OutlineTransparency", "Outline see-through", 0, 1, 0.05, { plain: true }), tone("Ring", "Thin line inside it", { none: true }), slide("RingThickness", "Thin line's thickness", 0, 6, 0.5, { unit: " px" }),
  tone("Glow", "Glow", { none: true, on: true, single: true, head: "Light and shadow" }), slide("GlowStrength", "Glow strength", 0, 1, 0.05), slide("GlowSize", "Glow size", 0.1, 4, 0.1, { unit: "x" }), slide("Shine", "Shine on top", 0, 1, 0.05), slide("Shadow", "Shadow under the badge", 0, 1, 0.05), slide("IconShadow", "Shadow under the icon", 0, 1, 0.05),
  { id: "Animate", label: "Animation", more: true, list: true, chips: ["Spin", "Pulse", "Float", "Shimmer", "None"], head: "Movement" }, slide("Speed", "Animation speed", 0.1, 5, 0.1, { unit: "x" }),
  { id: "Side", label: "Where it sits", more: true, head: "Over the head", pick: [["", "Above the head"], ["Bottom", "Below the feet"], ["Left", "Left"], ["Right", "Right"], ["Center", "In the middle"]] }, { id: "Overlap", label: "When two get in each other's way", more: true, pick: [["", "Move them apart"], ["Hide", "Hide the one behind"], ["false", "Let them cover each other"]] },
  slide("Offset", "Distance from the head", -3, 8, 0.25, { unit: " studs", start: 1 }), slide("MaxDistance", "Hide it further away than", 25, 2000, 25, { unit: " studs", off: "Never" }), slide("MinDistance", "Hide it closer than", 0, 200, 5, { unit: " studs", start: 0, off: "Never" }), slide("MinScale", "Smallest it gets far away", 0.1, 1, 0.05, { unit: "x", start: 0.45 }),
  { id: "AlwaysOnTop", label: "Walls hide it", more: true, tick: "false" }, { id: "Fill", label: "Keep Roblox images small instead of filling the badge", more: true, tick: "false" },
  slide("Update", "Ask for new icons every", 10, 120, 5, { unit: " s", start: 30, head: "Sharing" }), { id: "ShowSelf", label: "Don't show people their own icon", more: true, tick: "false" }, { id: "Sharing", label: "Start with their icon kept to themselves", more: true, tick: "false" }, { id: "Show", label: "Nothing over heads, only in my own cards", more: true, tick: "false" },
];
export const ICONS = ["crown", "star", "heart", "flame", "zap", "gem", "shield", "ghost", "skull", "swords", "moon", "rocket"];
export const TONES = [["Accent", "The theme's color"], ["Accent2", "The theme's second color"], ["Accent,Accent2", "Both theme colors"]];
export const isTone = (v) => /^(none|on|(Accent2?|#[0-9a-f]{6})(,(Accent2?|#[0-9a-f]{6})){0,5})$/i.test(v);
export const SERVICES = [
  { id: "luarmor", group: "systems", name: "Luarmor", about: "Script whitelist", docs: "keys", lua: "Luarmor", fixed: true,
    script: [{ id: "ScriptId", label: "Script ID", hint: "f42f3746fb3eb60f837d3673581c14a6", need: true, test: (v) => /^[0-9a-f]{32}$/i.test(v) || "A Luarmor script ID has 32 letters and numbers." }],
    bot: [API, { id: "more", label: "Project ID, if you have more than one" }], say: "Luarmor only answers IP addresses you allowed. Add your server's in your Luarmor profile, and this computer's for the check." },
  { id: "junkie", group: "systems", name: "Junkie", about: "Has ad links built in", docs: "junkie", lua: "Junkie", ask: true, lists: true,
    script: [{ id: "ServiceId", label: "Service", hint: "Its name or number", need: true }, { id: "Provider", label: "Provider, for the Get key button", hint: "my-provider" }, { id: "UserId", label: "Your Junkie user ID", hint: "1234", about: "On Junkie, click your account at the bottom of the menu, then Copy user ID.", need: true, test: isNumber },
      { id: "Tier", label: "Only these tiers", hint: "premium, elite", more: true, list: true }, { id: "ScriptId", label: "Script to start after the key", hint: "Its public token", more: true }, { id: "Premium", label: "Only accept premium keys", more: true, tick: true }, { id: "Keyless", label: "Let people in while keyless is on", more: true, tick: true }],
    bot: [{ ...API, about: "On Junkie under API keys. It needs Full API access." }, { id: "more", from: "Provider" }] },
  { id: "panda", group: "systems", name: "Panda", about: "Has ad links built in", docs: "panda", lua: "Panda", ask: true, gives: true,
    script: [{ id: "ServiceId", label: "Identifier", hint: "myhub", need: true }, { id: "Premium", label: "Only accept premium keys", more: true, tick: true }, { id: "Accounts", label: "Count Roblox accounts per key", more: true, tick: true }, { id: "Sdk", label: "Check with Panda's own library (slower start)", more: true, tick: true }] },
  { id: "platoboost", group: "systems", name: "Platoboost", about: "Has ad links built in", docs: "keys", lua: "Platoboost", gives: true,
    script: [{ id: "ServiceId", label: "Service ID", hint: "1234", need: true, number: true, test: isNumber }, { id: "Secret", label: "Secret, to check signed answers", about: "It ends up in your script, so obfuscate that.", more: true, secret: true }] },
  { id: "keyauth", group: "systems", name: "KeyAuth", about: "Users and licenses", docs: "keyauth", lua: "KeyAuth", ask: true,
    script: [{ id: "AppName", label: "App name", hint: "My Hub", need: true }, { id: "OwnerId", label: "Owner ID", hint: "abcdefghij", need: true, test: (v) => (/^[0-9a-f]{32}$/i.test(v) ? "That looks like your seller key. It must never be in a script." : /^\w{10}$/.test(v) || "An owner ID has 10 letters and numbers.") },
      { id: "Version", label: "App version", hint: "1.0", more: true }, { id: "Subscription", label: "Only these subscriptions", hint: "premium, vip", more: true, list: true }],
    bot: [{ id: "token", label: "Seller key", secret: true }, { id: "more", label: "Level for new keys", hint: "1", start: "1", test: isNumber }] },

  { id: "workink", group: "ads", name: "Work.ink", about: "Nothing to host", docs: "workink", lua: "WorkInk", gives: true,
    script: [{ id: "Link", label: "Your Work.ink link", hint: "https://work.ink/123/my-hub", need: true, test: isLink }, { id: "LinkId", label: "Link ID", hint: "10345", about: "More than one? Put commas between them.", need: true, number: true, list: true, test: isNumbers }, { id: "Time", label: "How long a key works", hint: "1d", need: true, test: isTime }] },
  { id: "linkvertise", group: "ads", name: "Linkvertise", about: "With your own server", docs: "ads", lua: "Linkvertise", server: true, live: true, gives: true, ad: "/done/linkvertise", own: [{ id: "link", label: "Your Linkvertise link", hint: "https://link-to.net/...", need: true, test: isLink }, { id: "token", label: "Anti-Bypassing token", secret: true, need: true }, { id: "lasts", label: "How long a key lasts", hint: "1d", need: true, test: isTime }] },
  { id: "lootlabs", group: "ads", name: "LootLabs", about: "With your own server", docs: "ads", lua: "LootLabs", server: true, live: true, gives: true, ad: "/get", own: [{ id: "link", label: "Your LootLabs link", hint: "https://loot-link.com/s?...", need: true, test: isLink }, { ...API, need: true }, { id: "lasts", label: "How long a key lasts", hint: "1d", need: true, test: isTime }] },

  { id: "gumroad", group: "shops", name: "Gumroad", about: "Sales, memberships", docs: "keys", lua: "Gumroad", script: [{ id: "ProductId", label: "Product ID", hint: "SDGgCnivv6gTTHfVRfUBxQ==", about: "In the license key block on your product's Content tab.", need: true }], bot: [{ id: "token", label: "Access token", secret: true }, PRODUCT] },
  { id: "polar", group: "shops", name: "Polar", about: "Sales, subscriptions", docs: "keys", lua: "Polar", script: [{ id: "OrganizationId", label: "Organization ID", hint: "1a2b3c4d-1a2b-...", need: true, test: isLong }, { id: "BenefitId", label: "Only this benefit", hint: "Its ID", more: true, test: isLong }], bot: [{ id: "token", label: "Access token", about: "It needs license_keys:read and license_keys:write.", secret: true }, { id: "more", from: "OrganizationId" }] },
  { id: "lemonsqueezy", group: "shops", name: "Lemon Squeezy", old: true, about: "Closes in March 2027", docs: "keys", lua: "LemonSqueezy", say: "Lemon Squeezy takes no new sign-ups and closes on March 31, 2027. Plan your move before that.", script: [{ id: "ProductId", label: "Product ID", hint: "123456", need: true, number: true, test: isNumber }, { id: "VariantId", label: "Only this variant", hint: "Its ID", more: true, number: true, test: isNumber }], bot: [API, PRODUCT] },

  { id: "keygen", group: "licenses", name: "Keygen", about: "Keys you can pause", docs: "keys", lua: "Keygen", ask: true, script: [{ id: "Account", label: "Account", hint: "Its ID or name", need: true }, { id: "ProductId", label: "Only this product", hint: "Its ID", more: true, test: isLong }], bot: [{ id: "token", label: "Admin or product token", secret: true }, { id: "account", from: "Account" }, { id: "more", label: "Policy ID, if you have more than one" }] },
  { id: "keyforge", group: "licenses", name: "Keyforge", about: "Keys tied to devices", docs: "keys", lua: "Keyforge", script: [{ id: "ProductId", label: "Product ID", hint: "p_123456", need: true }], bot: [API, PRODUCT] },
  { id: "licensegate", group: "licenses", name: "LicenseGate", old: true, about: "Not updated anymore", docs: "keys", lua: "LicenseGate", ask: true, script: [{ id: "UserId", label: "User ID", need: true }, { id: "Scope", label: "Only this scope", hint: "my-script", more: true }, { id: "Server", label: "Its address, if you host it yourself", hint: "https://", more: true, test: isLink }], bot: [API, { id: "link", from: "Server" }] },

  { id: "nyx", group: "mine", name: "Nyx", about: "Keys you make yourself", server: true },
  { id: "list", group: "mine", name: "A list online", about: "A simple text file", docs: "list", lua: "List", ask: true, script: [{ id: "Url", label: "Address of the raw text", hint: "https://", need: true, test: isLink }] },
  { id: "web", group: "mine", name: "My own website", about: "Your code checks keys", docs: "web", lua: "Web", ask: true, script: [{ id: "Url", label: "Address that checks a key", hint: "https://my.site/check?key={key}", need: true, test: (v) => (isLink(v) !== true ? isLink(v) : v.includes("{key}") || "Put {key} in the address, where the key goes.") }, { id: "Field", label: "Where the answer's true is", hint: "data.valid", more: true, test: (v) => /^[\w-]+(\.[\w-]+)*$/.test(v) || "Only names with dots between them, like data.valid." }, { id: "Method", label: "How to ask", more: true, pick: [["", "GET"], ["POST", "POST"]] }] },

  { id: "bot", group: "more", name: "Discord bot", about: "Make keys and block people from Discord", server: true, live: true },
  { id: "stats", group: "more", name: "Stats and activity", about: "Who plays and what they use", server: true, with: "bot", docs: "stats" },
  { id: "players", group: "more", name: "Player log", about: "See and block who runs your script", server: true, docs: "log", script: [{ id: "Online", label: "Also show who's playing right now", more: true, tick: true }, { id: "Errors", label: "Tell me when something in my script breaks", more: true, tick: true }, { id: "Notice", label: "What players are told about it", hint: "A short line is there already", more: true }, { id: "JobId", label: "Don't save which server people are in (JobId)", more: true, tick: "false" }, { id: "Quiet", as: "Notice", label: "Don't show players what's saved", more: true, tick: "false" }] },
  { id: "trial", group: "more", name: "Free trial", about: "Let people try it before they need a key", server: true, docs: "trial", script: [{ id: "Time", label: "How long", hint: "1h", need: true, test: isTime }, { id: "Count", label: "What counts", more: true, pick: [["", "All the time that passes"], ["Playing", "Only the time they play"]] }, { id: "Auto", label: "Start it by itself, without a key card", more: true, tick: true }, { id: "Premium", label: "Keep Premium things locked during it", more: true, tick: "false" }, { id: "AfterKey", label: "Also for people who had a real key", more: true, tick: true }] },
  { id: "icons", group: "more", name: "Icons over heads", about: "Your users see each other's icons", server: true, docs: "icons", script: [{ id: "Id", label: "Your script's name", hint: "my-script", need: true, test: (v) => /^[\w .-]{1,60}$/.test(v) || "Only letters, numbers, spaces, dots and lines." }, ...ICON_FIELDS] },
  { id: "custom", group: "more", name: "My own API", about: "Let the bot use your own database", server: true, with: "bot", docs: "api", bot: [{ id: "link", label: "Address", hint: "https://", need: true, test: isLink }, { id: "token", label: "Password it expects", secret: true, need: true }] },
];

const TRIAL_KEYS = {
  luarmor: [["ScriptId", "Script ID your trial keys are for"]], junkie: [["ServiceId", "Service with your trial keys", "hub-trial"], ["Provider", "Provider that gives out trial keys", "hub-trial"]], panda: [["ServiceId", "Identifier for trial keys", "myhub-trial"]], platoboost: [["ServiceId", "Service ID for trial keys"]],
  keyauth: [["Subscription", "Subscription of your trial keys", "trial"]], workink: [["Link", "Link for trial keys"], ["LinkId", "ID of that link"]], gumroad: [["ProductId", "Product ID for trial keys"]], polar: [["BenefitId", "Benefit of your trial keys"]], lemonsqueezy: [["VariantId", "Variant of your trial keys"]],
  keygen: [["ProductId", "Product of your trial keys"]], keyforge: [["ProductId", "Product ID for trial keys"]], licensegate: [["Scope", "Scope of your trial keys", "trial"]], list: [["Url", "Address of the list with trial keys"]], web: [["Url", "Address that checks a trial key"]],
};
export const PLACES = [
  { id: "", mark: "server", name: "On my own server", about: "Safest. Deleting files doesn't restart it" },
  { id: "Service", mark: "list", name: "With my key service", about: "You make short trial keys there" },
  { id: "Device", mark: "vps", name: "On the player's device", about: "Needs nothing, but deleting a file restarts it" },
];
export const POSTS = [
  { id: "normal", name: "New people, keys and trials", tells: ["new", "key", "given", "wrong", "blocked", "trial", "event"] },
  { id: "starts", name: "Every start, with the trial or key they have", tells: ["new", "start", "wrong", "blocked", "event"] },
  { id: "all", name: "Every start, keys and trials", tells: ["new", "start", "key", "given", "wrong", "blocked", "trial", "event"] },
  { id: "keys", name: "Only keys and trials", tells: ["key", "given", "trial"] },
  { id: "trouble", name: "Only wrong keys and blocked people", tells: ["wrong", "blocked"] },
];
const BACKUP = { id: "Backup", label: "Only ask it when the others can't be reached", more: true, tick: true };
const CARD = { id: "card", name: "Key window", docs: "card", script: [
  { id: "Link", label: "Link for Get key", hint: "https://discord.gg/yourserver", about: "Where people go for a key, like your Discord or shop.", test: isLink },
  { id: "Note", label: "Text on it", hint: "Get a key in our Discord." },
  { id: "Button", label: "Key button, once a key works", more: true, art: "Key", pick: [["", "Green dot"], ["Check", "Check mark"], ["Quiet", "Nothing on it"], ["Timer", "Time left"], ...["Ring", "Tint", "Medal", "Solid", "Sticker", "Glass", "Neon", "Gold", "Silver", "Bronze", "Ice", "Fire", "Toxic", "Galaxy", "Rainbow", "Dark", "Light", "Minimal"].map((n) => [n, n])] },
  { id: "Tries", label: "Short break after wrong keys", more: true, pick: [["", "After 3"], ["5", "After 5"], ["10", "After 10"], ["off", "Never"]] },
  { id: "Appeal", label: "Where banned people can appeal", hint: "https://discord.gg/yourserver", more: true, test: isLink },
  { id: "WhenDown", label: "When keys can't be checked", about: "How long people still get in when a server is down. Only with a key that worked before.", more: true, pick: [["", "1 day"], ["off", "Not at all"], ["12h", "12 hours"], ["1d", "1 day"], ["3d", "3 days"], ["7d", "7 days"]] },
  { id: "Recheck", label: "Check again while they play", about: "So a key you turn off, delete or move to another plan counts while they play, and so does a ban. With a Nyx server it only takes seconds, see below.", pick: [["", "Every 5 minutes"], ["1m", "Every minute"], ["15m", "Every 15 minutes"], ["1h", "Every hour"], ["off", "Only at the start"]] },
  { id: "Live", label: "Changes you make to a key", about: "How fast they arrive in menus that are open. A locked menu opens again by itself when you add time or turn the key back on. Needs a Nyx server.", more: true, pick: [["", "Within seconds"], ["30s", "Every 30 seconds"], ["1m", "Every minute"], ["off", "Only with the checks above"]] },
  { id: "Action", label: "When a key stops working", about: "Banned people always get the blocked screen.", more: true, pick: [["", "The key window comes back"], ["Close", "The script closes"], ["Notify", "They only get told"]] },
  { id: "Upgrade", label: "Upgrade animation", about: "When someone gets a better plan, a real key after a trial, or more time.", more: true, pick: [["", "Big, in the middle"], ["Small", "Small, at the top"], ["off", "None"]] },
  { id: "ShowTime", label: "Show how long a key lasts", more: true, tick: true },
  { id: "TimeSync", label: "Keep that time up to date", about: "So time you add to a key shows up while they play, and this app knows who uses it.", more: true, pick: [["", "Every 5 minutes"], ["1m", "Every minute"], ["15m", "Every 15 minutes"], ["1h", "Every hour"], ["off", "Not at all"]] },
  { id: "Skip", label: "People can skip it, only Premium things stay locked", more: true, tick: true },
] };
export const find = (id) => (id === "card" ? CARD : SERVICES.find((s) => s.id === id));

// the menu's own words. By itself it goes by what the player's Roblox is set to
export const TONGUES = [["", "The player's own"], ["off", "Only English"], ["es", "Espa\u{f1}ol"], ["pt", "Portugu\u{ea}s"], ["fr", "Fran\u{e7}ais"], ["de", "Deutsch"], ["it", "Italiano"], ["pl", "Polski"], ["tr", "T\u{fc}rk\u{e7}e"], ["ru", "\u{420}\u{443}\u{441}\u{441}\u{43a}\u{438}\u{439}"], ["id", "Bahasa Indonesia"], ["vi", "Ti\u{1ebf}ng Vi\u{1ec7}t"]];
export const blank = () => ({ name: "", theme: "", lang: "", use: {}, v: {}, checked: {}, where: "", fresh: true, address: "", password: "", place: { guild: "", roles: [], log: "", stats: "", feed: "", posts: "normal", report: true }, sure: false, emojis: true });

export const isKeys = (x) => GROUPS.some((g) => g.id === x.group && g.step === "keys");
export const chosen = (s) => SERVICES.filter((x) => s.use[x.id]);
export const keysOf = (s) => chosen(s).filter(isKeys);
export const keepOf = (s) => value(s, "trial", "Keep");
export const serves = (s, x) => !!x.server && (x.id !== "trial" || keepOf(s) === "");
export const needsServer = (s) => chosen(s).some((x) => serves(s, x));
const trialServices = (s) => keysOf(s).filter((x) => TRIAL_KEYS[x.id]);
export const trialFrom = (s) => (s.use.trial && keepOf(s) === "Service" ? trialServices(s).find((x) => x.id === value(s, "trial", "From")) || trialServices(s)[0] : undefined);
export const trialButton = (s) => {
  const from = trialFrom(s);
  if (!s.use.trial || keepOf(s) !== "Service") return !!s.use.trial && !value(s, "trial", "Auto");
  return !!from && (!!from.gives || value(s, "trial", "T_Link") !== "" || value(s, "trial", "T_Provider") !== "");
};
function trialFields(s) {
  const from = trialFrom(s), all = trialServices(s);
  if (!from) return [];
  const which = { id: "From", label: "Which one has your trial keys", redraw: true, pick: all.map((x, i) => [i === 0 ? "" : x.id, x.name]) };
  const marks = TRIAL_KEYS[from.id].map(([id, label, hint]) => ({ ...from.script.find((f) => f.id === id), id: "T_" + id, label, more: false, need: id !== "Provider", about: "", ...(hint ? { hint } : {}), of: [from.id, id] }));
  const link = { id: "T_Link", label: "Where people get a trial key", hint: "https://discord.gg/yourserver", about: from.id === "junkie" ? "Leave it empty if you filled in the provider." : "Without a link there's no trial button. People can still type a trial key.", test: isLink };
  return [...(all.length > 1 ? [which] : []), ...marks, ...(from.gives ? [] : [link])];
}
export const running = (s) => needsServer(s) && (s.where === "cloudflare" || !s.fresh);
export const value = (s, id, field) => String((s.v[id] || {})[field] ?? "").trim();
export const canManage = (s, x) => !!x.bot && !(x.fixed && s.where === "cloudflare");
export const linked = (s) => keysOf(s).filter((x) => x.gives || (x.id === "junkie" && value(s, "junkie", "Provider") !== ""));
export const lister = (s, x) => !!x.lists && s.use.bot && canManage(s, x);
export function offered(s, x, f, lists) {
  const [at, id] = f.of || [x.id, f.id], all = lists && lists.of && lists.of === value(s, at, "token") && lists.all ? lists.all[id] : null;
  if (!all) return f;
  const service = id === "Provider" && (lists.all.ServiceId || []).find((o) => o.name === value(s, x.id, f.of ? "T_ServiceId" : "ServiceId"));
  const some = service ? all.filter((o) => o.service === null || o.service === service.id) : !f.of ? all : id === "ServiceId" ? all.filter((o) => o.name !== value(s, ...f.of)) : [];
  const none = f.need && some.length === 0;
  return { ...f, test: undefined, redraw: id === "ServiceId", about: none ? `Trial keys need a service of their own. Make a second one on ${find(at).name}, then press Refresh in its card.` : f.about, pick: [["", none ? "No second service yet" : f.need ? "Pick one" : "None"], ...some.map((o) => [o.name, o.about ? `${o.name} (${o.about})` : o.name])] };
}
export const plugOf = (s, x) => Object.fromEntries((x.own || x.bot || []).map((f) => [f.id, value(s, x.id, f.from || f.id)]));

function times(s, f) {
  const mine = keysOf(s).some((x) => x.server), all = keysOf(s).every((x) => x.server), [, off, half, day, ...more] = f.pick;
  if (mine && all) return { ...f, pick: [["", "1 day"], off, half, ...more] };
  return { ...f, pick: mine ? [["", "1 day, only Nyx keys"], off, half, day, ...more] : [["", "Not at all"], half, day, ...more] };
}

export function fieldsOf(s, x) {
  const part = (name, list) => (list || []).filter((f) => !f.from).map((f) => ({ ...(f.id === "WhenDown" ? times(s, f) : f), part: name }));
  const script = part("script", x.script).filter((f) => !(x.id === "card" && f.id === "Link" && linked(s).length > 0) && !(x.id === "card" && f.id === "Action" && value(s, "card", "Recheck") === "off") && !(x.id === "card" && f.id === "TimeSync" && !(needsServer(s) && keysOf(s).some((k) => k.server || manages(s, k)))) && !(x.id === "players" && (["Online", "Errors"].includes(f.id) && s.use.stats || f.id === "Notice" && value(s, "players", "Quiet") !== "")) && (!f.when || f.when.split(" ").includes(value(s, x.id, "Who"))));
  if (isKeys(x) && keysOf(s).length > 1) script.push({ ...BACKUP, part: "script" });
  if (x.id === "trial" && keepOf(s) === "Service") script.splice(0, script.length, ...script.filter((f) => f.id !== "Count" && f.id !== "Auto").flatMap((f) => (f.id === "Time" ? [f, ...part("script", trialFields(s))] : [f])));
  return [...part("own", x.own), ...script, ...(s.use.bot && canManage(s, x) ? part("bot", x.bot) : [])];
}
export const cards = (s) => [...chosen(s).filter((x) => x.id === "bot" || fieldsOf(s, x).length > 0), ...(keysOf(s).length > 0 || s.use.trial ? [CARD] : [])];

export function wrong(s, x, f) {
  const v = value(s, x.id, f.id);
  if (v === "") return f.need ? "Fill this in." : "";
  if (f.tone) return isTone(v) ? "" : "Pick a color.";
  if (f.icon) return v.split(",").every((one) => /^\d{3,16}$/.test(one) || emoji(one) || GLYPHS.includes(also[one] || one)) ? "" : "Pick an icon from the list.";
  if (f.slide) return Number(v) >= f.slide[0] && Number(v) <= f.slide[1] ? "" : `Between ${f.slide[0]} and ${f.slide[1]}.`;
  if (f.tick || f.pick || f.chips) return "";
  if (TOKEN.test(v)) return "That's a Discord bot token. It only goes in the Discord bot card.";
  if (/^(your|my)[ -]?(api|key|id|token|script id|service id)\b/i.test(v)) return "Put in your own one here.";
  const said = f.test ? f.test(v) : true;
  if (said === true && f.of && f.of[1] !== "Provider" && v === value(s, ...f.of)) return "Your real keys use this one already. Trial keys need their own.";
  return said === true ? "" : said;
}

const NOWHERE = "https://PUT-YOUR-SERVERS-ADDRESS-HERE";
// names from Wispbyte have https, and only without the port their panel shows
const NAMED = /\.(wisp\.uno|wispbyte\.(app|org)|freesrv\.com)$/i;
export function tidy(text) {
  const [, scheme, at, port] = /^(https?:\/\/)?((?:[\w-]+\.)+[\w-]+|localhost)(:\d{1,5})?(?:[/?#].*)?$/i.exec(text.trim()) || [];
  if (at && NAMED.test(at)) return "https://" + at.toLowerCase();
  return at ? (scheme || (port || /^[\d.]+$/.test(at) ? "http://" : "https://")).toLowerCase() + at + (port || "") : text;
}
// what somebody pastes as their new https address, or "" when it can't be one
export function safely(text) {
  const typed = String(text || "").trim(), [, at, port] = /^https?:\/\/([^/:]+)(:\d+)?\/?$/i.exec(tidy(typed)) || [];
  return at && /\.[a-z][a-z0-9-]*$/i.test(at) ? "https://" + at.toLowerCase() + ((/^https:/i.test(typed) && !NAMED.test(at) && port) || "") : "";
}
export const asksAddress = (s) => Object.values(lines({ ...s, address: "" })).some((text) => text.includes(NOWHERE));
export function addressWrong(s) {
  const a = s.address.trim();
  if (a === "") return running(s) || chosen(s).some((x) => x.ad) ? "Fill this in." : "";
  return /^https?:\/\/[\w.-]+(:\d{1,5})?\/?$/.test(a) ? "" : "It looks like https://something.workers.dev or http://node1.example.com:25565";
}
export const passwordWrong = (s) => (s.password.trim() === "" ? "Fill this in." : s.password.trim().length < 12 ? "At least 12 characters." : "");
export const tokenWrong = (s) => (value(s, "bot", "token") === "" ? "Fill this in." : TOKEN.test(value(s, "bot", "token")) ? "" : "That isn't a bot token. On your bot's page, open Bot, press Reset Token and copy it.");

export const manages = (s, x) => s.use.bot && canManage(s, x) && value(s, x.id, "token") !== "";
export function toCheck(s) {
  return [...(running(s) ? ["server"] : []), ...chosen(s).filter((x) => x.live || x.ask || manages(s, x)).map((x) => x.id)];
}
export function mark(s, id) {
  if (id === "server") return JSON.stringify([s.address.trim(), s.password.trim()]);
  const x = find(id);
  if (id === "bot") return JSON.stringify([value(s, "bot", "token"), running(s) ? s.address.trim() : ""]);
  return JSON.stringify([...(x.ask ? x.script.filter((f) => !f.tick).map((f) => value(s, id, f.id)) : []), ...(x.ad || manages(s, x) ? Object.values(plugOf(s, x)) : []), x.ad ? s.address.trim() : ""]);
}
export const isChecked = (s, id) => s.checked[id] === mark(s, id);

export function problems(s) {
  const out = [], add = (step, id, text) => out.push({ step, id, text });
  if (s.use.trial && keysOf(s).length === 0) add("keys", "trial", "A free trial needs keys for when it's over. Pick where they come from.");
  if (s.use.trial && keepOf(s) === "Service" && keysOf(s).length > 0 && !trialFrom(s)) add("extras", "trial", `${names(keysOf(s))} can't keep trial keys apart from real ones. Pick another place for the free trial.`);
  for (const x of chosen(s)) if (x.with && !s.use[x.with]) add("extras", x.id, `${x.name} needs the ${find(x.with).name}.`);
  if (chosen(s).length === 1 && s.use.bot) add("extras", "bot", "Your bot has nothing to do yet. Pick Stats here too, or go back to Keys and pick where yours come from.");
  if (needsServer(s)) {
    if (!s.where) add("where", "server", "Pick where your server runs.");
    else {
      if (addressWrong(s)) add("where", "server", "Your server's address: " + addressWrong(s));
      if (passwordWrong(s)) add("where", "server", "Your admin password: " + passwordWrong(s));
      if (running(s) && !addressWrong(s) && !passwordWrong(s) && !isChecked(s, "server")) add("where", "server", "Press Check for your server.");
    }
  }
  for (const x of cards(s)) {
    let fine = true;
    if (x.id === "bot" && tokenWrong(s)) [fine] = [false, add("fill", "bot", "Bot token: " + tokenWrong(s))];
    for (const f of fieldsOf(s, x)) {
      const said = wrong(s, x, f);
      if (said) [fine] = [false, add("fill", x.id, `${f.label}: ${said}`)];
    }
    if (fine && toCheck(s).includes(x.id) && !isChecked(s, x.id)) add("fill", x.id, "Not checked yet. Press Check.");
    else if (x.id === "bot" && fine) {
      if (!s.place.guild) add("fill", "bot", "Pick your Discord server.");
      if (s.takes && !s.sure) add("fill", "bot", "This bot already runs somewhere else. Say if you want to use it here.");
    }
  }
  return out;
}

export const names = (list) => list.map((x) => x.name).join(", ").replace(/, ([^,]*)$/, " and $1");
export function notes(s) {
  const out = [], keys = keysOf(s);
  if (needsServer(s) && s.where !== "cloudflare" && s.fresh && s.address.trim() === "" && asksAddress(s)) out.push("Your server's address is still empty. That's fine: you get it when your server runs, and the next page asks for it.");
  if (needsServer(s) && /^http:/.test(s.address.trim())) out.push("Your address isn't encrypted. Use one that starts with https:// if your host has it.");
  if (s.use.stats && !s.place.stats && !s.place.feed) out.push("You picked no channel for the stats or the activity, so you only see them when you type /stats.");
  if (s.use.bot && keys.length === 0 && chosen(s).length > 1) out.push("You picked no keys, so the ones your bot makes don't open anything.");
  if (s.use.bot) {
    for (const x of keys) if (canManage(s, x) && value(s, x.id, "token") === "") out.push(`Without ${x.name}'s ${x.bot[0].label}, the bot can't see or make your ${x.name} keys, and /panel shows 0.`);
    const cant = keys.filter((x) => !x.bot && !x.server);
    if (cant.length > 0) out.push(`The bot can't manage keys from ${names(cant)}. Use ${cant.length > 1 ? "their own pages" : "its own page"} for that.`);
    if (s.use.luarmor && s.where === "cloudflare") out.push("The bot can't manage Luarmor keys from Cloudflare. Luarmor only answers a server with a fixed IP address.");
  }
  if (s.use.trial && keepOf(s) === "Device") out.push("The free trial is a file on the player's device. Whoever deletes it can start again.");
  if (trialFrom(s)) out.push(`Make your trial keys at ${trialFrom(s).name} last as long as your free trial, and lock them to one device if you can.`);
  const blind = keys.filter((x) => !x.server && !toCheck(s).includes(x.id));
  if (blind.length > 0) out.push(`${names(blind)} can't be asked without a real key. Try one in your script before you share it.`);
  if (keys.length > 1) out.push(`They're asked one by one until one says yes. ${s.use.nyx || keys.some((x) => x.ad) ? "Your own Nyx server comes after the others." : ""}`.trim());
  return out;
}

export const quote = (v) => '"' + String(v).replace(/[\\"]/g, "\\$&").replace(/[\r\n]+/g, " ") + '"';
const isDiscord = (v) => /^https:\/\/(www\.)?(discord\.gg|discord(app)?\.com)\//i.test(v);
export const noteOf = (s) => value(s, "card", "Note") || (linkOf(s) || linked(s).length > 0 ? "Press Get key to get one." : "Get a key in our Discord.");
export const linkOf = (s) => (linked(s).length > 0 ? "" : value(s, "card", "Link"));
const asIcon = (v) => (/^\d+$/.test(v) ? v : emoji(v) ? `"<:${emoji(v).name}:${emoji(v).id}>"` : quote(v));
function color(v) {
  if (v === "none" || v === "on") return String(v === "on");
  const all = v.split(",").map((c) => (c[0] === "#" ? `Color3.fromRGB(${[1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)).join(", ")})` : quote(c)));
  return all.length > 1 ? `{ ${all.join(", ")} }` : all[0];
}
function write(s, x, f) {
  const v = value(s, x.id, f.id);
  if (v === "" || f.skip) return [];
  if (f.tone) return [`${f.id} = ${color(v)}`];
  if (v === "false" && f.pick) return [`${f.id} = false`];
  if (f.icon || f.image) return [`${f.id} = ${f.many ? `{ ${v.split(",").map(asIcon).join(", ")} }` : asIcon(v)}`];
  if (f.tick) return [`${f.as || f.id} = ${f.tick === "false" ? "false" : "true"}`];
  const one = (part) => (f.number ? part : quote(part)), all = f.list ? v.split(",").map((p) => p.trim()).filter(Boolean) : [v];
  return [`${f.id} = ${all.length > 1 ? `{ ${all.map(one).join(", ")} }` : one(all[0] ?? v)}`];
}
function trialLines(s, at) {
  const x = find("trial"), from = trialFrom(s), parts = fieldsOf(s, x).filter((f) => f.part === "script" && f.id !== "From" && !f.id.startsWith("T_")).flatMap((f) => write(s, x, f));
  if (keepOf(s) === "") return `Trial = { ${[...parts, `Server = ${quote(at)}`].join(", ")} },`;
  if (!from) return `Trial = { ${[...parts, 'Keep = "Device"'].join(", ")} },`;
  const own = TRIAL_KEYS[from.id].map(([id]) => id), rest = ["Version", "Server", "Field", "Method"];
  const same = from.script.filter((f) => (f.need || rest.includes(f.id)) && !own.includes(f.id) && !(from.id === "workink" && f.id === "Time")).flatMap((f) => write(s, from, f));
  const theirs = trialFields(s).filter((f) => f.of).flatMap((f) => write(s, x, f).map((l) => l.slice(2)));
  const link = value(s, "trial", "T_Link");
  return ["Trial = {", ...parts.map((l) => `\t${l},`), '\tKeep = "Service",', `\tService = { ${[`Name = ${quote(from.lua)}`, ...same, ...theirs].join(", ")} },`, ...(link && !from.gives ? [`\tLink = ${quote(link)},`] : []), "},"].join("\n");
}
export function lines(s) {
  const at = s.address.trim().replace(/\/+$/, "") || NOWHERE, keys = keysOf(s);
  const of = (x) => fieldsOf(s, x).filter((f) => f.part === "script").flatMap((f) => write(s, x, f));
  const one = (x) => {
    const parts = [`Name = ${quote(x.lua || "Nyx")}`, ...(x.server ? [`Server = ${quote(at)}`] : []), ...of(x)];
    return parts.join(", ").length < 64 ? `{ ${parts.join(", ")} }` : ["{", ...parts.map((p) => `\t${p},`), "}"].join("\n");
  };
  const push = (out, text, tabs) => out.push(...text.split("\n").map((l) => "\t".repeat(tabs) + l));
  const out = [...(s.theme && s.theme !== "Ember" ? [`Theme = ${quote(s.theme)},`] : []), ...(s.lang === "off" ? [] : [`Language = ${quote(s.lang || "Auto")},`])], card = (id) => (fieldsOf(s, CARD).some((f) => f.id === id) ? value(s, "card", id) : ""), appeal = card("Appeal") && `Appeal = { ${isDiscord(card("Appeal")) ? "Discord" : "Web"} = ${quote(card("Appeal"))} },`;
  if (keys.length > 0 || s.use.trial) {
    out.push("KeySystem = {");
    if (keys.length === 1) push(out, `Service = ${one(keys[0])},`, 1);
    if (keys.length > 1) {
      out.push("\tService = {");
      for (const x of keys) push(out, one(x) + ",", 2);
      out.push("\t},");
    }
    if (s.use.trial) push(out, trialLines(s, at), 1);
    out.push(`\tNote = ${quote(noteOf(s))},`);
    if (card("Link")) out.push(`\tLink = ${quote(card("Link"))},`);
    if (card("ShowTime")) out.push("\tShowTime = true,");
    const known = s.use.players || s.use.stats || keys.some((k) => k.server), every = card("TimeSync") || "";
    if (every === "off") out.push("\tTimeSync = false,");
    else if (!known && keys.some((k) => manages(s, k))) out.push(`\tTimeSync = { Server = ${quote(at)}${every ? `, Every = ${quote(every)}` : ""} },`);
    else if (every) out.push(`\tTimeSync = ${quote(every)},`);
    out.push(card("Recheck") === "off" ? "\tRecheck = false," : card("Action") ? `\tRecheck = { Every = ${quote(card("Recheck") || "5m")}, Action = ${quote(card("Action"))} },` : `\tRecheck = ${card("Recheck") ? quote(card("Recheck")) : "true"},`);
    if (card("Live")) out.push(card("Live") === "off" ? "\tLive = false," : `\tLive = ${quote(card("Live"))},`);
    if (card("Button")) out.push(`\tButton = ${quote(card("Button"))},`);
    if (card("Tries")) out.push(card("Tries") === "off" ? "\tLimit = false," : `\tLimit = { Tries = ${Number(card("Tries"))} },`);
    if (card("WhenDown")) out.push(card("WhenDown") === "off" ? "\tWhenDown = false," : `\tWhenDown = ${quote(card("WhenDown"))},`);
    if (card("Skip")) out.push("\tRequired = false,");
    if (appeal) out.push("\t" + appeal);
    out.push("},");
    if (card("Upgrade")) out.push(card("Upgrade") === "off" ? "Upgrade = false," : `Upgrade = ${quote(card("Upgrade"))},`);
  }
  if (s.use.players || s.use.stats) out.push('Version = "1.0",', "PlayerLog = {", `\tServer = ${quote(at)},`, ...(s.use.stats ? ["\tAnalytics = true,"] : []), ...(s.use.players ? of(find("players")).map((l) => `\t${l},`) : []), "},");
  const icons = s.use.icons ? ["local Icons = Nyx:AddUserIcons({", `\tServer = ${quote(at)},`, ...of(find("icons")).map((l) => `\t${l},`), ...(value(s, "icons", "Icon") ? [] : ['\tIcon = "star",']), "})"].join("\n") : "";
  const picker = icons && value(s, "icons", "Who") ? 'AddIconPicker({ Name = "Your icon", For = Icons, Flag = "MyIcon" })' : "";
  return { window: out.join("\n"), icons, picker };
}

export function script(s, title) {
  const { window: inside, icons, picker } = lines(s);
  return [
    'local Nyx = loadstring(game:HttpGet("https://raw.githubusercontent.com/tazasa/nyx-ui/main/Nyx_Library.lua"))()', "",
    "local Window = Nyx:CreateWindow({", `\tTitle = ${quote(title || s.name.trim() || s.bot || "My Script")},`, '\tCredit = "Both",', ...inside.split("\n").filter(Boolean).map((l) => "\t" + l), "})", "",
    ...(icons ? [icons, ""] : []),
    'local Main = Window:AddTab({ Name = "Main", Icon = "home" })', 'local Player = Main:AddSection({ Name = "Player", Icon = "user" })', "",
    'Player:AddToggle({ Name = "Example toggle", Flag = "ExampleToggle", Callback = function(on)', "\tprint(on)", "end })", "",
    ...(picker ? [`Player:${picker}`, ""] : []),
    'local Settings = Window:AddTab({ Name = "Settings", Icon = "settings" })', "Settings:AddConfigManager()", "Settings:AddSettings()",
  ].join("\n");
}
