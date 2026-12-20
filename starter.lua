local Nyx = loadstring(game:HttpGet("https://raw.githubusercontent.com/YOUR-NAME/nyx-ui/main/Nyx_Library.lua"))()

local Window = Nyx:CreateWindow({
	Title = "My Script",
	Subtitle = "v1.0",
	ToggleKey = "RightShift",
	Watermark = true,
	KeybindList = true,
})

--// Main
local Main = Window:AddTab({ Name = "Main", Icon = "home" })
local Player = Main:AddSection({ Name = "Player", Icon = "user" })

Player:AddToggle({ Name = "Example toggle", Default = false, Flag = "ExampleToggle", Callback = function(on)
end })

Player:AddSlider({ Name = "Example slider", Min = 0, Max = 100, Default = 50, Flag = "ExampleSlider", Callback = function(value)
end })

Player:AddButton({ Name = "Example button", Callback = function()
	Nyx:Notify({ Title = "It works", Content = "Put your own code in this button.", Type = "success" })
end })

--// Settings
local SettingsTab = Window:AddTab({ Name = "Settings", Icon = "settings" })
SettingsTab:AddConfigManager()
local Interface = SettingsTab:AddSection({ Name = "Interface", Icon = "paintbrush" })

Interface:AddDropdown({ Name = "Theme", Options = { "Ember", "Verdant", "Sakura", "Solar", "Ocean", "Mono" }, Default = "Ember",
	Callback = function(name) Nyx:SetTheme(name) end })

Interface:AddWatermarkToggle("Watermark")
Interface:AddKeybindListToggle("Keybind list")

Interface:AddButton({ Name = "Unload", Callback = function() Nyx:Unload() end })
