local Nyx = loadstring(game:HttpGet("https://raw.githubusercontent.com/tazasa/nyx-ui/main/Nyx_Library.lua"))()

local KeyEnds = os.time() + 29 * 86400 + 18000

local Window = Nyx:CreateWindow({
	Title = "NYX",
	Credit = "Both",
	Size = Vector2.new(760, 500),
	Tagline = "crafted in motion",
	ToggleKey = Enum.KeyCode.RightShift,
	ToggleButton = "Auto",
	Performance = "Both",
	Language = "Auto",
	Theme = "Ember",

	KeySystem = {
		Keys = { "NYX-DEMO-KEY" },
		Service = {
			Name = "Demo",
			Check = function(key)
				if key == "NYX-BANNED-KEY" then
					return false, { Banned = true, Reason = "Sharing your key with other people.", Time = "3d" }
				end
				return false
			end,
		},
		Appeal = { Discord = "https://discord.gg/yourserver" },
		Required = false,
		Note = "This is a demo. The key is NYX-DEMO-KEY",
		Trial = { Time = "2m", Keep = "Device", Warn = { "1m" } },
		Button = { Plans = { Premium = "Medal", Pro = "Neon", Ultra = "Galaxy" } },
		ShowTime = true,
		Expires = function() return KeyEnds, KeyEnds - 30 * 86400 end,
		Link = "https://example.com/get-key",
		Save = true,
	},

	Plan = {
		Current = "Free",
		Plans = {
			{ Name = "Free", Perks = { "Main and Visuals" } },
			{ Name = "Premium", Price = "$4.99", Robux = 499, Perks = { "Premium tab", "Teleports" } },
			{ Name = "Pro", Price = "$9.99", Robux = 999, Perks = { "All of Premium", "Early updates" } },
			{ Name = "Ultra", Price = "$19.99", Robux = 1999, Perks = { "Everything", "Priority support" } },
		},
		KeyPlan = "Premium",
		UpgradeLink = "https://example.com/upgrade",
	},

	SliderTyping = true,
	Requires = {
		"readfile", "writefile", "setclipboard",
		Vital = { { "getgenv", Why = "Nyx uses it to keep only one menu open." } },
		Optional = { "request", "Drawing", "getconnections", "queue_on_teleport" },
	},

	Watermark = { Show = { "FPS", "Ping", "Time" } },
	KeybindList = true,
	TextColors = { Title = "Theme", Pages = "Theme", Sections = "Theme" },

	Changelog = {
		Version = "2.61.0",
		FirstRun = true,
		Note = "New in this update:",
		Changes = {
			"Your own server gets a safe https address in two steps",
			"Script links: a browser shows a website, not your code",
			"Your server's password is encrypted, also without https",
			"The numbers in the Nyx app and your bot follow your time zone",
			"Announcements pop up over the game in your theme's colors",
			"Try it: Announce something, on the first page",
			"Changes to a key reach people while they play, no restart",
			"Errors never open a window on a player's screen anymore",
		},
	},
})

print("Running on:", Nyx.Executor.Name, Nyx.Executor.Version or "", "| mobile:", Nyx.IsMobile)

--// Main
local Main = Window:AddTab({ Name = "Main", Icon = "home", Description = "Core controls and toggles" })

local Aim = Main:AddSection({ Name = "Aim Assist", Icon = "crosshair", Side = "Left" })
Aim:AddToggle({
	Name = "Enabled", Default = true, Flag = "AimEnabled",
	Callback = function(on) print("Aim:", on) end,
})
Aim:AddSlider({
	Name = "Smoothness", Min = 0, Max = 1, Default = 0.35, Increment = 0.05, Flag = "AimSmooth",
	Tooltip = "Lower snaps faster. Higher looks more human.",
	ShowIf = "AimEnabled",
	Callback = function(v) print("Smoothness", v) end,
})
Aim:AddSlider({
	Name = "Field of View", Min = 30, Max = 120, Default = 70, Suffix = "\194\176", Flag = "Fov",
	Tooltip = "How far from the crosshair a target can be.",
	ShowIf = "AimEnabled",
})
Aim:AddSlider({
	Name = "Green timing", Default = "Perfect", Flag = "Timing",
	Steps = {
		{ Name = "Early", Description = "Lets go a little before the line." },
		{ Name = "Perfect", Description = "Releases dead on the line.", Color = "Theme" },
		{ Name = "Late", Description = "Holds on a little longer." },
	},
	Callback = function(number, name) print("Timing:", number, name) end,
})
Aim:AddDropdown({
	Name = "Target part", Options = { "Head", "Torso", "Legs", "Closest" }, Default = "Head", Flag = "TargetPart",
	ShowIf = "AimEnabled",
	Callback = function(v) print("Target:", v) end,
})
Aim:AddKeybind({
	Name = "Hold to aim", Default = "RightClick", Mode = "Hold", Flag = "AimKey",
	Callback = function(held) print("Aim held:", held) end,
})
Aim:AddKeybind({
	Name = "Triggerbot", Default = Enum.KeyCode.T, Mode = "Toggle", Flag = "TriggerKey",
	Callback = function(on) print("Triggerbot:", on) end,
})
Aim:AddKeybind({
	Name = "Reload", Default = "Ctrl+F", Flag = "ReloadKey",
	Description = "Hold Ctrl and press F.",
	Callback = function() Nyx:Notify({ Title = "Reloaded", Content = "You pressed Ctrl + F.", Icon = "keyboard", Duration = 3 }) end,
})
Aim:AddToggle({
	Name = "Silent aim", Premium = true, Flag = "SilentAim",
	Tooltip = "Hits the target without moving your camera.",
	Callback = function(on) print("Silent aim:", on) end,
})

local Misc = Main:AddSection({ Name = "Actions", Icon = "mouse-pointer-click", Side = "Right" })
Misc:AddButton({
	Name = "Say hello",
	Callback = function()
		Nyx:Notify({ Title = "Hello there", Content = "Springs all the way down.", Type = "success", Icon = "party-popper", Duration = 4 })
	end,
})
Misc:AddButton({
	Name = "Warn me",
	Callback = function()
		Nyx:Notify({ Title = "Careful", Content = "This is a warning toast. Click one to dismiss it early.", Type = "warning" })
	end,
})
Misc:AddButton({
	Name = "Break something",
	Callback = function()
		Nyx:Notify({ Title = "Error", Content = "Nothing actually broke.", Type = "error" })
	end,
})
Misc:AddButton({
	Name = "Send 8 at once", Tooltip = "Only 5 fit at a time. The others wait until there's room.",
	Callback = function()
		for i = 1, 8 do
			Nyx:Notify({ Title = "Notification " .. i, Content = "Number " .. i .. " of 8.", Duration = 3 })
		end
	end,
})
Misc:AddButton({
	Name = "Announce something", Tooltip = "Pops up over the game, also when the menu is closed.",
	Callback = function()
		Nyx:Announce({ Title = "Update in 10 minutes", Text = "Save your config. The script restarts by itself.", Duration = 15 })
	end,
})
Misc:AddButton({ Name = "Rage mode", Locked = "Coming soon" })

local Lighting = game:GetService("Lighting")
local BRIGHT = { Brightness = 2, ClockTime = 14, FogEnd = 100000, GlobalShadows = false, OutdoorAmbient = Color3.fromRGB(150, 150, 150) }
local before
Misc:AddToggle({
	Name = "Full bright", Flag = "FullBright",
	Tooltip = "Turn it on, star a config, then run the script again. It goes off and back on by itself.",
	Callback = function(on)
		if on and not before then
			before = {}
			for name, value in pairs(BRIGHT) do
				before[name] = Lighting[name]
				Lighting[name] = value
			end
		elseif not on and before then
			for name, value in pairs(before) do Lighting[name] = value end
			before = nil
		end
	end,
})
Misc:AddDivider()
Misc:AddDropdown({
	Name = "Features", Multi = true, Options = { "ESP", "Tracers", "Chams", "Radar", "Names" },
	Default = { "ESP", "Names" }, Flag = "Features",
})
Misc:AddRangeSlider({
	Name = "ESP distance", Min = 0, Max = 1000, Default = { 50, 400 }, Increment = 10, Suffix = "m", Flag = "EspRange",
	Tooltip = "Only draw players between these two distances.",
	ShowIf = { "Features", "ESP" },
	Callback = function(near, far) print("ESP from", near, "to", far) end,
})

local Job = Misc:AddProgress({
	Name = "Fake job", Max = 20, Format = "Count",
	OnComplete = function()
		Nyx:Notify({ Title = "Job done", Content = "All 20 steps finished.", Type = "success" })
	end,
})
local running = false
Misc:AddButton({
	Name = "Run the job",
	Callback = function()
		if running then return end
		running = true
		Job:Set(0)
		Job:SetText("Fake job")
		for i = 1, 20 do
			task.wait(0.12)
			Job:Set(i)
		end
		Job:SetText("Fake job (done)")
		running = false
	end,
})

local Typing = Main:AddSection({ Name = "Text boxes", Icon = "text-cursor-input", Side = "Left" })
Typing:AddTextbox({
	Name = "Message", Lines = 2, MaxLength = 120, Placeholder = "Enter starts a new line", Flag = "Message",
	Callback = function(text) print("Message:", text) end,
})
Typing:AddTextbox({
	Name = "Username", Placeholder = "Try a space", Pattern = "^[%w_]*$", Error = "Only letters, numbers and _", Flag = "Username",
	Description = "It checks what you type.",
	Callback = function(text) print("Username:", text) end,
})
local Speed = Typing:AddSlider({ Name = "Speed", Icon = "gauge", Min = 0, Max = 100, Default = 40, Flag = "Speed" })
local Limit
Limit = Typing:AddButton({
	Name = "Go up to 500", Icon = "sliders-horizontal",
	Description = "Changes the slider while the script runs.",
	Callback = function()
		local _, max = Speed:GetRange()
		Speed:SetMax(max == 100 and 500 or 100)
		Limit:SetText(max == 100 and "Back to 100" or "Go up to 500")
	end,
})

local People = Main:AddSection({ Name = "Players", Icon = "users", Side = "Right" })
local Target = People:AddPlayerDropdown({
	Name = "Target", Flag = "Target",
	Tooltip = "Everyone in the server. It updates as people join and leave.",
	Callback = function(player) print("Target:", player and player.Name or "nobody") end,
})
People:AddButton({
	Name = "Teleport to target",
	Callback = function()
		local player = Target:GetPlayer()
		if not player then
			Nyx:Notify({ Title = "No target", Content = "Pick a player first.", Type = "warning" })
			return
		end
		Window:Dialog({
			Title = "Teleport to " .. player.DisplayName .. "?",
			Content = "You'll be moved next to them straight away.",
			Icon = "map-pin",
			Buttons = {
				{ Name = "Cancel" },
				{ Name = "Teleport", Callback = function()
					Nyx:Notify({ Title = "Teleported", Content = "You're next to `" .. player.Name .. "`.", Type = "success", Icon = "map-pin" })
				end },
			},
		})
	end,
})

--// Visuals
local Visuals = Window:AddTab({ Name = "Visuals", Icon = "eye", Description = "Colors, text and theming" })

local Words = Visuals:AddSection({ Name = "Text colors", Icon = "sparkles", Side = "Left" })
local function paintMenu()
	local color = Nyx.Flags.MenuText
	if color == "Normal" then color = false end
	local names = Nyx.Flags.NameText and color or false
	Nyx:Configure({ TextColors = { Title = color, Pages = color, Sections = color, Names = names } })
end
Words:AddDropdown({
	Name = "Menu text", Options = { "Normal", "Theme", "Rainbow", "Nebula", "Aurora", "Sunset", "Synthwave", "Royal", "Ocean" }, Default = "Theme",
	Flag = "MenuText", KeepOpen = true, Searchable = false,
	OptionColors = function(name) return name ~= "Normal" and name or nil end,
	Callback = paintMenu,
})
Words:AddToggle({ Name = "Names too", Flag = "NameText", Callback = paintMenu })
Words:AddToggle({ Name = "Theme text on a toggle", Default = true, TextColor = "Theme" })
Words:AddButton({ Name = "A moving rainbow", TextColor = { Color = "Rainbow", Moving = true }, Callback = function()
	Nyx:Notify({ Title = "Perfect!", Content = "Notifications can do it too.", Type = "success", TitleColor = "Theme" })
end })
Words:AddDropdown({
	Name = "Rarity", Options = { "Common", "Rare", "Epic", "Legendary" }, Default = "Legendary",
	OptionColors = { Rare = "Ocean", Epic = "Nebula", Legendary = "Solar" },
})

local Colors = Visuals:AddSection({ Name = "Colors", Icon = "palette", Side = "Left" })
Colors:AddColorPicker({ Name = "Enemy color", Default = Color3.fromRGB(255, 80, 110), Flag = "EnemyColor" })
Colors:AddColorPicker({ Name = "Ally color", Default = Color3.fromRGB(80, 230, 160), Flag = "AllyColor" })
Colors:AddTextbox({ Name = "Label text", Default = "Nyx", Placeholder = "say something", Flag = "LabelText" })
Colors:AddTextbox({ Name = "Size", Numeric = true, Default = "14", Flag = "LabelSize" })

local Look = Visuals:AddSection({ Name = "Themes", Icon = "paintbrush", Side = "Right" })
local ThemeNames = {
	"Nebula", "Aurora", "Sunset", "Synthwave", "Midnight", "Royal", "Velvet", "Jade", "Abyss", "Candy", "Frost", "Graphite", "Mocha", "Voltage",
	"Verdant", "Sakura", "Solar", "Ocean", "Mono", "Ember",
}
local ThemeNow
local function showTheme(step)
	local at = table.find(ThemeNames, Nyx.Settings.Theme) or #ThemeNames
	at = (at - 1 + step) % #ThemeNames + 1
	local name = ThemeNames[at]
	if Nyx.Options.NyxTheme then Nyx.Options.NyxTheme:Set(name) else Nyx:SetTheme(name) end
	ThemeNow:Set(name .. ", " .. at .. " of " .. #ThemeNames)
end
Look:AddButton({ Name = "Next theme", Callback = function() showTheme(1) end })
Look:AddButton({ Name = "Previous theme", Callback = function() showTheme(-1) end })
ThemeNow = Look:AddLabel("Press Next theme to go through all 20.")
Look:AddLabel("Press RightShift to show or hide the window. On phones and tablets, the floating NYX button does the same.")

--// On screen
local Screen = Window:AddTab({ Name = "On screen", Icon = "layers", Description = "Cards, panels, lists and quick buttons" })

local Cards = Screen:AddSection({ Name = "Player cards", Icon = "users", Side = "Left" })
Cards:AddToggle({
	Name = "Show player cards", Default = false, Flag = "Cards",
	Tooltip = "A card next to everyone in the server, you included.",
})
local PlayerCards = Nyx:AddPlayerBillboards({
	Style = "List",
	IncludeSelf = true,
	ShowIf = "Cards",
	Side = function() return Nyx.Flags.CardSide end,
	MaxDistance = function() return Nyx.Flags.CardRange end,
	Rows = {
		{ "{name}", "{distance}m" },
		{ { { Icon = "heart", Text = "{health}" } }, "{tool}" },
		{ Bar = "Health" },
	},
})
Cards:AddDropdown({
	Name = "Style", Options = { "List", "Card" }, Default = "List", Flag = "CardStyle", ShowIf = "Cards",
	Tooltip = "A list is only text. A card has a background.",
	Callback = function(style) PlayerCards:Set({ Style = style }) end,
})
Cards:AddDropdown({ Name = "Side", Options = { "Right", "Left", "Top", "Bottom" }, Default = "Right", Flag = "CardSide", ShowIf = "Cards" })
Cards:AddDropdown({
	Name = "When far away", Options = { "One line", "Keep health bar", "Keep everything" }, Default = "One line", Flag = "CardFar", ShowIf = "Cards",
	Tooltip = "What stays on screen when someone is far from you.",
	Callback = function(pick)
		local rows = { ["One line"] = 1, ["Keep health bar"] = { { "{name}", "{distance}m" }, { Bar = "Health", Height = 3 } }, ["Keep everything"] = false }
		PlayerCards:Set({ Far = { Rows = rows[pick] } })
	end,
})
Cards:AddDropdown({
	Name = "When they overlap", Options = { "Move", "Swap", "Hide", "Nothing" }, Default = "Swap", Flag = "CardOverlap", ShowIf = "Cards",
	Tooltip = "Move slides them up or down. Swap tries the other side first. Hide shows only the closest.",
	Callback = function(pick) PlayerCards:Set({ Overlap = pick ~= "Nothing" and pick }) end,
})
Cards:AddSlider({
	Name = "Smallest text", Min = 8, Max = 20, Default = 11, Increment = 1, Suffix = "px", Flag = "CardText", ShowIf = "Cards",
	Tooltip = "Text never gets smaller than this, however far away someone is.",
	Callback = function(size) PlayerCards:Set({ MinTextSize = size }) end,
})
Cards:AddSlider({ Name = "Card distance", Min = 50, Max = 5000, Default = 2000, Increment = 50, Suffix = "m", Flag = "CardRange", ShowIf = "Cards" })

local Wear = Screen:AddSection({ Name = "Icon over your head", Icon = "crown", Side = "Left" })
local UserIcons = Nyx:AddUserIcons({
	Custom = true,
	Icons = {
		"crown", "star", "heart", "flame", "ghost", "skull", "swords", "rocket", "moon",
		{ Name = "Gold", Icon = "gem", Color = Color3.fromRGB(255, 200, 60) },
		{ Name = "Ice", Icon = "snowflake", Color = Color3.fromRGB(120, 210, 255) },
	},
})
Wear:AddIconPicker({ Name = "Your icon", For = UserIcons, Default = "crown", Flag = "UserIcon", Tooltip = "Pick one, or paste the ID of any Roblox image." })
Wear:AddDropdown({ Name = "Look", Options = Nyx.IconLooks, Default = "Medal", KeepOpen = true, Flag = "IconLook", Callback = function(look) UserIcons:Set({ Look = look }) end })
Wear:AddDropdown({ Name = "Shape", Options = Nyx.IconShapes, Default = "Circle", KeepOpen = true, Flag = "IconShape", Callback = function(shape) UserIcons:Set({ Shape = shape }) end })
Wear:AddSlider({ Name = "Icon size", Min = 14, Max = 60, Default = 24, Increment = 2, Suffix = "px", Flag = "IconSize", Callback = function(size) UserIcons:Set({ Size = size }) end })
Wear:AddDropdown({
	Name = "Outline", Options = { "From the look", "Sunset", "Ocean", "Mint", "None" }, Default = "From the look", Flag = "IconOutline",
	Tooltip = "Any colors you like, as many as you like. These are examples.",
	Callback = function(pick)
		local rims = {
			Sunset = { Color3.fromRGB(255, 214, 102), Color3.fromRGB(255, 94, 98), Color3.fromRGB(142, 68, 255) },
			Ocean = { Color3.fromRGB(150, 255, 240), Color3.fromRGB(40, 130, 255) },
			Mint = { Color3.fromRGB(220, 255, 200), Color3.fromRGB(40, 200, 140) },
		}
		if pick == "None" then UserIcons:Set({ Outline = false }) elseif rims[pick] then UserIcons:Set({ Outline = rims[pick] }) else UserIcons:Clear("Outline") end
	end,
})
Wear:AddDropdown({
	Name = "Animation", Options = { "From the look", "None", "Spin", "Pulse", "Float", "Shimmer" }, Default = "From the look", Flag = "IconMotion",
	Callback = function(pick) if pick == "From the look" then UserIcons:Clear("Animate") else UserIcons:Set({ Animate = pick }) end end,
})
Wear:AddLabel("In this demo only you can see it. A script with its own icon server shows it to everyone who uses that script.")

local Info = Screen:AddSection({ Name = "Panels and lists", Icon = "layout-list", Side = "Right" })
Info:AddToggle({ Name = "Session panel", Default = false, Flag = "SessionPanel", Tooltip = "Drag it anywhere, or click its title to fold it." })
Info:AddToggle({ Name = "Players near you", Default = false, Flag = "NearbyList", Tooltip = "Sorts itself. Click someone to put them on the target card." })
Info:AddToggle({ Name = "Spawn timers", Default = false, Flag = "SpawnList", Tooltip = "Soonest first. Click a line to restart its timer." })

Nyx:AddPanel({
	Title = "Session",
	Icon = "timer",
	ShowIf = "SessionPanel",
	Flag = "SessionSpot",
	Rows = {
		{ "Playing for", "{session}" },
		{ "Players", "{players}" },
		{ "FPS", "{fps}" },
		{ "Ping", "{ping} ms" },
	},
})

local Card = Nyx:AddTargetCard({
	Pick = "Nearest",
	KeepLast = true,
	Empty = "Nobody to show",
	ShowIf = "TargetCard",
	Flag = "TargetSpot",
	Buttons = {
		{ Text = "Copy name", Icon = "copy", Primary = true, Callback = function(player)
			if setclipboard then setclipboard(player.Name) end
			Nyx:Notify({ Title = "Copied", Content = "`" .. player.Name .. "` is on your clipboard.", Type = "success" })
		end },
		{ Text = "Let go", Icon = "x", ShowIf = function() return Nyx.Flags.TargetPlayer ~= nil end, Callback = function() Nyx.Options.TargetPlayer:Set(nil) end },
	},
})

local Follow = Screen:AddSection({ Name = "Target card", Icon = "crosshair", Side = "Left" })
Follow:AddToggle({ Name = "Show target card", Default = false, Flag = "TargetCard", Tooltip = "Health, team, tool and distance of one player." })
Follow:AddDropdown({
	Name = "Follows", Options = { "Nearest", "Mouse", "Crosshair" }, Default = "Nearest", Flag = "TargetPick", ShowIf = "TargetCard",
	Callback = function(pick) Card:Set({ Pick = pick }) end,
})
Follow:AddPlayerDropdown({
	Name = "Or one player", IncludeSelf = true, Flag = "TargetPlayer", ShowIf = "TargetCard",
	Callback = function(player) Card:SetTarget(player) end,
})

Nyx:AddList({
	Title = "Near you",
	Icon = "users",
	TitleRight = "{count}",
	Max = 5,
	Gap = 4,
	Position = "Left",
	ShowIf = "NearbyList",
	Flag = "NearbySpot",
	ItemRows = {
		{ { { Image = "Avatar", IconSize = 18, ImageCorner = 9 }, "{name}" }, "{distance}m" },
		{ Bar = "Health" },
	},
	OnClick = function(player)
		Nyx.Options.TargetCard:Set(true)
		Nyx.Options.TargetPlayer:Set(player.Name)
	end,
})

local Spawns = Nyx:AddList({
	Title = "Spawns",
	Icon = "skull",
	Sort = "countdown:Ends",
	Done = "Spawned",
	ShowIf = "SpawnList",
	Flag = "SpawnSpot",
	Items = {
		{ Name = "Dragon", Ends = os.time() + 95 },
		{ Name = "Golem", Ends = os.time() + 610 },
		{ Name = "Slime king", Ends = os.time() + 30 },
	},
	Row = { "{name}", { Text = "{countdown:Ends}", Color = function(boss) return boss.Ends <= os.time() and "Success" or "Accent" end } },
	OnClick = function(boss) boss.Ends = os.time() + 120 end,
})
Info:AddButton({ Name = "Add a random spawn", ShowIf = "SpawnList", Callback = function()
	Spawns:Add({ Name = "Chest " .. math.random(1, 99), Ends = os.time() + math.random(20, 300) })
end })

local Quick = Screen:AddSection({ Name = "Action bar", Icon = "gamepad-2", Side = "Right" })
Quick:AddToggle({ Name = "Show action bar", Default = false, Flag = "Bar", Tooltip = "Quick buttons that stay on screen. Made for phones, and you can drag them anywhere." })
local Bar = Nyx:AddActionBar({
	ShowIf = "Bar",
	Flag = "BarSpot",
	Buttons = {
		{ Text = "Aim", Icon = "crosshair", Toggle = "AimEnabled" },
		{ Text = "Silent", Icon = "target", Toggle = "SilentAim" },
		{ Text = "Cards", Icon = "users", Toggle = "Cards" },
		{ Line = true },
		{ Text = "Dash", Icon = "wind", Key = "Q", Cooldown = 5, Callback = function() print("Dash") end },
		{ Text = "Up", Icon = "chevron-up", Hold = true, Callback = function(held) print("Going up:", held) end },
	},
})
Quick:AddDropdown({
	Name = "Button shape", Options = { "Round", "Square", "Circle" }, Default = "Round", Flag = "BarShape", ShowIf = "Bar",
	Callback = function(shape) Bar:Set({ Shape = shape }) end,
})
Quick:AddDropdown({
	Name = "Labels", Options = { "Below", "Beside", "None" }, Default = "Below", Flag = "BarLabels", ShowIf = "Bar",
	Callback = function(where) Bar:Set({ Labels = where }) end,
})
Quick:AddToggle({
	Name = "Vertical", Default = false, Flag = "BarVertical", ShowIf = "Bar",
	Callback = function(on) Bar:Set({ Vertical = on }) end,
})

--// Premium
local Premium = Window:AddTab({ Name = "Premium", Icon = "crown", Description = "Unlocked with a key", Premium = true })
local Extra = Premium:AddSection({ Name = "Extras", Icon = "wand-2", Side = "Left" })
Extra:AddToggle({ Name = "Auto farm", Flag = "AutoFarm" })
Extra:AddSlider({ Name = "Farm speed", Min = 1, Max = 10, Default = 4, Flag = "FarmSpeed", ShowIf = "AutoFarm" })
local More = Premium:AddSection({ Name = "Teleports", Icon = "map-pin", Side = "Right" })
More:AddDropdown({ Name = "Destination", Options = { "Spawn", "Shop", "Boss arena", "Harbor", "Castle", "Desert", "Volcano", "Ice cave", "Sky island", "Old mine" }, Default = "Spawn" })
More:AddButton({ Name = "Teleport" })

--// Features
local Features = Window:AddTab({ Name = "Features", Icon = "sparkles", Description = "Turn the extras on and off live" })

local Mark = Features:AddSection({ Name = "Watermark", Icon = "monitor", Side = "Left" })
Mark:AddWatermarkToggle("Show watermark")
Mark:AddDropdown({
	Name = "Shows", Options = { "FPS", "Ping", "Time", "Players", "Executor", "Plan", "Game", "Player" },
	Default = { "FPS", "Ping", "Time" }, Multi = true,
	Callback = function(list) Window.Watermark:SetShow(list) end,
})
Mark:AddDropdown({
	Name = "Corner", Options = { "TopLeft", "TopRight", "BottomLeft", "BottomRight", "Top", "Bottom" }, Default = "TopLeft",
	Callback = function(pos) Window.Watermark:SetPosition(pos) end,
})
Mark:AddDropdown({
	Name = "Who can hide it", Options = { "Anyone", "Paid only", "Nobody" }, Default = "Anyone",
	Callback = function(rule)
		Window.Watermark:SetAlwaysOn(rule == "Nobody" or (rule == "Paid only" and { "Free" }) or nil)
	end,
})
Mark:AddToggle("24-hour clock", false, function(on) Window.Watermark:SetClock24(on) end)

local KeyLook = Features:AddSection({ Name = "Key button", Icon = "key", Side = "Right" })
local looks = { NoKey = "Alert", Key = "One per plan", Click = "Key" }
local function paintKey()
	local each = looks.Key == "One per plan"
	Window:SetKeyButton({
		NoKey = looks.NoKey, Look = each and "Dot" or looks.Key, Click = looks.Click,
		Plans = each and { Premium = "Medal", Pro = "Neon", Ultra = "Galaxy" } or nil,
	})
end
local withKey = { "One per plan" }
for _, name in ipairs(Nyx.KeyButtonLooks) do withKey[#withKey + 1] = name end
KeyLook:AddDropdown({
	Name = "Without a key", Options = Nyx.KeyButtonLooks, Default = "Alert", KeepOpen = true, Flag = "NoKeyLook",
	Callback = function(look)
		looks.NoKey = look
		paintKey()
	end,
})
KeyLook:AddDropdown({
	Name = "With a key", Options = withKey, Default = "One per plan", KeepOpen = true, Flag = "KeyLook",
	Callback = function(look)
		looks.Key = look
		paintKey()
	end,
})
KeyLook:AddDropdown({
	Name = "Pressing it with a key", Options = { "Key", "Plans", "None" }, Default = "Key", Flag = "KeyClick",
	Callback = function(what)
		looks.Click = what
		paintKey()
	end,
})
KeyLook:AddLabel("The key is NYX-DEMO-KEY. Change your plan under Settings to see each plan's look.")

local KeyTime = Features:AddSection({ Name = "Key time", Icon = "timer", Side = "Right" })
KeyTime:AddKeyTime()
local shows = { Where = "Both", Format = "Left" }
KeyTime:AddDropdown({
	Name = "Show it", Options = { "Both", "Title", "Card", "Nowhere" }, Default = "Both", Flag = "KeyTimeWhere",
	Callback = function(where)
		shows.Where = where
		Window:SetKeyTime(where ~= "Nowhere" and shows)
	end,
})
KeyTime:AddDropdown({
	Name = "Title shows", Options = { "Left", "Date" }, Default = "Left", Flag = "KeyTimeFormat",
	Callback = function(format)
		shows.Format = format
		Window:SetKeyTime(shows.Where ~= "Nowhere" and shows)
	end,
})
KeyTime:AddDropdown({
	Name = "Pretend it lasts", Options = { "29 days", "45 minutes", "5 minutes", "15 seconds", "Lifetime" }, Default = "29 days",
	Callback = function(length)
		local info = Window.KeyInfo
		if not Window.KeyValid or not info or info.Trial then
			Nyx:Notify({ Title = "No key yet", Content = "Enter NYX-DEMO-KEY first.", Icon = "key", Duration = 4 })
			return
		end
		local seconds = { ["29 days"] = 29 * 86400 + 18000, ["45 minutes"] = 2700, ["5 minutes"] = 300, ["15 seconds"] = 15 }
		info.Expires = seconds[length] and os.time() + seconds[length] or nil
		info.Lifetime = info.Expires == nil
		info.Started = os.time() - 86400
	end,
})

local Menu = Features:AddSection({ Name = "Menu", Icon = "layout-grid", Side = "Right" })
Menu:AddSearchToggle("Search bar")
Menu:AddKeybindListToggle("Keybind list")
Menu:AddDropdown({
	Name = "Logo", Options = { "Nyx", "Flame", "Zap", "Crown", "Ghost", "Rocket", "Moon" }, Default = "Nyx",
	Callback = function(icon) Window:SetIcon(icon ~= "Nyx" and string.lower(icon) or nil) end,
})
Menu:AddDropdown({
	Name = "Try a notification", Options = { "Classic", "Card", "Compact" }, Default = "Card", KeepOpen = true,
	Callback = function(look)
		Nyx:Notify({ Title = look, Content = "The line shows how long it stays.", Type = "success", Look = look })
	end,
})
local announcements = {
	Normal = { Title = "Double drops", Text = "Every crate gives twice as much this weekend.", Duration = 15 },
	Pinned = { Title = "Nobody can close this one", Text = "It goes away by itself after 10 seconds.", Type = "warning", Duration = 10, Pinned = true },
	Long = { Title = "The boss is up", Text = "This one stays a minute and folds up after 8 seconds.", Duration = 60, Shrink = 8 },
	Colors = { Title = "Everything works again", Text = "The color goes by what it's about.", Type = "success", Color = "Type", Place = "Bottom" },
}
Menu:AddDropdown({
	Name = "Try an announcement", Options = { "Normal", "Pinned", "Long", "Colors" }, Default = "Normal", KeepOpen = true,
	Callback = function(kind) Nyx:Announce(announcements[kind]) end,
})
Menu:AddButton({
	Name = "Show a dialog",
	Tooltip = "Dialogs can have any buttons. Enter presses the main one.",
	Callback = function()
		Window:Dialog({
			Title = "Delete this config?",
			Content = "This can't be undone.",
			Type = "error",
			Buttons = {
				{ Name = "Delete", Danger = true, Callback = function() Nyx:Notify({ Title = "Deleted", Content = "Not really, it's a demo.", Type = "error" }) end },
				{ Name = "Keep it", Primary = true },
			},
		})
	end,
})

--// Dashboard
local Board = Window:AddTab({ Name = "Dashboard", Icon = "layout-dashboard", Description = "Live graphs and numbers" })
Board:AddDashboard()

local Shots = Board:AddSection({ Name = "Shots", Icon = "target", Side = "Left" })
local Results = Board:AddSection({ Name = "Results", Icon = "trophy", Side = "Right" })
local Made = { Perfect = 12, Great = 6, Late = 3, Missed = 2 }
local function Split()
	return { { "Perfect", Made.Perfect }, { "Great", Made.Great }, { "Late", Made.Late }, { "Missed", Made.Missed } }
end
local Timing = Shots:AddGraph({ Name = "Timing", Description = "Every shot adds a point", Unit = "%", Max = 100, Goal = 80, Values = { 62, 71, 68, 80, 76, 88, 84, 91, 79, 86 } })
local Accuracy = Shots:AddRing({
	Name = "Accuracy", Description = "Of all shots", Value = 78, Format = "Percent",
	Zones = { { 0, "Danger" }, { 40, "Warning" }, { 70, "Success" } },
})
local Numbers = Results:AddStats({
	{ Name = "Shots", Value = 23, Icon = "target" },
	{ Name = "Streak", Value = 4, Icon = "flame" },
})
local Donut = Results:AddChart({ Name = "How they went", Data = Split() })
local Streak = 4
Shots:AddButton({
	Name = "Take a shot",
	Callback = function()
		local score = math.random(35, 100)
		local kind = score >= 85 and "Perfect" or score >= 70 and "Great" or score >= 50 and "Late" or "Missed"
		Made[kind] = Made[kind] + 1
		Streak = kind == "Missed" and 0 or Streak + 1
		local all = Made.Perfect + Made.Great + Made.Late + Made.Missed
		Timing:Add(score)
		Accuracy:Set((Made.Perfect + Made.Great) / all * 100)
		Numbers:Set("Shots", all)
		Numbers:Set("Streak", Streak)
		Donut:Set(Split())
	end,
})
Results:AddImage({ Image = "Banner", Name = "Pictures work too", Description = "This is the game's own" })

--// Settings
local Settings = Window:AddTab({ Name = "Settings", Icon = "settings", Description = "Configs and housekeeping" })
Settings:AddConfigManager({ Side = "Left" })

local Access = Settings:AddSection({ Name = "Access", Icon = "key", Side = "Left" })
Access:AddButton({ Name = "Enter a key", Callback = function() Window:OpenKey() end })
Access:AddButton({
	Name = "Reset the free trial",
	Tooltip = "Only for testing. Leave this out of your own script, or everyone can use it forever.",
	Callback = function()
		local ok, why = Window:ResetTrial()
		Nyx:Notify({
			Title = ok and "Free trial reset" or "Couldn't reset it", Content = ok and "Press Enter a key to try it again." or why,
			Icon = "timer", Duration = 5,
		})
	end,
})
Access:AddButton({ Name = "See plans", Callback = function() Window:OpenPlans() end })
Access:AddButton({
	Name = "Unsupported executor", Tooltip = "Shows the card people get when a vital function is missing. Close brings you back here.",
	Callback = function()
		Nyx:CreateWindow({
			Title = "Example script", Credit = "Below",
			Requires = {
				"writefile", "Drawing",
				Vital = { { Name = "a made-up function", Why = "This one doesn't exist, so the example is always blocked.", Check = function() return false end } },
			},
			BlockUnsupported = true,
		})
	end,
})
Access:AddButton({
	Name = "Blocked player", Tooltip = "Shows what someone sees when you block them. Close brings you back here.",
	Callback = function()
		Window:PreviewBlocked({ Reason = "Sharing your key with other people.", Time = "3d", Appeal = { Discord = "https://discord.gg/yourserver" } })
	end,
})
local place = "Card"
Access:AddDropdown({
	Name = "Nyx credit at startup", Options = { "Below", "Card", "Both" }, Default = place,
	Tooltip = "Below: a badge under the card. Card: inside the card, before your script's name. Both: both of them.",
	Callback = function(pick) place = pick end,
})
Access:AddButton({
	Name = "Play the startup", Tooltip = "Opens a small example menu with the choice above. Close it to come back here.",
	Callback = function()
		local Example = Nyx:CreateWindow({
			Title = "My script", Credit = place, Icon = "flame", Size = Vector2.new(480, 320),
			ToggleKey = "RightControl", ToggleButton = "Never", Hint = false, ConfirmClose = false,
		})
		Example:AddTab({ Name = "Example", Icon = "home" }):AddSection("That's it"):AddLabel("Close this menu and try another one.")
	end,
})
Access:AddDropdown({
	Name = "Preview a plan", Options = { "Free", "Premium", "Pro", "Ultra" }, Default = "Free",
	Callback = function(plan) Window:SetPlan(plan) end,
})
local party = "New plan"
Access:AddDropdown({
	Name = "Upgrade animation", Options = { "New plan", "Key unlocked", "Lifetime key", "Added time", "My own" }, Default = party,
	Tooltip = "Pick one and press the button below.",
	Callback = function(pick) party = pick end,
})
Access:AddButton({
	Name = "Play the upgrade", Tooltip = "Only a preview: your plan and your key stay as they are. A click skips it.",
	Callback = function()
		local all = {
			["New plan"] = "Ultra",
			["Key unlocked"] = { Kind = "Key", Trial = true },
			["Lifetime key"] = { Kind = "Lifetime" },
			["Added time"] = { Kind = "Time", Added = "30d" },
			["My own"] = {
				To = "Season Pass", Title = "You got the", Icon = "trophy", Shape = "Star", Perks = { "12 skins", "Double XP" },
				Colors = { Color3.fromRGB(120, 220, 255), Color3.fromRGB(130, 90, 255) },
			},
		}
		Window:PlayUpgrade(all[party])
	end,
})
Access:AddToggle({
	Name = "Lock the Visuals tab", Default = false,
	Callback = function(on)
		if on then Visuals:Lock("Locked by the Settings tab") else Visuals:Unlock() end
	end,
})

local Prefs = Settings:AddSettings({ Side = "Right" })
Prefs.Section:AddSlider({
	Name = "Animation speed", Min = 0.5, Max = 2, Default = 1, Increment = 0.1, Suffix = "x",
	Callback = function(v) Nyx:Configure({ AnimationSpeed = v }) end,
})
Prefs.Section:AddButton("Unload Nyx", function() Nyx:Unload() end)
