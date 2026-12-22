# Nyx UI documentation

Version 2.9.0. This file lists every option, method and field the library has, with its type, its default and what happens in each case. If something isn't written here, Nyx doesn't do it.

**New here?** Read [Install](#install), [Your first menu](#your-first-menu) and [How a menu is built](#how-a-menu-is-built). That's enough to make a full menu. Everything after that is for when you need it.

## Contents

**Start**
- [Install](#install)
- [Your first menu](#your-first-menu)
- [How a menu is built](#how-a-menu-is-built)
- [How to read these docs](#how-to-read-these-docs)

**Building the menu**
- [Window](#window): [options](#window-options), [methods](#window-methods), [fields](#window-fields)
- [Tabs](#tabs)
- [Sections](#sections)
- [Elements](#elements): [the rules every element follows](#rules-every-element-follows), [when callbacks run](#when-callbacks-run)
  - [Button](#button), [Toggle](#toggle), [Slider](#slider), [Range slider](#range-slider), [Dropdown](#dropdown), [Player dropdown](#player-dropdown), [Textbox](#textbox), [Keybind](#keybind), [Color picker](#color-picker), [Label](#label), [Paragraph](#paragraph), [Progress bar](#progress-bar), [Divider](#divider)
  - [Stopping callback spam](#stopping-callback-spam)
  - [Show and hide elements](#show-and-hide-elements)

**Saving**
- [Flags](#flags)
- [Configs](#configs)
- [Config manager](#config-manager)

**Menu extras**
- [Settings section](#settings-section)
- [Notifications](#notifications)
- [Dialogs](#dialogs)
- [Update notice](#update-notice)
- [Tooltips](#tooltips)
- [Search](#search)
- [Keybind list](#keybind-list)
- [Watermark](#watermark)
- [Your own icon](#your-own-icon)

**Who can use what**
- [Locks](#locks)
- [Key system](#key-system)
- [Plans](#plans)
- [Supported games](#supported-games)
- [Executor support](#executor-support)

**Look and feel**
- [Nyx:Configure](#nyxconfigure)
- [Themes](#themes)
- [Fonts](#fonts)
- [Animation](#animation)
- [Effects](#effects)
- [Startup and closing animations](#startup-and-closing-animations)
- [Icons](#icons)

**Behaviour**
- [Showing, hiding and closing](#showing-hiding-and-closing)
- [Phones and tablets](#phones-and-tablets)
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
| `icons.html` | Search every icon name in your browser. |

---

## Your first menu

```lua
local Nyx = loadstring(game:HttpGet("https://raw.githubusercontent.com/tazasa/nyx-ui/main/Nyx_Library.lua"))()

local Window = Nyx:CreateWindow({ Title = "My Hub" })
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

Running the script again closes the old menu first, so you can edit and re-run as often as you like. `Nyx:Unload()` removes everything Nyx made.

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
- Colours are `Color3` values, keys are `Enum.KeyCode` values or their names as strings (`"F"`, `"LeftShift"`), and positions are `UDim2` values.

---

## Window

```lua
local Window = Nyx:CreateWindow({
	Title = "My Hub",
	Subtitle = "v1.0",
	ToggleKey = "RightShift",
})
```

`Nyx:CreateWindow(options)` makes the window and returns it. Every option is optional. `Nyx:CreateWindow()` with nothing works too.

### Window options

**Basics**

| Option | Type | Default | What it does |
|---|---|---|---|
| `Title` | string | `"Nyx"` | The window title. Also shown on the startup card and the floating button. |
| `Subtitle` | string | the game's name | Small text under the title. |
| `Icon` | string or number | the Nyx logo | Your script's logo: an [icon name](#icons), an `"rbxassetid://..."` image, or an image id number. See [Your own icon](#your-own-icon). |
| `Size` | `Vector2` or `UDim2` | `720 x 480` | The window size in pixels. A `UDim2` uses only its offsets. If either side is under 200, the default is used. The window shrinks by itself on small screens. |
| `ScreenFill` | number or table | `0.9` on PC, `{ 0.8, 0.82 }` on phones | The most of the screen the window may cover, from `0.3` to `1`. A number sets both width and height. `{ X = 0.6, Y = 0.9 }` (or `{ 0.6, 0.9 }`) sets them apart. Also limits the key card and the unsupported-game card. |

**Opening and closing**

| Option | Type | Default | What it does |
|---|---|---|---|
| `ToggleKey` | `Enum.KeyCode` or string | `RightShift` | The key that shows and hides the window. A name that isn't a real key falls back to `RightShift`. |
| `ToggleButton` | string | `"Auto"` | The floating button that shows and hides the menu. `"Auto"`: only on phones and tablets. `"Always"`: everywhere. `"Never"`: nowhere. |
| `ButtonText` | string | the title | Text on the floating button. Shown in capitals. |
| `Intro` | boolean | `true` | `false` skips the [startup animation](#startup-and-closing-animations). |
| `Tagline` | string | the subtitle | The line under the title on the startup card. |
| `Hint` | boolean | `true` | `false` skips the welcome notification that names the toggle key. |
| `ConfirmClose` | boolean | `true` | When `true`, the X button asks "Minimize or Close?". When `false`, X closes straight away. |
| `OnClose` | function | - | Called once when the window is closed for good: by the X button, `Window:Destroy()`, `Nyx:Unload()`, or running the script again. Not called when it's only minimized. |

**Features** (each has its own section below)

| Option | Type | Default | What it does |
|---|---|---|---|
| `Search` | boolean | `true` | `false` hides the [search](#search) button at the start. |
| `Watermark` | boolean or table | off | `true` or a table of options turns on the [watermark](#watermark). |
| `KeybindList` | boolean or table | off | `true` or a table of options turns on the [keybind list](#keybind-list). |
| `KeySystem` | table | off | Turns on the [key system](#key-system). |
| `Plan` | string or table | off | Turns on [plans](#plans). |
| `Games` | table | every game | The games your script supports. See [Supported games](#supported-games). |
| `Requires` | table | - | The executor functions your script needs. See [Executor support](#executor-support). |
| `ExecutorSupport` | table or function | worked out by itself | Decide the executor colour yourself. See [Executor support](#deciding-the-colour-yourself). |
| `Changelog` | table | off | Shows a "What's new" dialog once after you update your script. See [Update notice](#update-notice). |

**Look**

Every [`Nyx:Configure`](#nyxconfigure) key can go straight into `CreateWindow` too: `Theme`, `Font`, `MonoFont`, `Fonts`, `Roundness`, `TextScale`, `AnimationSpeed`, `ReduceMotion`, `Quality`, `Effects`, `Notifications`, `Presets`. They change the whole library, not only this window.

### Window methods

| Method | Returns | What it does |
|---|---|---|
| `Window:AddTab(options)` | tab | Adds a tab. See [Tabs](#tabs). |
| `Window:SelectTab(tab)` | - | Opens a tab. Pass the object `AddTab` returned. |
| `Window:SetVisible(on)` | - | Shows (`true`) or hides (`false`) the window. Does nothing while the startup animation, the key card or the unsupported-game card is up. |
| `Window:Toggle()` | - | Shows it if hidden, hides it if shown. Same as the toggle key. |
| `Window:SetToggleKey(key)` | boolean | Changes the key that shows and hides the window: an `Enum.KeyCode` or a key name like `"F4"`. The keybind list and the close pop-up's hint follow it. Returns `false` (and prints a warning) if it isn't a key. |
| `Window:SetTitle(title, subtitle)` | - | Changes the title and/or subtitle. Pass `nil` for one to leave it as it is. |
| `Window:SetIcon(icon)` | - | Changes the logo live. `nil` goes back to the Nyx logo. See [Your own icon](#your-own-icon). |
| `Window:SetSearch(on)` | - | Shows or hides the [search](#search) button. |
| `Window:SetWatermark(on)` | boolean | Shows or hides the [watermark](#watermark), making it first if needed. Returns `false` when it isn't allowed to be hidden. |
| `Window:SetKeybindList(on)` | - | Shows or hides the [keybind list](#keybind-list), making it first if needed. |
| `Window:OpenKey()` | - | Opens the key card. Only with a [key system](#key-system). |
| `Window:CloseKey()` | - | Closes the key card. |
| `Window:ForgetKey()` | - | Logs out of the key. See [Logging out](#logging-out). |
| `Window:SetPlan(name)` | boolean | Changes the user's [plan](#plans). The name isn't case sensitive. Returns `false` (and prints a warning) if there's no plan with that name, or no plans at all. |
| `Window:SetUpgradeLink(url)` | - | Changes the link the Upgrade button copies. |
| `Window:OpenPlans()` | - | Opens the plans pop-up. Only with [plans](#plans). |
| `Window:OpenExecutorInfo()` | - | Opens the executor support pop-up. |
| `Window:ClosePopup()` | - | Closes whichever pop-up is open, dialogs included. |
| `Window:Dialog(options)` | `{ Shown, Close }` | Shows a dialog with your own buttons. See [Dialogs](#dialogs). |
| `Window:Destroy(quick)` | - | Closes the window for good without asking, with the [closing animation](#startup-and-closing-animations). `Window:Destroy(true)` skips the animation. |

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
| `Window.KeyValid` | boolean | `true` once a key was accepted. |
| `Window.Key` | string or nil | The accepted key, or `nil`. |
| `Window.Plan` | string or nil | The current plan's name, or `nil` without plans. |
| `Window.GameSupported` | boolean | `false` when `Games` is set and this game isn't in it. |
| `Window.ExecutorSupport` | string | `"Full"`, `"Partial"` or `"Unstable"`. |
| `Window.ExecutorChecks` | table | What was checked, as `{ { Name, Key, Ok, Required }, ... }`: your `Requires` list, or the basics if you didn't set one. |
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
| `Preview` | boolean | `true` | Only matters while the tab is locked. `true`: people can open it and look around. `false`: it can't be opened at all. |

| Method | Returns | What it does |
|---|---|---|
| `Tab:AddSection(options)` | section | Adds a section. See [Sections](#sections). |
| `Tab:AddConfigManager(options)` | table | Adds a ready-made configs section. See [Config manager](#config-manager). |
| `Tab:AddSettings(options)` | table | Adds a ready-made settings section: theme, accent colour, menu key and more. See [Settings section](#settings-section). |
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
| [Keybind](#keybind) | `Section:AddKeybind` | an `Enum.KeyCode` or `nil` |
| [Color picker](#color-picker) | `Section:AddColorPicker` | a `Color3` |
| [Label](#label) | `Section:AddLabel` | none |
| [Paragraph](#paragraph) | `Section:AddParagraph` | none |
| [Progress bar](#progress-bar) | `Section:AddProgress` | a number, set from your code |
| [Divider](#divider) | `Section:AddDivider` | none |

### Rules every element follows

These apply to Button, Toggle, Slider, Range slider, Dropdown, Textbox, Keybind and Color picker. Label, Paragraph, Progress bar and Divider are only for show: of this list they take just `Tooltip` and `ShowIf`, and have `SetTooltip`, `SetVisible`, `SetShowIf` and `Visible`.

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
| `Tooltip` | string | - | A short explanation shown when the element is hovered, or held on a phone. See [Tooltips](#tooltips). |
| `ShowIf` | string, table or function | always shown | Shows the element only while a flag or another element is on. See [Show and hide elements](#show-and-hide-elements). |

**Methods every element has:**

| Method | Returns | What it does |
|---|---|---|
| `:Set(value, silent)` | - | Changes the value. Runs the callback, unless `silent` is `true`. (Button has no `Set`.) |
| `:Get()` | value | The current value. (Button has no `Get`.) |
| `:Lock(reason)` | the element | Locks it. |
| `:Unlock()` | the element | Removes its own lock. |
| `:IsLocked()` | boolean | `true` if it, its section or its tab is locked. |
| `:SetTooltip(text)` | - | Sets or changes its [tooltip](#tooltips). `nil` removes it. |
| `:SetVisible(on)` | the element | Shows or hides it. See [Show and hide elements](#show-and-hide-elements). |
| `:SetShowIf(rule)` | the element | Changes its `ShowIf` rule. `nil` removes the rule. |
| `:Destroy()` | - | Removes it from the menu. |

**Fields:** `.Type` is the element's type as a string (`"Toggle"`, `"Slider"`, `"RangeSlider"`, `"Dropdown"`, `"Textbox"`, `"Keybind"`, `"ColorPicker"`, `"Button"`). `.Value` is the same as `:Get()` (for a range slider, the table `{ low, high }`). `.Visible` is `false` while it's hidden.

A locked element shows its lock tag on the right. A long name is cut short with "..." so the name and the tag never overlap.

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
- [Loading a config](#configs) calls `:Set()` on each element, so callbacks run then too.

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

**Color picker:** recolour live, save once.

```lua
local saveColor = settled(0.5, function(color)
	Nyx:SaveConfig("autosave")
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

Short form: `AddButton(name, callback)`. The callback gets nothing. A button has no value, so it has no `Set`, `Get` or `Flag`, and its object has `:Destroy()` and the lock methods only.

### Toggle

```lua
local Fly = Section:AddToggle({ Name = "Fly", Default = false, Flag = "Fly", Callback = function(on) end })
Fly:Set(true)
print(Fly:Get())  -- true
```

Short form: `AddToggle(name, default, callback)`.

| Option | Type | Default | What it does |
|---|---|---|---|
| `Default` | boolean | `false` | The starting state. Only `true` turns it on. |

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
| `Min` | number | `0` | The lowest value. |
| `Max` | number | `100` | The highest value. |
| `Default` | number | `Min` | The starting value. |
| `Increment` | number | `1` | The step size. Values are always rounded to a step from `Min`. The number of decimals shown comes from it: `1` shows none, `0.1` one, `0.05` two. |
| `Suffix` | string | `""` | Text right after the number, like `"%"` or `" studs"`. Add your own space. |

The callback gets the number. Any value given to `Default` or `:Set()` is rounded to the nearest step and kept between `Min` and `Max`. The callback only runs when the rounded value actually changes.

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

**One choice (the default).** The callback gets the chosen string. Clicking an option chooses it and closes the list. `:Get()` returns the string, or `nil` if nothing is chosen.

**Several choices (`Multi = true`).** Clicking an option adds or removes it, and the list stays open. The callback and `:Get()` give a list of the chosen strings, in the order they appear in `Options` (an empty list if none). Values that aren't in `Options` are ignored.

The closed dropdown shows the choice, "None", two names ("Head, Torso"), or a count ("3 selected"). Open, it shows up to 5 options and scrolls for more.

| Extra method | What it does |
|---|---|
| `:Refresh(options, keep)` | Replaces the choices with a new list. The choice is cleared, unless `keep` is `true`. Doesn't run the callback. |
| `:Toggle(open)` | Opens (`true`) or closes (`false`) the list. With no argument, flips it. |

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

The callback gets the text as a **string**, even with `Numeric`. Use `tonumber(text)` to get a number (it returns `nil` for text like `"-"`). It runs when the box loses focus with different text, or when Enter is pressed, not on every key.

### Keybind

```lua
Section:AddKeybind({ Name = "Panic", Default = Enum.KeyCode.P, Callback = function() end })
Section:AddKeybind({ Name = "Sprint", Default = "LeftShift", Mode = "Hold", Callback = function(held) end })
Section:AddKeybind({ Name = "Aimbot", Default = "E", Mode = "Toggle", Callback = function(on) end })
```

Short form: `AddKeybind(name, default, callback)`.

| Option | Type | Default | What it does |
|---|---|---|---|
| `Default` | `Enum.KeyCode` or string | none | The starting key. A string must be a key name, like `"F"`, `"LeftShift"` or `"Insert"`. A name that isn't a key means no key. |
| `Mode` | string | `"Press"` | How the key behaves. See below. |
| `Changed` | function | - | Runs with the new key (or `nil`) when the key is changed, by the user or by `:Set()`. |

| `Mode` | The callback gets | When |
|---|---|---|
| `"Press"` | the `Enum.KeyCode` | each time the key is pressed |
| `"Hold"` | `true`, then `false` | `true` when the key goes down, `false` when it comes up |
| `"Toggle"` | `true` or `false` | each press flips it: on, off, on... |

**Changing the key.** People click the key chip, then press a key. Escape or Backspace clears it to "None". Only keyboard keys can be bound. Changing the key, by hand or with `:Set(key)`, does *not* run the callback. It runs `Changed` instead.

**Fields:** `.Value` is the key (`Enum.KeyCode` or `nil`). `.Mode` is the mode. `.Active` is `true` while a Hold key is held or a Toggle key is on.

Keys do nothing while someone is typing in a text box or the chat. A locked keybind ignores its key. Every keybind with a key shows in the [keybind list](#keybind-list).

### Color picker

```lua
Section:AddColorPicker({ Name = "ESP colour", Default = Color3.fromRGB(255, 80, 80), Callback = function(c) end })
```

Short form: `AddColorPicker(name, default, callback)`.

| Option | Type | Default | What it does |
|---|---|---|---|
| `Default` | `Color3` | the theme's accent | The starting colour. |

Clicking the row opens a square for shade and a bar for hue. The hex code shows on the row. The callback gets a `Color3`, and runs on every frame while someone drags, so keep it light.

### Label

```lua
local Status = Section:AddLabel("Waiting...")
Status:Set("Ready")
```

`AddLabel(text)` or `AddLabel({ Text = "..." })`. Plain grey text that wraps onto more lines when it's long. `:Set(text)` changes it, and `:Destroy()` removes it.

### Paragraph

```lua
local Info = Section:AddParagraph({ Title = "About", Content = "Made by me." })
Section:AddParagraph("About", "Made by me.")     -- short form
Info:Set("New title", "New text")
Info:Set(nil, "Only the text changes")
```

A small card with a bold title and wrapping text. `:Set(title, content)` changes either one (pass `nil` to keep one). `:Destroy()` removes it.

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

---

## Configs

A config is a saved copy of every flag. It needs an executor with file functions.

```lua
Nyx:SaveConfig("Legit")       -- save every flag
Nyx:LoadConfig("Legit")       -- set every flagged element back, running callbacks
```

| Function | Returns | What it does |
|---|---|---|
| `Nyx:SaveConfig(name)` | `true`, or `false, reason` | Saves every flag to `NyxUI/<name>.json`. Saving to a name that exists overwrites it. |
| `Nyx:LoadConfig(name)` | `true`, or `false, reason` | Sets every flagged element to the saved value, running its callback. Flags not in the file are left as they are. |
| `Nyx:GetConfig()` | string | Every flag as a JSON string, without saving it. |
| `Nyx:ListConfigs()` | list of strings | Every saved config name, sorted A to Z. An empty list if there are none or the executor has no `listfiles`. |
| `Nyx:DeleteConfig(name)` | `true`, or `false, reason` | Deletes a config. If it was the autoload config, autoload is turned off. |
| `Nyx:SetAutoload(name)` | `true`, or `false, reason` | Marks a config to load when the script starts (with the [config manager](#config-manager)). `nil` turns autoload off. |
| `Nyx:GetAutoload()` | string or nil | The autoload config's name, or `nil`. |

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

**What's saved.** Toggles, sliders, dropdowns, textboxes, keybinds and colours. Colours and keys are stored in a form that loads back exactly.

**The folder.** Everything goes in `Nyx.ConfigFolder`, which is `"NyxUI"` unless you change it. Set it before saving or loading anything, ideally on the line after loading Nyx:

```lua
Nyx.ConfigFolder = "MyHub"
```

| File | What it is |
|---|---|
| `<folder>/<name>.json` | A config. |
| `<folder>/autoload.txt` | The autoload config's name. |
| `<folder>/key.key` | A saved key, with [`Save = true`](#key-system). The name comes from `SaveAs`. |

### Config manager

One line gives people a full configs screen:

```lua
local Settings = Window:AddTab({ Name = "Settings", Icon = "settings" })
Settings:AddConfigManager()
```

`Tab:AddConfigManager(options)` (or `Tab:AddConfigManager("Profiles")` to set only the heading) adds a section with a name box, a Save button and a list of saved configs. Each config in the list has buttons to load it, delete it and star it (make it the autoload config).

| Option | Type | Default | What it does |
|---|---|---|---|
| `Name` | string | `"Configs"` | The section heading. |
| `Icon` | string | `"folder"` | The section icon. |
| `Side` | string | the next column | `"Left"` or `"Right"`. |
| `AutoLoad` | boolean | `true` | Load the starred config when the script starts. `false` turns that off. |

How it behaves:

- Typing a name that already exists turns **Save** into **Update**. Pressing Enter in the box saves too.
- Clicking a config's row puts its name in the box, ready to update.
- **Delete** needs a second tap to confirm, so nobody deletes a config by accident.
- The star marks the autoload config. Only one config can be starred. When it loads at startup, a notification says so once the menu is open.
- On executors without file functions, the section says saving isn't available instead of breaking.

Returns `{ Section = <the section>, Refresh = <function> }`. Call `:Refresh()` on it after you save or delete configs from your own code, so the list updates. You can add your own elements to `.Section`.

---

## Settings section

One line gives people the settings every script ends up needing:

```lua
local SettingsTab = Window:AddTab({ Name = "Settings", Icon = "settings" })
SettingsTab:AddConfigManager()
SettingsTab:AddSettings()
```

`Tab:AddSettings(options)` (or `Tab:AddSettings("Interface")` to set only the heading) adds a section with these rows, top to bottom:

| Row | What it does | Part option | Flag |
|---|---|---|---|
| **Theme** | Every theme in `Nyx.Themes` (Ember first, then A to Z), plus **Custom**. | `Theme` | `NyxTheme` |
| **Accent colour** | A colour picker for the main colour. The second gradient colour is made from it to match, and Theme switches to **Custom**. Picking a theme moves the picker to that theme's colour. | `Accent` | `NyxAccent` |
| **Menu key** | The key that shows and hides the menu. Escape or Backspace puts the current key back instead of leaving it empty. Not shown on touch-only screens, and not listed in the keybind list. | `MenuKey` | `NyxMenuKey` |
| *a divider* | | | |
| **Search bar** | Shows or hides the search button. | `Interface` | `NyxSearch` |
| **Keybind list** | Only if the window has a [keybind list](#keybind-list). | `Interface` | `NyxKeybindList` |
| **Watermark** | Only if the window has a [watermark](#watermark). Follows its "who can hide it" rules. | `Interface` | `NyxWatermark` |
| **Notifications** | Which corner notifications appear in. Shows a sample notification when changed. | `Notifications` | `NyxNotifications` |
| **Reduce motion** | Same as `ReduceMotion` in [Configure](#nyxconfigure). | `Motion` | `NyxReduceMotion` |
| **Visual effects** | Off turns every [effect](#effects) off. On puts back the effects you had set (or all of them, if all were off at the start). | `Effects` | `NyxEffects` |

| Option | Type | Default | What it does |
|---|---|---|---|
| `Name` | string | `"Settings"` | The section heading. |
| `Icon` | string | `"sliders-horizontal"` | The section icon. |
| `Side` | string | the next column | `"Left"` or `"Right"`. |
| `Flags` | boolean | `true` | Gives each row the flag in the table above, so the [config manager](#config-manager) saves them. `false` gives no flags. |
| `Theme`, `Accent`, `MenuKey`, `Interface`, `Notifications`, `Motion`, `Effects` | boolean | `true` | `false` leaves that part out. `Theme = false` leaves out the accent colour too. |

```lua
SettingsTab:AddSettings({ Name = "Interface", Interface = false, Effects = false })
```

- Each row starts at the current value, so call `AddSettings` after your `Configure` and theme settings.
- It returns `{ Section, Theme, Accent, MenuKey, Search, KeybindList, Watermark, Notifications, Motion, Effects }`: the section and each row's element (`nil` for rows left out). Add your own rows to `.Section`.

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

Returns an object with `:Dismiss()`.

- Wrap a word in backticks to show it as code, in a mono font tinted to the type's colour: ``Content = "Saved to `NyxUI/Legit.json`."``. This works with or without `RichText`.
- Hovering a notification pauses its timer, and clicking it closes it.
- They stack in a corner. Change the corner and the default duration with [`Configure`](#nyxconfigure):

```lua
Nyx:Configure({ Notifications = { Position = "TopRight", Duration = 3 } })
```

`Position` is `"BottomRight"` (the default), `"BottomLeft"`, `"TopRight"` or `"TopLeft"`.

---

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

Every window has a search button at the top right of the page. Clicking it opens a search bar. Typing lists every matching element and tab in the whole menu, with where it is ("Main > Aim Assist") and what it is. Clicking a result opens its tab, scrolls to the element and makes it flash.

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

```lua
Nyx:CreateWindow({ Title = "My Hub", KeybindList = true })
Nyx:CreateWindow({ Title = "My Hub", KeybindList = { Title = "Binds", Width = 210 } })
```

| Option | Type | Default | What it does |
|---|---|---|---|
| `Visible` | boolean | `true` (`false` on touch-only screens) | Whether it shows at the start. |
| `Title` | string | `"Keybinds"` | The heading. |
| `Position` | `UDim2` | left edge, a bit above the middle | Where it starts. Its anchor is its left middle: `UDim2.new(0, 14, 0.42, 0)` is the default. People can drag it anywhere. |
| `Width` | number | `196` | Width in pixels. |
| `Menu` | boolean | `true` | `false` leaves the menu's own toggle key out of the list. On touch screens it's always left out. |

- Only keybinds with a key are listed. The list updates when people change keys or keybinds are destroyed.
- It can never go off the screen: not while dragging, not when it grows, and not when the screen size changes. It stays at least 6 pixels inside each edge.
- It stays on screen while the menu is hidden.

| To... | Do this |
|---|---|
| Show or hide it from code | `Window:SetKeybindList(true)` / `Window:SetKeybindList(false)` |
| Let people turn it on or off | `Section:AddKeybindListToggle("Keybind list")` |
| Use it directly | `Window.KeybindList:SetVisible(on)`, `:Toggle()`, `.Visible` |

---

## Watermark

A slim bar in a corner of the screen with your logo, your script's name and live info like FPS and ping. It stays up while the menu is hidden, and updates twice a second.

```lua
Nyx:CreateWindow({ Title = "My Hub", Watermark = true })

Nyx:CreateWindow({ Title = "My Hub", Watermark = {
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
| `Position` | string or `UDim2` | `"TopLeft"` | `"TopLeft"`, `"TopRight"`, `"BottomLeft"`, `"BottomRight"`, `"Top"`, `"Bottom"`, or a `UDim2`. |
| `Draggable` | boolean | `true` | `false` pins it in place. |
| `Clock24` | boolean | `false` | `true` shows `21:04` instead of `9:04 pm`. |
| `Visible` | boolean | `true` | `false` starts it hidden. People can still turn it on. |
| `AlwaysOn` | see below | off | Stops people hiding it. |
| `LockReason` | string | `"Always on"` with `AlwaysOn = true`, otherwise `"Upgrade to hide"` | The lock text on the watermark toggle while it can't be hidden. |
| `Key` | `Enum.KeyCode` or string | - | A key that shows and hides it, like `"F6"`. |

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

## Your own icon

Use your own logo instead of the Nyx one:

```lua
Nyx:CreateWindow({ Title = "My Hub", Icon = "flame" })                   -- an icon name
Nyx:CreateWindow({ Title = "My Hub", Icon = "rbxassetid://1234567890" }) -- your own image
Nyx:CreateWindow({ Title = "My Hub", Icon = 1234567890 })                -- the same image, as a number
```

- It shows in the window header, the floating button, the welcome notification and the watermark.
- Icon names are drawn in your theme's accent colour. Images are shown as they are, cropped to a rounded square.
- `Window:SetIcon(icon)` changes it while the script runs. `Window:SetIcon(nil)` goes back to the Nyx logo.
- An `Icon` that isn't an icon name or an image prints a warning and uses the Nyx logo.
- The startup card always shows the Nyx mark and **NYX LIBRARY**, as the library's credit.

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

Leave `KeySystem` out and there are no keys at all. Add it to `CreateWindow` to turn it on:

```lua
local Window = Nyx:CreateWindow({
	Title = "My Hub",
	KeySystem = {
		Keys = { "KEY-ONE", "KEY-TWO" },
		Note = "Get a key in our Discord.",
		Link = "https://your.site/key",
		Save = true,
	},
})
```

| Option | Type | Default | What it does |
|---|---|---|---|
| `Keys` | list of strings | - | The keys that work. `Key = "..."` works for a single key. |
| `Check` | function | - | `function(key) return ok, message end`. Checks a key yourself, for example by asking your server with `game:HttpGet`. Used instead of `Keys`. `message` is shown when `ok` is `false`. If it errors, people see "Couldn't check the key right now" and the error goes to the console. |
| `Required` | boolean | `true` | `true`: the key card blocks the menu until a key works. `false`: the card has a **Skip for now** button, and skipping leaves `Premium` things locked. |
| `Prompt` | boolean | `true` | Only with `Required = false`. `false` shows no key card at the start; it only opens when someone taps a `Premium` thing or the key button. |
| `Title` | string | `"Key required"` | The card's heading. |
| `Note` | string | - | Text under the heading. |
| `Placeholder` | string | `"Paste your key here"` | Grey text in the empty key box. |
| `Link` | string | - | Adds a **Get key** button that copies this link. |
| `Save` | boolean | `false` | Remembers a working key, so people don't type it every time. |
| `SaveAs` | string | `"key"` | The saved key's file name: `<ConfigFolder>/<SaveAs>.key`. |
| `OnSuccess` | function | - | `function(key)`, called when a key is accepted. |
| `OnForget` | function | - | `function()`, called when the user logs out of their key. |
| `ResetOnForget` | boolean | `true` | On logout, put `Premium` toggles, sliders, dropdowns and colour pickers back to their defaults. See below. |

- Keys are trimmed of spaces at the ends before checking. An empty box says "Enter a key first."
- **A saved key is checked again every run**, so removing it from `Keys` (or your server) revokes it. Nyx checks it during the startup animation, so a valid key goes straight to the menu with no key card. If your server is still answering when the animation ends, the card shows **Checking your key** for up to four seconds, then opens the key card. A late "yes" is still accepted the moment it arrives.
- When a key is accepted, every `Premium` element, section and tab unlocks, and `Window.KeyValid` becomes `true`.
- `Window:OpenKey()` opens the key card at any time. There's also a key button in the window header.

### Logging out

Once a key works, the key card has a **Forget key** button. `Window:ForgetKey()` does the same from code. The menu updates straight away, without reloading:

1. The saved key file is deleted, and `Window.KeyValid` becomes `false`.
2. With `ResetOnForget` on (the default), every toggle, slider, dropdown and colour picker that the key had unlocked (marked `Premium`, or inside a `Premium` section or tab) goes back to its `Default`. Their callbacks run, so a feature that was on gets switched off.
3. Every `Premium` element, section and tab locks again.
4. If the open tab can't be looked at while locked (`Preview = false`), the menu moves to the first tab that can.
5. If `KeyPlan` moved the user up a [plan](#plans), they go back to the plan they had before. A plan you set with `SetPlan` stays.
6. `OnForget` runs.
7. With `Required = true`, the menu hides and the key card comes back, as at the start. Otherwise the menu stays open with a short notice.

> **Keys written in your script can be read by anyone who has the script.** For real protection, use `Check` and ask your own server.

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
		{ Name = "Premium", Price = "$4.99", Perks = { "Premium tab", "Teleports" } },
		{ Name = "Pro", Price = "$9.99", Perks = { "Everything in Premium", "Early updates" }, Link = "https://your.site/pro" },
		{ Name = "Ultra", Price = "$19.99", Icon = "gem", Color = Color3.fromRGB(255, 200, 92) },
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
| `Plans` | list | Free, Premium, Pro, Ultra | Every plan, **lowest first**. Each is a name, or a table with `Name`, `Price`, `Perks` (list of strings), `Link`, `Icon` and `Color`. |
| `Prices` | table | - | Prices by name instead of in each plan: `Prices = { Pro = "$9.99" }`. |
| `Perks` | table | - | Perks by name instead of in each plan: `Perks = { Pro = { "Early updates" } }`. |
| `UpgradeLink` | string | - | The link Upgrade copies. A plan's own `Link` is used instead when it has one. |
| `OnUpgrade` | function | - | `function(from, to)`, called when Upgrade is pressed, with the plan names. |
| `KeyPlan` | string | - | A working key moves the user up to this plan. |
| `Note` | string | - | Text under the pop-up's heading. |

- Free, Premium, Pro and Ultra have their own icon and colour. Other names get one by their place in the list. `Icon` and `Color` override them.
- Without `UpgradeLink`, a plan `Link` or `OnUpgrade`, the pop-up only lists the plans, with no Upgrade button.
- `Window:SetPlan("Pro")` changes the plan at any time (say, after your server confirms a purchase). `Window.Plan` holds the current one.
- Plans don't lock anything by themselves. Check `Window.Plan` in your own code, use [`Premium`](#locks) with `KeyPlan`, or use the [watermark's](#watermark) `AlwaysOn`.

---

## Supported games

List the games your script works in. In any other game, Nyx shows an **Unsupported game** card instead of the menu. The card shows this game's icon and name, the games you listed, and this game's place id (people can copy it to send to you). **Load anyway** opens the menu as normal, and **Close** removes everything.

```lua
local Window = Nyx:CreateWindow({
	Title = "My Hub",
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
| **Red** | The script is unstable on your executor. Use it at your own risk. |

How the colour is chosen, from strongest to weakest:

1. `ExecutorSupport`, if it names this executor. See [Deciding the colour yourself](#deciding-the-colour-yourself).
2. `Requires`, if you set it: the functions your script needs.
3. Otherwise, the basics: a hidden UI container, file access and the clipboard. All there is green. One or two missing, or an executor Nyx can't name, is yellow. Three or more missing is red.

`Nyx.Executor` holds the detected `{ Name, Version }`, and `Window.ExecutorSupport` the result.

### Script requirements

List the executor functions your script uses. Nyx checks each one when the window opens:

```lua
Requires = {
	"hookmetamethod", "getconnections", "firetouchinterest", "Drawing",
	"Files",                                        -- a whole group, see the table below
	Optional = { "setfpscap", "queue_on_teleport" }, -- nice to have
},
```

| Result | Colour |
|---|---|
| Everything is there | Green |
| Only `Optional` things are missing | Yellow |
| Anything required is missing | Red, and a warning names what's missing a moment after the window opens |

- Names aren't case sensitive, and other spellings count: `http_request` or `syn.request` both satisfy `"request"`, and `getupvalue` satisfies `"debug.getupvalue"`.
- A group name (`"Files"`, `"Input"`, ...) needs every function in the group. The pop-up shows how many are missing.
- A name that isn't in the table below is looked up exactly as written, so `"syn.protect_gui"` or `"myexecutor.special"` work too.
- For anything else, pass your own check: `{ Name = "Teleport support", Check = function() return queue_on_teleport ~= nil end }`.
- The pop-up lists every requirement, missing ones first, with a count of how many are ready.

To check in your own code, for example to hide a feature the executor can't run:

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
ExecutorSupport = { Full = { "Potassium", "Wave" }, Partial = { "Solara" }, Unstable = { "Xeno" } },
ExecutorSupport = { Potassium = "Full", Xeno = "Unstable" },
ExecutorSupport = function(name, checks) return "Full" end,   -- return "Full", "Partial" or "Unstable"
```

- Names match from the start and aren't case sensitive, so `"Solara"` also matches `"Solara v3"`.
- An executor you don't name falls back to `Requires`, or the basics.
- The function form gets the executor's name and the list of checks (like `Window.ExecutorChecks`). Return `nil` to let Nyx decide. If it errors, the error is printed and Nyx decides.

---

## Nyx:Configure

One call sets how the whole library looks and moves. Every key is optional; anything you leave out keeps its current value. Returns `Nyx`.

```lua
Nyx:Configure({
	Theme = "Ocean",
	Font = "Montserrat",
	MonoFont = "RobotoMono",
	Roundness = 1,
	TextScale = 1,
	AnimationSpeed = 1,
	ReduceMotion = false,
	Quality = "Auto",
	Effects = { Aurora = true, Comet = true, PointerLight = true, CardGlow = true, Ripples = true, Shine = true },
	Notifications = { Position = "BottomRight", Duration = 4.5 },
	Presets = { Smooth = { 11, 1 } },
})
```

| Key | Type | Default | What it does | Takes effect |
|---|---|---|---|---|
| `Theme` | string or table | `"Ember"` | The colours. See [Themes](#themes). `Nyx.Settings.Theme` holds the name of the last named theme set. | at once |
| `Font` | see [Fonts](#fonts) | Builder Sans (Gotham if the game can't load it) | The main font. | on things made after |
| `MonoFont` | see [Fonts](#fonts) | Roboto Mono | The font for numbers and keys. | on things made after |
| `Fonts` | table | - | Exact font for each weight. See [Fonts](#fonts). | on things made after |
| `Roundness` | number | `1` | Corner roundness. `0` is square, `1.5` rounder. | on things made after |
| `TextScale` | number | `1` | Text size. `1.15` is 15% bigger. | on things made after |
| `AnimationSpeed` | number | `1` | `2` is twice as fast, `0.5` half speed. Kept between `0.1` and `10`. | at once |
| `ReduceMotion` | boolean | `false` | `true`: movement finishes almost at once and the background stops drifting. Fades still play. | at once |
| `Quality` | string | `"Auto"` | `"Auto"`, `"High"` or `"Low"`. See [Phones and tablets](#phones-and-tablets). | on things made after |
| `Effects` | table or `false` | all on | Turn decorations on and off. See [Effects](#effects). | at once |
| `Notifications` | table | `{ Position = "BottomRight", Duration = 4.5 }` | See [Notifications](#notifications). | at once |
| `Presets` | table | - | Retune animation curves. See [Animation](#animation). | at once |

"On things made after" means: put it in `CreateWindow`, or call `Configure` before `CreateWindow`.

Every key here can also go straight into `CreateWindow`. The current values are in `Nyx.Settings`.

---

## Themes

Built in: **Ember** (the default, orange to pink), **Verdant**, **Sakura**, **Solar**, **Ocean** and **Mono**.

```lua
Nyx:SetTheme("Ocean")
```

Colours change with a smooth fade, on everything that's open. Or set colours yourself:

```lua
Nyx:SetTheme({
	Accent = Color3.fromRGB(0, 200, 255),
	Accent2 = Color3.fromRGB(120, 90, 255),
})
```

| Key | Used for |
|---|---|
| `Accent`, `Accent2` | The gradient's two colours: highlights, active states, sliders, toggles. The background shades get a slight tint of `Accent`. |
| `Success`, `Warning`, `Danger` | Notification colours, status dots, lock tags. |
| `Background` | The window background. |
| `Surface` | The side rail and the header. |
| `Raised` | Section cards. |
| `Element` | Element rows. |
| `Hover` | A row under the cursor. |
| `Stroke` | Borders. |
| `Text`, `SubText`, `Muted` | Main, secondary and faint text. |

- Keys you leave out keep their current colour.
- Background shades you set yourself are used exactly as given, without the accent tint, and stay when you change themes later. `Nyx:SetTheme({ Reset = true })` goes back to the tinted defaults.

Add your own named theme, so `SetTheme` and dropdowns can use the name:

```lua
Nyx.Themes.Midnight = { Accent = Color3.fromRGB(90, 120, 255), Accent2 = Color3.fromRGB(200, 90, 255) }
Nyx:SetTheme("Midnight")
```

`Nyx.Theme` holds the colours in use right now, if you want to colour your own UI to match.

---

## Fonts

```lua
Nyx:CreateWindow({ Title = "My Hub", Font = "Montserrat" })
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

When a window is made, a small card plays in the middle of the screen for about three seconds:

1. A spark lights up and stretches into a thin line, which opens into the card.
2. Embers spiral in from around the card and feed the logo while it draws itself.
3. The logo ignites: a flash, two shockwave rings and a light sweep across the card.
4. The title decodes letter by letter from the middle out, and a fuse burns across with sparks. Under it, your executor rises in on the left with a dot in its [support colour](#executor-support), and **NYX LIBRARY** writes itself in on the right.
5. The card hands over. If the menu opens next, the card grows into the window and the menu appears inside it. If a key card or unsupported-game card comes next, the card folds into the logo and bursts open into that card.

- It follows `AnimationSpeed`. With `ReduceMotion = true` a short, calm version plays instead (no particles, about a second).
- `Intro = false` skips it. `Tagline` sets the line under the title.
- The toggle key does nothing until the animation has handed over, so the menu can't open half-built.
- Titles with accents or emoji appear in one piece instead of decoding letter by letter.

```lua
Nyx:CreateWindow({ Title = "My Hub", Tagline = "v1.2  |  made by you" })
Nyx:CreateWindow({ Title = "My Hub", Intro = false })   -- straight to the menu
```

### Closing

Closing the window plays the startup animation backwards, in about a second and a half:

1. The window shrinks back into the startup card, showing the logo and the title.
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
- **Close** removes the window and calls `OnClose`. The script's own loops keep running unless you stop them in `OnClose`.
- `ConfirmClose = false` makes X close without asking.
- On a touch screen with `ToggleButton = "Never"`, nothing could bring a minimized menu back, so the X pop-up only offers Close.
- When the floating button is showing, minimizing shrinks the menu into the button, and opening it grows it back out.
- The floating button can be dragged anywhere and can't be dragged off the screen.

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

```lua
Nyx:CreateWindow({ Title = "My Hub", ScreenFill = 0.7 })                 -- at most 70% of the screen
Nyx:CreateWindow({ Title = "My Hub", ScreenFill = { X = 0.6, Y = 0.9 } }) -- narrow but tall
```

---

## Errors and debugging

- **Nothing in Nyx stops your script.** A bad call is reported and skipped, and the rest of the menu still builds. A failed call returns a stand-in object whose methods do nothing, so the next line doesn't error either.
- **Where errors go:** the executor console (`rconsoleprint`, when the executor has it) and `warn`, which most executors show in their own console tab. Each error is printed once, with its line number in `Nyx_Library.lua`.
- **Errors inside your callbacks** are caught the same way and name the element they came from.
- If something fails while the menu is being built, a red **NYX** pill appears at the top of the screen with the reason. Tap it to close it.
- `Nyx.Report(where, message)` prints your own message the same way.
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

A Nyx [keybind](#keybind) only takes keyboard keys, so it can't cause this.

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

Nyx removes its own things when the menu closes or your script runs again, but it can't know about yours. A leftover loop, action or background from the last run can keep blocking the camera. Undo them in `OnClose`:

```lua
local Window = Nyx:CreateWindow({
	Title = "My Hub",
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
Check you ran your own script (or `Nyx_Demo.lua`), not `Nyx_Library.lua` on its own; that file only shows a notification saying so. Then check your executor's console for a `[Nyx]` message. If the startup card plays but the menu doesn't appear, a key card or unsupported-game card may be waiting.

**The demo menu opens instead of mine, or I get "You loaded Nyx_Demo.lua".**
Your `loadstring` line points at the demo. Change the file name at the end of the link to `Nyx_Library.lua`. If your link ends in `Nyx.lua`, that is the demo's old name and the file is gone; the fix is the same. See [Install](#install).

**How do I open the menu again after hiding it?**
Press the toggle key (`RightShift` by default) on PC, or tap the floating button on a phone. Use `ToggleButton = "Always"` to show the button on PC too.

**How do I change the toggle key?**
`ToggleKey = "F4"` (or any key name) in `CreateWindow`, or `Window:SetToggleKey("F4")` later. To let people pick their own, add `Tab:AddSettings()`: its **Menu key** row does it, and saves with configs.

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
No. A `Default` sets the starting value without running the callback. Callbacks run when the value changes after that, and when a [config](#configs) loads.

**How do I set a value without running the callback?**
`element:Set(value, true)`.

**How do I read a value later, outside the callback?**
Keep the element (`local Fly = Section:AddToggle(...)`) and call `Fly:Get()`, or give it a `Flag` and read `Nyx.Flags.Fly`.

**How do I save settings between runs?**
Give each element a `Flag`, then add `Tab:AddConfigManager()`. People can save, load and star a config to load every time.

**Why didn't my config save?**
The executor needs `writefile`. `Nyx:SaveConfig` returns `false` and the [reason](#configs).

**Why is my Premium element always locked?**
`Premium` unlocks only when a key is accepted, so it needs a [key system](#key-system). Use `Locked` for things you'll unlock from code.

**Can I change the options in a dropdown later?**
Yes: `Dropdown:Refresh(newOptions)`. Add `true` to keep what's chosen.

**Can I use my own logo?**
Yes: `Icon = "flame"` or an image id. See [Your own icon](#your-own-icon).

**Can I have two windows?**
Yes, but they share flags, configs, the theme and notifications, and each has its own toggle key. Most scripts need only one.

**Is the key system secure?**
Keys written in your script can be read by anyone with the script. Use `Check` and ask your own server.

**Will it run on a phone?**
Yes. See [Phones and tablets](#phones-and-tablets).

---

## Full reference

Every public function and value. Links go to the full description.

### Nyx

| Name | Returns | What it is |
|---|---|---|
| `Nyx:CreateWindow(options)` | window | Makes a window. [Window](#window) |
| `Nyx:Notify(options or text)` | `{ Dismiss }` | Shows a notification. [Notifications](#notifications) |
| `Nyx:Configure(settings)` | `Nyx` | Changes library settings. [Configure](#nyxconfigure) |
| `Nyx:SetTheme(name or colours)` | - | Changes colours. [Themes](#themes) |
| `Nyx:SaveConfig(name)` | `ok, reason` | [Configs](#configs) |
| `Nyx:LoadConfig(name)` | `ok, reason` | [Configs](#configs) |
| `Nyx:GetConfig()` | string | [Configs](#configs) |
| `Nyx:ListConfigs()` | list | [Configs](#configs) |
| `Nyx:DeleteConfig(name)` | `ok, reason` | [Configs](#configs) |
| `Nyx:SetAutoload(name)` | `ok, reason` | [Configs](#configs) |
| `Nyx:GetAutoload()` | string or nil | [Configs](#configs) |
| `Nyx:CheckFeatures(list)` | `ok, missing, rows` | [Script requirements](#script-requirements) |
| `Nyx:Unload()` | - | Removes every window, notification and connection. |
| `Nyx.Spring(object, props, preset, done)` | - | [Animation](#animation) |
| `Nyx.Snap(object, props)` | - | [Animation](#animation) |
| `Nyx.Icon(parent, name, size, color)` | `{ Holder, :Paint(color) }` | [Icons](#icons) |
| `Nyx.Report(where, message)` | - | [Errors and debugging](#errors-and-debugging) |
| `Nyx.Lite()` | boolean | [Phones and tablets](#phones-and-tablets) |
| `Nyx.Flags` | table | Flag name to value. [Flags](#flags) |
| `Nyx.Options` | table | Flag name to element. [Flags](#flags) |
| `Nyx.ConfigFolder` | string | `"NyxUI"`. [Configs](#configs) |
| `Nyx.Settings` | table | The current [Configure](#nyxconfigure) values. |
| `Nyx.Theme` | table | The colours in use. [Themes](#themes) |
| `Nyx.Themes` | table | Named themes. [Themes](#themes) |
| `Nyx.Presets` | table | Animation springs. [Animation](#animation) |
| `Nyx.Fonts` | table | Fonts in use: `Regular`, `Medium`, `Bold`, `Heavy`, `Mono`. |
| `Nyx.Icons` | list | Every icon name. |
| `Nyx.Features` | table | Every executor function Nyx knows, by group. |
| `Nyx.Windows` | list | Every open window. |
| `Nyx.Executor` | table | `{ Name, Version }` of the executor. |
| `Nyx.IsMobile` | boolean | `true` on phones and tablets, emulators included. |
| `Nyx.MountedIn` | string | Where the UI is: `"gethui"`, `"CoreGui"` or `"PlayerGui"`. |
| `Nyx.Errors` | list | Every error Nyx has reported this run, as `{ Where, Error, Time }`. |
| `Nyx.Version` | string | `"2.9.0"`. |

### Window

`AddTab`, `SelectTab`, `SetVisible`, `Toggle`, `SetToggleKey`, `SetTitle`, `SetIcon`, `SetSearch`, `SetWatermark`, `SetKeybindList`, `Dialog`, `OpenKey`, `CloseKey`, `ForgetKey`, `SetPlan`, `SetUpgradeLink`, `OpenPlans`, `OpenExecutorInfo`, `ClosePopup`, `Destroy`. See [Window methods](#window-methods) and [Window fields](#window-fields).

### Tab

`AddSection`, `AddConfigManager`, `AddSettings`, `Lock`, `Unlock`, `IsLocked`. See [Tabs](#tabs).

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
| `AddLabel` | `(text)` |
| `AddParagraph` | `(title, content)` |
| `AddProgress` | `(name)` |
| `AddDivider` | `()` |
| `AddSearchToggle`, `AddWatermarkToggle`, `AddKeybindListToggle` | `(name)` |
| `Lock`, `Unlock`, `IsLocked`, `SetVisible`, `SetShowIf` | |

Field: `Visible`.

### Elements

| Element | Methods | Fields |
|---|---|---|
| every element | `SetVisible(on)`, `SetShowIf(rule)`, `SetTooltip(text)`, `Destroy()` | `Type`, `Visible` |
| all but Button, Label, Paragraph, Progress bar, Divider | also `Set(value, silent)`, `Get()`, `Lock(reason)`, `Unlock()`, `IsLocked()` | also `Value` |
| Button | also `Lock`, `Unlock`, `IsLocked` | |
| Range slider | `Set(low, high, silent)` or `Set({ low, high }, silent)`; `Get()` returns `low, high` | `Value` is `{ low, high }` |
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
