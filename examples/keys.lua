local Nyx = loadstring(game:HttpGet("https://raw.githubusercontent.com/tazasa/nyx-ui/main/Nyx_Library.lua"))()

local Window = Nyx:CreateWindow({
	Title = "Key example",
	Credit = "Both",
	Subtitle = "keys from your own server",
	SaveId = "nyx-key-example",
	KeySystem = {
		Service = { Name = "Nyx", Server = "https://your-worker.your-name.workers.dev" },
		Note = "Get a key in our Discord.",
		Link = "https://discord.gg/yourserver",
	},
})

local Main = Window:AddTab({ Name = "Main", Icon = "key" })
local Section = Main:AddSection("You're in")
Section:AddLabel("Your key was accepted.")
Section:AddButton({ Name = "Log out of this key", Callback = function() Window:ForgetKey() end })
