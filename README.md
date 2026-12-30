# Nyx UI

[![Nyx UI: make your script look like this](https://tazasa.github.io/nyx-ui/og.jpg)](https://tazasa.github.io/nyx-ui/)

**[Try it in your browser](https://tazasa.github.io/nyx-ui/)**: the real menu runs on the website. Write your own script in [the playground](https://tazasa.github.io/nyx-ui/play.html), and pick from [812 icons](https://tazasa.github.io/nyx-ui/icons.html).

A Roblox UI library for executors, written from scratch in Luau. One file, every motion driven by its own spring engine, 812 Lucide icons built in, and nearly everything about its look can be changed.

**Full documentation: [DOCS.md](DOCS.md)**, or [on the website](https://tazasa.github.io/nyx-ui/docs.html) with a search and examples you can run: every option, method and setting. Not sure where to look? Start at [What do you want to do?](DOCS.md#what-do-you-want-to-do)

## Major security update: 2.60.0

**Do you run your own Nyx server or bot? Update it, then [change its password](DOCS.md#changing-your-password)** if its address starts with `http://`. Before this version, the password went to such an address as plain text. If you only use the menu, there's nothing to do.

| What | Before | Now |
|---|---|---|
| Your admin password on an `http://` address | Sent as plain text | Never sent. The app and your server's page [encrypt everything](DOCS.md#a-safe-address) |
| Guessing the password | 60 tries a minute | 8 wrong ones, then a wait of up to [15 minutes](DOCS.md#who-can-guess-your-password) |
| Somebody signs in from a new address | You didn't know | It's in your staff log |
| Changing the password | You had to connect the bot again | One click, everything stays connected |
| Made-up players | Could fill your list | 60 new ones an hour from one connection |
| Your script's link in a browser | Showed the code | Can show [a website instead](DOCS.md#hide-your-scripts-code) |

Scripts themselves still send unencrypted to an `http://` address. Since 2.61.0 the Nyx app [gets you `https://` in two steps](DOCS.md#get-https-in-two-steps).

## Make your own menu in three steps

1. Copy all of [`starter.lua`](starter.lua) into a new script. It already loads the library, and has a settings page and saved configs.
2. Change `"My Script"` to your script's name, and put your own code where it says `Example`.
3. Run it in your executor. Right Shift shows and hides the menu. On a phone, tap the floating button.

Then add what you need from [the docs](DOCS.md#what-do-you-want-to-do), one piece at a time.

## Install

To add Nyx to a script you already have, put this at the top:

```lua
local Nyx = loadstring(game:HttpGet("https://raw.githubusercontent.com/tazasa/nyx-ui/main/Nyx_Library.lua"))()
```

> **Load `Nyx_Library.lua`, not `Nyx_Demo.lua`.** The file name at the end of your `loadstring` line must be `Nyx_Library.lua`. `Nyx_Demo.lua` is only a showcase: it opens the demo menu and doesn't give your script the library.

- **Starting fresh:** copy [`starter.lua`](starter.lua), a clean template with one tab and a ready-made settings page.
- **Learning by example:** [`examples/demo.lua`](examples/demo.lua) uses every element, the key system and plans, and its Features tab turns the search bar, watermark, keybind list and logo on and off live.
- **Just trying it out:** paste all of `Nyx_Demo.lua` into your executor and run it. It has the library built in, so it needs no `loadstring` line.
- **Studio:** put `Nyx_Library.lua` in a ModuleScript and `require` it from a LocalScript.

## Quick start

```lua
local Window = Nyx:CreateWindow({ Title = "My Hub", Credit = "Both", Theme = "Nebula" })
local Main = Window:AddTab("Main")
local Player = Main:AddSection("Player")

Player:AddToggle("Fly", false, function(on) end)
Player:AddSlider("Walk speed", 16, 100, 16, function(v) end)
Player:AddDropdown("Mode", { "Walk", "Run" }, "Walk", function(mode) end)
Player:AddButton("Reset", function() end)

Nyx:Notify({ Title = "Loaded", Content = "Press RightShift to hide the menu.", Type = "success" })
```

Make it yours:

```lua
Nyx:Configure({
	Font = "Montserrat", Roundness = 0.5, TextScale = 1.1,
	AnimationSpeed = 1.5, Effects = { Aurora = false },
	Notifications = { Position = "TopRight" },
})
Nyx:SetTheme({ Accent = Color3.fromRGB(0, 200, 255), Background = Color3.fromRGB(8, 8, 10) })
```

## What's in it

| | |
|---|---|
| Spring animation | Every motion is a damped spring that can be interrupted mid-way and keeps its speed. Pages and pop-ups glide in and fade without any snap at the end. |
| Startup animation | A spark opens into a card, embers spiral into the logo, it ignites, the title decodes, a fuse burns across, and the card grows into the window. |
| Elements | Button, toggle, slider, range slider, dropdown (single and multi), player dropdown, textbox, keybind, colour picker, label, paragraph, progress bar, graph, ring, stat tiles, chart, image, key time, divider. Short one-line forms for all of them, and a tooltip, an icon and a description on any of them. Text boxes can have several lines and [check what people type](DOCS.md#checking-what-people-type). Slider numbers can be typed as well as dragged, or [show words](DOCS.md#named-steps) like "Perfect" with a line of text under them. |
| Show and hide | Give any element or section `ShowIf = "Flag"` and it folds away while that toggle is off, or hide it yourself with `:SetVisible(false)`. |
| Languages | The menu's own words in [11 languages](DOCS.md#languages), picked by the player's Roblox language or in the settings. Add your own words for the rest. |
| Themes | 20 built in, 14 of them with their own background, glows and gradients. Make your own from one colour, or set every shade exactly, live, with a smooth fade. |
| Text colors | Give any text its own color or a gradient: your theme's, any other theme's, a rainbow or your own, moving if you like. [One line](DOCS.md#text-colors) for one name or for the whole menu. |
| Customizing | Font, corner roundness, text size, animation speed and curves, reduced motion, each visual effect on or off, notification position. Follows [Roblox's accessibility settings](DOCS.md#roblox-accessibility-settings) by itself. |
| Locks and keys | Lock any element, section or tab with a reason, or mark it Premium and unlock it with the optional key system. What you change about a key [reaches people while they play](DOCS.md#changes-that-arrive-right-away): more or less time, turned off or on, another plan, a ban. Keys work with [15 services](DOCS.md#key-services), like Luarmor, Junkie, Panda, Platoboost, [Work.ink](DOCS.md#workink), KeyAuth and Gumroad, or your own [Linkvertise or LootLabs link](DOCS.md#linkvertise-and-lootlabs). People they ban get a full blocked screen with your appeal link. No key service? There's a free server of your own you [set up with one button](server/README.md). Give people a [free trial](DOCS.md#free-trial) that belongs to their device and locks when the time is up, kept on your server, with your key service or on the device. Game passes, groups and names can skip the key. One option shows [how long the key still works](DOCS.md#showing-how-long-a-key-lasts), with every service that says so. [The key button](DOCS.md#the-key-button) glows when there's no key and can look different for every plan. Logging out of a key re-locks everything live. |
| Player log | See who runs your script, on which device and when, and block an account or a device for as long as you like, with a reason and an appeal link. Runs on your own free server, and is [off until you turn it on](DOCS.md#player-log). |
| Error reports | See [what breaks](DOCS.md#error-reports) for your players, on which executor and for how many. [Switch the feature off](DOCS.md#switching-features-off) for everyone until it's fixed, or [tell everyone who's playing](DOCS.md#in-game-announcements) with a pop-up in the game. |
| Script links | People load your script from your own server, and whoever opens the link in a browser [gets a website instead of your code](DOCS.md#hide-your-scripts-code). |
| Discord bot | Your own bot that makes keys, blocks people and posts [analytics](DOCS.md#analytics) in your channels: players, time played, most used features, executors and a daily report, without a webhook. It posts your [announcements](DOCS.md#discord-announcements), makes them [pop up in the game](DOCS.md#in-game-announcements), posts [what's new on GitHub](DOCS.md#updates-from-github), runs [giveaways](DOCS.md#giveaways), gives [people with a key a role](DOCS.md#customers), and it can [build your whole Discord server](DOCS.md#the-server-builder) from a template: channels, roles, tickets and banners. You change its look and every message with `/settings`, and [the Nyx app](https://tazasa.github.io/nyx-ui/bot.html) sets it up for you. Paste a bot token on [your server's page](DOCS.md#discord-bot) and it runs there for free. It can also manage keys from [nine other services](DOCS.md#other-key-services-in-the-bot), like Junkie, KeyAuth and Keygen, or from your own API. |
| Nyx app | A free [program for your computer](DOCS.md#the-nyx-app) with a [dashboard](DOCS.md#the-dashboard): players, stats, keys, bans, announcements and the server builder in one window. A number tells you when something changed. Connect your own Nyx server, or only the API key of a service like Junkie or KeyAuth. |
| Plans | Optional Free / Premium / Pro / Ultra pill with an upgrade pop-up and link. Prices in money, Robux or both. An [animation](DOCS.md#the-upgrade-animation) when someone gets a better plan or key. |
| Executor support | Green, yellow or red support dot that explains itself when clicked. Mark functions as vital, and block the script on executors that don't have them. |
| Supported games | List your games and anywhere else shows an Unsupported game card, with Load anyway and Close, or locked to your games only. Long lists get a scrolling, searchable list. |
| Settings section | One line adds theme, accent colour, menu key, search, watermark, keybind list, notification corner, reduced motion, effects and a reset for everything, all saved with configs. |
| Dialogs | Confirm pop-ups with your own buttons, plus a "What's new" notice that shows once after each update. |
| Dashboard | One line makes a start page with a greeting, live frame rate and ping graphs, and stats. |
| Top bar | A search box for the whole menu, and a bell that keeps the last 50 notifications. |
| Notifications | Toasts in three looks with five kinds of countdown, and a pause when hovered. At most 5 at once, and repeats show as one with a counter. |
| Billboards | Cards or plain text lists that float above, below or beside players and objects, with your own text, bars, icons and colors. They stay readable from far away and move apart when players stand close together. |
| User icons | Everyone on your script can wear an icon over their head that the others see, picked from your list or by image ID. [17 looks and 10 shapes](DOCS.md#how-icons-look), or your own colors, gradients, glow and animation. Uses the same free server as the keys. |
| Panels | Draggable boxes for session stats, cash per hour or a farm timer, with bars and buttons. |
| Target card | Picture, health, team and distance of one player, picked by hand, by distance, or by where you aim. |
| Live lists | Leaderboards, nearby players and spawn timers that fill and sort themselves. |
| Action bar | Quick on-screen buttons for phones and PC, with cooldowns, hold buttons and links to your toggles. |
| Mobile | Floating button you can drag anywhere, touch controls, the window scales to the screen. |
| Performance | Ask people once if they want the full look or a light one for weak devices. They can change it in the menu. |
| Configs | Flag any element and save or load every value with one call, or drop in a full config manager (save, load, delete, autoload) with one line. Or let Nyx [remember the last settings](DOCS.md#remembering-settings) by itself. Each script saves in its own folder, so nothing mixes. People can [send each other their settings](DOCS.md#sharing-configs) as a code. |
| Search | A search bar that finds any element or tab across the menu and jumps straight to it. Long dropdowns have their own search box. |
| Keybinds | Keyboard keys, mouse buttons and [combos like Ctrl+F](DOCS.md#key-combos), to press, hold or switch on and off. People can change them in the menu, choose hold or toggle themselves, and hear when a key is already used. |
| Window | People drag [its corner](DOCS.md#size-and-place-of-the-window) to resize it, and it opens the same way next time. The sidebar and columns fit themselves to the size. |
| Keybind list | A draggable card listing every bound key, lit up while a key is held or toggled on. On phones the rows are buttons you can tap. |
| Watermark | Your logo, FPS, ping, time and more in a corner. You decide who can hide it, down to per-plan rules. |
| Your logo | Use any icon or image as your script's logo, also as the big logo in the startup and closing animations. The Nyx credit shows in the startup card, under it, or both: [you pick](DOCS.md#the-nyx-credit). |
| Clean restarts | Run the script again and everything that was on is switched off first, then back on by your saved config. |
| Safe | A bad call is written to the console and skipped, without a pop-up; the rest of the menu still builds. |

## Files

| File | What it is |
|---|---|
| `Nyx_Library.lua` | **The library. This is the only file your `loadstring` line should load.** |
| `starter.lua` | A clean template to start your own script from. |
| `examples/demo.lua` | The demo menu, using every element. |
| `examples/billboards.lua` | Eight ready-made player card styles to try and copy. |
| `examples/icons.lua` | A full menu for icons over heads: picker, sharing switch and size. |
| `examples/version.lua` | A script that stops its old versions, or loads the newest one. |
| `examples/keys.lua` | A menu with keys from Luarmor, and your own server as the fallback. |
| `server/` | The small server that shares icons, logs players, can check keys and runs your Discord bot, and [how to set up your own](server/README.md), on Cloudflare or [another host](DOCS.md#on-another-host). |
| `examples/overlays.lua` | Ready-made panels, target card, lists and action bar to try and copy. |
| `Nyx_Demo.lua` | The demo, with the library built in, for pasting and running. Don't load it from your script. Rebuild it with `python tools/build.py`. |
| `tools/app/` | Builds [the Nyx app](DOCS.md#the-nyx-app) for Windows. |
| `icons.html` | Search every icon by name. |
| `DOCS.md` | Full documentation. |
| `LICENSE` | MIT. |

Icons: [Lucide](https://lucide.dev) (ISC), using the Roblox uploads made for the Fluent UI library (MIT).
