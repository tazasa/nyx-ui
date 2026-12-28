local Nyx = loadstring(game:HttpGet("https://raw.githubusercontent.com/tazasa/nyx-ui/main/Nyx_Library.lua"))()

local Window = Nyx:CreateWindow({
	Title = "My Script",
	Credit = "Both",
	Subtitle = "v1.0",
	ToggleKey = "RightShift",
	Watermark = true,
	KeybindList = true,
	Language = "Auto",
})

--// Main
local Main = Window:AddTab({ Name = "Main", Icon = "home" })
local Player = Main:AddSection({ Name = "Player", Icon = "user" })

Player:AddToggle({ Name = "Example toggle", Default = false, Flag = "ExampleToggle", Tooltip = "Shown when you hover this row.", Callback = function(on)
end })

Player:AddSlider({ Name = "Example slider", Min = 0, Max = 100, Default = 50, Flag = "ExampleSlider", Callback = function(value)
end })

Player:AddButton({ Name = "Example button", Callback = function()
	Nyx:Notify({ Title = "It works", Content = "Put your own code in this button.", Type = "success" })
end })

--// Settings
local SettingsTab = Window:AddTab({ Name = "Settings", Icon = "settings" })
SettingsTab:AddConfigManager()
local Interface = SettingsTab:AddSettings()
Interface.Section:AddButton({ Name = "Unload", Callback = function() Nyx:Unload() end })
