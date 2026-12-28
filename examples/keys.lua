local Nyx = loadstring(game:HttpGet("https://raw.githubusercontent.com/tazasa/nyx-ui/main/Nyx_Library.lua"))()

local Window = Nyx:CreateWindow({
	Title = "Key example",
	Credit = "Both",
	Subtitle = "luarmor first, your own server second",
	SaveId = "nyx-key-example",
	KeySystem = {
		Service = {
			{ Name = "Luarmor", ScriptId = "your script id" },
			{ Name = "Nyx", Server = "https://your-worker.your-name.workers.dev" },
		},
		Note = "Get a key in our Discord.",
		Link = "https://discord.gg/yourserver",
		Appeal = { Discord = "https://discord.gg/yourserver" },
		ShowTime = true,
		TimeSync = "5m",
		Recheck = true,
		Trial = { Time = "1h", Server = "https://your-worker.your-name.workers.dev" },
	},
	PlayerLog = {
		Analytics = true,
		OnMessage = function(note) print("Message:", note.Title, note.Text) end,
		OnSwitch = function(name, off, reason) print(name, off and "is off" or "works again", reason or "") end,
	},
	Language = "Auto",
})

local Main = Window:AddTab({ Name = "Main", Icon = "key" })
local Section = Main:AddSection("You're in")
Section:AddLabel("You have a key or a free trial.")
Section:AddKeyTime()
Section:AddButton({ Name = "Log out of this key", Callback = function() Window:ForgetKey() end })

while not Window.KeyInfo and not Window.Destroyed do task.wait(0.2) end
if Window.KeyInfo then
	local Info = Window.KeyInfo
	Section:AddLabel("Checked by: " .. (Info.Trial and "free trial" or Info.Service or "your own list"))
	Section:AddLabel("Kind of key: " .. (Info.Trial and "none yet" or Info.Tier or Info.Premium and "premium" or "normal"))
end
