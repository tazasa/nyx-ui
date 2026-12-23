local Nyx = loadstring(game:HttpGet("https://raw.githubusercontent.com/tazasa/nyx-ui/main/Nyx_Library.lua"))()

local SERVER = "https://your-worker.your-name.workers.dev"
local SCRIPT_ID = "my-script"

local Window = Nyx:CreateWindow({ Title = "User icons", Credit = "Both", Subtitle = "see who else is here", SaveId = "nyx-user-icons" })
local Main = Window:AddTab({ Name = "Icons", Icon = "crown" })
local Mine = Main:AddSection({ Name = "Your icon", Icon = "crown", Side = "Left" })
local People = Main:AddSection({ Name = "Everyone's icons", Icon = "users", Side = "Right" })

local Status = People:AddLabel("Not connected yet")
local Count

local Icons = Nyx:AddUserIcons({
	Id = SCRIPT_ID,
	Server = not SERVER:find("your%-worker") and SERVER or nil,
	Custom = true,
	Icons = {
		"crown", "star", "heart", "flame", "ghost", "skull", "swords", "rocket",
		{ Name = "Gold", Icon = "gem", Look = "Gold", Shape = "Hexagon" },
		{ Name = "Ice", Icon = "snowflake", Look = "Ice", Shape = "Diamond" },
		{ Name = "Galaxy", Icon = "sparkles", Look = "Galaxy", Shape = "Star" },
	},
	OnChange = function() if Count then Count() end end,
	OnStatus = function(status) Status:Set("Server: " .. status) end,
})

Count = function()
	local names = {}
	for _, player in ipairs(Icons:GetUsers()) do names[#names + 1] = player.DisplayName end
	Status:Set(#names == 0 and "Nobody has an icon yet" or #names .. " with an icon: " .. table.concat(names, ", "))
end

Mine:AddIconPicker({ Name = "Your icon", For = Icons, Default = "star", Flag = "MyIcon" })
Mine:AddToggle({
	Name = "Let others see it", Default = true, Flag = "ShareIcon",
	Tooltip = "Turn this off to keep your icon to yourself.",
	Callback = function(on) Icons:SetSharing(on) end,
})
Mine:AddToggle({ Name = "Show my own", Default = true, Flag = "OwnIcon", Callback = function(on) Icons:Set({ ShowSelf = on }) end })

People:AddToggle({ Name = "Show icons", Default = true, Flag = "ShowIcons", Callback = function(on) Icons:SetVisible(on) end })
People:AddSlider({ Name = "Size", Min = 14, Max = 48, Default = 24, Increment = 1, Suffix = "px", Flag = "IconSize", Callback = function(size) Icons:Set({ Size = size }) end })
People:AddDropdown({ Name = "Side", Options = { "Top", "Left", "Right" }, Default = "Top", Flag = "IconSide", Callback = function(side) Icons:Set({ Side = side }) end })
People:AddDropdown({ Name = "Look", Options = Nyx.IconLooks, Default = "Medal", Flag = "IconLook", Callback = function(look) Icons:Set({ Look = look }) end })
People:AddDropdown({ Name = "Shape", Options = Nyx.IconShapes, Default = "Circle", Flag = "IconShape", Callback = function(shape) Icons:Set({ Shape = shape }) end })
