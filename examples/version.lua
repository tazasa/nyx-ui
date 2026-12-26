local Nyx = loadstring(game:HttpGet("https://raw.githubusercontent.com/tazasa/nyx-ui/main/Nyx_Library.lua"))()

local Window = Nyx:CreateWindow({
	Title = "My Hub",
	Credit = "Both",
	SaveId = "yourname-myhub",
	Version = "1.5",
	VersionGate = {
		File = "https://raw.githubusercontent.com/you/my-hub/main/version.txt",
		Newest = "https://raw.githubusercontent.com/you/my-hub/main/hub.lua",
		Get = { Discord = "https://discord.gg/yourserver" },
	},
})

local Main = Window:AddTab({ Name = "Main", Icon = "home" })
Main:AddSection("Welcome"):AddLabel("Old copies of this script stop here, or load the newest one.")
