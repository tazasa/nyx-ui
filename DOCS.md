# Nyx UI documentation

Version 2.61.0. This file lists every option, method and field the library has, with its type, its default and what happens in each case. If something isn't written here, Nyx doesn't do it.

**New here?** Read [Install](#install), [Your first menu](#your-first-menu) and [How a menu is built](#how-a-menu-is-built). That's enough to make a full menu. Everything after that is for when you need it.

**Easier on the website:** [the same docs](https://tazasa.github.io/nyx-ui/docs.html) with a search, and a Run button on many of the examples that shows them in your browser.

## What do you want to do?

| I want to... | Go to |
|---|---|
| Make my first menu | Copy [`starter.lua`](starter.lua), then read [Your first menu](#your-first-menu) |
| Add buttons, toggles, sliders and more | [Elements](#elements) |
| Let people type a slider's number | [Slider](#slider) |
| Show words like "Perfect" on a slider instead of a number | [Named steps](#named-steps) |
| Put a line of explanation under a name | [Descriptions and icons](#descriptions-and-icons) |
| Check what people type in a text box | [Checking what people type](#checking-what-people-type) |
| Use keys like Ctrl+F | [Key combos](#key-combos) |
| Show a setting only when a toggle is on | [Show and hide elements](#show-and-hide-elements) |
| Show a graph, a gauge or live stats | [Graph](#graph), [Ring](#ring), [Stat tiles](#stat-tiles), [Chart](#chart) |
| Get a finished start page in one line | [Dashboard page](#dashboard-page) |
| Put a picture in the menu | [Image](#image) |
| Change the search box and the bell at the top | [Top bar](#top-bar) |
| Save people's settings | [Flags](#flags), then [Config manager](#config-manager) |
| Remember people's settings by itself | [Remembering settings](#remembering-settings) |
| Put settings back to normal | [Back to normal](#back-to-normal) |
| Change the window's size, or where it opens | [Size and place of the window](#size-and-place-of-the-window) |
| Let people send each other their settings | [Sharing configs](#sharing-configs) |
| Show the menu in the player's language | [Languages](#languages) |
| Change the colors, font or animations | [Themes](#themes), [Nyx:Configure](#nyxconfigure) |
| Color any text, or put a gradient over it | [Text colors](#text-colors) |
| Use my own logo | [Your own icon](#your-own-icon) |
| Pop up a message or ask "Are you sure?" | [Notifications](#notifications), [Dialogs](#dialogs) |
| Let people pick a lighter look for weak phones and PCs | [High and Low performance](#high-and-low-performance) |
| Add a key system or paid plans | [Key system](#key-system), [Plans](#plans), [Locks](#locks) |
| Change the key button at the top right | [The key button](#the-key-button) |
| Only allow certain games | [Supported games](#supported-games) |
| See who runs your script, or block someone | [Player log](#player-log) |
| Stop people from running old copies of my script | [Stop old versions](#stop-old-versions) |
| Show a website instead of my code when somebody opens my link | [Hide your script's code](#hide-your-scripts-code) |
| Find out what breaks for my players | [Error reports](#error-reports) |
| Turn a broken feature off for everyone, without an update | [Switching features off](#switching-features-off) |
| Pop up on the screen of everyone who's playing | [In-game announcements](#in-game-announcements) |
| Post news in your Discord server | [Discord announcements](#discord-announcements) |
| Make my own server for keys, stats and the bot | [Making your server](#making-your-server) |
| Update my server | [Updating your server](#updating-your-server) |
| Make keys and block people from Discord | [Discord bot](#discord-bot) |
| Let a bot build my Discord server | [The server builder](#the-server-builder) |
| Get stats, reports and activity in a Discord channel | [Analytics](#analytics) |
| Give people with a key a role in Discord | [Customers](#customers) |
| Give keys away in Discord | [Giveaways](#giveaways) |
| Stop people whose executor can't run it | [Blocking unsupported executors](#blocking-unsupported-executors) |
| Show names, health or tools over players | [Billboards](#billboards) |
| Give people an icon over their head that others see | [User icons](#user-icons) |
| Show session stats or a timer on screen | [Panels](#panels) |
| Show info about one player | [Target card](#target-card) |
| Make a leaderboard or a nearby players list | [Live lists](#live-lists) |
| Add quick buttons, also for phones | [Action bar](#action-bar) |
| Find out why something doesn't work | [Errors and debugging](#errors-and-debugging), [Common questions](#common-questions) |

## Contents

**Start**
- [Install](#install)
- [Your first menu](#your-first-menu)
- [How a menu is built](#how-a-menu-is-built)
- [How to read these docs](#how-to-read-these-docs)

**Building the menu**
- [Window](#window): [options](#window-options), [methods](#window-methods), [fields](#window-fields)
- [Size and place of the window](#size-and-place-of-the-window)
- [Tabs](#tabs)
- [Sections](#sections)
- [Elements](#elements): [the rules every element follows](#rules-every-element-follows), [when callbacks run](#when-callbacks-run)
  - [Button](#button), [Toggle](#toggle), [Slider](#slider), [Range slider](#range-slider), [Dropdown](#dropdown), [Player dropdown](#player-dropdown), [Textbox](#textbox), [Keybind](#keybind), [Color picker](#color-picker), [Icon picker](#icon-picker), [Label](#label), [Paragraph](#paragraph), [Progress bar](#progress-bar), [Divider](#divider)
  - [Descriptions and icons](#descriptions-and-icons), [back to normal](#back-to-normal), [the menu of a row](#the-menu-of-a-row)
  - [Stopping callback spam](#stopping-callback-spam)
  - [Show and hide elements](#show-and-hide-elements)

**Saving**
- [Flags](#flags)
- [Configs](#configs)
- [Remembering settings](#remembering-settings) without a config
- [Where things are saved](#where-things-are-saved)
- [Config manager](#config-manager)
- [Sharing configs](#sharing-configs)

**Menu extras**
- [Settings section](#settings-section)
- [Dashboard page](#dashboard-page)
- [Top bar](#top-bar): the search box and the bell
- [Notifications](#notifications): [looks](#notification-looks), [limits](#notification-limits), [pop-up announcements](#pop-up-announcements)
- [Dialogs](#dialogs)
- [Update notice](#update-notice)
- [Stop old versions](#stop-old-versions): [with a file on GitHub](#with-a-file-on-github), [with your own server](#with-your-own-server), [load the newest one instead](#load-the-newest-one-instead), [options](#version-gate-options), [what it can't do](#what-it-cant-do)
- [Hide your script's code](#hide-your-scripts-code): [making a script link](#making-a-script-link), [if it was on GitHub before](#if-it-was-on-github-before), [what a browser shows](#what-a-browser-shows)
- [Tooltips](#tooltips)
- [Search](#search)
- [Keybind list](#keybind-list)
- [Watermark](#watermark)
- [Billboards](#billboards): cards that float next to players and objects
  - [What it attaches to](#what-it-attaches-to), [where it sits](#where-it-sits), [players close together](#when-players-stand-close-together), [rows](#rows), [text shortcuts](#text-shortcuts), [bars](#bars)
  - [The card's look](#the-cards-look), [list style](#list-style), [size and distance](#size-and-distance), [colors](#colors-in-billboards), [showing and hiding](#showing-and-hiding-billboards), [your own rows](#rows-you-draw-yourself), [changing them later](#changing-billboards-later)
- [User icons](#user-icons): icons over heads that everyone on your script can see
  - [Options](#user-icon-options), [how icons look](#how-icons-look), [what gets sent](#what-gets-sent), [icons only some may wear](#icons-only-some-people-may-wear), [changing them later](#changing-user-icons-later)
- [Panels](#panels): [options](#panel-options), [buttons](#buttons-in-panels), [changing them later](#changing-panels-later)
- [Target card](#target-card)
- [Live lists](#live-lists)
- [Action bar](#action-bar)
- [Your own icon](#your-own-icon)

**Who can use what**
- [Locks](#locks)
- [Key system](#key-system): [key services](#key-services), [Linkvertise and LootLabs](#linkvertise-and-lootlabs), [a list of keys online](#a-list-of-keys-online), [any other server](#any-other-server), [checking keys yourself](#checking-keys-yourself), [letting people in without a key](#letting-people-in-without-a-key), [keys inside your script](#keys-inside-your-script), [options](#key-system-options), [the key button](#the-key-button), [showing how long a key lasts](#showing-how-long-a-key-lasts), [banned players](#banned-players), [too many wrong keys](#too-many-wrong-keys), [when keys can't be checked](#when-keys-cant-be-checked), [changes that arrive right away](#changes-that-arrive-right-away), [checking again while they play](#checking-again-while-they-play), [logging out](#logging-out)
- [Your own server](#your-own-server): one free server for icons, a player log, analytics, keys and a Discord bot: [making it](#making-your-server), [updating it](#updating-your-server), [on another host](#on-another-host), [times](#times), [player log](#player-log), [analytics](#analytics), [error reports](#error-reports), [switching features off](#switching-features-off), [in-game announcements](#in-game-announcements), [Discord bot](#discord-bot), [when your script gets busy](#when-your-script-gets-busy), [when something goes down](#when-something-goes-down), [a backup for your keys](#a-backup-for-your-keys), [by hand](#setting-it-up-by-hand), [settings](#server-settings)
- [Plans](#plans)
- [Supported games](#supported-games)
- [Executor support](#executor-support): [what your script needs](#script-requirements), [vital features](#vital-features), [blocking unsupported executors](#blocking-unsupported-executors)

**Look and feel**
- [Nyx:Configure](#nyxconfigure): [Roblox's accessibility settings](#roblox-accessibility-settings)
- [Themes](#themes)
- [Text colors](#text-colors): [what a color can be](#what-a-color-can-be), [one thing](#coloring-one-thing), [everything at once](#coloring-everything-at-once), [your own labels](#coloring-your-own-labels)
- [Languages](#languages)
- [Fonts](#fonts)
- [Animation](#animation)
- [Effects](#effects)
- [Startup and closing animations](#startup-and-closing-animations): [the Nyx credit](#the-nyx-credit)
- [Icons](#icons)

**Behaviour**
- [Showing, hiding and closing](#showing-hiding-and-closing)
- [Phones and tablets](#phones-and-tablets)
- [High and Low performance](#high-and-low-performance)
- [Errors and debugging](#errors-and-debugging)
- [Camera and right-click problems](#camera-and-right-click-problems)

**Answers**
- [Common questions](#common-questions)
- [Full reference](#full-reference)

---

## Install

There are four ways to run Nyx. Pick one.

> **Load `Nyx_Library.lua`, not `Nyx_Demo.lua`.** The file name at the end of your `loadstring` line must be `Nyx_Library.lua`. `Nyx_Demo.lua` is only a showcase: it opens the demo menu and doesn't give your script the library.

| | Line |
|---|---|
| **Right** | `loadstring(game:HttpGet("https://raw.githubusercontent.com/tazasa/nyx-ui/main/Nyx_Library.lua"))()` |
| **Wrong** | `loadstring(game:HttpGet("https://raw.githubusercontent.com/tazasa/nyx-ui/main/Nyx_Demo.lua"))()` |

**1. Load it from GitHub (the usual way for a script you share).** Put this line at the top of your script:

```lua
local Nyx = loadstring(game:HttpGet("https://raw.githubusercontent.com/tazasa/nyx-ui/main/Nyx_Library.lua"))()
```

`starter.lua` is a ready template that already does this. Copy it and fill in your own tabs.

**2. Try the demo.** Paste all of `Nyx_Demo.lua` into your executor and run it. That file holds the library *and* the demo menu, so it needs no `loadstring` line. If you want your whole script in one file, you can build on it: delete the demo code under the `--// YOUR SCRIPT` line and write your own there. `Nyx` is already defined at that point.

**3. From a file.** If `Nyx_Library.lua` is in your executor's workspace folder:

```lua
local Nyx = loadstring(readfile("Nyx_Library.lua"))()
```

**4. In Roblox Studio.** Put the contents of `Nyx_Library.lua` in a ModuleScript and `require` it from a LocalScript.

> Running `Nyx_Library.lua` by itself makes no menu, because it is only the library. After 1.5 seconds Nyx shows a notification saying so. Run your own script instead, or `Nyx_Demo.lua` to see the demo.

The files:

| File | What it is |
|---|---|
| `Nyx_Library.lua` | **The library. This is the only file your `loadstring` line should load.** |
| `Nyx_Demo.lua` | The demo, with the library built in, for pasting and running. Don't load it from your script. |
| `starter.lua` | An empty menu to start from. |
| `examples/demo.lua` | The demo menu on its own. It uses every feature. |
| `examples/billboards.lua` | Eight ready-made [billboard](#billboards) styles to try and copy. |
| `examples/icons.lua` | A full menu for [icons over heads](#user-icons). |
| `examples/version.lua` | A script that [stops its old versions](#stop-old-versions), or loads the newest one. |
| `examples/keys.lua` | A menu with keys from [Luarmor](#key-services), and [your own server](#your-own-server) as the fallback. |
| `server/` | [The small server](#your-own-server) that checks keys and shares icons, with a button to set up your own. |
| `examples/overlays.lua` | Ready-made [panels](#panels), a [target card](#target-card), [lists](#live-lists) and an [action bar](#action-bar) to try and copy. |
| `icons.html` | Search every icon name in your browser. |

---

## Your first menu

```lua
local Nyx = loadstring(game:HttpGet("https://raw.githubusercontent.com/tazasa/nyx-ui/main/Nyx_Library.lua"))()

local Window = Nyx:CreateWindow({ Title = "My Hub", Credit = "Both" })
local Main = Window:AddTab("Main")
local Player = Main:AddSection("Player")

Player:AddToggle("Fly", false, function(on)
	print("Fly is now", on)
end)

Player:AddSlider("Walk speed", 16, 100, 16, function(speed)
	game.Players.LocalPlayer.Character.Humanoid.WalkSpeed = speed
end)

Player:AddButton("Reset character", function()
	game.Players.LocalPlayer.Character:BreakJoints()
end)
```

Run it, and press **Right Shift** to show and hide the menu. On a phone, tap the floating button instead.

Running the script again closes the old menu first and [switches off what was on](#after-closing), so you can edit and re-run as often as you like. `Nyx:Unload()` removes everything Nyx made.

---

## How a menu is built

A menu is four layers, each made from the one above it:

```
Window                 Nyx:CreateWindow({...})       the whole menu
  Tab                  Window:AddTab({...})          a page, listed on the left
    Section            Tab:AddSection({...})         a card on that page
      Element          Section:AddToggle({...})      a button, toggle, slider...
```

- Each `Add...` call returns an object you can keep and use later (`Fly:Set(true)`).
- A window can have any number of tabs, a tab any number of sections, and a section any number of elements.
- Sections sit in two columns, left and right. On small screens there is one column.
- Elements appear in the order you add them.

---

## How to read these docs

- `Nyx:Thing()` is called with a colon. `Nyx.Thing` (with a dot) is a value or a plain function.
- **Short form** and **table form**: most functions take either a few values in order, or one table with named options. Both are shown for each one.
- In option tables, **Default** is what you get if you leave the option out. A dash (`-`) means "nothing": the feature is off, or the option has no effect unless you set it.
- "Returns" lists what a function gives back. If it isn't listed, the function returns nothing you need.
- Colours are `Color3` values, keys are `Enum.KeyCode` values or their names as strings (`"F"`, `"LeftShift"`, or a [mouse button](#mouse-buttons) like `"RightClick"`), and positions are `UDim2` values.

---

## Window

```lua
local Window = Nyx:CreateWindow({
	Title = "My Hub",
	Credit = "Both",
	Subtitle = "v1.0",
	ToggleKey = "RightShift",
})
```

`Nyx:CreateWindow(options)` makes the window and returns it. Only `Credit` is required: without it [the menu doesn't open](#the-nyx-credit). Every other option is optional.

### Window options

**Basics**

| Option | Type | Default | What it does |
|---|---|---|---|
| `Title` | string | `"Nyx"` | The window title. Also shown on the startup card and the floating button. |
| `SaveId` | string | the title | Names this script's own save folder, so its configs and saved key never mix with another script's. See [Where things are saved](#where-things-are-saved). |
| `Subtitle` | string | the game's name | Small text under the title. |
| `Icon` | string or number | the Nyx logo | Your script's logo: an [icon name](#icons), an `"rbxassetid://..."` image, or an image id number. See [Your own icon](#your-own-icon). |
| `Size` | `Vector2` or `UDim2` | `720 x 480` | The window size in pixels. A `UDim2` uses only its offsets. If either side is under 200, the default is used. The window shrinks by itself on small screens, and people can [change it](#size-and-place-of-the-window). |
| `Sidebar` | string or number | `"Auto"` | The list of tabs on the left. `"Auto"` shows icons and names, and only icons when the window is narrow. `"Names"` always shows names, `"Icons"` only icons, a number like `200` sets the width (`110` to `280`, at most 40% of the window). |
| `ScreenFill` | number or table | `0.9` on PC, `{ 0.8, 0.82 }` on phones | The most of the screen the window may cover, from `0.3` to `1`. A number sets both width and height. `{ X = 0.6, Y = 0.9 }` (or `{ 0.6, 0.9 }`) sets them apart. Also limits the key card and the unsupported-game card. |
| `Resizable` | boolean or table | `true` | People can drag the corner or an edge to [change the size](#size-and-place-of-the-window). `false` turns it off, a table sets the limits. |
| `Draggable` | boolean | `true` | `false` keeps the window where it is. |
| `Position` | string, `Vector2` or `UDim2` | `"Center"` | Where the window opens, like `"TopLeft"`. See [Size and place of the window](#size-and-place-of-the-window). |
| `RememberWindow` | string or `false` | `"Both"` | What comes back the next time: `"Size"`, `"Place"`, `"Both"`, or `false` for nothing. |
| `OnResize` | function | - | Runs with the new size (a `Vector2`) when it changes. |

**Opening and closing**

| Option | Type | Default | What it does |
|---|---|---|---|
| `ToggleKey` | `Enum.KeyCode` or string | `RightShift` | The key that shows and hides the window. [Combos](#key-combos) like `"Ctrl+M"` and the right and middle [mouse buttons](#mouse-buttons) work too. A name that isn't a real key, or the left mouse button, falls back to `RightShift`. |
| `ToggleButton` | string | `"Auto"` | The floating button that shows and hides the menu. `"Auto"`: only on phones and tablets. `"Always"`: everywhere. `"Never"`: nowhere. |
| `ButtonText` | string | the title | Text on the floating button. Shown in capitals. |
| `ButtonAnimation` | string or `false` | `"Pulse"` | What the floating button does when the menu opens or closes. `"Pulse"`: it pops and a ring runs out of it (opening) or into it (closing). `"Spin"`: the logo turns once. `"Pop"`: only the pop. `false`: nothing. |
| `Performance` | string or table | never asks | Asks people once whether they want the full look or a light one: `"Mobile"`, `"PC"` or `"Both"`. See [High and Low performance](#high-and-low-performance). |
| `Credit` | string | **required** | Where the Nyx credit shows during the [startup animation](#the-nyx-credit): `"Below"`, `"Card"` or `"Both"`. The menu doesn't open without it. |
| `Tagline` | string | the subtitle | The line under the title on the startup card. |
| `Hint` | boolean | `true` | `false` skips the welcome notification that names the toggle key. |
| `ConfirmClose` | boolean | `true` | When `true`, the X button asks "Minimize or Close?". When `false`, X closes straight away. |
| `OnClose` | function | - | Called once when the window is closed for good: by the X button, `Window:Destroy()`, `Nyx:Unload()`, or running the script again. Not called when it's only minimized. |
| `OffOnClose` | boolean | `true` | When the window closes for good, every toggle that's on is switched off and its callback gets `false`. `false` leaves them. See [After closing](#after-closing). |
| `RunDefaults` | boolean | `false` | `true` runs the callbacks of elements that start with a value, so the game matches the menu from the start. See [Running defaults at the start](#running-defaults-at-the-start). |

**Features** (each has its own section below)

| Option | Type | Default | What it does |
|---|---|---|---|
| `Search` | boolean | `true` | `false` hides the [search](#search) button at the start. |
| `TopBar` | string or table | `"Full"` | What's in the bar at the top: the search box, the bell and the version tag. `"Classic"` leaves out the first two. See [Top bar](#top-bar). |
| `SharedKeys` | boolean | `true` | `false` makes keybinds ignore a key while the game uses it itself. See [Keybind](#keybind). |
| `KeyCombos` | boolean | `true` | `false`: people can only pick single keys, not [combos](#key-combos) like Ctrl+F. |
| `KeyClash` | string or `false` | `"Warn"` | What happens when someone picks a key that's [already used](#when-a-key-is-already-used). |
| `KeyModes` | boolean or list | `{ "Toggle", "Hold" }` | Between which modes people can [choose themselves](#hold-or-toggle). `false` for none. |
| `AutoSave` | boolean or table | `false` | `true` remembers people's settings without a config. See [Remembering settings](#remembering-settings). |
| `RowMenu` | boolean | `true` | `false` turns off [the small menu](#the-menu-of-a-row) on rows. |
| `SliderTyping` | boolean | `false` | `true` lets people click the number on any slider and type a new one. See [Typing a number](#typing-a-number). |
| `DropdownSearch` | boolean or number | `8` | Which dropdowns get a search box: `true` for all, `false` for none, a number for lists with at least that many choices. See [Searching a dropdown](#searching-a-dropdown). |
| `DropdownRows` | number | `5` | How many choices an open dropdown shows before it scrolls, `1` to `12`. A dropdown's own `ShowRows` wins. |
| `DropdownKeepOpen` | boolean | `false` | `true` leaves every dropdown open after someone picks something. See [Keeping a dropdown open](#keeping-a-dropdown-open). |
| `Watermark` | boolean or table | off | `true` or a table of options turns on the [watermark](#watermark). |
| `KeybindList` | boolean or table | off | `true` or a table of options turns on the [keybind list](#keybind-list). |
| `KeySystem` | table | off | Turns on the [key system](#key-system). |
| `Plan` | string or table | off | Turns on [plans](#plans). |
| `Upgrade` | string, table or `false` | on | The [animation](#the-upgrade-animation) when someone gets a better plan or key, or more time. `"Small"` is a small one, `false` turns it off. |
| `Games` | table | every game | The games your script supports. See [Supported games](#supported-games). |
| `Requires` | table | - | The executor functions your script needs. See [Executor support](#executor-support). |
| `BlockUnsupported` | boolean or table | `false` | `true` stops your script on executors that can't run it. See [Blocking unsupported executors](#blocking-unsupported-executors). |
| `PlayerLog` | boolean, string or table | off | Logs who runs your script on your own server, where you can block people. See [Player log](#player-log). |
| `Language` | string or table | English | `"Auto"` shows the menu's own words in the player's language. See [Languages](#languages). |
| `ExecutorSupport` | table or function | worked out by itself | Decide the executor colour yourself. See [Executor support](#deciding-the-colour-yourself). |
| `Version` | string | - | Your script's version, like `"1.5"`. Goes to your server with each start, so you can [stop old versions](#stop-old-versions). It also shows next to the title. |
| `VersionGate` | table | off | Stops old copies of your script, or loads the newest one instead. See [Stop old versions](#stop-old-versions). |
| `Changelog` | table | off | Shows a "What's new" dialog once after you update your script. See [Update notice](#update-notice). |

**Look**

Every [`Nyx:Configure`](#nyxconfigure) key can go straight into `CreateWindow` too: `Theme`, `TextColors`, `Font`, `MonoFont`, `Fonts`, `Roundness`, `TextScale`, `AnimationSpeed`, `ReduceMotion`, `FollowRoblox`, `Quality`, `Effects`, `Notifications`, `Presets`. They change the whole library, not only this window.

### Window methods

| Method | Returns | What it does |
|---|---|---|
| `Window:AddTab(options)` | tab | Adds a tab. See [Tabs](#tabs). |
| `Window:SelectTab(tab)` | - | Opens a tab. Pass the object `AddTab` returned. |
| `Window:SetVisible(on)` | - | Shows (`true`) or hides (`false`) the window. Does nothing while the startup animation, the performance question, the key card, the unsupported-game card or the unsupported-executor card is up. |
| `Window:Toggle()` | - | Shows it if hidden, hides it if shown. Same as the toggle key. |
| `Window:SetToggleKey(key)` | boolean | Changes the key that shows and hides the window: an `Enum.KeyCode`, a key name like `"F4"`, a [combo](#key-combos) like `"Ctrl+M"`, or a [mouse button](#mouse-buttons) except the left one. The keybind list and the close pop-up's hint follow it. Returns `false` (and prints a warning) if it isn't a key. |
| `Window:SetTitle(title, subtitle)` | - | Changes the title and/or subtitle. Pass `nil` for one to leave it as it is. |
| `Window:SetIcon(icon)` | - | Changes the logo live. `nil` goes back to the Nyx logo. See [Your own icon](#your-own-icon). |
| `Window:SetTag(text)` | - | Changes the small tag next to the title. `nil` hides it. |
| `Window:SetSize(width, height, instant)` | window | Changes the size. Also takes a `Vector2`. `instant = true` skips the animation. |
| `Window:GetSize()` | `Vector2` | The size in pixels. |
| `Window:SetPosition(place, instant)` | window | Moves the window. Takes the same as the `Position` option. |
| `Window:GetPosition()` | `Vector2` | Where its top left corner is, in pixels. |
| `Window:ResetSize(instant)` | window | Back to the normal size. |
| `Window:Reset(instant)` | window | Back to the normal size and place. |
| `Window:SetResizable(on)`, `Window:SetDraggable(on)` | window | Turns changing the size, or moving, on or off. |
| `Window:SetTopBar(options)` | - | Turns parts of the [top bar](#top-bar) on or off. |
| `Window:GetTopBar()` | table | What's on in the top bar right now. |
| `Window:OpenNotifications()` | boolean | Opens the list behind the [bell](#top-bar). Returns `false` if there's no bell. |
| `Window:CloseNotifications()` | - | Closes it. |
| `Window:SetPerformance(choice)` | boolean | Switches between `"High"` and `"Low"` and remembers it. See [High and Low performance](#high-and-low-performance). Returns `false` for any other word. |
| `Window:GetPerformance()` | string | `"High"` or `"Low"`. |
| `Window:SetSearch(on)` | - | Shows or hides the [search](#search) button. |
| `Window:SetWatermark(on)` | boolean | Shows or hides the [watermark](#watermark), making it first if needed. Returns `false` when it isn't allowed to be hidden. |
| `Window:SetKeybindList(on)` | - | Shows or hides the [keybind list](#keybind-list), making it first if needed. |
| `Window:PreviewBlocked(options)` | boolean | Shows what a [blocked](#player-log) player sees, without blocking anyone. |
| `Window:OpenKey()` | - | Opens the key card. Only with a [key system](#key-system). |
| `Window:CloseKey()` | - | Closes the key card. |
| `Window:ForgetKey()` | - | Logs out of the key. See [Logging out](#logging-out). |
| `Window:Track(name, options)` | boolean | Counts something for your [analytics](#your-own-events). |
| `Window:GetTrial()` | number or nil | The seconds left of the [free trial](#free-trial), or `nil` without a running one. |
| `Window:GetKeyTime()` | number or nil | The seconds left on the key, `math.huge` if it never ends, or `nil` without a key or an end date. |
| `Window:SetKeyTime(options)` | boolean | Changes or turns off [the display of how long the key lasts](#showing-how-long-a-key-lasts). Returns `false` if the window has no key system or the options make no sense. |
| `Window:SyncKeyTime()` | number or nil | Asks for the key's [real time](#keeping-the-time-up-to-date) right now, then returns the same as `GetKeyTime`. |
| `Window:SetKeyButton(options)` | boolean | Changes [the key button](#the-key-button). Returns `false` if there is none, or the options aren't text or a table. |
| `Window:ResetTrial()` | `ok, reason` | Lets this device start its [free trial](#giving-someone-a-new-trial) again. Not for trials kept on your server, and only if you choose to call it. |
| `Window:SetPlan(name, animate)` | boolean | Changes the user's [plan](#plans). The name isn't case sensitive. `animate`: `true` always plays the [upgrade animation](#the-upgrade-animation), `false` never. Returns `false` (and prints a warning) if there's no plan with that name, or no plans at all. |
| `Window:PlayUpgrade(options)` | boolean | Plays the [upgrade animation](#the-upgrade-animation) without changing anything. Takes a plan's name or a table. |
| `Window:SkipUpgrade()` | boolean | Ends the upgrade animation that's playing. `false` if there is none. |
| `Window:SetUpgradeLink(url)` | - | Changes the link the Upgrade button copies. |
| `Window:OpenPlans()` | - | Opens the plans pop-up. Only with [plans](#plans). |
| `Window:OpenExecutorInfo()` | - | Opens the executor support pop-up. |
| `Window:ClosePopup()` | - | Closes whichever pop-up is open, dialogs included. |
| `Window:Dialog(options)` | `{ Shown, Close }` | Shows a dialog with your own buttons. See [Dialogs](#dialogs). |
| `Window:Destroy(quick)` | - | Closes the window for good without asking, with the [closing animation](#startup-and-closing-animations). `Window:Destroy(true)` skips the animation. See [After closing](#after-closing) for what happens to keybinds and flags. |

### Window fields

Read these. Don't set them: use the methods above to change things.

| Field | Type | What it holds |
|---|---|---|
| `Window.Title` | string | The current title. |
| `Window.Icon` | string, number or nil | The `Icon` you set, or `nil` for the Nyx logo. |
| `Window.Visible` | boolean | Whether the window is showing. |
| `Window.ToggleKey` | `Enum.KeyCode` | The key that shows and hides the window. Change it with `SetToggleKey`. |
| `Window.Tabs` | table | Every tab, in the order added. |
| `Window.Current` | tab | The open tab. |
| `Window.Gui` | ScreenGui | The ScreenGui everything lives in. |
| `Window.Destroyed` | boolean or nil | `true` once the window is closed for good. |
| `Window.KeyValid` | boolean | `true` once a key was accepted, and during a [free trial](#free-trial). |
| `Window.KeyFree` | boolean | `true` when [`Allow`](#letting-people-in-without-a-key) let this person in, so there's no key. |
| `Window.Key` | string or nil | The accepted key, or `nil`. |
| `Window.KeyInfo` | table or nil | [What the key is worth](#what-a-key-tells-you): premium, tier, end date and which service said yes. `nil` until a key was accepted or a [free trial](#free-trial) started. |
| `Window.Plan` | string or nil | The current plan's name, or `nil` without plans. |
| `Window.GameSupported` | boolean | `false` when `Games` is set and this game isn't in it. |
| `Window.ExecutorSupport` | string | `"Full"`, `"Partial"`, `"Unstable"` or `"Unsupported"`. See [Executor support](#executor-support). |
| `Window.Blocked` | boolean | `true` while [`BlockUnsupported`](#blocking-unsupported-executors) is keeping the menu closed. |
| `Window.Banned` | boolean | `true` when your [key service](#banned-players) or your [player log](#player-log) says this player is banned. |
| `Window.ExecutorChecks` | table | What was checked, as `{ { Name, Key, Ok, Required, Vital, Why }, ... }`: your `Requires` list, or the basics if you didn't set one. |
| `Window.Watermark` | object or nil | The [watermark](#watermark), once it exists. |
| `Window.KeybindList` | object or nil | The [keybind list](#keybind-list), once it exists. |

---

## Tabs

```lua
local Main = Window:AddTab("Main")
local Combat = Window:AddTab({ Name = "Combat", Icon = "swords", Description = "Aim and targeting" })
```

Short form: `Window:AddTab(name)`. The first tab you add opens first.

| Option | Type | Default | What it does |
|---|---|---|---|
| `Name` | string | `"Tab"` | The tab's name. |
| `Icon` | string | picked from the name | An [icon name](#icons) or an `"rbxassetid://..."` image. Leave it out and Nyx picks one that fits the name ("Main" gets a house, "Settings" a gear, "Combat" swords, and so on). |
| `Description` | string | - | A line under the page heading. |
| `Locked` | boolean or string | `false` | Locks the whole tab. A string is the reason. See [Locks](#locks). |
| `Premium` | boolean | `false` | Locked until a key is accepted. See [Locks](#locks). |
| `LockReason` | string | - | The reason shown for `Locked = true` or `Premium = true`. |
| `TextColor` | [a text color](#text-colors) | the theme's | The color of the tab's name, in the list and as the page heading. |
| `DescriptionColor` | [a text color](#text-colors) | the theme's | The color of its `Description`. |
| `Preview` | boolean | `true` | Only matters while the tab is locked. `true`: people can open it and look around. `false`: it can't be opened at all. |

| Method | Returns | What it does |
|---|---|---|
| `Tab:AddSection(options)` | section | Adds a section. See [Sections](#sections). |
| `Tab:AddConfigManager(options)` | table | Adds a ready-made configs section. See [Config manager](#config-manager). |
| `Tab:AddSettings(options)` | table | Adds a ready-made settings section: theme, accent colour, menu key and more. See [Settings section](#settings-section). |
| `Tab:AddDashboard(options)` | table | Adds a ready-made page with a greeting, stats and graphs. See [Dashboard page](#dashboard-page). |
| `Tab:SetTextColor(color, part)` | the tab | Changes its [text color](#text-colors). `part` is `"Text"` (the default) or `"Description"`. |
| `Tab:Lock(reason)` | the tab | Locks the tab and everything in it. |
| `Tab:Unlock()` | the tab | Removes the tab's lock. |
| `Tab:IsLocked()` | boolean | Whether the tab is locked. |

Fields: `Tab.Name`, `Tab.Window`, `Tab.Sections` (every section in it).

---

## Sections

```lua
local Player = Main:AddSection("Player")
local Esp = Main:AddSection({ Name = "ESP", Icon = "eye", Side = "Right" })
```

Short form: `Tab:AddSection(name)`.

| Option | Type | Default | What it does |
|---|---|---|---|
| `Name` | string | `"Section"` | The heading on the card, shown in capitals. |
| `Icon` | string | - | An icon next to the heading. |
| `TextColor` | [a text color](#text-colors) | the theme's | The color of the heading. |
| `Side` | string | alternates | `"Left"` or `"Right"`. Leave it out and sections alternate: left, right, left, right. When the window is too narrow for two columns, every section goes in one column and `Side` is ignored. |
| `Locked`, `Premium`, `LockReason` | | | Lock the whole section, the same way as on a [tab](#tabs). |
| `ShowIf` | string, table or function | always shown | Shows the section only while a rule is true. See [Show and hide elements](#show-and-hide-elements). |

| Method | Returns | What it does |
|---|---|---|
| `Section:AddButton(...)` and the other `Add...` methods | element | See [Elements](#elements). |
| `Section:AddPlayerDropdown(options)` | dropdown | A dropdown of the players in the server. See [Player dropdown](#player-dropdown). |
| `Section:AddSearchToggle(name)` | toggle | A toggle for the [search](#search) button. |
| `Section:AddWatermarkToggle(name)` | toggle | A toggle for the [watermark](#watermark). |
| `Section:AddKeybindListToggle(name)` | toggle | A toggle for the [keybind list](#keybind-list). |
| `Section:AddPerformance(name)` | dropdown | A High and Low choice for the [performance](#high-and-low-performance). |
| `Section:SetTextColor(color)` | section | Changes the heading's [text color](#text-colors). |
| `Section:Lock(reason)` | section | Locks the section. |
| `Section:Unlock()` | section | Removes the section's lock. |
| `Section:IsLocked()` | boolean | `true` if the section *or its tab* is locked. |
| `Section:SetVisible(on)` | section | Shows or hides the whole section. |
| `Section:SetShowIf(rule)` | section | Changes the section's `ShowIf` rule. |

**The three ready-made toggles.** Each takes a name (`"Watermark"`) or a table with `Name`, `Flag`, `Search` and `Callback`. They stay in step with their feature whichever way it changes (the toggle, `Window:SetWatermark`, the watermark's own key, and so on). They work even if you didn't turn the feature on in `CreateWindow`: the feature is made then, starting hidden. Their callback gets the new state after the change.

---

## Elements

| Element | Made with | Value it holds |
|---|---|---|
| [Button](#button) | `Section:AddButton` | none |
| [Toggle](#toggle) | `Section:AddToggle` | `true` or `false` |
| [Slider](#slider) | `Section:AddSlider` | a number |
| [Range slider](#range-slider) | `Section:AddRangeSlider` | two numbers, low and high |
| [Dropdown](#dropdown) | `Section:AddDropdown` | a string (or a list of strings with `Multi`) |
| [Player dropdown](#player-dropdown) | `Section:AddPlayerDropdown` | a username (or a list of usernames with `Multi`) |
| [Textbox](#textbox) | `Section:AddTextbox` | a string |
| [Keybind](#keybind) | `Section:AddKeybind` | an `Enum.KeyCode`, a [mouse button](#mouse-buttons) or `nil` |
| [Color picker](#color-picker) | `Section:AddColorPicker` | a `Color3` |
| [Icon picker](#icon-picker) | `Section:AddIconPicker` | the icon's name, an image ID, or `false` |
| [Label](#label) | `Section:AddLabel` | none |
| [Paragraph](#paragraph) | `Section:AddParagraph` | none |
| [Progress bar](#progress-bar) | `Section:AddProgress` | a number, set from your code |
| [Key time](#key-time) | `Section:AddKeyTime` | how long the key still works |
| [Graph](#graph) | `Section:AddGraph` | numbers over time |
| [Ring](#ring) | `Section:AddRing` | a number, set from your code |
| [Stat tiles](#stat-tiles) | `Section:AddStats` | numbers or words |
| [Chart](#chart) | `Section:AddChart` | a list of names and numbers |
| [Image](#image) | `Section:AddImage` | none |
| [Fold](#fold) | `Section:AddFold` | rows that open and close |
| [Divider](#divider) | `Section:AddDivider` | none |

### Rules every element follows

These apply to Button, Toggle, Slider, Range slider, Dropdown, Textbox, Keybind and Color picker. Label, Paragraph, Progress bar and Divider are only for show: of this list they take just `Tooltip`, `ShowIf` and the text colors, and have `SetTooltip`, `SetVisible`, `SetShowIf`, `SetTextColor` and `Visible`.

**Two ways to make one.** The short form takes values in a fixed order; the table form takes named options.

```lua
Section:AddToggle("Fly", false, function(on) end)                  -- short form
Section:AddToggle({ Name = "Fly", Default = false, Flag = "Fly",   -- table form
	Callback = function(on) end })
```

In the short form the values fill in order, and a function anywhere in the list becomes the callback (it uses up that place). So `AddToggle("Fly", function(on) end)` works, and the default is left at `false`. Use the table form for anything the short form can't set, like `Flag` or `Locked`.

**Options every element takes:**

| Option | Type | Default | What it does |
|---|---|---|---|
| `Name` | string | the element's type | The text on the element. |
| `Callback` | function | - | Runs when the value changes. See [When callbacks run](#when-callbacks-run). |
| `Flag` | string | - | Saves the value under this name. See [Flags](#flags). |
| `Locked` | boolean or string | `false` | Locks it. A string is the reason. See [Locks](#locks). |
| `Premium` | boolean | `false` | Locked until a key is accepted. |
| `LockReason` | string | - | The reason shown for `Locked = true` or `Premium = true`. |
| `Search` | boolean | `true` | `false` keeps it out of [search](#search) results. |
| `Track` | boolean or string | `true` | `false` keeps it out of your [analytics](#analytics). A string is the name it has there. Without analytics it does nothing. |
| `Share` | boolean | `true`, textboxes `false` | If its value goes along when someone [shares a config](#sharing-configs). Needs a `Flag`. |
| `Tooltip` | string | - | A short explanation shown when the element is hovered, or held on a phone. See [Tooltips](#tooltips). |
| `TextColor` | [a text color](#text-colors) | the theme's | The color of its name. Can be a gradient. |
| `ValueColor` | [a text color](#text-colors) | the theme's | The color of the value on the right: a slider's number, a dropdown's choice, a keybind's key and so on. |
| `Description` | string | - | A small line of text under the name. See [Descriptions and icons](#descriptions-and-icons). |
| `DescriptionColor` | [a text color](#text-colors) | the theme's | The color of the description. |
| `Icon` | [icon](#icons) | - | A small picture before the name. |
| `IconColor` | `Color3` or string | the theme's gray | The icon's color: your own, or a theme color's name like `"Success"`. |
| `Reset` | boolean | `true` | `false`: it can't be put [back to normal](#back-to-normal) by people. |
| `AutoSave` | boolean | `true` | `false` leaves it out when [settings are remembered](#remembering-settings). |
| `Menu` | list or `false` | - | Your own entries in [the row's menu](#the-menu-of-a-row). `false` for no menu. |
| `ShowIf` | string, table or function | always shown | Shows the element only while a flag or another element is on. See [Show and hide elements](#show-and-hide-elements). |
| `RunDefault` | boolean | the window's `RunDefaults` | `true` runs its callback once at the start with its `Default`. See [Running defaults at the start](#running-defaults-at-the-start). |

**Methods every element has:**

| Method | Returns | What it does |
|---|---|---|
| `:Set(value, silent)` | - | Changes the value. Runs the callback, unless `silent` is `true`. (Button has no `Set`.) |
| `:Get()` | value | The current value. (Button has no `Get`.) |
| `:Lock(reason)` | the element | Locks it. |
| `:Unlock()` | the element | Removes its own lock. |
| `:IsLocked()` | boolean | `true` if it, its section or its tab is locked. |
| `:SetTooltip(text)` | - | Sets or changes its [tooltip](#tooltips). `nil` removes it. |
| `:SetName(text)` | the element | Changes its name. On a button you can also write `:SetText(text)`. |
| `:SetDescription(text)` | the element | Changes the line under the name. `nil` removes it. |
| `:SetIcon(icon)` | the element | Changes the picture before the name. `nil` removes it. |
| `:OnChanged(fn)` | `{ Disconnect }` | Runs your function too whenever the callback runs. You can add as many as you like. |
| `:Reset(silent)` | boolean | Back to its default. `false` if it was there already. (Button has none.) |
| `:IsDefault()` | boolean | `true` while it's at its default. |
| `:SetDefault(value)` | the element | Changes what counts as its default. |
| `:SetTextColor(color, part)` | the element | Changes its [text color](#text-colors). `part` is `"Text"` (the default) or `"Value"`, on some elements also `"Description"` or `"Title"`. `nil` as the color goes back to normal. |
| `:SetVisible(on)` | the element | Shows or hides it. See [Show and hide elements](#show-and-hide-elements). |
| `:SetShowIf(rule)` | the element | Changes its `ShowIf` rule. `nil` removes the rule. |
| `:Destroy()` | - | Removes it for good. Its `Flag` goes from `Nyx.Flags` and `Nyx.Options` and isn't saved in configs anymore. A keybind stops listening, and one that's held or on first gets a last `false`. After that, `:Set()` does nothing. |

**Fields:** `.Type` is the element's type as a string (`"Toggle"`, `"Slider"`, `"RangeSlider"`, `"Dropdown"`, `"Textbox"`, `"Keybind"`, `"ColorPicker"`, `"IconPicker"`, `"Button"`). `.Value` is the same as `:Get()` (for a range slider, the table `{ low, high }`). `.Visible` is `false` while it's hidden.

A locked element shows its lock tag on the right. A long name is cut short with "..." so the name and the tag never overlap.

### Descriptions and icons

```lua
local Fly = Section:AddToggle({
	Name = "Fly", Icon = "plane", Flag = "Fly",
	Description = "Space goes up, Ctrl goes down.",
	Callback = function(on) end,
})

Fly:SetName("Fly (fast)")
Fly:SetDescription("Twice as fast now.")
Fly:SetIcon("rocket")
```

- Works on every row people can use. The row grows by itself, and long text wraps.
- `:SetDescription(nil)` takes the line away again, and the row shrinks back.
- The flag stays the same when you change the name, so configs keep working.

### Back to normal

Every element remembers its `Default`. Right-clicking a row (on a phone: holding it) shows **Reset** as soon as it was changed. **Reset all settings** in the [settings section](#settings-section) does it for everything, after a second click.

```lua
local Speed = Section:AddSlider({ Name = "Speed", Min = 0, Max = 100, Default = 16, Flag = "Speed" })

Speed:Reset()                                   -- one element, runs its callback
Speed:Reset(true)                               -- without its callback
Nyx:ResetConfig()                               -- all of them, also Nyx's own and the window's size
Nyx:ResetConfig({ Own = false, Keep = { "Theme", "Fly" } })
```

| Option of `Nyx:ResetConfig` | Type | Default | What it does |
|---|---|---|---|
| `Own` | boolean | `true` | `false` leaves the theme, the menu key and Nyx's other settings alone, also the window's size and place. |
| `Keep` | list | - | Flags or names that stay as they are. `"Window"` keeps the window's size and place. |
| `Silent` | boolean | `false` | `true` doesn't run the callbacks. |

It returns how many things it changed. [Locked](#locks) elements stay as they are. Saved configs aren't touched.

### The menu of a row

Right-clicking a row, or holding it on a phone, opens a small menu: **Reset**, and on a keybind [hold or toggle](#hold-or-toggle) and **Remove the key**. You can add your own:

```lua
Section:AddToggle({
	Name = "Fly", Flag = "Fly",
	Menu = {
		{ Name = "Copy the settings", Icon = "copy", Callback = function(element) end },
	},
})
```

`Menu = false` turns it off for one row, `RowMenu = false` in `CreateWindow` for all. Without anything in it, it doesn't open.

### When callbacks run

| Element | The callback gets | It runs when | It doesn't run when |
|---|---|---|---|
| Button | nothing | the button is clicked | - |
| Toggle | `true` or `false` | it's clicked, or `:Set()` is called | `:Set(v, true)` |
| Slider | a number | the value changes, by dragging or `:Set()` | `:Set(v, true)`, or the new value is the same as the old one |
| Range slider | two numbers: low, high | either end changes, by dragging or `:Set()` | `:Set(v, true)`, or neither end changes |
| Dropdown | a string, or a list with `Multi` | an option is clicked, or `:Set()` is called | `:Set(v, true)`, or `:Refresh()` |
| Textbox | a string | the box loses focus with changed text, Enter is pressed, or `:Set()` is called | `:Set(v, true)` |
| Keybind | see [Keybind](#keybind) | the key is pressed (and released, in Hold mode) | the key is changed. That runs `Changed` instead |
| Color picker | a `Color3` | the colour changes. This is every frame while dragging | `:Set(v, true)` |

For every element:

- **A locked element never runs its callback.** Not from clicks, not from its key, not from `:Set()`. `:Set()` still changes the value you see.
- **Callbacks run in their own thread**, so you can use `task.wait()` inside one without freezing the menu.
- **An error inside a callback is caught.** It's printed to the console with the element's name, and the menu keeps working. See [Errors and debugging](#errors-and-debugging).
- [Loading a config](#configs) calls `:Set()` on each element, so callbacks run then too. A toggle whose callback already got that same value is skipped.
- **When the menu closes for good**, every toggle that's on gets a last `false`. See [After closing](#after-closing).

### Running defaults at the start

A `Default` only sets what the menu shows. So a toggle with `Default = true` says it's on, but its callback hasn't run and the feature is still off. `RunDefaults` fixes that for the whole window, `RunDefault` for one element:

```lua
Nyx:CreateWindow({ Title = "My Hub", Credit = "Both", RunDefaults = true })

Section:AddToggle({ Name = "Full bright", Default = true, RunDefault = true, Callback = function(on) end })
```

- It works on toggles, sliders, range sliders, dropdowns, textboxes and colour pickers. Toggles that are off, empty textboxes and dropdowns with nothing chosen are left out.
- It happens once, a moment after the menu is made and after any key card. If the [config manager](#config-manager) loads a starred config, that goes first, and what it already ran doesn't run again.
- A [locked](#locks) element waits until it's unlocked.

### Stopping callback spam

Some callbacks run many times in a row. That's on purpose: it's what makes a speed slider change your speed *while* you drag. But anything noisy or slow inside them runs that many times too, like a `print`, a notification, a teleport, a remote call, or saving a file. Dragging a speed slider from 69 to 51 prints about 15 lines.

**How often each callback runs:**

| Element | Runs | If the callback does something noisy or slow |
|---|---|---|
| Slider | on every step while dragging | Wait for the drag to settle (below). |
| Range slider | on every step of either handle while dragging | Wait for the drag to settle. |
| Color picker | on every frame while dragging | Wait for the drag to settle. |
| Dropdown with `Multi` | once per option clicked, so picking 4 options runs it 4 times | Wait for the picking to settle. |
| Player dropdown | when picked, and again when the chosen player leaves | Usually fine as it is. |
| Button | once per click, so fast clicking runs it many times | Use a cooldown (below). |
| Toggle, Dropdown, Textbox | once per change | Fine as it is. |
| Keybind | once per press (press and release in Hold mode) | Fine as it is. Use a cooldown if pressing fast is a problem. |

**The rule:** put quick things (setting `WalkSpeed`, changing a colour) straight in the callback so they stay live. Put slow or noisy things behind one of the two helpers below.

**Helper 1: wait until it settles.** Paste this once near the top of your script:

```lua
local function settled(seconds, fn)
	local pending
	return function(...)
		local args = table.pack(...)
		if pending then task.cancel(pending) end
		pending = task.delay(seconds, function()
			pending = nil
			fn(table.unpack(args, 1, args.n))
		end)
	end
end
```

`settled(0.3, fn)` gives you a function that waits until it hasn't been called for 0.3 seconds, then runs `fn` once with the last values it got. Each element below uses it.

**Slider:** speed changes live, the message prints once when you stop dragging.

```lua
local announce = settled(0.3, function(speed)
	print("Selected speed:", speed)
end)

Section:AddSlider({
	Name = "Walk speed", Min = 16, Max = 100, Default = 16,
	Callback = function(speed)
		local character = game.Players.LocalPlayer.Character
		local humanoid = character and character:FindFirstChildOfClass("Humanoid")
		if humanoid then humanoid.WalkSpeed = speed end
		announce(speed)
	end,
})
```

If the whole callback is slow (a teleport, a remote), wrap all of it instead: `Callback = settled(0.3, function(v) ... end)`.

**Range slider:** both numbers come through.

```lua
Section:AddRangeSlider({
	Name = "ESP distance", Min = 0, Max = 1000, Default = { 50, 400 },
	Callback = settled(0.3, function(low, high)
		print("Drawing players from", low, "to", high)
	end),
})
```

**Color picker:** recolour live, save once. (Only as an example: [remembering settings](#remembering-settings) does the saving for you.)

```lua
local saveColor = settled(0.5, function(color)
	Nyx:SaveConfig("last color")
end)

Section:AddColorPicker({
	Name = "ESP color", Default = Color3.fromRGB(255, 80, 110), Flag = "EspColor",
	Callback = function(color)
		for _, box in ipairs(espBoxes) do box.Color = color end
		saveColor(color)
	end,
})
```

**Multi dropdown:** runs once after people stop clicking options.

```lua
Section:AddDropdown({
	Name = "Show", Multi = true, Options = { "Boxes", "Names", "Health", "Tracers" },
	Callback = settled(0.4, function(list)
		print("Showing:", table.concat(list, ", "))
	end),
})
```

**Helper 2: a cooldown, for buttons and keys.** Runs straight away, then ignores more clicks until the time is up:

```lua
local function cooldown(seconds, fn)
	local ready = true
	return function(...)
		if not ready then return end
		ready = false
		task.delay(seconds, function() ready = true end)
		fn(...)
	end
end

Section:AddButton({
	Name = "Teleport to spawn",
	Callback = cooldown(2, function()
		print("Teleporting")
	end),
})

Section:AddKeybind({
	Name = "Dash", Default = Enum.KeyCode.Q,
	Callback = cooldown(1, function()
		print("Dash")
	end),
})
```

Notes:

- Both helpers work with every element's callback, and with anything else in your script that fires a lot.
- `settled` runs `fn` in a new thread, a moment after the last change. If you want something to happen *the moment* you let go of a slider, that isn't built in; `settled(0.15, ...)` is close.
- A config load or a `:Set()` call counts as one change, so the settled function runs once for it.
- Use 0.2 to 0.5 seconds for `settled`. Shorter can fire in the middle of a slow drag; longer feels laggy.

### Button

```lua
Section:AddButton("Teleport", function()
	print("clicked")
end)
Section:AddButton({ Name = "Teleport", Callback = function() end })
```

Short form: `AddButton(name, callback)`. The callback gets nothing. A button has no value, so it has no `Set`, `Get`, `Reset` or `Flag`. `:SetText("Working...")` changes what it says while your script runs.

### Toggle

```lua
local Fly = Section:AddToggle({ Name = "Fly", Default = false, Flag = "Fly", Callback = function(on) end })
Fly:Set(true)
print(Fly:Get())  -- true
```

Short form: `AddToggle(name, default, callback)`.

| Option | Type | Default | What it does |
|---|---|---|---|
| `Default` | boolean | `false` | The starting state. Only `true` turns it on. It doesn't run the callback, unless [`RunDefault`](#running-defaults-at-the-start) is on. |
| `OffOnClose` | boolean | the window's `OffOnClose` | `false` leaves it alone when the menu closes for good. See [After closing](#after-closing). |

The callback gets `true` or `false`. `:Set(v)` takes any value: anything other than `false` or `nil` counts as on. `:Set()` runs the callback even when the state doesn't change.

### Slider

```lua
Section:AddSlider({
	Name = "Walk speed",
	Min = 16, Max = 100, Default = 16, Increment = 1,
	Suffix = " studs",
	Callback = function(v) end,
})
```

Short form: `AddSlider(name, min, max, default, callback)`.

| Option | Type | Default | What it does |
|---|---|---|---|
| `Min` | number | `0` | The lowest value. If `Min` is above `Max`, the two are swapped. |
| `Max` | number | `100` | The highest value. |
| `Default` | number | the lowest value | The starting value. |
| `Increment` | number | `1` | The step size. `0` or less counts as `1`. Values are always rounded to a step from `Min`. The number of decimals shown comes from it: `1` shows none, `0.1` one, `0.05` two. |
| `Suffix` | string | `""` | Text right after the number, like `"%"` or `" studs"`. Add your own space. |
| `Typing` | boolean | the window's `SliderTyping` | `true` lets people type the number. `false` turns it off for this slider. |
| `Prefix` | string | `""` | Text right before the number, like `"$"`. |
| `Steps` | list | - | Names to show instead of the number. See [Named steps](#named-steps). |
| `Description` | string | - | A line of text under the bar, in the same card. See [Descriptions on sliders](#descriptions-on-sliders). |
| `DescriptionColor` | [a text color](#text-colors) | the theme's | The color of the descriptions. |

The callback gets the number. Any value given to `Default` or `:Set()` is rounded to the nearest step and kept between `Min` and `Max`. The callback only runs when the rounded value actually changes.

#### Changing the limits

```lua
local Speed = Section:AddSlider({ Name = "Speed", Min = 0, Max = 100, Default = 16 })

Speed:SetMax(200)               -- also SetMin, SetIncrement
Speed:SetRange(0, 500)          -- both at once
Speed:SetSuffix(" km/h")        -- also SetPrefix
print(Speed:GetRange())         -- 0  500
```

The handle slides to its new spot. If the value doesn't fit anymore, it moves to the nearest limit and the callback runs. Works on range sliders too, but not on sliders with [named steps](#named-steps).

#### Named steps

`Steps` shows a word at the top right instead of a number, with its own description under the bar if you want one.

```lua
local Timing = Section:AddSlider({
	Name = "Green timing",
	Default = "Perfect",
	Flag = "Timing",
	Steps = {
		{ Name = "Early", Description = "Lets go a little before the line." },
		{ Name = "Perfect", Description = "Releases dead on the line.", Color = "Theme" },
		{ Name = "Late", Description = "Holds on a little longer." },
	},
	Callback = function(number, name)
		print(number, name)     -- 2  Perfect
	end,
})

Timing:Set("Late")              -- or Timing:Set(3)
print(Timing:Get(), Timing.Step)     -- 3  Late
```

A step is a name (`"Early"`) or a table:

| Key | Type | What it does |
|---|---|---|
| `Name` | string | The word at the top right. |
| `Description` | string | A line under the bar while this step is chosen. It fades over when the step changes. |
| `Color` | [a text color](#text-colors) | The color of the word. `"Theme"` puts the theme's gradient on it. |
| `At` | number | From which number on this step counts. See below. |

- **You don't need `Min` and `Max`.** The first step is `1`, the second `2` and so on, and the slider stops on every one.
- **The value stays a number.** `:Get()`, the [flag](#flags) and configs hold the number, so renaming a step doesn't break anyone's config. The callback gets the number and the name, and `.Step` always has the name.
- `Default` and `:Set()` take the number or the name. Big and small letters don't matter.
- The card is as tall as its longest description needs, so nothing below it moves while someone drags.
- A slider with steps never shows the [typing box](#typing-a-number).

**Names for parts of a bigger slider.** Give the steps an `At` and the slider keeps every number, but shows the name of the part it's in:

```lua
Section:AddSlider({
	Name = "Power", Min = 0, Max = 100, Default = 60,
	Steps = {
		{ At = 0, Name = "Soft" },
		{ At = 50, Name = "Normal" },
		{ At = 80, Name = "Strong", Color = "Solar" },
	},
	Callback = function(number, name) end,     -- 60, "Normal"
})
```

#### Descriptions on sliders

`Description` puts a line under the bar of any slider or [range slider](#range-slider), attached to it in the same card. Long text wraps.

```lua
local Speed = Section:AddSlider({ Name = "Walk speed", Min = 16, Max = 100, Description = "How fast you run." })

Speed:SetDescription("Faster than a car.")     -- change it later
Speed:SetDescription(nil)                          -- take it away, the card shrinks back
```

With [named steps](#named-steps), a step without its own description shows this one.

#### Typing a number

With typing on, the number sits in a small box. Click it (or tap it on a phone), type a new number and press Enter. Dragging still works as normal.

```lua
local Window = Nyx:CreateWindow({ Title = "My Hub", Credit = "Both", SliderTyping = true })    -- every slider in this window

Section:AddSlider({ Name = "Silent FOV", Min = 0, Max = 600, Typing = true })  -- or just this one
```

- It's off unless you turn it on. A slider's own `Typing` wins over the window's `SliderTyping`.
- Clicking anywhere else saves the number too. Escape cancels.
- The number is rounded to a step and kept between `Min` and `Max`, so typing `9999` on a slider that ends at 600 gives 600.
- The suffix can be left out. `1,250` and `0,35` both work. Text with no number in it changes nothing, and the box flashes red.
- [Range sliders](#range-slider) get two boxes, one for each end.

### Range slider

```lua
local Range = Section:AddRangeSlider({
	Name = "ESP distance",
	Min = 0, Max = 1000, Default = { 50, 400 }, Increment = 10,
	Suffix = "m",
	Callback = function(low, high) end,
})

local low, high = Range:Get()
Range:Set(100, 600)          -- or Range:Set({ 100, 600 })
Range:Set(nil, 800)          -- change only the high end
```

Short form: `AddRangeSlider(name)`. It starts at the full range, `Min` to `Max`.

A slider with two handles, for a low and a high value on one bar. Dragging anywhere on the bar moves the handle nearest to where you pressed. The value on the right reads like `50m - 400m`.

| Option | Type | Default | What it does |
|---|---|---|---|
| `Min` | number | `0` | The lowest value. |
| `Max` | number | `100` | The highest value. |
| `Default` | `{ low, high }` | `{ Min, Max }` | The starting values. |
| `Increment` | number | `1` | The step size, the same as on a [slider](#slider). |
| `Suffix` | string | `""` | Text after each number. |
| `MinGap` | number | `0` | The smallest allowed gap between low and high. Use a multiple of `Increment`. |
| `Typing` | boolean | the window's `SliderTyping` | `true` lets people [type both numbers](#typing-a-number). |
| `Description` | string | - | A line of text [under the bar](#descriptions-on-sliders). Change it with `:SetDescription(text)`. |

- **The callback gets two numbers**, `low` and `high`, not a table.
- `:Get()` returns two numbers too: `local low, high = Range:Get()`.
- `:Set(low, high, silent)` or `:Set({ low, high }, silent)`. Leave one out (`nil`) to keep it. If low is bigger than high they're swapped. Both are rounded to a step and kept between `Min` and `Max`.
- `.Value` and the [flag](#flags) hold the table `{ low, high }`, which saves and loads with configs like any other value.
- The handles can meet (low equal to high) unless you set `MinGap`.

### Dropdown

```lua
local Mode = Section:AddDropdown({
	Name = "Mode",
	Options = { "Walk", "Run", "Fly" },
	Default = "Run",
	Callback = function(choice) end,
})

local Parts = Section:AddDropdown({
	Name = "Show",
	Options = { "Head", "Torso", "Legs" },
	Multi = true,
	Default = { "Head" },
	Callback = function(list) end,
})
```

Short form: `AddDropdown(name, options, default, callback)`.

| Option | Type | Default | What it does |
|---|---|---|---|
| `Options` | list of strings | `{}` | The choices, in order. |
| `Default` | string, or list with `Multi` | nothing chosen | What's chosen at the start. |
| `Multi` | boolean | `false` | `true` lets people choose several. |
| `KeepOpen` | boolean | `true` with `Multi`, else the window's `DropdownKeepOpen` | `true` leaves the list open after a pick, `false` closes it. See [Keeping a dropdown open](#keeping-a-dropdown-open). |
| `Searchable` | boolean or number | the window's `DropdownSearch` | `true` gives it a search box, `false` doesn't, a number does from that many choices on. See [Searching a dropdown](#searching-a-dropdown). |
| `ShowRows` | number | the window's `DropdownRows` (`5`) | How many choices the open list shows before it scrolls, `1` to `12`. |
| `SearchText` | string | `"Search"` | The grey text in the empty search box. |
| `OptionColors` | table or function | - | [Text colors](#text-colors) for single choices: `{ Rare = "Ocean", Legendary = "Solar" }`. The chosen one keeps its color on the closed dropdown. A function gets the choice and returns a color or `nil`. |

**One choice (the default).** The callback gets the chosen string. Clicking an option chooses it and closes the list, unless `KeepOpen` is on. `:Get()` returns the string, or `nil` if nothing is chosen.

**Several choices (`Multi = true`).** Clicking an option adds or removes it, and the list stays open. The callback and `:Get()` give a list of the chosen strings, in the order they appear in `Options` (an empty list if none). Values that aren't in `Options` are ignored.

The closed dropdown shows the choice, "None", two names ("Head, Torso"), or a count ("3 selected"). Open, it shows up to 5 options and scrolls for more.

| Extra method | What it does |
|---|---|
| `:Refresh(options, keep)` | Replaces the choices with a new list. The choice is cleared, unless `keep` is `true`. With `keep`, a choice that isn't in the new list is still cleared. Doesn't run the callback. |
| `:Toggle(open)` | Opens (`true`) or closes (`false`) the list. With no argument, flips it. |

#### Searching a dropdown

A dropdown with 8 or more choices has a search box at the top of its open list. You don't have to do anything for it.

```lua
Section:AddDropdown({ Name = "Item", Options = items })                                       -- a search box from 8 items on
Section:AddDropdown({ Name = "Mode", Options = { "Walk", "Run" }, Searchable = true })        -- always
Section:AddDropdown({ Name = "Rarity", Options = rarities, Searchable = false })              -- never
Section:AddDropdown({ Name = "Pet", Options = pets, Searchable = 20, SearchText = "Find a pet" })

Nyx:CreateWindow({ Title = "My Hub", Credit = "Both", DropdownSearch = 15 })                  -- for every dropdown in the window
```

- Capital letters don't matter, and a part of the name is enough. With several words, all of them have to be in the name, in any order: `sword gold` finds "Golden Sword".
- The list shrinks to what fits, with the found letters in the theme's colour. If nothing fits it says "Nothing matches".
- Searching only hides choices. It never changes what's chosen and never runs the callback.
- On a PC, Enter picks the first match. On a phone it only closes the keyboard.
- The cross empties the box. So does closing the list.
- `:Refresh()` keeps the search going, so a [player dropdown](#player-dropdown) can change while someone types.
- A dropdown's own `Searchable` wins over the window's `DropdownSearch`.
- `Search` is something else: `Search = false` keeps an element out of the [menu's search bar](#search).

#### Keeping a dropdown open

Normally the list closes once something is picked. With `KeepOpen = true` it stays open, so people can click through the choices one after another. Clicking the dropdown's name closes it.

```lua
Section:AddDropdown({ Name = "Effect", Options = effects, KeepOpen = true })

Nyx:CreateWindow({ Title = "My Hub", Credit = "Both", DropdownKeepOpen = true })              -- for every dropdown in the window
```

- The **Theme** list in the [settings section](#settings-section) stays open by default. `Tab:AddSettings({ KeepOpen = false })` turns that off.
- Dropdowns with `Multi = true` always stay open, unless you set `KeepOpen = false`.
- A dropdown's own `KeepOpen` wins over the window's `DropdownKeepOpen`.

### Player dropdown

```lua
local Target = Section:AddPlayerDropdown({
	Name = "Target",
	Callback = function(player)
		if player then print("Target is", player.Name) else print("No target") end
	end,
})

local player = Target:GetPlayer()   -- the Player, or nil
```

Short form: `AddPlayerDropdown(name, callback)`.

A [dropdown](#dropdown) that lists the usernames of everyone in the server, sorted A to Z, and keeps itself up to date as people join and leave. It takes every dropdown option except `Options`, plus:

| Option | Type | Default | What it does |
|---|---|---|---|
| `Name` | string | `"Player"` | The text on the row. |
| `IncludeSelf` | boolean | `false` | `true` lists you too. |
| `Multi` | boolean | `false` | `true` lets people choose several players. |
| `Default` | string, or list with `Multi` | nothing chosen | A username, if you know who'll be there. |

- **The callback gets `Player` objects, not names:** the chosen `Player` (or `nil`), or with `Multi` a list of `Player`s.
- **When a chosen player leaves**, they're taken out of the choice and the callback runs again: with `nil`, or with the shorter list. So a feature that targets them stops by itself.
- `:Get()` and `.Value` hold the username (or list of usernames), like a normal dropdown, and that's what a `Flag` saves.

| Extra method | Returns | What it does |
|---|---|---|
| `:GetPlayer()` | Player, nil or list | The chosen `Player` (a list with `Multi`). Same as what the callback got. |
| `:Update()` | - | Re-reads the player list now. You rarely need it: joins and leaves are picked up by themselves. |

It also has every dropdown method: `:Set(username)`, `:Toggle(open)` and so on.

### Textbox

```lua
Section:AddTextbox({ Name = "Target", Placeholder = "Player name", Callback = function(text) end })
Section:AddTextbox({ Name = "Amount", Numeric = true, Default = "10", Callback = function(text)
	local n = tonumber(text)
end })
```

Short form: `AddTextbox(name, default, callback)`.

| Option | Type | Default | What it does |
|---|---|---|---|
| `Default` | string | `""` | The starting text. |
| `Placeholder` | string | `"Type here..."` | Grey text shown while the box is empty. |
| `Numeric` | boolean | `false` | Only lets people type digits, `.` and `-`. |
| `Lines` | number | - | How many lines the box shows. From `2` on, Enter starts a new line. See [Several lines](#several-lines). |
| `MaxLines` | number | `8` | How many lines it grows to before it scrolls. |
| `MaxLength` | number | - | The most characters. A small counter shows while typing. |
| `Counter` | boolean | while typing | `true` always shows the counter, `false` never. |
| `ClearOnFocus` | boolean | `false` | `true` empties the box when someone clicks it. |
| `Live` | boolean | `false` | `true` runs the callback on every change, not only at the end. |
| `OnType` | function | - | Runs with the text on every change, without changing the value. |
| `Required`, `MinLength`, `Min`, `Max`, `Pattern`, `Validate`, `Error`, `OnWrong` | | - | What people may type. See [Checking what people type](#checking-what-people-type). |

The callback gets the text as a **string**, even with `Numeric`. Use `tonumber(text)` to get a number (it returns `nil` for text like `"-"`). It runs when the box loses focus with different text, or when Enter is pressed, not on every key (unless `Live` is on).

| Method | What it does |
|---|---|
| `:SetPlaceholder(text)` | Changes the grey text. |
| `:SetError(text)` | Shows an error under the box yourself. `nil` removes it. |
| `:Focus()` | Puts the cursor in the box. |

`.Valid` is `false` while there's an error.

#### Several lines

```lua
Section:AddTextbox({ Name = "Message", Lines = 3, MaxLength = 200, Flag = "Message", Callback = function(text) end })
```

The box sits under its name and is as wide as the row. It starts with `Lines` lines, grows while people type, and scrolls from `MaxLines` on. Clicking somewhere else finishes it.

#### Checking what people type

```lua
Section:AddTextbox({ Name = "Speed", Numeric = true, Min = 1, Max = 500, Default = "16", Callback = function(text) end })
Section:AddTextbox({ Name = "Username", Required = true, MinLength = 3, Pattern = "^[%w_]+$", Error = "Only letters, numbers and _" })
Section:AddTextbox({
	Name = "Webhook",
	Validate = function(text)
		if text ~= "" and not text:find("^https://") then return "It has to start with https://" end
	end,
	Callback = function(text) end,
})
```

| Option | Type | What it does |
|---|---|---|
| `Required` | boolean | `true`: it can't be empty. |
| `MinLength` | number | The fewest characters. |
| `Min`, `Max` | number | The limits of a `Numeric` box. |
| `Pattern` | string | A [Lua pattern](https://create.roblox.com/docs/luau/strings) the text has to match. |
| `Validate` | function | Your own check. Return the error as text, or `false`. Anything else means it's fine. |
| `Error` | string | The text for `Pattern`, and for `Validate` when it only returns `false`. |
| `OnWrong` | string | `"Restore"` puts the last good text back. Without it, the wrong text stays, so people can fix it. |

Something wrong gets a red edge and a line under the box, and the callback doesn't run. The value and the config keep the last good text. The error goes away while they fix it. `:Set()` from your own code isn't checked.

### Keybind

```lua
Section:AddKeybind({ Name = "Panic", Default = Enum.KeyCode.P, Callback = function() end })
Section:AddKeybind({ Name = "Sprint", Default = "LeftShift", Mode = "Hold", Callback = function(held) end })
Section:AddKeybind({ Name = "Aimbot", Default = "E", Mode = "Toggle", Callback = function(on) end })
```

Short form: `AddKeybind(name, default, callback)`.

| Option | Type | Default | What it does |
|---|---|---|---|
| `Default` | `Enum.KeyCode`, `Enum.UserInputType` or string | none | The starting key. A string must be a key name, like `"F"`, `"LeftShift"` or `"Insert"`, a [combo](#key-combos) like `"Ctrl+F"`, or a [mouse button](#mouse-buttons) like `"RightClick"`. A name that isn't a key means no key. |
| `Mode` | string | `"Press"` | How the key behaves. See below. |
| `Changed` | function | - | Runs with the new key (or `nil`) when the key is changed, by the user or by `:Set()`. |
| `Shared` | boolean | `true` | `false` ignores the key while the game uses it for something itself. |
| `Mouse` | boolean or `"All"` | `true` | Which mouse buttons people can pick: `true` for the right and middle one, `"All"` for the left one too, `false` for none. |
| `Combos` | boolean | the window's `KeyCombos` | `false`: only single keys can be picked. See [Key combos](#key-combos). |
| `Clash` | string or `false` | the window's `KeyClash` | What happens when the key is [already used](#when-a-key-is-already-used). |
| `Modes` | list or `false` | the window's `KeyModes` | Between which modes people can choose. See [Hold or toggle](#hold-or-toggle). |
| `ShowMode` | boolean | on hover | `true` always shows the mode next to the key, `false` never. |
| `ModeChanged` | function | - | Runs with the new mode when it changes. |

| `Mode` | The callback gets | When |
|---|---|---|
| `"Press"` | the key (`Enum.KeyCode`, or `Enum.UserInputType` for a mouse button) | each time the key is pressed |
| `"Hold"` | `true`, then `false` | `true` when the key goes down, `false` when it comes up |
| `"Toggle"` | `true` or `false` | each press flips it: on, off, on... |

**Changing the key.** People click the key chip, then press a key or a mouse button. Escape or Backspace clears it to "None". A left click somewhere else stops waiting and keeps the old key. Changing the key, by hand or with `:Set(key)`, does *not* run the callback. It runs `Changed` instead.

**Fields:** `.Value` is the key (`Enum.KeyCode`, `Enum.UserInputType` for a mouse button, or `nil`). `.Combo` is the whole thing as text, like `"Ctrl+F"`. `.Mode` is the mode. `.Active` is `true` while a Hold key is held or a Toggle key is on.

Keys work while other keys are held, like W or Shift, and also when the game uses the same key for something. If you'd rather leave such a key to the game, set `Shared = false` on the keybind, or `SharedKeys = false` in `CreateWindow` for all of them.

Keys do nothing while someone is typing in a text box or the chat, or has Roblox's own menu open. Enter, Escape, Tab and / only count when Roblox didn't use them itself. A locked keybind ignores its key. Every keybind with a key shows in the [keybind list](#keybind-list).

#### Key combos

```lua
Section:AddKeybind({ Name = "Save", Default = "Ctrl+S", Callback = function() end })
Section:AddKeybind({ Name = "Panic", Default = "Ctrl+Shift+P", Callback = function() end })
```

`Ctrl`, `Shift` and `Alt` can be held with any key or mouse button, left or right doesn't matter. People pick a combo by holding them and pressing the key. Letting go of Shift alone picks Shift alone.

- When both `F` and `Ctrl+F` are used, Ctrl+F only runs the second one. `F` on its own still works while other keys are held.
- The callback gets the key (`Enum.KeyCode.S`). `Changed` gets the key and the combo as text.
- `ToggleKey`, the watermark's `Key` and [action bar](#action-bar) keys take combos too.
- Configs save them. Nyx versions before 2.57 only load the key itself, without Ctrl, Shift or Alt.
- Roblox and Windows use some themselves, like Alt+F4 or Ctrl+Shift+Escape. Pick others.

#### Hold or toggle

A keybind with `Mode = "Hold"` or `"Toggle"` lets people choose which of the two they like better: by clicking the small word next to the key, or in [the row's menu](#the-menu-of-a-row). It's saved with the config.

```lua
local Aim = Section:AddKeybind({ Name = "Aim", Default = "RightClick", Mode = "Hold", Flag = "Aim", Callback = function(on) end })
Aim:SetMode("Toggle")
print(Aim:GetMode())            -- Toggle

Section:AddKeybind({ Name = "Dash", Default = "Q", Mode = "Hold", Modes = false })     -- stays a hold key
```

`Modes` is a list of the ones to choose from, `KeyModes` in `CreateWindow` does it for all. A `"Press"` key has no choice unless the list has `"Press"` in it, because its callback gets the key, not `true` or `false`. Changing the mode while it's on calls the callback with `false` first.

#### When a key is already used

| `Clash` | When someone picks a key another keybind, the menu or the action bar has |
|---|---|
| `"Warn"` | It works, and a notification says what else is on that key. |
| `"Block"` | The old key stays, and a notification says who has it. |
| `"Take"` | The other keybind loses it. The menu's and the action bar's keys can't be taken, so for them it's like `"Block"`. |
| `false` | Nothing. |

This only counts for keys people pick. Your own `Default` and `:Set()` are never stopped.

`:OnPressed(fn)` runs your function too whenever the callback runs. `:OnChanged(fn)` is for when the key itself changes. Both return something with `:Disconnect()`.

#### Mouse buttons

| Button | Names you can use | On the chip | In the keybind list |
|---|---|---|---|
| Right | `"RightClick"`, `"MouseButton2"`, `Enum.UserInputType.MouseButton2` | Right click | RMB |
| Middle (pressing the wheel) | `"MiddleClick"`, `"MouseButton3"`, `Enum.UserInputType.MouseButton3` | Middle click | MMB |
| Left | `"LeftClick"`, `"MouseButton1"`, `Enum.UserInputType.MouseButton1` | Left click | LMB |

```lua
Section:AddKeybind({ Name = "Hold to aim", Default = "RightClick", Mode = "Hold", Callback = function(held) end })
Section:AddKeybind({ Name = "Rapid fire", Default = "LeftClick", Mode = "Hold", Mouse = "All", Callback = function(held) end })
```

- They work in every mode, save with [configs](#configs), and also work for `ToggleKey`, the watermark's `Key` and [action bar](#action-bar) keys.
- Clicks on the open menu or on one of the game's own buttons don't count. When the game aims or shoots with the same button, yours works next to it.
- Nyx only listens. The game still gets the click, so the right button keeps turning the camera.
- Extra buttons on the side of a mouse can't be used: Roblox doesn't tell scripts about them. The mouse's own software can often turn them into a keyboard key, and that works.

### Color picker

```lua
Section:AddColorPicker({ Name = "ESP colour", Default = Color3.fromRGB(255, 80, 80), Callback = function(c) end })
```

Short form: `AddColorPicker(name, default, callback)`.

| Option | Type | Default | What it does |
|---|---|---|---|
| `Default` | `Color3` | the theme's accent | The starting colour. |

Clicking the row opens a square for shade and a bar for hue. The hex code shows on the row. The callback gets a `Color3`, and runs on every frame while someone drags, so keep it light.

### Icon picker

```lua
Section:AddIconPicker({ Name = "Icon", Icons = { "crown", "star", "flame" }, Default = "star", Callback = function(icon) end })
```

Short form: `AddIconPicker(name, icons, default, callback)`.

| Option | Type | Default | What it does |
|---|---|---|---|
| `Icons` | table | 12 starter icons | The icons to choose from. Takes the same things as [user icons](#user-icon-options): names, image IDs and tables with a name and color. |
| `Default` | string or number | none | The icon chosen at the start. |
| `Custom` | boolean | `false` | `true` adds a box where people can paste a Roblox image ID or link. |
| `None` | boolean | `true` | `false` removes the "no icon" choice. |
| `Columns` | number | `6` | Icons per row, from 2 to 12. |
| `Placeholder` | string | `"Or paste an image ID"` | The grey text in that box. |
| `For` | user icons | - | Connects it to [`Nyx:AddUserIcons`](#user-icons). It takes over its `Icons` and `Custom`, and picking one changes the icon over your head. |

Clicking the row opens a grid of icons. The value is the icon's name, a number for a pasted image, or `false` for none. Give it a `Flag` to save it with [configs](#configs).

`:Refresh(icons)` swaps the list. If the chosen icon isn't in the new list, it changes to none. `:Toggle(open)` opens or closes the grid.

### Label

```lua
local Status = Section:AddLabel("Waiting...")
Status:Set("Ready")
```

`AddLabel(text)` or `AddLabel({ Text = "..." })`. Plain grey text that wraps onto more lines when it's long. `:Set(text)` changes it, and `:Destroy()` removes it. `TextColor` gives it a [color or gradient](#text-colors): `AddLabel({ Text = "New!", TextColor = "Theme" })`.

### Paragraph

```lua
local Info = Section:AddParagraph({ Title = "About", Content = "Made by me." })
Section:AddParagraph("About", "Made by me.")     -- short form
Info:Set("New title", "New text")
Info:Set(nil, "Only the text changes")
```

A small card with a bold title and wrapping text. `:Set(title, content)` changes either one (pass `nil` to keep one). `:Destroy()` removes it. `TitleColor` and `TextColor` set the [colors](#text-colors) of the title and the text.

### Progress bar

```lua
local Farm = Section:AddProgress({ Name = "Auto farm", Max = 40, Format = "Count" })

Farm:Set(12)               -- 12 / 40
Farm:Increment()           -- 13 / 40
Farm:SetText("Selling...") -- changes the name on the row
```

Short form: `AddProgress(name)`, which counts from 0 to 100 and shows a percentage.

A bar that you fill from your code: auto-farm progress, loading steps, a cooldown. People can't drag it. While it's partly full, a soft shine runs across the filled part (unless the Shine [effect](#effects) is off or motion is reduced). When it fills up, the row's edge flashes once.

| Option | Type | Default | What it does |
|---|---|---|---|
| `Name` | string | `"Progress"` | The text on the row. |
| `Value` | number | `0` | The starting value. |
| `Max` | number | `100` | The value that counts as full. Must be above 0. |
| `Format` | string or function | `"Percent"` | What the number on the right shows. `"Percent"`: `45%`. `"Count"`: `18 / 40`. `"None"`: nothing. A function gets `(value, max)` and returns the text. |
| `OnComplete` | function | - | Runs each time the bar becomes full. It runs again only after the value has dropped below `Max` and come back. |

| Method | Returns | What it does |
|---|---|---|
| `:Set(value, max)` | - | Sets the value, kept between 0 and `Max`. Give `max` to change `Max` at the same time. The bar glides to the new value. |
| `:Get()` | number | The current value. |
| `:Increment(n)` | - | Adds `n` (default `1`). |
| `:SetMax(max)` | - | Changes `Max`, keeping the value. |
| `:SetText(text)` | - | Changes the name on the row. |
| `:Destroy()` | - | Removes it. |

Fields: `.Value`, `.Max`, `.Type` (`"Progress"`). A progress bar has no flag and isn't saved in configs.

### Key time

```lua
Section:AddKeyTime()
```

Shows how long someone's key still works: the plan or tier it gives, the date it ends, the time left, and a bar when the service says when the key started. During a [free trial](#free-trial) it counts down the trial. Without a key it says so. Pressing it opens the key card.

You don't need [`ShowTime`](#showing-how-long-a-key-lasts) for it. That section also lists which key services say when a key ends.

| Option | Type | Default | What it does |
|---|---|---|---|
| `Name` | string | the plan or tier, like `Premium key` | The text on the row while a key is active. Short form: `AddKeyTime(name)`. |
| `Color` | color | `"Success"` | The color while there's plenty of time. |
| `Icon` | string or image ID | depends on the state | The picture on the left. |
| `Bar` | boolean | `true` | `false` never shows the bar. |
| `Lifetime` | string | `"Lifetime"` | The word for a key that never ends. |
| `Unknown` | string | `"Active"` | The word for a key without a known end. |
| `Callback` | function | opens the key card | `function(state)`, called when it's pressed. |

| Method | Returns | What it does |
|---|---|---|
| `:Get()` | number or nil | The same as `Window:GetKeyTime()`. |
| `:Destroy()` | - | Removes it. |

Fields: `.Type` (`"KeyTime"`), `.State`: `"None"`, `"Trial"`, `"Left"`, `"Over"`, `"Lifetime"` or `"Active"`.

### Graph

```lua
Section:AddGraph({ Source = "FPS" })                             -- fills itself, one point a second
Section:AddGraph({ Source = "Ping", Type = "Bars" })

local Speed = Section:AddGraph({ Name = "Speed", Unit = "studs/s", Type = "Line" })
Speed:Add(24)                                                    -- your own numbers
```

A graph that moves to the left as new numbers come in. Hold the mouse over it to read an older point. It only draws while someone can see it, so a graph on another tab costs almost nothing.

| Option | Type | Default | What it does |
|---|---|---|---|
| `Name` | string | the source's name, or `"Graph"` | The text at the top left. |
| `Description` | string | - | A smaller line under the name. |
| `Type` | string | `"Area"` | `"Area"`: a line with a soft fill under it. `"Line"`: only the line. `"Bars"`: one bar for each point. |
| `Source` | string or function | - | Where the numbers come from. A word from [Sources](#sources), or a function that returns a number. Leave it out and use `:Add`. |
| `Every` | number | `1` | Seconds between two readings of the `Source`. At least `0.1`. |
| `Values` | list | - | Numbers to start with. |
| `Points` | number | `30`, `24` for bars | How many points fit, from 4 to 60. |
| `Min`, `Max` | number | by itself | The bottom and top of the graph. Without them the top follows the numbers and the bottom is 0. |
| `Unit` | string | the source's | Shown after the number, like `"ms"`. |
| `Format` | function | - | Gets the number and returns the text to show. |
| `Goal` | number | - | Draws a thin line at this height. |
| `Color` | [a text color](#text-colors) | the theme's gradient | One color, a theme's name, or a list that runs from left to right. |
| `Height` | number | `92` | The height of the graph itself, from 44 to 300. |
| `Thickness` | number | `2.5` | How thick the line is, from 1 to 8. |
| `Grid`, `Scale`, `Tip` | boolean | `true` | `false` hides the grid lines, the small number at the top, or the glowing dot at the end. |
| `TextColor`, `ValueColor`, `DescriptionColor` | [a text color](#text-colors) | the theme's | The colors of the texts. |

| Method | Returns | What it does |
|---|---|---|
| `:Add(value)` | the graph | Adds one number on the right. |
| `:Set(list)` | the graph | Replaces all numbers. |
| `:Get()` | number or nil | The newest number. |
| `:GetAll()` | list | Every number that's showing, oldest first. |
| `:Clear()` | the graph | Empties it. |
| `:SetRange(min, max)` | the graph | Changes `Min` and `Max`. `nil` lets it find that end by itself again. |
| `:SetSource(source)` | the graph | Changes the `Source`. |
| `:SetText(text)` | - | Changes the name. |
| `:Destroy()` | - | Removes it. |

With `ReduceMotion` or [Low performance](#high-and-low-performance) the graph jumps to each new point instead of sliding.

#### Sources

These words work as `Source` in graphs, rings and stat tiles:

| Word | What it shows |
|---|---|
| `"FPS"` | Frames a second. |
| `"Ping"` | The connection's delay in milliseconds. |
| `"Memory"` | How much memory Roblox uses, in MB. |
| `"Players"` | How many people are in the server. |
| `"Session"` | How long your script has been running. |
| `"Clock"`, `"Executor"`, `"Game"` | The time, the executor's name and the game's name. These are words, so they only work in [stat tiles](#stat-tiles). |

If Roblox or the executor doesn't give a number, `-` shows instead.

### Ring

```lua
Section:AddRing({ Source = "FPS", Max = 60 })

local Green = Section:AddRing({ Name = "Accuracy", Value = 72, Format = "Percent" })
Green:Set(80)
```

A round gauge with the number in the middle.

| Option | Type | Default | What it does |
|---|---|---|---|
| `Name`, `Description` | string | the source's name | The texts next to the ring. |
| `Value` | number | `0` | The starting value. |
| `Max` | number | `100` | The value that fills the ring. Must be above 0. |
| `Source`, `Every` | - | -, `0.5` | Fills itself, like in a [graph](#graph). |
| `Format` | string or function | the number | `"Percent"`, `"None"`, or a function that gets `(value, max)` and returns the text. |
| `Zones` | list | - | Other colors from certain values on, like `{ { 0, "Danger" }, { 30, "Warning" }, { 50, "Success" } }`. |
| `Color` | [a text color](#text-colors) | the theme's gradient | The ring's color. With several colors it changes as the ring fills. |
| `Size` | number | `58` | How big the ring is, from 36 to 160. |
| `Thickness` | number | a tenth of the size | How thick the ring is. |
| `Side` | string | `"Right"` | `"Left"` puts the ring before the text. |
| `TextColor`, `ValueColor`, `DescriptionColor` | [a text color](#text-colors) | the theme's | The colors of the texts. |

Methods: `:Set(value, max)`, `:Get()`, `:SetText(text)`, `:SetDescription(text)` (if it had a `Description`) and `:Destroy()`. Fields: `.Value`, `.Max`.

### Stat tiles

```lua
local Stats = Section:AddStats({
	{ Name = "Greens", Value = 0, Icon = "target" },
	{ Name = "Rank", Value = "Gold", Icon = "gem" },
	{ Source = "Players" },
	"Session",
})
Stats:Set("Greens", 12)
```

Small tiles with a big number or word. Each one is a table, or just a word from [Sources](#sources).

| For each tile | Type | Default | What it does |
|---|---|---|---|
| `Name` | string | the source's name | The text at the top. |
| `Value` | number or string | - | What it shows. Numbers count up to the new value. |
| `Source` | string or function | - | Fills itself. |
| `Icon` | string | the source's | An [icon name](#icons). |
| `Unit` | string | the source's | A small word after the number. |
| `Format` | function | - | Gets the value and returns the text to show. |
| `Trend` | boolean | on for FPS, ping and memory | Tiny bars with the last few values. They need a tile that's wide enough, and don't show in Low performance. |
| `Color` | [a text color](#text-colors) | the theme's gradient | The color of the icon and the tiny bars. |
| `TextColor`, `ValueColor` | [a text color](#text-colors) | the theme's | The colors of the texts. |

These go next to the tiles in the same table:

| Option | Type | Default | What it does |
|---|---|---|---|
| `Columns` | number | `2` | How many are side by side, from 1 to 4. Fewer when there isn't enough room. |
| `Height` | number | `62` | The height of a tile, from 48 to 120. |
| `Every` | number | `1` | Seconds between two readings of the sources. |
| `Trend`, `TextColor`, `ValueColor` | - | - | The same for every tile. |

Methods: `:Set(name, value)`, `:Get(name)` and `:Destroy()`. `name` is the tile's name or its number in the list.

### Chart

```lua
local Shots = Section:AddChart({
	Name = "Shots",
	Data = { { "Perfect", 64 }, { "Great", 22 }, { "Late", 9 } },
})
Shots:Set({ { "Perfect", 70 }, { "Great", 25 }, { "Late", 9 } })
```

Shows how something is divided up: a donut with a list next to it, or one bar for each entry.

| Option | Type | Default | What it does |
|---|---|---|---|
| `Name`, `Description` | string | `"Chart"` | The texts at the top. In a narrow section, a donut's list goes under it. |
| `Type` | string | `"Donut"` | `"Donut"` or `"Bars"`. |
| `Data` | list | - | `{ { "Name", value }, ... }`, `{ { Name = "...", Value = 5, Color = ... }, ... }` or `{ Name = value }`. After 8 entries the rest becomes **Other**. |
| `Percent` | boolean | `true` for a donut | Shows each entry's share instead of its number. |
| `Unit` | string | - | A word after each number. |
| `Format` | function | - | Gets `(value, share, name)` and returns the text for an entry. `share` goes from 0 to 1. |
| `Center` | string | everything added up | The text in the middle of a donut. |
| `Max` | number | the biggest entry | For bars: the value that fills a bar. |
| `Color` | [a text color](#text-colors) | the theme's gradient | The entries get their colors from this. |
| `Size`, `Thickness` | number | `92`, a seventh of the size | How big and how thick a donut is. |
| `TextColor`, `ValueColor`, `DescriptionColor` | [a text color](#text-colors) | the theme's | The colors of the texts. |

Methods: `:Set(data)`, `:Get()`, `:SetText(text)` and `:Destroy()`. Field: `.Total`, everything added up.

### Image

```lua
Section:AddImage({ Image = 1234567890, Name = "Season 4", Description = "New courts are out" })
Section:AddImage("Banner")                                       -- the game's own picture
```

| Option | Type | Default | What it does |
|---|---|---|---|
| `Image` | number or string | - | An image ID, an `"rbxassetid://..."` or `"rbxthumb://..."` address, a [Discord emoji](#discord-emojis), `"Avatar"` (the player's face), `"Game"` (the game's icon) or `"Banner"` (the game's picture). |
| `Name`, `Description` | string | - | Text at the bottom of the picture, on a dark fade. |
| `Height` | number | `130` | From 24 to 500. |
| `Fit` | string | `"Crop"` | `"Crop"` fills the whole space, `"Fit"` shows the whole picture. |
| `Corner` | number | `9` | How round the corners are. |
| `Color` | color | - | Tints the picture. |
| `Transparency` | number | `0` | From 0 to 1. |
| `Background` | boolean | `true` | `false` removes the card behind it, for pictures with see-through parts. |
| `Callback` | function | - | Runs when someone presses the picture. |
| `TextColor`, `DescriptionColor` | [a text color](#text-colors) | the theme's | The colors of the texts. |

Methods: `:Set(image)`, `:SetText(text)`, `:SetDescription(text)` and `:Destroy()`. The two text ones need a picture that started with that text.

### Fold

Several rows behind one, so a long section stays short. People click it to open it.

```lua
local More = Section:AddFold({ Name = "More options", Icon = "wrench" })
More:AddToggle({ Name = "Wall check", Flag = "WallCheck" })
More:AddSlider({ Name = "Distance", Min = 0, Max = 500, Default = 200 })
```

Short form: `AddFold(name)`.

| Option | Type | Default | What it does |
|---|---|---|---|
| `Icon` | string | - | The picture in front of the name. |
| `Text` | string | - | A short text on the right, like what's chosen inside. |
| `Open` | boolean | `false` | `true` starts it open. |
| `OnToggle` | function | - | `function(open)`, runs when it opens or closes. |

It has every `Add...` method a section has. The rows inside work as usual: flags, configs and `ShowIf`, open or closed. The [search](#search) finds them too and opens the fold. Locking the fold locks everything inside.

Methods: `:Toggle(open)` (without a value it flips), `:SetText(text)`, `:Lock(reason)`, `:Unlock()`. `.Open` says if it's open.

### Divider

```lua
Section:AddDivider()
```

A thin line between elements. Its object has `:Destroy()`. To give it a `ShowIf`, pass a table: `Section:AddDivider({ ShowIf = "Aim" })`.

---

## Show and hide elements

Keep a menu tidy by showing settings only when they apply. Give an element `ShowIf`, and it folds away when the rule is false and slides back in when it becomes true:

```lua
Aim:AddToggle({ Name = "Aim assist", Flag = "Aim" })
Aim:AddSlider({ Name = "Smoothness", ShowIf = "Aim" })          -- only while Aim assist is on
Aim:AddSlider({ Name = "Rage amount", ShowIf = { "Mode", "Rage" } })
```

**The rule can be:**

| `ShowIf` | Shows the element while |
|---|---|
| `"Aim"` | the flag `Aim` is on (see below). |
| `"!Aim"` | the flag `Aim` is off. |
| `{ "Mode", "Rage" }` | the flag `Mode` is `"Rage"`. |
| `{ "Mode", "Rage", "Custom" }` | the flag `Mode` is any of these. For a multi dropdown: any of these is chosen. |
| `AimToggle` | that element is on. Use this for elements without a `Flag`. |
| `{ AimToggle, "Rage" }` | that element's value is `"Rage"`. |
| `function(flags) return flags.Aim and flags.Fov > 90 end` | the function returns true. It gets `Nyx.Flags`. If it errors, the error is printed and the element stays shown. |

**"On" means** the value isn't `nil`, `false`, `""`, `0` or an empty list. So a toggle counts when it's on, a slider when it isn't at 0, a dropdown when something is chosen, and a keybind when it has a key.

**When it updates:** right away, every time any element's value changes: clicks, `:Set()`, config loads, the settings section. Changing `Nyx.Flags` yourself doesn't update it; use the element's `:Set()`.

- It's checked when the element is made, so an element whose rule starts false starts hidden, with no animation. The element it depends on can be made before or after it.
- **Hidden isn't the same as locked.** A hidden element keeps its value, its flag still saves, its keybind still works, and its callback still runs if its value is changed from code. It's left out of [search](#search) results while hidden.

**Showing and hiding from code:**

```lua
Smoothness:SetVisible(false)     -- hide
Smoothness:SetVisible(true)      -- show again (if its ShowIf allows it)
Smoothness:SetShowIf("!Aim")     -- swap the rule
Smoothness:SetShowIf(nil)        -- drop the rule
print(Smoothness.Visible)
```

An element shows only when **both** `SetVisible` hasn't hidden it **and** its `ShowIf` (if it has one) is true.

**Whole sections** work the same way: `Tab:AddSection({ Name = "Rage", ShowIf = { "Mode", "Rage" } })`, and `Section:SetVisible(on)`, `Section:SetShowIf(rule)`, `Section.Visible`.

Every kind of element has this, including Label (`AddLabel({ Text = "...", ShowIf = "Aim" })`), Paragraph, Progress bar and Divider.

---

## Flags

Give an element a `Flag` and Nyx keeps its value up to date in `Nyx.Flags`, and the element itself in `Nyx.Options`:

```lua
Section:AddToggle({ Name = "Fly", Flag = "Fly" })

print(Nyx.Flags.Fly)          -- the current value, always up to date
Nyx.Options.Fly:Set(true)     -- change it from anywhere
```

- Flags are what [configs](#configs) save. An element without a `Flag` isn't saved.
- Every flag name must be unique across your whole script, even across tabs and windows. If two elements share a flag, the second one replaces the first.
- Buttons, labels, paragraphs and dividers have no value, so they can't have a flag.

### After closing

When a window is closed for good (the X button, `Window:Destroy()` or `Nyx:Unload()`):

- `OnClose` runs first, while every flag still has its value.
- Every toggle that's on is switched off: its callback gets `false`, the newest toggle first. Switches on the [action bar](#action-bar) too.
- Its keybinds stop. One that's held or switched on gets a last `false`, so nothing stays on by accident.
- Its elements leave `Nyx.Options`, so loading a config doesn't run their callbacks anymore.
- Its flags that were `true` turn `false` in `Nyx.Flags`, so a loop like `while Nyx.Flags.Farm do` ends. Numbers, texts and colours keep their last value.
- `Nyx:SaveConfig()` still saves the values from just before closing, so a script that saves on its own doesn't lose anything.

**Running the script again** does all of this to the old copy first. The new copy waits until the old callbacks are done, for up to 3 seconds, so an old "off" can't come in after a new "on". Then the starred [config](#configs) switches everything back on.

So a feature survives a re-run if its callback cleans up after itself. Remember how things were when it goes on, and put them back when it goes off:

```lua
local Lighting = game:GetService("Lighting")
local before

Section:AddToggle({
	Name = "Full bright", Flag = "FullBright",
	Callback = function(on)
		if on and not before then
			before = { Brightness = Lighting.Brightness, ClockTime = Lighting.ClockTime }
			Lighting.Brightness, Lighting.ClockTime = 2, 14
		elseif not on and before then
			Lighting.Brightness, Lighting.ClockTime = before.Brightness, before.ClockTime
			before = nil
		end
	end,
})
```

- To keep a toggle's feature running after closing, set `OffOnClose = false` on it, or on the window for all of them.
- If your callback saves the state somewhere itself, that last `false` would be saved too. `Window.Destroyed` is already `true` then, so check it first. Nyx's own configs don't have this problem.
- Sliders, dropdowns and the rest have no "off", so they aren't touched. Put things like walk speed back in `OnClose`:

```lua
Nyx:CreateWindow({
	Title = "My Hub",
	Credit = "Both",
	OnClose = function()
		game.Players.LocalPlayer.Character.Humanoid.WalkSpeed = 16
	end,
})
```

---

## Configs

A config is a saved copy of every flag. It needs an executor with file functions.

```lua
Nyx:SaveConfig("Legit")       -- save every flag
Nyx:LoadConfig("Legit")       -- set every flagged element back, running callbacks
```

| Function | Returns | What it does |
|---|---|---|
| `Nyx:SaveConfig(name)` | `true`, or `false, reason` | Saves every flag to `<name>.json` in [this script's folder](#where-things-are-saved). Saving to a name that exists overwrites it. |
| `Nyx:LoadConfig(name)` | `true`, or `false, reason` | Sets every flagged element to the saved value, running its callback. A toggle whose callback already got that value isn't run twice. Flags not in the file are left as they are. A locked element gets its value when it's unlocked. |
| `Nyx:GetConfig()` | string | Every flag as a JSON string, without saving it. |
| `Nyx:ListConfigs()` | list of strings | Every saved config name, sorted A to Z. An empty list if there are none or the executor has no `listfiles`. |
| `Nyx:DeleteConfig(name)` | `true`, or `false, reason` | Deletes a config. If it was the autoload config, autoload is turned off. |
| `Nyx:SetAutoload(name)` | `true`, or `false, reason` | Marks a config to load when the script starts (with the [config manager](#config-manager)). `nil` turns autoload off. |
| `Nyx:GetAutoload()` | string or nil | The autoload config's name, or `nil`. |
| `Nyx:ShareConfig(name)`, `Nyx:LoadShared(code)` | - | [Sharing configs](#sharing-configs). |

The `reason` strings, so you can tell people what went wrong:

| Reason | Meaning |
|---|---|
| `"writefile unavailable"` | The executor can't write files. |
| `"readfile unavailable"` | The executor can't read files. |
| `"delfile unavailable"` | The executor can't delete files. |
| `"no name given"` | The name was empty after cleaning. |
| `"no such config"` | No config has that name. |
| `"corrupt config"` | The file isn't valid JSON. |
| anything else | The executor's own error message. |

**Names.** Before use, a name is cleaned: only letters, numbers, spaces, `-`, `_` and `.` are kept, spaces at the ends are removed, and it's cut to 40 characters. So `"My/Config!"` is saved as `"MyConfig"`.

**What's saved.** Toggles, sliders, dropdowns, textboxes, keybinds and colours. Colours and keys are stored in a form that loads back exactly. A keybind set to "None" and a dropdown with nothing chosen are saved too, so loading clears them. Configs saved before 2.14.4 don't have that, so they leave those as they are.

### Remembering settings

With `AutoSave`, people's settings are simply there again the next time, without making a config:

```lua
local Window = Nyx:CreateWindow({ Title = "My Hub", Credit = "Both", AutoSave = true })
```

- Everything with a `Flag` is saved about a second after it changes, and loaded when the script starts. Callbacks run then, like with a config.
- People can turn it on or off themselves with **Remember my settings** in the [config manager](#config-manager). That's there without the option too, just off at first. What they pick wins over yours.
- It's instead of a starred config: turning one on turns the other off. If someone already has a starred config, that one stays.
- With a [key system](#key-system) that has to be passed first, it waits until the key is accepted.
- `AutoSave = false` on an element leaves that one out.

| Key of the table form | Type | Default | What it does |
|---|---|---|---|
| `Default` | boolean | `true` | `false`: off until someone turns it on. |
| `Delay` | number | `1` | How many seconds after the last change it saves, `0.2` to `60`. |

| Function | Returns | What it does |
|---|---|---|
| `Nyx:SetAutoSave(on)` | `true`, or `false, reason` | Turns it on or off, like the row in the menu. Off also deletes what was remembered. |
| `Nyx:GetAutoSave()` | boolean | Whether it's on. |

### Where things are saved

Every script gets its own folder, so configs, the starred config and the saved key from one script never show up in another. You don't have to do anything: the folder is named after your window's `Title`.

```
NyxUI/
  My Hub/
    Legit.json
    autoload.txt
    key.key
  Another Script/
    Legit.json
```

**Set a `SaveId` if you share your script.** Two people can pick the same title, and changing your title starts a new, empty folder. A `SaveId` fixes both. Put your name in it so nobody else has the same one, and never change it:

```lua
local Window = Nyx:CreateWindow({
	Title = "My Hub v1.2",
	Credit = "Both",
	SaveId = "yourname-myhub",
})
```

| File | What it is |
|---|---|
| `<folder>/<name>.json` | A config. |
| `<folder>/autoload.txt` | The autoload config's name. |
| `<folder>/autosave.txt`, `<folder>/remember.txt` | The [remembered settings](#remembering-settings), and whether someone turned that on or off. |
| `<folder>/window.txt` | The window's [size and place](#size-and-place-of-the-window), once someone changed them. |
| `<folder>/key.key` | A saved key, from the [key system](#key-system). The name comes from `SaveAs`. |
| `<folder>/performance.txt` | `High` or `Low`, once someone [picked one](#high-and-low-performance). |
| `<folder>/upgrade.txt` | The last plan, and the key only scrambled, so the [upgrade animation](#the-upgrade-animation) knows what's new. |
| `<folder>/language.txt` | The [language](#languages) someone picked. |
| `<folder>/messages.txt` | Which [in-game announcements](#in-game-announcements) they've seen. |
| `<folder>/version.txt` | The last [update notice](#update-notice) shown. The name comes from `SaveAs`. |

- `Nyx.ConfigFolder` holds the folder in use, like `"NyxUI/yourname-myhub"`. It's worked out in `CreateWindow`, so save and load after that line.
- If the title or `SaveId` has characters that can't go in a folder name, they're left out and a short code is added, so `"Rob's Hub"` and `"Robs Hub"` still get different folders.
- All the windows in one script share the first window's folder, because they share flags.
- To keep separate configs per game too, add the game to it: `SaveId = "yourname-myhub-" .. game.GameId`.
- To choose the whole path yourself, set `Nyx.ConfigFolder = "MyHub"` on the line after loading Nyx. Nyx then uses exactly that folder and ignores `SaveId`.

**Coming from 2.9 or older?** Those versions kept every script's files together in `NyxUI`. They aren't moved, because there's no way to tell which script they belong to. People save their configs and enter their key once more. To bring an old config back by hand, move its `.json` file from `NyxUI` into the script's folder.

### Config manager

One line gives people a full configs screen:

```lua
local Settings = Window:AddTab({ Name = "Settings", Icon = "settings" })
Settings:AddConfigManager()
```

`Tab:AddConfigManager(options)` (or `Tab:AddConfigManager("Profiles")` to set only the heading) adds a section with a name box, a Save button and a list of saved configs. Each config in the list has buttons to load it, [share it](#sharing-configs), delete it and star it (make it the autoload config).

| Option | Type | Default | What it does |
|---|---|---|---|
| `Name` | string | `"Configs"` | The section heading. |
| `Icon` | string | `"folder"` | The section icon. |
| `Side` | string | the next column | `"Left"` or `"Right"`. |
| `AutoLoad` | boolean | `true` | Load the starred config when the script starts. `false` turns that off. |
| `Share` | boolean | `true` | `false` takes out the share button and codes. See [Sharing configs](#sharing-configs). |
| `AutoSave` | boolean | `true` | `false` takes out the row **Remember my settings**. See [Remembering settings](#remembering-settings). |
| `AutoSaveText` | string | `"Remember my settings"` | What that row is called. |

How it behaves:

- Typing a name that already exists turns **Save** into **Update**. Pressing Enter in the box saves too.
- Clicking a config's row puts its name in the box, ready to update.
- **Delete** needs a second tap to confirm, so nobody deletes a config by accident.
- The star marks the autoload config. Only one config can be starred. When it loads at startup, a notification says so once the menu is open.
- With a [key system](#key-system) that has to be passed first, the starred config waits until the key is accepted, so nothing it turns on runs before that.
- On executors without file functions, the section says saving isn't available instead of breaking.

Returns `{ Section = <the section>, Refresh = <function> }`. Call `:Refresh()` on it after you save or delete configs from your own code, so the list updates. You can add your own elements to `.Section`.

### Sharing configs

People can send each other their settings. Each config in the [config manager](#config-manager) has a **share** button that copies a code. Whoever puts that code where the config name goes and presses **Load** gets the same settings, saved as a new config in their list.

You don't have to turn anything on. What the code looks like depends on your script:

| Your script has | The code | Good to know |
|---|---|---|
| [Your own server](#your-own-server), from version 2.54 on | Short, like `K7QM-3XW` | The settings are on your server. A code stops working when nobody used it for 60 days. |
| No server | Long, starts with `NYX1:` | Everything is in the code itself, so it never stops working. Send all of it. |

If the server can't be reached, people get the long code instead.

**What's in it:** every flag with its value, except textboxes, because people may have typed something private there, and Nyx's own settings like the theme. For a single element you decide yourself:

```lua
Section:AddTextbox({ Name = "Target", Flag = "Target", Share = true })     -- goes along anyway
Section:AddToggle({ Name = "Streamer mode", Flag = "Streamer", Share = false })   -- never goes along
```

**A code from another script does nothing.** Only flags that your script has are loaded, and [locked](#locks) elements get their value once they're unlocked.

**In your own code:**

| Function | Returns | What it does |
|---|---|---|
| `Nyx:ShareConfig(name)` | code, or `nil, reason` | Makes a code for a saved config. Without a name, for the settings as they are right now. |
| `Nyx:LoadShared(code)` | `true, name`, or `false, reason` | Loads what's behind a code. It isn't saved until you call `Nyx:SaveConfig`. |

Both may wait for your server, so call them from a button or in `task.spawn`.

**To change it:**

- `Settings:AddConfigManager({ Share = false })` takes the button out.
- `Nyx:Configure({ ConfigServer = false })` always makes long codes, and an address uses that server. Without it, Nyx takes the one from `PlayerLog` or your keys.
- In `/settings` of your [Discord bot](#discord-bot), **Shared configs** says how long codes work (a week to forever), how many each player can have (3, 10 or 25), turns it off, or deletes all codes. [The Nyx app](#the-dashboard) has the same under **Messages**.

---

## Settings section

One line gives people the settings every script ends up needing:

```lua
local SettingsTab = Window:AddTab({ Name = "Settings", Icon = "settings" })
SettingsTab:AddConfigManager()
SettingsTab:AddSettings()
```

`Tab:AddSettings(options)` (or `Tab:AddSettings("Interface")` to set only the heading) adds a section with these rows, top to bottom. The ones with **>** are inside a row that [folds open](#fold), so the section stays short:

| Row | What it does | Part option | Flag |
|---|---|---|---|
| **Theme** | Every theme in `Nyx.Themes` (Ember first, then A to Z) with a small preview of its colours, plus **Custom**. | `Theme` | `NyxTheme` |
| **Accent** | A colour picker for the main colour. The second gradient colour is made from it to match, and Theme switches to **Custom**. Picking a theme moves the picker to that theme's colour. | `Accent` | `NyxAccent` |
| **Menu key** | The key that shows and hides the menu. Escape or Backspace puts the current key back instead of leaving it empty. Not shown on touch-only screens, and not listed in the keybind list. | `MenuKey` | `NyxMenuKey` |
| *a divider* | | | |
| **Top bar > Search bar** | Shows or hides search. | `Interface` | `NyxSearch` |
| **Top bar > Buttons** | Which of the bell, minimize, close, key button, plan and version tag show. | `TopBar` | `NyxTopBar` |
| **Top bar > Executor** | Name if it fits, Always the name, Only the dot, Hidden. | `TopBar` | `NyxExecutor` |
| **Top bar > Key time** | [The frame](#the-frame-around-the-time) around the time left, or Hidden. Only if the menu shows a time. | `TopBar` | `NyxKeyTime` |
| **Keybind list** | Only if the window has a [keybind list](#keybind-list). | `Interface` | `NyxKeybindList` |
| **Watermark** | Only if the window has a [watermark](#watermark). Follows its "who can hide it" rules. | `Interface` | `NyxWatermark` |
| **Language** | The menu's [language](#languages). Only if your script has `Language`. It's kept in its own file, so loading a config never changes it. | `Language` | - |
| **Notifications > Where** | Which corner notifications appear in. Shows a sample notification when changed. | `Notifications` | `NyxNotifications` |
| **Notifications > Look** | [How they look](#notification-looks). Shows a sample when changed. | `NotificationLook` | `NyxNotificationLook` |
| **Notifications > Time left** | How the time left shows. | `NotificationLook` | `NyxNotificationTimer` |
| **Performance > Quality** | High or Low. See [High and Low performance](#high-and-low-performance). It's kept in its own file, so loading a config never changes it. | `Performance` | - |
| **Performance > Reduce motion** | Same as `ReduceMotion` in [Configure](#nyxconfigure). It's also on while [Roblox's own setting](#roblox-accessibility-settings) is. | `Motion` | `NyxReduceMotion` |
| **Performance > Use Roblox's settings** | Follows [Roblox's accessibility settings](#roblox-accessibility-settings). Only if Roblox tells the script about them. | `Roblox` | `NyxFollowRoblox` |
| **Performance > Visual effects** | Off turns every [effect](#effects) off. On puts back the effects you had set (or all of them, if all were off at the start). | `Effects` | `NyxEffects` |
| **Reset all settings** | Puts everything [back to normal](#back-to-normal) after a second click. | `Reset` | - |

| Option | Type | Default | What it does |
|---|---|---|---|
| `Name` | string | `"Settings"` | The section heading. |
| `Icon` | string | `"sliders-horizontal"` | The section icon. |
| `Side` | string | the next column | `"Left"` or `"Right"`. |
| `Flags` | boolean | `true` | Gives each row the flag in the table above, so the [config manager](#config-manager) saves them. `false` gives no flags. |
| `KeepOpen` | boolean | `true` | The **Theme** list stays open after a pick, so people can click through the themes. `false` closes it. |
| `Fold` | boolean | `true` | `false` shows every row right away, without folding. |
| `Theme`, `Accent`, `MenuKey`, `Interface`, `TopBar`, `Notifications`, `NotificationLook`, `Performance`, `Motion`, `Roblox`, `Effects`, `Language` | boolean | `true` | `false` leaves that part out. `Theme = false` leaves out the accent colour too. |
| `Reset` | boolean or `"Features"` | `true` | The row **Reset all settings**. `"Features"` resets only your script's elements, not Nyx's own settings. `false` leaves it out. |

```lua
SettingsTab:AddSettings({ Name = "Interface", Interface = false, Effects = false })
```

- One more flag, `NyxBase`, remembers which theme's background goes with an own accent colour. It has no row.
- Each row starts at the current value, so call `AddSettings` after your `Configure` and theme settings.
- It returns `{ Section, Folds, Theme, Accent, MenuKey, Search, TopBar, Executor, KeyTime, KeybindList, Watermark, Notifications, NotificationLook, NotificationTimer, Performance, Motion, Roblox, Effects, Language, Reset }`: the section and each row's element (`nil` for rows left out). Add your own rows to `.Section`. `.Folds` is a list of the folding rows.

## Size and place of the window

People can drag the bottom right corner to make the window bigger or smaller, on a PC also its right and bottom edge. A double-click on the corner brings the normal size back. Both the size and the place are there again the next time.

```lua
Nyx:CreateWindow({
	Title = "My Hub", Credit = "Both",
	Size = Vector2.new(720, 480),
	Resizable = { Min = { 500, 350 }, Max = { 1000, 700 } },
	Position = "TopRight",
	RememberWindow = "Size",
	OnResize = function(size) print(size.X, size.Y) end,
})
```

| `Resizable` | What it does |
|---|---|
| `true` | From about 420 x 300 up to 1400 x 1000, or as big as the screen. |
| `false` | The size stays. |
| `Min`, `Max` in a table | Your own limits, as `{ width, height }` or a `Vector2`. |
| `Edges = false` in a table | Only the corner, not the edges. |

| `Position` | Where the window opens |
|---|---|
| a word | `"Center"`, `"Top"`, `"Bottom"`, `"Left"`, `"Right"`, `"TopLeft"`, `"TopRight"`, `"BottomLeft"` or `"BottomRight"`, with a little room to the edge. |
| a `Vector2` | The top left corner, in pixels. |
| a `UDim2` | The middle of the window. |

- Everything moves along: with less room the sidebar shows only icons, and two columns become one. Graphs, tiles and long texts get the new width.
- The window never ends up outside the screen, also not after someone switches to a smaller one.
- Only what people do themselves is remembered. `Window:SetSize()` and `Window:SetPosition()` from your script aren't.
- A second window has its own size and place.
- All the methods are in [Window methods](#window-methods).

## Dashboard page

```lua
local Home = Window:AddTab({ Name = "Dashboard", Icon = "layout-dashboard" })
Home:AddDashboard()
```

A ready-made page with a greeting, how long people have been playing, the frame rate and the ping.

| Option | Type | Default | What it does |
|---|---|---|---|
| `Show` | list | `{ "Welcome", "Session", "FPS", "Ping" }` | Which parts there are, in this order. |
| `Name` | string | `"Welcome"` | The heading of the greeting. |
| `Greeting` | string | good morning, afternoon, evening or night, and their name | The big line. |
| `Message` | string | the game's name | The line under it. |
| `Image` | same as for an [image](#image) | `"Avatar"` | The picture next to the greeting. |
| `Stats` | list | - | Your own [stat tiles](#stat-tiles) under the greeting. |
| `TargetFPS` | number | `60` | The frame rate that fills the ring. |
| `Color` | [a text color](#text-colors) | the theme's gradient | The color of the graphs. |
| `TitleColor`, `TextColor` | [a text color](#text-colors) | the theme's | The colors of the greeting. |

It returns a table with what it made: `Welcome`, `Overview`, `Performance` and `Connection` are the sections, `FPS`, `FPSRing`, `Ping`, `Session` and `Stats` the elements. Add your own to them: `Home:AddDashboard().Welcome:AddButton(...)`.

## Top bar

The bar at the top of the window has a search box and a bell. When it gets tight, the version tag goes first, then a key's time left moves to the line under the title, then the executor's name shrinks to its dot. If that isn't enough, search goes back to being a round button on the page. On windows under 600 pixels wide, the executor only shows if you ask for it with `"Name"` or `"Dot"`, and there has to be room.

```lua
Nyx:CreateWindow({ Title = "My Hub", Credit = "Both", TopBar = { Bell = false, Tag = "Beta" } })
Nyx:CreateWindow({ Title = "My Hub", Credit = "Both", TopBar = "Classic" })     -- like before 2.50
```

| Option | Type | Default | What it does |
|---|---|---|---|
| `Search` | boolean | `true` | `false` keeps search as a round button on the page. To turn search off completely, see [Search](#search). |
| `Bell` | boolean | `true` | `false` removes the bell. |
| `Minimize`, `Close` | boolean | `true` | `false` removes that button. The menu key still hides the menu, and `Nyx:Unload()` still closes it. |
| `Key` | boolean | `true` | `false` removes the key button. `Window:OpenKey()` still opens the key card. |
| `Plan` | boolean | `true` | `false` removes the plan next to the title. |
| `Tag` | string or `false` | your script's `Version`, or Nyx's | The small tag next to the title. `false` hides it. `Window:SetTag(text)` changes it later. |
| `Executor` | boolean or string | `"Auto"` | `"Auto"`: the name when it fits, otherwise its colored dot. `"Name"`: always the name, the search box gets smaller for it. `"Dot"`: only the dot. `false`: nothing. Clicking it opens the details. |
| `SearchWidth` | number | `200` | How wide the search box may get, from 110 to 400. |
| `Time` | boolean, string or table | `"Soft"` | How a key's or trial's time left looks. See [below](#the-frame-around-the-time). |

**Change it while the script runs** with `Window:SetTopBar(options)`. It takes the same things, and what you leave out stays as it is:

```lua
Window:SetTopBar({ Minimize = false, Executor = "Name" })
Window:SetTopBar("Full")                -- everything back on
print(Window:GetTopBar().Executor)      -- what's on right now
```

People can choose for themselves too: [`AddSettings`](#settings-section) has a **Top bar** row with all of this. What you turned off in `CreateWindow` isn't offered there. `AddSettings({ TopBar = false })` leaves the choice out.

#### The frame around the time

When a menu [shows how long a key lasts](#showing-how-long-a-key-lasts), the time has a frame so people see it at once:

```lua
TopBar = {
	Time = { Frame = "Glow", Size = 13, Place = "Below", Text = "{time} to go" },
},
```

| Option | Type | Default | What it does |
|---|---|---|---|
| `Frame` | string | `"Soft"` | `"Soft"`: a light fill and a line. `"Outline"`: only a line. `"Solid"`: filled with the color. `"Glow"`: with a shine around it. `"Plain"`: only the text. `Time = "Glow"` is short for `Time = { Frame = "Glow" }`. |
| `Size` | number | `11` | How big the text is, from 9 to 14. |
| `Place` | string | `"Auto"` | `"Title"`: next to the title. `"Below"`: under it, instead of the subtitle. `"Auto"`: next to it when it fits, otherwise below. |
| `Color` | color or a theme color's name | from `ShowTime` | The color. It still turns yellow and red when the key is almost over. |
| `Icon` | string | from `ShowTime` | The picture in front, any [icon name](#icons). |
| `Text` | string or function | - | Your own words, with `{time}` for the time. Or `function(seconds) return text end`. |

`Time = false` hides it. It only says something with `ShowTime` in `KeySystem` or a trial.

**The bell** keeps the last 50 [notifications](#notifications), so nobody misses one. A number shows how many are new. The list only lasts until the script is closed.

| To... | Do this |
|---|---|
| Open or close the list | `Window:OpenNotifications()`, `Window:CloseNotifications()` |
| Empty it | `Nyx:ClearNotifications()` |
| Read it from code | `Nyx:GetNotifications()` gives `{ { Title, Content, Type, Icon, Time, Count, Unread }, ... }`, newest first |
| Keep one notification out of it | `Keep = false` in `Nyx:Notify` |
| Keep more, fewer or none | `Nyx:Configure({ Notifications = { History = 20 } })`, or `History = false` |

## Notifications

```lua
Nyx:Notify("Saved!")                  -- short form: just the text

local note = Nyx:Notify({
	Title = "Teleported",
	Content = "You're at the shop.",
	Type = "success",
	Icon = "map-pin",
	Duration = 5,
})
note:Dismiss()                        -- close it early
```

| Option | Type | Default | What it does |
|---|---|---|---|
| `Title` | string | `"Notice"` | The bold first line. |
| `Content` | string | `""` | The text under it. |
| `Type` | string | `"info"` | `"info"`, `"success"`, `"warning"` or `"error"`. Sets the colour and the small label above the title. Anything else counts as `"info"`. |
| `Icon` | string | the type's icon | Any [icon name](#icons). |
| `Duration` | number | `4.5` | Seconds before it closes. At least `0.5`. |
| `RichText` | boolean | `false` | Lets `Content` use Roblox rich text, like `<b>bold</b>` or `<font color="#ff8855">colour</font>`. |
| `Look`, `Timer` | string | the ones from `Configure` | How it looks and how its time runs out. See [Notification looks](#notification-looks). |
| `Keep` | boolean | `true` | `false` keeps it out of the list behind the [bell](#top-bar). |
| `TitleColor`, `TextColor` | [a text color](#text-colors) | the theme's | The colors of `Title` and `Content`. |

Returns an object with `:Dismiss()`.

- Wrap a word in backticks to show it as code, in a mono font tinted to the type's colour: ``Content = "Saved to `NyxUI/Legit.json`."``. This works with or without `RichText`.
- Hovering a notification pauses its timer, and clicking it closes it.
- They stack in a corner. Change the corner and the default duration with [`Configure`](#nyxconfigure):

```lua
Nyx:Configure({ Notifications = { Position = "TopRight", Duration = 3 } })
```

`Position` is `"BottomRight"` (the default), `"BottomLeft"`, `"TopRight"` or `"TopLeft"`.

### Notification looks

```lua
Nyx:Configure({ Notifications = { Look = "Card", Timer = "Outline" } })      -- for all of them
Nyx:Notify({ Title = "Saved", Look = "Compact", Timer = "Seconds" })         -- for one
```

| `Look` | How it looks |
|---|---|
| `"Classic"` | The default: a round icon with a glow and a small word for the type. |
| `"Card"` | A calm card with the icon in a soft square. |
| `"Compact"` | A slim pill with everything on one line. Long text is cut off. |

| `Timer` | How the time runs out |
|---|---|
| `"Auto"` | The default: `"Bar"` for Classic, `"Outline"` for the other two. |
| `"Bar"` | A line at the bottom gets shorter. |
| `"Outline"` | A line runs back around the edge. |
| `"Ring"` | A ring around the icon. |
| `"Seconds"` | A small number that counts down, like `3s`. |
| `"None"` | Nothing shows. It still closes by itself. |

People can choose both in the [settings section](#settings-section).

### Notification limits

At most 5 show at once, so a busy script can't fill the screen. On a small screen it can be fewer: only as many as fit. The others wait and appear in order when there's room, and their time only starts then.

**The same notification again** doesn't take a new spot. The one that's there gets a counter, like `x3`, and its time starts over. "The same" means the same title, content, type and icon.

```lua
Nyx:Configure({ Notifications = { Max = 3, Merge = false } })
```

| Setting | Type | Default | What it does |
|---|---|---|---|
| `Max` | number or `false` | `5` | How many show at once. `false` removes the limit. |
| `Merge` | boolean | `true` | `false` shows repeats as separate notifications. |
| `Waiting` | number | `20` | How many can wait. When there are more, the one that has waited longest is dropped. |

`:Dismiss()` also works on one that's still waiting: it never shows. For repeats, it closes the whole group.

---

### Pop-up announcements

Bigger than a notification and hard to miss: a card in the colors of your theme that pops up over the game, even when the menu is closed. Nobody has to press anything. The [in-game announcements](#in-game-announcements) you send from Discord or the Nyx app look the same.

```lua
Nyx:Announce("The boss is up!")

local card = Nyx:Announce({
	Title = "Double drops",
	Text = "Every crate gives twice as much until 8 PM.",
	Duration = 60,
	Pinned = true,
})
card:Dismiss()                        -- takes it away early
```

| Option | Type | Default | What it does |
|---|---|---|---|
| `Title` | string | - | The big line. |
| `Text` | string | - | The text below. `Content` works too. One of the two is needed. |
| `Type` | string | `"info"` | `"info"`, `"success"`, `"warning"` or `"error"`. Sets the icon. |
| `Duration` | number | `15` | Seconds on screen, from 5 to 300. |
| `Pinned` | boolean | `false` | `true` means nobody can close it. It has a pin instead of the X, and clicks go through to the game. |
| `Place` | string | `"Top"` | `"Top"`, `"Bottom"`, `"TopLeft"`, `"TopRight"`, `"BottomLeft"` or `"BottomRight"`. |
| `Color` | string, Color3 or list | `"Theme"` | `"Theme"` is your menu's colors, `"Type"` goes by `Type`. Also the name of a [theme](#themes), a color, or a list of colors for a gradient. |
| `Icon` | string | by `Type` | Any [icon](#icons). |
| `Label` | string or `false` | `"Announcement"` | The small word on top. |
| `From` | string or `false` | the window's title | Next to it. |
| `TitleColor` | [text color](#text-colors) | - | Colors the title. |
| `RichText` | boolean | `false` | Lets you use Roblox's rich text tags. |
| `Timer` | boolean | `true` | The line that burns down. |
| `Shrink` | number or `false` | `20` | After how many seconds a long one folds into a slim bar. `false` keeps it big. |
| `Sound`, `Volume` | asset id, number | `false`, - | A sound when it pops up. |
| `Keep` | boolean | `true` | `false` keeps it out of the bell in the [top bar](#top-bar). |
| `OnClose` | function | - | `function(how)`: `"Time"`, `"Closed"` or `"Script"`. |

What they all start with, anywhere in your script:

```lua
Nyx:Configure({ Announcements = { Place = "TopRight", Duration = 30, Color = "Type" } })
```

`Announcements` takes `Duration`, `Place`, `Color`, `Pinned`, `Label`, `Timer`, `Shrink`, `Sound`, `Volume`, `Size` (`0.6` to `1.6`) and `Max`, how many are on screen at once (`2`). More than that wait for their turn. The same one again starts its time over instead of showing twice.

## Dialogs

A pop-up in the middle of the window with a title, text and your own buttons. Use it to confirm something before doing it.

```lua
Window:Dialog({
	Title = "Teleport to the boss?",
	Content = "You'll leave the area you're in.",
	Icon = "map-pin",
	Buttons = {
		{ Name = "Cancel" },
		{ Name = "Teleport", Callback = function() print("going") end },
	},
})

Window:Dialog("Saved!")                 -- short form: just the text, with an OK button
```

| Option | Type | Default | What it does |
|---|---|---|---|
| `Title` | string | `"Heads up"` | The bold heading. |
| `Subtitle` | string | - | A small grey line under the heading. |
| `Content` | string | - | The text. It wraps onto as many lines as it needs. |
| `RichText` | boolean | `false` | Lets `Content` use Roblox rich text. |
| `TitleColor`, `TextColor` | [a text color](#text-colors) | the theme's | The colors of the heading, and of the text and the list. |
| `List` | list of strings | - | Bullet points in a box under the text. |
| `Type` | string | `"info"` | `"info"`, `"success"`, `"warning"` or `"error"`. Sets the icon's colour and the default icon. |
| `Icon` | string | the type's icon | Any [icon name](#icons). An unknown name prints a warning and uses the type's icon. |
| `Buttons` | list | one **OK** button | The buttons, left to right. See below. |
| `Width` | number | `340` | The most width in pixels, from `240` to `520`. It's narrower on small screens. |
| `Dismiss` | boolean | `true` | `false` makes people press a button: no x, and clicking outside or pressing Escape does nothing. |
| `OnDismiss` | function | - | Runs when the dialog is closed without a button: the x, clicking outside, Escape or `Close()`. |

**Buttons.** Each one is a name (`"OK"`) or a table:

| Key | Type | What it does |
|---|---|---|
| `Name` | string | The text on the button. |
| `Callback` | function | Runs after the dialog closes. Errors in it are caught and printed. |
| `Primary` | boolean | `true` makes this the main button. |
| `Danger` | boolean | Red text, for things like Delete. Not used on the main button. |
| `TextColor` | [a text color](#text-colors) | The color of the button's text. |

- **The main button** is drawn in the accent gradient and pressed by **Enter**. It's the button with `Primary = true`, or the last button if none has it.
- Two buttons sit side by side. Three or more are stacked, full width.
- Every button closes the dialog. **Escape** closes it too, unless `Dismiss = false`.

**What it returns:** `{ Shown = boolean, Close = function }`. `Shown` is `false` when the dialog couldn't open. Call `.Close()` to close it from code.

- Only one pop-up shows at a time. A new dialog closes the one before it, and the plans or executor pop-up.
- If the window is hidden, it opens first.
- Dialogs don't open while the key card or the unsupported-game card is up (`Shown` is `false` then).

---

## Update notice

Tell people what changed after you update your script. It shows once, the first time they run the new version:

```lua
Nyx:CreateWindow({
	Title = "My Hub",
	Credit = "Both",
	Changelog = {
		Version = "1.3",
		Changes = { "Added auto farm", "Fixed the teleport menu", "Faster ESP" },
	},
})
```

| Option | Type | Default | What it does |
|---|---|---|---|
| `Version` | string or number | required | Your script's version. Without it, nothing shows and a warning is printed. |
| `Changes` | list of strings | - | What changed, shown as bullet points. |
| `Note` | string | - | Text above the list. |
| `Title` | string | `"What's new in <Version>"` | The heading. |
| `Subtitle` | string | - | A small grey line under the heading. |
| `Icon` | string | `"sparkles"` | The icon. |
| `Button` | string | `"Nice"` | The button's text. |
| `FirstRun` | boolean | `false` | Show it to people running your script for the first time too. |
| `Always` | boolean | `false` | Show it every run. Useful while testing. |
| `SaveAs` | string | `"version"` | The file that remembers the last version shown: `<ConfigFolder>/<SaveAs>.txt`. |

**When it shows:**

1. Nyx reads the last version this person saw from the file.
2. If it's the same as `Version`, nothing shows.
3. If there's no file (a first run), nothing shows, unless `FirstRun = true`. The version is saved, so the *next* update shows.
4. Otherwise it waits until the menu is open with nothing else in front of it (the startup animation, the key card, another pop-up), then 1.3 seconds more, and shows the dialog. The version is saved as it shows.

It needs `readfile` and `writefile` to remember. On executors without them, it never shows, unless `Always = true`. Any version different from the saved one counts as new, so going back to an older version shows it too.

---

## Stop old versions

GitHub keeps every old version of a file. With this, an old copy of your script asks if it still works before it opens. If not, people see a card that says to update, or the newest version loads by itself.

You need two things: your script says which version it is, and one place says which versions still work. That place is a small file on GitHub or your own Nyx server.

#### With a file on GitHub

Free, and you need no server. Make a file called `version.txt` next to your script, with only the oldest version that still works in it:

```
1.5
```

Then put this in your script:

```lua
Nyx:CreateWindow({
	Title = "My Hub",
	Credit = "Both",
	Version = "1.5",
	VersionGate = {
		File = "https://raw.githubusercontent.com/you/my-hub/main/version.txt",
		Get = { Discord = "https://discord.gg/yourserver" },
	},
})
```

**When you update:** first upload the new script with a higher `Version`, then change the number in `version.txt`. GitHub can take about 5 minutes until everyone gets the new file.

Everything after the first line of the file is what people see on the card. Without it, they see the normal text. The address has to lead to the branch (`main` in the example). An address with a commit's long number in it always shows the old file.

A file can only stop copies that already have `VersionGate` in them. For older ones, use your server.

#### With your own server

If your script has a [player log](#player-log) or keys from [your own server](#your-own-server), one line is enough:

```lua
Version = "1.5",
```

Then set the oldest version that still works. You can do that in three places, they all change the same thing:

- **In Discord:** `/settings`, **Old versions**.
- **In [the Nyx app](#the-nyx-app):** **Blocked**, **Old versions**.
- **On your server's page:** **Players**, **Old versions**.

You also see there which versions people started in the last 7 days.

This stops old copies you made **before** you knew about any of this too, if they have the player log or keys from your server and load Nyx from GitHub. They don't say a version, and that counts as old. You can change that with **Copies without a version**.

> **Put `Version` in your newest script first.** If you set the oldest version before your newest script has the line, it stops for everyone. All three places warn you when nobody has started that version yet.

Without a player log and keys from your server, add `VersionGate = { Server = "https://your-worker.your-name.workers.dev" }`.

Nobody is thrown out while they play. The version counts when someone starts the script or types a key. It needs version 2.46 or newer of your server.

#### Load the newest one instead

With `Newest`, nobody sees a card. The old copy loads your newest script and stops itself:

```lua
VersionGate = {
	File = "https://raw.githubusercontent.com/you/my-hub/main/version.txt",
	Newest = "https://raw.githubusercontent.com/you/my-hub/main/hub.lua",
},
```

If the newest one can't be loaded, or it says it's old too, the card shows. So it never goes around in circles.

#### Version gate options

| Option | Type | Default | What it does |
|---|---|---|---|
| `Version` | string | the one of the window | Your script's version. Numbers are compared part by part, so `1.10` is newer than `1.9`. Write it as text, because `1.10` without quotes is `1.1`. |
| `File` | string | - | Address of a file with the oldest version that still works. |
| `Server` | string | the one of `PlayerLog` or your Nyx keys | Your server's address. Not used when there's a `File`. |
| `Newest` | string | - | Address of your newest script. It's loaded instead of the old one. |
| `Old` | string | `"Stop"` | `"Tell"` opens old copies too, with a notification. Only for `File`: with a server, you pick it on the server. |
| `Message` | string | a short text | What people see, when the file or server has no text. |
| `Get` | table or string | the server's link | `{ Discord = link }` or `{ Web = link }`. A button on the card copies it. |
| `WhenDown` | string | `"Open"` | What happens when GitHub or your server doesn't answer. `"Stop"` doesn't open the menu until it does. |
| `OnOld` | function | - | `function(version, oldest)`, called when an old copy is stopped. |

**Check before anything else.** `CreateWindow` never returns for an old copy, so nothing below it runs. Code above it does. To check at the very top of your script, use `CheckVersion`. It returns `true` when everything is fine, and `false` when the version is only told or couldn't be checked because an option is missing. An old copy stops there:

```lua
Nyx:CheckVersion({
	Version = "1.5",
	File = "https://raw.githubusercontent.com/you/my-hub/main/version.txt",
})
```

#### What it can't do

It makes old versions harder to use, not impossible. A script people can read is a script people can change: someone who edits the number in an old copy, or takes the lines out, gets past it. These help:

- **Keep the code away from a public repo.** What was never public can't be found in its history. Obfuscating the script before you upload it makes the number harder to change.
- **Use keys.** With keys from your own server, an old copy needs an answer from it, and gets a no.
- **Change what an old copy needs.** If your script uses something of your own that lives online, move it with the update.

---

## Hide your script's code

Is your script on GitHub? Then everybody can open the link in your `loadstring` and read or copy all of it. With a script link, your own server hands it out instead: an executor gets the script, and a browser gets a website with your text and your Discord on it.

```lua
loadstring(game:HttpGet("https://your-server.example.com/run/my-hub"))()
```

You need [your own server](#making-your-server), version 2.60 or newer. Your script doesn't have to use Nyx for its menu.

#### Making a script link

**In [the Nyx app](#the-dashboard):** open **Script**, then **Script links**, and press **New script link**. Give it a name, then pick where the script comes from:

- **From a file:** drop your `.lua` or `.txt` file in. An obfuscated one is fine. For a new version, drop the new file in at the same place.
- **From GitHub:** paste the address of the file, or your whole `loadstring`. Your server looks for a new version every few minutes. **Get the newest now** does it right away.

Then copy the line and put it where people get your script. It never changes when you update.

**In Discord:** `/script upload` takes a file, `/script list` shows your links, the line for each and buttons to change them. Only for admins of your Discord server.

#### If it was on GitHub before

A public repo stays readable, also with a script link. So:

1. Make a **new private repo** and put your script in there, or use **From a file**.
2. In the old public file, replace everything with your new line. Everyone who still has the old `loadstring` keeps getting your script that way.
3. Old versions stay in the history of a public repo. To get rid of those too, delete the repo. Then the old `loadstring` stops working, so do it once people have the new line.

For a private repo your server needs a token. Press **Is the repo private?** in the app: [make a token on GitHub](https://github.com/settings/personal-access-tokens/new), pick only that repo, and under **Permissions** turn on **Contents**, **Read-only**. It's kept encrypted on your server, and it's the same one [the GitHub announcements](#updates-from-github) use.

#### What a browser shows

| Choice | What people see |
|---|---|
| **A page with your text** | Your name, a text, two buttons and the line to copy. You can take the line off, and change the picture and the color. |
| **Your own website** | They land on your website right away. |
| **Nothing** | The same as for an address that doesn't exist. |

Under **Protection and more**:

| Option | Default | What it does |
|---|---|---|
| **Hand it out in two steps** | on | The line only gets a second address, which works for 3 minutes. Copying the address out of the line into another program isn't enough then. |
| **Download programs get the page too** | off | Programs like curl, Python or Postman get the page as well. Turn it off again if somebody's executor gets the page by mistake. |
| **What it says when it's switched off** | a normal text | **Switch it off** stops the link for everyone who starts it, until you switch it on again. People see this in their console. |

#### Good to know

- **It isn't a lock.** It keeps your code away from everyone who just opens the link. Whoever runs it and knows what they're doing can still get at what their executor loads, and somebody can pretend to be an executor. So keep obfuscating it, and check keys [on a server](#key-system).
- **A bad version never goes out.** An empty file, a website or something else that isn't a script is refused, and people keep getting the one from before. The same when GitHub can't be reached. The app and the staff log tell you why.
- **Your server has to run** for your script to load. When it's down, nobody can start it, so look at [other hosts](#on-another-host) if a lot of people use it.
- **Sizes:** up to 3 MB on Cloudflare and 12 MB on another host, and 20 links. On Cloudflare's free plan each start uses 2 of your 100,000 requests a day, or 1 without the two steps. Very big scripts run better on another host.
- **It's counted** how often a link was loaded and how often somebody opened it in a browser. Nothing is saved about the people.
- **With [`VersionGate`](#stop-old-versions)** you can use the link as `Newest`.

---

## Tooltips

Give any element a `Tooltip` and people can see a short explanation of it:

```lua
Section:AddSlider({ Name = "Smoothness", Min = 0, Max = 1, Increment = 0.05,
	Tooltip = "Lower snaps faster. Higher looks more human." })

local Fly = Section:AddToggle("Fly")
Fly:SetTooltip("Press Space to go up.")    -- add or change it later
Fly:SetTooltip(nil)                         -- remove it
```

- **On PC** it appears after the pointer rests on the element for about half a second. It goes away when the pointer leaves or clicks, when the page scrolls, when you switch tabs, or when the window is hidden.
- **On a phone** it appears when the element is held for about half a second. That hold doesn't count as a tap, so holding a toggle doesn't flip it. It goes away 1.6 seconds after the finger lifts.
- It sits just above the element (below it when there's no room above), and never goes off the screen.
- It wraps at 220 pixels wide, so keep it to a sentence or two.
- It works on Button, Toggle, Slider, Dropdown, Player dropdown, Textbox, Keybind and Color picker, locked or not.

---

## Search

Every window has a search box in its [top bar](#top-bar), or a round button at the top right of the page when there isn't enough room. Typing lists every matching element and tab in the whole menu, with where it is ("Main > Aim Assist") and what it is. Clicking a result opens its tab, scrolls to the element and makes it flash.

- Names that **start with** what you typed come first, then names that **contain** it, then elements whose section or tab name matches.
- **Enter** opens the top result. **Escape**, the x button, or opening another tab closes the search.
- Locked elements show a lock in the results. They still open, so people can see what they're missing.

| To... | Do this |
|---|---|
| Start with search hidden | `Search = false` in `CreateWindow` |
| Turn it on or off from code | `Window:SetSearch(true)` / `Window:SetSearch(false)` |
| Let people turn it on or off | `Section:AddSearchToggle("Search bar")` |
| Keep one element out of the results | `Search = false` in that element's options |

---

## Keybind list

A small card at the side of the screen listing every keybind and its key. Rows light up while they're active: a Hold key being held, or a Toggle key switched on. The key that opens the menu is listed first.

**On phones the rows are buttons.** There's no keyboard on a phone, so tapping a row does what its key would do. A `Hold` keybind works for as long as the finger stays on it, a `Toggle` one switches on and off, and a `Press` one runs once. The row presses in and lights up under the finger.

```lua
Nyx:CreateWindow({ Title = "My Hub", Credit = "Both", KeybindList = true })
Nyx:CreateWindow({ Title = "My Hub", Credit = "Both", KeybindList = { Title = "Binds", Width = 210 } })
```

| Option | Type | Default | What it does |
|---|---|---|---|
| `Visible` | boolean | `true` (`false` on touch-only screens) | Whether it shows at the start. |
| `Title` | string | `"Keybinds"` | The heading. |
| `Position` | `UDim2` | left edge, a bit above the middle | Where it starts. Its anchor is its left middle: `UDim2.new(0, 14, 0.42, 0)` is the default. People can drag it anywhere. |
| `Width` | number | `196` | Width in pixels. |
| `Menu` | boolean | `true` | `false` leaves the menu's own toggle key out of the list. On touch screens it's always left out. |
| `Tap` | boolean | `true` on touch screens | Whether tapping or clicking a row presses its key. `true` turns it on for PC too, `false` makes it a plain list everywhere. |
| `TitleColor`, `TextColor`, `ValueColor` | [a text color](#text-colors) | the theme's | The colors of the heading, the names and the keys. |
| `RowHeight` | number | `24`, `28` with `Tap`, `42` on phones | How tall each row is. On phones the rows get smaller by themselves when the list is too long for the screen. |

- Only keybinds with a key are listed. The list updates when people change keys or keybinds are destroyed.
- It can never go off the screen: not while dragging, not when it grows, and not when the screen size changes. It stays at least 6 pixels inside each edge.
- It stays on screen while the menu is hidden.
- It can be dragged by its rows too, except by `Hold` ones. A finger has to move 24 pixels before that counts as dragging, so a tap that slips a little still works.
- A [locked](#locks) keybind stays locked: tapping its row shakes it and says why.
- Rows that are hidden under the open menu can't be tapped by accident.

| To... | Do this |
|---|---|
| Show or hide it from code | `Window:SetKeybindList(true)` / `Window:SetKeybindList(false)` |
| Let people turn it on or off | `Section:AddKeybindListToggle("Keybind list")` |
| Use it directly | `Window.KeybindList:SetVisible(on)`, `:Toggle()`, `.Visible` |

---

## Watermark

A slim bar in a corner of the screen with your logo, your script's name and live info like FPS and ping. It stays up while the menu is hidden, and updates twice a second.

```lua
Nyx:CreateWindow({ Title = "My Hub", Credit = "Both", Watermark = true })

Nyx:CreateWindow({ Title = "My Hub", Credit = "Both", Watermark = {
	Show = { "FPS", "Ping", "Players", "Time" },
	Position = "TopRight",
	AlwaysOn = { "Free" },
} })
```

| Option | Type | Default | What it does |
|---|---|---|---|
| `Show` | list | `{ "FPS", "Ping", "Time" }` | What to show, in order. See the table below. |
| `Text` | string | the window title | The name on the bar. |
| `Title` | boolean | `true` | `false` shows only the logo and the info, no name. |
| `TitleColor`, `TextColor` | [a text color](#text-colors) | the theme's | The colors of the name, and of the FPS, ping and the rest. |
| `Position` | string or `UDim2` | `"TopLeft"` | `"TopLeft"`, `"TopRight"`, `"BottomLeft"`, `"BottomRight"`, `"Top"`, `"Bottom"`, or a `UDim2`. |
| `Draggable` | boolean | `true` | `false` pins it in place. |
| `Clock24` | boolean | `false` | `true` shows `21:04` instead of `9:04 pm`. |
| `Visible` | boolean | `true` | `false` starts it hidden. People can still turn it on. |
| `AlwaysOn` | see below | off | Stops people hiding it. |
| `LockReason` | string | `"Always on"` with `AlwaysOn = true`, otherwise `"Upgrade to hide"` | The lock text on the watermark toggle while it can't be hidden. |
| `Key` | `Enum.KeyCode` or string | - | A key that shows and hides it, like `"F6"`. A [mouse button](#mouse-buttons) works too. |

What `Show` can hold (names aren't case sensitive):

| Name | Shows |
|---|---|
| `"FPS"` | Frames per second. |
| `"Ping"` | Ping in ms. |
| `"Time"` | The local time. |
| `"Players"` | How many players are in the server. |
| `"Player"` | Your display name. |
| `"Game"` | The game's name. |
| `"Executor"` | The executor's name. |
| `"Plan"` | The current [plan](#plans). |
| a function | Your own. It's called twice a second and returns the text, plus an optional small unit after it: `function() return tostring(kills), "kills" end`. |

A name it doesn't know is reported in the console and skipped.

**Who can hide it.** Pick the row you want:

| You want | Set |
|---|---|
| No watermark | leave `Watermark` out |
| A watermark people can turn off | `Watermark = true`, and add `Section:AddWatermarkToggle("Watermark")` somewhere |
| A watermark nobody can turn off | `Watermark = { AlwaysOn = true }` |
| Some plans must keep it | `Watermark = { AlwaysOn = { "Free" } }`: a list of [plan](#plans) names, or one name as a string |

While it can't be hidden, the watermark toggle shows a lock with the `LockReason`. Tapping it opens the plans pop-up, so people can see how to upgrade. When the plan changes (`Window:SetPlan`, or a key that moves the user up a plan) this is checked again straight away: upgrading unlocks the toggle, and dropping back to a plan that must show it brings the watermark back.

**Changing it while the script runs:**

```lua
local wm = Window.Watermark
wm:SetVisible(false)                 -- returns false if it isn't allowed to hide
wm:Toggle()                          -- same, flipped
wm:SetShow({ "FPS", "Executor" })    -- what it shows, same choices as Show
wm:SetPosition("BottomRight")        -- where it is, same choices as Position. It fades across
wm:SetAlwaysOn({ "Free" })           -- true, a plan name, a list of plan names, or nil for anyone
wm:SetClock24(true)
wm:SetText("My Hub")
print(wm:CanHide())                  -- can people hide it right now?
```

Fields: `.Visible` (is it showing) and `.Locked` (is hiding blocked right now).

It can never go off the screen: not while dragging, not when it gets wider (for example when the ping gains a digit), and not when the screen size changes. It stays at least 6 pixels inside each edge.

The demo's **Features** tab has a control for each of these.

---

## Billboards

A billboard is a card that floats next to a player, a character or any object in the game, and keeps itself up to date.

```lua
Nyx:AddPlayerBillboards({
	Side = "Top",
	Rows = {
		{ "{name}", "{distance}m" },
		{ "{tool}", { Text = "${stat:Cash}", Color = "Success" } },
	},
})
```

That puts a card over every other player: name on the left and distance on the right, then what they're holding and their cash.

| Call | What it does |
|---|---|
| `Nyx:AddPlayerBillboards(options)` | A card for every player. Handles people joining, leaving and respawning. |
| `Nyx:AddBillboard(options)` | One card, for one player or object. |

You can make them before or after your window, or with no window at all. They're removed when your last window is closed for good and by `Nyx:Unload()`. Minimizing the menu leaves them up.

**Want something ready-made?** [`examples/billboards.lua`](examples/billboards.lua) has eight finished styles you can switch between in game. Run it, pick one, and copy its table into your script.

### What it attaches to

`Target` is only for `AddBillboard`.

| `Target` | The card follows |
|---|---|
| A `Player` | Their character. Hides while they have none, comes back when they respawn, and is removed when they leave. |
| A string | The player with that username. |
| A `Model` | The whole model, measured from its edges. |
| A `BasePart` or `Attachment` | That part or point. |
| Any other instance, like a `Tool` | The first part found inside it. |
| A function | Whatever it returns, checked on every update. Return `nil` to hide the card. |

If you `Destroy()` the object, its card goes too.

```lua
Nyx:AddBillboard({ Target = workspace.Chest, Side = "Right", Rows = { { "Rare chest", "{distance}m" } } })
```

### Where it sits

| Option | Type | Default | What it does |
|---|---|---|---|
| `Side` | string or function | `"Top"` | `"Top"`, `"Bottom"`, `"Left"`, `"Right"` or `"Center"`. `"Above"`, `"Below"` and `"Middle"` work too. Left and right are as you see it on screen. |
| `Gap` | number | `6` | Pixels between the target and the card. |
| `Offset` | number or `Vector3` | `0` | A number pushes the card that many studs further out. A `Vector3` moves it by that much, seen from your camera (X right, Y up). |
| `Nudge` | `Vector2` | - | Moves the card by pixels, X right and Y down. |
| `AlwaysOnTop` | boolean | `true` | `false` lets walls hide the card. |

### When players stand close together

Cards that would cover each other move apart by themselves, and glide back when there's room again. The player closest to your camera keeps the normal spot, and the others move. You don't have to turn anything on.

| Option | Type | Default | What it does |
|---|---|---|---|
| `Overlap` | string or `false` | `"Move"`, or `"Swap"` for the [list style](#list-style) | What a card does when another one is in its way. See the table below. |
| `OverlapGap` | number | `4` | Pixels to leave between two cards. |
| `MaxMove` | number or `false` | `300`, or half the screen height if that's less | The furthest a card may move, in pixels. A card that needs more than that hides until there's room. `false` removes the limit. |
| `Priority` | number or function | `0` | The highest number keeps its spot, however far away it is. A function gets `(target, character)`. |

| `Overlap` | What happens |
|---|---|
| `"Move"` | The card slides up or down. Cards on top go up and cards at the bottom go down, unless that would push them off the screen. |
| `"Swap"` | A card on the left or right first tries the other side of its player. If that's taken too, it moves like `"Move"`. For other sides it's the same as `"Move"`. |
| `"Hide"` | Cards stay where they are, and only the one that comes first shows. |
| `false` | Nothing. Cards can cover each other, and other cards ignore this one. |

```lua
Nyx:AddPlayerBillboards({
	Side = "Top",
	Overlap = "Move",
	OverlapGap = 6,
	Priority = function(player) return player.Name == "Bob" and 1 or 0 end,
	Rows = { { "{name}", "{distance}m" }, { Bar = "Health" } },
})
```

To move cards up close but show only the closest player's far away, use `Far = { Overlap = "Hide" }`.

This works between all billboards made with the same copy of the library, on players and objects. It doesn't know about name tags the game or another script draws. A card that hides this way still has `Shown = true`, and `OnHide` doesn't run.

### List style

`Style = "List"` drops the card and leaves clean lines of text right beside the player, so it doesn't cover anything:

```lua
Nyx:AddPlayerBillboards({
	Style = "List",
	Rows = {
		{ "{name}", "{distance}m" },
		{ { { Icon = "heart", Text = "{health}", Color = "Health" } } },
		"{tool}",
		{ Text = "${stat:Cash}", Color = "Success" },
	},
})
```

| Option | Type | Default | What it does |
|---|---|---|---|
| `Style` | string | `"Card"` | `"Card"` or `"List"`. |

A list is the same as a card with these defaults: `Background = false`, `Side = "Right"`, `Align = "Auto"`, `MinWidth = 0`, `Padding = 0`, `RowGap = 1` and `Overlap = "Swap"`. Set any of them yourself to change it, like `Side = "Left"`.

**Only want the background gone?** `Background = false` on a normal card keeps its layout and place.

### Rows

`Rows` is a list, drawn from top to bottom. Each row is one of these:

| Row | Example |
|---|---|
| One piece of text | `"{name}"` |
| Left and right | `{ "{name}", "{distance}m" }` |
| Left, center and right | `{ "HP", "{health}", "{percent}%" }` |
| Named sides, any you like | `{ Left = "a", Center = "b", Right = "c" }` |
| [Bar](#bars) | `{ Bar = "Health" }` |
| [Buttons](#buttons-in-panels), for panels only | `{ Buttons = { { Text = "Stop", Callback = stop } } }` |
| Divider line | `{ Line = true }`, or `{ Line = "Accent" }` for a color |
| [Your own drawing](#rows-you-draw-yourself) | `{ Height = 30, Build = function(frame, target) end }` |

**Each side** can be text, a number, a function, a table with options, or a list of those placed next to each other:

```lua
Rows = {
	{ "{name}", function(player) return player.AccountAge .. " days" end },
	{
		Left = { { Icon = "heart", Text = "{health}" }, { Icon = "sword", Text = "{tool}" } },
		Right = { Text = "VIP", Color = "Warning", Bold = true },
	},
}
```

Options for a piece of text:

| Option | Type | Default | What it does |
|---|---|---|---|
| `Text` | string, number or function | - | What it says. Can use [shortcuts](#text-shortcuts). An empty text or `nil` takes up no space. |
| `Color` | [color](#colors-in-billboards) | see below | The text and icon color. |
| `Size` | number | `15` for the main text in row 1, `13` elsewhere | Text size. |
| `Bold` | boolean | see below | Bold text. |
| `Font` | string, `Enum.Font` or `Font` | the card's `Font` | `"Regular"`, `"Medium"`, `"Bold"`, `"Heavy"`, `"Mono"`, or any Roblox font. |
| `Icon` | string or number | - | An [icon name](#icons), image id or [Discord emoji](#discord-emojis), before the text. |
| `Image` | string or number | - | Like `Icon`, but keeps its own colors. `"Avatar"` is the player's face. |
| `IconSize` | number | a bit over the text size | Size of the icon or image. |
| `IconColor` | [color](#colors-in-billboards) | the text color | A different color for the icon. |
| `Short` | boolean | `false` | Shortens big numbers from shortcuts and functions: `1,234,567` becomes `1.23M`. |
| `ImageCorner` | number | `0` | Rounds the corners of the icon or image. |
| `RichText` | boolean | `false` | Reads tags like `<b>`. Leave it off for text that players choose, like names. |
| `ShowIf` | flag or function | - | Hides this piece. See [Showing and hiding](#showing-and-hiding-billboards). |

- Row 1 has bold bright text on the left and center, and soft grey on the right. Other rows are the reverse: grey on the left and center, bold accent color on the right.
- `Color`, `Size`, `Bold` and `Font` can also go on the row itself, to set every piece in it.
- `Height` on a row sets its height in pixels.
- `ShowIf` on a row hides the whole row. A row with nothing in it hides by itself.
- `KeepFar = true` on a row keeps it on screen [far away](#size-and-distance), and `KeepFar = false` always hides it there.

### Text shortcuts

Put these in any text. They update by themselves.

| Shortcut | Becomes |
|---|---|
| `{name}` | Display name, or the object's name. |
| `{username}` | Username, or the object's name. |
| `{distance}` | Studs between you and it, as a whole number. |
| `{health}`, `{maxhealth}` | Health numbers. `-` without a humanoid. |
| `{percent}` | Health from `0` to `100`. Add your own `%`. |
| `{tool}` | The tool being held, or `Nothing`. |
| `{team}` | Team name, or `No team`. |
| `{stat:Cash}` | The `Cash` value in the player's `leaderstats`. Any stat name works. `-` if it isn't there. |
| `{gained:Cash}` | How much that stat went up since Nyx first saw it. |
| `{rate:Cash}` | That, per hour. |
| `{session}` | How long your script has been running, like `12:05` or `1:12:05`. |
| `{time}`, `{time:12}` | The clock, like `18:30` or `6:30 PM`. |
| `{fps}`, `{ping}`, `{players}` | Your FPS, your ping in milliseconds, and how many people are in the server. |
| `{attr:Level}` | The `Level` attribute on the player, or on their character. `-` if it isn't there. |

Numbers get commas, so `12146` shows as `12,146`. An unknown shortcut is shown as you typed it.

**Make your own** with `Tokens`. Each one is a value, or a function that gets the target, its character and whatever comes after the colon:

```lua
Nyx:AddPlayerBillboards({
	Tokens = {
		age = function(player) return player.AccountAge end,
		item = function(player, character, name) return player.Backpack:FindFirstChild(name) and "Yes" or "No" end,
	},
	Rows = { { "{name}", "{age} days" }, { "Has key", "{item:Key}" } },
})
```

### Bars

| Option | Type | Default | What it does |
|---|---|---|---|
| `Bar` | `"Health"`, number or function | - | How full it is, from `0` to `1`. `"Health"` follows the target's health. `nil` hides the bar. |
| `Max` | number or function | `1` | The full amount, so `Bar = 30, Max = 60` is half. |
| `Color` | [color](#colors-in-billboards) | accent, or green to red for health | The filled part. |
| `Color2` | [color](#colors-in-billboards) | - | Makes the filled part a gradient. |
| `Track` | [color](#colors-in-billboards) | dark grey | The empty part. |
| `Height` | number | `4` | Pixels. |
| `Corner` | number | fully round | Corner radius. |

### The card's look

| Option | Type | Default | What it does |
|---|---|---|---|
| `Background` | [color](#colors-in-billboards) or `false` | the theme's background | `false` leaves only the text, with a dark edge so it stays readable. |
| `Background2` | [color](#colors-in-billboards) | - | Makes the background a gradient. |
| `GradientRotation` | number | `90` | Direction of the background and outline gradients, in degrees. `0` is left to right. |
| `Transparency` | number | `0.08` | How see-through the background is, from `0` to `1`. |
| `Flat` | boolean | `false` | `true` removes the soft shading at the bottom. |
| `Outline` | [color](#colors-in-billboards) or `false` | the theme's stroke | The line around the card. |
| `Outline2` | [color](#colors-in-billboards) | - | Makes the outline a gradient. |
| `OutlineThickness` | number | `1` | Pixels. |
| `OutlineTransparency` | number | `0.2` | From `0` to `1`. |
| `Corner` | number | `10` | Corner radius. |
| `Padding` | number, `{ x, y }` or `Vector2` | `{ 11, 7 }` | Space inside the edges. |
| `RowGap` | number | `2` | Space between rows. |
| `Align` | string | `"Spread"` | `"Spread"` puts left and right at the two ends. `"Left"`, `"Center"` and `"Right"` put all parts of a row together on that side. `"Auto"` picks the side nearest to the player. A row can have its own: `{ "a", "b", Align = "Center" }`. |
| `ColumnGap` | number | `16` | Smallest space between left and right. |
| `Width` | number | fits the text | A fixed width for the rows. |
| `MinWidth`, `MaxWidth` | number | `90`, `260` | Limits when the width fits the text. Longer text is cut with `...`. |
| `Font` | string, `Enum.Font` or `Font` | the menu's font | For all text on the card. |
| `TextOutline` | boolean or `Color3` | only with no background | A dark edge around the text, or one in your color. |
| `Scale` | number | `1`, or `0.88` on phones | The size of everything up close, from `0.3` to `5`. Far away it [changes](#size-and-distance). |
| `Image` | string, number or function | - | A picture beside the rows: `"Avatar"`, an [icon name](#icons), an image id or a [Discord emoji](#discord-emojis). |
| `ImageSide` | string | `"Left"` | `"Left"` or `"Right"`. |
| `ImageSize` | number | the height of the rows, 24 to 64 | Pixels. |
| `ImageCorner` | number | `7` | Corner radius. |
| `ImageColor` | [color](#colors-in-billboards) | white | Tints the picture. |
| `Fade` | boolean | `true` | `false` turns off the fade in and out and the bar animation. |

### Size and distance

Cards get a little smaller as you move away, but their text never gets too small to read. Far away, a card folds down to one line with no background, so it's easy to see without covering anything. With the default settings, on a normal character:

| Distance from your camera | What you see |
|---|---|
| Up to 40 studs | The whole card, full size. |
| 40 to 120 studs | The whole card, a bit smaller. |
| Over 120 studs | Only the first row and the rows you mark with `KeepFar`, like `Bob 400m`, with text that stays about 11 pixels tall at any distance. |

These distances are shorter for small objects and longer for big ones. Zooming in counts as being closer, so it brings the details back.

**The size:**

| Option | Type | Default | What it does |
|---|---|---|---|
| `MinTextSize` | number or `false` | `11` | Text never gets smaller than this many pixels, unless it already was at full size. Raise it if far text is hard to read. `false` removes the limit. |
| `ScaleWithDistance` | boolean or function | `true` | `false` keeps one size at any distance. A function gets `(distance, target)` and returns the size, where `1` is full size. |
| `FullSizeDistance` | number | worked out from the target's height | The distance in studs where shrinking starts. It's about 40 for a normal character, less for small objects and more for big ones (24 to 160). |
| `ShrinkRate` | number | `0.4` | How fast it shrinks, from `0` to `1`. `1` shrinks exactly as fast as the object does on screen: half as big at twice the distance. |
| `MinScale` | number | - | The smallest it gets, where `1` is full size. Setting it turns off the normal `MinTextSize`. Set both to use whichever is bigger. |
| `MaxScale` | number | `1` | The biggest it gets. Above `1`, cards also grow when you're very close. |

**The far view:**

| Option | Type | Default | What it does |
|---|---|---|---|
| `Far` | table or `false` | one row, no background | How the card looks far away. `false` keeps the whole card at any distance. |
| `FarDistance` | number or function | 3 times `FullSizeDistance` | Where the far view starts, in studs from your camera. A function gets `(target, character)`. |

`Far` can hold **any billboard option**, used only while the card is far away. What you leave out stays the same as up close, except these:

| In `Far` | Default | What it does |
|---|---|---|
| `Rows` | `1` | A number keeps that many of the card's rows, counted from the top. A list of [rows](#rows) shows those instead. `false` keeps them all. |
| `Background` | `false` | `true` keeps the card's background, or give it a color. |
| `Image` | `false` | `true` keeps the card's picture, or give it another [image](#the-cards-look). |

**Which rows stay far away is up to you.** Put `KeepFar = true` on every row you want to keep:

```lua
Nyx:AddPlayerBillboards({
	Rows = {
		{ "{name}", "{distance}m" },
		{ "{tool}", "{health}" },
		{ Text = "${stat:Cash}", Color = "Success", KeepFar = true },
		{ Bar = "Health", KeepFar = true },
	},
})
```

Far away, that shows the name, distance, cash and health bar, and drops the tool. To keep every row, use `Far = { Rows = false }`, or `Far = false` to keep the background too.

The far view can also have rows of its own:

```lua
Nyx:AddPlayerBillboards({
	Rows = {
		{ "{name}", "{distance}m" },
		{ "{tool}", "{health}" },
	},
	FarDistance = 200,
	Far = {
		Rows = {
			{ "{name}", "{distance}m" },
			{ Bar = "Health", Height = 3 },
		},
	},
})
```

`{distance}`, `MaxDistance` and `MinDistance` measure from your character, not from your camera.

### Colors in billboards

Every color option takes any of these:

| Value | Meaning |
|---|---|
| `Color3.fromRGB(...)` | That color. |
| `"Accent"`, `"Accent2"`, `"Success"`, `"Warning"`, `"Danger"`, `"Text"`, `"SubText"`, `"Muted"`, `"Stroke"`, `"Background"` | A [theme](#themes) color. Changes with the theme. |
| `"Theme"`, a theme's name like `"Nebula"`, `"Rainbow"`, `"#ff8855"`, a list of colors | A [text color](#text-colors). Gradients only show on text. On anything else, like a bar, you get the color in the middle. |
| `"Team"` | The player's team color. The normal color if they have no team. |
| `"Health"` | Green when full, yellow at half, red when empty. |
| A function | Gets the target and its character, and returns any of the above. |

### Showing and hiding billboards

| Option | Type | Default | What it does |
|---|---|---|---|
| `Visible` | boolean | `true` | `false` starts hidden. |
| `ShowIf` | flag or function | - | A flag rule like in [Show and hide elements](#show-and-hide-elements), such as `ShowIf = "Esp"`. A function gets `(flags, target, character)`. |
| `MaxDistance` | number or function | no limit | Hides cards further away than this, in studs. |
| `MinDistance` | number or function | no limit | Hides cards closer than this. |
| `Filter` | function | - | Gets `(target, character)`. Return `true` to show the card. |
| `WaitForKey` | boolean | `true` | Stays hidden during the startup animation, on your key screen and in unsupported games. `false` shows it anyway. |
| `Update` | number | `0.1` | Seconds between updates. The smallest is `0.03`. The card itself always follows smoothly. |

Only for `AddPlayerBillboards`:

| Option | Type | Default | What it does |
|---|---|---|---|
| `Team` | string | `"All"` | `"All"`, `"Enemies"` or `"Allies"`. Someone with no team counts as an enemy. |
| `IncludeSelf` | boolean | `false` | `true` gives you a card too. |
| `Each` | function | - | Gets a player and returns options for only their card. |

This connects cards to your menu, with no callbacks needed:

```lua
Section:AddToggle({ Name = "Player cards", Flag = "Cards" })
Section:AddDropdown({ Name = "Side", Options = { "Top", "Bottom", "Left", "Right" }, Default = "Top", Flag = "Side" })
Section:AddSlider({ Name = "Distance", Min = 50, Max = 2000, Default = 500, Flag = "Range" })

Nyx:AddPlayerBillboards({
	ShowIf = "Cards",
	Side = function() return Nyx.Flags.Side end,
	MaxDistance = function() return Nyx.Flags.Range end,
	Each = function(player)
		if player.Name == "MyFriend" then
			return { Outline = "Success", Rows = { { "{name}", "Friend" } } }
		end
	end,
})
```

### Rows you draw yourself

For anything the other rows can't do. You get an empty `Frame` as wide as the card:

| Option | Type | Default | What it does |
|---|---|---|---|
| `Build` | function | - | Runs once, with `(frame, target, card)`. Put anything you like in the frame. |
| `Update` | function | - | Runs on every update, with `(frame, target, character)`. Return `false` to hide the row, or a number to change its height. |
| `Height` | number | `20` | Pixels, times `Scale`. |
| `Width` | number | - | Makes the card at least this wide. |

`Build` runs again if the card's options or rows change, and when the card switches to or from its [far view](#size-and-distance), because the rows are made again.

### Changing billboards later

`AddBillboard` returns a card and `AddPlayerBillboards` returns a group.

| Method | On | What it does |
|---|---|---|
| `:Set(options)` | both | Changes any options, and keeps the rest: `card:Set({ Scale = 1.5, Outline = "Danger" })`. |
| `:SetRows(rows)`, `:SetSide(side)`, `:SetVisible(on)` | both | Shorter ways to change one thing. |
| `:Refresh()` | both | Updates now instead of at the next update. |
| `:Destroy()` | both | Removes it for good. A group also stops watching for new players. |
| `:SetRow(number, row)` | card | Changes one row, or adds one after the last. `nil` removes it. |
| `:SetTarget(target)` | card | Follows something else. |
| `:Clear(name, ...)` | card | Puts options back to their defaults: `card:Clear("MaxDistance", "Outline")`. |
| `:Get(player)` | group | That player's card, or `nil`. |

| Field | On | What it is |
|---|---|---|
| `Shown` | card | `true` while it's showing. |
| `Target` | card | The player or object it's following now. |
| `Gui`, `Card` | card | The `BillboardGui` and the card's `Frame`, if you want to add to them. |
| `Options` | both | The options in use. Change them with `:Set`. |
| `Cards` | group | Every card, by player. |
| `Destroyed` | both | `true` after `:Destroy()`. |

Three more options run your own code: `OnShow(target, card)`, `OnHide(target, card)` and `OnUpdate(target, card, character)`. In `OnHide`, the target can be `nil`.

### Defaults for every billboard

`Nyx.BillboardDefaults` holds options for every card you make after setting it. Options on a card itself win.

```lua
Nyx.BillboardDefaults = { ShrinkRate = 0.7, MinScale = 0.2, MaxDistance = 1000, Corner = 4 }
```

### Billboard tips

- **It covers the game's own name tag.** Use the [list style](#list-style), move the card with `Offset = 1`, or put it on another side.
- **Big crowds?** Cards stack up when many people stand together. Use fewer rows, lower `MaxMove`, or set `Overlap = "Hide"`. See [When players stand close together](#when-players-stand-close-together).
- **Hard to read from far away?** Raise `MinTextSize`, for example to `14`.
- **Nobody shows up far away?** Many games only load the players near you. A card can't show for someone your game hasn't loaded.
- **Lots of players?** Set `MaxDistance`, or raise `Update` to `0.25`.
- **Functions run on every update for every card,** so keep them quick. If one errors, that card keeps its last text and the error goes to the console once. See [Errors and debugging](#errors-and-debugging).

## User icons

An icon over the head of everyone who uses your script, that all of them can see. Each person can pick their own, or you can choose one for everybody.

```lua
local Icons = Nyx:AddUserIcons({
	Id = "my-script",
	Server = "https://your-worker.your-name.workers.dev",
	Icons = { "crown", "star", "flame", Fire = 1234567890 },
	Icon = "star",
	Custom = true,
})

Section:AddIconPicker({ Name = "Your icon", For = Icons, Flag = "MyIcon" })
```

**Why it needs a server.** Roblox doesn't let one player's script send anything to another player's script. So each copy tells a small web server which icon it wears, and asks who else is here. The server is yours: you make it once, for free, with one button. See [Your own server](#your-own-server).

Without `Server` everything still works, but people only see their own icon.

**Want to see it all together?** [`examples/icons.lua`](examples/icons.lua) is a full menu with a picker, a sharing switch and size settings.

### User icon options

| Option | Type | Default | What it does |
|---|---|---|---|
| `Server` | string | - | The address of [your server](#your-own-server). |
| `Id` | string | `"main"` | Your script's name. People see each other when both `Server` and `Id` are the same, so give each of your scripts its own. Up to 60 letters. |
| `Icon` | icon | none | The icon everyone starts with. Leave out the picker, and it's the only one. |
| `Icons` | table | 12 starter icons | The icons people can choose from. See below. |
| `Custom` | boolean | `false` | `true` lets people use any Roblox image by its ID, and shows images others picked that way. |
| `Size` | number | `24` | Size of the icon in pixels. |
| `Color` | color or gradient | `"Accent"` | Color of the library's own icons. Images keep their colors. |
| `Look`, `Shape`, `Outline`, `Glow` and more | | | [How the icons look](#how-icons-look). |
| `ShowSelf` | boolean | `true` | `false` hides your own icon on your own screen. Others still see it. |
| `Sharing` | boolean | `true` | `false` starts with your icon kept to yourself. |
| `Show` | boolean | `true` | `false` draws nothing over heads, for when you only want the icons [in your own cards](#icons-inside-your-own-cards). |
| `Filter` | function | - | `(player, icon)`. Return `false` to not show that player's icon. |
| `Each` | function | - | `(player, icon)`. Return a table with `Size`, `Look` or any other option for only that player. |
| `Update` | number | `30` | Seconds between updates while others with an icon are around, from 10 to 120. When you're the only one it takes twice as long. The server can [slow it down](#when-your-script-gets-busy) when many people are on. |
| `OnChange` | function | - | `(player, icon)`. Runs when someone's icon appears, changes or goes away. `icon` is `nil` when it's gone. |
| `OnStatus` | function | - | `(status, error)`. Runs when the connection changes. |
| `Send` | function | - | Use [something else than the server](#sharing-icons-another-way). |

Every icon is a [billboard](#billboards), so billboard options work too, like `Side`, `Offset`, `MaxDistance`, `ShowIf` and `Rows`. The defaults make a small round medal above the head, in the icon's own color.

**The `Icons` list** can mix these:

| In the list | Example |
|---|---|
| A name from the [library's icons](#icons) | `"crown"` |
| A Roblox image ID | `1234567890` |
| Your own name for an image | `Fire = 1234567890` |
| A [Discord emoji](#discord-emojis) | `"<:fire:123456789012345678>"` |
| A table with a name, a color or a [whole look](#how-icons-look) | `{ Name = "Vip", Icon = "gem", Look = "Galaxy" }` |

The names are what gets shared, so everyone needs the same list. If someone still runs an older version of your script without an icon, they don't see that one.

### Discord emojis

Your own emojis from Discord work as pictures in the game: the ones of your bot and the ones of your Discord server.

```lua
Nyx:AddUserIcons({
	Id = "my-script",
	Server = "https://your-worker.your-name.workers.dev",
	Icon = "<:fire:123456789012345678>",
	Icons = { "<:fire:123456789012345678>", "<a:crown:234567890123456789>", "star" },
})
```

**To get an emoji's code,** type a backslash in front of it in Discord, like `\:fire:`, and send it. Copy what appears. A link to the emoji works too. For your bot's emojis, open your bot on the Discord Developer Portal, go to **Emojis** and copy the code there. [The Nyx app](#the-nyx-app) lists your bot's and your server's emojis for you.

They work in [user icons](#user-icons), the [icon picker](#icon-picker), and as `Icon` or `Image` on [billboards](#billboards) over players and objects, panels, lists and bars.

- **They don't move.** Roblox shows the first picture of an animated emoji. The badge around it can still [move](#how-icons-look).
- **The executor has to be able to show its own files** (`writefile` and `getcustomasset`). On others, people see a smiley instead.
- **Each player's device gets the picture from Discord once** and keeps it in the script's `emojis` folder. Discord sees their IP address then, like when they open Discord.
- **People can only wear emojis from your list.** `Custom = true` lets them paste Roblox images, which Roblox checks, but not any emoji from anywhere.
- **If you delete the emoji on Discord,** new players see the smiley.

### How icons look

Pick a ready-made `Look` and a `Shape`, and change whatever you like on top:

```lua
Nyx:AddUserIcons({
	Icon = "crown",
	Look = "Gold",
	Shape = "Hexagon",
	Outline = { Color3.fromRGB(255, 80, 160), Color3.fromRGB(120, 90, 255) },   -- your own gradient
	OutlineThickness = 3,
	Animate = "Spin",
})
```

**Looks.** `Medal`, `Solid`, `Sticker`, `Glass`, `Neon`, `Light`, `Minimal` and `Classic` use the icon's own `Color`. `Gold`, `Silver`, `Bronze`, `Ice`, `Fire`, `Toxic`, `Galaxy`, `Rainbow` and `Dark` bring their own colors. `Classic` is the plain dark circle from before version 2.24. `Nyx.IconLooks` lists them all.

**Shapes.** `Circle`, `Rounded`, `Square`, `Diamond`, `Hexagon`, `Octagon`, `Shield`, `Star`, `Seal` and `Heart`, or the ID of an image to use as the shape (a white one with a clear background, so it can be colored). `Nyx.IconShapes` lists them.

| Option | Type | With `Medal` | What it does |
|---|---|---|---|
| `Look` | string | `"Medal"` | The look to start from. Capitals don't matter. |
| `Shape` | string or image ID | `"Circle"` | The badge's shape. |
| `Color` | color or gradient | `"Accent"` | The icon's color. Most looks build the rest of the badge from it. |
| `IconColor` | color or gradient | light to `Color` | Only the icon itself, when it should differ from the badge. |
| `Background` | color, gradient or `false` | dark shade of `Color` | The inside. `false` leaves only the picture. |
| `GradientRotation` | number | `90` | Direction of the inside's gradient, in degrees. `0` is left to right, `90` is top to bottom. |
| `Transparency` | number | `0` | How see-through the inside is, from 0 to 1. |
| `Outline` | color, gradient or `false` | light to dark `Color` | The edge around it. `false` for none. |
| `OutlineThickness` | number | `2` | Its thickness in pixels. |
| `OutlineRotation` | number | `60` | Direction of its gradient. |
| `OutlineTransparency` | number | `0` | How see-through it is. |
| `Ring` | color, gradient or `false` | nearly black | A thin second line inside the outline. |
| `RingThickness` | number | `1` | Its thickness in pixels. |
| `Glow` | color, `true` or `false` | `Color` | A soft light behind it. `true` uses the icon's color. |
| `GlowStrength` | number | `0.35` | How bright, from 0 to 1. |
| `GlowSize` | number | `1` | How far it reaches. `2` is twice as far. |
| `Shadow` | number | `0.45` | The dark edge under the badge, from 0 (none) to 1. |
| `Shine` | number | `0.1` | Light on the upper half, from 0 to 1. |
| `IconShadow` | number | `0.5` | The small shadow under the icon, from 0 to 1. |
| `Padding` | number | `8` | Space between the icon and the edge. |
| `Corner` | number | - | Corner size in pixels for `Circle`, `Rounded`, `Square` and `Diamond`. On its own it gives a rounded square. |
| `Fill` | boolean | `true` | Pictures that people picked by image ID fill the badge. `false` keeps them at `Size`. |
| `Animate` | string or list | `"None"` | `"Spin"` turns the outline's gradient, `"Pulse"` breathes the glow, `"Float"` moves it up and down, `"Shimmer"` runs a shine over it. A list does several: `{ "Spin", "Float" }`. |
| `Speed` | number | `1` | How fast it's animated. |

- **Colors** can be a `Color3`, a [theme color](#themes) like `"Accent"`, or `"Icon"` for the icon's own color.
- **Gradients** are a list of colors: `{ "Accent", "Accent2" }`, or `{ red, yellow, green }`. To say where each color sits, use `{ { 0, red }, { 0.2, yellow }, { 1, green } }`. A `ColorSequence` works too. The older `Outline2` and `Background2` still add a second color.
- `Hexagon`, `Octagon`, `Shield`, `Star`, `Seal`, `Heart` and image shapes are always solid, so `Transparency` and `OutlineTransparency` do nothing there.
- `Glow` stays round, whatever the shape is.
- With [Reduce motion](#nyxconfigure) on, nothing is animated.

**A look for one icon.** Every option in the table also works inside the `Icons` list. Everyone whose script has the same list sees it:

```lua
Icons = {
	"star", "heart",
	Vip = { Icon = "gem", Look = "Galaxy", Shape = "Star" },
	Owner = { Icon = "crown", Look = "Gold", Shape = "Shield", Size = 30, Animate = "Shimmer" },
}
```

**A look for one player.** Return the options from `Each`:

```lua
Each = function(player, icon)
	if player:IsFriendsWith(game.Players.LocalPlayer.UserId) then return { Look = "Ice" } end
end
```

An icon's own options win over the ones for all icons, and `Each` wins over both. With your own `Rows` the badge is replaced by a normal [billboard card](#the-cards-look), and these options do nothing.

### What gets sent

| Sent to your server | What it is |
|---|---|
| Your script's `Id` | So your scripts stay apart. |
| The icon | Its name, or `#` and the image ID. |
| Two scrambled codes | One for the game server and one for the player, made with SHA-256. Scripts in the same game server can match them to players. Usernames, user IDs and the game are never sent. |
| A random key | So nobody else can change your icon while you're using it. |

Like every website, the server's host also sees the IP address a request comes from.

- **Tell your users,** and give them a switch. `Icons:SetSharing(false)` stops sharing their icon.
- **An icon shows that someone uses your script.** Anyone who runs the same script can see it, including a moderator.
- **Icons aren't proof.** Someone who changes your script can send any icon, so don't use them to decide who's an owner or who paid. See the next part.

### Icons only some people may wear

`Filter` decides what your users see, whatever someone else sends:

```lua
local OWNERS = { [123456] = true }

local Icons = Nyx:AddUserIcons({
	Id = "my-script",
	Server = "https://your-worker.your-name.workers.dev",
	Icons = { "star", "heart", Owner = { Icon = "crown", Color = Color3.fromRGB(255, 200, 60) } },
	Filter = function(player, icon)
		return icon ~= "Owner" or OWNERS[player.UserId] == true
	end,
})

if OWNERS[game:GetService("Players").LocalPlayer.UserId] then Icons:SetIcon("Owner") end
```

### Changing user icons later

| Method | What it does |
|---|---|
| `Icons:SetIcon(icon)` | Changes your own icon: a name, an image ID, or `false` for none. Pickers follow. |
| `Icons:GetIcon(player)` | That player's icon, or `nil`. Without a player it's your own. |
| `Icons:GetUsers()` | A list of the players in this server who wear an icon, you included. |
| `Icons:SetSharing(on)` | `false` stops others from seeing yours. You keep seeing theirs. |
| `Icons:SetVisible(on)` | `false` hides every icon on your own screen. |
| `Icons:Set(options)` | Changes any option, like `{ Look = "Neon", Size = 32 }`. The others stay as they are. |
| `Icons:Clear(names...)` | Puts options about how icons look or where they sit back to their defaults, like `Icons:Clear("Outline", "Glow")`. |
| `Icons:Sync()` | Asks the server again now, at most once every 3 seconds. |
| `Icons:Destroy()` | Removes all icons and tells the server you're gone. |

| Field | What it holds |
|---|---|
| `Icons.Status` | `"Local"` (no server, or not started yet), `"Connecting"`, `"Online"` or `"Offline"`. |
| `Icons.Error` | Why it's offline, as text. `nil` when all is well. |
| `Icons.Users` | A table of player to icon. |

It waits until the [key system](#key-system) lets someone in. If the server can't be reached, icons that already show stay, and it tries again less and less often, at most every 5 minutes. `Nyx:Unload()` removes everything.

### Icons inside your own cards

`Image = "UserIcon"` in any [billboard row](#rows) shows the icon of the player that card belongs to, and nothing if they have none:

```lua
Nyx:AddUserIcons({ Id = "my-script", Server = "https://your-worker.your-name.workers.dev", Show = false })

Nyx:AddPlayerBillboards({
	Rows = {
		{ { { Image = "UserIcon" }, "{name}" }, "{distance}m" },
	},
})
```

### Sharing icons another way

Already have a server, or don't want to use Cloudflare? Any web server works if it answers the same way. It gets a `POST` with this JSON:

```json
{ "v": 1, "script": "my-script", "room": "32 letters", "me": "32 letters", "key": "random text", "icon": "crown" }
```

and answers with everyone in that `room`, by their `me` code:

```json
{ "users": { "32 letters": "crown", "32 other letters": "#1234567890" } }
```

Add `"wait": 60` to the answer to make that script wait at least that many seconds before it asks again, up to 900.

An empty `icon` means that person isn't wearing one. To not use the web at all, give a `Send` function. It gets the same table, and returns the answer as a table:

```lua
Nyx:AddUserIcons({
	Send = function(mine)
		return { users = MyOwnWay(mine) }
	end,
})
```

### User icon tips

- **Nobody sees each other?** Check `Icons.Status` and `Icons.Error`. Both people need the same `Server` and `Id`, and have to be in the same game server.
- **It can take up to a minute** before a new person's icon shows, or longer when [many people are on](#when-your-script-gets-busy).
- **The executor needs web requests.** Without a `request` function, people only see their own icon.
- **An image doesn't show?** Roblox only shows images that passed its moderation.
- **Roblox's own name tag** sits above the head too. Raise `Offset` if they overlap.

## Panels

A panel is a small box that stays on screen, like session stats, cash per hour or a farm timer. People can drag it anywhere and click its title to fold it away.

```lua
Nyx:AddPanel({
	Title = "Session",
	Icon = "timer",
	Rows = {
		{ "Cash", "${stat:Cash}" },
		{ "Per hour", { Text = "${rate:Cash}", Color = "Success", Short = true } },
		{ "Playing for", "{session}" },
	},
})
```

Panels use the same rows as billboards, so everything in [Rows](#rows), [Text shortcuts](#text-shortcuts), [Bars](#bars), [The card's look](#the-cards-look) and [Colors in billboards](#colors-in-billboards) works here too. This section covers what's different.

The [target card](#target-card) and [live lists](#live-lists) are panels as well, and take every option here.

### Panel options

| Option | Type | Default | What it does |
|---|---|---|---|
| `Title` | string or function | - | The heading. Without one, the panel starts at its first row and can't be folded. |
| `Icon` | string or number | - | An [icon name](#icons) or image id before the title. |
| `TitleRight` | text, table or list | - | Something on the right of the title, like `"{fps} FPS"`. Takes the same things as a side of a row. |
| `TitleColor`, `TitleSize` | [color](#colors-in-billboards), number | text color, `13` | The look of the title. |
| `Rows` | table | your name and play time | See [Rows](#rows). |
| `Position` | string, `UDim2` or `Vector2` | `"Right"` | `"TopLeft"`, `"Top"`, `"TopRight"`, `"Left"`, `"Center"`, `"Right"`, `"BottomLeft"`, `"Bottom"` or `"BottomRight"`. Panels in the same spot stack neatly, and keep clear of the floating button, the [watermark](#watermark) and the [keybind list](#keybind-list). A `UDim2` or `Vector2` puts the top left corner exactly there. |
| `Draggable` | boolean | `true` | `false` keeps it in place. |
| `Collapsible` | boolean | `true` | `false` stops clicks on the title from folding it. |
| `Collapsed` | boolean | `false` | `true` starts folded. |
| `Flag` | string | - | Saves where it was dragged, and whether it's folded, with your [configs](#configs). |
| `Target` | see [What it attaches to](#what-it-attaches-to) | you | Who `{name}`, `{health}`, `{stat:...}` and the others are about. |
| `MinWidth`, `MaxWidth` | number | `150`, `320` | Limits when the width fits the text. |
| `Padding` | number, `{ x, y }` or `Vector2` | `{ 12, 10 }` | Space inside the edges. |
| `Update` | number | `0.2` | Seconds between updates. |
| `Visible`, `ShowIf`, `Filter` | | | Same as [billboards](#showing-and-hiding-billboards). |
| `OnMove` | function | - | Runs with `(position, panel)` after a drag. |
| `OnCollapse` | function | - | Runs with `(folded, panel)`. |
| `OnShow`, `OnHide`, `OnUpdate` | function | - | Same as [billboards](#changing-billboards-later). |

Billboard options about the game world do nothing on a panel: `Side`, `Gap`, `Offset`, `Nudge`, `AlwaysOnTop`, `MaxDistance`, `MinDistance` and [size and distance](#size-and-distance).

A panel always stays fully on screen, also when the window is resized or a phone is turned.

### Buttons in panels

A row can be made of buttons. They share the width equally.

```lua
Nyx:AddPanel({
	Title = "Auto farm",
	Icon = "zap",
	Rows = {
		{ "Wave {wave}", "{done}%" },
		{ Bar = function() return Done / 100 end, Color = "Accent", Color2 = "Accent2", Height = 6 },
		{ Buttons = {
			{ Text = "Pause", Icon = "pause", Primary = true, Callback = function() Paused = not Paused end },
			{ Text = "Stop", Danger = true, Callback = function() Running = false end },
		} },
	},
	Tokens = {
		wave = function() return Wave end,
		done = function() return Done end,
	},
})
```

| Option | Type | Default | What it does |
|---|---|---|---|
| `Text` | string or function | - | The label. Can use [shortcuts](#text-shortcuts). |
| `Callback` | function | - | Runs with `(target, character)` when clicked. |
| `Icon`, `Image`, `IconSize` | | - | A picture before the label. Leave out `Text` for only an icon. |
| `Primary` | boolean | `false` | Fills the button with the accent color. |
| `Danger` | boolean | `false` | Fills it with red. |
| `Color`, `TextColor` | [color](#colors-in-billboards) | dark, and one that's easy to read on it | Your own colors. |
| `Size`, `Font`, `Corner` | | `12`, bold, `7` | Text size, font and corner radius. |
| `ShowIf` | flag or function | - | Hides the button. The others fill the space. |

`Height` on the row sets how tall the buttons are. It's `28` if you leave it out.

**Any row can be clicked too.** Give it `OnClick`:

```lua
{ "Kills", "{stat:Kills}", OnClick = function(target, character) print("clicked") end }
```

Buttons and `OnClick` only work on screen: in panels, target cards and lists. Billboards show them, but can't be clicked.

### Changing panels later

Panels have the same methods as a [billboard card](#changing-billboards-later): `:Set`, `:SetRows`, `:SetRow`, `:SetVisible`, `:SetTarget`, `:Refresh`, `:Clear` and `:Destroy`. They also have:

| Method | What it does |
|---|---|
| `:SetPosition(position)` | Moves it. Takes the same values as `Position`. |
| `:SetCollapsed(folded)` | Folds or opens it. |

| Field | What it is |
|---|---|
| `Shown` | `true` while it's on screen. |
| `Collapsed` | `true` while it's folded. |
| `Card`, `Gui` | The panel's `Frame` and the `ScreenGui` it's in. |
| `Options` | The options in use. Change them with `:Set`. |

`SetRow` counts your own rows, so row 1 is the first one under the title.

`Nyx.PanelDefaults` holds options for every panel you make after setting it, like [`Nyx.BillboardDefaults`](#defaults-for-every-billboard).

### Panel tips

- **To save the position,** give it a `Flag` and make the panel before you load a config.
- **Panels wait for your key system.** Panels, billboards and everything else on screen stay hidden during the startup animation, on the key screen and in unsupported games. `WaitForKey = false` shows one anyway.
- **Panels go away with the menu** when it's closed for good, and stay when it's minimized. To show one only while the menu is open, use `ShowIf = function() return Window.Visible end`.

## Target card

A target card is a bigger [panel](#panels) about one player or object: their picture, name, distance, team, health and what they're holding. It follows whoever you tell it to, or picks someone by itself.

```lua
Section:AddPlayerDropdown({ Name = "Player", Flag = "Selected" })

Nyx:AddTargetCard({
	From = "Selected",
	Empty = "Pick a player",
	Stats = { "Cash", "Kills" },
	Buttons = {
		{ Text = "Copy name", Icon = "copy", Callback = function(player) setclipboard(player.Name) end },
	},
})
```

That card follows the player dropdown, and says "Pick a player" until someone is chosen.

It takes **every [panel](#panels) option** too, like `Title`, `Icon`, `Position`, `Flag` to remember where it was dragged, `ShowIf`, `Scale` and all the colors. It starts at the top center instead of the right.

`Nyx:AddTargetCard()` with no options shows the nearest player. `Nyx:AddTargetCard(player)` shows that one.

### Who the card shows

Nyx uses the first of these that you set:

| Option | Type | Who it shows |
|---|---|---|
| `Target` | player, object, username or function | Exactly that one. Takes everything a [billboard's `Target`](#what-it-attaches-to) takes. A function runs on every update. |
| `Pick` | string, function or `false` | Someone chosen automatically. See below. |
| `From` | flag name, or an element | Whoever is selected in that [player dropdown](#player-dropdown). Any flag that holds a username or a player works. |
| none of them | | The nearest player, like `Pick = "Nearest"`. |

| `Pick` | Chooses |
|---|---|
| `"Nearest"` | The closest one to your character. |
| `"Mouse"` | The closest one to your mouse, on screen. |
| `"Crosshair"` | The closest one to the middle of the screen. Best for phones. |
| A function | Gets a list of everyone who qualifies, nearest first. Return one of them, or `nil` for nobody. |
| `false` | Nobody, until you call `card:Lock(player)`. |

**A dropdown with `Multi = true`** shows the first selected player who's there. Add `Pick` to choose between the selected ones, such as `From = "Selected", Pick = "Nearest"`.

These narrow down who can be shown:

| Option | Type | Default | What it does |
|---|---|---|---|
| `Range` | number or function | no limit | Only targets within this many studs of your character. |
| `Team` | string | `"All"` | `"All"`, `"Enemies"` or `"Allies"`. Someone with no team counts as an enemy. Objects always pass. |
| `Filter` | function | - | Gets `(target, character)`. Return `true` to allow it. |

And these are only for `Pick`:

| Option | Type | Default | What it does |
|---|---|---|---|
| `Among` | folder, list or function | every player | Pick from these instead, like `Among = workspace.Enemies` for everything inside that folder. A function returns a folder or a list. Not used together with `From`. |
| `Radius` | number or function | `200` | For `"Mouse"` and `"Crosshair"`: how close it has to be on screen, in pixels. |
| `Hold` | number | `0.3` | Seconds someone new has to stay the best choice before the card switches to them, so it doesn't flicker between two people. |
| `KeepLast` | boolean | `false` | `true` keeps showing the last target when nobody is near the mouse or crosshair. |
| `IncludeSelf` | boolean | `false` | `true` lets it pick you. |
| `IncludeDead` | boolean | `false` | `true` lets it pick targets with no health left. |

**When there's nobody to show,** the card hides. Set `Empty` to show something instead: a text, or a whole [row](#rows) like `Empty = { "Nobody", "yet" }`. Everything else on the card except the title is hidden meanwhile.

A chosen player who respawns stays on the card, with "Respawning" in place of the distance. If the target leaves or is destroyed, the card goes empty but isn't removed.

### What's on the card

| Option | Type | Default | What it does |
|---|---|---|---|
| `Hide` | string or list | - | Leaves parts out: `"Avatar"`, `"Name"`, `"Distance"`, `"Username"`, `"Team"`, `"Health"`, `"Tool"`. |
| `More` | list of [rows](#rows) | - | Your own rows, under the normal ones. |
| `Stats` | list | - | A line for each `leaderstats` value. See below. |
| `Buttons` | list | - | Buttons at the bottom, made like the [buttons in a panel](#buttons-in-panels). `Callback` gets `(target, character)` of whoever is on the card when it's pressed. |
| `ButtonsPerRow` | number | `3` | How many buttons fit next to each other, from `1` to `8`. |
| `ButtonHeight` | number | `28` | Pixels. |
| `Rows` | list of [rows](#rows) | - | Replaces the normal content with your own. `More`, `Stats` and `Buttons` are still added under it. |
| `Image` | string, number or `false` | `"Avatar"` | The picture. `false` removes it. With your own `Rows` there's no picture unless you set one. |
| `ImageSize` | number | `58` | Pixels. |
| `ImageSide` | string | `"Left"` | `"Left"` or `"Right"`. |
| `Transition` | boolean | `true` | `false` turns off the short fade when the target changes. |

Team, username, health and tool only show for targets that have them, so an object just gets its name and distance.

Each entry in `Stats` is a name, or a table:

| Option | Type | Default | What it does |
|---|---|---|---|
| `Stat` | string | needed | The name in `leaderstats`. Shows `-` if the player doesn't have it. |
| `Text` | string | the stat's name | The label on the left. |
| `Before`, `After` | string | - | Added around the number, like `Before = "$"`. |
| `Short` | boolean | `false` | `true` turns `1,250,000` into `1.25M`. |
| `Color` | [color](#colors-in-billboards) | accent | The number's color. |
| `Icon`, `IconColor` | icon, [color](#colors-in-billboards) | - | An icon before the label. |
| `ShowIf` | flag or function | - | Hides the line. |

```lua
Stats = { "Kills", { Stat = "Cash", Text = "Money", Before = "$", Short = true, Icon = "coins", Color = "Success" } }
```

### Locking and changing the target

A target card has every [panel](#panels) method, and these:

| Method | Returns | What it does |
|---|---|---|
| `card:Lock(target)` | `true` or `false` | Stays on that player or object, whatever the other options say. Takes a player, an object or a username. With nothing, it locks whoever is on the card now. |
| `card:Unlock()` | - | Goes back to choosing. Happens by itself when the locked target leaves or is destroyed. |
| `card:SetTarget(target)` | - | Same as the `Target` option. `card:SetTarget(nil)` goes back to `Pick` or `From`. |

| Field | What it is |
|---|---|
| `card.Target` | Who is on the card now, or `nil`. |
| `card.Locked` | The locked target, or `nil`. |

Use `card.Target` to read the target. `card.Options.Target` and `card.Options.Filter` are used by Nyx itself.

`OnTarget(new, old, card)` runs when the target changes. Either one can be `nil`. It keeps running while the card is hidden with `Visible` or `ShowIf`, and starts after the key screen.

```lua
local card = Nyx:AddTargetCard({
	Pick = "Mouse",
	KeepLast = true,
	OnTarget = function(new) print("Looking at", new and new.Name or "nobody") end,
})
Section:AddKeybind({ Name = "Lock target", Default = "T", Mode = "Toggle", Callback = function(on)
	if on then card:Lock() else card:Unlock() end
end })
```

`Nyx.TargetDefaults` holds options for every target card you make after setting it. `Nyx.PanelDefaults` applies to them too, and options on the card itself win.

- **Functions with `Empty`:** while there's no target, functions for things like `Outline`, `ShowIf` and `OnUpdate` get `nil` as the target.
- **It only shows information.** Nyx doesn't move your camera, mouse or character.

## Live lists

A live list is a [panel](#panels) with one line per item. It fills, sorts and updates itself, and lines slide when the order changes. Use it for leaderboards, nearby players, items on the ground, and boss or spawn timers.

```lua
Nyx:AddList({
	Title = "Richest",
	Icon = "trophy",
	Sort = "stat:Cash",
	Max = 5,
})
```

That's a full leaderboard: every player, ranked by the `Cash` in their `leaderstats`, with your own line highlighted. `Nyx:AddList()` with no options lists the players nearest to you.

It takes **every [panel](#panels) option** too, like `Title`, `Icon`, `Position`, `Flag` to remember where it was dragged, `ShowIf`, `Scale` and all the colors. Three of them differ: `Filter` is about the items, `MinWidth` starts at `190` and `MaxWidth` at `340`.

### What a list shows

| Option | Type | Default | What it does |
|---|---|---|---|
| `Items` | see below | `"Players"` | What to list. |
| `Max` | number, function or `false` | `8` | The most lines at once. `false` shows them all. |
| `Filter` | function | - | Gets `(item, character)`. Return `true` to list it. |
| `Range` | number or function | no limit | Only items within this many studs of your character. Items without a position are left out. |
| `Team` | string | `"All"` | `"All"`, `"Enemies"` or `"Allies"`. Someone with no team counts as an enemy. Only for players. |
| `IncludeSelf` | boolean | `true` | `false` leaves you out of a player list. |

| `Items` | Lists |
|---|---|
| `"Players"` | Everyone in the server. |
| An object, like `workspace.Drops` | Everything directly inside it. |
| A table | Its entries: your own tables, players, objects, or plain text. You can change the table whenever you want and the list follows. |
| A function | Runs a few times a second and returns any table like that. |

**Your own tables** look like `{ Name = "Dragon", Level = 40 }`. The names inside are up to you. Two of them mean something to Nyx:

- `Name` is the text of the line if you don't set `Row`.
- `Target` ties the entry to a player, a username, an object, a `Vector3` or a `CFrame`. Then `Range`, `{distance}` and sorting by distance work. With a player or an object, so do `{health}`, `{stat:Cash}` and the rest.

### Lines in a list

| Option | Type | Default | What it does |
|---|---|---|---|
| `Row` | [row](#rows) or function | see below | One row for every item. |
| `ItemRows` | list of [rows](#rows) or function | - | Several rows for every item, [bars](#bars) and [buttons](#buttons-in-panels) included. Used instead of `Row`. |
| `Gap` | number | `0` | Pixels between items. |
| `Highlight` | [color](#colors-in-billboards), function or `false` | accent | Colors the background of your own line. A function gets `(item, character)` for every item and returns a color, or `nil` for none. |
| `Rows` | list of [rows](#rows) | - | Your own rows above the list. |
| `Footer` | list of [rows](#rows) | - | Your own rows under the list. |
| `More` | text, [row](#rows) or `false` | `"+{more} more"` | Shown when there are more items than `Max`. |
| `Empty` | text, [row](#rows) or `false` | `"Nobody here"` or `"Nothing here yet"` | Shown when there are no items. `false` hides the whole panel until there are. |

**Without `Row`,** a line shows the name on the left. On the right it shows what you sort by, with the place in front of the name. Without a sort, or when sorting by distance or name, players and objects show their distance. Your own tables show their `Value`, a countdown to `Ends`, or their distance, whichever they have.

Every function in `Row` and `ItemRows` gets `(item, character)`, and so do a button's `Callback` and a row's `OnClick`. For your own tables, `character` is the one from `Target`, or `nil`.

```lua
Nyx:AddList({
	Title = "Drops",
	Items = {
		{ Name = "Ruby", Rarity = "Rare" },
		{ Name = "Old boot", Rarity = "Junk" },
	},
	Row = { "{name}", { Text = "{Rarity}", Color = function(item) return item.Rarity == "Rare" and "Warning" or "Muted" end } },
})
```

`Row` and `ItemRows` can also be a function that returns the rows, for items that need a different layout. It runs when a line is made, not on every update.

### Shortcuts in lists

All [text shortcuts](#text-shortcuts) work and are about the item of that line. These are extra:

| Shortcut | Becomes |
|---|---|
| `{Rarity}` | That field of your own table. Any name works, capitals don't matter, and a function is called with the item. `-` if it isn't there. |
| `{rank}` | The place in the list, starting at `1`. |
| `{countdown:Ends}` | Time left until `Ends`, like `4:05` or `1:04:05`. Then `Ready`. |
| `{score}` | The value the item was sorted by. |
| `{count}`, `{shown}`, `{more}` | How many items there are, how many are on screen, and the difference. These also work in `Title`, `TitleRight`, `Rows`, `Footer` and `More`. |

If two have the same name, your `Tokens` win, then the table's own fields, then Nyx's shortcuts.

**Countdowns** read a field of your table, or an attribute on the object, player or character. The value is the moment it ends, as `os.time() + 300`. A number under 1,000,000 is taken as seconds left instead, for when your game already counts down. `-` means there's no such value.

| Option | Type | Default | What it does |
|---|---|---|---|
| `Done` | string or function | `"Ready"` | The text when a countdown is over. A function gets `(item, character)`. |

### Sorting a list

| Option | Type | Default | What it does |
|---|---|---|---|
| `Sort` | string, function or `false` | distance for players and objects, your own order for tables | What to sort by. |
| `Order` | string | see below | `"Up"` puts the lowest first, `"Down"` the highest. |

| `Sort` | Sorts by | Without `Order` |
|---|---|---|
| `"distance"` | How far away it is. | nearest first |
| `"name"`, `"username"`, `"team"`, `"tool"` | That text. | A to Z |
| `"countdown:Ends"` | Time left. | soonest first |
| `"stat:Cash"`, `"gained:Cash"`, `"rate:Cash"`, `"attr:Level"` | That number. | highest first |
| `"health"`, `"maxhealth"`, `"percent"` | Health. | highest first |
| `"Level"` | That field of your own tables. For players and objects, the stat or attribute with that name. | highest first, or A to Z for text |
| A function | What it returns for `(item, character)`. | highest first, or A to Z for text |
| `false` | Nothing. Keeps the order of `Items`. | |

Text with a number in it, like `"1,200"`, `"$50"` or `"1.5M"`, sorts as that number. Items with the same value keep the order of `Items`, and items without a value go last.

### Clicking and selecting in lists

| Option | Type | Default | What it does |
|---|---|---|---|
| `OnClick` | function | - | Runs with `(item, character)` when a line is clicked. |
| `Selectable` | boolean | `false` | `true` lets a click select a line. Clicking it again clears it. |
| `Selected` | item, name or key | - | What's selected at the start. |
| `SelectedColor` | [color](#colors-in-billboards) | accent | The background and outline of the selected line. |
| `OnSelect` | function | - | Runs with the item when the selection changes, or with `nil` when it's cleared. |

An item stays selected while it's filtered out or past `Max`. When it's gone from `Items`, the selection clears.

### Changing lists later

A list has every [panel](#changing-panels-later) method, and these. `:Set` works for every option on this page, like `list:Set({ Sort = "stat:Kills", Max = 10 })`.

| Method | Returns | What it does |
|---|---|---|
| `list:SetItems(items)` | - | Same as the `Items` option. |
| `list:Add(item, place)` | the item | Adds it to your table. `place` is where, or the end if you leave it out. |
| `list:Remove(item)` | `true` or `false` | Removes it from your table. Takes the item, its name, its `Id` or its `Key`. |
| `list:RemoveAll()` | - | Empties your table. |
| `list:Select(item)` | - | Selects an item, or its name or key. `list:Select(nil)` clears it. |
| `list:GetItems()` | table | The items on screen, from top to bottom. |

`Add`, `Remove` and `RemoveAll` only work when `Items` is a table, and they change that same table.

| Field | What it is |
|---|---|
| `list.Selected` | The selected item, or `nil`. |
| `list.Count` | How many items there are, also the ones past `Max`. |

`Nyx.ListDefaults` holds options for every list you make after setting it. `Nyx.PanelDefaults` applies to them too, and options on the list itself win.

### List recipes

**Nearby players with health.** Click one to select it.

```lua
local nearby = Nyx:AddList({
	Title = "Nearby",
	Icon = "users",
	TitleRight = "{count}",
	IncludeSelf = false,
	Range = 300,
	Max = 5,
	Gap = 4,
	MinWidth = 230,
	Selectable = true,
	ItemRows = {
		{ { { Image = "Avatar", IconSize = 18 }, "{name}" }, "{distance}m" },
		{ Bar = "Health" },
	},
	OnSelect = function(player) print("Selected", player and player.Name or "nobody") end,
})
```

**Spawn timers.** Change `Ends` when something is defeated, and the line moves by itself.

```lua
local bosses = {
	{ Name = "Dragon", Ends = os.time() + 90 },
	{ Name = "Golem", Ends = os.time() + 600 },
}

local timers = Nyx:AddList({
	Title = "Spawns",
	Icon = "skull",
	Items = bosses,
	Sort = "countdown:Ends",
	Done = "Spawned",
	Row = { "{name}", { Text = "{countdown:Ends}", Color = function(boss) return boss.Ends <= os.time() and "Success" or "Accent" end } },
})

bosses[1].Ends = os.time() + 300
timers:Add({ Name = "Slime king", Ends = os.time() + 45 })
```

**Items on the ground.** Replace `workspace.Drops` with the folder your game uses.

```lua
Nyx:AddList({
	Title = "Drops",
	Icon = "package",
	Items = workspace.Drops,
	Filter = function(item) return item:IsA("BasePart") or item:IsA("Model") end,
	Range = 500,
	Row = { "{name}", "{distance}m" },
	Empty = false,
})
```

### List tips

- **New tables every time?** When `Items` is a function that builds its tables again on each call, Nyx recognizes them by their `Id` or `Name`, so lines can still slide. If yours use another field, set `Key = "Uid"`, or a function that gets the item and returns something unique.
- **It's cheap.** Items are collected, filtered and sorted about 5 times a second at most, even with a lower `Update`, and lines are reused.
- **Errors don't break it.** If one of your functions errors, you get one message about it and the rest of the list keeps working. If `Items` errors, the last list stays.

## Action bar

A strip of quick buttons that stays on screen. It's made for phone players, who can't use keybinds, and it works just as well on PC.

```lua
Nyx:AddActionBar({
	Buttons = {
		{ Text = "Fly", Icon = "plane", Toggle = "Fly" },
		{ Text = "Up", Icon = "chevron-up", Hold = true, Callback = function(held) GoingUp = held end },
		{ Text = "Dash", Icon = "wind", Key = "Q", Cooldown = 5, Callback = function() print("dash") end },
	},
})
```

`Toggle = "Fly"` is the flag of a toggle in your menu. The button and the toggle always show the same thing, whichever one is clicked.

You can make bars before or after your window, and as many as you like. People can drag a bar anywhere, also by its buttons (except hold buttons). A drag never counts as a click. On a touch screen a finger has to move 24 pixels before it counts as dragging, so a tap that slips a little still works. A button that isn't ready (cooling down or `Disabled`) shakes when it's tapped, and buttons hidden under the open menu can't be tapped by accident.

### Action bar buttons

`Buttons` is a list. Each button is a table with any of these. A plain string works too, as a button with only that text.

| Option | Type | Default | What it does |
|---|---|---|---|
| `Text` | string or function | - | The label. Can use [shortcuts](#text-shortcuts). Without a picture, it's shown on the button itself. |
| `Icon`, `Image` | string, number or function | - | An [icon name](#icons) or image id. `"Avatar"` is the player's picture. `Icon` takes the color of the text, `Image` keeps its own colors. |
| `Callback` | function | - | Runs with `(on, button)`. `on` is always `true` for a normal button. |
| `Toggle` | string or `true` | - | A string links the button to the menu toggle with that [flag](#flags). `true` makes a switch that lives only on the bar. |
| `Default` | boolean | `false` | Starting state for `Toggle = true`. |
| `Flag` | string | - | Saves a `Toggle = true` switch with your [configs](#configs). |
| `OffOnClose` | boolean | `true` | A `Toggle = true` switch that's on gets `Callback(false)` when the menu closes for good. `false` leaves it. |
| `Hold` | boolean | `false` | Runs `Callback(true)` when pressed and `Callback(false)` when let go. With a `Toggle`, it's on only while held. |
| `Key` | `Enum.KeyCode` or string | - | A key or [mouse button](#mouse-buttons) that does the same as clicking, like `"Q"` or `"RightClick"`. Shown in the corner of the button on PC. |
| `KeyLabel` | boolean | `true` | `false` hides that letter. |
| `Cooldown` | number or function | - | Seconds before it can be pressed again, with a countdown on the button. For a hold button it starts when it's let go. |
| `OnReady` | function | - | Runs with `(button)` when the cooldown ends. |
| `Badge` | text, number, `true` or function | - | A small bubble in the corner, like `3`. Long numbers are shortened to `1.2K`. `true` is only a dot. `false`, `nil` or `""` hides it. |
| `On` | function | - | For a button without `Toggle`: lights it up while the function returns `true`. |
| `Disabled` | boolean or function | `false` | Dims the button and ignores presses. |
| `ShowIf` | flag or function | - | Hides the button, and the others close the gap. See [Show and hide elements](#show-and-hide-elements). |
| `Color`, `ActiveColor` | [color](#colors-in-billboards) | the theme's button color, the accent | The button when it's off, and when it's on or held. |
| `IconColor`, `TextColor`, `BadgeColor` | [color](#colors-in-billboards) | picked to be readable, red for the badge | Your own colors for the parts. |
| `IconSize`, `TextSize`, `Font`, `ImageCorner` | | the bar's | The look of this one button. |
| `Id` | string or number | - | A name for your code, for when the text changes. |
| `Line` | `true` or [color](#colors-in-billboards) | - | `{ Line = true }` is a line between buttons instead of a button. |

Functions here get `(player, character)`, which are you, and run on every update (10 times a second, see `Update` below).

**Linked toggles.** Clicking the button does the same as clicking the toggle: its own `Callback` runs, its flag changes, and it saves with configs. A `Callback` on the button runs too, but only when the change came from the bar. The toggle can be made before or after the bar. Until it exists, the button is dimmed.

**Locked toggles stay locked.** The button gets a small lock, and pressing it does what pressing the toggle does: it shows the reason or opens the key card. See [Locks](#locks).

**Hold buttons always let go.** That's also when the finger slides off, the bar hides or is removed, the button is disabled, or the game loses focus. Several can be held at once, with a finger each.

**Keys** work while the bar is on screen. They work while other keys are held and when the game uses the same key too. `Shared = false` on the bar leaves those to the game. They're ignored while someone is typing.

### Action bar options

| Option | Type | Default | What it does |
|---|---|---|---|
| `Buttons` | table | - | See above. A bar with nothing to show is hidden. |
| `Position` | string, `UDim2` or `Vector2` | `"Bottom"` | Same as for [panels](#panels). Bars and panels in the same spot stack. |
| `ShowOn` | string | `"All"` | `"Touch"` shows it only on phones and tablets, `"PC"` only on computers. |
| `Vertical` | boolean | `false` | Stacks the buttons in a column. |
| `Columns` | number | - | Makes a grid with this many buttons next to each other. |
| `Shape` | string | `"Round"` | `"Round"`, `"Square"` or `"Circle"`. |
| `ButtonCorner` | number | from `Shape` | Your own corner radius for the buttons. |
| `Labels` | string | `"Below"` | Where the text goes when there's a picture: `"Below"` the button, `"Beside"` the picture, or `"None"`. |
| `LabelWidth` | number | `1.45` times the button, or `130` beside | The widest a label can get. Longer text is cut with `...`. |
| `ButtonSize` | number | `44`, or `52` on phones | How tall the buttons are, and how wide unless they have text on them. |
| `IconSize`, `TextSize` | number | from `ButtonSize`; `11` below (`12` on phones), `13` on the button | For all buttons. |
| `Gap` | number | `8` | Space between buttons. |
| `Padding` | number, `{ x, y }` or `Vector2` | `8` | Space around the buttons. |
| `ButtonColor`, `ActiveColor`, `BadgeColor` | [color](#colors-in-billboards) | the theme's | For all buttons. A button's own color wins. |
| `ButtonTransparency` | number | `0` | How see-through the buttons are, from `0` to `1`. |
| `Marks` | boolean | `true` | The small line on switches. `false` hides it. |
| `KeyLabels` | boolean | `true` | `false` hides the key on every button. |
| `Draggable` | boolean | `true` | `false` keeps it in place. |
| `Flag` | string | - | Saves where it was dragged with your [configs](#configs). |
| `Visible`, `ShowIf`, `WaitForKey` | | | Same as for [panels](#panels). |
| `Tokens` | table | - | Your own [shortcuts](#text-shortcuts). |
| `Update` | number | `0.1` | Seconds between updates. |
| `OnMove` | function | - | Runs with `(position, bar)` after a drag. |
| `OnShow`, `OnHide`, `OnUpdate` | function | - | Run with `(player, bar)`. |

**The look.** Bars also take these from [the card's look](#the-cards-look): `Background`, `Background2`, `GradientRotation`, `Transparency`, `Flat`, `Outline`, `Outline2`, `OutlineThickness`, `OutlineTransparency`, `Corner`, `Font`, `TextOutline`, `Scale` and `Fade`. `Background = false` leaves only the buttons floating. `Corner` follows the buttons' corners if you leave it out.

A bar that's too long for the screen wraps onto more rows. If that still doesn't fit, everything gets smaller, down to half size.

### Changing an action bar later

`AddActionBar` returns the bar.

| Method | What it does |
|---|---|
| `:Set(options)` | Changes any options, and keeps the rest. |
| `:Clear(name, ...)` | Puts options back to their defaults. |
| `:SetButtons(list)` | Replaces the buttons. A button with the same `Id`, or the same `Text` and `Toggle`, keeps its state and cooldown. |
| `:AddButton(button, number)` | Adds one and returns it. `number` is its place. Leave it out to add it at the end. |
| `:RemoveButton(which)` | Removes one. Takes its `Text`, `Id` or place. Returns `false` if there's no such button. |
| `:GetButton(which)` | Returns one button, or `nil`. |
| `:SetPosition(position)`, `:SetVisible(on)` | Shorter ways to change one thing. |
| `:Refresh()` | Updates now. |
| `:Destroy()` | Removes it for good. |

What `:GetButton` and `:AddButton` return, and what callbacks get as `button`:

| Method | What it does |
|---|---|
| `:Set(options)` | Changes any of its options: `button:Set({ Text = "Stop", Color = "Danger" })`. |
| `:Clear(name, ...)` | Removes options: `button:Clear("Color", "Badge")`. |
| `:SetOn(on, silent)` | Turns a switch or linked toggle on or off. `silent` skips the callbacks. A locked toggle can't be turned on. |
| `:IsOn()` | `true` while it's on or lit up. |
| `:Press()` | Does what a click does. Locks, `Disabled` and the cooldown still count. |
| `:StartCooldown(seconds)` | Starts a cooldown, or ends it with `0`. Without a number it uses the button's own. |

The bar has the same fields as a panel: `Shown`, `Card`, `Gui`, `Options` and `Destroyed`.

`Nyx.ActionBarDefaults` holds options for every bar you make after setting it:

```lua
Nyx.ActionBarDefaults = { Shape = "Circle", ButtonSize = 50 }
```

### Action bar recipes

**Menu toggles for phone players.** Round floating buttons, only on touch screens. `Fly` and `Noclip` are the flags of two toggles in your menu.

```lua
Nyx:AddActionBar({
	ShowOn = "Touch",
	Position = "Right",
	Shape = "Circle",
	Columns = 2,
	Background = false,
	Flag = "PhoneButtons",
	Buttons = {
		{ Text = "Fly", Icon = "plane", Toggle = "Fly" },
		{ Text = "Noclip", Icon = "eye", Toggle = "Noclip" },
		{ Text = "Up", Icon = "chevron-up", Hold = true, Callback = function(held) GoingUp = held end },
		{ Text = "Down", Icon = "chevron-down", Hold = true, Callback = function(held) GoingDown = held end },
	},
})
```

**Skills with cooldowns.** Number keys on PC, taps on phones, and a badge that counts what's left.

```lua
local Potions = 3

Nyx:AddActionBar({
	Buttons = {
		{ Text = "Slash", Icon = "sword", Key = "One", Cooldown = 3, Callback = function() print("slash") end },
		{ Text = "Guard", Icon = "shield", Key = "Two", Hold = true, Cooldown = 6, Callback = function(held) print("guard", held) end },
		{ Line = true },
		{
			Text = "Potion", Icon = "heart", Key = "Three", ActiveColor = "Success", Cooldown = 10,
			Badge = function() return Potions end,
			Disabled = function() return Potions == 0 end,
			Callback = function() Potions = Potions - 1 end,
		},
	},
})
```

### Action bar tips

- **On phones, stay away from the bottom corners.** Roblox puts its movement stick on the left and the jump button on the right.
- **To save the position,** give the bar a `Flag` and make it before you load a config.
- **Bars go away with the menu** when it's closed for good, and stay when it's minimized, like [panels](#panels).
- **Is the button's text too long?** Set `LabelWidth`, or use `Labels = "None"` with clear icons.
## Your own icon

Use your own logo instead of the Nyx one:

```lua
Nyx:CreateWindow({ Title = "My Hub", Credit = "Both", Icon = "flame" })                   -- an icon name
Nyx:CreateWindow({ Title = "My Hub", Credit = "Both", Icon = "rbxassetid://1234567890" }) -- your own image
Nyx:CreateWindow({ Title = "My Hub", Credit = "Both", Icon = 1234567890 })                -- the same image, as a number
```

- It shows in the window header, the floating button, the welcome notification and the watermark, and as the big logo in the [startup and closing animations](#startup-and-closing-animations).
- Icon names are drawn in your theme's accent colour. Images are shown as they are, cropped to a rounded square.
- `Window:SetIcon(icon)` changes it while the script runs. `Window:SetIcon(nil)` goes back to the Nyx logo.
- An `Icon` that isn't an icon name or an image prints a warning and uses the Nyx logo.
- The startup animation also shows the library's credit. You pick [where it goes](#the-nyx-credit).

---

## Locks

Anything can be locked: one element, a whole section or a whole tab. Locked things stay visible, dimmed, with a small lock tag, so people can see what's there. They can't be used, and their callbacks never run.

```lua
Section:AddButton({ Name = "Rage mode", Locked = "Coming soon" })
Section:AddToggle({ Name = "Silent aim", Premium = true })
Section:AddButton({ Name = "Admin", Locked = true, LockReason = "Only staff can use this." })

Window:AddTab({ Name = "VIP", Icon = "crown", Premium = true })            -- can be opened and looked at
Window:AddTab({ Name = "Staff", Locked = "Staff only", Preview = false })  -- can't be opened
```

**Two kinds of lock:**

| | `Locked` | `Premium` |
|---|---|---|
| What it means | Locked until your code unlocks it. | Locked until a key is accepted. |
| Tapping it | Shows the reason in a notification. | Opens the key card (with a [key system](#key-system)). |
| Unlocks | `:Unlock()` | By itself, the moment a key is accepted. |

`Premium` needs a [key system](#key-system). Without one, no key can be accepted, so a `Premium` thing stays locked for good. Use `Locked` instead.

**The reason.** `Locked = "Coming soon"` and `LockReason = "..."` set it. A reason of 18 characters or fewer shows on the lock tag itself. A longer one shows "Locked" on the tag and appears in full when tapped. Without a reason, tapping says "This is locked right now." (or, for `Premium`, asks for a key).

**From code:**

```lua
local Btn = Section:AddButton("Teleport")
Btn:Lock("Wait for the round")
Btn:Unlock()
print(Btn:IsLocked())

Section:Lock("Coming soon")
Tab:Lock("Coming soon")
```

**Which lock wins.** An element is locked if it, its section or its tab is locked. `:Unlock()` only removes that thing's own lock: unlocking an element inside a locked section leaves it locked until the section is unlocked too.

---

## Key system

Leave `KeySystem` out and there are no keys at all. Add it to `CreateWindow` to turn it on. Then pick how keys are checked:

| You want | Use |
|---|---|
| A key service, like Luarmor, Junkie, Panda, Platoboost, Work.ink or KeyAuth | [`Service`](#key-services) |
| To sell keys through a shop, like Gumroad or Polar | [`Service`](#key-services) |
| A list of keys in a text file online | [`Service = { Name = "List" }`](#a-list-of-keys-online) |
| Any other server or database | [`Service = { Name = "Web" }`](#any-other-server) or [`Check`](#checking-keys-yourself) |
| Keys behind your own Linkvertise or LootLabs link | [`Service = { Name = "Linkvertise" }`](#linkvertise-and-lootlabs), after looking at the key services above |
| Something free because you have none of these, or as a second place to check | [`Service = { Name = "Nyx" }`, your own server](#your-own-server) |
| To let people in for owning a game pass, being in a group, or by name | [`Allow`](#letting-people-in-without-a-key) |
| To let people try it for a while first | [`Trial`](#free-trial) |
| A quick test | [`Keys`](#keys-inside-your-script) |

You can use several at once: a key works if any of them says yes.

```lua
local Window = Nyx:CreateWindow({
	Title = "My Hub",
	Credit = "Both",
	KeySystem = {
		Service = { Name = "Luarmor", ScriptId = "your script id" },
		Note = "Get a key in our Discord.",
		Link = "https://discord.gg/yourserver",
	},
})
```

**Changes count while people play.** Turn a key off, delete it, ban someone or move a key from premium to standard, and the menu follows without a restart. The same goes for time you add or take away. With [your own server](#your-own-server) it [only takes seconds](#changes-that-arrive-right-away), without one up to 5 minutes. That's built in and on by default.

**What a key system can't do.** Your script runs on other people's computers, so someone who edits it can take the check out. Checking keys on a server stops shared, expired and guessed keys, not that. Keep your script obfuscated, and keep passwords and secret API keys out of it.

### Key services

Put the service's name and its options in `Service`. Capitals, spaces and dots in the name don't matter.

| `Name` | Options (**bold** ones are needed) | One key per person | Get key button |
|---|---|---|---|
| `"Luarmor"` | **`ScriptId`** | yes, by device | your `Link` |
| `"Junkie"` | **`ServiceId`** (its name or number), **`UserId`** (your Junkie user ID), `Provider` (for the button), `Premium`, `Tier`, `Keyless`, `ScriptId`: see [Junkie](#junkie) | yes, by device | made for you, with `Provider` |
| `"Panda"` | **`ServiceId`**, `Premium`, `Accounts`, `Sdk`: see [Panda](#panda) | yes, by device | made for you |
| `"Platoboost"` | **`ServiceId`** (a number), `Secret` | yes, by device | made for you |
| `"WorkInk"` | **`LinkId`**, `Link`, `Time`, `OneDevice`, `OneUse`: see [Work.ink](#workink) | yes, by device, with `Time` or `OneDevice` | your `Link` |
| `"Linkvertise"` | **`Server`**: [your server's](#linkvertise-and-lootlabs) address | yes, by Roblox account | made for you |
| `"LootLabs"` | **`Server`**: [your server's](#linkvertise-and-lootlabs) address | yes, by Roblox account | made for you |
| `"KeyAuth"` | **`AppName`**, **`OwnerId`**, `Version` (`"1.0"`), `Subscription`: see [KeyAuth](#keyauth) | yes, by device | your `Link` |
| `"Gumroad"` | **`ProductId`** | no | your `Link` |
| `"Polar"` | **`OrganizationId`**, `BenefitId` | no | your `Link` |
| `"Keygen"` | **`Account`**, `ProductId` | no | your `Link` |
| `"Keyforge"` | **`ProductId`** | yes, by device | your `Link` |
| `"List"` | **`Url`**: see [below](#a-list-of-keys-online) | if you want | your `Link` |
| `"Nyx"` | **`Server`**: [your server's](#your-own-server) address | yes, by Roblox account | your `Link` |
| `"Web"` | **`Url`**: see [below](#any-other-server) | up to your server | your `Link` |

```lua
Service = { Name = "Luarmor", ScriptId = "f42f3746fb3eb60f837d3673581c14a6" }
Service = { Name = "Junkie", ServiceId = "my-service", UserId = "1234", Provider = "my-provider" }
Service = { Name = "Panda", ServiceId = "myhub" }
Service = { Name = "Platoboost", ServiceId = 1234 }
Service = { Name = "WorkInk", LinkId = 10345, Link = "https://work.ink/123/my-hub", Time = "1d" }
Service = { Name = "KeyAuth", AppName = "My Hub", OwnerId = "abcdefghij" }
Service = { Name = "Gumroad", ProductId = "SDGgCnivv6gTTHfVRfUBxQ==" }
```

More than one, in a list. They're asked one by one until one says yes:

```lua
Service = {
	{ Name = "Luarmor", ScriptId = "your script id" },
	{ Name = "Nyx", Server = "https://your-worker.your-name.workers.dev" },
},
```

- **Your key service always comes first.** It's asked before `"Nyx"`, `"Linkvertise"` and `"LootLabs"`, wherever you put them in the list. Your own Nyx server is the fallback: it's only asked when the others didn't say yes, and never for someone they [banned](#banned-players).
- `Backup = true` on one of them means it's only asked when another one couldn't be reached. Backups come last. Nyx's own server can make [a backup list of your keys](#a-backup-for-your-keys).
- `Premium = true` (Junkie and Panda) only accepts premium keys.
- `Link` can go inside any service, like `{ Name = "Luarmor", ScriptId = "...", Link = "https://..." }`. **Get key** copies the first one it finds. `Link` in `KeySystem` itself is used before all of them.
- **Luarmor and Junkie:** Nyx loads their official library to check the key. If your script itself is protected by Luarmor, set `script_key = key` in `OnSuccess` before you load it. For Junkie, use [`ScriptId`](#junkie).
- **Platoboost:** with `Secret`, Nyx also checks that the answer is signed. The secret is inside your script, so obfuscate it.
- **KeyAuth, Gumroad, Polar, Keygen, Keyforge:** nothing secret goes in your script. Never paste a seller key or API token.
- **Lemon Squeezy and LicenseGate** aren't in the list anymore. Lemon Squeezy takes no new sign-ups and closes on March 31, 2027, and LicenseGate hasn't been updated since May 2025. Scripts that already use them keep working, with the same options as before: `"LemonSqueezy"` has **`ProductId`** and `VariantId`, `"LicenseGate"` has **`UserId`**, `Scope` and `Server`.
- **Ad links** like Linkvertise and LootLabs can't check a key by themselves. The easiest way is through Luarmor, Junkie, Panda or Platoboost. Without those, [your own server](#linkvertise-and-lootlabs) can do it for Linkvertise and LootLabs.
- **What is sent:** the key, plus this device's ID for services that lock keys to a device, and the Roblox user ID for `"Nyx"`, `"Linkvertise"`, `"LootLabs"` and `"Panda"`.
- A wrong name or a missing option is explained in the console, and no key works until it's fixed. If a service doesn't answer within 20 seconds, people see "Couldn't check the key right now."
- `Nyx.KeyServices` lists every name.

### Junkie

```lua
KeySystem = {
	Service = {
		Name = "Junkie",
		ServiceId = "my-service",
		UserId = "1234",
		Provider = "my-provider",
	},
},
```

`ServiceId`, `UserId` and `Provider` are the service, your own Junkie user ID and the provider from your Junkie dashboard. None of them is secret. Never put an API key in your script.

| Option | Type | Default | What it does |
|---|---|---|---|
| `Provider` | string | - | Adds a **Get key** button that makes a link through this provider. That's where your ad links go. |
| `Premium` | boolean | `false` | `true` only accepts keys that are premium or higher. |
| `Tier` | string or list | - | Only accepts keys of these tiers, like `Tier = { "premium", "elite" }`. |
| `Keyless` | boolean | `false` | `true` lets people in without a key while your service has keyless turned on. A saved key is tried first. |
| `ScriptId` | string | - | The public token of your protected script. Nyx sets `SCRIPT_KEY` and starts that script once the key is accepted. |

- With `ScriptId`, the script starts right after `OnSuccess`, once per run. Don't use it when Nyx itself is inside the **UI Source** of that same script, or it would load itself again.
- Someone let in by [`Allow`](#letting-people-in-without-a-key) has no Junkie key, so the protected script isn't started for them.
- Junkie's key check doesn't say when a key ends. Your own server [can look it up](#keeping-the-time-up-to-date), also when you add time later. Without a server, protected scripts can use [`Expires`](#showing-how-long-a-key-lasts).
- **Don't use Nyx's check with one-time keys.** Checking one uses it up.

### Panda

```lua
KeySystem = {
	Service = { Name = "Panda", ServiceId = "myhub" },
},
```

`ServiceId` is the **Identifier** in your Panda service's general settings. The **Get key** button is made for you.

| Option | Type | Default | What it does |
|---|---|---|---|
| `Premium` | boolean | `false` | `true` only accepts premium keys. |
| `Accounts` | boolean | `false` | `true` also counts Roblox accounts, for services with **Multi-Account per Key** turned on. A key that's used by too many accounts is refused. |
| `Sdk` | `true` or table | - | Checks through Panda's own library instead of a normal request. See below. |

- Nyx sends the player's Roblox ID with the key, so your dashboard can show which accounts use it. You can turn that off on Panda, under **Log Roblox Accounts**.
- **`Sdk = true`** loads Panda's library, which signs its answers and keeps checking the key while the script runs. It's over 1 MB, so the first check takes longer. Follow Panda's own docs if something in it doesn't work on an executor, or take `Sdk` out.
- Inside a Kryptic Vault script the library is already there: `Sdk = PandaAuthV4`.
- Panda's **Keyless Mode** doesn't work through Nyx, because Panda doesn't document how a script asks for it.

### Work.ink

Free keys with ads in front of them. People press **Get key**, open your Work.ink link, do the steps there and get a key to paste into your menu.

```lua
KeySystem = {
	Service = {
		Name = "WorkInk",
		LinkId = 10345,
		Link = "https://work.ink/123/my-hub",
		Time = "1d",
	},
	ShowTime = true,
},
```

**Setting it up**

1. On Work.ink, make a link with `https://work.ink/token` as its destination. That's the page that shows people their key.
2. Put that link's address in `Link`.
3. Put that link's number in `LinkId`. To see it, open your link and get a key, then open `https://work.ink/_api/v2/token/isValid/YOUR-KEY` in your browser with your key at the end. It's the number after `linkId`.
4. Pick how long a key works with `Time`.

| Option | Type | Default | What it does |
|---|---|---|---|
| **`LinkId`** | number, list or table | - | Only keys from this link work. A list allows several links: `{ 10345, 10999 }`. With names, each link is its own kind of key: see below. |
| `Link` | string or function | - | Adds a **Get key** button that copies this address. |
| `Time` | string or table | Work.ink's own time | How long a key works, from when it's first used: a [time](#times) like `"12h"`, `"1d"` or `"lifetime"`. At least 1 minute. Turns on `OneDevice`. |
| `OneDevice` | boolean | `false` | `true` ties a key to the first device that uses it. It works there until it runs out, and nowhere else. |
| `OneUse` | boolean | `false` | `true` makes a key work a single time. People need a new one every time they start your script. Does nothing together with `Time` or `OneDevice`. |

- **Work.ink ends keys after 5 minutes unless you change it.** Without `Time`, that's all people get. Either set `Time`, or change **Key Expiration Time** on Work.ink under **Integrations**, **Key System**, **Settings**. That setting counts for all your links. With `Time`, Work.ink's setting is only how long someone has to paste a new key.
- **Without `Time` or `OneDevice`, people can share keys.** One person does the steps and posts the key, and it works for everyone until it ends.
- **How one device works:** the first time a key is used, Nyx deletes it on Work.ink and remembers on that device when it ends, in `NyxUI/workink.txt`. After that it opens without asking Work.ink. All your scripts that allow the same link accept it on that device. Someone who deletes that file, or whose executor can't save files, needs a new key.
- Changing `Time` later only counts for new keys.
- `LinkId` is needed because a key from anyone's Work.ink link is a real key. A key from another link gets "This key is for something else." and isn't used up. If you see that with your own key, your `LinkId` is wrong.
- **Leave "Public validation endpoint" on** in Work.ink's key system settings. It's what lets a script check keys. When it's off, people see "Couldn't check the key right now." and the console tells you why.
- People can paste just the key, or a whole address with the key in it.
- **Never put a Work.ink API key in your script.** It opens your whole Work.ink account. Nyx doesn't need one.
- Work.ink's own "Key System SDK" is for Windows programs and can't be used from a script.

**A different kind of key for each link.** For example an easy link for a day, and one with more steps for a week:

```lua
KeySystem = {
	Service = {
		Name = "WorkInk",
		LinkId = { Day = 10345, Week = 10999 },
		Time = { Day = "1d", Week = "7d" },
		Link = "https://work.ink/123/my-hub",
	},
},
Plan = {
	KeyPlan = { Day = "Premium", Week = "Pro" },
},
```

You pick the names. A name is the key's `Tier` in [`Window.KeyInfo`](#what-a-key-tells-you), so [`KeyPlan`](#plans) can give each kind its own plan. In `Time`, `Default` is for links that aren't listed. A link called `Premium` also makes `Premium` true. **Get key** copies one address, so put your other link in `Note` or in your Discord.

### Linkvertise and LootLabs

Free keys with ads in front of them, from [your own server](#your-own-server). People press **Get key**, open your ad link, do its steps and get a key to paste into your menu.

> **Try another key service first.** Junkie, Panda, Platoboost and Luarmor can put Linkvertise or LootLabs in front of your keys, and [Work.ink](#workink) has its own ads. They host everything and are quicker to set up. Use this if you don't want any of them.

```lua
KeySystem = {
	Service = { Name = "Linkvertise", Server = "https://your-worker.your-name.workers.dev" },
},
```

```lua
KeySystem = {
	Service = { Name = "LootLabs", Server = "https://your-worker.your-name.workers.dev" },
},
```

First [make your server](#making-your-server), or [update the one you have](#updating-your-server). It has to be version 2.34 or newer. Then open its page, type your password and go to **Ad links**.

**Linkvertise:**

1. On Linkvertise, make a link with `https://your-worker.your-name.workers.dev/done/linkvertise` as its target. Your server's page shows this address with your own name in it. It has to be a normal target link, not a paste.
2. In your Linkvertise settings, turn on **Anti-Bypassing** and copy the token it gives you.
3. On your server's page, pick **Linkvertise**, paste your link and the token, choose how long a key lasts and press **Save**.

**LootLabs:**

1. On LootLabs, make a link with `https://your-worker.your-name.workers.dev/get` as its destination.
2. Fill in your creator details there, or their API refuses to work. Then copy your API key from the panel.
3. On your server's page, pick **LootLabs**, paste your link and the API key, choose how long a key lasts and press **Save**.

Saving asks Linkvertise or LootLabs if the token is right, so you see a mistake straight away. Then try it yourself once: press **Get key** in your menu and go through your own link.

| Option | Type | Default | What it does |
|---|---|---|---|
| `Server` | string | **needed** | The address of your server. |
| `Link` | string or function | made for you | Your own link for **Get key**, instead of the ad link. |

- **Leave `Link` out of `KeySystem`** too. If it's there, **Get key** uses that one.
- **Use both:** `Service = { { Name = "Linkvertise", Server = "..." }, { Name = "LootLabs", Server = "..." } }` with the same server. **Get key** then opens a page where people pick one.
- **Next to another service:** put both in the list. The other service is asked first, and **Get key** uses its link if it has one.
- **Why people can't just skip to the end:** Linkvertise sends a code along that works once and for 10 seconds, and your server asks Linkvertise if it's real. For LootLabs, your server makes a secret address for every visit, and LootLabs only opens it after the steps. Nobody can promise that bypass tools never find a way around the ad link itself.
- **Anti-Bypassing counts for all your Linkvertise links.** It adds `?hash=...` to the end of every target. Most pages ignore that, but check your other links once.
- **A key works for one Roblox account,** and its [time](#times) starts when it's first used. A key nobody used stops working after about a week.
- The keys you make yourself on that server work here too. [`KeyInfo.Tier`](#what-a-key-tells-you) is `"Linkvertise"` or `"LootLabs"` for a key from an ad link and `nil` for one you made, so `KeyPlan = { Linkvertise = "Free", LootLabs = "Free", Default = "Pro" }` can tell them apart.
- **Never put a Linkvertise or LootLabs token in your script.** It belongs on your server's page, which never shows it again.
- Keys from ad links aren't in the [backup list](#a-backup-for-your-keys). To see them, choose **Keys from ad links** next to **Show** on the page.

### KeyAuth

```lua
KeySystem = {
	Service = { Name = "KeyAuth", AppName = "My Hub", OwnerId = "abcdefghij", Version = "1.0" },
	Link = "https://discord.gg/yourserver",
},
```

People log in with only a license key. `AppName` and `OwnerId` are in your KeyAuth dashboard. Never put the application secret or a seller key in your script.

| Option | Type | Default | What it does |
|---|---|---|---|
| `Version` | string | `"1.0"` | Has to match the version in your app's settings. |
| `Subscription` | string or list | - | Only accepts keys with one of these subscriptions, like `Subscription = "premium"`. |

- KeyAuth makes a user for every key that's used, and your KeyAuth plan limits how many users you can have.
- In your app's settings, leave the **hash check** and the **token system** off. They're made for programs on a computer, and a script can't pass them.
- When you pause the app, block VPNs or turn it off, people see the message you wrote for that in KeyAuth. It doesn't count as a wrong key.
- KeyAuth has no ad links. Sell your keys, or add a second service for free keys: `Service = { { Name = "KeyAuth", ... }, { Name = "WorkInk", LinkId = 12345, Link = "https://work.ink/..." } }`. See [Work.ink](#workink).

### What a key tells you

`Window.KeyInfo` says what the accepted key is worth. `OnSuccess` gets the same table:

```lua
OnSuccess = function(key, info)
	if info.Premium then print("premium key") end
	print(info.Service, info.Tier, info.Expires)
end,
```

| Field | Type | What it is |
|---|---|---|
| `Service` | string or nil | Which service said yes, like `"Junkie"`. `nil` for `Keys`, your own `Check` and `Allow`. |
| `Premium` | boolean | The service said it's a premium key: Junkie, Panda, or a KeyAuth subscription or Work.ink link called "premium". |
| `Tier` | string or nil | Junkie's tier, like `"elite"`, the name of the KeyAuth subscription, the name you gave a [Work.ink](#workink) link, or `"Linkvertise"` or `"LootLabs"` for a key from [your own ad link](#linkvertise-and-lootlabs). |
| `Expires` | number or nil | When the key or the trial ends, as a Unix time. `nil` when it never ends or the service doesn't say. |
| `Lifetime` | boolean | The key never ends. When this is `false` and `Expires` is `nil`, the service doesn't say. |
| `Started` | number or nil | When the key began, if the service says so. |
| `Keyless` | boolean | A keyless Junkie service let them in. |
| `Trial` | boolean | It's a [free trial](#free-trial), not a key. |
| `Down` | boolean | Nobody could check the key right now. They got in because it [worked before](#when-keys-cant-be-checked). |

To give each kind of key its own [plan](#plans), use a table for `KeyPlan`: `KeyPlan = { Premium = "Pro", Default = "Premium" }`. When a key changes while someone plays, [their plan changes too](#plans-that-follow-the-key).

`CreateWindow` can be done before the key is accepted, so read `Window.KeyInfo` in `OnSuccess` or later.

This is for showing and hiding things. Like everything in your script, someone who edits it can change it.

### A list of keys online

Put your keys in a text file, one per line, and give Nyx the link to the **raw** text (GitHub, Gist, Pastebin or your own site):

```lua
Service = { Name = "List", Url = "https://raw.githubusercontent.com/you/keys/main/keys.txt" },
```

```
# lines that start with # are notes
# a key for anyone
sha256:9f2c...
# only for this Roblox user ID
sha256:51ab... | 1234567
# works until the end of that day (UTC)
sha256:c07d... | 2027-01-31
# both
sha256:e88f... | 1234567 | 2027-01-31
```

People can open the link, so don't write keys in plain text there. Write the scrambled version that `print(Nyx:HashKey("YOUR-KEY"))` gives you. Make keys long and random: a short one can be guessed from its scrambled version. Change the file and the change counts from the next start, though GitHub can take a few minutes to show it.

### Any other server

`"Web"` asks any address you like, such as your own API, Firebase, Supabase or a Google Sheets script:

```lua
Service = { Name = "Web", Url = "https://your.site/check?key={key}&user={user}" },
```

```lua
Service = {
	Name = "Web",
	Url = "https://your.site/check",
	Method = "POST",
	Body = { key = "{key}", device = "{hwid}" },
	Field = "data.valid",
},
```

| Option | Type | Default | What it does |
|---|---|---|---|
| `Url` | string | **needed** | The address. |
| `Method` | string | `"GET"`, or `"POST"` with a `Body` | How to ask. |
| `Headers` | table | - | Extra headers. |
| `Body` | table or string | - | A table is sent as JSON, a string as a form. |
| `Field` | string | - | Where the answer's `true` is, like `"data.valid"`. |
| `Good` | function | - | `function(answer, code, key) return ok, message end`. Decide yourself. `answer` is the JSON as a table, or `nil`. |

- `{key}`, `{user}` (Roblox user ID), `{name}` (Roblox name), `{hwid}` (this device's [HWID](#nyx-id-or-hwid)) and `{place}` (place ID) are filled in, in the address, headers and body.
- Without `Field` or `Good`, a key works when the answer is just `true`, or JSON with `ok`, `valid` or `success` set to `true`. A `message` in the JSON is shown on the card.
- `premium`, `tier`, `expires` and `started` (dates or Unix times) and `lifetime` (`true` for a key that never ends) in the JSON end up in [`Window.KeyInfo`](#what-a-key-tells-you).
- `"banned": true` in the JSON shows [the blocked screen](#banned-players). `reason` and `until` (a date like `"2027-01-31"` or a Unix time) are optional.
- For Firebase, make a `keys` list with `true` next to each key, and use `https://your-project-default-rtdb.firebaseio.com/keys/{key}.json`. Set its rules so people can read one key but not the whole list.

### Checking keys yourself

`Check` is a function that gets the typed key. Return `true`, or `false` and a message:

```lua
Check = function(key)
	local ok = key == "something you worked out yourself"
	return ok, "That key isn't right."
end,
```

A third value fills in [`Window.KeyInfo`](#what-a-key-tells-you): `return true, nil, { Premium = true, Tier = "gold", Expires = 1893456000 }`. `Started` and `Lifetime = true` work too.

An entry in the `Service` list can have its own `Check` too, to use it together with the others: `{ Name = "Mine", Check = function(key) ... end }`.

To show [the blocked screen](#banned-players), return a table instead of a message:

```lua
return false, { Banned = true, Reason = "Sharing your key.", Time = "3d" }
```

`Reason` and `Time` are optional. `Time` is a [time](#times) like `3h` or `permanent`. Use `Until` instead for a date or a Unix time.

### Letting people in without a key

`Allow` opens the menu for some people without asking for a key:

```lua
KeySystem = {
	Service = { Name = "Nyx", Server = "https://your-worker.your-name.workers.dev" },
	Allow = {
		Users = { 1234567, "SomeName" },       -- Roblox user IDs or usernames
		GamePass = 987654,                     -- owns this game pass, or any in a list
		Group = { Id = 4321, Rank = 10 },      -- in this group, at this rank or higher
		Check = function(player) return false end,
	},
},
```

- One match is enough. `Group = 4321` accepts every member, and a list accepts any of the groups.
- `Allow` works with a service, or alone: with only a `GamePass`, **Get key** copies the link to the pass. After buying it, people press **Unlock** with the box empty.
- User IDs are safer than names, because names can change.
- `OnSuccess` gets `nil` as the key, and `Window.KeyFree` is `true`.

### Free trial

Lets people use your script for a while without a key. The time belongs to their device. When it's up, the script locks until they enter a real key.

```lua
KeySystem = {
	Service = { Name = "Junkie", ServiceId = "my-service", UserId = "1234" },
	Link = "https://discord.gg/yourserver",
	Trial = { Time = "1h", Server = "https://your-worker.your-name.workers.dev" },
},
```

The key card gets a **Try it free for 1 hour** button. During the trial, the time left counts down next to your menu's title.

You choose [where the trial is kept](#where-the-time-is-kept): on your own server, with your key service, or on the player's device.

| Option | Type | Default | What it does |
|---|---|---|---|
| `Time` | string | needed | How long it lasts: a [time](#times) like `"30m"`, `"2h"` or `"3d"`, at least 1 minute. `Trial = "1h"` is short for `Trial = { Time = "1h" }`. |
| `Keep` | string | by itself | [Where the trial is kept](#where-the-time-is-kept): `"Server"`, `"Service"` or `"Device"`. Without it, Nyx takes `Check`, then `Service`, then your server, and the device if there's none of them. |
| `Server` | string | the server from `Service = { Name = "Nyx" }` or `PlayerLog` | For `Keep = "Server"`: [your own server](#your-own-server), which remembers who had a trial. |
| `Service` | table | - | For `Keep = "Service"`: [the key service with your trial keys](#trial-keys-from-your-key-service). Written like `KeySystem.Service`. |
| `Link` | string or function | the service's own link | For `Keep = "Service"`: where people get a trial key. |
| `Count` | string | `"Always"` | `"Always"`: the clock keeps running, also when they leave. `"Playing"`: only the time your script is running counts. Does nothing with `Keep = "Service"`. |
| `Premium` | boolean | `true` | `false` keeps [`Premium`](#locks) things locked during the trial, so people try the normal part only. |
| `Auto` | boolean | `false` | `true` starts the trial by itself the first time, without a key card. Does nothing with `Keep = "Service"`, because people need a trial key first. |
| `Timer` | boolean | `true` | Shows the time left in the menu's header. |
| `Warn` | list or `false` | `{ "5m", "1m" }` | When to show a notification that it's almost over. `false` shows none. |
| `Button` | string | `"Try it free for 1 hour"` | The text on the button. |
| `Ended` | string | `"Your free trial is over."` | What the key card says afterwards. |
| `OnEnd` | function | - | `function()`, called when the time runs out while your script is running. |
| `AfterKey` | boolean | `false` | What someone gets who already used a real key. `false`: no trial, also not what was left of it. `true`: only what they hadn't used yet. See [After a key](#after-a-key). |
| `Check` | function | - | [Your own way](#where-the-time-is-kept) to remember trials. |

**When the time is up:**

1. Every toggle, slider, dropdown and colour picker goes back to its `Default`, and their callbacks run. So everything your script had on gets switched off. `ResetOnForget = false` turns this off.
2. The menu closes, keybinds stop working, and the key card comes back with your `Ended` text.
3. A real key opens everything again.

With `Required = false`, people can already use the normal part without a key. The trial opens the `Premium` things, and only those lock and reset afterwards. The menu stays open.

**In your code:**

- `OnSuccess` runs when a trial starts, and when someone comes back during it. `key` is `nil` and `info.Trial` is `true`. **It runs again when they enter a real key,** so don't start things twice.
- `Window:GetTrial()` gives the seconds left, or `nil` without a running trial.
- `Window.KeyValid` is `true` during a trial, or `false` with `Premium = false`.
- Loops you started yourself don't stop by themselves. End them in `OnEnd`, or have them check `Window.KeyValid`.
- To give trials their own [plan](#plans), add `Trial` to `KeyPlan`: `KeyPlan = { Trial = "Free", Default = "Premium" }`. With one name, like `KeyPlan = "Premium"`, a trial gets that plan too, except with `Premium = false`.
- A key someone enters during the trial takes over right away, and [the trial is gone](#after-a-key). A saved key is tried before the trial.
- `ScriptId` from [Junkie](#junkie) waits for a real key.

#### After a key

**Logging out never gives anyone a new trial.** The time keeps counting from the first start, whatever they do: log out, log in again, close the script or change servers.

| What they do | `AfterKey = false` (the default) | `AfterKey = true` |
|---|---|---|
| Log out during the trial | They can go on with what's left. The clock keeps running meanwhile. | The same |
| Use a real key, then log out, or the key runs out | No trial, and no button for one | What was left of their trial. If it was over, nothing. |
| Use a real key without ever starting the trial, then log out | No trial | Their one trial |

- Nyx remembers this on [your server](#your-own-server), when that keeps the trials (version 2.27 or newer), and in `<ConfigFolder>/<SaveAs>.keyed`. On an older server, or without one, only the file knows, and people can delete that.
- People who get in through [`Allow`](#letting-people-in-without-a-key) or keyless don't count as having had a key.
- You can change `AfterKey` at any time. It counts from the next start.
- [Giving someone a new trial](#giving-someone-a-new-trial) works for them too.

#### What you need

| To use | You need |
|---|---|
| Any free trial | Nyx 2.23 or newer, and `Time`. |
| The time on your own server | [Your own server](#making-your-server), version 2.23 or newer, with its database connected. The executor has to have `request`. |
| The time on their device | An executor with `isfile`, `readfile` and `writefile`. Without them the button says "Your executor can't save files, so the free trial doesn't work on it." |
| Trial keys from your key service | Nyx 2.38 or newer, and a product, tier or link there that's only for trial keys. |
| Your own `Check` | A place to keep the time, like your own website. |
| To give someone a new trial | See [Giving someone a new trial](#giving-someone-a-new-trial). |

You don't need the [player log](#player-log), [plans](#plans) or a saved key for any of this.

#### Where the time is kept

Pick one with `Keep`:

| `Keep` | What you need | How safe it is |
|---|---|---|
| **`"Server"`**, your own server | [A free server](#your-own-server) | Reinstalling the executor, deleting files or switching accounts doesn't give a new trial, as long as the device stays the same. **Use this if you can.** |
| **`"Service"`**, your key service | Trial keys you make there | A key ends when the service says so. Nyx takes one trial key per device, but that's remembered in a file. Someone who deletes the file and gets another trial key can go on, so **the service has to limit who gets one**. |
| **`"Device"`**, the player's own device | Nothing | Copying or editing the file ends the trial. But **deleting the file starts a new one**, so anyone who finds it can go on forever. Fine for a test. On executors that can't save files, the trial doesn't start. |
| **`"Check"`**, your own code | A place to keep the time | As safe as you make it. |

```lua
Trial = { Time = "1h", Keep = "Server", Server = "https://your-worker.your-name.workers.dev" },
```

```lua
Trial = { Time = "1h", Keep = "Device" },
```

- **`"Device"` stays on the device,** also when your script uses a Nyx server for keys or the [player log](#player-log).
- **`"Server"` without an address** turns the trial off and tells you in the console. It never falls back to a file without you knowing.
- If you switch from one to another later, people can get one more trial, because the new place doesn't know them yet.

##### On your own server

It works next to every [key service](#key-services): the server only keeps the trial, and your keys stay where they are. It has to be version 2.23 or newer. [Update yours](#updating-your-server) if you already have one.

Your server's page has a **Free trials** part with who started one, when, and who had a real key. **Give a new trial** lets a device start again: see [Giving someone a new trial](#giving-someone-a-new-trial). With the [player log](#player-log) on, you also see names. People you blocked there don't get a trial.

##### Trial keys from your key service

No key service lets a script start a trial by itself, because that would need your secret token inside the script. What works with nearly all of them is **trial keys**: short keys you make there, which Nyx treats as the free trial and not as a real key.

```lua
KeySystem = {
	Service = { Name = "Junkie", ServiceId = "my-hub", UserId = "1234", Provider = "my-hub" },
	Trial = {
		Time = "1h",
		Keep = "Service",
		Service = { Name = "Junkie", ServiceId = "my-hub-trial", UserId = "1234", Provider = "my-hub-trial" },
	},
},
```

1. Make a second product at your service that's only for trial keys. The table below says what that is.
2. Let those keys last as long as your trial, starting **on first use** if the service can do that. Lock them to one device too.
3. Put it in `Trial.Service`, written the same way as your normal [`Service`](#key-services). It can also be a different service than the one for your real keys.

**What people see:** **Try it free** copies the link for a trial key. They paste the key in the same box as any other, and the trial starts. Without a link there's no button, but a trial key still works when someone types it in.

| Service | What to change for trial keys |
|---|---|
| [Luarmor](#key-services) | `ScriptId` of a second script |
| [Junkie](#junkie) | `ServiceId` and `Provider`, or `Tier = "Trial"` |
| [Panda](#panda) | `ServiceId` |
| [Platoboost](#key-services) | `ServiceId` |
| [KeyAuth](#keyauth) | `Subscription = "trial"` |
| [Work.ink](#workink) | `LinkId` and `Link` of a second link |
| Gumroad, Keygen, Keyforge | `ProductId` |
| Polar | `BenefitId` |
| A list, your own website or `Check` | Another address or function |

- **It has to be different from your real one.** If both are the same, every real key would count as a trial. Nyx turns the trial off then and tells you in the console.
- **When it ends:** if the service tells the script when a key ends, that counts. If it doesn't, like Junkie, Platoboost and Gumroad, `Time` counts from the first use on that device. The key can still end earlier at the service.
- **One per device:** a second trial key gets "You already have a trial key. Use that one."
- **At every start** Nyx asks the service again. If it can't be reached, the card says **Continue free trial**, and people try again there.
- **A trial key is never saved as a key.** `Window.Key` stays `nil`, `Window.KeyInfo.Trial` is `true`, and `Window.KeyInfo.Service` is the name of the service.
- **Someone the service banned** sees the [blocked screen](#banned-players), with a trial key too.
- With Nyx's own server, use `Keep = "Server"` instead. It needs no trial keys.

##### Your own code

With `Check`, you keep the time yourself. `start` is `true` when someone presses the button, and `false` when Nyx only wants to know. `device` is a scrambled code that stays the same for that device. Return the seconds left, `0` when it's over, or `nil` when they haven't started:

```lua
Trial = {
	Time = "1h",
	Check = function(start, device)
		local answer = request({
			Url = "https://your.site/trial?device=" .. device .. (start and "&start=1" or ""),
			Method = "GET",
		})
		return tonumber(answer.Body)
	end,
},
```

`Count` does nothing with `Check`. `Time` is still needed for the text on the button.

#### Giving someone a new trial

**This is up to you.** A trial counts once per device, and Nyx never shows players a way to get another one. There's no reset button unless you add it yourself. The one in the demo is only there so you can test.

How it works depends on [where the time is kept](#where-the-time-is-kept):

| The time is kept | How you reset it | What you need |
|---|---|---|
| **On your own server** | Press **Give a new trial** on your server's page. | Server version 2.23 or newer, and your admin password. To find people by name or Nyx ID, turn on the [player log](#player-log) as well. |
| **On their device** | Call [`Window:ResetTrial()`](#reset-it-from-your-script) in your script, on that player's own device. | Nyx 2.23 or newer, and an executor with `isfile` and `delfile`. |
| **With your key service** | Give them a new trial key, and call [`Window:ResetTrial()`](#reset-it-from-your-script) on their device, so it takes a second one. | The same |
| **By your own `Check`** | Change it wherever you keep the time. | Whatever your code needs. |

##### Reset it on your server

1. Open your server's address and type your password.
2. Scroll to **Free trials** and look the person up with **Find**.
3. Press **Give a new trial** in their row, and confirm.
4. Tell them to start your script again. The **Try it free** button is back, with the full time.

- **To find the right person,** the [player log](#player-log) has to be on. Then you can search by Roblox name. You can also search by [Nyx ID](#nyx-id-or-hwid), if you give people a button that copies `Nyx:GetDeviceId()`. Without the player log, the list only has Nyx IDs and start times, and `GetDeviceId()` gives a different code than the one on the page.
- **If they're playing right now,** it reaches their menu [by itself](#changes-that-arrive-right-away): the button is back, or their timer goes back to the full time. Then you can skip step 4.
- **It only counts for that device.** There's no button for everyone at once. To give everyone more time, make `Time` longer.
- **Someone who is blocked** still doesn't get a trial. Unblock them first.

##### Reset it from your script

`Window:ResetTrial()` works when the trial is kept on the device or with your key service. It gives back `true`, or `false` and the reason:

```lua
local ok, why = Window:ResetTrial()
if not ok then print(why) end
```

| Reason | What to do |
|---|---|
| `this script has no free trial` | Add `Trial` to your `KeySystem`. Also check the console: a `Time` that Nyx can't read turns the trial off. |
| `your server keeps the time. Open its page and press Give a new trial` | Reset it [on your server](#reset-it-on-your-server). |
| `your own Check keeps the time, so reset it there` | Reset it in your own code. |
| `this executor can't delete files` | It has no `isfile` or `delfile`, or they don't work. Use another executor, or delete `<ConfigFolder>/<SaveAs>.trial` by hand. |

What happens when it works:

- **A trial is running:** it stops, the same way as [logging out](#logging-out). `Premium` things go back to their defaults and lock, and `OnForget` runs. `OnEnd` doesn't, because the time didn't run out.
- **The key card is open because the trial was over:** the **Try it free** button comes back on it.
- **They have a real key:** nothing changes for them, and their key stays. If they log out before the next start, the trial button is there again.
- They can start the new trial right away. They don't have to run the script again.
- **With a key service,** Nyx only forgets which trial key they used. A key that ended there stays ended, so they need a new one.

> **Don't give this button to everyone.** Whoever can press it can use your script for free, forever. Use it while you're testing, or show it only to yourself:

```lua
local ME = 1234567 -- your own Roblox user ID

if game:GetService("Players").LocalPlayer.UserId == ME then
	Section:AddButton({
		Name = "Reset my free trial",
		Callback = function()
			local ok, why = Window:ResetTrial()
			Nyx:Notify({ Title = ok and "Trial reset" or "Couldn't reset it", Content = why })
		end,
	})
end
```

This resets the trial on the device that runs it, not somebody else's. When the time is up the menu closes, so you can't press a button in it anymore. Reset it before that, or enter a key first.

**Why can't a script reset a trial on a server?** Everything your script can do, a player who edits it can do too. If the script could ask your server for a new trial, so could they. That's why it takes your password, which is never in your script.

#### Good to know

- **It can't be perfect.** Someone who edits your script can take the trial check out, or pretend to be another device. Keep your script obfuscated.
- **Changing `Time` counts for everyone,** also for people who already started. Make it longer, and people whose trial was over can go on.
- **`"Playing"` counts in small parts,** paid ahead. Someone who leaves loses at most what's left of that part: 2 minutes with a 1 hour trial, and never more than 10. It asks your server once per part. `"Always"` only asks at the start.
- **If your server or key service can't be reached,** nobody can start a trial, and people have to wait to go on with theirs. A trial that's already running isn't interrupted.
- **It saves** a scrambled device ID, the start time and whether the device used a real key, and keeps them, because otherwise people could start again later. **Give a new trial** deletes them.

### Keys inside your script

> **Anyone who has your script can read these keys**, and one shared key works for everybody. Use this for testing, or when it doesn't matter who gets in. Otherwise use a [key service](#key-services).

```lua
KeySystem = {
	Keys = { "KEY-ONE", "sha256:9f2c..." },
	Note = "Get a key in our Discord.",
	Link = "https://your.site/key",
},
```

A scrambled key, from `print(Nyx:HashKey("YOUR-KEY"))`, can't be read from the script. It can still be shared.

### Key system options

| Option | Type | Default | What it does |
|---|---|---|---|
| `Service` | table, or a list of them | - | [The key service to ask](#key-services). |
| `Allow` | table | - | [Who gets in without a key](#letting-people-in-without-a-key). |
| `Trial` | string or table | - | [A free trial](#free-trial): how long people can use the script without a key, like `"1h"`. |
| `Check` | function | - | `function(key) return ok, message end`. [Checks a key yourself](#checking-keys-yourself). Used instead of `Keys`. `message` is shown on the card. If it errors, people see "Couldn't check the key right now" and the error goes to the console. |
| `Keys` | list of strings | - | The keys that work, [written in your script](#keys-inside-your-script). `Key = "..."` works for a single key. |
| `Required` | boolean | `true` | `true`: the key card blocks the menu until a key works. `false`: the card has a **Skip for now** button, and skipping leaves `Premium` things locked. |
| `Prompt` | boolean | `true` | Only with `Required = false`. `false` shows no key card at the start; it only opens when someone taps a `Premium` thing or the key button. |
| `Title` | string | `"Key required"` | The card's heading. |
| `Note` | string | - | Text under the heading. |
| `Placeholder` | string | `"Paste your key here"` | Grey text in the empty key box. |
| `Link` | string or function | - | Adds a **Get key** button that copies this link. A function can make the link: `function() return url end`. Used instead of the [service's own link](#key-services). |
| `ShowTime` | boolean, string or table | `false` | [Shows how long the key lasts](#showing-how-long-a-key-lasts). |
| `Expires` | number, string or function | what the service says | [When the key ends](#showing-how-long-a-key-lasts), for services that don't say. |
| `TimeSync` | boolean, string or table | on with your own server | [Keeps the time up to date](#keeping-the-time-up-to-date), so time you add to a key shows up. |
| `Button` | string, table or `false` | glows without a key, green dot with one | [The key button](#the-key-button) at the top right. |
| `Appeal` | table or string | - | Where [banned players](#banned-players) can appeal: `{ Discord = link }` or `{ Web = link }`. |
| `BanReason` | string | a line that says to ask you | The reason [banned players](#banned-players) see when nobody typed one. |
| `BanScreen` | boolean | `true` | `false` shows a ban as a line of text on the key card, like any other key that doesn't work. |
| `BanLookup` | boolean | `true` | Asks your own server [why someone is banned](#the-reason-you-typed) when the key service doesn't say. `false` never asks. |
| `OnBanned` | function | - | `function(reason, key)`, called when the service says someone is banned. |
| `Limit` | table or `false` | `{ Tries = 3, Within = 30, Wait = 30 }` | [The wait after wrong keys](#too-many-wrong-keys). `false` turns it off. |
| `WhenDown` | string or boolean | one day, only for [your own server](#your-own-server) | How long people can still get in [when their key can't be checked](#when-keys-cant-be-checked). |
| `Live` | boolean, string or table | on with your own server | [Changes to a key arrive within seconds](#changes-that-arrive-right-away), and a locked menu opens again by itself. |
| `Recheck` | boolean, string or table | every 5 minutes, for most services | [Asks again while they play](#checking-again-while-they-play), so a cancelled key, another plan or a ban counts, also without a server of your own. `true` turns it on for every service, `false` turns it off. |
| `Save` | boolean | `true` | Remembers a working key on this device, so people don't type it every time. Only this script can see it ([its own folder](#where-things-are-saved)). `false` asks every time. |
| `SaveAs` | string | `"key"` | The saved key's file name: `<ConfigFolder>/<SaveAs>.key`. |
| `OnSuccess` | function | - | `function(key, info)`, called when a key is accepted. `info` is [what the key is worth](#what-a-key-tells-you). |
| `OnForget` | function | - | `function()`, called when the user logs out of their key. |
| `ResetOnForget` | boolean | `true` | On logout, put `Premium` toggles, sliders, dropdowns and colour pickers back to their defaults. See below. |
| `ForgetButton` | boolean | `true` | The **Forget key** button on the key card. `false` takes it away, so people can only log out with your own button that calls `Window:ForgetKey()`. |
| `TitleColor`, `TextColor` | [a text color](#text-colors) | the theme's | The colors of the card's title and its text. |

- Keys are trimmed of spaces at the ends before checking. An empty box says "Enter a key first."
- **A saved key is checked again every run**, so turning it off on your server (or removing it from `Keys`) revokes it. Nyx checks it during the startup animation, so a valid key goes straight to the menu with no key card. If your server is still answering when the animation ends, the card shows **Checking your key** for up to four seconds, then opens the key card. A late "yes" is still accepted the moment it arrives. If the saved key doesn't work anymore, the card says why.
- When a key is accepted, every `Premium` element, section and tab unlocks, and `Window.KeyValid` becomes `true`.
- `Window:OpenKey()` opens the key card at any time. There's also a [key button](#the-key-button) in the window header.
- While the key card blocks the menu, [keybinds](#keybind) do nothing.

### The key button

The key button sits at the top right of the window. Without a key it glows and says **No key**, so nobody can miss it. With a key it's a plain button with a green dot. `Button` changes both:

```lua
KeySystem = {
	Keys = { "abc" },
	Required = false,
	Button = "Gold",                 -- the look once a key is active
},
```

```lua
Button = {
	NoKey = "Button",                -- without a key: a bright "Enter key" button
	Look = "Dot",                    -- with a key
	Plans = {                        -- with a key, for each plan
		Premium = "Medal",
		Pro = { Look = "Neon", Text = "{plan}" },
		Ultra = { Look = "Galaxy", Shape = "Hexagon", Click = "Plans" },
	},
},
```

| Option | Type | Default | What it does |
|---|---|---|---|
| `NoKey` | string, table or `false` | `"Alert"` | How it looks without a key. `false` makes it a plain grey button. |
| `Trial` | string or table | like `NoKey`, without moving | How it looks during a [free trial](#free-trial). |
| `Plans` | table | - | How it looks for each [plan](#plans), by the plan's name. Without plans, use [the key's tier](#what-a-key-tells-you). |
| everything below | | | For a working key. The same options work inside `NoKey`, `Trial` and each plan. |

| Option | Type | Default | What it does |
|---|---|---|---|
| `Look` | string | `"Dot"` | A look from the list below. |
| `Text` | string, function or `false` | depends on the look | Words next to the icon. `{plan}` becomes the plan's name and `{time}` the time left on the key (`Lifetime` if it never ends, `Active` if the service doesn't say). A function gets `(window, state, plan)` and is asked twice a second. |
| `Icon` | string or image ID | the plan's icon, or `"key"` | The picture on it. |
| `Color` | color or gradient | the plan's color, or `"Accent"` | The color most looks are built from. |
| `Click` | string or function | `"Key"` | What it does when pressed. See below. |
| `Tooltip` | string or `false` | tells if a key is active | The text when you hover over it. |
| `Mark` | string or `false` | depends on the look | The small sign in the corner: `"Dot"` or `"Check"`. |
| `MarkColor` | color | `"Success"` | Its color. |
| `Shape`, `Outline`, `Background`, `Glow`, `Animate` and the rest | | | Everything from [How icons look](#how-icons-look), except `Padding`, `Corner` and `Fill`. `Shape` is for buttons without words. |

**Looks made for the button:**

| Look | What it looks like |
|---|---|
| `"Dot"` | The plain button with a green dot. |
| `"Check"` | The plain button with a green check mark. |
| `"Ring"` | A colored ring around a dark button. |
| `"Tint"` | Softly colored and see-through. |
| `"Plan"` | Filled with the plan's color, with its icon and name. |
| `"Timer"` | A clock with the time left on the key. |
| `"Alert"` | Glowing outline that says "No key". The default without a key. |
| `"Button"` | A bright "Enter key" button with a shine running over it. |
| `"Locked"` | A red lock that says "Locked". |
| `"Quiet"` | The plain button with nothing on it. |

All [icon looks](#how-icons-look) work too, except `Classic`: `Medal`, `Solid`, `Sticker`, `Glass`, `Neon`, `Gold`, `Silver`, `Bronze`, `Ice`, `Fire`, `Toxic`, `Galaxy`, `Rainbow`, `Dark`, `Light` and `Minimal`. With plans, every plan gets its own icon and color by itself, so `Button = "Medal"` is already different for each. `Nyx.KeyButtonLooks` lists every name.

**What a click does:**

| `Click` | What happens |
|---|---|
| `"Key"` | Opens the key card. |
| `"Plans"` | Opens the [plans](#plans) pop-up. Without plans it opens the key card. |
| `"None"` | Nothing. |
| a link | Copies it, like `"https://discord.gg/yourserver"`. |
| a function | Runs it with `(window, state, plan)`. `state` is `"Key"`, `"NoKey"` or `"Trial"`. |

- `Button = false` takes the button away.
- `Window:SetKeyButton(options)` changes it later. It takes the same things and starts from the defaults again.
- When `Click` isn't `"Key"`, people can't reach **Forget key** from there. Add your own button that calls `Window:OpenKey()` if they should be able to log out.
- Windows under 600 pixels wide, like on phones, show the button without words, so the title still fits.
- With `Required = true` the key card covers the menu until a key works, so people only see the look for a key or a trial.

### Showing how long a key lasts

Off unless you turn it on. One line shows people how long their key still works:

```lua
KeySystem = {
	Service = { Name = "Luarmor", ScriptId = "your script id" },
	ShowTime = true,
},
```

The time left then counts down next to your menu's title, like `29d 4h`, and the key card gets a box with the time left and the date. You can also put it in any tab with [`AddKeyTime`](#key-time).

It turns yellow when the key is almost over and red for the last minutes. Without a key nothing is shown, and during a [free trial](#free-trial) you see the trial's time instead.

```lua
ShowTime = {
	Where = "Title",
	Format = "Date",
	Warn = { "1d", "1h" },
	Lock = true,
},
```

| Option | Type | Default | What it does |
|---|---|---|---|
| `Where` | string or list | `"Both"` | `"Title"`: next to your menu's title. `"Card"`: on the key card. `"Both"`: both. `ShowTime = "Title"` is short for `ShowTime = { Where = "Title" }`. |
| `Format` | string | `"Left"` | What the title shows. `"Left"`: the time left, like `29d 4h`. `"Date"`: the day it ends, like `21 Jan`. |
| `Lifetime` | string or `false` | `"Lifetime"` | The word for a key that never ends. `false` shows nothing for those. |
| `Unknown` | string | - | A word for keys whose service doesn't say when they end, like `"Active"`. Without it, nothing is shown for those. |
| `Color` | color | `"Success"` | The color while there's plenty of time. |
| `Icon` | string or image ID | depends on what it shows | The picture in the title. |
| `Bar` | boolean | `true` | A bar on the key card that gets shorter. Only shown when the service also says when the key started. |
| `Warn` | string, list or `false` | `{ "1h", "10m" }` | When to show a notification that the key is almost over: [times](#times) like `"1d"`. Someone who starts your script with less time than that is told right away. |
| `Lock` | boolean | `false` | What happens when the time is up while your script is running. `false`: they can go on, and need a new key the next time. `true`: the key is checked once more, and if it's really over the menu locks and the key card comes back. |
| `Ended` | string | `"Your key has ended."` | What the key card says after `Lock`. |
| `OnEnd` | function | - | `function()`, called when the time runs out while your script is running. |

**Which services say when a key ends:**

| Service | End date | Bar |
|---|---|---|
| Luarmor, Panda | yes | no |
| KeyAuth, Polar, Keygen | yes | yes |
| Work.ink | yes, except with `OneUse` | yes |
| Keyforge | yes | if it sends the start |
| `"List"` | yes, with a date behind the key | no |
| Your own Nyx server, Linkvertise, LootLabs | yes | yes, with the newest `server.js` |
| `"Web"` | if your server sends `expires` | if it sends `started` |
| Your own `Check` | if you return `Expires` | if you return `Started` |
| `Keys` in your script | they never end | no |
| Junkie | yes, [through your own server](#keeping-the-time-up-to-date). Without one, use `Expires` | yes |
| Platoboost | it doesn't tell scripts: use `Expires` | with `Expires` |
| Gumroad | a purchase has no end date | no |

**When your service doesn't say,** or you know better, use `Expires` in `KeySystem`:

```lua
KeySystem = {
	Service = { Name = "Junkie", ServiceId = "my-service", UserId = "1234" },
	Expires = JD_EXPIRES_AT or "Lifetime",
	ShowTime = true,
},
```

- `JD_EXPIRES_AT` is a variable Junkie fills in, but only inside a script that Junkie protects. The line above is for that. Somewhere else it's empty, and every key would say Lifetime.
- `Expires` can be a Unix time, a date like `"2027-01-31"`, `"Lifetime"`, or a function: `function(key, info) return ends, started end`. `started` is optional and gives you the bar. Returning `nil` keeps what the service said.
- **Use a fixed date.** `os.time() + 86400` is a new day at every login, so the time would start over each time.
- It only changes what people see, and `Lock`. Whether a key works is still up to your service.
- If you find out later, set it yourself: `Window.KeyInfo.Expires = time`. Everything on screen follows.
- When [your own server](#keeping-the-time-up-to-date) knows the key's real end, that counts instead of `Expires`.

**In your code:**

- `Window:GetKeyTime()` gives the seconds left, `math.huge` for a key that never ends, or `nil` without a key or an end date.
- `Window:SetKeyTime(options)` changes the display while the script runs. It takes the same things as `ShowTime`, and `false` turns it off.
- The time comes from Roblox's own clock, so a wrong clock on someone's computer doesn't change it.
- A key with more than 10 years left counts as Lifetime.
- When there's no room next to the title, like on phones, the time is under it.
- The frame, size, place and words are in [`TopBar`](#the-frame-around-the-time).

### Keeping the time up to date

You gave someone 30 more days, and their menu should say so. Your [own server](#your-own-server) can look up a key's real end time, for its own keys and for the ones of your key service. The script asks when it starts, and while it runs it [hears about changes within seconds](#changes-that-arrive-right-away). Time you add, time you take away and a change to lifetime all show up without a restart, and a small notification tells them how much is left. It works the same on Cloudflare and on any other host.

**What you need:**

1. **The newest `server.js` on your server.** In the [Nyx app](#the-nyx-app) that's the **Update** button.
2. **Your key service connected there,** if your keys aren't Nyx keys. For Junkie that's its API key: in the Nyx app, or on your server's page under **Discord bot**. You don't need a bot for it.
3. **Your server's address in the script.** If you have the [player log](#player-log) or Nyx keys, it's there already and you don't have to add anything. If not:

```lua
KeySystem = {
	Service = { Name = "Junkie", ServiceId = "my-hub", UserId = "1234" },
	ShowTime = true,
	TimeSync = { Server = "https://your-worker.your-name.workers.dev" },
},
```

| Option | Type | Default | What it does |
|---|---|---|---|
| `Server` | string | the one from your player log or key service | Your server's address. |
| `Every` | string or number | `"5m"` | How often it asks when [`Live`](#changes-that-arrive-right-away) is off or your server is older than 2.58: a [time](#times) or seconds. A minute at least. `TimeSync = "10m"` is short for `TimeSync = { Every = "10m" }`. |
| `Names` | boolean | `true` | Tells your server which player uses the key, so the Nyx app and the bot can show it. `false` only asks for the time. |
| `Service` | string | the one that accepted the key | Where your server looks the key up, like `"Junkie"`. Only needed with your own [`Check`](#checking-keys-yourself). |
| `OnChange` | function | - | `function(info, old)`, called when the time is different from before. Both look like [`Window.KeyInfo`](#what-a-key-tells-you). |

`TimeSync = false` turns it off.

- **Without anything showing the time,** it only asks once at the start.
- **Services that work:** Junkie, KeyAuth, Luarmor, Keygen, Keyforge, Polar and [your own API](#your-own-api-for-the-bot), everything you can connect to the server. Luarmor and KeyAuth tell scripts the end by themselves, but only when the key is checked.
- **Keys your server can't know** are never sent, like a [list](#key-system) in your script or a [server of your own](#any-other-server), unless you turn `TimeSync` on yourself.
- **[Trial keys](#trial-keys-from-your-key-service) from a key service** get their real time this way too.
- **It never locks anyone out.** If your server is away, isn't updated yet or doesn't know the key, the menu shows the same as before, without an error. Whether a key still works is up to [`Recheck`](#checking-again-while-they-play).
- **When the time is up,** it asks once more before it says so. Someone you just gave more time isn't thrown out.
- **With many players it asks less often,** so your server and your key service aren't flooded. The server looks up 30 keys a minute at most, half of what Junkie allows, and tells the other scripts to wait a little.
- **What your server answers:** when the key ends and when it started, and only to someone who has the whole key. Your API key never leaves the server.

**Who uses which key.** Junkie only knows the Roblox name behind some keys, so the list in the app said "Nobody yet" for keys that were in use. With `TimeSync` your server knows who it is and shows the name in the app, in `/key` and in the player's own card. You can search for the name too. It also uses the names of who's playing right now, and of devices it knows from the player log. The key itself is only saved scrambled, and the name is deleted after 30 days without a run or when you press **Forget**.

### Banned players

Ban people where you manage your keys. When your key service says someone is banned, Nyx closes everything and shows [the blocked screen](#what-a-blocked-player-sees), with your appeal link:

```lua
KeySystem = {
	Service = { Name = "Luarmor", ScriptId = "your script id" },
	Appeal = { Discord = "https://discord.gg/yourserver" },
	BanReason = "You broke our rules.",
},
```

| Service | When the screen shows | Reason and time |
|---|---|---|
| Luarmor | the key is blacklisted | [What you typed](#the-reason-you-typed), with your own server. Without one it's your `BanReason`, because Luarmor doesn't tell scripts. |
| Junkie | the device is banned | The same. |
| KeyAuth | the license or user is banned, or the device or connection is blacklisted | The reason, if you put `{reason}` in the "banned" messages in your KeyAuth app's settings. Keep the word "banned" in the license and user messages, because that's how Nyx knows. |
| Panda | the device is blacklisted, if Panda's answer has that word in it | What Panda says. Its docs don't show the exact answer. |
| Keygen | the user is banned | Your `BanReason`. |
| `"Web"`, or your own `Check` | [you say so](#any-other-server) | Whatever you send. |
| Your own Nyx server | you blocked them | Both. |

#### The reason you typed

Junkie and Luarmor only tell a script that someone is banned, not why. Your [own server](#your-own-server) knows: connect the service there, and the script asks it. So the reason and the time you type in [the Nyx app](#the-nyx-app), in Discord or on the service's own page are on the player's screen.

- **It works by itself** when the script knows your server's address, from the [player log](#player-log), a `Nyx` key service or [`TimeSync`](#keeping-the-time-up-to-date). It needs version 2.56 on your server and in your script.
- **Which one they see:** what the service says, then what you typed, then `BanReason`, then a line that says to ask you.
- **Someone you only blocked** under **Blocked** gets that reason too.
- **200 letters** at most. When your server can't be reached they still get the screen, with your `BanReason`.
- `BanLookup = false` never asks. With `TimeSync = false` it asks without sending the key, and goes by the device and the name.

#### Good to know about bans

- **The others don't have bans, or don't say so.** If one answers with "banned" or "blacklisted" in its message, that counts too. A key that's only turned off, expired or refunded isn't a ban: it says so on the key card.
- **The card shows the start of their key,** and **Copy** copies all of it, so you can find them in your service.
- **With a saved key,** the first time after a ban the startup can already be playing when the answer comes. From then on Nyx asks before it shows anything, for up to 6 seconds. When you unban them, they get in again.
- **A key someone types isn't remembered as banned.** They can start the script again and use another key, unless your service banned their device.
- **`CreateWindow` can already be done** when the answer comes. Stop your own code in `OnBanned`, or check `Window.Banned`.
- **Want to ban by Roblox account, or see who runs your script?** Use the [player log](#player-log) next to your key service. If both ban the same person, your reason and time from there are shown.

### Too many wrong keys

After 3 wrong keys within 30 seconds, the key card waits 30 seconds before the next try. The button counts down, and nothing is sent in the meantime. It works with every way of checking keys. Change it with `Limit`:

```lua
KeySystem = {
	Service = { Name = "Nyx", Server = "https://your-worker.your-name.workers.dev" },
	Limit = { Tries = 5, Within = 60, Wait = 120 },
},
```

| Setting | Default | What it does |
|---|---|---|
| `Tries` | `3` | How many wrong keys start the wait. |
| `Within` | `30` | The seconds they have to fall in. Slower tries don't add up. |
| `Wait` | `30` | How many seconds the wait lasts. |
| `Remember` | `true` | Keeps the count and the wait when someone starts your script again. `false` forgets them. |

- An empty box, a saved key and a service that can't be reached don't count as wrong keys.
- Closing the key card, logging out or starting the script again doesn't reset the wait. It's kept in `<ConfigFolder>/<SaveAs>.wait`, so someone who deletes that file can.
- Someone who edits your script can take it out. The limit they can't take out is the one on the server: [your own server](#server-settings) allows 20 tries a minute from one connection, and some [key services](#key-services) have their own.

### When keys can't be checked

Your server can be down for a while, and so can any other key service. Then nobody can say if a key is right. That's not the same as a wrong key, and Nyx treats it differently:

- **Keys from [your own server](#your-own-server):** if someone's key worked within the last day, they still get in. Others have to wait until the server is back.
- **Every other key service, and your own `Check`:** the key card says **Couldn't check the key right now**. The saved key is still in the box, so one press on **Unlock** tries it again. To let people in there too, set a time:

```lua
KeySystem = {
	Service = { Name = "Junkie", ServiceId = "my-hub", UserId = "1234" },
	WhenDown = "12h",
},
```

| `WhenDown` | What it does |
|---|---|
| not set | One day for keys from your own server, nothing for the others. |
| `"12h"`, `"3d"`, `"7d"` | That long, for every service. 30 days at most. |
| `true` | One day, for every service. |
| `false` | Nobody gets in without a check. |

- **The time starts with the last check that worked,** and every new one starts it again.
- **It never makes a key last longer.** A key that ends today ends today, also during an outage.
- **It only counts for the same key on the same device.** Someone who just got a new key has to wait, and it isn't for [free trials](#free-trial).
- **A clear no is a no.** When a service says a key is turned off or someone is banned, they can't get in this way anymore.
- **While someone is in without a check,** [`Window.KeyInfo.Down`](#what-a-key-tells-you) is `true`. The key is checked again the next time they start your script, or as soon as the service is back with [`Recheck`](#checking-again-while-they-play).
- **What it costs you:** someone who blocks your server's address on their own device can use a key you turned off a day longer. If that's worse for you than an outage, use `WhenDown = false`.
- It's kept in `<ConfigFolder>/<SaveAs>.last`, sealed for that device. With `Save = false` nothing is kept, so it doesn't work.

What else happens when your server is gone is under [When something goes down](#when-something-goes-down).

### Changes that arrive right away

Someone is playing, and you change their key in the [Nyx app](#the-nyx-app), with your [Discord bot](#discord-bot) or on your server's page. Their menu follows by itself, usually within seconds. Nobody has to start the script again:

| You | Their menu |
|---|---|
| add time, take time away or make it lifetime | The time changes everywhere it's shown, and a small notification says how much is left. For more time there's also the [upgrade animation](#the-upgrade-animation). |
| turn the key off, delete it, or take away all of its time | It locks with the reason and asks for a key. |
| turn the key on again, or give a key that ran out more time | It opens again by itself. They don't type anything. |
| make it premium or standard | [Their plan changes](#plans-that-follow-the-key). |
| free the key, and someone else uses it first | It locks, because the key belongs to someone else now. |
| give them a new trial | The **Try it free** button is back. If their trial is still running, it goes back to the full time. |
| block or ban them | The [blocked screen](#banned-players). For Nyx's own bans your script needs Nyx keys or the [player log](#player-log). |
| [switch a feature off](#switching-features-off) or send an [in-game announcement](#in-game-announcements) | They get it, if your script has `Online` or `Analytics` in its [player log](#player-log). |

**What you need:** the newest `server.js` on [your own server](#your-own-server), and its address in your script. If you have Nyx keys or the [player log](#player-log), it's there already and you don't have to add anything. Keys from another service work too, like Junkie or Luarmor, when that service is [connected to your server](#keeping-the-time-up-to-date).

It's on by itself. To change how it works:

```lua
KeySystem = {
	Service = { Name = "Nyx", Server = "https://your-worker.your-name.workers.dev" },
	Live = {
		Every = "10s",
		Unlock = true,
		Tell = true,
	},
},
```

| Option | Type | Default | What it does |
|---|---|---|---|
| `Every` | string or number | `"10s"` | How often it asks if something changed: a [time](#times) or seconds, 5 at least. `Live = "30s"` is short for `Live = { Every = "30s" }`. Your server can ask scripts to go slower, never faster. |
| `Unlock` | boolean | `true` | Opens a locked menu again when the key works again. `false` waits until they type a key or start the script again. |
| `Tell` | boolean | `true` | The small notification when the time changes. |
| `Server` | string | the one from your keys, trial, player log or `TimeSync` | Your server's address. |

`Live = false` turns it off. Then changes count as often as [`Recheck`](#checking-again-while-they-play) and [`TimeSync`](#keeping-the-time-up-to-date) ask. Blocks, switched off features and announcements have their own switch: `Live = false` in the [player log](#player-log).

**How fast it is** depends on how many people play at the same time. The server counts them and tells scripts how long to wait, so there's always room for everything else:

| Playing at once | Cloudflare, free | [Your own host](#on-another-host) |
|---|---|---|
| 10 | about 45 seconds | 5 to 10 seconds |
| 50 | about 4 minutes | 5 to 10 seconds |
| 100 | about 7 minutes | 5 to 10 seconds |
| 500 | half an hour, but [`Recheck`](#checking-again-while-they-play) is quicker then | about 20 seconds |

- **Changes you make on the key service's own website** take a bit longer, because your server only asks the service about each key every 45 seconds or so, and less often when many people play. Changes in the Nyx app and with the bot count at once.
- **The question is tiny.** The script asks "did anything change?" and gets back a short mark. Only when the mark is a new one, it really looks.
- **It never locks anyone by itself.** A new mark only makes the script ask the key's own service, and that decides, [the careful way](#checking-again-while-they-play).
- **Without your own server** a locked menu still looks every 5 minutes if its key works again. Everything else is up to [`Recheck`](#checking-again-while-they-play).
- **When your server is away or older,** nothing breaks. It asks as often as before, and tries the quick way again later.
- **A key someone lost** is asked about less often after a while: every minute after 10 minutes, and every 5 minutes after an hour.
- **Keys your server can't know,** like a [list](#keys-inside-your-script) in your script or your own [`Check`](#checking-keys-yourself), are never sent there.
- **Work.ink, [any other server](#any-other-server) and your own `Check`** only open a locked menu by themselves when `Recheck` is written in your script, because asking could use up a key there.
- **After the blocked screen** they have to start your script again, also when you unblock them. Everything was closed.

### Checking again while they play

A key is checked when someone starts your script. If you cancel it, ban them or refund them an hour later, that has to count too. With your own server that [only takes seconds](#changes-that-arrive-right-away). To be sure, and for scripts without a server, the script also asks the service that accepted the key again every 5 minutes, by itself. What happens then:

| The service says | What the player sees |
|---|---|
| The key still works | Nothing. |
| It's a premium key now, or not anymore | [Their plan changes](#plans-that-follow-the-key) and a notification says so. Nothing locks as long as the key works. |
| The key was turned off, deleted, refunded, moved to another device or it's over | The menu locks with the reason and asks for a new key. Everything that's on is turned off. |
| They're banned or blocked | The [blocked screen](#banned-players), and nothing of your script. |
| Nothing, because it's down | Nothing. Nobody loses their key over an outage, and the script asks less often until the service is back. |

**Nobody gets locked out by accident.** After a no it waits 10 seconds and asks a second time. Only two in a row count. With several services in `Service`, all of them have to say no.

**When you have to write it out.** Without `Recheck` in your script, these aren't asked again, because looking could use up a key or surprise you:

- [`Check`](#checking-keys-yourself) and [any other server](#any-other-server): only you know if asking twice is fine there.
- Work.ink: its keys end after 5 minutes if you didn't change that, so people would be thrown out.

`Recheck = true` turns it on for those too. It also turns on `Online` in the [player log](#player-log), so blocks count while people play. `Recheck = false` turns all of it off, and a key is only checked at the start.

To change how it works, use a time like `Recheck = "1m"`, or a table:

```lua
Recheck = {
	Every = "15m",
	Action = "Lock",
	Grace = "30s",
	OnFail = function(reason, key)
		print("Stopped working:", reason)
	end,
},
```

| Option | Type | Default | What it does |
|---|---|---|---|
| `Every` | string or number | `"5m"` | How often it asks: a [time](#times) or seconds. A minute at least. `Recheck = "10m"` is short for `Recheck = { Every = "10m" }`. Each time is up to 15% earlier or later, so not everyone asks at once. |
| `Action` | string | `"Lock"` | What happens to a key that stopped working. `"Lock"`: the key card comes back. `"Close"`: your script closes. `"Notify"`: they only get a notification. A ban always shows the blocked screen. |
| `Grace` | string or number | none | Tells them first and waits this long, like `"30s"`. Then it asks once more: if the key works again, nothing happens. |
| `Expired` | boolean | `true` | `false` lets people finish when their key runs out while they play. They need a new one the next time. |
| `MaxDown` | string or number | never | Locks the menu when the service couldn't be reached for this long, like `"1h"`. Without it an outage never locks anyone. |
| `Check` | function | - | `function(key, info)`: ask something of your own instead. Return `true` if it's fine, `false, "reason"` if not, `false, { Banned = true, Reason = "..." }` for a ban, or `nil` if you can't tell right now. |
| `OnFail` | function | - | `function(reason, key)`, before anything happens. Return `false` to leave them in. |
| `OnCheck` | function | - | `function(state, info)`, after every check. `state` is `"Good"`, `"Bad"`, `"Banned"` or `"Down"`. |

`Window:RecheckKey()` asks right now and returns the same words, or `"None"` if there's no key to ask about. It works with `Recheck = false` too, for example before someone buys something in your script:

```lua
if Window:RecheckKey() == "Good" then
	print("Still fine")
end
```

**What each service can tell:**

| Service | Notices |
|---|---|
| [Your own server](#your-own-server), [Linkvertise and LootLabs](#linkvertise-and-lootlabs) | Keys that are off, deleted, over or freed and used by someone else, and people you blocked |
| Luarmor, Junkie, Panda, KeyAuth, Keygen | Keys that are off, deleted or over, and bans |
| Platoboost, Polar, Keyforge | Keys that are off, deleted or over |
| Gumroad | Refunds, chargebacks and memberships that ended |
| [A list online](#a-list-of-keys-online) | Keys you took out of the list. GitHub can take about 5 minutes to show a change. |
| [Any other server](#any-other-server), [`Check`](#checking-keys-yourself) | Whatever you answer, bans too |
| Work.ink | Keys with the time from `Time`, and normal keys until Work.ink itself ends them. A key that only works once can't be asked about again, so it stays good until they close the script. |
| [`Keys`](#keys-inside-your-script) | Nothing: they're written in your script, so there's nobody to ask |

- **It never uses up a key or a device.** It only looks. If Junkie says a one-time key was used already, that was this player, so it still counts.
- **A new plan counts too.** When the service says the key has another tier or more time, the [plan](#plans-that-follow-the-key), [`Window.KeyInfo`](#what-a-key-tells-you) and the time that's left change while they play.
- **[Free trials](#free-trial)** are looked at as well, when they're kept on your server or are a trial key from a service.
- **Blocking people who use another service's keys:** add the [player log](#player-log) with your own server. With `Recheck = true` written out it also looks for blocks while people play, unless you set `Online = false`.
- **How much it asks:** 12 times an hour for each player. If your keys and your player log are on the same Nyx server, both go in one question. That server also tells scripts to ask less often when a lot of people are playing. For it to answer the light way, [update it](#history) to 2.44. Older ones work too.
- **What it can't do:** it runs on the player's computer, like everything in your script. Someone who can take the key check out can take this out as well.

### Logging out

Once a key works, the key card has a **Forget key** button. `ForgetButton = false` takes it away. `Window:ForgetKey()` does the same from code. The menu updates straight away, without reloading:

1. The saved key file is deleted, and `Window.KeyValid` becomes `false`.
2. With `ResetOnForget` on (the default), every toggle, slider, dropdown and colour picker that the key had unlocked (marked `Premium`, or inside a `Premium` section or tab) goes back to its `Default`. Their callbacks run, so a feature that was on gets switched off.
3. Every `Premium` element, section and tab locks again.
4. If the open tab can't be looked at while locked (`Preview = false`), the menu moves to the first tab that can.
5. If `KeyPlan` moved the user up a [plan](#plans), they go back to the plan they had before. A plan you set with `SetPlan` stays.
6. `OnForget` runs.
7. With `Required = true`, the menu hides and the key card comes back, as at the start. Otherwise the menu stays open with a short notice.

**What logging out doesn't reset:**

| | Change it with |
|---|---|
| The free trial. After a real key there's none, and a trial never starts over. | [`Trial.AfterKey`](#after-a-key) |
| The count of wrong keys and the wait. | [`Limit.Remember`](#too-many-wrong-keys) |
| How long the key lasts. The end date comes from your key service, and for [Work.ink](#workink) it's kept on the device. | - |
| Bans and blocks. | - |

---

## Your own server

One small server that does all of this for your script. It runs for free on Cloudflare, or [on another host](#on-another-host). Use what you need.

**Already have a key service?** Keep using it for keys and bans. This server is for what it doesn't do: icons, the player log, free trials, and a second place to check keys. If you have none, it can do your keys too.

| | What it does | In your script |
|---|---|---|
| **Icons** | People who use your script see each other's icons. | [`Nyx:AddUserIcons`](#user-icons) |
| **Players** | You see who runs your script and when, and you can block people. | [`PlayerLog`](#player-log) |
| **Errors, switches, messages** | You see [what breaks](#error-reports), [turn features off](#switching-features-off) and [write to everyone](#in-game-announcements) who's playing. | [`PlayerLog`](#player-log) |
| **Configs** | Players send each other their settings with a [short code](#sharing-configs). | nothing |
| **Keys** | You make keys on a web page, and it checks them. Each key works for one Roblox account. | [`KeySystem`](#key-system) with `Service = { Name = "Nyx" }` |
| **Ad links** | People finish your Linkvertise or LootLabs link and get a key by themselves. | [`KeySystem`](#key-system) with [`Service = { Name = "Linkvertise" }`](#linkvertise-and-lootlabs) |
| **Trials** | It remembers which devices had a [free trial](#free-trial), and when it ends. | `Trial` in [`KeySystem`](#key-system) |
| **Discord bot** | You make keys, block people and get [analytics](#analytics) in Discord. | nothing, see [Discord bot](#discord-bot) |

### Making your server

Which way is yours? All of them make the same server, and you can [move everything to another one](#moving-to-another-server) later.

| You want to... | Use |
|---|---|
| Be led through it step by step, with a Discord bot if you like | **[The Nyx app](#setting-up-a-bot-with-the-app).** The easiest way. It checks everything you type in and makes your script too. |
| Do it in the browser, for free, with a safe `https://` address | **[The Cloudflare button](#with-the-cloudflare-button)** |
| Run it on Wispbyte, another bot host or your own machine | **[On another host](#on-another-host)** |
| Give my server a safe `https://` address | **[Get https in two steps](#get-https-in-two-steps)** |

Only want a menu, without keys, icons or stats? Then you don't need a server at all.

#### With the Cloudflare button

You need a free Cloudflare account and a GitHub or GitLab account. You don't write any code.

1. Press this button, sign in and follow the page. You can keep every name it fills in. For `ADMIN_PASSWORD`, make up a password of at least 12 characters that you don't use anywhere else.

   [![Deploy to Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/tazasa/nyx-ui/tree/main/server)

2. Open your server's address in a browser. It ends in `.workers.dev`. The page says **Your server works**.
3. The page shows the lines for your script, with your address already in them. Copy the ones you want:

```lua
KeySystem = {
	Service = { Name = "Nyx", Server = "https://your-worker.your-name.workers.dev" },
	Note = "Get a key in our Discord.",
	Link = "https://discord.gg/yourserver",
	Recheck = true,
},
```

```lua
local Icons = Nyx:AddUserIcons({
	Id = "my-script",
	Server = "https://your-worker.your-name.workers.dev",
	Icon = "star",
})
```

**To make keys,** type your password on that page. A key belongs to the first Roblox account that uses it. You can give keys an end date, turn them off, or free them for another account. The server only keeps a scrambled version of each key, so copy new keys right away.

**Everyone who can read your script can read your server's address.** It contains your account's `workers.dev` name. If that's your own name or part of your email, change it first: in **Workers & Pages**, choose **Change** next to **Your subdomain**. Your password never goes in your script.

[`server/README.md`](server/README.md) explains the page and what to do when something is wrong. [`examples/keys.lua`](examples/keys.lua) and [`examples/icons.lua`](examples/icons.lua) are full scripts.

#### Updating your server

**To update a server [on another host](#on-another-host),** press **Update now** in [the Nyx app](#the-nyx-app). From version 2.54 on your server [gets the new version by itself](#updates-with-one-click).

**With an older server, or if yours can't do that,** you get a file. Press the same **Update** button in [the Nyx app](#the-nyx-app). It asks your server first, and only makes a file when there's no other way. It also says why. If your server isn't in the **History** list, press **Get the update file** there. The file is called something like `update-this-2.44.1.zip`. The number is the version inside. Stop your server, unpack the file over the old ones and start it again. **Don't delete anything there first.** Your keys, players and settings stay, because the update never replaces `settings.json` or `data`.

**Every update has a backup in it.** While the app makes the file, it asks your server for everything and puts it in the folder `backup`: your password and settings, keys, every player with everything on their page, bans, trials, all statistics, announcements, and the bot with its key services and message settings. The update page lists what's inside. When your server starts, it takes what's missing on your host from there, for example when `settings.json` or `data` got deleted. If everything is there, the backup isn't used. Then it deletes the backup.

- **Let your server run while you press Update.** If it's stopped, the app can only put in your password and the bot. The page says so and has **Try again**.
- **The bot's token and the keys of your key services** come from what you typed into the app, in the setup or on the dashboard, because a server never hands them out. The app looks through everything in your History for a token that belongs to your bot. If it was only ever typed in on your server's page, the app can't know it: the page with your file says so, and you can paste it there once. After that the app remembers it. A server that already has your bot keeps it either way.
- **Your password and tokens are in the file,** so don't give it to anyone.
- Your server also keeps a second copy of `settings.json` in `data`. If the first one gets deleted, or has a typo, it uses the copy. To change your password, change it in `settings.json` and restart.

**To update a server on Cloudflare,** replace everything in its `server.js` with the newest [`server/server.js`](server/server.js). If you used the button, do that in the copy on your GitHub, and Cloudflare updates it by itself. If you set it up by hand, choose **Edit code** on your Worker, paste it in and deploy. If you changed settings at the top, change them again. Your keys, blocks, trials, bot, password and address stay. An older server keeps working with a newer Nyx, but without what's new.

> Until December 2026 these were two servers, one for keys and one for icons. If you already have one of those, it keeps working and you don't have to change anything.

### The Nyx app

A program for your computer with two parts:

- **The [dashboard](#the-dashboard)** shows your players, keys, bans and stats, and posts announcements. It opens first.
- **[Set up a bot](#setting-up-a-bot-with-the-app)** makes a server and a Discord bot for you, step by step. You only see it when you press the button.

To get it:

- **Windows:** download **[the Nyx app](https://tazasa.github.io/nyx-ui/bot.html#start)** and open it. It's one file with everything in it, so there's nothing to install or unpack. Windows may stop you the first time, because the program isn't signed with a paid certificate: press **More info**, then **Run anyway**. A few virus scanners guess wrong about unsigned programs for the same reason. All of its code is in the repo, in `tools/app` and `server`.
- **Mac and Linux:** get [nyx-server.zip](https://tazasa.github.io/nyx-ui/nyx-server.zip) and unpack it. Install [Node](https://nodejs.org) 22.13 or newer, open a terminal in the folder and type `npm run app`. The app opens in your browser.

Until version 2.42 it was called Nyx Setup. If you have that one, it turns into the Nyx app by itself, and your history stays.

#### The dashboard

Connect what you already have. You don't need a Discord bot for it, and with a key service you don't need a server either:

| Connect | What you need | What you get |
|---|---|---|
| **A key service** | Its API key. Works with Junkie, KeyAuth, Luarmor, Keygen, Keyforge, Polar, Gumroad and [your own API](#your-own-api-for-the-bot). | Its keys, straight from the service. With Junkie also who's online, starts and bans. [What each one can do](#other-key-services-in-the-bot) is the same as in the bot. |
| **My Nyx server** | Its address and your password. | Everything below, for your server and every key service that's connected to it. |
| **One you set up here** | Nothing, it's one click. | The same. |

Connect as many as you like, and switch between them with the name at the top left. That's also where you give one its own name and color, or disconnect it. Disconnecting only takes it out of the app.

| Page | What's on it |
|---|---|
| **Overview** | Who's online, players, starts, keys and blocks. A chart of the last 7, 30 or 90 days, also as a table, with days in [your time zone](#time-zones). The most used features, executors and games. Each key service with its own numbers. |
| **Keys** | Every key from every service, with a search and filters. Make new ones, add time or take it away, change the note, turn them off, free them from their device or delete them. |
| **Players** | Who ran your script, who's playing and who has a free trial. Open one to see their keys, their [Nyx ID and their HWID](#nyx-id-or-hwid), and to block them. **Customers** are the people who [redeemed a key](#customers) in Discord. |
| **Blocked** | Everyone who's blocked, on your server and at your key services. |
| **Script** | [What broke](#error-reports) and for how many people, and [features you switch off](#switching-features-off). **Script links** [hide your code](#hide-your-scripts-code) from everyone who opens your link in a browser. You don't need a bot for these. |
| **Announce** | Three different things, side by side. **In Discord** posts [news in your channels](#discord-announcements), now or later. **In the game** makes [a pop-up on the screen of everyone who's playing](#in-game-announcements), and you see how it looks while you write. **Giveaways** [hand out keys](#giveaways). In the game works without a bot, the other two need your [Discord bot](#discord-bot). |
| **Messages** | [What your bot posts and how it looks](#changing-how-the-bot-looks): what, how often, how long, which words, logos and colors, with the bot's real message next to it. Needs your Discord bot too. |
| **Builder** | [Builds your Discord server](#the-server-builder) from a template, with a preview next to it. Drag channels around, drop your own pictures in, watch it being built, and undo it if you don't like it. Needs your Discord bot too. |

- **The stats need [`Analytics`](#analytics),** and the players need the [player log](#player-log), both in your script.
- **Your server has to be version 2.42 or newer,** 2.43 for **Messages**, 2.48 for **Builder**, 2.54 for **Script**, **Giveaways** and **Customers**, 2.58 for the pop-ups under **In the game**, and 2.60 for **Script links**. With an older one the app says so and gives you the [update file](#history).
- **Your server's numbers on Overview** are always the latest ones.

**Something changed while you had it open?** The app keeps looking, also at the services you connected, and shows a number on the refresh button: how many things are different since you last looked. Hold the mouse over it to see what, like "2 new keys, 3 starts". A dot on **Keys**, **Players** or **Blocked** shows where it was. Press refresh, and what's new lights up. The number is in the name of the window too, so you see it in the taskbar.

The small arrow next to it has the choices:

| Choice | What it does |
|---|---|
| **Show me a number** | The normal one. Lists only change when you press refresh, so nothing moves while you read. You pick what counts: players and starts, keys, blocked people, announcements, errors. |
| **Refresh by itself** | New things show up right away and light up for a moment. While you're writing something or have a key or player open, it waits and shows the number instead. |
| **Do nothing** | It only asks when you press refresh. |

It looks every 10 seconds, 30 seconds, minute or 5 minutes, as you like. While the window is hidden, it's every 2 minutes at most. What you change yourself isn't counted. It works with every server and key service, older ones too.

- **Your password and API keys stay on your computer,** encrypted in the app's folder like the [history](#history). They only go to your own server, or to the service they belong to.
- **Luarmor** only answers addresses you allowed in your Luarmor profile, so add the one of your own internet connection there.

#### The server has another password after an update

An update never changes your password. If the app says **Your server has another password now**, your server started without its old `settings.json`. Up to 2.44.0 it made a new password then and started empty, for example when the old files were deleted before an update. Since 2.44.1 it takes the old ones from the backup in the update, and if there's nothing to take, it doesn't start and says what's missing.

**Don't delete anything on your host.** Then:

1. Look on your host for the old folder with `settings.json` and `data`. If it's still there, put the new files into it, let them replace the old ones, and start it there. Everything is back.
2. If it's gone, press **Get my old settings** in the app. Stop the server, unpack that file into the bot's folder, let it replace the files there and start it again. Your old password comes back, and so do the bot and the key services you typed into the app. What your server got since then stays.
3. Keys on Nyx and players from before are only in a backup of your host, or in an update file made with 2.44.1 or newer. Keys at Junkie or another key service aren't affected, they were never on your server.

If your server has a new password you want to keep, it's in `settings.json`. Press **Type the new one** in the app. The app also tries the passwords it knows from before by itself.

#### Performance

The app looks at your computer when it starts: processor cores, memory, graphics chip and battery. From that it picks how many pictures a second the moving background gets, 30, 20 or 12. If the computer can't keep up, it goes down by itself. When another window is in front, the background stops.

It looks the same with every choice. To pick one yourself, open the menu with your server's name on the dashboard and choose **Performance**: Automatic, Smooth, Lighter, Saver or Standing still.

#### Discord gets too many requests

Discord only takes so many questions at once. Nyx waits out short breaks by itself. For a longer one, the message says how long it takes, and until then Nyx doesn't ask again.

- **"for this bot":** something asks for the same bot a lot. Check that the bot isn't running in two places, like an old host and a new one, or in another program with the same token.
- **"blocks your internet connection":** that's the connection of the computer with the app. Your bot and its token are fine. Wait until the time is over, or use another connection, like your phone's.
- **"the internet address of this server":** Discord blocks your host's address. On shared hosts many people have the same one, so it's often somebody else's bot. The bot connects by itself afterwards. If it keeps happening, ask your host for another address or use another host.

A new token doesn't help with any of these.

#### What's new after an update

Update your server, and the app shows you what it can do now:

1. Press **Update now** and wait about a minute. With a server older than 2.54, press **Update**, put the file on your host and start your server again.
2. The app notices when it's back.
3. The dashboard opens with a list of the new things. **Show me** opens the right page and lights up the new choice. **Show me all** leads you through them one after the other.

Some things belong in your script instead. For those, **Get the line** shows the line to copy and where it goes.

It lists everything since the version you had, also if you skipped some. You can open it again any time: click your server's name at the top left, then **What's new**.

#### Setting up a bot with the app

Press **Set up a bot** at the top. You pick what you use, paste your keys, and the app checks each one with the real service, so you see right away if something is wrong or missing. It works for Cloudflare and for [any other host](#on-another-host), and you can also set up a server without a bot.

| Step | What you do |
|---|---|
| **Keys** | Take a **Quick start**: keys and a Discord bot, only keys, or only the menu. Or pick where your keys come from: any of the [15 services](#key-services), or several together. No keys? Press **Next**. |
| **Extras** | The Discord bot, stats, player log, a free trial, icons, or your own API. |
| **Server** | Cloudflare, a bot host, or your own machine, like a VPS. Skipped if nothing you picked needs a server. |
| **Details** | Paste your IDs and tokens. **More options** has the rest, like tiers, premium keys or how the key button looks. Long lists have a search bar on top. **Check** asks the real service. |
| **Finish** | Shows what's still missing. You can only finish when there's nothing left. |

On the right you see what it will look like: the key window and the menu in your game, the bot in Discord, and how the parts work together. The name, the [theme](#themes) and the [menu's language](#languages) you pick there go into your script, and you can still change them on the last page. A theme other than Ember colors your new bot too.

**Icons over heads:** pick from all 812 icons, or paste the ID of a Roblox image, with every look, shape, color, glow and animation from [How icons look](#how-icons-look). Once your bot is connected, its emojis and the ones of your Discord server are in the list too. You also choose who picks: you for everyone, or each person in your menu. **Over heads** on the right shows it while you change things. Only options that are functions, like `Filter` and `Each`, have to be added to the script yourself.

**Made a new channel in Discord?** It's in the list as soon as you come back to the app, and what you already picked stays. **Refresh channels** looks again.

**Is the channel private?** Then the bot can't write in it until you let it in: open the channel's settings in Discord, then **Permissions**, and add the bot. The app shows you which channels need that.

**Junkie with the bot:** paste your API key, and the app gets your services and providers from Junkie, so you pick yours from a list. Your user ID is the only other thing to copy: on Junkie, click your account at the bottom of the menu, then **Copy user ID**. The API key only goes to your bot, never in your script.

What you get at the end:

- **A new server on your own host:** one file, like `upload-this-2.44.1.zip`, with the bot, your keys and your channels already set up. Upload it, unpack it there and press **Start**. Then paste the address your host shows into the last page of the app: it puts it in your script and can check if your server runs.
- **Cloudflare, or a server that's running already:** everything is sent to it.
- **Always:** a whole script to start with, or only the lines for the one you have.

When your server runs, **Open it** on the last page takes you straight to its [dashboard](#the-dashboard).

Without a real key, Luarmor, Platoboost, Work.ink, Gumroad, Polar and Keyforge don't say if an ID is right. There the app only checks how it looks, and tells you to try a key first. If you also paste a token for the bot, that one is checked for real.

**You don't have to do anything with the password for a new server on your own host.** It's already in the file. You only need it to open your server's own page, which is there if you want to see everything in a browser, and the last step has a button that copies it.

**Is a server running at that address already?** Then the app tells you. **Keep it** sends everything to the server you have, **Only update it** makes the [update file](#history). A new file would change its password and settings.

**Never share that file.** Your password and your tokens are in it. It's meant for a new server. On one that's running already, the password and settings change to the ones in the file. Your keys and players stay.

The app only runs on your computer. Your tokens go to the services they belong to and to your own server, nowhere else.

#### History

**History** at the top has everything you made or started, so nothing gets lost when you close the app.

- **Open one** to see its script, password and file again, or to change something and make it again. One you didn't finish goes on where you stopped.
- **Out of date** means there's a newer version of the server it uses. The app doesn't offer you its old file anymore, only two ways to a new one: **Update** for a server that's running, and **Rebuild the file** for a new host. **Update** lets your server [get the new version by itself](#updates-with-one-click), without a file. If it can't do that, it makes the update file, with everything new and a backup that's only used when something is missing, so a server that's running keeps its keys and settings. On Cloudflare it copies the new code for you and says where it goes. The mark goes away when you get the update.
- **Sorted by version.** Each entry is under the version it was made with, and the version is in the name of every file: `upload-this-2.44.1.zip`, `update-this-2.44.1.zip`, `settings-back-2.44.1.zip`. The dashboard shows the version your server runs next to its name, and the server's console says it when it starts.
- **Rebuild** makes the whole file again, from everything you typed in, with the newest version. Use it when the file is gone, when you move to another host, or when you want to start fresh. If your server answers, its keys, players and statistics are in the file too. On a host that's in use, keys, players and bans stay, and the bot, its channels and its key services change to what you typed in here.
- **Scripts are never out of date.** They load the newest Nyx by themselves.
- **Made your bot before there was a history?** Press **Get the update file**.
- **Delete** one with the bin next to it, or all of them with **Delete all**. That only clears the list: your files and servers stay.

It's only on your computer, in the app's folder, and it's encrypted. The key for that is in the same folder, so it keeps out a quick look, not someone who uses your computer. If you share the computer, turn off **Keep a history**. The app keeps the last 60.

**It updates itself.** Each time you open it, it looks in [Nyx's repo](https://github.com/tazasa/nyx-ui/tree/main/server) for a newer version, gets only the files that changed, checks them and goes on with them. It keeps looking while it's open: when something new is out, a button like **Update to 2.60.0** shows up under its name, and nothing you typed gets lost when you press it.

**Your files always get the newest version.** Before the app makes a file, it looks once more. If there's something newer, it updates itself first and then goes on with your file. If it can't reach GitHub or can't load the new version, it makes the file anyway and tells you which version is in it.

Without internet it opens the version you have. If a new version doesn't start, it goes back to the one before. GitHub sees your IP address when the app looks, like when you open a website. Nothing you type is sent there.

**On Windows** it needs a 64-bit Windows 10 or 11. It keeps about 120 MB in `%LOCALAPPDATA%\Nyx Setup`. To remove it, delete the program and that folder. Your history is in there too. The files it makes end up in your Downloads.

If you'd rather build the program yourself: `python tools/app/build.py` makes it from the files in this repo, on Windows with Python. It gets Node and Microsoft's WebView2 files first.

### On another host

Your server also runs on a normal host, like the ones people use for Discord bots. Then Cloudflare's daily limit doesn't count, which helps most with [icons](#when-your-script-gets-busy). It does the same as on Cloudflare, with the same page.

**[Download nyx-server.zip](https://tazasa.github.io/nyx-ui/nyx-server.zip)**

Your host needs:

- **Node 22.13 or newer.** On an older one it stops and says so.
- **An address with a port,** like `node1.example.com:25565`. Your script and your browser reach the server there.
- **Files that stay** when the server restarts. Your keys are in one.
- **About 150 MB of memory.** With less it still runs, but it can't [start itself again](#when-it-crashes) after a crash. It has nothing to install.

Hosts for Discord bots, like Wispbyte, are worth a look. Free plans change often and can stop your server, so check these four things and their rules first.

**The easiest way is [the Nyx app](#the-nyx-app).** It makes one file with everything set up in it. Without the app:

1. Make a server for **Node.js** at your host.
2. Upload `nyx-server.zip` to its files and unpack it there. `index.js` has to be at the top, not inside another folder.
3. Set the start file to `index.js`, if your host asks, and press **Start**.
4. Open the new file `settings.json`. It has your password. You can change it to one of your own with at least 12 characters, then restart.
5. Open the address your host shows for your server, with `http://` in front and the port behind it. Type your password. The page works like the one [above](#making-your-server), and the lines for your script have your address in them.

**The bot shows as online here,** because it stays connected to Discord. Under its name it says `✨ Created by Nyx`. [Setting it up](#setting-up-the-bot) is the same, and it works without `https://`.

**Never share `settings.json` or the `data` folder.** Your password, keys and players are in there. Download the newest file from `data/copies` now and then, because a free host can disappear.

#### When it crashes

From version 2.41 on it takes care of that by itself, so you don't have to do anything. Is your server older? [Update it](#history) once. Your keys, players and settings stay.

- **It starts again** when it crashed, ran out of memory or got stuck. That takes a few seconds. If it keeps crashing, it waits longer each time, up to a minute. The bot writes it in your staff log.
- **It keeps copies of your data** in `data/copies`, one for each of the last 7 days. Today's is renewed every hour. When there's a lot of data, it keeps fewer days.
- **If your data is damaged or gone,** it puts the newest good copy back and tells you from when it is. Keys you made after that are gone, so make those again. The damaged file stays as `data/damaged.db`. If there's no copy yet, it keeps going with what it can still read. If nothing can be read anymore, it starts empty and says so, and you upload a new file from the Nyx app.
- **If the disk is full,** it deletes older copies to make room. People with a key still get in.
- **If your port is still taken,** it tries again for half a minute. Then it stops and says so in your host's console.

**To go back to an older day,** stop the server, copy that day's file from `data/copies` to `data`, name it `new.db` and start the server. Everything in it is like on that day again, and keys and players that came later stay. What you had before is kept as `data/copies/replaced.db`.

Only the host itself can't be fixed from inside. If it's off, your server is off, and [your scripts go on without it](#when-something-goes-down).

#### Updates with one click

From version 2.54 on, your server can get new versions by itself. There's no file to unpack anymore:

- **In [the Nyx app](#the-dashboard):** press **Update now** when it says there's an update, or open **Updates** in the menu under your server's name. **Update** in the **History** does the same.
- **In Discord:** `/settings`, **Updates**.
- **On your server's own page:** under **Backup**.

It gets the new files from [Nyx's repo](https://github.com/tazasa/nyx-ui/tree/main/server), checks that they're exactly the ones listed there, copies your data and starts again. That takes about a minute. Your keys, players, bot and settings aren't touched.

**If the new version doesn't start,** the one from before comes back by itself, and it tells you. The same happens when it crashes within the first minute. The old files are in `data/before` until the next update.

**Without asking:** tick **Get new versions without asking**. Then it looks every few hours. It's off by default. A version that didn't start on your host isn't tried again by itself.

- **The first time you still need the file,** because older servers don't know how to do this. [Update to 2.54](#history) once.
- **On Cloudflare it doesn't work,** because a server there can't change its own code. If you used the button, sync your copy on GitHub instead.
- **It has to run as `index.js` with its [second program](#when-it-crashes),** which puts the old version back. With too little memory for both, or without the right to change its files, the app says so and makes a file for you.
- **Did you change something in `server.js` yourself?** An update replaces it, so write your changes down.

#### A safe address

An address with `http://` isn't encrypted by itself. Since 2.60.0 your server helps with that:

| What | With `http://` |
|---|---|
| **The Nyx app** | Everything between it and your server is encrypted with a key made from your password: keys, players, tokens and backups too. The password itself is never sent. Somebody on the way can't read it, change it or send it a second time. Once the app has seen that your server can do this, it never goes back. |
| **Your server's page** | Encrypted the same way. But the page itself comes over `http://`, so somebody on the way could swap it before you see it. The app doesn't have that problem. |
| **Your script** | Not encrypted. Someone on a player's network, like public Wi-Fi, could read the key and name it sends, or change what a [script link](#hide-your-scripts-code) gives out. Only `https://` helps here. |

**Used an older version with `http://`?** Then your password went over the line as plain text. [Change it](#changing-your-password) once after the update. Commands and programs that send your password themselves still send it in the open, so don't use them with an `http://` address.

#### Get https in two steps

Your host has to offer it. Wispbyte does, also for free servers.

1. **Make a free name on your host.** On Wispbyte, open your server and press **Add a free subdomain**. Pick a name and the ending `.wisp.uno`.
2. **Paste it into the Nyx app.** Click your server's name at the top left, then **Get a safe address**, and press **Set it up**.

Nyx does the rest: it waits until the name works, checks that it's really your server, writes the address into the server's settings and moves the app over. Nothing has to restart, and your keys, players and bot stay as they are. A new name takes a few minutes.

**Then put the new address into your script** in place of the old one, everywhere it's written, and give out the new version. Copies people already have keep working, because the old address goes on.

Good to know:

- **Leave the port out.** Wispbyte's panel shows a port behind the name, but `https://` only works without it. If you paste it with the port, Nyx takes it off.
- **Setting up a new server?** Put the name in at the end of the setup, where it asks for your server's address. Your server learns it from there.
- **Your server has to be 2.61.0 or newer.** The menu only shows **Get a safe address** then. If it's missing, press **Updates** first.
- **`https://` ends at your host.** The last piece, from there to your server, belongs to the host. The Nyx app encrypts what it sends all the way to your server, your script doesn't.
- **"Your host doesn't let the server change settings.json"?** Then the message has the two lines to put in there yourself.

Without a name from your host:

- **Another host?** Look for a subdomain, domain or proxy in its panel, and point it at your server's port. Step 2 is the same.
- **With a domain of your own, Cloudflare can do it for free.** Add the domain there, make a DNS record for your server's IP address with **Proxied** on, and set the port under **Rules**, **Origin Rules**, **Destination Port**. Set the encryption mode to **Flexible**, then do step 2 with your domain. That covers the way from people to Cloudflare. The last piece to your host is still `http://`. This is from Cloudflare's own docs, nobody tried it with Nyx yet.
- **Or only move your icons.** Keep keys, players and the bot on Cloudflare, and put your new address in `AddUserIcons`. Icons are what uses up the limit, and the `Id`s and icons they send aren't secret:

```lua
Service = { Name = "Nyx", Server = "https://your-worker.your-name.workers.dev" },
```

```lua
local Icons = Nyx:AddUserIcons({
	Id = "my-script",
	Server = "http://node1.example.com:25565",
	Icon = "star",
})
```

#### Changing your password

**In the Nyx app:** click your server's name at the top left, then **Change password**. It suggests a long one. The new one counts right away, the app remembers it, and the bot, your key services and your scripts keep working. Copy it if you also use your server's page.

**By hand:** put the new one into `settings.json` and restart. Since 2.60.0 the bot and your key services stay connected this way too.

Did your host set the password itself, as `ADMIN_PASSWORD`? Then change it in your host's panel. There, and on Cloudflare, you have to connect the bot and key services again afterwards.

#### Who can guess your password

- **After 8 wrong passwords an address has to wait,** a minute at first, then longer, 15 minutes at most. The right password doesn't work during the wait either. The same old password over and over counts once.
- **Your [staff log](#the-staff-log) tells you** when somebody keeps typing wrong ones, and when somebody signs in from an address that's new. It only shows the first part of the address. A new password is written down as well. You can switch sign-ins off in `/settings`, **Staff log**. If you picked yourself what's written down there, turn **Sign-ins** on.
- **Some hosts don't pass on who's asking.** Then addresses could be made up, so all of them share one count of 100 wrong ones. An address that signed in before isn't stopped by it.
- **There's one password for everything.** Whoever has it can see every key and player and download it all, so don't share it. Give your staff `/panel` in Discord instead, they don't need it.

#### Made-up players

Anyone can send your server a start with a made-up name, because everything your script knows, the person running it knows too. No signature inside a script changes that. So don't take a single start as proof of anything. To keep somebody from filling your list, one connection can only add 60 new players an hour. More can still play, they just aren't written down.

#### Settings on another host

They're in `settings.json`. Restart after a change.

| Setting | Default | What it does |
|---|---|---|
| `password` | made for you | Your admin password, at least 12 characters. [Changing it](#changing-your-password) keeps the bot and other services connected. |
| `port` | `0` | `0` uses the port your host gives, or 8080 if it gives none. |
| `address` | `""` | Your `https://` address, if you have one. The app [fills it in](#get-https-in-two-steps). |
| `proxy` | `false` | Put `true` if everyone gets "Too many tries" at once. That happens when your host passes visitors on through a public address of its own. Without such a host, leave it off: people could get around the limits. **Get a safe address** turns it on. |

`ADMIN_PASSWORD`, `SERVER_PORT` and `PORT` from your host's panel work too.

#### Moving to another server

This works in both directions, between any two servers from version 2.35 or newer.

1. On the old server's page, press **Save to a file** under **Move to another server**.
2. On the new server's page, load that file.
3. Connect your bot and [ad links](#linkvertise-and-lootlabs) again there. Their tokens aren't in the file.
4. Put the new address in your script.

Your keys, players, blocks, trials and stats come along, and people keep using the same key. Loading a file twice doesn't change anything. Keep the old server until nobody runs your old script anymore. Keep the file to yourself, and delete it when you're done.

### Times

Keys and blocks use the same times. Type a number and a unit:

| Type | For | Also works |
|---|---|---|
| `20m` | 20 minutes | `min`, `minutes` |
| `3h` | 3 hours | `hr`, `hours` |
| `10d` | 10 days | `day`, `days` |
| `2w` | 2 weeks | `wk`, `weeks` |
| `20mo` | 20 months | `mon`, `months` |
| `1y` | 1 year | `yr`, `years` |
| `lifetime` | never ends | `permanent`, `perm`, `forever` |

You can put them together, like `1d 12h`. `m` is minutes and `mo` is months. A month counts as 30 days and a year as 365. The shortest is 1 minute and the longest is 10 years.

**A key's time starts when someone first uses it.** A block's time starts right away.

Your server's page can sort your keys by time left, by length and by when you made them, and your blocks by time left and age. It sorts all of them, also when there are too many to show at once.

### Player log

See who runs your script, and block people who abuse it or share keys. It's off until you turn it on, and it works with or without keys.

```lua
local Window = Nyx:CreateWindow({
	Title = "My script",
	Credit = "Both",
	PlayerLog = {
		Server = "https://your-worker.your-name.workers.dev",
		Appeal = { Discord = "https://discord.gg/yourserver" },
	},
})
```

If your keys already come from this server, you can leave `Server` out. You need [your own server](#making-your-server), from version 2.18 or newer. Reasons, times and sorting need 2.19.

Open your server's address, type your password and open **Players**:

| On the page | What it is |
|---|---|
| **Player** | Their Roblox name, with the user ID below. |
| **Device** | A code like `K7QM-3XWD`. Every device gets its own, and no two are the same. It stays the same when someone switches accounts. Below it is the start of the last key that worked, if they used one from this server. |
| **Last run** | When they last started your script, with the first time below, in your own time zone. |
| **Runs** | How often they started it. If the server turned keys down, it says how many. A high number can mean someone is guessing. |

Above the table are your totals: people today, in the last 7 days, how many of those are new, and in the last 30 days. Use **Find** to look up a name, user ID, device or key start. The same device next to many names is one person with many accounts.

**To block someone,** press **Block account** or **Block device** in their row, or type a name, user ID, [Nyx ID or HWID](#nyx-id-or-hwid) under **Block someone**. Blocking the device also stops their other accounts. Fill these in first:

- **Reason:** they see this, so write it to them. Leave it empty and it says "No reason given."
- **How long:** a [time](#times) like `20m`, `3h`, `10d` or `20mo`, or `permanent`. The block ends by itself.

Blocking someone again changes both. **Unblock** ends it right away. **Sort by** puts the ones that end first, or last, at the top.

#### What a blocked player sees

Two doors slam shut, and then a card shows the reason, the time that's left, their Nyx ID and your appeal link. Nothing else:

- **Nyx asks your server before it shows anything.** If they're blocked, there's no startup, key card, welcome message, menu, notification, keybind or action bar.
- **Your script stops at `CreateWindow`.** Nothing below that line runs, so make the window first and put the rest of your script under it. Code above it has already run.
- **If your server takes longer than 6 seconds,** the script starts normally. When the answer still comes and they're blocked, everything from Nyx closes and they get the same card. Code of yours that's already running doesn't stop by itself: end it in `OnBlocked`, or check `Window.Banned`.

#### The appeal link

Say which kind it is, so the card and its button have the right words. Without `Appeal`, the card has no link.

```lua
Appeal = { Discord = "https://discord.gg/yourserver" },   -- "Copy Discord invite"
Appeal = { Web = "https://your.site/appeal" },            -- "Copy appeal link"
```

Roblox can't open links, so the button copies it. The link is also written on the card. Just the text works too, like `Appeal = "https://discord.gg/yourserver"`: Nyx sees for itself if it's Discord.

#### Player log options

| Option | Type | Default | What it does |
|---|---|---|---|
| `Server` | string | your `Nyx` key server | Your server's address. |
| `Notice` | string | a short line about what's saved | The line players see. Write your own words, or use `false` to [show nothing](#telling-players). |
| `JobId` | boolean | `true` | Saves [which server people are in](#which-server-people-are-in). `false` never sends it. |
| `Appeal` | table or string | the one in `KeySystem` | `{ Discord = link }` or `{ Web = link }`. See [the appeal link](#the-appeal-link). |
| `OnBlocked` | function | - | `function(reason, deviceId)`, called when someone is blocked. |
| `Online` | boolean | `false` | Also sees who's on right now, and blocks people while they play. See [who's online](#whos-online). Turned on by itself with [`Recheck = true`](#checking-again-while-they-play). |
| `Analytics` | boolean | `false` | Counts features, executors and games for your Discord bot, and turns on `Online`. See [Analytics](#analytics). |
| `Live` | boolean | `true` | Blocks, switched off features and in-game announcements [arrive within seconds](#changes-that-arrive-right-away). `false` only asks every 5 minutes. |
| `Errors` | boolean | the same as `Analytics` | Tells your server [what breaks](#error-reports) in your script. |
| `Switches` | boolean | `true` | `false` ignores [features you switch off](#switching-features-off). `true` written out also turns on `Online`. |
| `Messages` | boolean | `true` | `false` never shows the [in-game announcements](#in-game-announcements) you send from Discord or the app. `true` written out also turns on `Online`. |
| `OnSwitch` | function | - | `function(name, off, reason)`, called when a feature is switched off or on again. |
| `OnMessage` | function | - | `function(note)`, called for each [in-game announcement](#in-game-announcements). Return `true` to show it yourself. |

`PlayerLog` can also be just the address, as text.

To stop code that started above `CreateWindow`, or before a slow answer came:

```lua
local running = true

local Window = Nyx:CreateWindow({
	Title = "My script",
	Credit = "Both",
	PlayerLog = {
		Server = "https://your-worker.your-name.workers.dev",
		OnBlocked = function() running = false end,
	},
})
```

**To see what blocked people see,** call this while your menu is open, from a button for example:

```lua
Window:PreviewBlocked({ Reason = "Sharing your key.", Time = "3d", Appeal = { Discord = "https://discord.gg/yourserver" } })
```

It plays the whole thing and brings your menu back when you press **Close**. Nobody gets blocked. Everything is optional: without `Time` it's permanent, and without `Appeal` it uses the one from `PlayerLog`. It returns `false` if something else is in front of the menu.

`Nyx:GetDeviceId()` gives you the player's [Nyx ID](#nyx-id-or-hwid), for a "Copy my ID" button for example.

#### Nyx ID or HWID

Two different codes can stand for the same device. Everywhere in Nyx, the name tells you which one it is:

| | Nyx ID | HWID |
|---|---|---|
| **Looks like** | `K7QM-3XWD` | Longer, like `9f2c41d07b...` |
| **Who makes it** | Your Nyx server, one for each device | Junkie, Luarmor, KeyAuth or another key service |
| **You see it** | In the player log, with free trials, and on the card blocked players get | On the keys of that service, with its name in front, like **Junkie HWID** |
| **Blocking it** | Your server blocks the device, for every account on it | The service bans the device, for every script that asks that service |

- **You can type either one.** `/ban`, `/players`, the app and your server's page all take a Roblox name, a user ID, a Nyx ID or a HWID, and work out which one it is.
- **Is it the same device?** Often your server can tell, and says so: "The same device as the Nyx ID `K7QM-3XWD`". Blocking the HWID then blocks both. The device has to have started your script with the [player log](#player-log) on.
- **Sometimes it can't tell.** Some services make a HWID in their own way, and then it matches nothing on your server. The service can still ban it.
- **A Nyx ID can't be turned back into a HWID.** That's on purpose, so your list never has anyone's real hardware ID in it.
- **A player who sends you a code** from the blocked card is sending you their Nyx ID. A code from the service's own window or bot is its HWID.

#### Who's online

With `Online = true`, your server also knows who's using your script right now:

```lua
PlayerLog = {
	Server = "https://your-worker.your-name.workers.dev",
	Online = true,
},
```

Nyx then tells your server every 5 minutes that they're still there, and stops when the menu closes. `/online` in your [Discord bot](#discord-bot) shows them. Someone who left stays on the list for up to about 12 minutes.

- **Blocking works while they play.** Someone you block gets the blocked screen at their next sign of life, not only when they start your script again.
- **It uses 12 requests an hour for each person.** When many people are on, the server makes it slower by itself, up to once every 30 minutes, to stay near 20,000 a day.
- The line that tells players what's saved says "when you use it" instead of "when you run it".
- It needs your server at version 2.35 or newer. An older one is explained in the console.

#### What it saves

The Roblox name and user ID, the Nyx ID, the first and last run, the number of runs, refused keys, the start of their key, and whether they have a key or a free trial, with its plan and how long it lasts. With a connected key service also [which of its keys they use](#keeping-the-time-up-to-date). With [`Analytics`](#analytics) also the executor, phone or PC, and the game. With [error reports](#error-reports) also which errors they had. Configs they [share](#sharing-configs) are kept with their user ID, so that everyone only has a few. Nothing else.

- **The real hardware ID never leaves the player's computer.** Nyx scrambles it first, and your server turns that into the short [Nyx ID](#nyx-id-or-hwid).
- **Players are told,** unless you [turn that off](#telling-players).
- **It's deleted after 30 days** without a run, except for the [free trials](#free-trial). The server cleans up once a day when someone starts your script, and when you open the list. Blocks stay until they end or you remove them. **Forget** deletes someone right away, for when they ask you to.

#### Which server people are in

Every Roblox server has its own ID, the **JobId**. The player log saves it with each start, so you can see which server someone is in, or was in last. It's on by default, and shows here:

| Where | What you see |
|---|---|
| **The activity channel** | A small line below each person. Not in a channel everyone can see. |
| **`/online`** | Below everyone who's playing. |
| **`/players`**, one player | **JobId** while they play, **Last JobId** once they left. |
| **[The Nyx app](#the-dashboard)** | In **Players** under **Online now**, and on each player's page with a button to copy it. |

Type a JobId in `/players` or in the app's search to find everyone who was last in that server.

- **To pick where it shows,** use `/settings`, **Activity lines**, or **Messages** in the app. Tick only the places you want, or none.
- **To never save it,** put `JobId = false` in `PlayerLog`. The app has it under **More options** of the player log.
- In your own words for the messages, it's `{job}`.

It needs version 2.45 or newer of your server. Roblox Studio has no JobId.

#### Telling players

By default, the key card has a small line that says what's saved. Without a key card, it's a notification the first time. It's your choice whether to show it:

```lua
PlayerLog = {
	Server = "https://your-worker.your-name.workers.dev",
	Notice = false,
},
```

`Notice = "Your own words"` keeps the line and changes the text. In [the Nyx app](#the-nyx-app) it's under **More options** of the player log.

**If you turn it off, say it somewhere else,** like in your Discord or where people get your script. `Notice = false` only hides the line, the same things are still saved. In many countries people have to be told what's saved about them, also when it's only a name and an ID.

**Use it for statistics and stopping abuse, not for ads.** Many Roblox players are children, and privacy laws like COPPA in the US and GDPR in Europe have strict rules about their data, above all for advertising. Don't sell the list, share it or post it where others can see it. You run the server, so following those laws is up to you.

#### Good to know

- **It can be faked.** The script runs on the player's computer, so someone who edits it can send another name or device, or nothing. Blocking works best together with keys from the same server, because then they still need a key that works.
- **Some executors can't tell devices apart.** Nyx then uses the ID Roblox gives the device, or the account if there's none either.
- **It uses one request per start,** and more with [`Online`](#whos-online). With keys from the same server, the check of a saved key counts for both. Before someone sees your key card, it uses one more to ask if they're blocked. That one saves nothing, but the bot can [tell you](#what-the-activity-channel-posts) that someone opened your script without a key.
- **The start waits for your server's answer.** That's usually well under a second, and never more than 6.
- **If your server can't be reached,** nobody is logged or blocked. That includes people who get in through your [backup list](#a-backup-for-your-keys).
- **It only works with your own Nyx server.** Bans from services like Luarmor and Junkie don't need it: they [show the same screen](#banned-players).
- **Blocks only count while `PlayerLog` is on,** or when this server is the one checking the key.

### Analytics

See how your script is doing, right in Discord: who's on, how many people come back, which features they use, on which executor and in which game. Your [Discord bot](#discord-bot) posts it, so you don't need a webhook or Google Analytics.

```lua
PlayerLog = {
	Server = "https://your-worker.your-name.workers.dev",
	Analytics = true,
},
```

You need [your own server](#making-your-server) from version 2.35 or newer. `Analytics = true` also turns on [`Online`](#whos-online).

#### Setting up the channels

1. [Set up your bot](#setting-up-the-bot), if you haven't yet.
2. Make two channels in Discord that only your staff can see, like `#stats` and `#activity`. The bot has to be allowed to see them and send messages there.
3. On your server's page, go to **Discord bot** and pick them under **Analytics in Discord**. Choose what you want to see and press **Save**.

| Channel | What the bot posts there |
|---|---|
| **Stats** | One message that keeps itself up to date, about every 15 minutes. With **Post a daily report**, it also posts yesterday's numbers after midnight in [your time zone](#time-zones), compared with the day before. You can have a weekly one too, and [change the time and what's shown](#changing-how-the-bot-looks). |
| **Activity** | What happens, a few seconds later: starts, new players, keys, free trials, blocked people and [your own events](#your-own-events). [You pick what](#what-the-activity-channel-posts). |

**If everyone can see the activity channel, the bot leaves out player names.** It checks that when you press **Save**, so press it again after you change who can see the channel.

#### What the activity channel posts

Pick it in `/settings` under **Activity**, or in [the Nyx app](#the-dashboard) under **Messages**:

| Quick pick | What gets posted |
|---|---|
| **New people, keys and trials** | The normal one. Someone's first start, first use of a key, keys from ad links, new free trials, and trouble. Starting it again isn't posted. |
| **Every start** | Everyone, each time they run your script, with the free trial or key they have. No extra lines about keys and trials. |
| **Every start, keys and trials** | Both. |
| **Only keys and trials** | Nothing about starts. |
| **Only trouble** | Every 5th wrong key, and blocked people who try. |

You can also tick exactly what you want. **Opened it, but no key yet** is only there: people who saw your key card and didn't get further within about 25 seconds.

**Every start tells you what people have.** So with a long trial you still see each time someone runs your script, not only the day they got it:

> 🚀 **StarryNoob** · **x2** · 2 minutes ago<br>Trial, 3h left · Wave · PC<br>Blox Fruits
>
> 🚀 **PixelPia** · just now<br>Junkie key, 30d left · Delta · Phone<br>Rivals

The name and the time come first, then what they have and use, then the game in small letters. If you want each person on one line, or whole sentences, pick that under [**Activity lines**](#changing-how-the-bot-looks).

It works with every [key service](#key-services), your own keys and [free trials](#free-trial), and says so when someone got in without a key. Your script has to load Nyx 2.43 or newer for that. With an older one the bot only knows about free trials from your own server.

**It doesn't flood the channel:**

- What happens close together goes in one message.
- Each person gets one line in it. If they started it, used a key and started it again, that's one line with **x2**.
- **How often** collects everything for 5, 15 or 60 minutes first. On Cloudflare a post can come up to 15 minutes later when nobody is starting your script.
- **How many lines** stops at 10 or 25 and counts the rest, or shows every single one.

[Changing how the bot looks](#changing-how-the-bot-looks) has the rest: shorter lines, your own words, and logos.

#### What you see

`/stats` in Discord shows today, the last 7 or the last 30 days, and works without a stats channel.

| | What it is |
|---|---|
| **Online now** | People using your script right now, and the most at once. |
| **Players**, **new**, **starts** | How many people, how many of them for the first time, and how often your script was started. Someone who stayed away for more than 30 days counts as new again. |
| **Minutes a day each** | About how long people use it. |
| **Keys, free trials, wrong keys, blocked** | Only for keys and trials on your own server. |
| **Most used** | Your buttons, toggles, sliders and the rest, with how many times people started your script and used them, or had them on already. [You pick how it looks](#most-used). |
| **Your events** | What you count with `Window:Track`. |
| **Executors, devices, games** | What people use, in percent. |
| **Trial or key** | How many people are on a free trial, have a key, or neither, in percent. |

##### Time zones

A day starts at midnight where you are, and you don't have to set anything:

- **In [the Nyx app](#the-dashboard) and on your server's page,** everyone sees the days of their own time zone. If you're in New York and a friend helps you from Berlin, "today" is right for both of you.
- **In Discord,** everybody sees the same message, so it needs one time zone. The bot uses the one of the first person who opens your server in the app or on its page. Change it in `/settings` under **Reports**: pick one, or press **Another time zone** and type a big city like `Lisbon`. **Automatic** goes back to yours.
- **Changes to summer and winter time** are counted right, so one day a year has 23 hours and one has 25.

What to know:

- Until 2.59, a day was always one in UTC, and only its total was saved. Those days stay the way they were counted. On the day you update, today can have some of yesterday evening in it.
- After about 41 days, days are put together for good, in the bot's time zone.
- The most used features, your events, and the starts a key service counts always go by the bot's time zone.

Players, starts, keys and trials are counted for everyone with the player log. Time, features, executors and games need `Analytics = true`.

#### Most used

A feature counts once each time someone runs your script, so moving a slider 50 times is still one. Two things count:

- **Used by hand:** someone pressed it, changed it or switched it on. Switching something off doesn't count.
- **Already on:** a toggle that's on by default, or that a saved config or your script switched on. From a saved config, sliders, dropdowns and the rest count too when they aren't at their normal value. A locked element only counts once it's unlocked.

If something is already on and someone also switches it by hand in the same run, it still counts once. The same goes for an action bar button that switches a toggle: only the toggle counts.

Change the list in `/settings` under **Most used**, or in [the Nyx app](#the-dashboard) under **Messages**. It's the same in the stats channel, the reports and `/stats`:

| Setting | What you can pick |
|---|---|
| **What counts** | Both, only by hand, only already on, or both as two lists. |
| **How it looks** | Numbers in front, numbers behind, all in one line, numbered, medals, or bars. |
| **Numbers** | How many starts, percent of all starts, both, or none. |
| **Names** | Name and section, only the name, or sorted by section. |
| **How many** | 3, 5, 10, 15 or 25, or as many as the other lists. |
| **Leave out** | Tick features you don't want to see. With **Type what to leave out** you can write a whole section, like `Visuals`. They're still counted, so you can bring them back. |
| **An event with the same name** | If you count something with `Window:Track` that's also a button or toggle, it's in both lists. Here you can leave it out of **Your events**. |
| **Title and emoji** | Your own words and emoji for **Most used** and **Your events**, or no title. |

From your script, `Track = false` leaves an element out completely, and `Track = "ESP"` gives it another name in the list. Nyx's own settings are never counted.

Things that are already on are counted from version 2.45 on, and your server has to be 2.45 or newer for it. Older numbers only have what people used by hand.

#### Your own events

**Most used** counts your buttons, toggles and sliders by itself. **Your events** only has what you count yourself, with a line in your script. Use it for things that aren't a button, like beating a boss:

```lua
Window:Track("Opened the shop")
Window:Track("Coins sold", { Count = 25 })
Window:Track("Beat the boss", { Tell = true, Detail = "in 3 minutes" })
```

| Option | Type | Default | What it does |
|---|---|---|---|
| `Count` | number | `1` | How many to add, 100 at most. |
| `Tell` | boolean | `false` | Also posts a line with the player's name in the activity channel. |
| `Detail` | string | - | Extra words for that line, up to 150 characters. |

It returns `true` when it was noted, and `false` without `Analytics`, so you can leave the lines in your script. Events are sent together: a minute after the start, then every 5 minutes and when the menu closes. With `Tell` it takes about 10 seconds.

**Don't put anything private in an event,** like what someone typed.

#### Why not a webhook

A webhook's link has to be in your script. Anyone who finds it can post in your channel or delete the webhook. With this, your script only knows your server's address, and the bot's token never leaves your server. You can still use your own webhook or Google Analytics next to it. Nyx doesn't stop you, but tell your players about it.

#### Good to know about analytics

- **What is sent:** the executor's name, phone or PC, the game's name, the names of the features they used and your events. Never what someone typed or picked.
- **Players are told,** unless you [turned that off](#telling-players). The line about what's saved then also names the executor, the game and the features.
- **How long it's kept:** the executor and game go with the rest of the player after 30 days. Features and events are only numbers, without names, and are deleted after 60 days. The totals of each day stay for 400 days.
- **It can be faked.** Someone who edits your script can send made-up numbers. One internet connection can't send much, and links and pings don't work in the messages.
- **On busy days it counts a sample,** on Cloudflare. Cloudflare's free database allows 100,000 changes a day. From 2,000 starts a day on, your server only counts some of the features and events and multiplies them, so those numbers are close but not exact.
- **Stats and reports run on a timer** that the **Deploy** button sets up, and [another host](#on-another-host) has by itself. On a Cloudflare server you made by hand, or made before 2.35, they only change while people use your script. To add the timer, open your Worker in Cloudflare, then **Settings**, **Trigger Events**, and add a **Cron Trigger** with `*/15 * * * *`.

### Error reports

Something in your script broke for a player? Your server tells you what, on which executor, in which version, and for how many people. You don't need a report from anybody.

```lua
PlayerLog = {
	Server = "https://your-worker.your-name.workers.dev",
	Errors = true,
},
```

With [`Analytics`](#analytics) it's on already, and `Errors = false` turns it off. You need [your own server](#making-your-server) from version 2.54 or newer.

**What gets reported by itself:** every error in a callback of an element, a panel, a list or an action bar button. For everything else in your script, wrap it:

```lua
Nyx:Try("Auto farm", function()
	farm()
end)

RunService.Heartbeat:Connect(Nyx:Wrap("Farm loop", function()
	step()
end))
```

| Function | Returns | What it does |
|---|---|---|
| `Nyx:Try(name, fn, ...)` | `ok, results...` | Runs `fn` like `pcall`, and reports it when it breaks. |
| `Nyx:Wrap(name, fn)` | function | The same function, but errors in it are caught and reported. For events and loops. |
| `Nyx:ReportError(name, err)` | - | Reports something you noticed yourself. |

They also work without a server. Then the error is only in the console, like [every other one](#errors-and-debugging).

**Where you see them:**

- **In Discord,** the bot posts each error once, in your staff log or a channel of its own. When more people have it, the number in that message goes up. The buttons are **It's fixed**, **Ignore it** and [**Switch it off**](#switching-features-off). `/errors` lists them all.
- **In [the Nyx app](#the-dashboard)** under **Script**, and as a line on **Overview** while something is open. This works without a bot.

**It's fixed** closes it. If you use [`Version`](#window-options), you only hear about it again when a newer version has the same error. Without a version, when it comes back a day later.

In `/settings`, **Errors** you pick the channel, from how many people on it's posted, how many an hour at most, if it shows where in the script it happened, and who gets pinged.

- **What is sent:** the error, the name of the element, a few lines of where it happened, the executor, your version and the game. Before it leaves the player's computer, names of players, links, long codes and Windows user names are taken out.
- **It's never the same error twice** from one run, and at most 10 different ones.
- **Errors nobody has had for 30 days** are deleted.
- **Players are told,** unless you [turned that off](#telling-players): the line about what's saved then also says "what breaks".

### Switching features off

A game update broke your teleport? Switch it off for everyone, without giving out a new version. It's locked in the menu with your reason, and works again when you switch it back on.

- **In Discord:** `/switch off`, pick the feature, and write what players see, like "Broken after the game's update". `/switch on` brings it back, `/switch list` shows what's off.
- **In [the Nyx app](#the-dashboard):** open **Script**, then **Features**, and pick it from the list.

You can also switch off a whole section or a tab, by its name. **How long** switches it on again by itself, and **Only in versions older than** leaves the version with your fix alone, if your script has a [`Version`](#window-options).

It needs the [player log](#player-log) with `Online` or `Analytics`, and your server at version 2.54 or newer:

```lua
PlayerLog = {
	Server = "https://your-worker.your-name.workers.dev",
	Online = true,
},
```

- **How fast it is:** at the start of your script right away. Menus that are open usually get it [within seconds](#changes-that-arrive-right-away), and within a few minutes when many people play. The bot says how long it takes right now.
- **A toggle that's on** is switched off first, so its callback gets `false`. When you switch the feature on again, the toggle comes back the way it was.
- **The name** is the section and the element, like `Visuals: Full bright`. With `Track = "ESP"` on the element, that name works too. Big and small letters don't matter.
- **Your own code** can ask, for things that aren't an element:

```lua
if Nyx:IsOff("Auto farm") then return end
```

`Nyx:IsOff(name)` returns `true` and the reason. `OnSwitch` in `PlayerLog` tells you when something changes:

```lua
PlayerLog = {
	Server = "https://your-worker.your-name.workers.dev",
	Online = true,
	OnSwitch = function(name, off, reason)
		print(name, off and "is off:" or "works again", reason or "")
	end,
},
```

`Switches = false` in `PlayerLog` ignores all of it. It isn't a way to stop someone who edits your script: they can take it out.

### In-game announcements

Tell everyone who's playing something, like "Update in 10 minutes". It pops up over the game in the colors of your menu, like a small version of the startup. Nobody has to press anything, and nobody stops playing for it.

Nyx has two kinds of announcements, and they never mix:

| | In the game | In Discord |
|---|---|---|
| **What it is** | A pop-up on people's screens | A message in one of your channels |
| **Who sees it** | Everyone who's playing | Everyone in your Discord server |
| **How long** | 5 seconds to 5 minutes | Until you delete it |
| **In Discord, type** | `/announce game` | [`/announce discord`](#discord-announcements) |
| **In [the Nyx app](#the-dashboard)** | **Announce**, **In the game** | **Announce**, **In Discord** |
| **Its sign and color** | A gamepad, in the bot's color | A megaphone, in blue |
| **Needs** | The [player log](#player-log) with `Online` or `Analytics` | Your [Discord bot](#discord-bot) |

Before it goes out you see it once, and you pick:

| Choice | What's in it |
|---|---|
| **What it's about** | News, Good news, Careful or Not working. It sets the icon. |
| **On screen for** | From 5 seconds to 5 minutes. 15 seconds without a choice. You can type it, like `45s`, `2m` or `1:30`. |
| **Can people close it?** | Yes, with the X or by clicking on it. Or it's **pinned**: nobody can close it, and it goes away by itself when the time is up. |
| **Who sees it** | Everyone who's playing right now, also everyone who joins in the next hour, day or week, or everyone until you stop it. Everybody sees it once. |
| **Place and colors** | Where it pops up, and if it has the colors of your menu or goes by what it's about: green, yellow or red. |
| **Only for older versions** | Only people whose copy is older than the [version](#stop-old-versions) you type see it. |

```
/announce game time:45 seconds pinned:True
```

- **It usually reaches people within seconds,** as fast as [a feature you switch off](#switching-features-off), and it needs the same lines in your script. The bot says how many have seen it.
- **It folds up.** One that's on screen for longer than about half a minute turns into a slim bar after 20 seconds, so it isn't in the way. Moving the mouse over it, or a tap, opens it again.
- **What new ones start with** is under **In-game announcements** in `/settings`, and so is who can send them.
- **Both at once:** write one for Discord and press **Pop it up in the game too**.
- **It needs version 2.58 of the library,** and of your server. A script with an older copy of Nyx still shows it as a notification.

To show it your own way, use `OnMessage` and return `true`:

```lua
PlayerLog = {
	Server = "https://your-worker.your-name.workers.dev",
	Online = true,
	OnMessage = function(note)
		print(note.Title, note.Text, note.Type, note.Duration)
		return true
	end,
},
```

`note` has `Id`, `Title`, `Text`, `Type` (`"info"`, `"success"`, `"warning"` or `"error"`), `Duration` in seconds, `Pinned`, `Place` and `Color`. Without `return true`, Nyx shows it too. `Messages = false` never shows any.

Your script can show the same pop-up without a server: [`Nyx:Announce`](#pop-up-announcements).

### Discord bot

Your own Discord bot for making keys, blocking people and seeing how your script is doing. It has your name and picture, runs inside [your server](#making-your-server), and needs nothing else to host. Your server has to be version 2.35 or newer.

#### Setting up the bot

[The Nyx app](#setting-up-a-bot-with-the-app) can do steps 3 to 5 for you. By hand:

1. Open the [Discord Developer Portal](https://discord.com/developers/applications), press **New Application** and give your bot a name. That name and its picture are what people see.
2. Open **Bot** on the left, press **Reset Token** and copy the token. Leave the rest of that site alone, your server fills it in.
3. Open your server's address, type your password and go to **Discord bot**. Paste the token and press **Connect**.
4. Press **Add it to your Discord server**, choose the server, then go back and press **Refresh channels**.
5. Pick your Discord server, who may use the bot and a channel for the staff log, and press **Save**. You can add channels for [analytics](#analytics) there too.
6. Type `/panel` in your Discord server.

**Make a new bot for this.** A bot can only answer from one place, so one that already runs somewhere else would stop answering there. The page warns you first.

**Never share the token or put it in your script.** Whoever has it controls your bot. Your server stores it encrypted and never shows it again.

#### Bot commands

| Command | What it does |
|---|---|
| `/panel` | Your numbers from [everything you use together](#everything-in-one-panel), with buttons for everything below. |
| `/key make` | Makes up to 25 keys. `time` takes [times](#times) like `30d` or `lifetime`. `for` sends the key to someone in a private message and remembers who it was for. A `note` helps you find it again. |
| `/key find` | Looks up a key, a note or a Roblox user ID. On Junkie also a Roblox name, a Discord ID or a device. Buttons turn it off, add time or take it away, free it from its account or device, or delete it. |
| `/key list` | Your keys, newest first. On Junkie, the menu shows only the used, never used, expired or turned off ones. |
| `/stats` | Players, time played, most used features, executors and games, for today, 7 or 30 days. See [Analytics](#analytics). |
| `/players` | Who ran your script, with buttons to block them. Needs the [player log](#player-log). |
| `/online` | Who's using your script right now. See [who's online](#whos-online). |
| `/ban`, `/unban`, `/bans` | Blocks people by Roblox name, user ID, [Nyx ID or HWID](#nyx-id-or-hwid), with a time and a reason, and lets them back in. With Junkie, their devices are banned there too. |
| `/announce discord` | Posts [news in one of your channels](#discord-announcements), now or later. |
| `/announce game` | [Pops up on the screen](#in-game-announcements) of everyone who's playing. |
| `/announce list` | The last ones of both, side by side. |
| `/switch` | [Switches a feature off](#switching-features-off) for everyone, and on again. |
| `/script` | [Script links](#hide-your-scripts-code): a browser shows a website, not your code. Only for admins. |
| `/errors` | [What broke](#error-reports) in your script, and for how many people. |
| `/giveaway` | [Gives keys away](#giveaways) to people who press a button. |
| `/redeem` | For everyone: turns a key into [the customer role](#customers). |
| `/settings`, **Old versions** | Stops [old copies of your script](#stop-old-versions). |
| `/trial` | Gives a device a [new free trial](#giving-someone-a-new-trial). |
| `/settings` | Changes [how the bot looks and what it says](#changing-how-the-bot-looks). Only for admins. |
| `/server build` | [Builds your Discord server](#the-server-builder) from a template: channels, roles, tickets and pictures. Only for admins. |
| `/server picture` | Uses [your own picture](#pictures-for-your-server) for all banners, a whole category or one channel, or as the server's icon or banner. |

- **Only you see the answers.** Nobody else in the channel sees a key you make or open.
- **Who can use it:** admins of your Discord server, and the staff roles you pick. Those can do everything the bot can, like deleting keys, so never pick a role your customers have.
- **When you pick a role,** everyone can see the commands, but the bot refuses people without it. To hide them, open **Server Settings**, **Integrations** and your bot in Discord.
- **[The staff log](#the-staff-log)** says who did what: which key it was, who uses it and what changed.
- **On Cloudflare the bot looks offline** in the member list. That's normal: it answers when Discord calls it, so nothing has to run all day. On [any other host](#on-another-host) it shows as online.
- **It works in one Discord server,** the one you picked.
- **You don't have one yet?** Make an empty server in Discord, add the bot, and let it [build the rest](#the-server-builder).

#### The staff log

Everything someone changes with the bot or [the Nyx app](#the-dashboard) is written down there, with what it was about:

> ⏳ **@you** added 30 days to a key on Junkie<br>🔑 `JNK-7F2K...9Q` · Premium · My Hub, Paid · order 7<br>👤 **StarryNoob**, **@Starry**<br>⏳ 11 hours left → 30 days 11 hours left

> 🔨 **Nyx app** banned the HWID of a key on Junkie<br>🔑 `JNK-0C4M...X1` · My Hub, Free<br>👤 **vortexq**<br>🖥️ `9f31c07a5be2...`, Nyx ID `K7QM-3XWD`<br>⏳ 3 days<br>📝 Sharing keys

Two buttons below it open that key or that player. Only the one who pressed sees the answer, and only staff can.

| Line | What it says |
|---|---|
| **The key** | Which key it was, with its service, provider or plan, and the note on it. |
| **Who has it** | The Roblox name and Discord account of whoever uses the key, or that nobody used it yet. |
| **The time** | How long the key still works. When you add time or take it away, before and after. |
| **What changed** | Old and new, like `Note: order 7 → vip`, or which channel it was before. |
| **The device** | The HWID and the [Nyx ID](#nyx-id-or-hwid) that got blocked. |
| **The reason** | Why someone was blocked. When you unblock them, what it was for and since when. |

Names are only there if somebody knows them. A key service often only knows a device. Once your script [keeps the key's time up to date](#keeping-the-time-up-to-date) or uses the [player log](#player-log), your server knows the name too.

**Keys are shown by their first and last letters**, so you can tell which one it was, but nobody can copy it from the log. A deleted key is there whole, because it doesn't work anymore. In `/settings` under **Staff log** you can always show the whole key, pick which lines an entry has and which things are written down at all.

**Sign-ins are in there too:** when somebody opens your server with the right password from a new address, and when the password changes. [More about that](#who-can-guess-your-password).

Your server also writes there when it [had a problem](#when-it-crashes).

#### Changing how the bot looks

Type `/settings`. Everything there is a menu or a button, it's saved right away, and **Preview** shows you the result first. Only admins of your Discord server can use it.

**On your computer:** open **Messages** in [the Nyx app](#the-dashboard). It has the same pages, with the bot's message next to them, and it changes while you click.

| Page | What you can change |
|---|---|
| **Activity** | [What gets posted](#what-the-activity-channel-posts), how often, and how many lines at most. |
| **Activity lines** | Neat rows, one line each, whole sentences, or only the names. Slim posts, or with a title and a divider. What they say about people: trial or key, executor, phone or PC, game, which start it is, and their [Nyx ID](#nyx-id-or-hwid). Where the [JobId](#which-server-people-are-in) shows. How the time is written, or no time. One line per person, or a line for everything. |
| **Words** | Every message in your own words, with its own emoji. Titles and lines you don't want can go completely. |
| **Logos and emojis** | [Logos](#logos-of-executors-and-key-services) with the name, only the logo, or none. |
| **Look** | The color (eight themes or your own), cards with a color bar, without one, or no cards, the size of titles, animated, normal or no emojis, the line and the small gray hints at the bottom, and a line of your own. |
| **Stats** | Which numbers, lists and charts are shown, how long the lists are, and the changes in %. |
| **Most used** | [Which features count and how the list looks](#most-used): already on, by hand or both, numbers in front or behind, percent, bars, medals, sorted by section, and what to leave out. |
| **Reports** | Daily, weekly, both or none, at what time, and in which [time zone](#time-zones). The weekly one comes on Mondays. |
| **Keys** | [Which service the bot uses for keys](#which-service-the-bot-uses-for-keys): ask every time, or always the same one. Also what's already filled in when you make a key. |
| **Panel** | Which numbers and buttons `/panel` has. |
| **Discord announcements** | Which channel, ping and kind [one in Discord](#discord-announcements) starts with, and who can post them. |
| **GitHub** | [Posts what's new in your repo](#updates-from-github): which repos, what counts, what it says, where it goes and who gets pinged. |
| **Old versions** | The [oldest version of your script](#stop-old-versions) that still works, what happens to older ones, and who runs what. |
| **Errors** | [What breaks](#error-reports): which channel, from how many people on, how many an hour, and who gets pinged. |
| **Customers** | [The role for people with a key](#customers), what happens when the key ends, and which services count. |
| **In-game announcements** | What [a pop-up in the game](#in-game-announcements) starts with: how long it's on screen, if people can close it, where it is, its colors and who sees it. Who can send them. How often your script asks for them and for [switched off features](#switching-features-off). |
| **Shared configs** | [How long codes work](#sharing-configs), how many each player can have, or none at all. |
| **Staff log** | What gets written down: keys, blocks, new free trials, announcements and settings. [What each entry says](#the-staff-log), and how much of a key it shows. |
| **Channels and staff** | Where the bot posts, and who can use it. |
| **Updates** | Which version your server runs, and [a button to update it](#updates-with-one-click). |

The same start, in each length:

| Length | What it says |
|---|---|
| **Neat rows**, the normal one | 🚀 **StarryNoob** · 2 minutes ago<br>Trial, 3h left · Wave · PC<br>Blox Fruits |
| **One line** | 🚀 **StarryNoob** · Trial, 3h left · Wave · PC · Blox Fruits |
| **Whole sentences** | 🚀 **StarryNoob** started your script, on a free trial (3 hours left), with Wave, on a PC, in Blox Fruits |
| **Only names** | 🚀 **Started:** StarryNoob, PixelPia, Mango x3 |

Neat rows and one line leave the extras out of a game's name: `[UPD 3] Blox Fruits` is just `Blox Fruits`.

**How big the posts are** is for the activity channel and the staff log: **Slim** is only the lines and who made the bot, **With a title** adds the heading and the divider. A title you wrote yourself always shows.

In your own words, names in curly brackets are filled in for you. The bot shows which ones each message has:

```
{player} just joined with {executor}!
```

| Name | What it becomes |
|---|---|
| `{player}` | The player's name. |
| `{details}` | Trial or key, executor, device and game in one go, without the ones you turned off. |
| `{executor}`, `{device}`, `{game}` | One of them. |
| `{access}`, `{left}`, `{plan}` | A free trial or a key, how long it still lasts, and its plan. |
| `{runs}`, `{id}` | Which start it is, like 12, and their Nyx ID. |
| `{key}`, `{count}`, `{service}` | The start of the key, the number of wrong keys, and Linkvertise or LootLabs. |
| `{event}`, `{detail}` | For [your own events](#your-own-events). |
| `{bot}`, `{keys}`, `{time}` | Your bot's name, and how many keys you sent and how long they last. |
| `{winners}`, `{prize}`, `{server}` | Who won a [giveaway](#giveaways) and what, and your Discord server's name. |

Write `-` to leave a title or a line out, and a name like `:potassium:` or `:fire:` for one of your bot's emojis.

**Back to normal** undoes all of it, except your channels and staff. **Created by Nyx** at the bottom, with its icon, stays. Every message gets it right before it goes out, and the server looks at the finished message once more. In a copy where the credit was changed or taken out, the bot can't be connected and only says that the credit was changed. Keys, players and icons go on working there, so nobody who plays is locked out.

#### Discord announcements

News, updates, giveaways or "it's down right now", posted by your bot in one of your channels, in the same style as everything else. Type `/announce discord`, press **Announce in Discord** in `/panel`, or open **Announce**, **In Discord** in [the Nyx app](#the-dashboard). For a pop-up on the screen of everyone who's playing, see [in-game announcements](#in-game-announcements).

1. Write a title or some text, or both. A picture and a button with a link are optional. Discord's formatting works, like `**bold**` and lists, and so do [emoji names](#logos-of-executors-and-key-services) like `:rocket:` or `:delta:`.
2. You see it first, and only you. There you pick the channel, who gets pinged and what kind it is.
3. Press **Post it**, or **Post it later** with a [time](#times) like `3h` or `2d`.

| Choice | What's in it |
|---|---|
| **Kind** | News, Update, Not working, Works again, Event, Giveaway, Reminder, or only your words. It sets the emoji and the color. |
| **Ping** | Nobody, @here, @everyone or a role. |
| **Channel** | Any channel the bot can write in. In an announcement channel you can also share it with the servers that follow it. |

- **`/announce list`** has the last ones, next to the in-game ones. Change one and it changes in Discord too, without a new ping. Delete it and it's gone there as well.
- **Pings need a permission.** Bots invited with 2.42 or newer have it. For an older one, open **Server Settings**, **Roles** and the bot's role in Discord, and turn on **Mention @everyone, @here and All Roles**. Without it the bot says so and posts it without a notification.
- **Staff can't ping more than they may themselves.** Someone who can't use @everyone in that Discord server can't do it through the bot either.
- **Who can post** is all your staff, or only admins. That and what a new one starts with is under **Discord announcements** in `/settings`.
- **Later means up to 15 minutes late** on Cloudflare, because its timer runs every 15 minutes. On [another host](#on-another-host) it's a minute at most.

To post what's new on GitHub without writing it again, [connect your repo](#updates-from-github).

To tell people in the game too, press **Pop it up in the game too** under it.

#### Customers

Give people with a key a role, without doing anything yourself. They type `/redeem` with the key they use in your script, and the bot checks it and gives them the role.

1. Type `/settings` and open **Customers**. In [the Nyx app](#the-dashboard) it's under **Messages**.
2. Pick the role people get. In **Server Settings**, **Roles**, the bot's own role has to be above it. If you let the bot [build your server](#the-server-builder), it uses the customer role from there.

- **It works with every service your bot can look keys up at,** and with your own keys. You can leave some out.
- **One key works for one Discord account,** and one account has one key at a time. Someone with a new key can type `/redeem` again.
- **When the key ends,** is turned off or gets deleted, the role goes away and they get a message with how to go on. Both can be turned off, and the message is in `/settings`, **Words**. The bot looks about once an hour. If a service can't be reached, nobody loses their role.
- **`/redeem` is the only command everybody can use.** Only they see the answer. You can turn it off.
- **All customers** are in `/settings`, **Customers**, and in the app under **Players**. There you can take the role away or look somebody up by their Discord ID.

The bot needs the right **Manage Roles**. If it can't give someone the role, it writes in the staff log what to change.

#### Giveaways

`/giveaway new` hands out keys. In [the Nyx app](#the-dashboard) it's under **Announce**.

1. Fill in how long the key works, how many winners there are (up to 25) and when it ends.
2. Pick the channel, and what else you want: only for people with a certain role, only for Discord accounts older than a week up to a year, who gets pinged, and which service makes the keys.
3. You see how it looks. **Start it** posts it.

People press **Join**. When the time is up, the bot draws the winners, makes a key for each of them and names them in the channel. They get their key in a private message, and with **Get my key** below the giveaway, where only they see it.

- **The draw is fair:** everyone who joined has the same chance. Who left your Discord server can't win.
- **What it says is yours to change:** the title, text and picture when you make it. The **Join** button, the message with the winners and the one they get in private are in `/settings`, **Words**.
- **`/giveaway list`** has the ones that are running and the ones before. You can end one earlier, change it or call it off. After the draw you can pick somebody else for a winner who isn't there.
- **The keys are made when it ends,** not before. If your key service can't be reached then, the winners are drawn anyway, and the staff log tells you to press **Make the keys**.
- **On Cloudflare** it can end up to 15 minutes later, because the server only wakes up that often. On [another host](#on-another-host) it's within a minute.

#### Updates from GitHub

Is your script on GitHub? Then the bot can look there for changes and post them in your updates channel, with what you wrote about them. It comes out as a normal [announcement](#discord-announcements), so you can still change or delete it.

**1. Connect it.** Type `/settings` and pick **GitHub**, or press **Connect GitHub** on your updates channel in the [server builder](#the-server-builder). In [the Nyx app](#the-dashboard) it's under **Messages**, **GitHub**. Then press **Connect a repo** and paste its address, `owner/name`, or your whole `loadstring` line. If the line leads to a file, only changes of that file count. Empty that field to watch everything.

**2. Pick a channel.** If the bot built your server, it already knows your updates channel.

**3. Write something when you change your script.** On GitHub, the page for uploading or saving a file has two boxes: a title, and a bigger one for the description. What you write there is what people read. Or publish a release, then its title and text get posted.

From then on it works by itself. Nothing from before gets posted, and nothing twice.

| Choice | What's in it |
|---|---|
| **What gets posted** | Releases and commits, only one of them, or nothing right now. A commit is one saved change. |
| **Which commits** | All of them, only ones with a description, or only ones with a word you pick, like `[post]`. The word isn't shown to people. |
| **What it says** | Title and description, or only one of them. |
| **Channel** and **Who gets pinged** | Like for an announcement. If the bot built your server, it pings the people who picked the updates role. |
| **Several commits in one message** | On by default. Otherwise each gets its own. |
| **A button to GitHub** | On by default. A private repo never gets one. |
| **Also test versions** | Releases you marked as a pre-release. Off by default. |
| **Show me first** | Off by default. New ones wait in `/announce list` and in the staff log until you post them. |
| **Write it your way** | Your own title, text and button. |

These words work in your own title and text: `{title}`, `{text}`, `{version}` (only for releases), `{repo}`, `{branch}`, `{who}` and `{count}`.

- **These are never posted:** merges, commits with `[no post]` in them, and ones that only have a title GitHub made up, like `Update script.lua` or `Add files via upload`. With a description they are posted, under the title **What's new**.
- **How fast:** on [your own host](#on-another-host) the bot looks about every 5 minutes, a bit less often with several repos. On Cloudflare it's about every 15 minutes. **Look now** looks right away.
- **Up to 5 repos,** each with its own branch and file.
- **To try it,** open your repo there and press **Post the newest one now**.
- **What's left out:** pictures, hidden notes, and lines like `Co-authored-by`. Very long texts are cut, the button leads to the rest. `@everyone` in a description never pings anyone.
- **It only reads.** The bot never changes anything on GitHub, and it never runs anything from there.

**When you need a token**

Public repos work without one on your own host. You need one for a **private repo**, and on **Cloudflare**, because GitHub only allows 60 questions an hour from one address and many people share Cloudflare's.

1. On GitHub, open **Settings**, **Developer settings**, **Personal access tokens**, **Fine-grained tokens**, and make a new one.
2. Pick only the repos the bot should read. Under **Permissions**, allow **Contents** as **Read-only**, and nothing else.
3. In `/settings`, **GitHub**, **More choices**, press **Put in a token**.

It's kept encrypted and never shown again. When GitHub doesn't take it anymore, the staff log says so once.

Your server needs version 2.53 or newer for it.

#### The server builder

Makes your whole Discord server: channels, roles, who sees what, the messages in them, [tickets](#tickets) and [pictures](#pictures-for-your-server). You start with a template and change what you like. Your server has to be version 2.48 or newer.

- **In Discord:** type `/server build`, or press **Server builder** in `/panel`. Only admins of your Discord server can use it.
- **On your computer:** open **Builder** in [the Nyx app](#the-dashboard). It's the same, with your server next to it the way it's going to look. You can drag channels to another place and drop your own pictures in.

1. Pick a template and how big it should be.
2. Change what you want. Nothing happens in Discord yet.
3. Press **Build it**. It says first what the bot is going to do.

The first time, the bot needs a few more rights. Press **Allow it on Discord**, confirm there and come back. It never asks for **Administrator**.

| Template | What it's for |
|---|---|
| **Script hub** | News, keys, help and a place to talk. Fits most scripts. |
| **Active community** | Lots of places to talk, events and voice channels. |
| **Support** | Tickets, quick answers, a waiting room and support calls. |
| **Announcements only** | People read, and only your team writes. |
| **Key shop** | Prices, tickets for buying, and a place for customers. |
| **Beta testers** | Test versions, bug reports and feedback. |
| **Giveaways and events** | Gifts, winners and places to meet. |
| **Small and simple** | A few channels that are easy to look after. |
| **Only tickets** | Adds tickets and support calls to the server you have, nothing else. |
| **Only for your team** | Adds a hidden place for your team, the logs and the stats. |
| **Start empty** | Pick every channel yourself. |

Each one comes in **Small**, **Normal** and **Big**. After that you can change everything:

| Page | What you can change |
|---|---|
| **Channels** | 51 channels to turn on or off, and up to 40 of your own. The name, emoji, topic and slow mode of each one, who sees it and who writes, how many fit into a voice channel, and the order. |
| **Roles** | Team, Moderator, Support and Developer for your team. Customer and Tester, which you give to people. A role for everyone who read the rules, and roles people pick themselves to get pinged for news or giveaways. Names, colors, and your own. |
| **Look** | How the names look, like `💬・general`, `💬┃general` or only `general`, how the categories look, and the color: like the bot, one of eight themes, or your own. |
| **Texts** | What the bot writes: the welcome, the rules, how to get a key, which executors work, prices and more. The quick answers people can pick from a list are here too. |
| **Pictures** | [Banners and the server's icon](#pictures-for-your-server): moving, still, none, or your own for everything, a category or one channel. |
| **Tickets** | [What people can ask, and what happens after](#tickets). |
| **What's already there** | Which of your channels get used, and where the others go. |
| **Executors** | [Which ones work, which don't](#the-executors-message), and how the lists look. |
| **More** | Your script's line and safety: people read the rules first, moderators can also kick and ban, and new people only get a notification when somebody pings them. |

**Changing one part of a message**

You don't have to rewrite a whole message to change one line of it.

- **In the Nyx app:** open **Builder** and click a channel. In the picture of the message on the right, click the title, a line, the picture or a button to change just that. The bin next to it takes it out with one click, and **Undo** brings it back. **Add a line**, **Add a title** and **Add a picture** are below the message.
- **In Discord:** open the channel under **Channels** in `/server build` and pick a part under **Change one part of the message, or take it out**. Empty it to take it out.
- **Lists:** in the welcome you can take out single channels. The list doesn't add new channels by itself anymore after that.
- **Steps and rules** count on by themselves when you take one out.
- **When nothing is left,** the bot writes no message in that channel.
- The line **Created by Nyx** always stays.

Nothing changes in Discord until you press **Update my server**. Your server needs version 2.51 or newer for it.

**When somebody deletes a message**

Deleted one of the bot's messages by accident? Every channel has a button that posts it again, with its picture and its buttons.

- **In the Nyx app:** open **Builder**, **Channels** and the channel, then press **Post the message again** at the top.
- **In Discord:** open the channel under **Channels** in `/server build` and press **Post the message again**.
- **Nothing is posted twice.** If the message is still there, it asks first. When you say yes, the new one goes to the bottom and the old one goes away.
- **It has the words the Builder has right now,** so a text you changed since the last update goes out with it.
- **The stats** have the button too. The staff log and the activity channel don't: what was in there can't be brought back.
- **The whole channel is gone?** Press **Update my server**, then the bot makes the channel again, with its message.
- For an [announcement](#discord-announcements), write it again.

Your server needs version 2.52 or newer for it.

These words turn into something else in every text:

| Word | What people see |
|---|---|
| `{rules}`, `{tickets}`, `{bugs}`, `{help}` and so on | A link to that channel. If it isn't there, the whole line is left out. In the app, **Link a channel** puts in the right word. |
| `{server}` | The name of your server. |
| `{places}` | The list of channels in the welcome. |
| `{executors}` | The executors you picked under **Executors**, each with its logo. |
| `{broken}` | The ones that won't work. |
| `{needs}` | The functions your script needs. |
| `{script}` | Your script's line. |
| `:rocket:`, `:delta:` and so on | That emoji. All names are in [the list](#logos-of-executors-and-key-services). |

##### The executors message

Under **Executors** you pick what goes in it, and the bot writes the message:

> **🧩 Which executors work**<br>**🖥️ SUPPORTED EXECUTORS**<br>**Potassium**<br>**Wave**<br>**Delta**<br><br>**❌ WON'T WORK**<br>Xeno · Solara · JJSploit<br><br>Free and outdated executors are often missing functions the script needs.<br><br>**Not on either list?**<br>Most others run it fine. If the menu opens, you're good.<br>If it doesn't, tell us in **#bugs**<br><br>Needs getconnections · gethui · request

In Discord every name has its logo in front.

| Choice | What it does |
|---|---|
| **Executors your script works with** | The first list. They stay in the order you pick them. |
| **Executors that won't work** | The second list. The [old executors](#logos-of-executors-and-key-services) are in here too. One that you pick here leaves the first list. |
| **How the lists look** | What works gets a line each and the rest sits in rows, or both get a line each, or both sit in rows. More than ten that work sit in rows of three. |
| **Does your script check the executor?** | Pick **Yes** only if your script really stops on executors that can't run it, like with [`BlockUnsupported`](#blocking-unsupported-executors). Then the message says that it refuses to load and names the missing function. |
| **What your script needs** | The small line at the end, like `getconnections, request`. |

- **Without a second list,** that part isn't there. The same goes for the line with the functions.
- **You wrote the message yourself?** Then your words stay the way they are. Put `{executors}` and `{broken}` in, or press **Use the normal message**. Your lists and the picture stay.
- **Nothing changes in Discord** until you press **Update my server**.

Your server needs version 2.53 or newer for it.

**The channels you already have**

- **Nothing of yours is deleted.** A channel with a fitting name, like `#rules`, `#general-chat` or `#changelog`, becomes part of the new server. It gets a new name and place, and everything written in it stays. You can also keep the old names.
- **The channels your bot already uses** for the staff log, the activity and the stats are always kept and used again, whatever they're called.
- **Everything else** stays where it is. If you want it tidier, it can go into an archive category at the bottom.
- **To use another one,** open a channel in the plan and pick yours under **Use a channel you already have**.
- **If everyone could see your staff log,** only your team can afterwards. Open activity and stats channels stay open. You can change both under **What's already there**.

**Afterwards**

- **What's left for you** is on the last card, like giving your team its roles.
- **Change it whenever you like,** then press **Update my server**. Only what's different changes. A channel you renamed or moved in Discord yourself stays the way you made it.
- **Undo it all** deletes what the bot made, and gives your own channels, roles and icon back the way they were. It tells you first where people already wrote something, and you can keep those channels.
- **Sometimes Discord wants a break,** like when many channels get a new name. The bot tells you when it can go on, and does that by itself. On Cloudflare that can take up to 15 minutes, or you press **Go on**.

#### Tickets

People press a button, say what it's about, and get their own channel that only they and your team can see. The builder's **Support**, **Script hub** and most other templates have them. To add only tickets to a server you're happy with, take **Only tickets**.

> **🙋 Ticket 12: Help with the script**<br>Hi **@StarryNoob**, good that you write. Someone from the team answers here soon.<br>**What happens?**<br>The menu closes after a second<br>**Which executor do you use?**<br>Wave

- **For everyone:** **Close**, and **Start a call**, which makes a private voice channel for that ticket.
- **For your team:** **Take it**, so everyone sees who's on it. **Their keys** looks up the keys of that person, for staff who may use `/panel`. You can also add someone to the ticket, or give the person the Customer or Tester role.
- **The support channels:** people wait in the **Waiting room**, where nobody can talk, and your team joins a support call and drags them over.

Under **Tickets** in the builder you choose:

| | |
|---|---|
| **Topics** | Help with the script, Problem with a key, Buy something, Blocked by mistake, Report someone, Something else, and your own. Each one asks up to four questions, which you can change. |
| **Buttons or a dropdown** | How people pick their topic. |
| **How many** | One, two, three or five open tickets per person. Nobody can open more than five in an hour. |
| **When nobody writes** | The bot asks if the person still needs help, and closes the ticket a day later. After 3 days, a week, two weeks, a month, or never. If your team hasn't answered yet, it reminds the team instead and never closes it. |
| **After it's closed** | It can still be read for a day, 3 days, a week, a month or forever, or it's deleted right away. |
| **Who gets pinged** | The Support role, another one, or nobody. |
| **Extras** | Calls, a private message when it's closed, a copy of everything in the ticket log, and a message to your team when somebody waits in the waiting room. |
| **Pause** | Nobody can open a new one for now, and people see why. |

- **To keep a copy of what was written,** the bot has to be allowed to read messages. Turn on **Message Content Intent** on Discord's page for your bot. Without it the ticket log only says who, when and how long.
- **The message about the waiting room** needs [another host](#on-another-host), because on Cloudflare the bot isn't always connected.

#### Pictures for your server

By default everything has pictures of Nyx Island at night, in the color you picked. They can be moving or still, and you can use your own:

| Your own picture for | Where it shows |
|---|---|
| **All banners** | In every channel the bot writes in. |
| **A whole category** | In every channel of that category the bot writes in, like everything under **Keys**. |
| **One channel** | Only there. |

A channel's own picture comes first, then its category's, then the one for all. So you can set one for everything, and change only the few you want to look different. **Use this for all of them** takes away every choice made for a category or a channel. One for all and one for a category need a server with version 2.49 or newer.

When the bot shows your own picture, it writes the title as text below it. The Nyx ones have the title in the picture.

| Where | Size |
|---|---|
| **Banners in channels:** welcome, rules, notifications, quick answers, get a key, how to use, executors, prices, how to buy, tickets and the team's channel | Any, best is 4:1, like 1200 by 300 |
| **Server icon** | A square, 512 by 512 or bigger |
| **Server banner**, on top of the channel list | 16:9, like 960 by 540 |
| **Invite background** | 16:9, like 1920 by 1080 |

- **How to add it:** drop it on its spot in the Nyx app, use `/server picture` in Discord, or paste a link. PNG, JPG, GIF and WebP work, and a GIF moves.
- **How big a file can be:** 9 MB on [another host](#on-another-host) and 1.3 MB on Cloudflare. The app makes big pictures smaller by itself, but not GIFs. For a bigger one, use a link.
- **Moving icons, the server banner and the invite background** only work in servers with enough boosts. That's Discord's rule. Without them the icon is still and the other two are left out. Banners in channels move everywhere.
- **Your server has an icon already?** It stays, until you pick another one. The picture for all banners never changes the icon. The server banner and the invite background can use it too: click them and pick **The one for all banners**.
- **You want the Nyx ones back?** Pick **Moving** or **Still** again. Your picture isn't deleted, so **Your own** brings it back.
- **Any channel** can have a banner, also your own ones, as long as the bot writes a message in it.

#### Other key services in the bot

Your Nyx keys work right away. Under **Key services for the bot** you can plug in others, and the bot can manage those too, [all in the same panel](#everything-in-one-panel). You choose if the bot [asks which one you mean or always uses the same one](#which-service-the-bot-uses-for-keys).

| Service | What you paste | Good to know |
|---|---|---|
| **Junkie** | An API key with **Full API access**. | [Everything it knows](#junkie-in-the-bot): keys, who's online, starts, bans, services and providers. |
| **KeyAuth** | The seller key, and the level new keys get. | Needs KeyAuth's seller plan. Its times are whole days. |
| **Luarmor** | Your API key. The project's ID only if you have more than one. | Only on [another host](#on-another-host) with a fixed IP address, which you allow in your Luarmor profile. Its times are whole days. |
| **Keygen** | An admin or product token, and your account. The policy's ID only if you have more than one. | |
| **Keyforge** | An API key. The product's ID only if you have more than one. | It has no list of keys, so look them up one by one. |
| **Polar** | An access token with `license_keys:read` and `license_keys:write`, and your organization's ID. | Keys come from sales, so the bot can't make them. |
| **Gumroad** | An access token and your product's ID. | Keys come from sales, so the bot can't make or list them. |
| **Own API** | An address and a password you make up. | For any other database or service. See [below](#your-own-api-for-the-bot). |

The bot hides the buttons a service has nothing for. Panda, Platoboost and Work.ink aren't in the list, so use their own pages. Luarmor doesn't work from a free Cloudflare server, because that has no fixed address. Lemon Squeezy and LicenseGate are only there if you connected them before, because [neither gets updates anymore](#key-services). **Remove** forgets a service's token right away.

#### Which service the bot uses for keys

Type `/settings` and open **Keys**. It works with Nyx and every service in the table above:

| Choice | What happens |
|---|---|
| **Automatic** | The normal one. **New key** only has a dropdown if there's something to pick from. Nyx is in it once you have Nyx keys. |
| **Ask every time** | **New key** always has a dropdown, and `/key make` asks for the service. You pick which services are in it. |
| **Always Junkie**, **Always Nyx**, or any other | No dropdown. **New key**, **Keys** and `/key` use that one, and `/panel` counts its keys. |

- **Services with several providers,** like Junkie, get one more choice under **Always**: ask for the provider, or always use the same one. Then making a key only asks how long, how many and for a note.
- **Polar and Gumroad** make a key when someone buys, so with one of them as the only one there's no **New key** button. Keyforge and Gumroad have no list, so there's no **Keys** button.
- **Find a key** looks in the service you picked first, then in the others. So you still find older keys.
- **Change what's filled in** sets the time, the number of keys and the note that are already there when you press **New key**.

This only changes the bot. Which keys your script takes is up to [`Service` in your script](#key-services).

#### Everything in one panel

`/panel`, `/stats`, `/online`, `/bans` and the reports add up your own server and every service you plugged in. You don't have to switch between them or look something up on another page. Someone who's in two of them counts once.

- **New keys** come from the service you use. With several, [you choose](#which-service-the-bot-uses-for-keys) if the bot asks or always takes the same one.
- **If a service can't be reached,** the panel says which one and still shows the rest.
- **Players, blocked people and free trials** come from your own server, so they need the [player log](#player-log) in your script.

#### Junkie in the bot

Paste your Junkie API key once, in the Nyx app or on your server's page. The bot gets all of this by itself:

| | What you see |
|---|---|
| **Keys** | How many are in use and in all. For each one: the service, provider, folder, tier, devices, executor, who uses it, and when it was made and first used. |
| **Online** | Who's using your Junkie scripts right now, and on which executor. |
| **Starts** | How often your services were started. Junkie only tells the total, so the bot counts how many there are a day, from the first day it's connected. |
| **Bans** | The devices that are banned there. |
| **Services and providers** | Behind the **Junkie** button in the panel. |

- **New key** has a list of your providers. If you make the key for someone, the bot sends it to them, and notes their Discord account on Junkie.
- **A key's buttons** turn it off, add time or take it away, free it, ban its device, delete it and make it premium or standard. **Change** is for its note, how many devices it works on and how many people can use it at the same time.
- **Your script hears about it while people play.** Time you add or take away, a key you turn off or make premium: [their menu changes within seconds](#changes-that-arrive-right-away).
- **"Used, name not known"** means the key was used, but neither Junkie nor your server knows by whom. The name comes with the next start of your script, if it has [`TimeSync`](#keeping-the-time-up-to-date).
- **`/ban` works for people with a Junkie key,** also without the player log. It bans the devices Junkie knows of them, and `/unban` takes that back.
- **It's up to a minute behind.** Junkie answers 60 questions a minute for each API key, so the bot remembers the answers for a moment. New services and providers can take 5 minutes.
- **Keep the API key secret.** It can read and delete all your keys, and even the tokens of your ad links. The bot never asks for those, but someone else could. It must never be in your script.

#### Logos of executors and key services

The bot shows the real logo next to a name, in the activity channel, the stats, the lists and the panel. You don't have to upload anything: it adds a logo to its own emojis the first time it needs one. **Add all logos** in `/settings`, under **Logos and emojis**, gets all of them at once.

| | |
|---|---|
| **28 executors** | Arceus X, Athena, Axis, Delta, DX9WARE, Isaeva, JJSploit, Lucid, Lumen, Lynx, MacSploit, Madium, Matcha, Matrix Hub, Opiumware, Photon, Potassium, Real, Serotonin, Severe, SirHurt, Solara, Synapse Z, Velocity, Volcano, Volt, Wave, Xeno |
| **23 old ones** | Bunni, Codex, Comet, Cryptic, Electron, Evon, Fluxus, Hydrogen, Krnl, Luna, Melatonin, Nezur, ProtoSmasher, RbxCli, Ronix, Script-Ware, Seliware, Sentinel, Swift, Synapse X, Trigon, Visenya, Zenith |
| **Key services** | Every one in [the list](#key-services) that has a logo |
| **Anything else** | A normal sign for other executors, phone, PC, your own API and website |

**The emoji names.** Write one between two colons, like `:potassium: **Potassium**`, and the bot puts in the emoji. It works in the texts of the [server builder](#the-server-builder), in [announcements](#discord-announcements), in the first message of a ticket and under **Words** in `/settings`. A logo the bot doesn't have yet is added when it posts the message. A name it doesn't know stays the way you typed it, and so does everything in `code`. Your server needs version 2.51.1 or newer for it, before that it only worked under **Words**.

An executor's emoji is its name in lowercase, without spaces:

| | Emoji names |
|---|---|
| **Executors** | `arceusx`, `athena`, `axis`, `delta`, `dx9ware`, `isaeva`, `jjsploit`, `lucid`, `lumen`, `lynx`, `macsploit`, `madium`, `matcha`, `matrixhub`, `opiumware`, `photon`, `potassium`, `real`, `serotonin`, `severe`, `sirhurt`, `solara`, `synapsez`, `velocity`, `volcano`, `volt`, `wave`, `xeno` |
| **Old executors** | `bunni`, `codex`, `comet`, `cryptic`, `electron`, `evon`, `fluxus`, `hydrogen`, `krnl`, `luna`, `melatonin`, `nezur`, `protosmasher`, `rbxcli`, `ronix`, `scriptware`, `seliware`, `sentinel`, `swift`, `synapsex`, `trigon`, `visenya`, `zenith` |
| **Services** | `junkie`, `keyauth`, `luarmor`, `keygen`, `keyforge`, `polar`, `gumroad`, `panda`, `platoboost`, `workink`, `linkvertise`, `lootlabs`, `discord`, `cloudflare` |
| **Other signs** | `executor` (any executor that isn't in the list), `pc`, `phone`, `web`, `api` |
| **The bot's own** | `nyx`, `ok`, `no`, `key`, `new`, `search`, `list`, `player`, `online`, `offline`, `ban`, `unban`, `trial`, `time`, `off`, `on`, `reset`, `trash`, `refresh`, `note`, `gift`, `warn`, `stats`, `star`, `bell`, `server`, `rocket`, `gear` |

- **The first row still gets updates.** On December 25, 2026 every one of those had an update in the last two months, and only those can be picked as working in the [server builder](#the-executors-message).
- **The old ones** stopped, or nobody knows when they were updated last. They're here as emojis for your texts, and to say that they [won't work](#the-executors-message). That they're in the list doesn't say they work or are safe. Your server needs version 2.52.1 or newer for them. ProtoSmasher and Sentinel are only letters, because no picture of theirs could be trusted.
- **Any other executor** shows its name with a normal sign.
- **Your own logo, or one that's missing:** open your bot on the [Discord Developer Portal](https://discord.com/developers/applications), go to **Emojis** and upload a picture with one of the names above, or with the name of an executor that's missing, without spaces. Then press **Look for new emojis** in `/settings`. Yours is always used before ours.
- **For somewhere else:** [nyx-logos.zip](https://tazasa.github.io/nyx-ui/nyx-logos.zip) has all of them as pictures, 128 by 128 pixels.
- **They belong to their makers.** They're only there so you can see what's what, and none of them has anything to do with Nyx.

#### Bot emojis

Press **Add the Nyx emojis** for 30 animated ones. They belong to your bot, so they work in every channel and nobody needs Nitro. Without them the bot uses normal emojis.

To use your own, upload a zip with GIF, WebP or PNG files. The file's name decides where it goes: `ban.gif` is for blocking. Each one can be 256 KB at most, and 128 by 128 pixels looks best. These are the names:

`nyx`, `ok`, `no`, `key`, `new`, `search`, `list`, `player`, `online`, `offline`, `ban`, `unban`, `trial`, `time`, `on`, `off`, `reset`, `trash`, `refresh`, `note`, `gift`, `warn`, `stats`, `star`, `bell`, `server`, `rocket`, `gear`, `post` (a Discord announcement), `game` (an in-game one)

Many common names work too, like `check`, `cross`, `clock`, `lock` and `hammer`. The page tells you which files it had no place for. You only have to put in the ones you want to change.

#### Your own API for the bot

For a database or key service that isn't in the list. The bot sends a `POST` with JSON to your `https://` address, with the header `Authorization: Bearer` and your password. Check that password first. `do` says what to do:

| `do` | Also sent | Answer |
|---|---|---|
| `test` | - | `can`, a list of the ones you support, like `["make", "find", "list", "off", "on"]`. Without it, the bot shows every button. |
| `make` | `count`, `lasts` in seconds (`0` is lifetime), `note` | `keys`, a list of the new keys as text |
| `find` | `find`, what someone typed | `keys`, a list of matching keys |
| `get` | `id` | `keys`, with that one key |
| `list` | `from`, `count` | `keys`, and `total` |
| `off`, `on`, `free`, `remove` | `id` | - |
| `more` | `id`, `seconds`: less than 0 takes time away | - |
| `ban` | `id`, `reason`, `lasts` | - |
| `online` | - | `total`, and `names` as a list of text |

Always answer with `"ok": true`, or with `"ok": false` and a `message` that the bot shows. A key in `find`, `get` and `list` looks like this. Only `id` is needed:

```json
{ "id": "42", "title": "ABCD-1234", "note": "For Sam", "who": "Roblox ID 1", "lasts": "30 days", "left": "12 days", "off": false, "tied": true }
```

`tied` means the key belongs to an account or device, so the bot shows **Free it**. Add `until`, the end as a Unix time, so [scripts can show it](#keeping-the-time-up-to-date). `since` is when the key started, for the bar. A lifetime key has no `until` and says `"left": "Lifetime"`.

### When your script gets busy

Cloudflare's free plan allows 100,000 requests a day, for your whole account. [On another host](#on-another-host) that limit doesn't count, and icons only start to slow down with 20 times as many people.

- **Keys** use one each time someone starts your script. The [player log](#player-log) goes along with it, or uses one by itself if you don't have keys here. Someone without a saved key uses one more.
- **[A key's time](#keeping-the-time-up-to-date)** uses one at the start for keys of another service, and up to 12 an hour for each person while your script shows the time and [`Live`](#changes-that-arrive-right-away) is off.
- **[Changes that arrive right away](#changes-that-arrive-right-away)** use about 20,000 a day at most on Cloudflare, no matter how many people play. The more there are, the longer each script waits.
- **[Free trials](#free-trial)** use one each time someone without a key starts your script, and one for pressing the button. With `Count = "Playing"` they also use one every few minutes: 30 an hour for each person on a 1 hour trial.
- **[Who's online](#whos-online)** uses up to 12 an hour for each person, if you turn it on. [Analytics](#analytics) adds one or two each time someone runs your script. [Switched off features](#switching-features-off) and [in-game announcements](#in-game-announcements) come with the same requests, so they cost nothing extra.
- **[Error reports](#error-reports)** use one for up to 3 errors, and only when something breaks. **[Sharing a config](#sharing-configs)** uses one, and loading one too.
- **The [Discord bot](#discord-bot)** uses one for each command or button.
- **Icons** use 60 to 120 an hour for each person, with the default `Update`.

**Icons slow down by themselves,** so there's always room for keys. The server counts who's on and tells each script how long to wait, aiming for at most 75,000 requests a day for icons:

| People on at once | How often icons update |
|---|---|
| Up to 25 | Every 30 seconds, or your `Update` |
| 50 | Every minute |
| 100 | Every 2 minutes |
| 300 | Every 6 minutes |
| 780 or more | Every 15 minutes, the slowest it gets |

Your own icon still changes right away for you. The others see it at their next update.

**If the requests run out anyway,** icons stop updating and the server can't check keys until midnight UTC. People whose key worked within the last day [still get in](#when-keys-cant-be-checked). What helps the others, best first:

1. **[Set up a backup for your keys](#a-backup-for-your-keys).** It's free, and everyone who has used their key before gets in.
2. **Move your icons to [another host](#on-another-host).** `Service` and `AddUserIcons` each have their own `Server`, so they don't have to be the same one. Icons can also go to [a web server you made yourself](#sharing-icons-another-way), or keys can use another [key service](#key-services).
3. **Get Cloudflare's paid plan.** It costs $5 a month and includes 10 million requests a month. Then raise `ICONS_PER_DAY` in the [server settings](#server-settings), to `250000` for example.
4. **Turn icons off.** Leave `Server` out of `AddUserIcons`, and people only see their own.

**The database has a limit too:** Cloudflare counts how many entries your server reads in a day. With more than 500 keys or players it remembers how many there are for a while, instead of counting them all each time somebody opens `/panel` or the dashboard. New players and keys are still in there right away.

**What doesn't help:**

- **A second database, or a second server on the same account.** The limit counts every request to your account.
- **A second free Cloudflare account to get more requests.** Cloudflare's [terms](https://www.cloudflare.com/terms/) don't allow getting around its limits, so you could lose your server.

### When something goes down

Every part works on its own. If one stops, the others go on:

| What stops | What happens |
|---|---|
| **Discord** | The bot can't answer until Discord is back. Then it connects again by itself. Keys, players, blocks, trials and icons go on, because they don't need Discord. News for your channels waits, up to 300 lines, and comes later. |
| **Junkie or another key service** | The bot says which one doesn't answer and still shows everything else. In your script, [`WhenDown`](#when-keys-cant-be-checked) decides if people get in. |
| **One message of the bot** | If Discord doesn't accept it, the bot sends it again without your own emojis. If that doesn't help either, only that one message is missing. |
| **One change the server can't save** | Someone with a working key still gets in. |
| **The program itself** | [On another host](#when-it-crashes) it starts again by itself within seconds. On Cloudflare every request runs on its own, so one that fails doesn't stop the others. |
| **Your whole server** | See below. |

**When your whole server is gone,** because the host is off or [the requests for today](#when-your-script-gets-busy) are used up, your scripts still open:

- **Keys from Junkie and other key services** work like always. Your script asks them directly, not through your server.
- **Keys from your own server** work for a day after their last check. [You can change that](#when-keys-cant-be-checked), and a [backup](#a-backup-for-your-keys) also helps in longer outages.
- **The [player log](#player-log), [icons](#user-icons) and [analytics](#analytics)** do nothing until it's back. Nobody sees an error. People you blocked can get in meanwhile, if they have a key that works or your script needs none.
- **[Free trials](#free-trial)** can't start, unless you [keep them somewhere else](#where-the-time-is-kept).
- **The menu can open up to 6 seconds later,** if the server doesn't answer at all.
- **The bot and your server's page** are off.

### A backup for your keys

A list of your keys in a text file somewhere else, like GitHub. Nyx only reads it when your server can't be reached. Without it, [only people whose key worked within the last day](#when-keys-cant-be-checked) get in then.

1. Open your server's address, type your password and press **Copy backup list**.
2. Paste it into a new file at [gist.github.com](https://gist.github.com), name it `keys.txt` and save it. Press **Raw** and copy that address. Take out the long code after `/raw/`, so the link always gives the newest version: `https://gist.githubusercontent.com/you/abc123/raw/keys.txt`.
3. Add it after your server:

```lua
Service = {
	{ Name = "Nyx", Server = "https://your-worker.your-name.workers.dev" },
	{ Name = "List", Url = "https://gist.githubusercontent.com/you/abc123/raw/keys.txt", Backup = true },
},
```

Copy the list again now and then, like once a week.

- **On the list:** every key that someone has used, that isn't turned off and hasn't expired. Each one still only works for its own Roblox account.
- **Not on the list:** keys nobody has used yet, because the list can't remember who used one first. Keys that last less than a day aren't on it either. Those have to wait until the server is back.
- **The list works in whole days,** so a key can last until the end of its last day there.
- **A key you turn off** keeps working during an outage until you copy the list again. While your server works, it decides.
- **Anyone with the link can read the file.** The keys in it are scrambled, but the Roblox user IDs of the people who use your script aren't.

`Backup = true` works for any [key service](#key-services) in the list, not only this one. It's only asked when another one couldn't be reached. "That key isn't valid" and "Too many tries" don't count as that.

### Setting it up by hand

Only needed if the button doesn't work for you, or if you don't want a copy on your GitHub.

1. Sign in at [dash.cloudflare.com](https://dash.cloudflare.com) and open **Workers & Pages**.
2. Choose **Create application**, then **Start with Hello World!**. Give it a name and choose **Deploy**.
3. Choose **Edit code**, delete what's there, and paste in all of [`server/server.js`](server/server.js). Save and deploy it.
4. Open your Worker's address in a browser. It tells you how to add the database, and then the password. Icons work without the password.

Cloudflare moves its buttons now and then. If a name here doesn't match, look for the closest one.

### Server settings

They're at the top of `server.js`. If you used the button, change them in the copy on your GitHub, and Cloudflare updates your server by itself. If you set it up by hand, choose **Edit code** on your Worker and deploy again.

| Setting | Default | What it does |
|---|---|---|
| `ONLY_THESE_IDS` | `[]` | A list like `["my-script"]` makes the server refuse icons from every other `Id`. Empty allows any. It stops people who only copied your address. It can't stop someone who read your script, because your `Id` is in it. |
| `FORGET_AFTER` | `180` | Seconds until someone who stopped answering loses their icon. Keep it above twice your `Update`. While icons are slowed down, the server waits longer by itself. |
| `ICONS_PER_DAY` | `75000` | How many requests icons may use in a day, 20 times as many [on another host](#on-another-host). They [slow down](#when-your-script-gets-busy) to stay under it. |
| `TRIES_PER_MINUTE` | `20` | Key tries from one internet connection. The player log and free trials get as many again, each. |
| `ICONS_PER_MINUTE` | `60` | Icon updates from one internet connection, and clicks on your server's page. That's enough for about 30 people who share one. |
| `ONLINE_EVERY` | `300` | Seconds between two signs of life with [`Online`](#whos-online). Nyx never sends them faster than once a minute. |
| `ONLINE_PER_DAY` | `20000` | About how many requests those may use in a day, 20 times as many on another host. They slow down to stay near it. |
| `STATS_EVERY` | `900` | Seconds between two updates of the [stats](#analytics) message. The timer runs every 15 minutes. |
| `STATS_DAYS` | `400` | Days until the totals of a day are deleted. |
| `KEEP_DAYS` | `30` | Days until someone who stopped running your script is deleted from the [player log](#player-log). |
| `NO_REASON` | `"No reason given."` | The reason blocked people see if you don't write one. |
| `BLOCKED` | `"You can't use this script."` | The same, for people on a Nyx version before 2.19. |
| `KEY_START` | `"NYX"` | What new keys start with. Use capital letters and numbers. |

If you used the button, the two limits are in `wrangler.jsonc` instead, as `LIMIT` and `ICON_LIMIT`.

---

## Plans

Add `Plan` and a pill next to the title shows the user's plan. Clicking it opens a pop-up listing every plan with its perks and price, with an **Upgrade** button.

```lua
Plan = "Free",            -- the simplest: Free, Premium, Pro and Ultra with no prices
```

```lua
Plan = {
	Current = "Free",
	Plans = {
		{ Name = "Free" },
		{ Name = "Premium", Price = "$4.99", Robux = 499, Perks = { "Premium tab", "Teleports" } },
		{ Name = "Pro", Price = "$9.99", Robux = 999, Perks = { "Everything in Premium", "Early updates" }, Link = "https://your.site/pro" },
		{ Name = "Ultra", Robux = 1999, Icon = "gem", Color = Color3.fromRGB(255, 200, 92) },
	},
	UpgradeLink = "https://your.site/upgrade",
	OnUpgrade = function(from, to) end,
	KeyPlan = "Premium",
	Note = "Thanks for using My Hub!",
},
```

| Option | Type | Default | What it does |
|---|---|---|---|
| `Current` | string | the first plan | The plan the user is on. |
| `Plans` | list | Free, Premium, Pro, Ultra | Every plan, **lowest first**. Each is a name, or a table with `Name`, `Price`, `Robux`, `Perks` (list of strings), `Link`, `Icon` and `Color`. |
| `Prices` | table | - | Prices by name instead of in each plan: `Prices = { Pro = "$9.99" }`. |
| `Robux` | table | - | Robux prices by name instead of in each plan: `Robux = { Pro = 999 }`. |
| `Perks` | table | - | Perks by name instead of in each plan: `Perks = { Pro = { "Early updates" } }`. |
| `UpgradeLink` | string | - | The link Upgrade copies. A plan's own `Link` is used instead when it has one. |
| `OnUpgrade` | function | - | `function(from, to)`, called when Upgrade is pressed, with the plan names. |
| `KeyPlan` | string, table or function | - | A working key moves the user up to this plan. A table picks by [the key's tier](#what-a-key-tells-you): `{ Elite = "Ultra", Premium = "Pro", Default = "Premium" }`. A function gets `info` and returns a plan name, or `nil` for no change. |
| `OnChange` | function | - | `function(plan, old)`, called when the plan changes, up or down. |
| `Notify` | boolean | `true` | `false` leaves out the notification when a key moves someone to another plan. |
| `Note` | string | - | Text under the pop-up's heading. |

- **Money, Robux or both.** `Price` is shown as you write it, like `"$4.99"`. `Robux` is a number, shown with the Robux symbol and commas. Give a plan one of them, or both to show them under each other. Text in `Robux` that isn't a number, like `"R$ 499"`, is shown as you write it.
- Prices are only text. Nyx doesn't sell anything itself: use `Link` or `OnUpgrade` to send people to your shop or game pass.
- Free, Premium, Pro and Ultra have their own icon and colour. Other names get one by their place in the list. `Icon` and `Color` override them.
- Without `UpgradeLink`, a plan `Link` or `OnUpgrade`, the pop-up only lists the plans, with no Upgrade button.
- `Window:SetPlan("Pro")` changes the plan at any time (say, after your server confirms a purchase). `Window.Plan` holds the current one. Going up plays the [upgrade animation](#the-upgrade-animation).
- Plans don't lock anything by themselves. Check `Window.Plan` in your own code, use [`Premium`](#locks) with `KeyPlan`, or use the [watermark's](#watermark) `AlwaysOn`.

### Plans that follow the key

Make a key premium or standard in the Nyx app, in Discord or with your key service, and the plan changes in the menu of whoever uses it, [usually within seconds](#changes-that-arrive-right-away) and without a restart:

```lua
Plan = {
	Current = "Free",
	Plans = { "Free", "Standard", "Premium" },
	KeyPlan = { Premium = "Premium", Default = "Standard" },
	OnChange = function(plan, old)
		print("From", old, "to", plan)
	end,
},
```

- **`KeyPlan` has to be a table or a function.** With one name, like `KeyPlan = "Premium"`, every working key gets that plan, so there's nothing to change.
- **Up** plays the [upgrade animation](#the-upgrade-animation). **Down** changes the pill and shows a small notification.
- **Switch your own features off in `OnChange`.** Things marked [`Premium`](#locks) stay open for every working key, also a standard one.
- **To let only premium keys in,** put `Premium = true` into the service. A key that's made standard then locks the menu, like one that was turned off.
- **The service has to say it.** Junkie and Panda say if a key is premium, some services have [tiers](#what-a-key-tells-you). With a service that says neither, every key is a `Default` one.

### The upgrade animation

When someone gets something better, Nyx celebrates it: their old badge charges up and bursts, the new one appears with its name and perks, then it flies into the plan's pill. It's built in and on by default, so there's nothing to set up. It takes about five seconds, and a click skips it.

It plays by itself when:

| What happened | `Kind` | What it shows |
|---|---|---|
| The [plan](#plans) goes up, by `SetPlan` or by a key | `"Plan"` | The new plan with its icon, colour and perks |
| Someone without a key, or on a [free trial](#free-trial), gets a real key | `"Key"` | "Unlocked" and the plan's or tier's name |
| Their key becomes a lifetime key | `"Lifetime"` | "Lifetime" |
| Their key gets more time | `"Time"` | "+30 days" in a small bar at the top of the screen |

It never plays for the same thing twice: the next launch with the same plan or key is quiet. It's also quiet for the very first key typed in at a locked start, for starting a free trial, and when a plan goes down.

```lua
Upgrade = false,      -- never
Upgrade = "Small",    -- always the small bar, never the big one
```

For more, use a table. Everything in it is optional:

```lua
local Window = Nyx:CreateWindow({
	Title = "My Hub",
	Credit = "Both",
	Plan = "Free",
	Upgrade = {
		Colors = { Color3.fromRGB(120, 220, 255), Color3.fromRGB(110, 90, 255) },
		Shape = "Hexagon",
		Title = "Welcome to",
		Time = false,
		WhenClosed = "Wait",
		Plans = {
			Ultra = { Icon = "gem", Glitter = 2, Hold = 4 },
		},
		OnDone = function(info) print("now on", info.To) end,
	},
})
```

**When it plays**

| Option | Type | Default | What it does |
|---|---|---|---|
| `Style` | string | - | `"Full"` or `"Small"` for everything at once. The four options below win over it. |
| `Plan`, `Key`, `Lifetime` | string or `false` | `"Full"` | How each kind looks: `"Full"`, `"Small"` or `false` for never. |
| `Time` | string or `false` | `"Small"` | The same for added time. |
| `Least` | number or string | `"1h"` | Added time only counts from this much on. Seconds, or text like `"1d"`. |
| `WhenClosed` | string or `false` | `"Small"` | What happens while the menu is hidden: `"Small"`, `"Full"`, `"Wait"` (it plays once the menu opens) or `false`. Nothing blocks the game then. |
| `Remember` | boolean | `true` | Keeps the last plan and key in a small file (the key only scrambled), so an upgrade bought between two launches is noticed. `false` keeps nothing. |
| `OnPlay` | function | - | `function(info)`, called before it plays. Return `false` to stop it. |
| `OnDone` | function | - | `function(info)`, called when it's over, also after a skip. |

**What it says**

| Option | Type | Default | What it does |
|---|---|---|---|
| `Title` | string, function or `false` | "Upgraded", "Unlocked" or "Time added" | The small line. `false` leaves it out. |
| `Name` | string or function | the plan's name | The big word. |
| `Perks` | list, function or `false` | the plan's `Perks` | The little cards below, six at most. `false` shows none. |

The functions get the same `info` as `OnPlay`: `Kind`, `From` and `To` (names), `Plan` (the new plan's table), `Tier`, `Added` (seconds), `Expires` (a date in seconds) and `Trial` (`true` if they were on a free trial). What doesn't apply is `nil`.

**How it looks**

| Option | Type | Default | What it does |
|---|---|---|---|
| `Colors` | list of two colours | the plan's colour | The two colours everything is made of. `Color` takes one. Theme colours like `"Accent"` work too. |
| `Icon` | string | the plan's icon | The [icon](#icons) on the new badge. |
| `Shape` | string | by the plan's place in the list | The badge's [shape](#how-icons-look), like `"Shield"`, `"Star"` or `"Heart"`. |
| `Look` | string | a metal look in your colours | One of the [looks](#how-icons-look) for icons over heads, like `"Neon"`. |
| `From` | table | the old plan | The old badge: `{ Icon = "user", Color = Color3.new(1, 1, 1), Name = "Guest" }`. |
| `Rays` | boolean | `true` | The turning beams of light. |
| `Sparks` | boolean or number | `true` | The sparks. A number is how many: `0.5` is half, `3` is the most. |
| `Glitter` | boolean or number | `true` | The falling glitter, the same way. |
| `Shake` | boolean | `true` | The shaking before and at the burst. |
| `Flash` | boolean | `true` | The flash at the burst. |
| `Dim` | number | `0.55` | How dark the screen gets, from `0` to `1`. |
| `Size` | number | `1` | How big it is, from `0.4` to `2`. It already fits itself to the screen. |
| `Hold` | number | about `3` | Seconds it stays after the burst. |
| `Skip` | boolean | `true` | `false`: a click doesn't skip it. |
| `Fly` | boolean | `true` | `false`: the badge fades instead of flying into the plan's pill. |
| `Top` | number | `16` | How far the small bar is from the top of the screen, in pixels. |
| `Sound` | number or string | - | A sound for the burst, by its asset ID. No sound without it. |
| `Volume` | number | `0.5` | How loud the sound is. |
| `Plans` | table | - | Any of the options in the last two tables for one plan only, by its name. |

To play it yourself, for a preview or for something Nyx can't know about:

```lua
Window:PlayUpgrade("Ultra")
```

```lua
Window:PlayUpgrade({
	To = "Season Pass",
	Title = "You got the",
	Icon = "trophy",
	Shape = "Star",
	Colors = { Color3.fromRGB(255, 214, 110), Color3.fromRGB(255, 96, 120) },
	Perks = { "12 skins", "Double XP" },
})
```

`PlayUpgrade` takes a plan's name, or a table with `To`, `From`, `Kind`, `Style`, `Added` (like `"30d"`), `Expires` and any option above. It only shows the animation: it doesn't change the plan or the key. It works with `Upgrade = false` too, and waits for the startup or the key card if they're still open. `Window:SkipUpgrade()` ends one that's playing.

- `Window:SetPlan("Pro", true)` always plays it, `Window:SetPlan("Pro", false)` never does. Without the second value, Nyx decides. **If your script calls `SetPlan` at every launch, leave it out**, or people see the animation every time.
- A second upgrade while one is playing waits for its turn. Two that come right after each other are shown as one.
- With **Reduce motion** or [Low performance](#high-and-low-performance), it's always the small bar, and it only fades.
- While it plays, "Key accepted" isn't shown as a notification too.
- On the very first launch, Nyx waits six seconds before it takes the plan and the key as the starting point, so a `SetPlan` at the start of your script doesn't count as an upgrade.

---

## Supported games

List the games your script works in. In any other game, Nyx shows an **Unsupported game** card instead of the menu. The card shows this game's icon and name, the games you listed, and this game's place id (people can copy it to send to you). **Load anyway** opens the menu as normal, and **Close** removes everything.

```lua
local Window = Nyx:CreateWindow({
	Title = "My Hub",
	Credit = "Both",
	Games = {
		[2753915549] = "Blox Fruits",       -- place id = the name shown on the card
		[4442272183] = "Blox Fruits",       -- the same name twice is shown once
		[920587237] = "Adopt Me!",
	},
})
```

A plain list of ids works too: `Games = { 2753915549, 920587237 }` (the card then shows no names). Ids can be place ids or universe (game) ids.

Options go in the same table:

| Option | Type | Default | What it does |
|---|---|---|---|
| `LoadAnyway` | boolean | `true` | `false` takes away the Load anyway button, so the script only runs in your games. See below. |
| `Link` | string | - | A link to your list of games. Adds a button that copies it. |
| `Note` | string | - | Your own message instead of the default one. |
| `OnUnsupported` | function | - | `function(placeId, gameId)`, called when the card is shown. |
| `Supported` | table | - | Put the ids here instead, if you'd rather keep them apart from the options. |

```lua
Games = { 2753915549, 920587237, LoadAnyway = false, Link = "https://discord.gg/yourserver" }
```

**With `LoadAnyway = false`** the card turns red, reads **Not available here**, and has no way to open the menu:

- The message says the script only works in the games listed and asks people to join one and run it again. With no names listed, it points to your `Link`, or just says this game isn't one of them.
- The list heading becomes **ONLY WORKS IN**.
- The buttons are **Close** and **Copy games link** (when you set `Link`), or **Close** alone.
- `Note` still replaces the message.

**Long lists.** Up to six games show as small chips. More than six becomes a scrolling list with a count, and more than eight adds a search box. On short screens, like a phone held sideways, the card puts the game icon beside its name and shows fewer rows so the text stays readable.

- The check runs **before** the key system, so nobody is asked for a key in a game you don't support.
- `Window.GameSupported` tells your script the result.
- A `Games` table with no ids in it is reported in the console, and every game is allowed.

---

## Executor support

The executor badge in the header has a coloured dot. Clicking it opens a pop-up explaining the colour and listing what the executor can and can't do:

| Colour | Meaning |
|---|---|
| **Green** | Your executor is fully supported. |
| **Yellow** | Your executor is semi supported, and some features may not work as intended. |
| **Red** | The executor is **unstable** (use it at your own risk) or **unsupported** (it's missing something your script can't work without). |

How the colour is chosen, from strongest to weakest:

1. A missing [vital feature](#vital-features) always makes it red and unsupported.
2. `ExecutorSupport`, if it names this executor. See [Deciding the colour yourself](#deciding-the-colour-yourself).
3. `Requires`, if you set it: the functions your script needs.
4. Otherwise, the basics: a hidden UI container, file access and the clipboard. All there is green. One or two missing, or an executor Nyx can't name, is yellow. Three or more missing is red.

`Nyx.Executor` holds the detected `{ Name, Version }`, and `Window.ExecutorSupport` the result.

### Script requirements

List the executor functions your script uses. Nyx checks each one when the window opens:

```lua
Requires = {
	"hookmetamethod", "getconnections", "firetouchinterest", "Drawing",
	"Files",                                        -- a whole group, see the table below
	Vital = { "getrawmetatable" },                   -- the script breaks without these
	Optional = { "setfpscap", "queue_on_teleport" }, -- nice to have
},
```

| Result | Colour |
|---|---|
| Everything is there | Green |
| Only `Optional` things are missing | Yellow |
| Something in the main list is missing | Red (unstable). If you marked anything as `Vital`, it's yellow instead, because red is then kept for the vital ones. |
| Something `Vital` is missing | Red (unsupported) |

If something in the main list or `Vital` is missing, a message names it a moment after the window opens.

- Names aren't case sensitive, and other spellings count: `http_request` or `syn.request` both satisfy `"request"`, and `getupvalue` satisfies `"debug.getupvalue"`.
- A group name (`"Files"`, `"Input"`, ...) needs every function in the group. The pop-up shows how many are missing.
- A name that isn't in the table below is looked up exactly as written, so `"syn.protect_gui"` or `"myexecutor.special"` work too.
- For anything else, pass your own check: `{ Name = "Teleport support", Check = function() return queue_on_teleport ~= nil end }`.
- An entry can also be a table with more details:

| In an entry | Type | What it does |
|---|---|---|
| `Name`, or the first value | string | The function, group or name of your check. |
| `Label` | string | The name people see in the pop-up. |
| `Why` | string | A line under it that says what it's for. Shows only when it's missing. |
| `Vital` | boolean | `true` marks it as vital. The same as putting it in the `Vital` list. |
| `Optional` | boolean | `true` marks it as optional. The same as putting it in the `Optional` list. |
| `Check` | function | Your own check. Return `true` if it's there. |

- The pop-up lists every requirement, with a count of how many are ready. Missing ones come first. Each line says **Vital**, **Needed** or **Optional**, and its icon shows whether the executor has it.

### Vital features

Mark a function as **vital** when a key part of your script breaks without it:

```lua
Requires = {
	"Drawing", "setclipboard",
	Vital = {
		"getrawmetatable",
		{ "hookmetamethod", Why = "Silent aim can't work without it." },
	},
	Optional = { "setfpscap" },
},
```

In the pop-up, vital ones have a bold name and a **Vital** badge, and come before the others. A line above the list explains what the badge means. Nothing gets that badge unless you mark it yourself: everything in the main list says **Needed**.

If a vital one is missing:

- The badge turns red and the pop-up says **Unsupported**, with the missing vital ones at the top in red.
- `Window.ExecutorSupport` is `"Unsupported"`.
- A red message names what's missing. People can still use the menu, unless you turn on blocking.

### Blocking unsupported executors

Turn on `BlockUnsupported` to stop people from using your script when something vital is missing:

```lua
local Window = Nyx:CreateWindow({
	Title = "My Hub",
	Credit = "Both",
	Requires = { Vital = { "hookmetamethod" } },
	BlockUnsupported = true,
})

-- on an unsupported executor, nothing below this line runs
```

People get an **Executor not supported** card that lists what's missing, with a **Close** button. The menu never opens, and `CreateWindow` never returns, so the rest of your script doesn't run either.

**Put `CreateWindow` at the top of your script.** Anything above it, or in a `task.spawn` that already started, has run by then.

For more control, use a table:

```lua
BlockUnsupported = {
	Text = "This script only works on Potassium and Wave.",
	Link = "https://discord.gg/yourserver",
	LinkText = "Copy Discord",
	OnBlocked = function(executor, missing) print(executor, table.concat(missing, ", ")) end,
},
```

| Option | Type | Default | What it does |
|---|---|---|---|
| `Level` | string | `"Unsupported"` | What gets blocked. `"Unsupported"` blocks only that. `"Unstable"` blocks everything red. `"Partial"` blocks red and yellow, so only green gets in. |
| `LoadAnyway` | boolean | `false` | `true` adds a **Load anyway** button. Your script waits, and carries on if they press it. |
| `Title` | string | `"Executor not supported"` | The big text on the card. |
| `Text` | string | written for you | The message on the card. |
| `Link` | string | - | Adds a button that copies this link. |
| `LinkText` | string | `"Copy link"` | The text on that button. |
| `OnBlocked` | function | - | `function(executorName, missing)`, called when the card shows. `missing` is a list of names. |
| `Stop` | boolean | `true` | `false` keeps the menu closed but lets `CreateWindow` return. Check `Window.Blocked` yourself. |

- **To block an executor by name,** list it as unsupported: `ExecutorSupport = { Unsupported = { "Xeno" } }, BlockUnsupported = true`.
- This check comes first, before [supported games](#supported-games) and the [key system](#key-system).
- **To check before making a window,** use `Nyx:CheckFeatures` below and `return` if something is missing.

### Checking in your own code

For example, to hide a feature the executor can't run:

```lua
local ok, missing = Nyx:CheckFeatures({ "Drawing", "getconnections" })
if not ok then
	print("Missing: " .. table.concat(missing, ", "))
end
```

`Nyx:CheckFeatures(list)` returns `ok` (boolean), `missing` (list of names) and `rows` (the details, like `Window.ExecutorChecks`). `Nyx.Features` holds every name below, grouped the same way.

| Group | Functions (other spellings that count are in brackets) |
|---|---|
| Closures | `checkcaller`, `clonefunction`, `getcallingscript`, `hookfunction` (`replaceclosure`, `detour_function`), `hookmetamethod`, `iscclosure`, `islclosure`, `isexecutorclosure` (`checkclosure`, `isourclosure`, `is_synapse_function`), `loadstring`, `newcclosure`, `restorefunction` (`restoreclosure`) |
| Metatables | `getrawmetatable`, `setrawmetatable`, `setreadonly` (`make_writeable`), `isreadonly`, `getnamecallmethod`, `setnamecallmethod` |
| Debug | `debug.getconstant` (`getconstant`), `debug.getconstants` (`getconstants`), `debug.setconstant` (`setconstant`), `debug.getinfo` (`getinfo`), `debug.getproto` (`getproto`), `debug.getprotos` (`getprotos`), `debug.getstack` (`getstack`), `debug.setstack` (`setstack`), `debug.getupvalue` (`getupvalue`), `debug.getupvalues` (`getupvalues`), `debug.setupvalue` (`setupvalue`) |
| Environment | `getgenv`, `getrenv`, `getsenv`, `getgc` (`get_gc_objects`), `getreg` (`getregistry`, `debug.getregistry`), `getthreadidentity` (`getidentity`, `getthreadcontext`, `syn.get_thread_identity`), `setthreadidentity` (`setidentity`, `setthreadcontext`, `syn.set_thread_identity`), `identifyexecutor` (`getexecutorname`) |
| Instances | `cloneref`, `compareinstances`, `getinstances`, `getnilinstances`, `gethui` (`get_hidden_gui`), `gethiddenproperty`, `sethiddenproperty`, `isscriptable`, `setscriptable`, `getconnections` (`get_signal_cons`), `firesignal`, `getcallbackvalue`, `fireclickdetector`, `fireproximityprompt`, `firetouchinterest`, `isnetworkowner`, `setsimulationradius` (`set_simulation_radius`), `getcustomasset` (`getsynasset`), `saveinstance` |
| Scripts | `getscripts`, `getrunningscripts`, `getloadedmodules`, `getscriptbytecode` (`dumpstring`), `getscripthash`, `getscriptclosure` (`getscriptfunction`), `decompile` |
| Files | `readfile`, `writefile`, `appendfile`, `listfiles`, `isfile`, `isfolder`, `makefolder`, `delfolder`, `delfile`, `loadfile`, `dofile` |
| Input | `mouse1click`, `mouse1press`, `mouse1release`, `mouse2click`, `mouse2press`, `mouse2release`, `mousemoveabs`, `mousemoverel`, `mousescroll`, `keypress`, `keyrelease`, `isrbxactive` (`iswindowactive`) |
| Network | `request` (`http_request`, `syn.request`, `http.request`, `fluxus.request`), `WebSocket` (`WebSocket.connect`, `syn.websocket.connect`), `queue_on_teleport` (`queueonteleport`, `syn.queue_on_teleport`, `fluxus.queue_on_teleport`), `setclipboard` (`toclipboard`, `set_clipboard`, `syn.write_clipboard`) |
| Rendering | `Drawing` (`Drawing.new`), `cleardrawcache`, `getrenderproperty`, `setrenderproperty`, `isrenderobj` |
| Crypt | `base64encode` (`crypt.base64encode`, `crypt.base64.encode`, `base64_encode`), `base64decode` (`crypt.base64decode`, `crypt.base64.decode`, `base64_decode`), `crypt.encrypt`, `crypt.decrypt`, `crypt.generatebytes`, `crypt.generatekey`, `crypt.hash`, `lz4compress`, `lz4decompress` |
| Console | `rconsoleprint`, `rconsoleclear`, `rconsolecreate`, `rconsoledestroy`, `rconsoleinput`, `rconsolesettitle` (`rconsolename`) |
| Cache | `cache.invalidate`, `cache.iscached`, `cache.replace` |
| Misc | `setfpscap`, `getfpscap`, `messagebox`, `run_on_actor` (`syn.run_on_actor`), `getactors` |

### Deciding the colour yourself

`ExecutorSupport` takes any of these three forms:

```lua
ExecutorSupport = { Full = { "Potassium", "Wave" }, Partial = { "Solara" }, Unsupported = { "Xeno" } },
ExecutorSupport = { Potassium = "Full", Xeno = "Unstable" },
ExecutorSupport = function(name, checks) return "Full" end,   -- return "Full", "Partial", "Unstable" or "Unsupported"
```

- `"Unstable"` and `"Unsupported"` are both red. Only `"Unsupported"` is stopped by [`BlockUnsupported = true`](#blocking-unsupported-executors).
- A missing [vital feature](#vital-features) wins over anything you set here.

- Names match from the start and aren't case sensitive, so `"Solara"` also matches `"Solara v3"`.
- An executor you don't name falls back to `Requires`, or the basics.
- The function form gets the executor's name and the list of checks (like `Window.ExecutorChecks`). Return `nil` to let Nyx decide. If it errors, the error is printed and Nyx decides.

---

## Nyx:Configure

One call sets how the whole library looks and moves. Every key is optional; anything you leave out keeps its current value. Returns `Nyx`.

```lua
Nyx:Configure({
	Theme = "Ocean",
	TextColors = { Title = "Theme" },
	Font = "Montserrat",
	MonoFont = "RobotoMono",
	Roundness = 1,
	TextScale = 1,
	AnimationSpeed = 1,
	ReduceMotion = false,
	Quality = "Auto",
	Effects = { Aurora = true, Comet = true, PointerLight = true, CardGlow = true, Ripples = true, Shine = true },
	Notifications = { Position = "BottomRight", Duration = 4.5, Max = 5, Merge = true, Waiting = 20, Look = "Classic", Timer = "Auto", History = 50 },
	Announcements = { Place = "Top", Duration = 15, Color = "Theme" },
	Presets = { Smooth = { 11, 1 } },
})
```

| Key | Type | Default | What it does | Takes effect |
|---|---|---|---|---|
| `Theme` | string or table | `"Ember"` | The colours. See [Themes](#themes). `Nyx.Settings.Theme` holds the name of the last named theme set. | at once |
| `TextColors` | table, [a text color](#text-colors) or `false` | none | Colors or gradients for all titles, names, values and so on. See [Coloring everything at once](#coloring-everything-at-once). | at once |
| `Font` | see [Fonts](#fonts) | Builder Sans (Gotham if the game can't load it) | The main font. | on things made after |
| `MonoFont` | see [Fonts](#fonts) | Roboto Mono | The font for numbers and keys. | on things made after |
| `Fonts` | table | - | Exact font for each weight. See [Fonts](#fonts). | on things made after |
| `Roundness` | number | `1` | Corner roundness. `0` is square, `1.5` rounder. | on things made after |
| `TextScale` | number | `1` | Text size. `1.15` is 15% bigger. | on things made after |
| `AnimationSpeed` | number | `1` | `2` is twice as fast, `0.5` half speed. Kept between `0.1` and `10`. | at once |
| `ReduceMotion` | boolean | `false` | `true`: movement finishes almost at once and the background stops drifting. Fades still play. | at once |
| `FollowRoblox` | boolean or table | `true` | Whether Nyx follows [Roblox's accessibility settings](#roblox-accessibility-settings). | at once |
| `ServerErrors` | boolean | `false` | `true` also reports it when a server can't be reached, for testing. Otherwise it's only in `Nyx.Errors`. See [Errors and debugging](#errors-and-debugging). | at once |
| `ErrorWindow` | boolean | `false` | `true` also prints errors to the executor's own console window, for testing. Players would see that window, so take it out before you share your script. | at once |
| `ConfigServer` | string or `false` | the one in `PlayerLog` or your keys | Where short codes for [shared configs](#sharing-configs) are kept. `false` always makes long codes. | at once |
| `Quality` | string | `"Auto"` | `"Auto"`, `"High"` or `"Low"`. See [Phones and tablets](#phones-and-tablets). | on things made after |
| `Effects` | table or `false` | all on | Turn decorations on and off. See [Effects](#effects). | at once |
| `Notifications` | table | bottom right, 4.5 seconds, 5 at once | Corner, time and [limits](#notification-limits). | at once |
| `Announcements` | table | at the top, 15 seconds, the theme's colors | What [pop-up announcements](#pop-up-announcements) start with. | at once |
| `Presets` | table | - | Retune animation curves. See [Animation](#animation). | at once |

"On things made after" means: put it in `CreateWindow`, or call `Configure` before `CreateWindow`.

Every key here can also go straight into `CreateWindow`. The current values are in `Nyx.Settings`.

### Roblox accessibility settings

In Roblox's own menu, players can turn on reduced motion, make backgrounds less see-through and make text bigger. Nyx follows all three by itself, also when someone changes them while your script runs:

| In Roblox | In Nyx |
|---|---|
| Reduced motion | The same as `ReduceMotion = true`. |
| Background transparency | The parts you can see the game through (notifications, tooltips, the keybind list, the watermark, the floating button, cards over players) get more solid. |
| Text size | Roblox makes the letters bigger itself. Nyx makes the window and the sidebar bigger to fit, if the screen has room. |

A player's wish wins over your script: `ReduceMotion = false` doesn't bring the movement back for someone who turned it off in Roblox. They can do that themselves in the [settings section](#settings-section).

```lua
Nyx:Configure({ FollowRoblox = false })                          -- not at all
Nyx:Configure({ FollowRoblox = { Transparency = false } })       -- all but one: Motion, Transparency, Text
```

If you draw things of your own, you can follow them too:

```lua
local now = Nyx:GetAccessibility()
print(now.ReduceMotion, now.Transparency, now.TextSize)          -- true  0.5  Large

Nyx:OnAccessibility(function(new)                                -- when something changes
	myFrame.BackgroundTransparency = 0.4 * new.Transparency
end)
```

| Field | What it is |
|---|---|
| `ReduceMotion` | `true` if movement should be left out, for whatever reason. |
| `Transparency` | From `0` (solid) to `1` (normal). Multiply your own transparency by it. |
| `TextSize` | `"Medium"` (normal), `"Large"`, `"Larger"` or `"Largest"`. |
| `TextGrowth` | How much bigger Roblox draws text, like `1.2`. `1` is normal. |
| `Found` | `false` if Roblox doesn't tell the script about these settings. Then everything is normal. |

---

## Themes

20 themes are built in. Pick one by name:

```lua
Nyx:SetTheme("Nebula")
```

Or put it in `CreateWindow`: `Theme = "Nebula"`. Colours change with a smooth fade, on everything that's open.

**With their own background.** These bring a background that blends from one colour to another, their own glows, and cards, borders and text in matching shades.

| Theme | Looks like |
|---|---|
| **Midnight** | Deep navy with blue and violet. |
| **Nebula** | Purple space with a pink, violet and blue gradient. |
| **Aurora** | Dark teal into violet, with a green, cyan and purple gradient. |
| **Sunset** | Purple dusk into warm red, with an orange, coral and pink gradient. |
| **Synthwave** | 80s purple with a yellow, pink and magenta gradient. |
| **Royal** | Navy and gold. |
| **Velvet** | Dark wine red. |
| **Jade** | Deep green with mint and lime. |
| **Abyss** | Deep sea teal and blue. |
| **Candy** | Soft purple with a pink, lilac and sky blue gradient. One of the lighter ones. |
| **Frost** | Cool blue-grey with ice blue. One of the lighter ones. |
| **Graphite** | Neutral grey with a clean blue, hardly any glow. One of the lighter ones. |
| **Mocha** | Warm coffee brown with cream. One of the lighter ones. |
| **Voltage** | Near black with bright lime. |

**On the dark background.** These share one near-black background and only change the two accent colours: **Ember** (the default, orange to pink), **Verdant** (green to blue), **Sakura** (pink to purple), **Solar** (yellow to orange), **Ocean** (blue to teal) and **Mono** (greys).

All of them are dark themes with light text. There's no white theme.

### Your own colours

```lua
Nyx:SetTheme({
	Accent = Color3.fromRGB(0, 200, 255),
	Accent2 = Color3.fromRGB(120, 90, 255),
})
```

| Key | Type | Used for |
|---|---|---|
| `Accent`, `Accent2` | `Color3` | The gradient's two colours: highlights, active states, sliders, toggles. Without a `Shade`, the background shades get a slight tint of `Accent`. |
| `AccentMid` | `Color3` | A colour in the middle of the gradient, for three-colour gradients. Left out, it's the blend of the other two. Setting `Accent` or `Accent2` without it takes it away again. |
| `Shade` | `Color3` | **The quick way to a whole look.** One colour for the element rows. `Background`, `Surface`, `Raised`, `Hover`, `Stroke`, `Text`, `SubText` and `Muted` are all made from it, darker or lighter. Pick something dark, like `35, 42, 78`. |
| `Depth` | number | With `Shade`: how much darker the background and cards are than the rows. `1` is normal, `0.6` is softer and lighter, `1.3` is the most. |
| `Backdrop` | `Color3`, a list or `false` | The window's background as a gradient of one to three colours, top to bottom. `false` is one plain colour (`Background`). With more than three, the first, second and last are used. |
| `BackdropAngle` | number | The direction of that gradient in degrees. `90` is top to bottom (the default), `0` is left to right. |
| `Glow` | `Color3` or a list | The colours of the three soft lights behind the window: top left, top right, bottom. Left out, they use the accent colours. |
| `GlowPower` | number | How strong those lights are. `1` is normal, `0` is off, `3` is the most. |
| `Success`, `Warning`, `Danger` | `Color3` | Notification colours, status dots, lock tags. |
| `Background` | `Color3` | The window background. If you set it yourself, a theme's `Backdrop` doesn't cover it. |
| `Surface` | `Color3` | The side rail and the page panel. |
| `Raised` | `Color3` | Section cards. |
| `Element` | `Color3` | Element rows. |
| `Hover` | `Color3` | A row under the cursor. |
| `Stroke` | `Color3` | Borders. |
| `Text`, `SubText`, `Muted` | `Color3` | Main, secondary and faint text. |

- Keys you leave out keep their current value.
- `Accent`, `Accent2` and `AccentMid` change with the next theme. Everything else you set yourself is used exactly as given and stays when you change themes later. `Nyx:SetTheme({ Reset = true })` takes your own ones away, so you see the theme's again.
- Words on an accent-coloured button turn dark by themselves when the accent is bright.
- A wrong value is reported in the console and changes nothing.
- The moving lights are the `Aurora` [effect](#effects). Turned off, the background gradient stays.

### Your own named theme

Give your look a name, and `SetTheme` and the theme list in the [settings section](#settings-section) can use it. Add it before `AddSettings`. Every key from the table above works in it:

```lua
Nyx.Themes.Lagoon = {
	Accent = Color3.fromRGB(80, 230, 200),
	AccentMid = Color3.fromRGB(70, 170, 255),
	Accent2 = Color3.fromRGB(150, 120, 255),
	Shade = Color3.fromRGB(26, 46, 66),
	Backdrop = { Color3.fromRGB(10, 60, 80), Color3.fromRGB(8, 14, 32) },
	Glow = { Color3.fromRGB(40, 200, 190), Color3.fromRGB(90, 90, 255) },
	GlowPower = 1.3,
}
Nyx:SetTheme("Lagoon")
```

If players should be able to switch between your look and others, name it like this. Colours set with `SetTheme({ ... })` stay on top of whatever theme they pick.

To leave built-in themes out of the list, remove them before `AddSettings`: `Nyx.Themes.Candy = nil`.

`Nyx.Theme` holds the colours in use right now, if you want to colour your own UI to match.

---

## Text colors

Any text in Nyx can have its own color, or a gradient running over it. The easiest one is `"Theme"`: it puts your theme's gradient on the text and changes along when the theme changes.

```lua
Section:AddToggle({ Name = "Auto farm", TextColor = "Theme" })
Section:AddButton({ Name = "Secret", TextColor = "Rainbow" })
Section:AddSlider({ Name = "Speed", ValueColor = Color3.fromRGB(120, 255, 160) })

Nyx:Configure({ TextColors = { Title = "Theme", Sections = "Theme" } })     -- the whole menu
```

### What a color can be

| Value | What you get |
|---|---|
| `"Theme"` | The gradient of the theme that's on. Follows the theme. |
| A theme's name, like `"Nebula"` or `"Sunset"` | That theme's gradient, whatever theme is on. Works with all [20 themes](#themes) and [your own](#your-own-named-theme). |
| `"Rainbow"` | All colors. |
| `Color3.fromRGB(...)` or `"#ff8855"` | One color. |
| `"Accent"`, `"Accent2"`, `"Success"`, `"Warning"`, `"Danger"`, `"Text"`, `"SubText"`, `"Muted"` | One color from the theme. Follows the theme. |
| A list of colors, like `{ Color3.fromRGB(255, 90, 90), "#ffd060" }` | Your own gradient, left to right. A `ColorSequence` works too. |
| `{ Color = "Theme", Moving = true }` | Any of the above, with more settings. See below. |

| Key | Type | Default | What it does |
|---|---|---|---|
| `Color` | any color above | - | The color or gradient. |
| `Moving` | boolean | `false` | `true` lets the gradient drift through the text. |
| `Speed` | number | `1` | How fast it drifts, from `0.05` to `10`. |
| `Vertical` | boolean | `false` | `true` runs it top to bottom. |

- The gradient always fits the words, not the box around them, so short text shows all of it too.
- A toggle that's off and a tab that isn't open still look dimmer, with any color.
- `Moving` stops while the text can't be seen, with `ReduceMotion`, and in [Low performance](#high-and-low-performance).
- A name Nyx doesn't know is reported in the console, and the text stays as it was.

### Coloring one thing

| On | Options |
|---|---|
| Every [element](#rules-every-element-follows) | `TextColor` (the name), `ValueColor` (the value on the right) |
| [Slider](#slider), [range slider](#range-slider), [key time](#key-time) | also `DescriptionColor`. A slider's [steps](#named-steps) have `Color`. |
| [Dropdown](#dropdown) | also `OptionColors`, for single choices |
| [Paragraph](#paragraph) | `TitleColor`, `TextColor` |
| [Tab](#tabs) | `TextColor`, `DescriptionColor` |
| [Section](#sections) | `TextColor` |
| [Notification](#notifications), [dialog](#dialogs) | `TitleColor`, `TextColor`. A dialog's buttons have `TextColor`. |
| [Watermark](#watermark) | `TitleColor`, `TextColor` |
| [Keybind list](#keybind-list) | `TitleColor`, `TextColor`, `ValueColor` |
| [Key card](#key-system) | `TitleColor`, `TextColor` in `KeySystem` |
| [Billboards](#colors-in-billboards), [panels](#panels), [target card](#target-card), [live lists](#live-lists), [action bar](#action-bar) | the color options they already have |

Change it later with `SetTextColor`. `nil` puts the normal color back:

```lua
local Farm = Section:AddToggle({ Name = "Auto farm" })
Farm:SetTextColor("Sunset")
Farm:SetTextColor(nil)

Slider:SetTextColor("Theme", "Value")            -- the number
Slider:SetTextColor("#ff8855", "Description")    -- the line under it
Paragraph:SetTextColor("Theme", "Title")
Section:SetTextColor("Theme")
Tab:SetTextColor("Nebula")
```

### Coloring everything at once

`TextColors` colors every text of one kind, in `CreateWindow` or with [`Nyx:Configure`](#nyxconfigure). It works on what's already open and on everything made later.

```lua
Nyx:CreateWindow({ Title = "My Hub", Credit = "Both", TextColors = { Title = "Theme", Pages = "Theme", Sections = "Accent" } })

Nyx:Configure({ TextColors = { Names = "Theme" } })      -- add one
Nyx:Configure({ TextColors = { Names = false } })        -- take one away
Nyx:Configure({ TextColors = "Theme" })                  -- all text
Nyx:Configure({ TextColors = false })                    -- all back to normal
```

| Key | Colors |
|---|---|
| `Title` | Your script's name: in the window, on the watermark, on the floating button and in the startup animation. |
| `Subtitle` | The small line under it. |
| `Tabs` | The names in the tab list. |
| `Pages` | The heading of the open tab. |
| `Sections` | Section headings. |
| `Names` | The names of elements. |
| `Values` | Numbers, chosen options, keys and typed text. |
| `Descriptions` | Descriptions of tabs and sliders. |
| `Headings` | Titles of notifications, dialogs, paragraphs, the keybind list and the key card. |
| `Content` | The text of notifications, dialogs, labels, paragraphs and the key card. |
| `Buttons` | Buttons in dialogs and cards. The main button and red ones keep their colors, so they stay readable. |
| `Tooltips` | Tooltips. |
| `Navigation` | The word NAVIGATION above the tabs. |
| `Profile` | The player's name at the bottom left. |
| `Badges` | The version and the executor's name at the top. |
| `All` | Everything that isn't set on its own. |

A color set on one thing always wins over `TextColors`.

### Coloring your own labels

`Nyx:ColorText(label, color)` does the same to a `TextLabel`, `TextButton` or `TextBox` you made yourself. `nil` as the color puts the old one back.

```lua
Nyx:ColorText(myLabel, "Theme")
Nyx:ColorText(myLabel, { Color = "Rainbow", Moving = true })
```

---

## Languages

The menu's own words can be in the player's language: the key window, the settings, "Loading", the close question and everything else Nyx writes. One line turns it on:

```lua
local Window = Nyx:CreateWindow({
	Title = "My Hub",
	Credit = "Both",
	Language = "Auto",
})
```

`"Auto"` goes by the language someone's Roblox is set to. If Nyx doesn't have it, the menu is in English. There are eleven: English, Español, Português, Français, Deutsch, Italiano, Polski, Türkçe, Русский, Bahasa Indonesia and Tiếng Việt.

Players can also pick one themselves: with `Language` in your script, [`AddSettings`](#settings-section) has a **Language** row. The menu changes right away, and the choice is kept for the next time.

**Without this line nothing changes.** The menu stays in English, and there's no row for it.

#### Language options

`Language` takes one word or a table:

```lua
Language = "es"        -- always start in Spanish
Language = {
	Use = "Auto",
	Pick = true,
	OnChange = function(code) print("Now in", code) end,
},
```

| Option | Type | Default | What it does |
|---|---|---|---|
| `Use` | string | `"Auto"` | The language to start with: `"Auto"`, a code like `"es"`, or its name in English or in itself, like `"Spanish"` or `"Español"`. |
| `Words` | table | - | [Your own words](#translating-your-own-texts) for each language. |
| `Pick` | boolean | `true` | `false` takes the row out of the settings, so everybody gets what you picked. |
| `Save` | boolean | `true` | Remembers what someone picked, in `language.txt` in [your script's folder](#where-things-are-saved). |
| `OnChange` | function | - | `function(code)`, runs at the start and each time the language changes. |

The codes are `en`, `es`, `pt`, `fr`, `de`, `it`, `pl`, `tr`, `ru`, `id` and `vi`.

#### Translating your own texts

Your tabs, buttons and descriptions stay the way you write them until you give Nyx the words for them. On the left is exactly what your script says, on the right what people see instead:

```lua
Language = {
	Use = "Auto",
	Words = {
		es = {
			["Auto farm"] = "Granja automática",
			["Walk speed"] = "Velocidad",
			["Collects coins for you."] = "Recoge monedas por ti.",
		},
		de = {
			["Auto farm"] = "Automatisch farmen",
		},
	},
},
```

- **Everything with that text changes,** wherever it shows up. [Search](#search) finds both the translation and what you wrote.
- **Your code doesn't notice.** Flags, configs, callbacks and dropdown values stay in your own words.
- **Your words win** over Nyx's own. `Settings = "Ajustes"` changes Nyx's word for it, and `Accent = false` keeps that one in English.
- **Numbers and names in a text** are `{1}`, `{2}` and so on. In your own code, `Nyx:Translate("Killed {1} times", 5)` puts them in. In the words it's `["Killed {1} times"] = "{1} bajas"`.
- **A language Nyx doesn't have** works too. Give it a code, a `_name` for the list and the words you want:

```lua
Nyx:AddWords("nl", { _name = "Nederlands", Settings = "Instellingen", ["Auto farm"] = "Automatisch farmen" })
```

Every text Nyx has is a line in [`lang/es.json`](https://tazasa.github.io/nyx-ui/lang/es.json), next to its translation, so you can copy the ones you need.

#### Languages in your own code

| Function | Returns | What it does |
|---|---|---|
| `Nyx:SetLanguage(language)` | boolean | Changes the language right away and remembers it. `"Auto"` goes back to the player's own. `false` if Nyx doesn't know it. |
| `Nyx:GetLanguage()` | code, name | The one in use, like `"es", "Español"`. |
| `Nyx:GetLanguages()` | list | All of them, as `{ Code, Name }`, with yours at the end. |
| `Nyx:AddWords(language, words)` | boolean | Adds words, also later. |
| `Nyx:Translate(text, ...)` | string | A text in the language in use. Without a translation it comes back as it is. |
| `Section:AddLanguage(options)` | dropdown | The language list in a section of yours. Takes `Name`, `Callback` (gets the code and the name) and `KeepOpen`. |

#### Good to know about languages

- **Each language is a small file on Nyx's website,** about 20 KB. It's loaded once and kept on the player's computer. Until it's there, up to 1.5 seconds the first time, the menu waits. If it can't be loaded, the menu is in English.
- **"Created by Nyx" and the Nyx Library credit** stay as they are in every language.
- **What your [Discord bot](#discord-bot) and [your server](#your-own-server) write** is in English, except the reasons you type yourself.
- **The translations weren't written by native speakers.** If something sounds wrong, [say so on GitHub](https://github.com/tazasa/nyx-ui/issues), or fix it for your own script with `Words`.

---

## Fonts

```lua
Nyx:CreateWindow({ Title = "My Hub", Credit = "Both", Font = "Montserrat" })
```

`Font` and `MonoFont` each take any of these:

- a Roblox font family name: `"Montserrat"`, `"Gotham"`, `"Ubuntu"`, `"Arimo"`, `"FredokaOne"`, ...
- an `Enum.Font` value
- an `"rbxasset://fonts/families/....json"` path
- a `Font` object

Nyx makes the regular, medium, bold and heavy weights from it. For full control, give exact `Font` objects for each slot:

```lua
Fonts = { Bold = Font.new("rbxasset://fonts/families/Montserrat.json", Enum.FontWeight.Bold) }
-- slots: Regular, Medium, Bold, Heavy, Mono
```

An unknown font name is reported in the console and the old font stays. `Nyx.Fonts` holds the fonts in use.

---

## Animation

Every movement in Nyx is a spring. A spring has a speed (frequency) and a bounce (damping: `1` means no bounce, lower means more bounce). These are the named springs:

| Preset | `{ frequency, damping }` | Used for |
|---|---|---|
| `Snappy` | `{ 17, 0.9 }` | Hover, press, quick fades out. |
| `Smooth` | `{ 11, 1 }` | Most fades and colour changes. |
| `Gentle` | `{ 6.5, 1 }` | Slow glows, theme changes. |
| `Glide` | `{ 14, 1 }` | Things sliding into place: pages, pop-ups, dropdowns. |
| `Soft` | `{ 9, 0.82 }` | Light movement with a little give. |
| `Fluid` | `{ 12.5, 0.78 }` | Toggle knobs, slider tracks. |
| `Bouncy` | `{ 15, 0.62 }` | Playful pops. |
| `Pop` | `{ 21, 0.5 }` | Quick pops, like the tick when a key is accepted. |
| `Fast` | `{ 24, 0.96 }` | Very quick moves. |
| `Drag` | `{ 20, 0.92 }` | The window following the mouse. |

Change one for the whole library (frequency at least `0.1`, damping at least `0.05`):

```lua
Nyx:Configure({ Presets = { Glide = { 10, 1 } } })     -- slower page and pop-up slides
Nyx:Configure({ Presets = { Fluid = { 12.5, 1 } } })   -- toggles with no bounce
```

`AnimationSpeed` scales every spring at once. `ReduceMotion = true` makes movement finish almost at once and stops the background drifting, while fades and colour changes stay smooth.

**Springs for your own UI:**

```lua
Nyx.Spring(myFrame, { Position = UDim2.fromOffset(100, 50), BackgroundTransparency = 0 }, Nyx.Presets.Glide, function()
	print("arrived")
end)
Nyx.Spring(myFrame, { Size = UDim2.fromOffset(200, 40) }, "Bouncy")  -- a preset's name works too
Nyx.Snap(myFrame, { Position = UDim2.new() })                          -- jump there and stop any spring
```

- `Nyx.Spring(object, properties, preset, done)`: `preset` is a preset table, a preset name, or your own `{ frequency, damping }`. `done` is optional and runs when it arrives.
- `Nyx.Snap(object, properties)`: sets them at once and stops any spring on them.
- A spring can be given a new target mid-way and keeps its speed, so it never jerks.
- Numbers, `UDim2`, `UDim`, `Vector2` and `Color3` properties can all be sprung.

---

## Effects

Each decoration can be turned off on its own, at any time:

| Effect | What it is |
|---|---|
| `Aurora` | The slow colour glow drifting behind the window. |
| `Comet` | The light that travels around the window's border, and around the key and unsupported-game cards. |
| `PointerLight` | The soft light that follows the cursor inside the window. |
| `CardGlow` | Section borders lighting up near the cursor, and the sweep across cards when a tab opens. |
| `Ripples` | The ripple when a button is clicked. |
| `Shine` | The shine that crosses a button when it's hovered. |

```lua
Nyx:Configure({ Effects = { Aurora = false, Comet = false } })   -- these two off, the rest unchanged
Nyx:Configure({ Effects = false })                               -- all off
```

An effect name that doesn't exist is reported in the console. Nyx has no sounds.

---

## Startup and closing animations

### Startup

When a window is made, a small card plays in the middle of the screen for about four seconds:

1. A spark lights up and stretches into a thin line, which opens into the card.
2. Embers spiral in from around the card and feed the logo while it draws itself.
3. The logo ignites: a flash, two shockwave rings and a light sweep across the card. The [Nyx credit](#the-nyx-credit) shows here, where you picked it.
4. Your script takes over: the logo becomes [your own icon](#your-own-icon) if you set one, and your title decodes letter by letter from the middle out, while a fuse burns across with sparks. Under it, your executor rises in with a dot in its [support colour](#executor-support).
5. The card hands over. With [`Performance`](#high-and-low-performance) set, the High or Low question comes here the first time. If the menu opens next, the card grows into the window and the menu appears inside it. If a key card or unsupported-game card comes next, the card folds into the logo and bursts open into that card.

- It follows `AnimationSpeed`, up to twice as fast. With `ReduceMotion = true` a short, calm version plays instead (no particles, about two seconds).
- **To change the big logo,** set `Icon` on the window. Without it, the Nyx mark stays.
- It can't be skipped. `Tagline` sets the line under the title.
- The toggle key does nothing until the animation has handed over, so the menu can't open half-built.
- Titles with accents or emoji appear in one piece instead of decoding letter by letter.

```lua
Nyx:CreateWindow({ Title = "My Hub", Credit = "Both", Tagline = "v1.2  |  made by you" })
```

### The Nyx credit

Nyx is free, and its credit shows for a moment when your script starts. You pick where:

```lua
Nyx:CreateWindow({ Title = "My Hub", Credit = "Below" })
```

| `Credit` | What people see |
|---|---|
| `"Below"` | A small **Made with Nyx Library** badge slides out under the card and stays there. The card only shows your script. |
| `"Card"` | The card says **NYX LIBRARY** for a moment, then changes to your icon and name. **Nyx Library** stays small in its top left corner. No badge. |
| `"Both"` | First NYX LIBRARY in the card, then your script, with the badge under it. |

**People can click it.** The credit has a tiny copy icon and lights up under the mouse. One click or tap copies the link to Nyx's website, `https://tazasa.github.io/nyx-ui/`, and it says **Link copied**. The site shows what Nyx can do and leads on to GitHub. They don't have to hit the icon: the whole badge works, and so does the whole card during the NYX LIBRARY moment. **Your part never copies it.** Once the card shows your icon and name, only the badge does, or with `"Card"` the small **Nyx Library** in the corner. The badge stays while the mouse is on it, for up to 8 seconds, and your menu opens on time either way. Nothing is copied unless they click. On an executor that can't copy, a notification shows the address instead.

Capital letters don't matter. **You have to pick one.** The menu doesn't open, and a notification and your executor's console say what to change, when:

- `Credit` is missing, or isn't one of the three.
- `Intro = false` is in your options. It used to skip the animation. Take it out.

**Leave the credit in, and you never notice any of this.** Nyx looks at its own credit while it shows:

| What happened to it | What Nyx does |
|---|---|
| Something hid it, renamed it or made it unreadable during the startup | The menu opens as always, with a small **Made with Nyx Library** badge on its bottom edge. The badge stays until the menu is closed for good. |
| Something keeps removing that badge too | The menu closes with the notification **This menu closed**, and the console says why. |
| The name or the link was changed in a copy of the library | The menu doesn't open, and a notification says where to get the real one. |

It only ever stops the menu. Nothing is sent anywhere, and nothing happens to the player or their files. If the badge shows up in a menu that never touched the credit, another script did, or the startup had an error. A line in the console says which of the two it was.

A script that is itself called Nyx has the name in its card already, so it skips the NYX LIBRARY moment. With `ReduceMotion`, `"Card"` fades the words in and out without the Nyx logo, and `"Both"` shows only the badge.

### Closing

Closing the window plays the startup animation backwards, in about a second and a half:

1. The window shrinks back into the startup card, showing your icon (or the Nyx mark) and the title.
2. A ring pulls in onto the logo, which breathes out. Embers spiral away, the logo's strokes un-draw one by one and the title scrambles away.
3. The card folds into a thin line, the line shrinks into the spark, and the spark spins out.

It plays when the window is closed by the X button or `Window:Destroy()` while the menu is showing. It's skipped, and the window just fades, when the menu is minimized, when `ReduceMotion` is on, or with `Window:Destroy(true)`. Running the script again closes the old copy at once, so two animations never overlap.

---

## Icons

Nyx has the [Lucide](https://lucide.dev) icon set built in: 812 line icons, already uploaded to Roblox, which take any colour so they follow your theme. Open `icons.html` to search them by name.

Use an icon's name anywhere an `Icon` option is taken:

```lua
Window:AddTab({ Name = "Combat", Icon = "swords" })
Tab:AddSection({ Name = "Targets", Icon = "crosshair" })
Nyx:Notify({ Title = "Done", Icon = "check" })
```

Or place one in your own UI:

```lua
local icon = Nyx.Icon(someFrame, "shield", 20, Color3.new(1, 1, 1))
icon:Paint(Color3.fromRGB(255, 0, 0))   -- change its colour
print(#Nyx.Icons)                        -- how many icon names there are
```

`Nyx.Icon(parent, name, size, color)` returns an object: `.Holder` is the ImageLabel (move or size it through that) and `:Paint(color)` changes its colour.

- An `"rbxassetid://..."` image works anywhere an icon name does.
- An unknown name is reported in the console.
- Lucide is ISC licensed. The Roblox asset list comes from the Fluent UI library (MIT).

---

## Showing, hiding and closing

| To... | On PC | On a phone | From code |
|---|---|---|---|
| Hide or show the menu | the toggle key (`RightShift` unless you set `ToggleKey`) | the floating button | `Window:Toggle()`, `Window:SetVisible(on)` |
| Change the toggle key | the **Menu key** row of the [settings section](#settings-section) | | `Window:SetToggleKey(key)` |
| Minimize | the **-** button, or X then **Minimize** | the same | `Window:SetVisible(false)` |
| Close for good | X then **Close** | the same | `Window:Destroy()` |
| Remove everything Nyx made | | | `Nyx:Unload()` |

- **Minimize** hides the menu and keeps the script running. The pop-up after X says how to bring it back.
- **Close** removes the window, calls `OnClose` and [switches off every toggle that's on](#after-closing). Loops that don't belong to a toggle keep running unless you stop them in `OnClose`.
- `ConfirmClose = false` makes X close without asking.
- On a touch screen with `ToggleButton = "Never"`, nothing could bring a minimized menu back, so the X pop-up only offers Close.
- When the floating button is showing, minimizing shrinks the menu into the button, and opening it grows it back out. The button gives a little when pressed and pops with a ring around it. `ButtonAnimation` picks another animation or turns it off.
- The floating button can be dragged anywhere on the screen, also up into Roblox's top bar. It never leaves the screen or goes under the camera notch. If you let go of it on top of Roblox's own buttons, it slides next to them.
- When the phone is turned, the button stays in the same part of the screen, and a menu that would end up outside comes back in.

---

## Phones and tablets

Nyx works with touch on Android and iOS, emulators included. On phones and tablets:

- A floating button shows and hides the menu.
- The window and notifications shrink so the game stays visible around them. The window covers at most 80% of the screen's width and 82% of its height (90% on PC). `ScreenFill` changes this.
- Text stays at 75% of its normal size or larger on any normal phone. The layout gets more compact instead: a slimmer side rail and one column.
- Every control works with taps.

`Nyx.IsMobile` is `true` on phones and tablets.

**The lighter drawing mode.** Phones also get a lighter mode, so the intro and the menu stay smooth on weaker devices. Glows and shadows are drawn with fewer layers, the intro uses fewer sparks, and the window's drifting background updates 15 times a second instead of every frame. It looks the same; it just costs less. `Quality` picks it:

```lua
Nyx:Configure({ Quality = "Auto" })  -- the default: Low on Android, iOS and touch-only screens, High elsewhere
Nyx:Configure({ Quality = "Low" })   -- the lighter mode everywhere, for weak PCs
Nyx:Configure({ Quality = "High" })  -- full detail, even on phones
```

Set it before `CreateWindow` (or in `CreateWindow`), because glows are made with the window. `Nyx.Lite()` returns `true` when the lighter mode is on.

Is that still too much for some phones? [Low performance](#high-and-low-performance) goes much further, and people can pick it themselves.

```lua
Nyx:CreateWindow({ Title = "My Hub", Credit = "Both", ScreenFill = 0.7 })                 -- at most 70% of the screen
Nyx:CreateWindow({ Title = "My Hub", Credit = "Both", ScreenFill = { X = 0.6, Y = 0.9 } }) -- narrow but tall
```

---

## High and Low performance

Nyx can ask people how strong their device is. The question comes once, after the loading animation and before the menu (or the key card). Their answer is remembered.

```lua
Nyx:CreateWindow({ Title = "My Hub", Credit = "Both", Performance = "Mobile" })
```

| `Performance` | Who gets the question |
|---|---|
| `"Mobile"` | People on phones and tablets. |
| `"PC"` | Everyone else. |
| `"Both"` (or `true`) | Everyone. |
| `"Never"`, `false` or left out | Nobody. Everyone starts with High. |

**What the two do**

| | High | Low |
|---|---|---|
| Look | The normal Nyx look. | Flat and simple: same layout, same colours, no glows, shadows or shading. |
| [Effects](#effects) | The ones you set. | All off. |
| Movement | Everything. | Only small, short movements. The menu opens and closes at once. |
| Startup | The full animation. | The short, calm one. The [Nyx credit](#the-nyx-credit) still shows. |
| Cards over players | Updated every frame. | Updated every third frame. |

Every button, toggle and feature works the same in both.

**Changing it later.** [`AddSettings`](#settings-section) has a **Performance** row. To put the choice somewhere else:

```lua
Section:AddPerformance("Performance")   -- a dropdown with High and Low
Window:SetPerformance("Low")            -- from your own code
print(Window:GetPerformance())          -- "High" or "Low"
```

The effects switch at once. The rest of the look (shadows and shading) is made together with the menu, so it's complete the next time the script starts. A notification says so.

**More options.** Give a table to change the words or the start value:

```lua
Performance = {
	Ask = "Both",
	Default = "High",
	Title = "Pick your performance",
	Text = "Not sure? Try High first.",
	High = "The full look.",
	Low = "Runs smoother.",
	OnChange = function(choice) print("They picked", choice) end,
},
```

| Option | Type | Default | What it does |
|---|---|---|---|
| `Ask` | string or boolean | `"Never"` | Who gets the question. The words in the table above. |
| `Default` | string | `"High"` | What's used until someone picks. `Ask = "Never"` with `Default = "Low"` starts everyone on Low without asking. |
| `Title`, `Text` | string | ready-made | The heading and the line under it. |
| `High`, `Low` | string | ready-made | The text in each of the two boxes. |
| `OnChange` | function | - | Runs with `"High"` or `"Low"` when someone answers the question or changes it later. |

- The answer is saved per script in [`performance.txt`](#where-things-are-saved). On an executor that can't save files, the question comes back each time.
- The question can't be closed without picking one, and the toggle key does nothing until then.
- People who are [blocked](#player-log), or whose game or executor isn't supported, see that card first.
- In Low, the **Reduce motion** and **Visual effects** rows and `Nyx:Configure` still remember what's set, but it only shows in High.
- `Quality` is something else: it's about how finely glows are drawn, and the look stays the same. Low performance leaves them out.

---

## Errors and debugging

- **Nothing in Nyx stops your script.** A bad call is reported and skipped, and the rest of the menu still builds. A failed call returns a stand-in object whose methods do nothing, so the next line doesn't error either.
- **Errors never pop up.** Nyx opens no window and shows no message for them, no matter what goes wrong, so nobody gets interrupted while they play.
- **Where errors go:** `warn`, which shows up in Roblox's own console (F9) and in most executors' console tab. Each error is written once, with its line number in `Nyx_Library.lua`. All of them are in `Nyx.Errors` too, and with your own server you can [get them from every player](#error-reports).
- **To have them in the executor's own console window while you test,** use `Nyx:Configure({ ErrorWindow = true })`. Take the line out before you share your script. It needs an executor with `rconsoleprint`.
- **When a server is away or takes too long,** it isn't even written there. That goes for your own server, for example while it restarts, and for GitHub, Discord and key services. Icons, player log and key checks go on by themselves when it's back. It's still in `Nyx.Errors`, with `Away = true`. To see it while you test, use `Nyx:Configure({ ServerErrors = true })`.
- **A server that answers something wrong,** for example because the address isn't right, is written with `warn`, but it isn't in your error reports.
- **Errors inside your callbacks** are caught the same way and name the element they came from.
- `Nyx_Demo.lua` shows a small **NYX** pill at the top while it starts, and it turns red if something fails. Only the demo does that, not your script.
- `Nyx.Report(where, message)` prints your own message the same way.
- **`Nyx:Try(name, fn)` and `Nyx:Wrap(name, fn)`** catch errors in the rest of your script, and `Nyx:ReportError(name, err)` reports one yourself. With your own server you [see all of them](#error-reports), from every player.
- `Nyx.MountedIn` says where the UI was put: `"gethui"`, `"CoreGui"` or `"PlayerGui"`. If the executor's hidden container isn't actually drawn, Nyx notices and moves.

---

## Camera and right-click problems

Holding right-click outside the menu should turn the camera as usual while the menu is open. If it doesn't, something in the script is usually getting in the way. These are the common causes and how to fix each one.

(Right-clicking *on* the menu itself never turns the camera. That's normal.)

**Find the cause first.** Paste this at the end of your script, run it, and right-click where the camera won't turn:

```lua
local UserInputService = game:GetService("UserInputService")
UserInputService.InputBegan:Connect(function(input, caught)
	if input.UserInputType ~= Enum.UserInputType.MouseButton2 then return end
	print("Caught before the camera:", caught)
	print("CameraType:", workspace.CurrentCamera.CameraType)
	print("MouseBehavior:", UserInputService.MouseBehavior)
	for _, root in ipairs({ game.Players.LocalPlayer.PlayerGui, game:GetService("CoreGui") }) do
		local ok, objects = pcall(function()
			return root:GetGuiObjectsAtPosition(input.Position.X, input.Position.Y)
		end)
		for _, object in ipairs(ok and objects or {}) do
			print("Under the mouse:", object.ClassName, object:GetFullName())
		end
	end
end)
```

| What it prints | Likely cause |
|---|---|
| `Caught before the camera: true`, and a big button or frame of yours under the mouse | [Something invisible covers the screen](#something-invisible-covers-the-screen) |
| `Caught before the camera: true`, and nothing of yours under the mouse | [Your script uses right-click too](#your-script-uses-right-click-too) |
| `CameraType: Enum.CameraType.Scriptable` | [The camera was never given back](#the-camera-was-never-given-back) |
| None of these, but the camera is stiff or the cursor jumps | [The mouse is locked or unlocked in a loop](#the-mouse-is-locked-or-unlocked-in-a-loop) |

Some executors keep their UI in a hidden place this can't list. If you're not sure, run it once without your script too and compare. Remove it when you're done.

### Something invisible covers the screen

A `TextButton` or `ImageButton` catches clicks even when it's fully see-through. So does a frame with `Active = true`. The usual culprit is a dark background behind a pop-up that was faded out but never hidden.

```lua
-- Wrong: you can't see it any more, but it still catches every click
background.BackgroundTransparency = 1

-- Right: hidden things catch nothing
background.Visible = false
```

If you fade it out, hide it when the fade ends:

```lua
local TweenService = game:GetService("TweenService")
local fade = TweenService:Create(background, TweenInfo.new(0.2), { BackgroundTransparency = 1 })
fade.Completed:Connect(function() background.Visible = false end)
fade:Play()
```

If it's only there for looks and never needs clicking, make it a `Frame` instead of a button and leave `Active` off.

For a pop-up, you can skip all of this and use [`Window:Dialog`](#dialogs). It stays inside the menu.

### Your script uses right-click too

This happens when `ContextActionService` is used for something like hold-to-zoom. An action takes the click for itself unless its function returns `Pass`, so the camera never hears about it.

```lua
local ContextActionService = game:GetService("ContextActionService")
local camera = workspace.CurrentCamera

ContextActionService:BindAction("Zoom", function(name, state)
	camera.FieldOfView = state == Enum.UserInputState.Begin and 40 or 70
	return Enum.ContextActionResult.Pass    -- without this line the camera stops turning
end, false, Enum.UserInputType.MouseButton2)
```

Or use `UserInputService`, which only listens and never takes the click. This one has a toggle:

```lua
local UserInputService = game:GetService("UserInputService")
local zoomOn = false

Section:AddToggle("Zoom while holding right-click", false, function(on)
	zoomOn = on
	if not on then workspace.CurrentCamera.FieldOfView = 70 end
end)

UserInputService.InputBegan:Connect(function(input, caught)
	if zoomOn and not caught and input.UserInputType == Enum.UserInputType.MouseButton2 then
		workspace.CurrentCamera.FieldOfView = 40
	end
end)
UserInputService.InputEnded:Connect(function(input)
	if zoomOn and input.UserInputType == Enum.UserInputType.MouseButton2 then
		workspace.CurrentCamera.FieldOfView = 70
	end
end)
```

A Nyx [keybind](#keybind) can't cause this, even one on the right mouse button: it only listens and never takes the click away from the game.

### The camera was never given back

`CameraType = Scriptable` switches Roblox's camera off so your script can move it. Until you set it back to `Custom`, right-click does nothing. Always undo it when the feature turns off:

```lua
Section:AddToggle("Freeze camera", false, function(on)
	workspace.CurrentCamera.CameraType = on and Enum.CameraType.Scriptable or Enum.CameraType.Custom
end)
```

It's the same for a loop that sets `Camera.CFrame` every frame: it overwrites the player's own turning, so stop the loop when its toggle is off:

```lua
local RunService = game:GetService("RunService")
local loop

Section:AddToggle("Look at spawn", false, function(on)
	if loop then loop:Disconnect(); loop = nil end
	if on then
		loop = RunService.RenderStepped:Connect(function()
			local camera = workspace.CurrentCamera
			camera.CFrame = CFrame.lookAt(camera.CFrame.Position, Vector3.new(0, 5, 0))
		end)
	end
end)
```

### The mouse is locked or unlocked in a loop

Roblox locks the cursor in place while right-click turns the camera. A loop that sets `MouseBehavior` every frame fights with that.

Most scripts don't need to touch `MouseBehavior` at all, so try removing it first. If the game locks the mouse (first person, for example) and you need it free to use the menu, only free it while the menu is open, and leave it alone while right-click is held:

```lua
local RunService = game:GetService("RunService")
local UserInputService = game:GetService("UserInputService")

RunService.RenderStepped:Connect(function()
	if not Window.Visible then return end
	if UserInputService:IsMouseButtonPressed(Enum.UserInputType.MouseButton2) then return end
	UserInputService.MouseBehavior = Enum.MouseBehavior.Default
end)
```

### Clean up when the menu closes

When the menu closes or your script runs again, Nyx removes its own things and [switches off your toggles](#after-closing), but it can't know about the rest. A leftover loop, action or background from the last run can keep blocking the camera. Undo them in `OnClose`:

```lua
local Window = Nyx:CreateWindow({
	Title = "My Hub",
	Credit = "Both",
	OnClose = function()
		if loop then loop:Disconnect(); loop = nil end
		game:GetService("ContextActionService"):UnbindAction("Zoom")
		workspace.CurrentCamera.CameraType = Enum.CameraType.Custom
		workspace.CurrentCamera.FieldOfView = 70
	end,
})
```

Any variable you use in there, like `loop`, has to be made with `local` *above* `CreateWindow`.

---

## Common questions

**Nothing shows up when I run it.**
Check you ran your own script (or `Nyx_Demo.lua`), not `Nyx_Library.lua` on its own; that file only shows a notification saying so. If a notification says **This menu didn't open**, add [`Credit`](#the-nyx-credit) or take out `Intro = false`. Then check your executor's console for a `[Nyx]` message. If the startup card plays but the menu doesn't appear, a key card or unsupported-game card may be waiting.

**The demo menu opens instead of mine, or I get "You loaded Nyx_Demo.lua".**
Your `loadstring` line points at the demo. Change the file name at the end of the link to `Nyx_Library.lua`. If your link ends in `Nyx.lua`, that is the demo's old name and the file is gone; the fix is the same. See [Install](#install).

**How do I open the menu again after hiding it?**
Press the toggle key (`RightShift` by default) on PC, or tap the floating button on a phone. Use `ToggleButton = "Always"` to show the button on PC too.

**How do I change the toggle key?**
`ToggleKey = "F4"` (or any key name) in `CreateWindow`, or `Window:SetToggleKey("F4")` later. To let people pick their own, add `Tab:AddSettings()`: its **Menu key** row does it, and saves with configs.

**How do I give someone a second free trial?**
Press **Give a new trial** on your server's page. If the trial is kept on their device or with your key service, call `Window:ResetTrial()` in your script. Players never get a button for it unless you add one. See [Giving someone a new trial](#giving-someone-a-new-trial).

**How do I ask people to confirm something?**
`Window:Dialog({ Title = "Are you sure?", Buttons = { "Cancel", { Name = "Yes", Callback = doIt } } })`. See [Dialogs](#dialogs).

**Dragging a slider floods my console (or runs my code dozens of times).**
That's the callback running on every step so the value stays live. Keep quick things in the callback and put prints, notifications and remote calls behind the `settled` helper. See [Stopping callback spam](#stopping-callback-spam).

**Right-click doesn't turn the camera while my menu is open.**
Something in the script is usually catching the click or holding the camera: an invisible full-screen button, a right-click action that doesn't return `Pass`, `CameraType` left on `Scriptable`, or a `MouseBehavior` loop. See [Camera and right-click problems](#camera-and-right-click-problems) for how to find which one and fix it.

**How do I show a setting only when a toggle is on?**
Give the toggle a `Flag` and the setting `ShowIf = "ThatFlag"`. See [Show and hide elements](#show-and-hide-elements).

**How do I pick a player?**
`Section:AddPlayerDropdown({ Name = "Target", Callback = function(player) end })`. Its callback gets the `Player` object. See [Player dropdown](#player-dropdown).

**Do callbacks run when the menu first loads?**
No, unless you turn on [`RunDefaults`](#running-defaults-at-the-start). A `Default` sets the starting value without running the callback. Callbacks run when the value changes after that, and when a [config](#configs) loads.

**After running the script again, a toggle says it's on but nothing happens.**
Two things cause this:

- It's on because of `Default = true`. That doesn't run the callback. Set `RunDefaults = true` on the window, or `RunDefault = true` on the toggle.
- Its callback flips the feature instead of setting it, like `bright = not bright`, or the old copy never switched it off. Since 2.31.0 Nyx switches the old copy off first, so this works. Still, use the `on` your callback gets instead of flipping. There's a full bright example under [After closing](#after-closing).

**How do I set a value without running the callback?**
`element:Set(value, true)`.

**How do I read a value later, outside the callback?**
Keep the element (`local Fly = Section:AddToggle(...)`) and call `Fly:Get()`, or give it a `Flag` and read `Nyx.Flags.Fly`.

**How do I save settings between runs?**
Give each element a `Flag`, then add `Tab:AddConfigManager()`. People can save, load and star a config to load every time.

**Can another script load my configs or my saved key by accident?**
Not if its title or `SaveId` is different, because each one has its own folder. If you share your script, set a `SaveId`, in case someone else picks the same title. See [Where things are saved](#where-things-are-saved).

**My saved configs disappeared.**
The script's title or `SaveId` changed, or they were saved with Nyx 2.9 or older. Each name has its own folder. See [Where things are saved](#where-things-are-saved).

**Why didn't my config save?**
The executor needs `writefile`. `Nyx:SaveConfig` returns `false` and the [reason](#configs).

**How do I stop people whose executor can't run my script?**
List what your script can't work without in `Requires = { Vital = { ... } }` and set `BlockUnsupported = true`. See [Blocking unsupported executors](#blocking-unsupported-executors).

**Nothing after `CreateWindow` runs.**
If you set `BlockUnsupported`, that's what it does on an executor it blocks. Otherwise, look for an error in your executor's console. See [Errors and debugging](#errors-and-debugging).

**Can people type a slider's value instead of dragging it?**
Yes, with `SliderTyping = true` on the window or `Typing = true` on one slider. See [Typing a number](#typing-a-number).

**Can a slider show words like "Perfect" instead of numbers?**
Yes, with `Steps`. Each one can have its own line of text under the bar and its own color. See [Named steps](#named-steps).

**Can I change the color of one text, or put a gradient on it?**
Yes: `TextColor = "Theme"` on almost anything, or `Nyx:Configure({ TextColors = { ... } })` for the whole menu. See [Text colors](#text-colors).

**Why is my Premium element always locked?**
`Premium` unlocks only when a key is accepted, so it needs a [key system](#key-system). Use `Locked` for things you'll unlock from code.

**Can a dropdown stay open after picking something?**
Yes, with `KeepOpen = true` on it, or `DropdownKeepOpen = true` on the window for all of them. See [Keeping a dropdown open](#keeping-a-dropdown-open).

**Can people use mouse buttons as keybinds?**
The right and middle ones, and the left one if you allow it. Not the buttons on the side of a mouse, because Roblox doesn't tell scripts about them. See [Mouse buttons](#mouse-buttons).

**Can I change the options in a dropdown later?**
Yes: `Dropdown:Refresh(newOptions)`. Add `true` to keep what's chosen, if it's in the new list.

**Can I use my own logo?**
Yes: `Icon = "flame"` or an image id. See [Your own icon](#your-own-icon).

**Can people using my script see each other?**
Yes, with [user icons](#user-icons). You make a small free server with one button, and everyone on your script wears an icon the others can see.

**Can I have two windows?**
Yes, but they share flags, configs, the theme and notifications, and each has its own toggle key. Most scripts need only one.

**Is the key system secure?**
Keys written in your script can be read by anyone with the script. Use a [key service](#key-services) instead. Nyx has [a free server of its own](#your-own-server), set up with one button. Someone who edits your script can still take the check out.

**Will it run on a phone?**
Yes. See [Phones and tablets](#phones-and-tablets).

---

## Full reference

Every public function and value. Links go to the full description.

### Nyx

| Name | Returns | What it is |
|---|---|---|
| `Nyx:CreateWindow(options)` | window | Makes a window. [Window](#window) |
| `Nyx:AddPanel(options)` | panel | A draggable box that stays on screen. [Panels](#panels) |
| `Nyx:AddTargetCard(options)` | panel | A panel about one player or object. [Target card](#target-card) |
| `Nyx:AddList(options)` | panel | A list that fills and sorts itself. [Live lists](#live-lists) |
| `Nyx:AddActionBar(options)` | bar | Quick buttons on screen. [Action bar](#action-bar) |
| `Nyx.PanelDefaults`, `Nyx.TargetDefaults`, `Nyx.ListDefaults`, `Nyx.ActionBarDefaults` | table | Options for every panel, target card, list or action bar made after setting them. |
| `Nyx.BillboardDefaults` | table | Options for every billboard made after setting it. [Billboards](#defaults-for-every-billboard) |
| `Nyx:AddPlayerBillboards(options)` | group | A floating card for every player. [Billboards](#billboards) |
| `Nyx:AddBillboard(options)` | card | A floating card for one player or object. [Billboards](#billboards) |
| `Nyx:AddUserIcons(options)` | icons | Icons over heads that everyone on your script can see. [User icons](#user-icons) |
| `Nyx:Notify(options or text)` | `{ Dismiss }` | Shows a notification. [Notifications](#notifications) |
| `Nyx:Announce(options or text)` | `{ Dismiss }` | Pops up over the game. [Pop-up announcements](#pop-up-announcements) |
| `Nyx:Configure(settings)` | `Nyx` | Changes library settings. [Configure](#nyxconfigure) |
| `Nyx:SetTheme(name or colours)` | - | Changes colours. [Themes](#themes) |
| `Nyx:ColorText(label, color)` | the label | A color or gradient on your own label. [Text colors](#coloring-your-own-labels) |
| `Nyx:SaveConfig(name)` | `ok, reason` | [Configs](#configs) |
| `Nyx:LoadConfig(name)` | `ok, reason` | [Configs](#configs) |
| `Nyx:GetConfig()` | string | [Configs](#configs) |
| `Nyx:ListConfigs()` | list | [Configs](#configs) |
| `Nyx:DeleteConfig(name)` | `ok, reason` | [Configs](#configs) |
| `Nyx:SetAutoload(name)` | `ok, reason` | [Configs](#configs) |
| `Nyx:GetDeviceId()` | string | The player's [Nyx ID](#nyx-id-or-hwid), like `K7QM-3XWD`. See [Player log](#player-log). |
| `Nyx:HashKey(key)` | string | [A scrambled key](#a-list-of-keys-online) |
| `Nyx:GetAutoload()` | string or nil | [Configs](#configs) |
| `Nyx:GetNotifications()` | list | [Top bar](#top-bar) |
| `Nyx:ClearNotifications()` | - | [Top bar](#top-bar) |
| `Nyx:ShareConfig(name)` | code, or `nil, reason` | [Sharing configs](#sharing-configs) |
| `Nyx:LoadShared(code)` | `true, name`, or `false, reason` | [Sharing configs](#sharing-configs) |
| `Nyx:Try(name, fn, ...)` | `ok, results...` | [Error reports](#error-reports) |
| `Nyx:Wrap(name, fn)` | function | [Error reports](#error-reports) |
| `Nyx:ReportError(name, err)` | - | [Error reports](#error-reports) |
| `Nyx:IsOff(name)` | `off, reason` | [Switching features off](#switching-features-off) |
| `Nyx:SetLanguage(language)` | boolean | [Languages](#languages-in-your-own-code) |
| `Nyx:GetLanguage()` | code, name | [Languages](#languages-in-your-own-code) |
| `Nyx:GetLanguages()` | list | [Languages](#languages-in-your-own-code) |
| `Nyx:AddWords(language, words)` | boolean | [Languages](#translating-your-own-texts) |
| `Nyx:Translate(text, ...)` | string | [Languages](#languages-in-your-own-code) |
| `Nyx:CheckFeatures(list)` | `ok, missing, rows` | [Script requirements](#script-requirements) |
| `Nyx:Unload()` | - | Removes every window, billboard, panel, list, action bar, notification and connection. |
| `Nyx.Spring(object, props, preset, done)` | - | [Animation](#animation) |
| `Nyx.Snap(object, props)` | - | [Animation](#animation) |
| `Nyx.Icon(parent, name, size, color)` | `{ Holder, :Paint(color) }` | [Icons](#icons) |
| `Nyx.Report(where, message)` | - | [Errors and debugging](#errors-and-debugging) |
| `Nyx.Lite()` | boolean | [Phones and tablets](#phones-and-tablets) |
| `Nyx.Flags` | table | Flag name to value. [Flags](#flags) |
| `Nyx.Options` | table | Flag name to element. [Flags](#flags) |
| `Nyx.ConfigFolder` | string | The folder this script saves in: `"NyxUI/<SaveId or title>"` once a window exists. [Where things are saved](#where-things-are-saved) |
| `Nyx.Settings` | table | The current [Configure](#nyxconfigure) values. |
| `Nyx.Theme` | table | The colours in use. [Themes](#themes) |
| `Nyx.Themes` | table | Named themes. [Themes](#themes) |
| `Nyx.Presets` | table | Animation springs. [Animation](#animation) |
| `Nyx.Fonts` | table | Fonts in use: `Regular`, `Medium`, `Bold`, `Heavy`, `Mono`. |
| `Nyx.Icons` | list | Every icon name. |
| `Nyx.IconLooks`, `Nyx.IconShapes` | list | Every look and shape for [user icons](#how-icons-look). |
| `Nyx.KeyButtonLooks` | list | Every look for [the key button](#the-key-button). |
| `Nyx.KeyServices` | list | Every [key service](#key-services) name. |
| `Nyx.Features` | table | Every executor function Nyx knows, by group. |
| `Nyx.Windows` | list | Every open window. |
| `Nyx.Executor` | table | `{ Name, Version }` of the executor. |
| `Nyx.IsMobile` | boolean | `true` on phones and tablets, emulators included. |
| `Nyx.MountedIn` | string | Where the UI is: `"gethui"`, `"CoreGui"` or `"PlayerGui"`. |
| `Nyx.Errors` | list | Every error Nyx has reported this run, as `{ Where, Error, Time, Away }`. `Away` is `true` when a server just couldn't be reached. |
| `Nyx.Version` | string | `"2.61.0"`. |

### Window

`AddTab`, `SelectTab`, `SetVisible`, `Toggle`, `SetToggleKey`, `SetTitle`, `SetIcon`, `SetTag`, `SetTopBar`, `GetTopBar`, `OpenNotifications`, `CloseNotifications`, `SetPerformance`, `GetPerformance`, `SetSearch`, `SetWatermark`, `SetKeybindList`, `Dialog`, `OpenKey`, `CloseKey`, `ForgetKey`, `GetTrial`, `ResetTrial`, `GetKeyTime`, `SetKeyTime`, `SyncKeyTime`, `SetKeyButton`, `SetPlan`, `PlayUpgrade`, `SkipUpgrade`, `SetUpgradeLink`, `OpenPlans`, `OpenExecutorInfo`, `ClosePopup`, `Destroy`. See [Window methods](#window-methods) and [Window fields](#window-fields).

### Tab

`AddSection`, `AddConfigManager`, `AddSettings`, `AddDashboard`, `SetTextColor`, `Lock`, `Unlock`, `IsLocked`. See [Tabs](#tabs).

### Section

| Method | Short form |
|---|---|
| `AddButton` | `(name, callback)` |
| `AddToggle` | `(name, default, callback)` |
| `AddSlider` | `(name, min, max, default, callback)` |
| `AddRangeSlider` | `(name)` |
| `AddDropdown` | `(name, options, default, callback)` |
| `AddPlayerDropdown` | `(name, callback)` |
| `AddTextbox` | `(name, default, callback)` |
| `AddKeybind` | `(name, default, callback)` |
| `AddColorPicker` | `(name, default, callback)` |
| `AddIconPicker` | `(name, icons, default, callback)` |
| `AddLabel` | `(text)` |
| `AddParagraph` | `(title, content)` |
| `AddProgress` | `(name)` |
| `AddGraph`, `AddRing`, `AddChart` | `(name)` |
| `AddStats` | `({ tile, tile, ... })` |
| `AddImage` | `(image)` |
| `AddFold` | `(name)` |
| `AddDivider` | `()` |
| `AddSearchToggle`, `AddWatermarkToggle`, `AddKeybindListToggle`, `AddPerformance`, `AddLanguage` | `(name)` |
| `Lock`, `Unlock`, `IsLocked`, `SetVisible`, `SetShowIf`, `SetTextColor` | |

Field: `Visible`.

### Elements

| Element | Methods | Fields |
|---|---|---|
| every element | `SetVisible(on)`, `SetShowIf(rule)`, `SetTooltip(text)`, `SetTextColor(color, part)`, `Destroy()` | `Type`, `Visible` |
| all but Button, Label, Paragraph, Progress bar, Graph, Ring, Stat tiles, Chart, Image, Fold, Divider | also `Set(value, silent)`, `Get()`, `Lock(reason)`, `Unlock()`, `IsLocked()` | also `Value` |
| Button | also `Lock`, `Unlock`, `IsLocked` | |
| Slider | also `SetDescription(text)` | also `Step` with [named steps](#named-steps) |
| Range slider | `Set(low, high, silent)` or `Set({ low, high }, silent)`; `Get()` returns `low, high`; `SetDescription(text)` | `Value` is `{ low, high }` |
| Graph | `Add(value)`, `Set(list)`, `Get()`, `GetAll()`, `Clear()`, `SetRange(min, max)`, `SetSource(source)`, `SetText(text)` | also `Value` |
| Ring | `Set(value, max)`, `Get()`, `SetText(text)`, `SetDescription(text)` | also `Value`, `Max` |
| Stat tiles | `Set(name, value)`, `Get(name)` | |
| Chart | `Set(data)`, `Get()`, `SetText(text)` | also `Total` |
| Image | `Set(image)`, `SetText(text)`, `SetDescription(text)` | |
| Fold | every `Add...` method of a section, `Toggle(open)`, `SetText(text)`, `Lock`, `Unlock`, `IsLocked` | also `Open` |
| Progress bar | `Set(value, max)`, `Get()`, `Increment(n)`, `SetMax(max)`, `SetText(text)` | also `Value`, `Max` |
| Dropdown | also `Refresh(options, keep)`, `Toggle(open)` | |
| Player dropdown | also `GetPlayer()`, `Update()` | |
| Keybind | | also `Mode`, `Active` |
| Label | also `Set(text)` | |
| Paragraph | also `Set(title, content)` | |

### Watermark (`Window.Watermark`)

`SetVisible(on)` (returns `false` when not allowed), `Toggle()`, `SetShow(list)`, `SetPosition(position)`, `SetAlwaysOn(rule)`, `SetClock24(on)`, `SetText(text)`, `CanHide()`. Fields: `Visible`, `Locked`. See [Watermark](#watermark).

### Keybind list (`Window.KeybindList`)

`SetVisible(on)`, `Toggle()`. Field: `Visible`. See [Keybind list](#keybind-list).
