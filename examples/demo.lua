local Nyx = loadstring(game:HttpGet("https://raw.githubusercontent.com/YOUR-NAME/nyx-ui/main/Nyx_Library.lua"))()

local Window = Nyx:CreateWindow({
	Title = "NYX",
	Size = Vector2.new(700, 480),
	Tagline = "crafted in motion",
	ToggleKey = Enum.KeyCode.RightShift,
	ToggleButton = "Auto",
	Theme = "Ember",

	KeySystem = {
		Keys = { "NYX-DEMO-KEY" },
		Required = false,
		Note = "This is a demo. The key is NYX-DEMO-KEY",
		Link = "https://example.com/get-key",
		Save = true,
	},

	Plan = {
		Current = "Free",
		Plans = {
			{ Name = "Free", Perks = { "Main and Visuals" } },
			{ Name = "Premium", Price = "$4.99", Perks = { "Premium tab", "Teleports" } },
			{ Name = "Pro", Price = "$9.99", Perks = { "All of Premium", "Early updates" } },
			{ Name = "Ultra", Price = "$19.99", Perks = { "Everything", "Priority support" } },
		},
		KeyPlan = "Premium",
		UpgradeLink = "https://example.com/upgrade",
	},

	Requires = {
		"readfile", "writefile", "setclipboard",
		Optional = { "request", "Drawing", "getconnections", "queue_on_teleport" },
	},

	Watermark = { Show = { "FPS", "Ping", "Time" } },
	KeybindList = true,

	Changelog = {
		Version = "2.9",
		FirstRun = true,
		Note = "A few new things to play with:",
		Changes = {
			"Turn Aim Assist off and its settings fold away",
			"Range sliders and progress bars (try Run the job)",
			"Settings tab: theme, accent colour, menu key and more",
			"Hover an element for a tooltip (hold it on a phone)",
			"Pick a player from a list that keeps itself up to date",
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
Aim:AddDropdown({
	Name = "Target part", Options = { "Head", "Torso", "Legs", "Closest" }, Default = "Head", Flag = "TargetPart",
	ShowIf = "AimEnabled",
	Callback = function(v) print("Target:", v) end,
})
Aim:AddKeybind({
	Name = "Hold to aim", Default = Enum.KeyCode.E, Mode = "Hold", Flag = "AimKey",
	Callback = function(held) print("Aim held:", held) end,
})
Aim:AddKeybind({
	Name = "Triggerbot", Default = Enum.KeyCode.T, Mode = "Toggle", Flag = "TriggerKey",
	Callback = function(on) print("Triggerbot:", on) end,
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
Misc:AddButton({ Name = "Rage mode", Locked = "Coming soon" })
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

local Colors = Visuals:AddSection({ Name = "Colors", Icon = "palette", Side = "Left" })
Colors:AddColorPicker({ Name = "Enemy color", Default = Color3.fromRGB(255, 80, 110), Flag = "EnemyColor" })
Colors:AddColorPicker({ Name = "Ally color", Default = Color3.fromRGB(80, 230, 160), Flag = "AllyColor" })
Colors:AddTextbox({ Name = "Label text", Default = "Nyx", Placeholder = "say something", Flag = "LabelText" })
Colors:AddTextbox({ Name = "Size", Numeric = true, Default = "14", Flag = "LabelSize" })

local Look = Visuals:AddSection({ Name = "Interface theme", Icon = "paintbrush", Side = "Right" })
Look:AddParagraph({
	Title = "Live theming",
	Content = "Pick a theme or your own accent colour in the Settings tab, and watch every surface, gradient and glow re-tint with a spring.",
})
Look:AddLabel("Press RightShift to show or hide the window. On phones and tablets, the floating NYX button does the same.")

--// Premium
local Premium = Window:AddTab({ Name = "Premium", Icon = "crown", Description = "Unlocked with a key", Premium = true })
local Extra = Premium:AddSection({ Name = "Extras", Icon = "wand-2", Side = "Left" })
Extra:AddToggle({ Name = "Auto farm", Flag = "AutoFarm" })
Extra:AddSlider({ Name = "Farm speed", Min = 1, Max = 10, Default = 4, Flag = "FarmSpeed", ShowIf = "AutoFarm" })
local More = Premium:AddSection({ Name = "Teleports", Icon = "map-pin", Side = "Right" })
More:AddDropdown({ Name = "Destination", Options = { "Spawn", "Shop", "Boss arena" }, Default = "Spawn" })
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

local Menu = Features:AddSection({ Name = "Menu", Icon = "layout-grid", Side = "Right" })
Menu:AddSearchToggle("Search bar")
Menu:AddKeybindListToggle("Keybind list")
Menu:AddDropdown({
	Name = "Logo", Options = { "Nyx", "Flame", "Zap", "Crown", "Ghost", "Rocket", "Moon" }, Default = "Nyx",
	Callback = function(icon) Window:SetIcon(icon ~= "Nyx" and string.lower(icon) or nil) end,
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

--// Settings
local Settings = Window:AddTab({ Name = "Settings", Icon = "settings", Description = "Configs and housekeeping" })
Settings:AddConfigManager({ Side = "Left" })

local Access = Settings:AddSection({ Name = "Access", Icon = "key", Side = "Left" })
Access:AddButton({ Name = "Enter a key", Callback = function() Window:OpenKey() end })
Access:AddButton({ Name = "See plans", Callback = function() Window:OpenPlans() end })
Access:AddDropdown({
	Name = "Preview a plan", Options = { "Free", "Premium", "Pro", "Ultra" }, Default = "Free",
	Callback = function(plan) Window:SetPlan(plan) end,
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
