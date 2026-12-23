local Nyx = loadstring(game:HttpGet("https://raw.githubusercontent.com/tazasa/nyx-ui/main/Nyx_Library.lua"))()

local Window = Nyx:CreateWindow({ Title = "Overlays", Credit = "Both", Subtitle = "ready-made panels", SaveId = "nyx-overlays" })

local Tab = Window:AddTab({ Name = "Overlays", Icon = "layers" })
local Show = Tab:AddSection({ Name = "Show", Icon = "eye", Side = "Left" })
local Setup = Tab:AddSection({ Name = "Setup", Icon = "settings", Side = "Right" })

for _, name in ipairs({ "Session", "Earnings", "Farm", "Target", "Leaderboard", "Nearby", "Spawns", "Buttons" }) do
	Show:AddToggle({ Name = name, Default = name == "Session" or name == "Target", Flag = name })
end

local Farmed, Goal, Paused = 0, 50, false

Nyx:AddPanel({
	Title = "Session",
	Icon = "timer",
	ShowIf = "Session",
	Flag = "SessionSpot",
	Rows = {
		{ "Playing for", "{session}" },
		{ "Players", "{players}" },
		{ "FPS", "{fps}" },
		{ "Ping", "{ping} ms" },
	},
})

local Earnings = Nyx:AddPanel({
	Title = "Earnings",
	Icon = "coins",
	ShowIf = "Earnings",
	Flag = "EarningsSpot",
})

Nyx:AddPanel({
	Title = "Farm",
	Icon = "package",
	ShowIf = "Farm",
	Flag = "FarmSpot",
	Tokens = {
		farmed = function() return Farmed end,
		goal = function() return Goal end,
		state = function() return Paused and "Paused" or "Running" end,
	},
	Rows = {
		{ "{state}", "{farmed}/{goal}" },
		{ Bar = function() return Farmed / Goal end, Color = "Accent", Color2 = "Accent2", Height = 6 },
		{ Buttons = {
			{ Text = function() return Paused and "Resume" or "Pause" end, Primary = true, Callback = function() Paused = not Paused end },
			{ Text = "Reset", Callback = function() Farmed = 0 end },
		} },
	},
})

local Target = Nyx:AddTargetCard({
	Pick = "Nearest",
	KeepLast = true,
	Empty = "Nobody to show",
	ShowIf = "Target",
	Flag = "TargetSpot",
	Buttons = {
		{ Text = "Copy name", Icon = "copy", Callback = function(player) if setclipboard then setclipboard(player.Name) end end },
	},
})

local Leaderboard = Nyx:AddList({
	Title = "Leaderboard",
	Icon = "trophy",
	TitleRight = "{count} online",
	Max = 5,
	Position = "TopLeft",
	ShowIf = "Leaderboard",
	Flag = "LeaderboardSpot",
})

Nyx:AddList({
	Title = "Nearby",
	Icon = "users",
	Range = 500,
	Max = 5,
	Gap = 4,
	Position = "Left",
	ShowIf = "Nearby",
	Flag = "NearbySpot",
	ItemRows = {
		{ { { Image = "Avatar", IconSize = 18, ImageCorner = 9 }, "{name}" }, "{distance}m" },
		{ Bar = "Health" },
	},
	OnClick = function(player) Target:SetTarget(player) end,
})

Nyx:AddList({
	Title = "Spawns",
	Icon = "skull",
	Sort = "countdown:Ends",
	Done = "Spawned",
	ShowIf = "Spawns",
	Flag = "SpawnsSpot",
	Items = {
		{ Name = "Dragon", Every = 300, Ends = os.time() + 95 },
		{ Name = "Golem", Every = 900, Ends = os.time() + 610 },
		{ Name = "Slime king", Every = 60, Ends = os.time() + 30 },
	},
	Row = { "{name}", { Text = "{countdown:Ends}", Color = function(boss) return boss.Ends <= os.time() and "Success" or "Accent" end } },
	OnClick = function(boss) boss.Ends = os.time() + boss.Every end,
})

local Bar = Nyx:AddActionBar({
	ShowIf = "Buttons",
	Flag = "ButtonsSpot",
	Buttons = {
		{ Text = "Session", Icon = "timer", Toggle = "Session" },
		{ Text = "Target", Icon = "crosshair", Toggle = "Target" },
		{ Line = true },
		{ Text = "Farm one", Icon = "package", Key = "F", Cooldown = 2, Badge = function() return Farmed > 0 and Farmed end, Callback = function() Farmed = math.min(Farmed + 1, Goal) end },
		{ Text = "Sprint", Icon = "wind", Hold = true, Callback = function(held) print("Sprinting:", held) end },
	},
})

local function useStat(stat)
	Leaderboard:Set({ Sort = "stat:" .. stat })
	Earnings:SetRows({
		{ stat, "{stat:" .. stat .. "}" },
		{ "Earned", { Text = "{gained:" .. stat .. "}", Color = "Success" } },
		{ "Per hour", { Text = "{rate:" .. stat .. "}", Color = "Success", Short = true } },
	})
end

Setup:AddTextbox({
	Name = "Stat", Default = "Cash", Placeholder = "a name from leaderstats", Flag = "Stat",
	Tooltip = "The leaderboard and earnings use this. Write it like the game does.",
	Callback = useStat,
})
Setup:AddDropdown({
	Name = "Target card follows", Options = { "Nearest", "Mouse", "Crosshair" }, Default = "Nearest", Flag = "Pick",
	Callback = function(pick)
		Target:SetTarget(nil)
		Target:Set({ Pick = pick })
	end,
})
Setup:AddDropdown({
	Name = "Button shape", Options = { "Round", "Square", "Circle" }, Default = "Round", Flag = "Shape",
	Callback = function(shape) Bar:Set({ Shape = shape }) end,
})
Setup:AddParagraph({ Title = "Move them", Content = "Drag any of these anywhere. Click a title to fold it." })

useStat("Cash")

task.spawn(function()
	while not Bar.Destroyed do
		if not Paused then Farmed = math.min(Farmed + 1, Goal) end
		task.wait(1)
	end
end)
