// The Lua scripts that run on the site. All of it is ordinary Nyx code.
import { LOAD } from './common.js';

export const island = (w = 640, h = 440) => `${LOAD}

local Players = game:GetService("Players")
local Lighting = game:GetService("Lighting")
local Me = Players.LocalPlayer
local Character = Me.Character or Me.CharacterAdded:Wait()
local Humanoid = Character:WaitForChild("Humanoid")

local Window = Nyx:CreateWindow({
	Title = "Nyx Island",
	Subtitle = "live on this page",
	Icon = "moon",
	Credit = "Below",
	Size = Vector2.new(${w}, ${h}),
	Hint = false,
})

local Island = Window:AddTab({ Name = "Island", Icon = "palmtree" })

local You = Island:AddSection({ Name = "You", Icon = "person-standing" })
You:AddSlider({ Name = "Walk speed", Min = 0, Max = 120, Default = 16, Flag = "Speed", Callback = function(v) Humanoid.WalkSpeed = v end })
You:AddSlider({ Name = "Jump power", Min = 0, Max = 200, Default = 50, Flag = "JumpPower", Callback = function(v) Humanoid.JumpPower = v end })
You:AddSlider({ Name = "Gravity", Min = 20, Max = 300, Default = 196, Flag = "Gravity", Callback = function(v) workspace.Gravity = v end })
You:AddButton({ Name = "Jump", Icon = "chevrons-up", Callback = function() Humanoid.Jump = true end })
You:AddToggle({ Name = "Trail", Default = true, Callback = function(on) Character.HumanoidRootPart.Trail.Enabled = on end })

local Sky = Island:AddSection({ Name = "Sky", Icon = "cloud-moon", Side = "Right" })
local Clock = Sky:AddSlider({ Name = "Time of day", Min = 0, Max = 24, Default = 23.4, Increment = 0.1, Suffix = " h", Flag = "Clock", Callback = function(v) Lighting.ClockTime = v % 24 end })
local Passing = false
Sky:AddToggle({ Name = "Let time pass", Flag = "Passing", Callback = function(on)
	Passing = on
	while Passing do
		Clock:Set((Clock:Get() + 0.1) % 24)
		task.wait(0.04)
	end
end })
Sky:AddToggle({ Name = "Full bright", Flag = "Bright", Callback = function(on) Lighting.Brightness = on and 5 or 1.2 end })
Sky:AddButton({ Name = "Shooting star", Icon = "star", Callback = function() workspace.ShootingStar:Fire() end })
Sky:AddKeybind({ Name = "Star key", Default = "M", Callback = function() workspace.ShootingStar:Fire() end })

local Look = Window:AddTab({ Name = "Look", Icon = "palette" })
Look:AddSettings()
`;

// the script that writes itself while you scroll
const SPLIT = LOAD.replace('HttpGet("', 'HttpGet(\n\t"').replace('lua"))()', 'lua"\n))()');
export const steps = [
  {
    title: 'Load it and open a window',
    text: 'One line brings in the library. The window comes with its startup, dragging, search and a menu key.',
    code: `${SPLIT}

local Window = Nyx:CreateWindow({
	Title = "My Hub",
	Icon = "rocket",
	Credit = "Below",
})`,
  },
  {
    title: 'Add a tab, a section and a switch',
    text: 'Your code goes in the callback. Everything on the page around it is taken care of.',
    code: `local Main = Window:AddTab({ Name = "Main", Icon = "home" })
local Coins = Main:AddSection({ Name = "Coins", Icon = "coins" })

Coins:AddToggle({
	Name = "Collect coins",
	Description = "Picks up what's near you",
	Default = true,
	Callback = function(on) print("collecting", on) end,
})`,
  },
  {
    title: 'Sliders that talk',
    text: 'Numbers when you want numbers, words when words are clearer. Each step can explain itself.',
    code: `Coins:AddSlider({
	Name = "Timing",
	Default = "Perfect",
	Steps = {
		{ Name = "Early", Description = "A little before the line." },
		{ Name = "Perfect", Description = "On the line.", Color = "Theme" },
		{ Name = "Late", Description = "Holds on a little longer." },
	},
})
Coins:AddProgress({ Name = "Backpack", Value = 64 })`,
  },
  {
    title: 'Dropdowns, colors and keys',
    text: 'Long lists get a search box by themselves. Keybinds take mouse buttons too.',
    code: `local Look = Main:AddSection({
	Name = "Trail", Icon = "star", Side = "Right",
})

Look:AddDropdown({
	Name = "Shape",
	Options = { "Ribbon", "Sparks", "Bubbles" },
	Default = "Ribbon",
})
Look:AddColorPicker({
	Name = "Color",
	Default = Color3.fromRGB(255, 122, 82),
})
Look:AddKeybind({ Name = "Show it", Default = "T" })
Look:AddTextbox({ Name = "Name tag", Placeholder = "Type something" })`,
  },
  {
    title: 'Themes and saved settings, one line each',
    text: 'People can pick a theme, change the menu key and save their setup. You write nothing for it.',
    code: `local Settings = Window:AddTab({ Name = "Settings", Icon = "settings" })
Settings:AddSettings()
Settings:AddConfigManager()

Nyx:Notify({
	Title = "Ready",
	Content = "That was the whole script.",
	Type = "success",
})`,
  },
];

// the same script, waiting at every step until the page has scrolled there
export const building = () => steps.map((s, i) => `${s.code}\n${i < steps.length - 1 ? `repeat task.wait(0.05) until getgenv().step > ${i + 1}` : 'getgenv().open = function(n) Window:SelectTab(n == 5 and Settings or Main) end\nWindow:SelectTab(Settings)'}`).join('\n');

export const crowd = `${LOAD}

local Players = game:GetService("Players")

local Looks = {
	Selene = { Icon = "moon", Look = "Ice" },
	Hypnos = { Icon = "cloud-moon", Look = "Galaxy", Animate = "Float" },
	Eris = { Icon = "flame", Look = "Fire", Shape = "Shield" },
	Nemesis = { Icon = "scale", Look = "Gold", Shape = "Hexagon", Animate = "Shimmer" },
	Erebus = { Icon = "ghost", Look = "Neon", Shape = "Octagon" },
}

local Icons = Nyx:AddUserIcons({ Icons = Looks, Icon = "Selene", ShowSelf = false, Gap = 4 })
for _, player in ipairs(Players:GetPlayers()) do
	if Looks[player.Name] then Icons.Users[player] = player.Name end
end
Icons:Set({ Size = 24 })

local Cards = Nyx:AddPlayerBillboards({
	Side = "Top",
	Gap = 52,
	Rows = {
		{ "{name}", "{distance}m" },
		{ Bar = "Health", Height = 5 },
		{ "Coins", { Text = "{stat:Coins}", Color = "Success" } },
	},
})

local Target = Nyx:AddTargetCard({
	Pick = "Mouse",
	Radius = 420,
	KeepLast = true,
	Position = "TopRight",
	Stats = { { Stat = "Coins", Icon = "coins", Color = "Success" } },
	Buttons = { { Text = "Copy name", Icon = "copy", Callback = function(player) setclipboard(player.Name) end } },
})

local Board = Nyx:AddList({ Title = "Richest", Icon = "trophy", Sort = "stat:Coins", Max = 5, Position = "BottomLeft", IncludeSelf = false })

local Waving = false
local Bar = Nyx:AddActionBar({
	Buttons = {
		{ Text = "Wave", Icon = "hand", Toggle = true, Callback = function(on) workspace.Wave:Fire(on) end },
		{ Text = "Jump", Icon = "chevrons-up", Key = "J", Callback = function() Players.LocalPlayer.Character.Humanoid.Jump = true end },
		{ Text = "Star", Icon = "star", Cooldown = 4, Callback = function() workspace.ShootingStar:Fire() end },
	},
})

local All = { cards = Cards, icons = Icons, target = Target, board = Board, bar = Bar }
getgenv().show = function(name, on) All[name]:SetVisible(on) end
getgenv().style = function(name)
	if name == "List" then Cards:Set({ Style = "List", Side = "Right", Gap = 8 }) else Cards:Set({ Style = "Card", Side = "Top", Gap = 52 }) end
end
`;

export const keys = `${LOAD}

local Window = Nyx:CreateWindow({
	Title = "My Hub",
	Subtitle = "keys, trials and bans",
	Icon = "rocket",
	Credit = "Below",
	Size = Vector2.new(560, 390),
	Hint = false,
	KeySystem = {
		Note = "Get a key in our Discord.",
		Link = "https://discord.gg/yourserver",
		Check = function(key)
			task.wait(0.5)
			if key == "NYX-7K2M-VALID" then
				return true, nil, { Premium = true, Started = os.time() - 86400 * 3, Expires = os.time() + 86400 * 27 }
			end
			if key == "NYX-9XQT-BANNED" then
				return false, { Banned = true, Reason = "Sharing your key with other people.", Time = "3d" }
			end
			return false, "That key doesn't work."
		end,
		Trial = { Time = "1m", Timer = true, Warn = false },
		ShowTime = true,
		Appeal = { Discord = "https://discord.gg/yourserver" },
		Limit = { Tries = 3, Within = 30, Wait = 15 },
	},
})

local Main = Window:AddTab({ Name = "Main", Icon = "home" })
local Section = Main:AddSection({ Name = "You're in", Icon = "party-popper" })
Section:AddToggle({ Name = "Collect coins", Default = true })
Section:AddSlider({ Name = "Walk speed", Min = 16, Max = 100, Default = 32 })
local Time = Main:AddSection({ Name = "Your key", Icon = "key", Side = "Right" })
Time:AddKeyTime({ Name = "Time left" })
Time:AddButton({ Name = "Log out", Icon = "log-out", Callback = function() Window:ForgetKey() end })
`;

export const phone = `${LOAD}

local Window = Nyx:CreateWindow({
	Title = "My Hub",
	Icon = "rocket",
	Credit = "Below",
	KeybindList = { Visible = true, Position = UDim2.new(0, 40, 0.36, 0) },
	Hint = false,
})

local Main = Window:AddTab({ Name = "Main", Icon = "home" })
local Move = Main:AddSection({ Name = "Movement", Icon = "gauge" })
Move:AddToggle({ Name = "Speed boost", Flag = "Boost", Default = true })
Move:AddSlider({ Name = "Walk speed", Min = 16, Max = 100, Default = 48 })
Move:AddKeybind({ Name = "Dash", Default = "Q" })
Move:AddKeybind({ Name = "Glide", Default = "G", Mode = "Toggle" })
local Look = Main:AddSection({ Name = "Look", Icon = "palette", Side = "Right" })
Look:AddToggle({ Name = "Trail", Flag = "Trail" })
Look:AddDropdown({ Name = "Shape", Options = { "Ribbon", "Sparks", "Bubbles" }, Default = "Ribbon" })

Nyx:AddActionBar({
	Buttons = {
		{ Text = "Boost", Icon = "gauge", Toggle = "Boost" },
		{ Text = "Trail", Icon = "star", Toggle = "Trail" },
		{ Text = "Up", Icon = "chevron-up", Hold = true, Callback = function() end },
		{ Text = "Dash", Icon = "wind", Cooldown = 3, Callback = function() end },
	},
})
`;

// ---------------------------------------------------------------- for the playground

export const first = `${LOAD}

local Window = Nyx:CreateWindow({
	Title = "My Hub",
	Icon = "rocket",
	Credit = "Below",
	Size = Vector2.new(640, 430),
})

local Main = Window:AddTab({ Name = "Main", Icon = "home" })
local Humanoid = game.Players.LocalPlayer.Character.Humanoid

local Player = Main:AddSection({ Name = "Player", Icon = "user" })
Player:AddSlider({
	Name = "Walk speed",
	Min = 16,
	Max = 120,
	Default = 16,
	Callback = function(speed)
		Humanoid.WalkSpeed = speed
	end,
})
Player:AddButton({
	Name = "Jump",
	Callback = function()
		Humanoid.Jump = true
	end,
})

local Sky = Main:AddSection({ Name = "Sky", Icon = "sun", Side = "Right" })
Sky:AddToggle({
	Name = "Daytime",
	Callback = function(on)
		game.Lighting.ClockTime = on and 11 or 23
	end,
})
`;

export const every = `${LOAD}

local Window = Nyx:CreateWindow({
	Title = "Every element",
	Icon = "layout-grid",
	Credit = "Below",
	Watermark = true,
	KeybindList = true,
})

local Main = Window:AddTab({ Name = "Basics", Icon = "home" })

local Left = Main:AddSection({ Name = "Values", Icon = "sliders" })
Left:AddToggle({ Name = "Toggle", Default = true, Tooltip = "Hover me for an explanation." })
Left:AddSlider({ Name = "Slider", Min = 0, Max = 100, Default = 40, Suffix = "%" })
Left:AddSlider({
	Name = "Slider with words",
	Default = "Perfect",
	Steps = {
		{ Name = "Early", Description = "A little before the line." },
		{ Name = "Perfect", Description = "Right on the line.", Color = "Theme" },
		{ Name = "Late", Description = "Holds on a little longer." },
	},
})
Left:AddRangeSlider({ Name = "Range", Min = 0, Max = 500, Default = { 50, 300 }, Suffix = "m" })
local Bar = Left:AddProgress({ Name = "Progress", Value = 20 })
Left:AddButton({ Name = "Fill it", Icon = "plus", Callback = function() Bar:Increment(20) end })

local Right = Main:AddSection({ Name = "Choices", Icon = "list", Side = "Right" })
Right:AddDropdown({ Name = "Dropdown", Options = { "Walk", "Run", "Swim" }, Default = "Run" })
Right:AddDropdown({ Name = "Several", Options = { "Hat", "Shirt", "Shoes" }, Multi = true, Default = { "Hat", "Shoes" } })
Right:AddPlayerDropdown({ Name = "Player" })
Right:AddColorPicker({ Name = "Color", Default = Color3.fromRGB(255, 122, 82) })
Right:AddKeybind({ Name = "Keybind", Default = "F", Mode = "Toggle" })
Right:AddTextbox({ Name = "Text box", Placeholder = "Type here..." })

local More = Window:AddTab({ Name = "More", Icon = "layers" })

local Text = More:AddSection({ Name = "Text", Icon = "type" })
Text:AddParagraph({ Title = "Paragraph", Content = "A heading with as much text under it as you like. It wraps by itself." })
Text:AddLabel("A label, for one line.")
Text:AddDivider()
Text:AddIconPicker({ Name = "Icon", Default = "star" })

local Show = More:AddSection({ Name = "Pop-ups", Icon = "bell", Side = "Right" })
Show:AddButton({ Name = "Send a message", Callback = function()
	Nyx:Notify({ Title = "Saved", Content = "Your settings are safe.", Type = "success" })
end })
Show:AddButton({ Name = "Ask something", Callback = function()
	Window:Dialog({
		Title = "Reset everything?",
		Content = "Every setting goes back to how it was at the start.",
		Type = "warning",
		Buttons = {
			{ Name = "Cancel" },
			{ Name = "Reset", Primary = true, Callback = function() Bar:Set(0) end },
		},
	})
end })
Show:AddToggle({ Name = "Show the secret", Flag = "Secret" })
Show:AddLabel({ Text = "You found it.", ShowIf = "Secret", TextColor = "Theme" })
Show:AddToggle({ Name = "Locked", Locked = "Finish the tutorial first" })

local Settings = Window:AddTab({ Name = "Settings", Icon = "settings" })
Settings:AddSettings()
Settings:AddConfigManager()
`;

export const colors = `${LOAD}

local Window = Nyx:CreateWindow({
	Title = "Words and colors",
	Subtitle = "any text, any color",
	Icon = "palette",
	Credit = "Below",
	Size = Vector2.new(660, 440),
	TextColors = { Title = "Theme" },
})

local Main = Window:AddTab({ Name = "Main", Icon = "home", TextColor = "Aurora" })

local Left = Main:AddSection({ Name = "Gradients", Icon = "star", TextColor = "Ocean" })
Left:AddToggle({ Name = "The theme's gradient", TextColor = "Theme", Default = true })
Left:AddToggle({ Name = "Another theme's", TextColor = "Nebula" })
Left:AddToggle({ Name = "A single color", TextColor = Color3.fromRGB(120, 220, 160) })
Left:AddToggle({ Name = "Moving", TextColor = { Color = "Rainbow", Moving = true }, Default = true })

local Right = Main:AddSection({ Name = "Values", Icon = "gauge", Side = "Right" })
Right:AddSlider({ Name = "Luck", Min = 0, Max = 100, Default = 77, Suffix = "%", ValueColor = "Theme" })
Right:AddDropdown({
	Name = "Rarity",
	Options = { "Common", "Rare", "Legendary" },
	Default = "Legendary",
	OptionColors = { Rare = "Ocean", Legendary = "Solar" },
})
Right:AddParagraph({ Title = "Titles too", Content = "This text can have its own color as well.", TitleColor = "Sakura" })
`;

export const players = `${LOAD}

Nyx:AddPlayerBillboards({
	Side = "Top",
	Gap = 40,
	Rows = {
		{ "{name}", "{distance}m" },
		{ Bar = "Health", Height = 5 },
		{ "Coins", { Text = "{stat:Coins}", Color = "Success" } },
	},
})

Nyx:AddTargetCard({
	Pick = "Mouse",
	Radius = 400,
	KeepLast = true,
	Position = "TopRight",
	Stats = { { Stat = "Coins", Icon = "coins", Color = "Success" } },
	Buttons = {
		{ Text = "Copy name", Icon = "copy", Callback = function(player) setclipboard(player.Name) end },
	},
})

Nyx:AddList({
	Title = "Richest",
	Icon = "trophy",
	Sort = "stat:Coins",
	Max = 5,
	Position = "TopLeft",
})

Nyx:AddActionBar({
	Buttons = {
		{ Text = "Jump", Icon = "chevrons-up", Key = "J", Callback = function()
			game.Players.LocalPlayer.Character.Humanoid.Jump = true
		end },
		{ Text = "Star", Icon = "star", Cooldown = 4, Callback = function()
			workspace.ShootingStar:Fire()
		end },
	},
})
`;
