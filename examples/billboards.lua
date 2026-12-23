local Nyx = loadstring(game:HttpGet("https://raw.githubusercontent.com/tazasa/nyx-ui/main/Nyx_Library.lua"))()

local Styles = {
	["Name and cash"] = {
		Rows = {
			{ "{name}", "{distance}m" },
			{ "{tool}", { Text = "${stat:Cash}", Color = "Success" } },
		},
	},
	["Side list"] = {
		Style = "List", Side = "Right",
		Rows = {
			{ "{name}", "{distance}m" },
			{ { { Icon = "heart", Text = "{health}", Color = "Health" } } },
			"{tool}",
			{ Text = "${stat:Cash}", Color = "Success" },
		},
	},
	["Health bar"] = {
		Rows = {
			{ "{name}", "{percent}%" },
			{ Bar = "Health", Height = 5 },
		},
	},
	["Profile"] = {
		Image = "Avatar",
		Rows = {
			{ "{name}", "{distance}m" },
			{ { { Icon = "heart", Text = "{health}/{maxhealth}" } }, "{tool}" },
			{ Bar = "Health", Height = 5 },
		},
	},
	["Info list"] = {
		Rows = {
			{ Text = "{name}", Color = "Team", Bold = true },
			{ Line = true },
			{ { { Icon = "heart", Text = "Health" } }, { Text = "{health}", Color = "Health" } },
			{ { { Icon = "sword", Text = "Holding" } }, "{tool}" },
			{ { { Icon = "users", Text = "Team" } }, "{team}" },
			{ { { Icon = "ruler", Text = "Distance" } }, "{distance}m" },
		},
	},
	["Boss"] = {
		Outline = "Accent", Outline2 = "Accent2", OutlineThickness = 2, OutlineTransparency = 0, MinWidth = 160,
		Rows = {
			{ Center = "{name}", Color = "Accent" },
			{ Bar = "Health", Color = "Accent", Color2 = "Accent2", Height = 8 },
			{ Center = "{health} / {maxhealth}" },
		},
	},
	["Name only"] = {
		Background = false,
		Rows = {
			{ Center = "{name}" },
			{ Center = "{distance}m" },
		},
	},
	["Terminal"] = {
		Font = "Mono", Corner = 2, Flat = true, Outline = Color3.fromRGB(80, 255, 140),
		Rows = {
			{ Text = "> {name}", Color = Color3.fromRGB(80, 255, 140) },
			{ Text = "hp {health}  dist {distance}", Color = Color3.fromRGB(80, 255, 140) },
		},
	},
}

local Window = Nyx:CreateWindow({ Title = "Billboards", Credit = "Both", Subtitle = "ready-made cards", SaveId = "nyx-billboards" })
local Cards

local Main = Window:AddTab({ Name = "Cards", Icon = "eye" })
local Look = Main:AddSection({ Name = "Look", Icon = "palette", Side = "Left" })
local Rules = Main:AddSection({ Name = "Who and when", Icon = "users", Side = "Right" })

local function show(name)
	if Cards then Cards:Destroy() end
	local options = {
		IncludeSelf = true,
		ShowIf = "Cards",
		Scale = Nyx.Flags.Size,
		Team = Nyx.Flags.Team,
		ScaleWithDistance = Nyx.Flags.Shrink,
		MinTextSize = Nyx.Flags.SmallText,
		Far = not Nyx.Flags.KeepFar and {},
		Overlap = Nyx.Flags.Overlap ~= "Nothing" and Nyx.Flags.Overlap,
		MaxDistance = function() return Nyx.Flags.Range end,
		Filter = function(player) return player ~= game:GetService("Players").LocalPlayer or Nyx.Flags.Self end,
	}
	for key, value in pairs(Styles[name]) do options[key] = value end
	if options.Side then Nyx.Options.Side:Set(options.Side) end
	options.Side = function() return Nyx.Flags.Side end
	Cards = Nyx:AddPlayerBillboards(options)
end

local names = {}
for name in pairs(Styles) do names[#names + 1] = name end
table.sort(names)

Look:AddToggle({ Name = "Show cards", Default = true, Flag = "Cards" })
Look:AddDropdown({ Name = "Style", Options = names, Default = "Name and cash", Flag = "Style", Callback = show })
Look:AddDropdown({ Name = "Side", Options = { "Top", "Bottom", "Left", "Right", "Center" }, Default = "Top", Flag = "Side" })
Look:AddSlider({ Name = "Size", Min = 0.6, Max = 2, Default = 1, Increment = 0.1, Flag = "Size", Callback = function(size) if Cards then Cards:Set({ Scale = size }) end end })
Look:AddToggle({ Name = "Shrink with distance", Default = true, Flag = "Shrink", Callback = function(on) if Cards then Cards:Set({ ScaleWithDistance = on }) end end })
Look:AddToggle({ Name = "Keep everything when far", Default = false, Flag = "KeepFar", Callback = function(on) if Cards then Cards:Set({ Far = not on and {} }) end end })
Look:AddDropdown({
	Name = "When they overlap", Options = { "Move", "Swap", "Hide", "Nothing" }, Default = "Swap", Flag = "Overlap",
	Callback = function(pick) if Cards then Cards:Set({ Overlap = pick ~= "Nothing" and pick }) end end,
})
Look:AddSlider({ Name = "Smallest text", Min = 8, Max = 20, Default = 11, Increment = 1, Suffix = "px", Flag = "SmallText", Callback = function(size) if Cards then Cards:Set({ MinTextSize = size }) end end })
Rules:AddToggle({ Name = "Show my own card", Default = true, Flag = "Self" })
Rules:AddSlider({ Name = "Max distance", Min = 50, Max = 5000, Default = 2000, Increment = 50, Suffix = "m", Flag = "Range" })
Rules:AddDropdown({
	Name = "Team", Options = { "All", "Enemies", "Allies" }, Default = "All", Flag = "Team",
	Callback = function(team) if Cards then Cards:Set({ Team = team }) end end,
})

show("Name and cash")
