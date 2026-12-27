// What came with which version, and where it is in this app. The newest is first. Every update adds its lines here.
// page: a page of the dashboard. spot: a page of Messages or Builder, light: the choices on it. code: a line for the script. for: what has to be there
export const NEWS = [
  { since: "2.51.0", id: "parts", icon: "pencil", name: "Change one part of a message", words: "Open one and click a line in the preview to change it or take it out. There's an Undo.", page: "server", spot: "texts", light: [".n-words"], for: "bot" },
  { since: "2.49.0", id: "wide", icon: "image", name: "One picture for all banners", words: "Use your own for every banner at once, for a whole category, or for one channel.", page: "server", spot: "pics", light: [".n-shot.n-all"], for: "bot" },
  { since: "2.48.0", id: "builder", icon: "hammer", name: "Build your Discord server", words: "Pick a template, change what you like, and your bot makes the channels, roles and messages.", page: "server", spot: "home", light: [".n-temps"], for: "bot" },
  { since: "2.48.0", id: "tickets", icon: "ticket", name: "Tickets and support calls", words: "People get a private channel with your team. With topics, calls and a waiting room.", page: "server", spot: "desk", light: ["topics"], for: "bot" },
  { since: "2.48.0", id: "banners", icon: "image", name: "Banners and a server icon", words: "Nyx Island in your color, moving or still. Drop your own picture on any of them.", page: "server", spot: "pics", light: [".n-opts"], for: "bot" },
  { since: "2.48.0", id: "entry", icon: "clipboard-list", name: "The staff log says which key it was", words: "Also who has it and what changed, with a button that opens the key or the player.", page: "talk", spot: "log", light: ["entry", "masked"], for: "bot" },
  { since: "2.48.0", id: "rows", icon: "align-left", name: "Tidier activity messages", words: "Neat rows: the name and the time first, the rest below. You can go back to one line.", page: "talk", spot: "lines", light: ["length"], for: "bot" },
  { since: "2.47.0", id: "time", icon: "clock", name: "Added time reaches your script", words: "Give a key more time and people see it within minutes. This list also shows who uses each key.", page: "keys", light: [".n-list"] },
  { since: "2.46.0", id: "gate", icon: "history", name: "Stop old copies of your script", words: "Old versions don't open anymore, or load the newest one. Set it here.", page: "bans", light: [".n-gate"] },
  { since: "2.45.0", id: "job", icon: "server", name: "See which server people are in", words: "The JobId is in the messages, in /online and on each player's page. Pick where.", page: "talk", spot: "lines", light: ["jobs"], for: "bot" },
  { since: "2.45.0", id: "used", icon: "star", name: "Most used counts what's already on", words: "Also things on by default or from a saved config. Pick what counts and how the list looks.", page: "talk", spot: "used", light: ["counts", "shape"], for: "bot" },
  { since: "2.44.0", id: "short", icon: "align-left", name: "Shorter log messages", words: "One tight line per person, without a big title. On by default.", page: "talk", spot: "lines", light: ["length", "size"], for: "bot" },
  { since: "2.44.0", id: "recheck", icon: "shield", name: "Keys and bans are checked while people play", words: "A key you cancel or a person you ban is out within minutes. It works with every key service.", code: "Recheck = true,", put: "KeySystem = { ... }", about: "It checks every 5 minutes. Write \"1m\" or \"15m\" instead of true for another time." },
  { since: "2.44.0", id: "count", icon: "refresh-cw", name: "This app tells you when something changes", words: "A number next to the refresh button, or it refreshes by itself.", menu: true },
  { since: "2.43.0", id: "posts", icon: "activity", name: "Pick what gets posted", words: "Every start, only new players, keys, trials, or your own mix.", page: "talk", spot: "feed", light: ["quick", "tells"], for: "bot" },
  { since: "2.43.0", id: "logos", icon: "smile", name: "Logos of executors and key services", words: "They show in the messages by themselves. Your own emojis work too.", page: "talk", spot: "logos", light: ["logos"], for: "bot" },
  { since: "2.43.0", id: "words", icon: "pencil", name: "Write the messages yourself", words: "Change the words of any message, or leave it out.", page: "talk", spot: "words", light: ["write"], for: "bot" },
  { since: "2.42.0", id: "announce", icon: "megaphone", name: "Announcements", words: "Write an update, a warning or a giveaway here, and the bot posts it.", page: "posts", light: [".n-write > div"], for: "bot" },
  { since: "2.42.0", id: "hwid", icon: "user-x", name: "Block by Nyx ID or HWID", words: "Both work, also the HWID from your key service.", page: "bans", light: [".n-title button"] },
  { since: "2.41.0", id: "main", icon: "key", name: "Pick where new keys come from", words: "Always one key service, or a dropdown with the ones you pick.", page: "talk", spot: "keys", light: ["main"], for: "services" },
];
const parts = (v) => String(v).split(".").map((n) => Number(n) || 0);
export const older = (a, b) => { const [x, y] = [parts(a), parts(b)]; for (let i = 0; i < 3; i++) if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) < (y[i] || 0); return false; };
// what a server got between two versions. info: what it says about itself, if it's known
export const newsOf = (from, to, info) => NEWS.filter((x) => older(from, x.since) && !older(to, x.since) && (!info || !x.for || (info.bot && info.bot.ready && (x.for !== "services" || info.services.length > 1))));
