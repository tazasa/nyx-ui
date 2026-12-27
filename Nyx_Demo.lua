-- Nyx UI v2.52.0 DEMO: the library and the demo menu in one paste-and-run file.
-- Do not put this file in a loadstring line. To use Nyx in your own script, load Nyx_Library.lua:
-- local Nyx = loadstring(game:HttpGet("https://raw.githubusercontent.com/tazasa/nyx-ui/main/Nyx_Library.lua"))()

if not game:GetService("RunService"):IsClient() then
	warn("[Nyx] This is running on the SERVER, so no menu can appear. Run it in your executor, "
		.. "or in Roblox Studio put it in a LocalScript inside StarterPlayer > StarterPlayerScripts.")
	return
end

local Boot = {}
do
	local Players = game:GetService("Players")
	local ACCENT, RED = Color3.fromRGB(255, 122, 82), Color3.fromRGB(255, 92, 120)
	local gui, pill, label, stroke
	local errors, finished = 0, false

	function Boot.out(text, isError)
		if isError then
			if type(rconsoleprint) == "function" then pcall(rconsoleprint, text .. "\n") end
			pcall(warn, text)
		else
			pcall(print, text)
		end
	end

	local function build()
		if gui and gui.Parent then return true end
		local ok = pcall(function()
			gui = Instance.new("ScreenGui")
			gui.Name = "NyxStatus"
			gui.ResetOnSpawn = false
			gui.DisplayOrder = 99999
			pill = Instance.new("TextButton")
			pill.AutoButtonColor = false
			pill.Text = ""
			pill.AnchorPoint = Vector2.new(0.5, 0)
			pill.Position = UDim2.new(0.5, 0, 0, 10)
			pill.Size = UDim2.fromOffset(230, 30)
			pill.BackgroundColor3 = Color3.fromRGB(14, 13, 22)
			pill.BackgroundTransparency = 0.08
			pill.Parent = gui
			local corner = Instance.new("UICorner")
			corner.CornerRadius = UDim.new(0, 15)
			corner.Parent = pill
			stroke = Instance.new("UIStroke")
			stroke.ApplyStrokeMode = Enum.ApplyStrokeMode.Border
			stroke.Color = ACCENT
			stroke.Transparency = 0.35
			stroke.Parent = pill
			label = Instance.new("TextLabel")
			label.BackgroundTransparency = 1
			label.Position = UDim2.fromOffset(14, 0)
			label.Size = UDim2.new(1, -28, 1, 0)
			label.Font = Enum.Font.GothamMedium
			label.TextSize = 13
			label.TextWrapped = true
			label.TextColor3 = Color3.fromRGB(236, 233, 246)
			label.Parent = pill
			pill.MouseButton1Click:Connect(function() gui:Destroy() end)
		end)
		if not ok then return false end
		local lp = Players.LocalPlayer
		while not lp do
			Players:GetPropertyChangedSignal("LocalPlayer"):Wait()
			lp = Players.LocalPlayer
		end
		local pg = lp:FindFirstChildOfClass("PlayerGui") or lp:WaitForChild("PlayerGui", 5)
		if not (pg and pcall(function() gui.Parent = pg end)) then
			pcall(function() gui.Parent = game:GetService("CoreGui") end)
		end
		return true
	end

	local function show(text, color, w, h)
		if not build() then return end
		label.Text = text
		stroke.Color = color or ACCENT
		pill.Size = UDim2.fromOffset(w or 230, h or 30)
	end

	local function firstLine(msg)
		local line = tostring(msg):match("^[^\n]*") or tostring(msg)
		if #line > 170 then line = line:sub(1, 167) .. "..." end
		return line
	end

	function Boot.status(text)
		Boot.out("[Nyx] " .. text)
	end

	function Boot.fail(where, err)
		errors = errors + 1
		Boot.out("[Nyx] failed while " .. where .. "\n" .. tostring(err) .. "\n", true)
		show("NYX failed while " .. where .. ":\n" .. firstLine(err) .. "\n(tap to close - full error in the executor console)", RED, 460, 78)
	end

	function Boot.error(where, msg)
		errors = errors + 1
		show("NYX: " .. errors .. (errors == 1 and " error" or " errors") .. " - latest in " .. where .. ":\n"
			.. firstLine(msg) .. "\n(tap to close - full error in the executor console)", RED, 460, 78)
	end

	function Boot.finish(Nyx)
		if finished then return end
		finished = true
		task.spawn(function()
			task.wait(1)
			local win = Nyx.Windows and Nyx.Windows[1]
			if not win then
				if errors == 0 then
					Boot.fail("building the menu", "your script finished, but no window was created (is Nyx:CreateWindow being called?)")
				end
				return
			end
			if win.Gui and not Nyx.IsDrawn(win.Gui, 60) then
				Boot.fail("showing the menu", "the menu was created in " .. tostring(Nyx.MountedIn)
					.. " but the game is not drawing it")
				return
			end
			if errors > 0 then return end
			local ex = Nyx.Executor and Nyx.Executor.Name or "unknown executor"
			Boot.out("[Nyx] ready (" .. ex .. ", menu in " .. tostring(Nyx.MountedIn) .. ")")
		end)
	end
end

Boot.status("starting...")
Boot.out("[Nyx] script started")

local NYX_SOURCE = [=====[
--[[ Nyx UI v2.52.0
	icons: Lucide (lucide.dev, ISC licence), from the Fluent UI library's roblox uploads (MIT) ]]

local Players          = game:GetService("Players")
local RunService       = game:GetService("RunService")
local UserInputService = game:GetService("UserInputService")
local TweenService     = game:GetService("TweenService")
local TextService      = game:GetService("TextService")
local HttpService      = game:GetService("HttpService")

if not RunService:IsClient() then
	error("Nyx is a client UI and is running on the server. Run it from your executor, or a LocalScript in StarterPlayerScripts.", 0)
end
local LocalPlayer = Players.LocalPlayer
if not LocalPlayer then
	Players:GetPropertyChangedSignal("LocalPlayer"):Wait()
	LocalPlayer = Players.LocalPlayer
end

do
	local env = (getgenv and getgenv()) or _G
	pcall(function()
		for _ = 1, 3 do
			local old = env.__NYX_UI
			if not (old and old.Unload) then break end
			pcall(old.Unload, old)
			local from = os.clock()
			while type(old._busy) == "function" and old:_busy() and os.clock() - from < 3 do task.wait() end
		end
	end)
end

local Library = {
	Version = "2.52.0",
	Flags   = {},
	Options = {},
	Windows = {},
}

local Report, Guard
do
	local env = (getgenv and getgenv()) or _G
	local function find(...)
		for _, name in ipairs({ ... }) do
			local ok, f = pcall(function() return env[name] end)
			if ok and type(f) == "function" then return f end
		end
		return nil
	end
	local cprint  = find("rconsoleprint", "consoleprint")
	local ccreate = find("rconsolecreate", "consolecreate")
	local ctitle  = find("rconsolesettitle", "rconsolename", "consolesettitle")
	local opened, seen = false, {}

	Library.Errors = {}
	Library._aways = {}
	Library.HasConsole = cprint ~= nil

	function Report(where, err, soft)
		local msg = tostring(err)
		local settings = rawget(Library, "Settings")
		local away = Library._aways[msg] == true and not (settings and settings.ServerErrors)
		local key = tostring(where) .. "|" .. msg
		if seen[key] then return end
		seen[key] = true
		table.insert(Library.Errors, { Where = where, Error = msg, Time = os.clock(), Away = Library._aways[msg] == true })
		if away then return end
		local text = "[Nyx " .. Library.Version .. "] error in " .. tostring(where) .. "\n" .. msg .. "\n\n"
		if cprint and not soft and not Library._aways[msg] then
			if not opened then
				opened = true
				if ccreate then pcall(ccreate) end
				if ctitle then pcall(ctitle, "Nyx UI - errors") end
			end
			pcall(cprint, text)
		end
		pcall(warn, text)
		local hook = rawget(Library, "OnError")
		if type(hook) == "function" then pcall(hook, tostring(where), msg) end
	end

	function Guard(fn, where)
		return function(...)
			local ok, err = xpcall(fn, debug.traceback, ...)
			if not ok then Report(where or "event handler", err) end
		end
	end
end
Library.Report = Report

local function Spawn(fn, ...) return task.spawn(Guard(fn, "task"), ...) end
local function Delay(t, fn, ...) return task.delay(t, Guard(fn, "delayed task"), ...) end

local Null = setmetatable({}, {
	__index = function(self) return function() return self end end,
	__tostring = function() return "Nyx.Null" end,
})

local shielded = setmetatable({}, { __mode = "k" })
local function Shield(tbl, name)
	if type(tbl) ~= "table" or tbl == Null or shielded[tbl] then return tbl end
	shielded[tbl] = true
	for k, fn in pairs(tbl) do
		if type(fn) == "function" and type(k) == "string" and k:sub(1, 1) ~= "_" then
			tbl[k] = function(...)
				local res = table.pack(xpcall(fn, debug.traceback, ...))
				if not res[1] then
					Report(name .. ":" .. k .. "()", res[2])
					return Null
				end
				local first = res[2]
				if typeof(first) == "table" then
					local label = (type(first.Type) == "string" and first.Type)
						or (first.Card and "Section") or (first.Sections and "Tab") or (first.Tabs and "Window") or name
					Shield(first, label)
				end
				return table.unpack(res, 2, res.n)
			end
		end
	end
	return tbl
end

local WHITE = Color3.new(1, 1, 1)
local BLACK = Color3.new(0, 0, 0)

local function nkp(t, v) return NumberSequenceKeypoint.new(t, v) end
local function ckp(t, c) return ColorSequenceKeypoint.new(t, c) end

local function family(enumName, fallback)
	local ok, fam = pcall(function() return Font.fromEnum(Enum.Font[enumName]).Family end)
	return ok and fam or fallback
end

local SANS = family("BuilderSans", "rbxasset://fonts/families/GothamSSm.json")
local MONO = family("RobotoMono", "rbxasset://fonts/families/RobotoMono.json")

local Fonts = {
	Regular = Font.new(SANS, Enum.FontWeight.Regular),
	Medium  = Font.new(SANS, Enum.FontWeight.Medium),
	Bold    = Font.new(SANS, Enum.FontWeight.Bold),
	Heavy   = Font.new(SANS, Enum.FontWeight.ExtraBold),
	Mono    = Font.new(MONO, Enum.FontWeight.Medium),
}
Library.Fonts = Fonts

local function LoadFonts()
	local job = {}
	Library._fontJob = job
	Library.FontsReady = false
	local list = {}
	for _, f in pairs(Fonts) do list[#list + 1] = f end
	Spawn(function()
		for _, f in ipairs(list) do
			pcall(function()
				local p = Instance.new("GetTextBoundsParams")
				p.Text, p.Font, p.Size, p.Width = "Nyx Ag 09", f, 14, 400
				TextService:GetTextBoundsAsync(p)
			end)
		end
		if Library._fontJob == job then Library.FontsReady = true end
	end)
end
LoadFonts()

local Base = {
	Background = Color3.fromRGB(7, 7, 12),
	Surface    = Color3.fromRGB(13, 13, 20),
	Raised     = Color3.fromRGB(18, 18, 27),
	Element    = Color3.fromRGB(25, 25, 36),
	Hover      = Color3.fromRGB(34, 34, 49),
	Stroke     = Color3.fromRGB(52, 52, 72),
	Text       = Color3.fromRGB(240, 240, 248),
	SubText    = Color3.fromRGB(150, 150, 172),
	Muted      = Color3.fromRGB(98, 98, 120),
	Success    = Color3.fromRGB(88, 232, 160),
	Warning    = Color3.fromRGB(255, 200, 92),
	Danger     = Color3.fromRGB(255, 92, 120),
}

local Tint = {
	Background = 0.035, Surface = 0.045, Raised = 0.055, Element = 0.065,
	Hover = 0.095, Stroke = 0.16, SubText = 0.10, Muted = 0.14,
}

local Theme = {
	Accent  = Color3.fromRGB(255, 122, 82),
	Accent2 = Color3.fromRGB(255, 70, 140),
}
Library.Theme = Theme

local Palette = {
	User = {}, Named = {}, Watching = {}, Show = nil, Dirty = false,
	Inks = {}, Dyed = setmetatable({}, { __mode = "k" }), Keys = setmetatable({}, { __mode = "k" }),
}
function Palette.Tone(rec, c)
	rec.Asked = c
	if rec.Flat then return rec.Base end
	local rest = type(rec.Rest) == "string" and Theme[rec.Rest] or rec.Rest
	local k = math.clamp(math.max(c.R, c.G, c.B) / math.max(rest.R, rest.G, rest.B, 0.01), 0.3, 1)
	return Color3.new(rec.Base.R * k, rec.Base.G * k, rec.Base.B * k)
end
function Palette.Toned(rec, props)
	local out = {}
	for k, v in pairs(props) do out[k] = v end
	out.TextColor3 = Palette.Tone(rec, props.TextColor3)
	return out
end
function Palette.Get(key)
	if Palette.User[key] ~= nil then return Palette.User[key] end
	return Palette.Named[key]
end
function Palette.Shades(shade, depth)
	local d = math.clamp(tonumber(depth) or 1, 0, 1.3)
	return {
		Background = shade:Lerp(BLACK, 0.72 * d), Surface = shade:Lerp(BLACK, 0.48 * d), Raised = shade:Lerp(BLACK, 0.28 * d), Element = shade,
		Hover = shade:Lerp(WHITE, 0.055), Stroke = shade:Lerp(WHITE, 0.14), Muted = shade:Lerp(WHITE, 0.4), SubText = shade:Lerp(WHITE, 0.63), Text = shade:Lerp(WHITE, 0.95),
	}
end
function Palette.Derive()
	local shade = Palette.Get("Shade")
	local made = shade and Palette.Shades(shade, Palette.Get("Depth")) or {}
	for k, c in pairs(Base) do
		local own = Palette.User[k] or (shade == nil or shade ~= Palette.User.Shade) and Palette.Named[k] or nil
		Theme[k] = own or made[k] or (Tint[k] and c:Lerp(Theme.Accent, Tint[k]) or c)
	end
end
function Palette.Ink()
	local c = Theme.AccentMid or Theme.Accent:Lerp(Theme.Accent2, 0.5)
	return c.R * 0.299 + c.G * 0.587 + c.B * 0.114 > 0.62 and c:Lerp(Color3.fromRGB(9, 8, 13), 0.8) or WHITE
end
function Palette.Goal()
	local back, glow, bg = Palette.Get("Backdrop") or {}, Palette.Get("Glow") or {}, Theme.Background
	if Palette.User.Background and not Palette.User.Backdrop then back = {} end
	local one, last = back[1] or bg, back[#back] or bg
	return {
		A = Theme.Accent, M = Theme.AccentMid or Theme.Accent:Lerp(Theme.Accent2, 0.5), B = Theme.Accent2,
		X = one, Y = #back >= 3 and back[2] or one:Lerp(last, 0.5), Z = last, R = Palette.Get("BackdropAngle") or 90, V = back[1] and 0.4 or 1,
		G1 = glow[1] or Theme.Accent, G2 = glow[2] or glow[1] or Theme.Accent2, G3 = glow[3] or glow[1] or Theme.Accent, P = Palette.Get("GlowPower") or 1,
	}
end
Palette.Derive()

Library.Themes = {
	Ember   = { Accent = Color3.fromRGB(255, 122, 82),  Accent2 = Color3.fromRGB(255, 70, 140) },
	Verdant = { Accent = Color3.fromRGB(72, 226, 150),  Accent2 = Color3.fromRGB(60, 176, 255) },
	Sakura  = { Accent = Color3.fromRGB(255, 128, 188), Accent2 = Color3.fromRGB(186, 140, 255) },
	Solar   = { Accent = Color3.fromRGB(255, 196, 80),  Accent2 = Color3.fromRGB(255, 116, 68) },
	Ocean   = { Accent = Color3.fromRGB(64, 156, 255),  Accent2 = Color3.fromRGB(76, 232, 214) },
	Mono    = { Accent = Color3.fromRGB(214, 214, 232), Accent2 = Color3.fromRGB(140, 140, 168) },

	Midnight = {
		Accent = Color3.fromRGB(112, 140, 255), Accent2 = Color3.fromRGB(182, 134, 255), Shade = Color3.fromRGB(35, 42, 78),
		Backdrop = { Color3.fromRGB(22, 28, 74), Color3.fromRGB(8, 10, 28) },
		Glow = { Color3.fromRGB(88, 110, 255), Color3.fromRGB(150, 90, 255), Color3.fromRGB(60, 90, 220) }, GlowPower = 1.3,
	},
	Nebula = {
		Accent = Color3.fromRGB(255, 94, 188), AccentMid = Color3.fromRGB(170, 108, 255), Accent2 = Color3.fromRGB(84, 176, 255), Shade = Color3.fromRGB(50, 34, 82),
		Backdrop = { Color3.fromRGB(56, 20, 96), Color3.fromRGB(24, 14, 58), Color3.fromRGB(10, 14, 40) }, BackdropAngle = 60,
		Glow = { Color3.fromRGB(235, 70, 180), Color3.fromRGB(70, 120, 255), Color3.fromRGB(140, 70, 240) }, GlowPower = 1.6,
	},
	Aurora = {
		Accent = Color3.fromRGB(94, 245, 184), AccentMid = Color3.fromRGB(72, 206, 238), Accent2 = Color3.fromRGB(164, 134, 255), Shade = Color3.fromRGB(28, 48, 64),
		Backdrop = { Color3.fromRGB(10, 50, 56), Color3.fromRGB(12, 24, 50), Color3.fromRGB(24, 16, 52) }, BackdropAngle = 50,
		Glow = { Color3.fromRGB(60, 230, 170), Color3.fromRGB(120, 100, 255), Color3.fromRGB(50, 180, 230) }, GlowPower = 1.5,
	},
	Sunset = {
		Accent = Color3.fromRGB(255, 170, 92), AccentMid = Color3.fromRGB(255, 104, 110), Accent2 = Color3.fromRGB(214, 92, 200), Shade = Color3.fromRGB(66, 38, 58),
		Backdrop = { Color3.fromRGB(56, 24, 82), Color3.fromRGB(84, 28, 56), Color3.fromRGB(74, 34, 24) },
		Glow = { Color3.fromRGB(220, 80, 180), Color3.fromRGB(255, 110, 90), Color3.fromRGB(255, 150, 70) }, GlowPower = 1.4,
	},
	Synthwave = {
		Accent = Color3.fromRGB(255, 214, 98), AccentMid = Color3.fromRGB(255, 92, 130), Accent2 = Color3.fromRGB(226, 60, 220), Shade = Color3.fromRGB(52, 32, 100),
		Backdrop = { Color3.fromRGB(30, 14, 84), Color3.fromRGB(66, 18, 100), Color3.fromRGB(18, 8, 44) },
		Glow = { Color3.fromRGB(255, 60, 170), Color3.fromRGB(50, 130, 255), Color3.fromRGB(255, 90, 120) }, GlowPower = 1.7,
	},
	Royal = {
		Accent = Color3.fromRGB(255, 220, 140), Accent2 = Color3.fromRGB(226, 160, 64), Shade = Color3.fromRGB(38, 46, 90),
		Backdrop = { Color3.fromRGB(26, 34, 96), Color3.fromRGB(10, 14, 46) },
		Glow = { Color3.fromRGB(80, 104, 240), Color3.fromRGB(230, 176, 80), Color3.fromRGB(50, 70, 190) }, GlowPower = 1.2,
	},
	Velvet = {
		Accent = Color3.fromRGB(255, 108, 130), Accent2 = Color3.fromRGB(212, 38, 88), Shade = Color3.fromRGB(70, 30, 46),
		Backdrop = { Color3.fromRGB(84, 14, 42), Color3.fromRGB(28, 8, 18) },
		Glow = { Color3.fromRGB(240, 50, 90), Color3.fromRGB(170, 30, 80), Color3.fromRGB(255, 90, 90) }, GlowPower = 1.3,
	},
	Jade = {
		Accent = Color3.fromRGB(110, 236, 160), Accent2 = Color3.fromRGB(206, 240, 112), Shade = Color3.fromRGB(28, 56, 46),
		Backdrop = { Color3.fromRGB(12, 58, 46), Color3.fromRGB(8, 24, 24) },
		Glow = { Color3.fromRGB(50, 210, 140), Color3.fromRGB(150, 220, 80), Color3.fromRGB(30, 160, 120) }, GlowPower = 1.2,
	},
	Abyss = {
		Accent = Color3.fromRGB(70, 238, 220), Accent2 = Color3.fromRGB(44, 142, 255), Shade = Color3.fromRGB(18, 54, 70),
		Backdrop = { Color3.fromRGB(8, 82, 100), Color3.fromRGB(6, 32, 56), Color3.fromRGB(4, 10, 24) },
		Glow = { Color3.fromRGB(40, 210, 220), Color3.fromRGB(30, 110, 240), Color3.fromRGB(40, 180, 200) }, GlowPower = 1.3,
	},
	Candy = {
		Accent = Color3.fromRGB(255, 158, 208), AccentMid = Color3.fromRGB(214, 162, 255), Accent2 = Color3.fromRGB(142, 204, 255), Shade = Color3.fromRGB(84, 60, 98), Depth = 0.6,
		Backdrop = { Color3.fromRGB(104, 60, 112), Color3.fromRGB(58, 52, 98) }, BackdropAngle = 60,
		Glow = { Color3.fromRGB(255, 150, 210), Color3.fromRGB(130, 180, 255), Color3.fromRGB(200, 150, 255) },
	},
	Frost = {
		Accent = Color3.fromRGB(156, 218, 255), Accent2 = Color3.fromRGB(126, 160, 250), Shade = Color3.fromRGB(66, 78, 104), Depth = 0.6,
		Backdrop = { Color3.fromRGB(66, 84, 116), Color3.fromRGB(38, 46, 68) },
		Glow = { Color3.fromRGB(140, 200, 255), Color3.fromRGB(130, 150, 240), Color3.fromRGB(160, 220, 240) }, GlowPower = 0.8,
	},
	Graphite = {
		Accent = Color3.fromRGB(92, 158, 255), Accent2 = Color3.fromRGB(112, 200, 255), Shade = Color3.fromRGB(58, 60, 68), Depth = 0.6,
		Backdrop = { Color3.fromRGB(48, 50, 58), Color3.fromRGB(30, 31, 36) }, GlowPower = 0.35,
	},
	Mocha = {
		Accent = Color3.fromRGB(248, 208, 164), Accent2 = Color3.fromRGB(218, 146, 106), Shade = Color3.fromRGB(74, 60, 54), Depth = 0.65,
		Backdrop = { Color3.fromRGB(72, 54, 46), Color3.fromRGB(34, 27, 25) },
		Glow = { Color3.fromRGB(220, 160, 110), Color3.fromRGB(180, 110, 80), Color3.fromRGB(240, 200, 150) }, GlowPower = 0.8,
	},
	Voltage = {
		Accent = Color3.fromRGB(218, 255, 70), Accent2 = Color3.fromRGB(112, 240, 98), Shade = Color3.fromRGB(38, 42, 36),
		Backdrop = { Color3.fromRGB(26, 32, 18), Color3.fromRGB(9, 11, 9) },
		Glow = { Color3.fromRGB(190, 240, 40), Color3.fromRGB(80, 210, 90), Color3.fromRGB(190, 240, 40) }, GlowPower = 0.9,
	},
}

local Settings = {
	Theme = "Ember",
	AnimationSpeed = 1,
	ReduceMotion = false,
	Quality = "Auto",
	Performance = "High",
	Roundness = 1,
	TextScale = 1,
	TextColors = {},
	ServerErrors = false,
	Effects = { Aurora = true, Comet = true, PointerLight = true, CardGlow = true, Ripples = true, Shine = true },
	Notifications = { Position = "BottomRight", Duration = 4.5, Max = 5, Merge = true, Waiting = 20, Look = "Classic", Timer = "Auto" },
}
Library.Settings = Settings

local PHONE
local function Handheld()
	if PHONE == nil then
		local ok, p = pcall(function() return UserInputService:GetPlatform() end)
		local name = ok and typeof(p) == "EnumItem" and p.Name
		PHONE = name == "Android" or name == "IOS"
	end
	return PHONE or (UserInputService.TouchEnabled and not UserInputService.KeyboardEnabled)
end
local function Lite()
	local q = Settings.Quality
	if q == "Low" or Settings.Performance == "Low" then return true end
	if q == "High" then return false end
	return Handheld()
end
Library.Lite = Lite

local Presets = {
	Snappy = { 17, 0.9 },
	Smooth = { 11, 1.0 },
	Gentle = { 6.5, 1.0 },
	Soft   = { 9, 0.82 },
	Fluid  = { 12.5, 0.78 },
	Bouncy = { 15, 0.62 },
	Pop    = { 21, 0.5 },
	Fast   = { 24, 0.96 },
	Drag   = { 20, 0.92 },
	Glide  = { 14, 1.0 },
}
Library.Presets = Presets

local States = {}
local Index  = setmetatable({}, { __mode = "k" })
local Sealed = setmetatable({}, { __mode = "k" })
local Tickers = {}

local EPS, FINE = 0.002, 0.0001
local TOL = {
	n = { EPS }, s = { FINE }, c = { EPS, EPS, EPS },
	u2 = { FINE, EPS, FINE, EPS }, u = { FINE, EPS }, v2 = { FINE, FINE },
}

local function coeffs(f, z, dt)
	if z < 1 then
		local wd = f * math.sqrt(1 - z * z)
		local e = math.exp(-z * f * dt)
		local cs, sn = math.cos(wd * dt), math.sin(wd * dt)
		local k = z * f / wd * sn
		return e * (cs + k), e * sn / wd, -e * f * f / wd * sn, e * (cs - k)
	elseif z == 1 then
		local e = math.exp(-f * dt)
		return e * (1 + f * dt), e * dt, -e * f * f * dt, e * (1 - f * dt)
	end
	local r = f * math.sqrt(z * z - 1)
	local r1, r2 = -z * f + r, -z * f - r
	local e1, e2 = math.exp(r1 * dt), math.exp(r2 * dt)
	local d = r1 - r2
	return (r1 * e2 - r2 * e1) / d, (e1 - e2) / d, r1 * r2 * (e2 - e1) / d, (r1 * e1 - r2 * e2) / d
end

local function pack(v)
	local t = typeof(v)
	if t == "number" then
		return { v }, "n"
	elseif t == "Color3" then
		return { v.R, v.G, v.B }, "c"
	elseif t == "UDim2" then
		return { v.X.Scale, v.X.Offset, v.Y.Scale, v.Y.Offset }, "u2"
	elseif t == "UDim" then
		return { v.Scale, v.Offset }, "u"
	elseif t == "Vector2" then
		return { v.X, v.Y }, "v2"
	end
	error("Nyx.Spring: unsupported value type '" .. t .. "'")
end

local function apply(st)
	local a, k = st.x, st.kind
	local val
	if k == "n" then
		val = a[1]
		if st.clamp == 1 then
			val = math.clamp(val, 0, 1)
		elseif st.clamp == 2 and val < 0.001 then
			val = 0.001
		end
	elseif k == "c" then
		val = Color3.new(math.clamp(a[1], 0, 1), math.clamp(a[2], 0, 1), math.clamp(a[3], 0, 1))
	elseif k == "u2" then
		val = UDim2.new(a[1], a[2], a[3], a[4])
	elseif k == "u" then
		val = UDim.new(a[1], a[2])
	else
		val = Vector2.new(a[1], a[2])
	end
	st.obj[st.prop] = val
end

local function step(dt)
	dt = dt * Settings.AnimationSpeed
	if dt > 0.05 then dt = 0.05 end
	local n, w = #States, 0
	local finished

	for i = 1, n do
		local st = States[i]
		local obj = st.obj

		if not st.dead and st.inst and obj.Parent == nil then
			st.dead = true
			local m = Index[obj]
			if m and m[st.prop] == st then m[st.prop] = nil end
		end

		if not st.dead then
			local x, v, t, tol = st.x, st.v, st.t, st.tol
			local ca, cb, cc, cd = coeffs(st.f, st.z, dt)
			local rest = true

			for k = 1, #x do
				local dx, vk = x[k] - t[k], v[k]
				local nx, nv = ca * dx + cb * vk, cc * dx + cd * vk
				x[k], v[k] = t[k] + nx, nv
				local e = tol[k]
				if nx > e or nx < -e or nv > 10 * e or nv < -10 * e then rest = false end
			end

			if rest then
				for k = 1, #x do x[k], v[k] = t[k], 0 end
				st.dead = true
				local m = Index[obj]
				if m and m[st.prop] == st then m[st.prop] = nil end
				local g = st.group
				if g then
					g.n = g.n - 1
					if g.n <= 0 and g.fn then
						finished = finished or {}
						finished[#finished + 1] = g.fn
						g.fn = nil
					end
				end
			end

			local ok, err = pcall(apply, st)
			if not ok then
				st.dead = true
				Report("animating ." .. tostring(st.prop), err)
			end
		end

		if not st.dead then
			w = w + 1
			States[w] = st
		end
	end

	local total = #States
	for j = n + 1, total do
		w = w + 1
		States[w] = States[j]
	end
	for j = w + 1, total do States[j] = nil end

	if finished then
		for _, fn in ipairs(finished) do Spawn(fn) end
	end
end

local MOTION = { Position = true, Size = true, Rotation = true, Scale = true }

local function Spring(obj, props, preset, done)
	if type(preset) == "string" then preset = Presets[preset] end
	preset = preset or Presets.Snappy
	if props.TextColor3 ~= nil and Palette.Dyed[obj] then props = Palette.Toned(Palette.Dyed[obj], props) end

	if next(Sealed) and typeof(obj) == "Instance" then
		for r in pairs(Sealed) do
			if obj == r or obj:IsDescendantOf(r) then
				local keep = {}
				for prop, target in pairs(props) do
					if not (type(prop) == "string" and prop:find("Transparency")) then keep[prop] = target end
				end
				props = keep
				break
			end
		end
	end

	if Settings.Performance == "Low" and props.A ~= nil and typeof(obj) ~= "Instance" and (tonumber(obj.N) or 0) > 80 then
		local m = Index[obj]
		for prop, target in pairs(props) do
			if m and m[prop] then
				m[prop].dead = true
				m[prop] = nil
			end
			obj[prop] = target
		end
		if done then Spawn(done) end
		return
	end

	local count = 0
	for _ in pairs(props) do count = count + 1 end
	if count == 0 then
		if done then Spawn(done) end
		return
	end
	local group = done and { n = count, fn = done }

	local m = Index[obj]
	if not m then
		m = {}
		Index[obj] = m
	end

	for prop, target in pairs(props) do
		local st = m[prop]
		local goal, kind = pack(target)
		if not st or st.dead then
			local cur = pack(obj[prop])
			local vel = {}
			for i = 1, #cur do vel[i] = 0 end
			st = {
				obj = obj, prop = prop, kind = kind, x = cur, v = vel,
				inst = typeof(obj) == "Instance",
				tol = (kind == "n" and prop == "Scale") and TOL.s or TOL[kind],
				clamp = (type(prop) == "string" and prop:find("Transparency")) and 1
					or (prop == "Scale" and 2 or 0),
			}
			m[prop] = st
			States[#States + 1] = st
		end
		st.t = goal
		if Settings.ReduceMotion and MOTION[prop] then
			st.f, st.z = 40, 1
		else
			st.f, st.z = preset[1], preset[2]
		end
		st.group = group
	end
end

local function Snap(obj, props)
	local m = Index[obj]
	if props.TextColor3 ~= nil and Palette.Dyed[obj] then props = Palette.Toned(Palette.Dyed[obj], props) end
	for prop, val in pairs(props) do
		if m and m[prop] then
			m[prop].dead = true
			m[prop] = nil
		end
		obj[prop] = val
	end
end

local function Tween(inst, props, time, style, dir)
	local info = TweenInfo.new((time or 0.3) / Settings.AnimationSpeed, style or Enum.EasingStyle.Quint, dir or Enum.EasingDirection.Out)
	local t = TweenService:Create(inst, info, props)
	t:Play()
	return t
end

local function Proxy(init, onChange)
	local vals = {}
	for k, v in pairs(init) do vals[k] = v end
	local p = setmetatable({}, {
		__index = vals,
		__newindex = function(_, k, v)
			vals[k] = v
			onChange(vals)
		end,
	})
	onChange(vals)
	return p
end

local function GroupFade(roots, opt)
	opt = opt or {}
	local items, n, cur = {}, 0, 0
	local function add(o, p, lag)
		local v = o[p]
		if v >= 0.999 then return end
		n = n + 1
		items[n] = { o, p, v, v, lag, false }
	end
	local function walk(o, lag)
		if o:IsA("UIStroke") then
			add(o, "Transparency", lag)
			return
		end
		if not o:IsA("GuiObject") or (opt.Visible and not o.Visible) then return end
		add(o, "BackgroundTransparency", lag)
		if o:IsA("CanvasGroup") then
			add(o, "GroupTransparency", lag)
			return
		end
		if o:IsA("ImageLabel") or o:IsA("ImageButton") then add(o, "ImageTransparency", lag) end
		if o:IsA("TextLabel") or o:IsA("TextButton") or o:IsA("TextBox") then add(o, "TextTransparency", lag) end
		if o:IsA("ScrollingFrame") then add(o, "ScrollBarImageTransparency", lag) end
		for _, ch in ipairs(o:GetChildren()) do walk(ch, lag) end
	end
	local function collect()
		items, n = {}, 0
		local list = type(roots) == "function" and roots() or roots
		local stagger = opt.Stagger or 0
		for i, r in ipairs(list) do walk(r, math.min((i - 1) * stagger, 1.5)) end
	end
	local function write(a)
		if cur <= 0.0001 and a > 0.0001 then collect() end
		for i = 1, n do
			local it = items[i]
			if not it[6] then
				local o, p = it[1], it[2]
				local now = o[p]
				if now ~= it[4] and math.abs(now - it[4]) > 0.0001 then
					it[6] = true
				else
					local t = it[5] > 0 and math.min(1, a * (1 + it[5])) or a
					local base = it[3]
					local val = base + (1 - base) * t
					o[p] = val
					it[4] = val
				end
			end
		end
		cur = a
	end
	return setmetatable({}, {
		__index = function(_, k)
			if k == "A" then return cur end
			if k == "Roots" then return roots end
			if k == "N" then
				if cur <= 0.0001 then collect() end
				return n
			end
			return nil
		end,
		__newindex = function(_, k, v) if k == "A" then write(math.clamp(v, 0, 1)) end end,
	})
end

local function Halt(root)
	local function inside(o)
		return typeof(o) == "Instance" and (o == root or o:IsDescendantOf(root))
	end
	for _, st in ipairs(States) do
		if not st.dead then
			local o, hit = st.obj, false
			if st.inst then
				hit = type(st.prop) == "string" and st.prop:find("Transparency") ~= nil and inside(o)
			elseif st.prop == "A" then
				local list = o.Roots
				if type(list) == "function" then
					local ok, got = pcall(list)
					list = ok and got or nil
				end
				if type(list) == "table" then
					for _, r in ipairs(list) do
						if inside(r) then hit = true; break end
					end
				end
			end
			if hit then
				st.dead = true
				local m = Index[o]
				if m and m[st.prop] == st then m[st.prop] = nil end
			end
		end
	end
end

local heartbeat = RunService.Heartbeat:Connect(Guard(function(dt)
	local ok, err = xpcall(step, debug.traceback, dt)
	if not ok then Report("animation step", err) end
	for fn in pairs(Tickers) do
		local ok2, err2 = xpcall(fn, debug.traceback, dt)
		if not ok2 then
			Tickers[fn] = nil
			Report("ambient animation", err2)
		end
	end
end))

Library.Spring = Spring
Library.Snap = Snap

local Bindings, Reactors = {}, {}

local function bind(inst, prop, key)
	if prop == "TextColor3" then Palette.Keys[inst] = key end
	inst[prop] = Theme[key]
	Bindings[#Bindings + 1] = { inst, prop, key }
end

local function react(owner, fn)
	fn()
	Reactors[#Reactors + 1] = { owner, fn }
end

function Palette.Ramp(a, b, loop)
	local show = Palette.Show
	local one, mid, two = show.A, show.M, show.B
	if a then one = one:Lerp(WHITE, a) end
	if a or b then mid = mid:Lerp(WHITE, ((a or 0) + (b or 0)) / 2) end
	if b then two = two:Lerp(WHITE, b) end
	if loop then return ColorSequence.new({ ckp(0, two), ckp(0.25, mid), ckp(0.5, one), ckp(0.75, mid), ckp(1, two) }) end
	return ColorSequence.new({ ckp(0, one), ckp(0.5, mid), ckp(1, two) })
end
function Palette.Watch(owner, fn)
	fn(Palette.Show)
	Palette.Watching[#Palette.Watching + 1] = { owner, fn }
end
function Palette.Paint(g, a, b, loop)
	Palette.Watch(g, function() g.Color = Palette.Ramp(a, b, loop) end)
end
Palette.Show = Proxy(Palette.Goal(), function() Palette.Dirty = true end)
Tickers[function()
	if not Palette.Dirty then return end
	Palette.Dirty = false
	for _, w in ipairs(Palette.Watching) do
		if w[1].Parent then w[2](Palette.Show) end
	end
end] = true

local function prune(list)
	local j = 0
	for i = 1, #list do
		local e = list[i]
		local gone = e[1].Parent == nil
		if not (gone and e.out) then
			e.out = gone or nil
			j = j + 1
			list[j] = e
		end
	end
	for i = #list, j + 1, -1 do list[i] = nil end
end

do
	local waited = 0
	Tickers[function(dt)
		waited = waited + dt
		if waited < 15 then return end
		waited = 0
		prune(Bindings)
		prune(Reactors)
		prune(Palette.Watching)
		prune(Palette.Inks)
	end] = true
end

function Library:SetTheme(t)
	local named = type(t) == "string"
	if named then
		local name = t
		t = Library.Themes[name]
		if not t then
			Report("SetTheme", "no theme named '" .. name .. "'")
			return
		end
		Settings.Theme = name
		Palette.Named = {}
	end
	if type(t) ~= "table" then return end
	if t.Reset then Palette.User = {} end
	local into = named and Palette.Named or Palette.User
	for k, v in pairs(t) do
		local kind = typeof(v)
		if k == "Backdrop" or k == "Glow" then
			local list, fine = kind == "Color3" and { v } or v, kind == "Color3" or kind == "table"
			for _, c in ipairs(fine and list or {}) do fine = fine and typeof(c) == "Color3" end
			if v == false then into[k] = {} elseif fine and #list > 0 then into[k] = list else Report("SetTheme", "'" .. k .. "' needs a Color3, a list of them or false") end
		elseif k == "GlowPower" or k == "BackdropAngle" or k == "Depth" then
			if kind == "number" then into[k] = k == "GlowPower" and math.clamp(v, 0, 3) or v else Report("SetTheme", "'" .. k .. "' needs a number") end
		elseif kind == "Color3" then
			if Base[k] or k == "Shade" then into[k] = v else Theme[k] = v end
		elseif k ~= "Reset" then
			Report("SetTheme", "'" .. tostring(k) .. "' needs a Color3")
		end
	end
	if (t.Accent or t.Accent2) and not t.AccentMid then Theme.AccentMid = nil end
	Palette.Derive()
	if #Palette.Watching == 0 then Snap(Palette.Show, Palette.Goal()) else Spring(Palette.Show, Palette.Goal(), Presets.Gentle) end

	for i = #Bindings, 1, -1 do
		local b = Bindings[i]
		if b[1]:IsDescendantOf(game) then
			Spring(b[1], { [b[2]] = Theme[b[3]] }, Presets.Gentle)
		else
			table.remove(Bindings, i)
		end
	end
	for i = #Reactors, 1, -1 do
		local r = Reactors[i]
		if r[1]:IsDescendantOf(game) then
			r[2]()
		else
			table.remove(Reactors, i)
		end
	end
end

local function New(class, props, kids)
	props = props or {}
	local inst = Instance.new(class)
	local isText = false

	if inst:IsA("GuiObject") then
		inst.BorderSizePixel = 0
		if inst:IsA("TextLabel") or inst:IsA("TextButton") or inst:IsA("TextBox") then
			isText = true
			inst.BackgroundTransparency = 1
			inst.FontFace = Fonts.Medium
			inst.TextSize = 14
		end
		if inst:IsA("GuiButton") then inst.AutoButtonColor = false end
	end

	local parent, binds
	for k, v in pairs(props) do
		if k == "Parent" then
			parent = v
		elseif k == "Bind" then
			binds = v
		else
			inst[k] = v
		end
	end

	if isText and Settings.TextScale ~= 1 then
		inst.TextSize = math.max(1, math.floor(inst.TextSize * Settings.TextScale + 0.5))
	end
	if isText and props.TextColor3 == nil and not (binds and binds.TextColor3) then
		bind(inst, "TextColor3", "Text")
	end
	if binds then
		for p, key in pairs(binds) do bind(inst, p, key) end
	end
	if kids then
		for _, c in ipairs(kids) do c.Parent = inst end
	end
	inst.Parent = parent
	return inst
end

local function NonInteract(obj)
	pcall(function() obj.Interactable = false end)
	return obj
end

local function Clip(lbl, room)
	local n = utf8.len(lbl.Text) or #lbl.Text
	lbl.TextTruncate = n * lbl.TextSize * 0.62 > room * 0.8 and Enum.TextTruncate.AtEnd or Enum.TextTruncate.None
	return lbl
end

local function Corner(parent, r)
	local radius = (r == "full") and UDim.new(1, 0) or UDim.new(0, math.floor(r * Settings.Roundness + 0.5))
	return New("UICorner", { CornerRadius = radius, Parent = parent })
end

local function Pad(parent, l, t, r, b)
	return New("UIPadding", {
		PaddingLeft = UDim.new(0, l), PaddingTop = UDim.new(0, t),
		PaddingRight = UDim.new(0, r or l), PaddingBottom = UDim.new(0, b or t),
		Parent = parent,
	})
end

local function List(parent, padding, horizontal)
	return New("UIListLayout", {
		Padding = UDim.new(0, padding or 0), SortOrder = Enum.SortOrder.LayoutOrder,
		FillDirection = horizontal and Enum.FillDirection.Horizontal or Enum.FillDirection.Vertical,
		Parent = parent,
	})
end

local function Shade(obj, amount)
	if Settings.Performance == "Low" then return nil end
	local d = 1 - (amount or 0.14)
	return New("UIGradient", { Rotation = 90, Color = ColorSequence.new(WHITE, Color3.new(d, d, d)), Parent = obj })
end

local function Rim(parent, top, bottom, base)
	if Settings.Performance == "Low" then
		return New("UIStroke", {
			Thickness = 1, Transparency = base or 0, ApplyStrokeMode = Enum.ApplyStrokeMode.Border, Bind = { Color = "Stroke" }, Parent = parent,
		})
	end
	local s = New("UIStroke", {
		Color = WHITE, Thickness = 1, Transparency = base or 0,
		ApplyStrokeMode = Enum.ApplyStrokeMode.Border, Parent = parent,
	})
	New("UIGradient", {
		Rotation = 90,
		Transparency = NumberSequence.new({ nkp(0, top or 0.82), nkp(0.4, ((top or 0.82) + (bottom or 0.94)) / 2), nkp(1, bottom or 0.94) }),
		Parent = s,
	})
	return s
end

local function AccentGradient(parent, rotation)
	local g = New("UIGradient", { Rotation = rotation or 0, Parent = parent })
	Palette.Paint(g)
	return g
end

function Palette.Swatch(parent, look)
	local one, two = look.Accent or Theme.Accent, look.Accent2 or look.Accent or Theme.Accent2
	local back = New("Frame", {
		Name = "Swatch", AnchorPoint = Vector2.new(1, 0.5), Position = UDim2.new(1, -10, 0.5, 0), Size = UDim2.fromOffset(44, 14),
		BackgroundColor3 = (look.Backdrop and look.Backdrop[1] or look.Background or Base.Raised):Lerp(WHITE, 0.1), Parent = parent,
	})
	NonInteract(back)
	Corner(back, "full")
	New("UIStroke", { Thickness = 1, Color = WHITE, Transparency = 0.82, Parent = back })
	local line = New("Frame", {
		AnchorPoint = Vector2.new(0.5, 0.5), Position = UDim2.fromScale(0.5, 0.5), Size = UDim2.new(1, -10, 0, 6), BackgroundColor3 = WHITE, Parent = back,
	})
	Corner(line, "full")
	New("UIGradient", { Color = ColorSequence.new({ ckp(0, one), ckp(0.5, look.AccentMid or one:Lerp(two, 0.5)), ckp(1, two) }), Parent = line })
end

local function resolveColor(c)
	if type(c) == "function" then return c() end
	if type(c) == "string" then return Theme[c] end
	return c
end

local function Glow(parent, size, color, intensity, layers, fadeable)
	layers = layers or 18
	if Settings.Performance == "Low" then
		layers = 0
	elseif Lite() then
		layers = math.min(layers, math.max(math.ceil(layers / 2), math.ceil((intensity or 0.3) / 0.028)))
	elseif size >= 300 then
		layers = math.ceil(layers * 1.5)
	end
	local holder = New(fadeable and "CanvasGroup" or "Frame", {
		Size = UDim2.fromOffset(size, size), AnchorPoint = Vector2.new(0.5, 0.5),
		Position = UDim2.fromScale(0.5, 0.5), BackgroundTransparency = 1, Parent = parent,
	})
	NonInteract(holder)
	local peak = intensity or 0.3
	local function ring(i) return i <= 0 and 0 or 1 - (1 - i / layers) ^ 0.8 end
	local frames, base, outside = {}, {}, 1
	for i = layers, 1, -1 do
		local r = ring(i - 1)
		local through = 1 - peak * (1 - r) * (1 - r)
		local t = math.min(through / outside, 1)
		outside = through
		local s = ring(i)
		local f = New("Frame", {
			Size = UDim2.fromScale(s, s), AnchorPoint = Vector2.new(0.5, 0.5), Position = UDim2.fromScale(0.5, 0.5),
			BackgroundTransparency = t, Parent = holder,
		})
		NonInteract(f)
		Corner(f, "full")
		frames[i], base[i] = f, t
	end
	react(holder, function()
		if Settings.Performance == "Low" then
			for _, f in ipairs(frames) do f:Destroy() end
			frames, base = {}, {}
			return
		end
		local c = resolveColor(color)
		for _, f in ipairs(frames) do f.BackgroundColor3 = c end
	end)
	local fade = Proxy({ A = 0, Roots = { holder } }, function(v)
		for i, f in ipairs(frames) do f.BackgroundTransparency = base[i] + (1 - base[i]) * v.A end
	end)
	return holder, fade
end

local function SoftShadow(parent, target, radius, drop, strength, spread)
	local n = Settings.Performance == "Low" and 0 or Lite() and 14 or 28
	spread = spread or 44
	local holder = New("Frame", {
		AnchorPoint = Vector2.new(0.5, 0.5), BackgroundTransparency = 1, ZIndex = target.ZIndex - 1, Parent = parent,
	})
	NonInteract(holder)
	local alpha = 1 - (strength or 0.3) / n
	for i = 1, n do
		local e = math.floor(spread * (i / n) ^ 2 + 0.5)
		local f = New("Frame", {
			AnchorPoint = Vector2.new(0.5, 0.5), Position = UDim2.fromScale(0.5, 0.5), Size = UDim2.new(1, e * 2, 1, e * 2),
			BackgroundColor3 = BLACK, BackgroundTransparency = alpha, Parent = holder,
		})
		NonInteract(f)
		Corner(f, radius + e)
	end
	local function follow()
		local s = target.AbsoluteSize
		holder.Size = UDim2.fromOffset(s.X, s.Y)
		holder.Position = target.Position + UDim2.fromOffset(0, drop or 0)
	end
	follow()
	target:GetPropertyChangedSignal("AbsoluteSize"):Connect(Guard(follow))
	target:GetPropertyChangedSignal("Position"):Connect(Guard(follow))
	react(holder, function()
		if Settings.Performance ~= "Low" then return end
		for _, f in ipairs(holder:GetChildren()) do f.Visible = false end
	end)
	return holder
end

local mountRoot

function Library.IsDrawn(gui, frames)
	local probe = Instance.new("Frame")
	probe.BackgroundTransparency = 1
	probe.Size = UDim2.fromScale(1, 1)
	probe.Parent = gui
	local drawn = probe.AbsoluteSize.X > 0
	local i = 0
	while not drawn and i < (frames or 6) do
		RunService.Heartbeat:Wait()
		drawn = probe.AbsoluteSize.X > 0
		i = i + 1
	end
	probe:Destroy()
	return drawn
end

local function insideAnotherGui(container)
	local ok, nested = pcall(function()
		local p = container
		while p do
			if p:IsA("LayerCollector") then return true end
			p = p.Parent
		end
		return false
	end)
	return ok and nested
end

local function mountCandidates()
	local list = {}
	if gethui then
		local ok, h = pcall(gethui)
		if ok and typeof(h) == "Instance" then table.insert(list, { "gethui", h }) end
	end
	local ok, core = pcall(function() return game:GetService("CoreGui") end)
	if ok and core then table.insert(list, { "CoreGui", core }) end
	local pg = LocalPlayer:FindFirstChildOfClass("PlayerGui") or LocalPlayer:WaitForChild("PlayerGui", 10)
	if pg then table.insert(list, { "PlayerGui", pg }) end
	return list
end

local function Mount(gui)
	pcall(function()
		if syn and syn.protect_gui then syn.protect_gui(gui) end
	end)
	if mountRoot and pcall(function() gui.Parent = mountRoot end) then return end

	local canWait = coroutine.isyieldable()
	local list = mountCandidates()
	for i, c in ipairs(list) do
		local name, container = c[1], c[2]
		local last = i == #list
		if not insideAnotherGui(container) or last then
			local placed = pcall(function() gui.Parent = container end)
			if placed and (last or not canWait or Library.IsDrawn(gui)) then
				mountRoot = container
				Library.MountedIn = name
				return
			end
			pcall(function() gui.Parent = nil end)
		end
	end
	Report("placing the menu on screen", "no container accepted the menu (tried: gethui, CoreGui, PlayerGui)")
end

local function IsPointer(input)
	return input.UserInputType == Enum.UserInputType.MouseButton1
		or input.UserInputType == Enum.UserInputType.Touch
end

local Press = { moved = false, far = false, frame = 0, time = 0, seen = setmetatable({}, { __mode = "k" }), wait = setmetatable({}, { __mode = "k" }) }
local ElementDrag = 0
Tickers[function(dt) Press.frame, Press.time = Press.frame + 1, Press.time + dt end] = true
local pressConns = {
	UserInputService.InputBegan:Connect(Guard(function(input)
		if not IsPointer(input) then return end
		Press.input, Press.moved, Press.far = input, false, false
		Press.start = Vector2.new(input.Position.X, input.Position.Y)
		Press.seen[input] = { frame = Press.frame, at = Press.start }
		local go = Press.wait[input]
		if go then
			Press.wait[input] = nil
			go()
		end
	end)),
	UserInputService.InputChanged:Connect(Guard(function(i)
		local held = Press.input
		if not held or Press.far then return end
		local touch = held.UserInputType == Enum.UserInputType.Touch
		if touch and i ~= held then return end
		if not touch and i.UserInputType ~= Enum.UserInputType.MouseMovement then return end
		local d = Vector2.new(i.Position.X - Press.start.X, i.Position.Y - Press.start.Y).Magnitude
		if d > (touch and 10 or 6) then Press.moved = true end
		if d >= (touch and 24 or 6) then Press.far = true end
	end)),
	UserInputService.InputEnded:Connect(Guard(function(i)
		local held = Press.input
		if held and (i == held or (IsPointer(i) and i.UserInputType == held.UserInputType)) then Press.input = nil end
		Press.seen[i], Press.wait[i] = nil, nil
	end)),
}
local function Tap(fn)
	return function(...)
		if Press.moved then return end
		return fn(...)
	end
end

local LockedRoots = setmetatable({}, { __mode = "k" })
local function UnderLock(node)
	while node do
		if LockedRoots[node] then return true end
		node = node.Parent
	end
	return false
end

local function Dragger(obj, onBegin, onMove, onEnd)
	obj.InputBegan:Connect(Guard(function(input)
		if not IsPointer(input) or UnderLock(obj) then return end
		ElementDrag = ElementDrag + 1
		onBegin(input.Position, input)
		onMove(input.Position)
		local touch = input.UserInputType == Enum.UserInputType.Touch
		local function same(i)
			if touch then return i == input end
			return i.UserInputType == Enum.UserInputType.MouseMovement or i.UserInputType == Enum.UserInputType.MouseButton1
		end
		local mc, ec
		mc = UserInputService.InputChanged:Connect(Guard(function(i)
			if same(i) then onMove(i.Position) end
		end))
		ec = UserInputService.InputEnded:Connect(Guard(function(i)
			if same(i) and i.UserInputType ~= Enum.UserInputType.MouseMovement then
				ElementDrag = math.max(0, ElementDrag - 1)
				mc:Disconnect()
				ec:Disconnect()
				onEnd()
			end
		end))
	end))
end

local function Ripple(button, input)
	if not Settings.Effects.Ripples then return end
	local rel = input.Position - Vector3.new(button.AbsolutePosition.X, button.AbsolutePosition.Y, 0)
	local maxDim = math.max(button.AbsoluteSize.X, button.AbsoluteSize.Y) * 2.2
	local r = New("Frame", {
		AnchorPoint = Vector2.new(0.5, 0.5), Position = UDim2.fromOffset(rel.X, rel.Y), Size = UDim2.fromOffset(6, 6),
		BackgroundColor3 = Theme.Accent:Lerp(WHITE, 0.2), BackgroundTransparency = 0.8, ZIndex = 4, Parent = button,
	})
	NonInteract(r)
	Corner(r, "full")
	Tween(r, { Size = UDim2.fromOffset(maxDim, maxDim), BackgroundTransparency = 1 }, 0.8, Enum.EasingStyle.Quint)
	Delay(0.85, function() r:Destroy() end)
end

local IS_TOUCH = UserInputService.TouchEnabled and not UserInputService.KeyboardEnabled
Library.IsMobile = Handheld()

local function versionText(v)
	if not v then return "" end
	return v:match("^%d") and "v" .. v or v
end

local function DetectExecutor()
	local name, version
	pcall(function()
		if identifyexecutor then name, version = identifyexecutor() end
	end)
	if not name then
		pcall(function()
			if getexecutorname then name = getexecutorname() end
		end)
	end
	if not name then
		local env = (getgenv and getgenv()) or _G
		local known = {
			{ "syn", "Synapse X" }, { "KRNL_LOADED", "Krnl" }, { "fluxus", "Fluxus" },
			{ "is_sirhurt_closure", "SirHurt" }, { "pebc_execute", "ProtoSmasher" }, { "secure_load", "Sentinel" },
		}
		for _, k in ipairs(known) do
			local ok, v = pcall(function() return env[k[1]] end)
			if ok and v ~= nil then name = k[2]; break end
		end
	end
	if not name and RunService:IsStudio() then name = "Roblox Studio" end
	if version ~= nil then
		version = tostring(version):gsub("^%s+", ""):gsub("%s+$", ""):gsub("^[Vv][Ee][Rr][Ss][Ii][Oo][Nn]%s*", ""):gsub("^[Vv]%.?%s*(%d)", "%1")
		if version == "" then version = nil end
	end
	return { Name = name and tostring(name) or "Unknown", Version = version }
end
Library.Executor = DetectExecutor()

local function OnHover(obj, enter, leave)
	if IS_TOUCH then
		obj.InputBegan:Connect(Guard(function(i)
			if i.UserInputType == Enum.UserInputType.Touch and enter then enter() end
		end))
		obj.InputEnded:Connect(Guard(function(i)
			if i.UserInputType == Enum.UserInputType.Touch and leave then leave() end
		end))
	else
		if enter then obj.MouseEnter:Connect(Guard(enter, "hover")) end
		if leave then obj.MouseLeave:Connect(Guard(leave, "hover")) end
	end
end

local Extra = {}

function Extra.Slop(input) return input.UserInputType == Enum.UserInputType.Touch and 24 or 6 end

function Extra.Covered(p)
	for _, w in ipairs(Library.Windows) do
		if w._covers and w._covers(p) then return true end
	end
	return false
end

function Extra.HudTap(fn)
	return function(...)
		if Press.far or Press.start and Extra.Covered(Press.start) then return end
		return fn(...)
	end
end

function Extra.Began(input, go)
	local state = input.UserInputState
	if state == nil or state == Enum.UserInputState.Begin then
		go()
		return
	end
	local seen = Press.seen[input]
	if not seen then
		Press.wait[input] = go
		return
	end
	local d = Vector2.new(input.Position.X - seen.at.X, input.Position.Y - seen.at.Y)
	if Press.frame - seen.frame <= 3 and d.Magnitude < Extra.Slop(input) then go() end
end

function Extra.Lost(t)
	local ok, state = pcall(function() return t.input.UserInputState end)
	local over = ok and (state == Enum.UserInputState.End or state == Enum.UserInputState.Cancel)
	if not over and t.input.UserInputType == Enum.UserInputType.MouseButton1 then
		local ok2, down = pcall(function() return UserInputService:IsMouseButtonPressed(Enum.UserInputType.MouseButton1) end)
		over = ok2 and down == false
	end
	if not over then
		t.gone = nil
		return false, false
	end
	t.gone = t.gone or Press.time
	return Press.time - t.gone > 0.15, state == Enum.UserInputState.End
end

function Extra.Taps(add)
	local live, watch, out = {}, nil, {}
	local function stop(n, good)
		local t = table.remove(live, n)
		if #live == 0 then Tickers[watch] = nil end
		t.on.Up(t, good and not t.moved)
	end
	watch = function()
		for n = #live, 1, -1 do
			if live[n] then
				local lost, good = Extra.Lost(live[n])
				if lost then stop(n, good) end
			end
		end
	end
	function out.Has(input)
		for _, t in ipairs(live) do if t.input == input then return true end end
		return false
	end
	function out.Clear()
		for n = #live, 1, -1 do if live[n] then stop(n, false) end end
	end
	function out.Watch(obj, on)
		local function begin(input)
			if out.Has(input) then return end
			for n = #live, 1, -1 do
				if live[n] and live[n].input.UserInputType ~= Enum.UserInputType.Touch and input.UserInputType ~= Enum.UserInputType.Touch then stop(n, false) end
			end
			local t = { on = on, input = input, x = input.Position.X, y = input.Position.Y, moved = false, at = Press.time, gone = nil }
			if on.Down(t) == false then return end
			live[#live + 1] = t
			Tickers[watch] = true
		end
		obj.InputBegan:Connect(Guard(function(input)
			if IsPointer(input) and not Extra.Covered(input.Position) then Extra.Began(input, function() begin(input) end) end
		end))
	end
	add(UserInputService.InputChanged:Connect(Guard(function(i)
		for _, t in ipairs(live) do
			local touch = t.input.UserInputType == Enum.UserInputType.Touch
			if not t.moved and (touch and i == t.input or not touch and i.UserInputType == Enum.UserInputType.MouseMovement) then
				local dx, dy, far = i.Position.X - t.x, i.Position.Y - t.y, Extra.Slop(t.input)
				if dx * dx + dy * dy >= far * far and t.on.Move(t) ~= false then t.moved = true end
			end
		end
	end)))
	add(UserInputService.InputEnded:Connect(Guard(function(i)
		for n = #live, 1, -1 do
			local t = live[n]
			if t and (i == t.input or t.input.UserInputType == Enum.UserInputType.MouseButton1 and i.UserInputType == Enum.UserInputType.MouseButton1) then
				stop(n, i.UserInputState == nil or i.UserInputState ~= Enum.UserInputState.Cancel)
			end
		end
	end)))
	pcall(function() add(UserInputService.WindowFocusReleased:Connect(Guard(out.Clear))) end)
	return out
end

function Extra.Repaint()
	for _, r in ipairs(table.move(Reactors, 1, #Reactors, 1, {})) do
		if r[1]:IsDescendantOf(game) then r[2]() end
	end
end
local DRAW = { 13, 1 }

local function Logo(parent, S)
	local function r(x) return math.floor(x + 0.5) end

	local tile = New("Frame", {
		Size = UDim2.fromOffset(S, S), AnchorPoint = Vector2.new(0.5, 0.5), Position = UDim2.fromScale(0.5, 0.5),
		Bind = { BackgroundColor3 = "Background" }, Parent = parent,
	})
	Corner(tile, r(S * 0.3))
	Shade(tile, 0.35)
	local rim = New("UIStroke", { Thickness = math.max(1, S / 34), Color = WHITE, ApplyStrokeMode = Enum.ApplyStrokeMode.Border, Parent = tile })
	local rimG = New("UIGradient", {
		Rotation = 45, Transparency = NumberSequence.new({ nkp(0, 0.05), nkp(0.5, 0.72), nkp(1, 0.2) }), Parent = rim,
	})
	Palette.Paint(rimG, 0.25)
	local under = Glow(tile, 2 * r(S * 0.55), "Accent", 0.16, 10)
	under.Position = UDim2.fromScale(0.5, 0.62)

	local mark = New("Frame", { Size = UDim2.fromScale(1, 1), BackgroundTransparency = 1, Parent = tile })
	NonInteract(mark)

	local w = math.max(2, r(S * 0.125))
	local h = r(S * 0.46)
	local function onGrid(x) return r(x - w / 2) + w / 2 end
	local lx, rx = onGrid(S * 0.335), onGrid(S * 0.665)
	local top = r((S - h) / 2)
	local bot = top + h
	local sx, sy, ex, ey = lx, top + w / 2, rx, bot - w / 2
	local dx, dy = ex - sx, ey - sy
	local L = math.sqrt(dx * dx + dy * dy)
	local ux, uy = dx / L, dy / L

	local function strokeBar(rot)
		local f = New("Frame", { AnchorPoint = Vector2.new(0.5, 0.5), BackgroundColor3 = WHITE, Rotation = rot or 0, Parent = mark })
		Corner(f, "full")
		local g = New("UIGradient", { Rotation = 55 - (rot or 0), Parent = f })
		Palette.Paint(g, 0.4, 0.12)
		return f
	end
	local left = strokeBar()
	local diag = strokeBar(math.deg(math.atan2(dy, dx)))
	local right = strokeBar()

	local function even(x) return math.max(2, 2 * r(x / 2)) end
	local gs = even(S * 0.32)
	local ray = even(S / 36)
	local core = math.max(4, even(S * 0.09))
	local glint = New("Frame", {
		Size = UDim2.fromOffset(gs, gs), AnchorPoint = Vector2.new(0.5, 0.5), Position = UDim2.fromOffset(r(S * 0.82), r(S * 0.19)),
		BackgroundTransparency = 1, Parent = mark,
	})
	local glintScale = New("UIScale", { Parent = glint })
	local halo = New("Frame", {
		Size = UDim2.fromOffset(core * 3, core * 3), AnchorPoint = Vector2.new(0.5, 0.5), Position = UDim2.fromScale(0.5, 0.5),
		BackgroundColor3 = WHITE, BackgroundTransparency = 0.82, Parent = glint,
	})
	Corner(halo, "full")
	local taper = NumberSequence.new({ nkp(0, 1), nkp(0.12, 0.7), nkp(0.32, 0.08), nkp(0.5, 0), nkp(0.68, 0.08), nkp(0.88, 0.7), nkp(1, 1) })
	local hRay = New("Frame", {
		Size = UDim2.new(1, 0, 0, ray), AnchorPoint = Vector2.new(0.5, 0.5), Position = UDim2.fromScale(0.5, 0.5),
		BackgroundColor3 = WHITE, Parent = glint,
	})
	New("UIGradient", { Transparency = taper, Parent = hRay })
	local vRay = New("Frame", {
		Size = UDim2.new(0, ray, 1, 0), AnchorPoint = Vector2.new(0.5, 0.5), Position = UDim2.fromScale(0.5, 0.5),
		BackgroundColor3 = WHITE, Parent = glint,
	})
	New("UIGradient", { Rotation = 90, Transparency = taper, Parent = vRay })
	local diamond = New("Frame", {
		Size = UDim2.fromOffset(core, core), AnchorPoint = Vector2.new(0.5, 0.5), Position = UDim2.fromScale(0.5, 0.5),
		Rotation = 45, BackgroundColor3 = WHITE, Parent = glint,
	})
	react(halo, function() halo.BackgroundColor3 = Theme.Accent:Lerp(WHITE, 0.55) end)

	local draw = Proxy({ A = 1, B = 1, C = 1 }, function(v)
		left.Visible = v.A > 0.02
		local la = math.max(w, h * v.A)
		left.Size = UDim2.fromOffset(w, la)
		left.Position = UDim2.fromOffset(lx, bot - la / 2)

		diag.Visible = v.B > 0.02
		diag.Size = UDim2.fromOffset(w + L * v.B, w)
		diag.Position = UDim2.fromOffset(sx + ux * L * v.B / 2, sy + uy * L * v.B / 2)

		right.Visible = v.C > 0.02
		local lc = math.max(w, h * v.C)
		right.Size = UDim2.fromOffset(w, lc)
		right.Position = UDim2.fromOffset(rx, bot - lc / 2)
	end)

	local logo = { Tile = tile, Mark = mark }
	function logo:Set(t)
		Snap(draw, { A = t, B = t, C = t })
		Snap(glintScale, { Scale = t > 0 and 1 or 0.001 })
	end
	function logo:Twinkle()
		Snap(glintScale, { Scale = 0.3 })
		Snap(diamond, { Rotation = -45 })
		Spring(glintScale, { Scale = 1 }, Presets.Pop)
		Spring(diamond, { Rotation = 45 }, Presets.Fluid)
	end
	logo.Beats = { 0, 0.16, 0.34, 0.55 }
	function logo:Stroke(i)
		local part = ({ "A", "B", "C" })[i]
		if part then
			Spring(draw, { [part] = 1 }, DRAW)
		else
			self:Twinkle()
		end
	end
	function logo:Draw(delay)
		self:Set(0)
		for i, t in ipairs(self.Beats) do
			Delay((delay or 0) + t, function() self:Stroke(i) end)
		end
	end
	function logo:Erase(i)
		local part = ({ false, "C", "B", "A" })[i]
		if part then
			Spring(draw, { [part] = 0 }, DRAW)
		elseif i == 1 then
			Spring(glintScale, { Scale = 0.001 }, Presets.Fast)
			Spring(diamond, { Rotation = 135 }, Presets.Smooth)
		end
	end
	return logo
end
Library.Logo = Logo

local function Wordmark(parent, text, size, tracking, font)
	local holder = New("Frame", {
		AutomaticSize = Enum.AutomaticSize.XY, Size = UDim2.new(), BackgroundTransparency = 1, Parent = parent,
	})
	List(holder, tracking or 0, true).VerticalAlignment = Enum.VerticalAlignment.Center
	local letters, i = {}, 0
	for _, code in utf8.codes(text) do
		i = i + 1
		letters[i] = { label = New("TextLabel", {
			Text = utf8.char(code), FontFace = font or Fonts.Heavy, TextSize = size,
			AutomaticSize = Enum.AutomaticSize.XY, Size = UDim2.new(), LayoutOrder = i, Parent = holder,
		}) }
	end
	return holder, letters
end

local IconData = {
	["accessibility"] = "10709751939",
	["activity"] = "10709752035",
	["air-vent"] = "10709752131",
	["airplay"] = "10709752254",
	["alarm-check"] = "10709752405",
	["alarm-clock"] = "10709752630",
	["alarm-clock-off"] = "10709752508",
	["alarm-minus"] = "10709752732",
	["alarm-plus"] = "10709752825",
	["album"] = "10709752906",
	["alert-circle"] = "10709752996",
	["alert-octagon"] = "10709753064",
	["alert-triangle"] = "10709753149",
	["align-center"] = "10709753570",
	["align-center-horizontal"] = "10709753272",
	["align-center-vertical"] = "10709753421",
	["align-end-horizontal"] = "10709753692",
	["align-end-vertical"] = "10709753808",
	["align-horizontal-distribute-start"] = "10709754118",
	["align-horizontal-justify-center"] = "10709754204",
	["align-horizontal-justify-end"] = "10709754317",
	["align-horizontal-justify-start"] = "10709754436",
	["align-horizontal-space-around"] = "10709754590",
	["align-horizontal-space-between"] = "10709754749",
	["align-justify"] = "10709759610",
	["align-left"] = "10709759764",
	["align-right"] = "10709759895",
	["align-start-horizontal"] = "10709760051",
	["align-start-vertical"] = "10709760244",
	["align-vertical-distribute-center"] = "10709760351",
	["align-vertical-distribute-end"] = "10709760434",
	["align-vertical-distribute-start"] = "10709760612",
	["align-vertical-justify-center"] = "10709760814",
	["align-vertical-justify-end"] = "10709761003",
	["align-vertical-justify-start"] = "10709761176",
	["align-vertical-space-around"] = "10709761324",
	["align-vertical-space-between"] = "10709761434",
	["anchor"] = "10709761530",
	["angry"] = "10709761629",
	["annoyed"] = "10709761722",
	["aperture"] = "10709761813",
	["apple"] = "10709761889",
	["archive"] = "10709762233",
	["archive-restore"] = "10709762058",
	["armchair"] = "10709762327",
	["arrow-big-left"] = "10709762574",
	["arrow-big-right"] = "10709762727",
	["arrow-big-up"] = "10709762879",
	["arrow-down"] = "10709767827",
	["arrow-down-circle"] = "10709763034",
	["arrow-down-left"] = "10709767656",
	["arrow-down-right"] = "10709767750",
	["arrow-left"] = "10709768114",
	["arrow-left-circle"] = "10709767936",
	["arrow-left-right"] = "10709768019",
	["arrow-right"] = "10709768347",
	["arrow-right-circle"] = "10709768226",
	["arrow-up"] = "10709768939",
	["arrow-up-circle"] = "10709768432",
	["arrow-up-down"] = "10709768538",
	["arrow-up-left"] = "10709768661",
	["arrow-up-right"] = "10709768787",
	["asterisk"] = "10709769095",
	["at-sign"] = "10709769286",
	["award"] = "10709769406",
	["axe"] = "10709769508",
	["axis-3d"] = "10709769598",
	["baby"] = "10709769732",
	["backpack"] = "10709769841",
	["baggage-claim"] = "10709769935",
	["banana"] = "10709770005",
	["banknote"] = "10709770178",
	["bar-chart"] = "10709773755",
	["bar-chart-2"] = "10709770317",
	["bar-chart-3"] = "10709770431",
	["bar-chart-4"] = "10709770560",
	["bar-chart-horizontal"] = "10709773669",
	["baseline"] = "10709773863",
	["bath"] = "10709773963",
	["battery"] = "10709774640",
	["battery-charging"] = "10709774068",
	["battery-full"] = "10709774206",
	["battery-low"] = "10709774370",
	["battery-medium"] = "10709774513",
	["beaker"] = "10709774756",
	["bed"] = "10709775036",
	["bed-double"] = "10709774864",
	["bed-single"] = "10709774968",
	["beer"] = "10709775167",
	["bell"] = "10709775704",
	["bell-minus"] = "10709775241",
	["bell-off"] = "10709775320",
	["bell-plus"] = "10709775448",
	["bell-ring"] = "10709775560",
	["bike"] = "10709775894",
	["binary"] = "10709776050",
	["bitcoin"] = "10709776126",
	["bluetooth"] = "10709776655",
	["bluetooth-connected"] = "10709776240",
	["bluetooth-off"] = "10709776344",
	["bluetooth-searching"] = "10709776501",
	["bomb"] = "10709781460",
	["bone"] = "10709781605",
	["book"] = "10709781824",
	["book-open"] = "10709781717",
	["bookmark"] = "10709782154",
	["bookmark-minus"] = "10709781919",
	["bookmark-plus"] = "10709782044",
	["bot"] = "10709782230",
	["box"] = "10709782497",
	["box-select"] = "10709782342",
	["boxes"] = "10709782582",
	["briefcase"] = "10709782662",
	["brush"] = "10709782758",
	["bug"] = "10709782845",
	["building"] = "10709783051",
	["building-2"] = "10709782939",
	["bus"] = "10709783137",
	["cake"] = "10709783217",
	["calculator"] = "10709783311",
	["calendar"] = "10709789505",
	["calendar-check"] = "10709783474",
	["calendar-check-2"] = "10709783392",
	["calendar-clock"] = "10709783577",
	["calendar-days"] = "10709783673",
	["calendar-heart"] = "10709783835",
	["calendar-minus"] = "10709783959",
	["calendar-off"] = "10709788784",
	["calendar-plus"] = "10709788937",
	["calendar-range"] = "10709789053",
	["calendar-search"] = "10709789200",
	["calendar-x"] = "10709789407",
	["calendar-x-2"] = "10709789329",
	["camera"] = "10709789686",
	["car"] = "10709789810",
	["carrot"] = "10709789960",
	["cast"] = "10709790097",
	["charge"] = "10709790202",
	["check"] = "10709790644",
	["check-circle"] = "10709790387",
	["check-circle-2"] = "10709790298",
	["check-square"] = "10709790537",
	["chef-hat"] = "10709790757",
	["cherry"] = "10709790875",
	["chevron-down"] = "10709790948",
	["chevron-first"] = "10709791015",
	["chevron-last"] = "10709791130",
	["chevron-left"] = "10709791281",
	["chevron-right"] = "10709791437",
	["chevron-up"] = "10709791523",
	["chevrons-down"] = "10709796864",
	["chevrons-down-up"] = "10709791632",
	["chevrons-left"] = "10709797151",
	["chevrons-left-right"] = "10709797006",
	["chevrons-right"] = "10709797382",
	["chevrons-right-left"] = "10709797274",
	["chevrons-up"] = "10709797622",
	["chevrons-up-down"] = "10709797508",
	["chrome"] = "10709797725",
	["circle"] = "10709798174",
	["circle-dot"] = "10709797837",
	["circle-ellipsis"] = "10709797985",
	["circle-slashed"] = "10709798100",
	["citrus"] = "10709798276",
	["clapperboard"] = "10709798350",
	["clipboard"] = "10709799288",
	["clipboard-check"] = "10709798443",
	["clipboard-copy"] = "10709798574",
	["clipboard-edit"] = "10709798682",
	["clipboard-list"] = "10709798792",
	["clipboard-signature"] = "10709798890",
	["clipboard-type"] = "10709798999",
	["clipboard-x"] = "10709799124",
	["clock"] = "10709805144",
	["clock-1"] = "10709799535",
	["clock-10"] = "10709799718",
	["clock-11"] = "10709799818",
	["clock-12"] = "10709799962",
	["clock-2"] = "10709803876",
	["clock-3"] = "10709803989",
	["clock-4"] = "10709804164",
	["clock-5"] = "10709804291",
	["clock-6"] = "10709804435",
	["clock-7"] = "10709804599",
	["clock-8"] = "10709804784",
	["clock-9"] = "10709804996",
	["cloud"] = "10709806740",
	["cloud-cog"] = "10709805262",
	["cloud-drizzle"] = "10709805371",
	["cloud-fog"] = "10709805477",
	["cloud-hail"] = "10709805596",
	["cloud-lightning"] = "10709805727",
	["cloud-moon"] = "10709805942",
	["cloud-moon-rain"] = "10709805838",
	["cloud-off"] = "10709806060",
	["cloud-rain"] = "10709806277",
	["cloud-rain-wind"] = "10709806166",
	["cloud-snow"] = "10709806374",
	["cloud-sun"] = "10709806631",
	["cloud-sun-rain"] = "10709806475",
	["cloudy"] = "10709806859",
	["clover"] = "10709806995",
	["code"] = "10709810463",
	["code-2"] = "10709807111",
	["codepen"] = "10709810534",
	["codesandbox"] = "10709810676",
	["coffee"] = "10709810814",
	["cog"] = "10709810948",
	["coins"] = "10709811110",
	["columns"] = "10709811261",
	["command"] = "10709811365",
	["compass"] = "10709811445",
	["component"] = "10709811595",
	["concierge-bell"] = "10709811706",
	["connection"] = "10747361219",
	["contact"] = "10709811834",
	["contrast"] = "10709811939",
	["cookie"] = "10709812067",
	["copy"] = "10709812159",
	["copyleft"] = "10709812251",
	["copyright"] = "10709812311",
	["corner-down-left"] = "10709812396",
	["corner-down-right"] = "10709812485",
	["corner-left-down"] = "10709812632",
	["corner-left-up"] = "10709812784",
	["corner-right-down"] = "10709812939",
	["corner-right-up"] = "10709813094",
	["corner-up-left"] = "10709813185",
	["corner-up-right"] = "10709813281",
	["cpu"] = "10709813383",
	["croissant"] = "10709818125",
	["crop"] = "10709818245",
	["cross"] = "10709818399",
	["crosshair"] = "10709818534",
	["crown"] = "10709818626",
	["cup-soda"] = "10709818763",
	["curly-braces"] = "10709818847",
	["currency"] = "10709818931",
	["database"] = "10709818996",
	["delete"] = "10709819059",
	["diamond"] = "10709819149",
	["dice-1"] = "10709819266",
	["dice-2"] = "10709819361",
	["dice-3"] = "10709819508",
	["dice-4"] = "10709819670",
	["dice-5"] = "10709819801",
	["dice-6"] = "10709819896",
	["dices"] = "10723343321",
	["diff"] = "10723343416",
	["disc"] = "10723343537",
	["divide"] = "10723343805",
	["divide-circle"] = "10723343636",
	["divide-square"] = "10723343737",
	["dollar-sign"] = "10723343958",
	["download"] = "10723344270",
	["download-cloud"] = "10723344088",
	["droplet"] = "10723344432",
	["droplets"] = "10734883356",
	["drumstick"] = "10723344737",
	["edit"] = "10734883598",
	["edit-2"] = "10723344885",
	["edit-3"] = "10723345088",
	["egg"] = "10723345518",
	["egg-fried"] = "10723345347",
	["electricity"] = "10723345749",
	["electricity-off"] = "10723345643",
	["equal"] = "10723345990",
	["equal-not"] = "10723345866",
	["eraser"] = "10723346158",
	["euro"] = "10723346372",
	["expand"] = "10723346553",
	["external-link"] = "10723346684",
	["eye"] = "10723346959",
	["eye-off"] = "10723346871",
	["factory"] = "10723347051",
	["fan"] = "10723354359",
	["fast-forward"] = "10723354521",
	["feather"] = "10723354671",
	["figma"] = "10723354801",
	["file"] = "10723374641",
	["file-archive"] = "10723354921",
	["file-audio"] = "10723355148",
	["file-audio-2"] = "10723355026",
	["file-axis-3d"] = "10723355272",
	["file-badge"] = "10723355622",
	["file-badge-2"] = "10723355451",
	["file-bar-chart"] = "10723355887",
	["file-bar-chart-2"] = "10723355746",
	["file-box"] = "10723355989",
	["file-check"] = "10723356210",
	["file-check-2"] = "10723356100",
	["file-clock"] = "10723356329",
	["file-code"] = "10723356507",
	["file-cog"] = "10723356830",
	["file-cog-2"] = "10723356676",
	["file-diff"] = "10723357039",
	["file-digit"] = "10723357151",
	["file-down"] = "10723357322",
	["file-edit"] = "10723357495",
	["file-heart"] = "10723357637",
	["file-image"] = "10723357790",
	["file-input"] = "10723357933",
	["file-json"] = "10723364435",
	["file-json-2"] = "10723364361",
	["file-key"] = "10723364605",
	["file-key-2"] = "10723364515",
	["file-line-chart"] = "10723364725",
	["file-lock"] = "10723364957",
	["file-lock-2"] = "10723364861",
	["file-minus"] = "10723365254",
	["file-minus-2"] = "10723365086",
	["file-output"] = "10723365457",
	["file-pie-chart"] = "10723365598",
	["file-plus"] = "10723365877",
	["file-plus-2"] = "10723365766",
	["file-question"] = "10723365987",
	["file-scan"] = "10723366167",
	["file-search"] = "10723366550",
	["file-search-2"] = "10723366340",
	["file-signature"] = "10723366741",
	["file-spreadsheet"] = "10723366962",
	["file-symlink"] = "10723367098",
	["file-terminal"] = "10723367244",
	["file-text"] = "10723367380",
	["file-type"] = "10723367606",
	["file-type-2"] = "10723367509",
	["file-up"] = "10723367734",
	["file-video"] = "10723373884",
	["file-video-2"] = "10723367834",
	["file-volume"] = "10723374172",
	["file-volume-2"] = "10723374030",
	["file-warning"] = "10723374276",
	["file-x"] = "10723374544",
	["file-x-2"] = "10723374378",
	["files"] = "10723374759",
	["film"] = "10723374981",
	["filter"] = "10723375128",
	["fingerprint"] = "10723375250",
	["flag"] = "10723375890",
	["flag-off"] = "10723375443",
	["flag-triangle-left"] = "10723375608",
	["flag-triangle-right"] = "10723375727",
	["flame"] = "10723376114",
	["flashlight"] = "10723376471",
	["flashlight-off"] = "10723376365",
	["flask-conical"] = "10734883986",
	["flask-round"] = "10723376614",
	["flip-horizontal"] = "10723376884",
	["flip-horizontal-2"] = "10723376745",
	["flip-vertical"] = "10723377138",
	["flip-vertical-2"] = "10723377026",
	["flower"] = "10747830374",
	["flower-2"] = "10723377305",
	["focus"] = "10723377537",
	["folder"] = "10723387563",
	["folder-archive"] = "10723384478",
	["folder-check"] = "10723384605",
	["folder-clock"] = "10723384731",
	["folder-closed"] = "10723384893",
	["folder-cog"] = "10723385213",
	["folder-cog-2"] = "10723385036",
	["folder-down"] = "10723385338",
	["folder-edit"] = "10723385445",
	["folder-heart"] = "10723385545",
	["folder-input"] = "10723385721",
	["folder-key"] = "10723385848",
	["folder-lock"] = "10723386005",
	["folder-minus"] = "10723386127",
	["folder-open"] = "10723386277",
	["folder-output"] = "10723386386",
	["folder-plus"] = "10723386531",
	["folder-search"] = "10723386787",
	["folder-search-2"] = "10723386674",
	["folder-symlink"] = "10723386930",
	["folder-tree"] = "10723387085",
	["folder-up"] = "10723387265",
	["folder-x"] = "10723387448",
	["folders"] = "10723387721",
	["form-input"] = "10723387841",
	["forward"] = "10723388016",
	["frame"] = "10723394389",
	["framer"] = "10723394565",
	["frown"] = "10723394681",
	["fuel"] = "10723394846",
	["function-square"] = "10723395041",
	["gamepad"] = "10723395457",
	["gamepad-2"] = "10723395215",
	["gauge"] = "10723395708",
	["gavel"] = "10723395896",
	["gem"] = "10723396000",
	["ghost"] = "10723396107",
	["gift"] = "10723396402",
	["gift-card"] = "10723396225",
	["git-branch"] = "10723396676",
	["git-branch-plus"] = "10723396542",
	["git-commit"] = "10723396812",
	["git-compare"] = "10723396954",
	["git-fork"] = "10723397049",
	["git-merge"] = "10723397165",
	["git-pull-request"] = "10723397431",
	["git-pull-request-closed"] = "10723397268",
	["git-pull-request-draft"] = "10734884302",
	["glass"] = "10723397788",
	["glass-2"] = "10723397529",
	["glass-water"] = "10723397678",
	["glasses"] = "10723397895",
	["globe"] = "10723404337",
	["globe-2"] = "10723398002",
	["grab"] = "10723404472",
	["graduation-cap"] = "10723404691",
	["grape"] = "10723404822",
	["grid"] = "10723404936",
	["grip-horizontal"] = "10723405089",
	["grip-vertical"] = "10723405236",
	["hammer"] = "10723405360",
	["hand"] = "10723405649",
	["hand-metal"] = "10723405508",
	["hard-drive"] = "10723405749",
	["hard-hat"] = "10723405859",
	["hash"] = "10723405975",
	["haze"] = "10723406078",
	["headphones"] = "10723406165",
	["heart"] = "10723406885",
	["heart-crack"] = "10723406299",
	["heart-handshake"] = "10723406480",
	["heart-off"] = "10723406662",
	["heart-pulse"] = "10723406795",
	["help-circle"] = "10723406988",
	["hexagon"] = "10723407092",
	["highlighter"] = "10723407192",
	["history"] = "10723407335",
	["home"] = "10723407389",
	["hourglass"] = "10723407498",
	["ice-cream"] = "10723414308",
	["image"] = "10723415040",
	["image-minus"] = "10723414487",
	["image-off"] = "10723414677",
	["image-plus"] = "10723414827",
	["import"] = "10723415205",
	["inbox"] = "10723415335",
	["indent"] = "10723415494",
	["indian-rupee"] = "10723415642",
	["infinity"] = "10723415766",
	["info"] = "10723415903",
	["inspect"] = "10723416057",
	["italic"] = "10723416195",
	["japanese-yen"] = "10723416363",
	["joystick"] = "10723416527",
	["key"] = "10723416652",
	["keyboard"] = "10723416765",
	["lamp"] = "10723417513",
	["lamp-ceiling"] = "10723416922",
	["lamp-desk"] = "10723417016",
	["lamp-floor"] = "10723417131",
	["lamp-wall-down"] = "10723417240",
	["lamp-wall-up"] = "10723417356",
	["landmark"] = "10723417608",
	["languages"] = "10723417703",
	["laptop"] = "10723423881",
	["laptop-2"] = "10723417797",
	["lasso"] = "10723424235",
	["lasso-select"] = "10723424058",
	["laugh"] = "10723424372",
	["layers"] = "10723424505",
	["layout"] = "10723425376",
	["layout-dashboard"] = "10723424646",
	["layout-grid"] = "10723424838",
	["layout-list"] = "10723424963",
	["layout-template"] = "10723425187",
	["leaf"] = "10723425539",
	["library"] = "10723425615",
	["life-buoy"] = "10723425685",
	["lightbulb"] = "10723425852",
	["lightbulb-off"] = "10723425762",
	["line-chart"] = "10723426393",
	["link"] = "10723426722",
	["link-2"] = "10723426595",
	["link-2-off"] = "10723426513",
	["list"] = "10723433811",
	["list-checks"] = "10734884548",
	["list-end"] = "10723426886",
	["list-minus"] = "10723426986",
	["list-music"] = "10723427081",
	["list-ordered"] = "10723427199",
	["list-plus"] = "10723427334",
	["list-start"] = "10723427494",
	["list-video"] = "10723427619",
	["list-x"] = "10723433655",
	["loader"] = "10723434070",
	["loader-2"] = "10723433935",
	["locate"] = "10723434557",
	["locate-fixed"] = "10723434236",
	["locate-off"] = "10723434379",
	["lock"] = "10723434711",
	["log-in"] = "10723434830",
	["log-out"] = "10723434906",
	["luggage"] = "10723434993",
	["magnet"] = "10723435069",
	["mail"] = "10734885430",
	["mail-check"] = "10723435182",
	["mail-minus"] = "10723435261",
	["mail-open"] = "10723435342",
	["mail-plus"] = "10723435443",
	["mail-question"] = "10723435515",
	["mail-search"] = "10734884739",
	["mail-warning"] = "10734885015",
	["mail-x"] = "10734885247",
	["mails"] = "10734885614",
	["map"] = "10734886202",
	["map-pin"] = "10734886004",
	["map-pin-off"] = "10734885803",
	["maximize"] = "10734886735",
	["maximize-2"] = "10734886496",
	["medal"] = "10734887072",
	["megaphone"] = "10734887454",
	["megaphone-off"] = "10734887311",
	["meh"] = "10734887603",
	["menu"] = "10734887784",
	["message-circle"] = "10734888000",
	["message-square"] = "10734888228",
	["mic"] = "10734888864",
	["mic-2"] = "10734888430",
	["mic-off"] = "10734888646",
	["microscope"] = "10734889106",
	["microwave"] = "10734895076",
	["milestone"] = "10734895310",
	["minimize"] = "10734895698",
	["minimize-2"] = "10734895530",
	["minus"] = "10734896206",
	["minus-circle"] = "10734895856",
	["minus-square"] = "10734896029",
	["monitor"] = "10734896881",
	["monitor-off"] = "10734896360",
	["monitor-speaker"] = "10734896512",
	["moon"] = "10734897102",
	["more-horizontal"] = "10734897250",
	["more-vertical"] = "10734897387",
	["mountain"] = "10734897956",
	["mountain-snow"] = "10734897665",
	["mouse"] = "10734898592",
	["mouse-pointer"] = "10734898476",
	["mouse-pointer-2"] = "10734898194",
	["mouse-pointer-click"] = "10734898355",
	["move"] = "10734900011",
	["move-3d"] = "10734898756",
	["move-diagonal"] = "10734899164",
	["move-diagonal-2"] = "10734898934",
	["move-horizontal"] = "10734899414",
	["move-vertical"] = "10734899821",
	["music"] = "10734905958",
	["music-2"] = "10734900215",
	["music-3"] = "10734905665",
	["music-4"] = "10734905823",
	["navigation"] = "10734906744",
	["navigation-2"] = "10734906332",
	["navigation-2-off"] = "10734906144",
	["navigation-off"] = "10734906580",
	["network"] = "10734906975",
	["newspaper"] = "10734907168",
	["octagon"] = "10734907361",
	["option"] = "10734907649",
	["outdent"] = "10734907933",
	["package"] = "10734909540",
	["package-2"] = "10734908151",
	["package-check"] = "10734908384",
	["package-minus"] = "10734908626",
	["package-open"] = "10734908793",
	["package-plus"] = "10734909016",
	["package-search"] = "10734909196",
	["package-x"] = "10734909375",
	["paint-bucket"] = "10734909847",
	["paintbrush"] = "10734910187",
	["paintbrush-2"] = "10734910030",
	["palette"] = "10734910430",
	["palmtree"] = "10734910680",
	["paperclip"] = "10734910927",
	["party-popper"] = "10734918735",
	["pause"] = "10734919336",
	["pause-circle"] = "10735024209",
	["pause-octagon"] = "10734919143",
	["pen-tool"] = "10734919503",
	["pencil"] = "10734919691",
	["percent"] = "10734919919",
	["person-standing"] = "10734920149",
	["phone"] = "10734921524",
	["phone-call"] = "10734920305",
	["phone-forwarded"] = "10734920508",
	["phone-incoming"] = "10734920694",
	["phone-missed"] = "10734920845",
	["phone-off"] = "10734921077",
	["phone-outgoing"] = "10734921288",
	["pie-chart"] = "10734921727",
	["piggy-bank"] = "10734921935",
	["pin"] = "10734922324",
	["pin-off"] = "10734922180",
	["pipette"] = "10734922497",
	["pizza"] = "10734922774",
	["plane"] = "10734922971",
	["play"] = "10734923549",
	["play-circle"] = "10734923214",
	["plus"] = "10734924532",
	["plus-circle"] = "10734923868",
	["plus-square"] = "10734924219",
	["podcast"] = "10734929553",
	["pointer"] = "10734929723",
	["pound-sterling"] = "10734929981",
	["power"] = "10734930466",
	["power-off"] = "10734930257",
	["printer"] = "10734930632",
	["puzzle"] = "10734930886",
	["quote"] = "10734931234",
	["radio"] = "10734931596",
	["radio-receiver"] = "10734931402",
	["rectangle-horizontal"] = "10734931777",
	["rectangle-vertical"] = "10734932081",
	["recycle"] = "10734932295",
	["redo"] = "10734932822",
	["redo-2"] = "10734932586",
	["refresh-ccw"] = "10734933056",
	["refresh-cw"] = "10734933222",
	["refrigerator"] = "10734933465",
	["regex"] = "10734933655",
	["repeat"] = "10734933966",
	["repeat-1"] = "10734933826",
	["reply"] = "10734934252",
	["reply-all"] = "10734934132",
	["rewind"] = "10734934347",
	["rocket"] = "10734934585",
	["rocking-chair"] = "10734939942",
	["rotate-3d"] = "10734940107",
	["rotate-ccw"] = "10734940376",
	["rotate-cw"] = "10734940654",
	["rss"] = "10734940825",
	["ruler"] = "10734941018",
	["russian-ruble"] = "10734941199",
	["sailboat"] = "10734941354",
	["save"] = "10734941499",
	["scale"] = "10734941912",
	["scale-3d"] = "10734941739",
	["scaling"] = "10734942072",
	["scan"] = "10734942565",
	["scan-face"] = "10734942198",
	["scan-line"] = "10734942351",
	["scissors"] = "10734942778",
	["screen-share"] = "10734943193",
	["screen-share-off"] = "10734942967",
	["scroll"] = "10734943448",
	["search"] = "10734943674",
	["send"] = "10734943902",
	["separator-horizontal"] = "10734944115",
	["separator-vertical"] = "10734944326",
	["server"] = "10734949856",
	["server-cog"] = "10734944444",
	["server-crash"] = "10734944554",
	["server-off"] = "10734944668",
	["settings"] = "10734950309",
	["settings-2"] = "10734950020",
	["share"] = "10734950813",
	["share-2"] = "10734950553",
	["sheet"] = "10734951038",
	["shield"] = "10734951847",
	["shield-alert"] = "10734951173",
	["shield-check"] = "10734951367",
	["shield-close"] = "10734951535",
	["shield-off"] = "10734951684",
	["shirt"] = "10734952036",
	["shopping-bag"] = "10734952273",
	["shopping-cart"] = "10734952479",
	["shovel"] = "10734952773",
	["shower-head"] = "10734952942",
	["shrink"] = "10734953073",
	["shrub"] = "10734953241",
	["shuffle"] = "10734953451",
	["sidebar"] = "10734954301",
	["sidebar-close"] = "10734953715",
	["sidebar-open"] = "10734954000",
	["sigma"] = "10734954538",
	["signal"] = "10734961133",
	["signal-high"] = "10734954807",
	["signal-low"] = "10734955080",
	["signal-medium"] = "10734955336",
	["signal-zero"] = "10734960878",
	["siren"] = "10734961284",
	["skip-back"] = "10734961526",
	["skip-forward"] = "10734961809",
	["skull"] = "10734962068",
	["slack"] = "10734962339",
	["slash"] = "10734962600",
	["slice"] = "10734963024",
	["sliders"] = "10734963400",
	["sliders-horizontal"] = "10734963191",
	["smartphone"] = "10734963940",
	["smartphone-charging"] = "10734963671",
	["smile"] = "10734964441",
	["smile-plus"] = "10734964188",
	["snowflake"] = "10734964600",
	["sofa"] = "10734964852",
	["sort-asc"] = "10734965115",
	["sort-desc"] = "10734965287",
	["speaker"] = "10734965419",
	["sprout"] = "10734965572",
	["square"] = "10734965702",
	["star"] = "10734966248",
	["star-half"] = "10734965897",
	["star-off"] = "10734966097",
	["stethoscope"] = "10734966384",
	["sticker"] = "10734972234",
	["sticky-note"] = "10734972463",
	["stop-circle"] = "10734972621",
	["stretch-horizontal"] = "10734972862",
	["stretch-vertical"] = "10734973130",
	["strikethrough"] = "10734973290",
	["subscript"] = "10734973457",
	["sun"] = "10734974297",
	["sun-dim"] = "10734973645",
	["sun-medium"] = "10734973778",
	["sun-moon"] = "10734973999",
	["sun-snow"] = "10734974130",
	["sunrise"] = "10734974522",
	["sunset"] = "10734974689",
	["superscript"] = "10734974850",
	["swiss-franc"] = "10734975024",
	["switch-camera"] = "10734975214",
	["sword"] = "10734975486",
	["swords"] = "10734975692",
	["syringe"] = "10734975932",
	["table"] = "10734976230",
	["table-2"] = "10734976097",
	["tablet"] = "10734976394",
	["tag"] = "10734976528",
	["tags"] = "10734976739",
	["target"] = "10734977012",
	["tent"] = "10734981750",
	["terminal"] = "10734982144",
	["terminal-square"] = "10734981995",
	["text-cursor"] = "10734982395",
	["text-cursor-input"] = "10734982297",
	["thermometer"] = "10734983134",
	["thermometer-snowflake"] = "10734982571",
	["thermometer-sun"] = "10734982771",
	["thumbs-down"] = "10734983359",
	["thumbs-up"] = "10734983629",
	["ticket"] = "10734983868",
	["timer"] = "10734984606",
	["timer-off"] = "10734984138",
	["timer-reset"] = "10734984355",
	["toggle-left"] = "10734984834",
	["toggle-right"] = "10734985040",
	["tornado"] = "10734985247",
	["toy-brick"] = "10747361919",
	["train"] = "10747362105",
	["trash"] = "10747362393",
	["trash-2"] = "10747362241",
	["tree-deciduous"] = "10747362534",
	["tree-pine"] = "10747362748",
	["trees"] = "10747363016",
	["trending-down"] = "10747363205",
	["trending-up"] = "10747363465",
	["triangle"] = "10747363621",
	["trophy"] = "10747363809",
	["truck"] = "10747364031",
	["tv"] = "10747364593",
	["tv-2"] = "10747364302",
	["type"] = "10747364761",
	["umbrella"] = "10747364971",
	["underline"] = "10747365191",
	["undo"] = "10747365484",
	["undo-2"] = "10747365359",
	["unlink"] = "10747365771",
	["unlink-2"] = "10747397871",
	["unlock"] = "10747366027",
	["upload"] = "10747366434",
	["upload-cloud"] = "10747366266",
	["usb"] = "10747366606",
	["user"] = "10747373176",
	["user-check"] = "10747371901",
	["user-cog"] = "10747372167",
	["user-minus"] = "10747372346",
	["user-plus"] = "10747372702",
	["user-x"] = "10747372992",
	["users"] = "10747373426",
	["utensils"] = "10747373821",
	["utensils-crossed"] = "10747373629",
	["venetian-mask"] = "10747374003",
	["verified"] = "10747374131",
	["vibrate"] = "10747374489",
	["vibrate-off"] = "10747374269",
	["video"] = "10747374938",
	["video-off"] = "10747374721",
	["view"] = "10747375132",
	["voicemail"] = "10747375281",
	["volume"] = "10747376008",
	["volume-1"] = "10747375450",
	["volume-2"] = "10747375679",
	["volume-x"] = "10747375880",
	["wallet"] = "10747376205",
	["wand"] = "10747376565",
	["wand-2"] = "10747376349",
	["watch"] = "10747376722",
	["waves"] = "10747376931",
	["webcam"] = "10747381992",
	["wifi"] = "10747382504",
	["wifi-off"] = "10747382268",
	["wind"] = "10747382750",
	["wrap-text"] = "10747383065",
	["wrench"] = "10747383470",
	["x"] = "10747384394",
	["x-circle"] = "10747383819",
	["x-octagon"] = "10747384037",
	["x-square"] = "10747384217",
	["zoom-in"] = "10747384552",
	["zoom-out"] = "10747384679",
}
IconData["alert"] = IconData["alert-triangle"]
IconData["message"] = IconData["message-square"]
IconData["refresh"] = IconData["refresh-cw"]
IconData["sparkles"] = IconData["wand-2"]
IconData["zap"] = IconData["cloud-lightning"]

setmetatable(IconData, { __index = function(t, k)
	if type(k) == "string" and k:sub(1, 7) == "lucide-" then return rawget(t, k:sub(8)) end
	return nil
end })

local IconNames = {}
for name in pairs(IconData) do IconNames[#IconNames + 1] = name end
table.sort(IconNames)
Library.Icons = IconNames

local function DrawIcon(parent, name, size, color)
	local id = IconData[name]
	if not id then return nil end
	size = math.floor((size or 18) + 0.5)
	local img = New("ImageLabel", {
		Image = "rbxassetid://" .. id, Size = UDim2.fromOffset(size, size), BackgroundTransparency = 1,
		ScaleType = Enum.ScaleType.Fit, ImageColor3 = color or WHITE, Parent = parent,
	})
	NonInteract(img)
	local icon = { Holder = img, Name = name, Image = img.Image }
	function icon:Paint(c) img.ImageColor3 = c end
	return icon
end

function Extra.EvenScale(obj, px, start)
	local scale = New("UIScale", { Scale = math.max(start, 0.001), Parent = obj })
	return Proxy({ Scale = start }, function(v)
		scale.Scale = math.max(px % 2 + 2 * math.floor((v.Scale * px - px % 2) / 2 + 0.5), 0.001) / px
	end)
end

function Library.Icon(parent, name, size, color)
	local icon = DrawIcon(parent, name, size, color)
	if not icon then error("unknown icon '" .. tostring(name) .. "' (see Nyx.Icons for the list)", 2) end
	return icon
end

do
	local plain = Logo
	Logo = function(parent, S, icon)
		if icon == nil or icon == false then return plain(parent, S) end
		local spec = icon
		if type(spec) == "number" or (type(spec) == "string" and spec:match("^%d+$")) then spec = "rbxassetid://" .. spec end
		local image = type(spec) == "string" and (spec:find("^rbxasset") or spec:find("^rbxthumb") or spec:find("^https?://")) ~= nil
		if not image and not (type(spec) == "string" and IconData[spec]) then
			Report("Icon", "'" .. tostring(icon) .. "' isn't an image id or an icon name (Nyx.Icons lists them), so the Nyx logo is used")
			return plain(parent, S)
		end
		local round = math.floor(S * 0.3 + 0.5)
		local tile = New("Frame", {
			Size = UDim2.fromOffset(S, S), AnchorPoint = Vector2.new(0.5, 0.5), Position = UDim2.fromScale(0.5, 0.5),
			Bind = { BackgroundColor3 = "Background" }, Parent = parent,
		})
		Corner(tile, round)
		Shade(tile, 0.35)
		local under = Glow(tile, 2 * math.floor(S * 0.55 + 0.5), "Accent", 0.16, 10)
		under.Position = UDim2.fromScale(0.5, 0.62)
		local holder = New("Frame", {
			AnchorPoint = Vector2.new(0.5, 0.5), Position = UDim2.fromScale(0.5, 0.5), Size = UDim2.fromScale(1, 1), BackgroundTransparency = 1, Parent = tile,
		})
		NonInteract(holder)
		local pop = Extra.EvenScale(holder, S, 1)
		local paint
		if image then
			local img = New("ImageLabel", {
				Image = spec, BackgroundTransparency = 1, ScaleType = Enum.ScaleType.Crop, Size = UDim2.fromScale(1, 1), Parent = holder,
			})
			Corner(img, round)
			paint = function(a) img.ImageTransparency = a end
		else
			local px = math.floor(S * 0.56 + 0.5)
			local ic = DrawIcon(holder, spec, px + (S - px) % 2, WHITE)
			ic.Holder.AnchorPoint = Vector2.new(0.5, 0.5)
			ic.Holder.Position = UDim2.fromScale(0.5, 0.5)
			react(ic.Holder, function() ic:Paint(Theme.Accent:Lerp(WHITE, 0.3)) end)
			paint = function(a) ic.Holder.ImageTransparency = a end
		end
		local rim = New("UIStroke", {
			Thickness = math.max(1, S / 34), Color = WHITE, ApplyStrokeMode = Enum.ApplyStrokeMode.Border, Parent = tile,
		})
		local rimG = New("UIGradient", {
			Rotation = 45, Transparency = NumberSequence.new({ nkp(0, 0.05), nkp(0.5, 0.72), nkp(1, 0.2) }), Parent = rim,
		})
		Palette.Paint(rimG, 0.25)
		local veil = Proxy({ A = 0 }, function(v) paint(math.clamp(v.A, 0, 1)) end)
		local mark = { Tile = tile, Mark = holder, Beats = { 0 } }
		function mark:Set(t)
			Snap(veil, { A = 1 - t })
			Snap(pop, { Scale = 1 })
		end
		function mark:Twinkle()
			Snap(pop, { Scale = 0.86 })
			Spring(pop, { Scale = 1 }, Presets.Bouncy)
		end
		function mark:Stroke(i)
			if i ~= 1 then return end
			Snap(pop, { Scale = 0.6 })
			Spring(veil, { A = 0 }, Presets.Smooth)
			Spring(pop, { Scale = 1 }, Presets.Bouncy)
		end
		function mark:Draw(delay)
			self:Set(0)
			Delay(delay or 0, function() self:Stroke(1) end)
		end
		function mark:Erase(i)
			if i == 1 then Spring(veil, { A = 1 }, Presets.Fast) end
		end
		return mark
	end
	Library.Logo = Logo
end

local IconGuess = {
	{ "main", "home" }, { "home", "home" }, { "visual", "eye" }, { "esp", "eye" }, { "render", "eye" },
	{ "setting", "settings" }, { "config", "folder" }, { "combat", "swords" }, { "pvp", "swords" }, { "aim", "crosshair" },
	{ "player", "user" }, { "local", "user" }, { "misc", "layout-grid" }, { "other", "layout-grid" }, { "extra", "wand-2" },
	{ "world", "globe" }, { "teleport", "map-pin" }, { "travel", "map-pin" }, { "credit", "info" }, { "about", "info" },
	{ "farm", "sprout" }, { "auto", "bot" }, { "script", "file-code" }, { "theme", "palette" }, { "appearance", "palette" },
	{ "move", "move" }, { "music", "music" }, { "sound", "music" }, { "item", "package" }, { "inventory", "package" },
	{ "shop", "shopping-cart" }, { "keybind", "keyboard" }, { "control", "keyboard" }, { "game", "gamepad-2" },
	{ "stat", "bar-chart-2" }, { "vehicle", "car" }, { "debug", "bug" }, { "premium", "crown" }, { "vip", "crown" },
}
local function GuessIcon(text)
	local lower = string.lower(text or "")
	for _, g in ipairs(IconGuess) do
		if lower:find(g[1], 1, true) then return g[2] end
	end
	return "diamond"
end

local SectionAPI = {}
SectionAPI.__index = SectionAPI

local function nextOrder(section)
	section._order = section._order + 1
	return section._order
end

Extra.Kept = {}

local function register(o, obj, value)
	if o.Flag then
		Library.Flags[o.Flag] = value
		Library.Options[o.Flag] = obj
		Extra.Kept[o.Flag] = nil
	end
	if Library._flagged then Library._flagged() end
end

local function setFlag(o, value)
	if o.Flag and Library.Options[o.Flag] then Library.Flags[o.Flag] = value end
	if Library._flagged then Library._flagged() end
end

function Extra.Removable(flag, obj)
	local drop = obj.Destroy
	local function nothing() end
	obj._flag, obj._gone = flag, false
	function obj:Destroy()
		if obj._gone then return end
		obj._gone = true
		if obj._off then obj:_off() end
		if flag ~= nil and Library.Options[flag] == obj then
			Library.Options[flag], Library.Flags[flag] = nil, nil
		end
		for _, name in ipairs({ "Set", "Refresh", "Toggle", "_press" }) do
			if obj[name] then obj[name] = nothing end
		end
		drop(obj)
		if Library._flagged then Library._flagged() end
	end
end

function Extra.Retire(flag, obj, saved)
	if flag == nil or Library.Options[flag] ~= obj then return end
	Library.Options[flag] = nil
	Extra.Kept[flag] = saved[flag]
	if Library.Flags[flag] == true then Library.Flags[flag] = false end
end

Extra.Ending, Extra.Ended = 0, nil

function Extra.TurnOff(o, ...)
	Extra.Ended = os.clock()
	if type(o.Callback) ~= "function" then return end
	Extra.Ending = Extra.Ending + 1
	local run = Guard(o.Callback, "callback of '" .. tostring(o.Name or o.Text or o.Flag or "element") .. "'")
	task.spawn(function(...)
		run(...)
		Extra.Ending = Extra.Ending - 1
		Extra.Ended = os.clock()
	end, ...)
end

function Library:_busy()
	return Extra.Ending > 0 or Extra.Ended ~= nil and os.clock() - Extra.Ended < 0.3
end

function Extra.LetGo(win, gui)
	local saved, on = Library:_snapshot(), {}
	for _, tab in ipairs(win.Tabs) do
		for _, sec in ipairs(tab.Sections) do
			for _, e in ipairs(sec._items) do
				if e._off then e:_off() end
				if e._shut then on[#on + 1] = e end
				Extra.Retire(e._flag, e, saved)
			end
		end
	end
	for i = #on, 1, -1 do on[i]:_shut(win._offOnClose) end
	local watch = Extra.Watch
	for i = #watch, 1, -1 do
		if watch[i].root:IsDescendantOf(gui) then table.remove(watch, i) end
	end
	Extra.Recheck()
end

function Extra.UsedName(o)
	if o._nyxOwn or o.Track == false then return nil end
	local from, name = o._nyxFrom, o.Name or o.Flag or o.Text
	if from and from._nyxOwn then return nil end
	if type(o.Track) == "string" and o.Track:find("%S") then return Extra.Cut(o.Track, 60) end
	if type(name) ~= "string" or not name:find("%S") then return nil end
	if from and type(from.Name) == "string" and from.Name ~= "Section" then name = from.Name .. ": " .. name end
	return Extra.Cut(name, 60)
end

function Extra.Mark(o, how)
	local log = Extra.Log
	if not log or not log.Stats or how == "Skip" then return end
	local name = Extra.UsedName(o)
	if not name then return end
	local seen = log.Seen[name]
	if how == "On" then
		if seen then return end
		log.Seen[name] = "On"
		table.insert(log.On, name)
	elseif seen ~= "Hand" then
		log.Seen[name] = "Hand"
		table.insert(log.Features, name)
		if seen == "On" then table.insert(log.Both, name) end
	end
end

function Extra.Used(o, v)
	local log = Extra.Log
	if v == false or not log then return end
	local starting = not log.Still or os.clock() - log.Since < 1
	Extra.Mark(o, Extra.Filling or starting and "On" or "Hand")
end

function Extra.Fill(how, f, ...)
	local was = Extra.Filling
	Extra.Filling = how
	local ok, err = pcall(f, ...)
	Extra.Filling = was
	if not ok then error(err, 0) end
end

function Extra.Same(a, b)
	if type(a) ~= "table" or type(b) ~= "table" then return a == b end
	for k, v in pairs(a) do
		if not Extra.Same(v, b[k]) then return false end
	end
	for k in pairs(b) do
		if a[k] == nil then return false end
	end
	return true
end

function Extra.Loaded(obj, raw)
	if obj.Type == "Toggle" then return "On" end
	local now = obj:Get()
	if now == nil then return type(raw) == "table" and raw.__n and "Skip" or "On" end
	return Extra.Same(Library:_raw(now), raw) and "Skip" or "On"
end

function Extra.UsedOn()
	for _, win in ipairs(Library.Windows) do
		for _, tab in ipairs(win.Tabs) do
			for _, sec in ipairs(tab.Sections) do
				for _, e in ipairs(sec._items) do
					if e._see then e:_see() end
				end
			end
		end
	end
	Extra.SeeBars()
end

function Extra.Cut(text, most)
	if #text <= most then return text end
	local after = text:byte(most + 1)
	local out = text:sub(1, most)
	if after >= 128 and after < 192 then out = out:gsub("[\192-\255][\128-\191]*$", "") end
	return out
end

local function fire(o, ...)
	local blocked = rawget(o, "_nyxBlocked")
	if blocked and blocked() then return end
	Extra.Used(o, ...)
	if o.Callback then
		task.spawn(Guard(o.Callback, "callback of '" .. tostring(o.Name or o.Flag or "element") .. "'"), ...)
	end
end

local RIM_IDLE = 0.55

local function Row(section, height, isButton)
	local props = {
		Size = UDim2.new(1, 0, 0, height), LayoutOrder = nextOrder(section),
		Bind = { BackgroundColor3 = "Element" }, Parent = section.Card,
	}
	if isButton then props.Text = "" end
	local row = New(isButton and "TextButton" or "Frame", props)
	Corner(row, 9)
	Shade(row, 0.16)
	local rim = Rim(row, 0.78, 0.94, RIM_IDLE)
	return row, rim
end

local function HoverRow(row, rim, onEnter, onLeave)
	OnHover(row, function()
		Spring(row, { BackgroundColor3 = Theme.Hover }, Presets.Smooth)
		Spring(rim, { Transparency = 0 }, Presets.Smooth)
		if onEnter then onEnter() end
	end, function()
		Spring(row, { BackgroundColor3 = Theme.Element }, Presets.Gentle)
		Spring(rim, { Transparency = RIM_IDLE }, Presets.Gentle)
		if onLeave then onLeave() end
	end)
end

local function LockScroll(section, locked)
	local sc = section.Tab and section.Tab.Scroller
	if sc then sc.ScrollingEnabled = not locked end
end

local function Title(parent, text, x, w)
	return New("TextLabel", {
		Text = text, Size = UDim2.new(w or 0.6, -(x or 14), 1, 0), Position = UDim2.fromOffset(x or 14, 0),
		TextXAlignment = Enum.TextXAlignment.Left, TextTruncate = Enum.TextTruncate.AtEnd, Parent = parent,
	})
end

function SectionAPI:AddButton(o)
	if type(o) == "string" then o = { Name = o } end
	local btn, rim = Row(self, 38, true)
	btn.ClipsDescendants = true
	local label = Title(btn, o.Name or "Button", 14, 1)
	label.Size = UDim2.new(1, -50, 1, 0)
	Extra.Words(label, "Names", "Text", o.TextColor)

	local arrowIc = DrawIcon(btn, "chevron-right", 16, Theme.Accent)
	local arrow = arrowIc.Holder
	arrow.AnchorPoint = Vector2.new(1, 0.5)
	arrow.Position = UDim2.new(1, -13, 0.5, 0)
	arrow.ImageTransparency = 0.5
	react(arrow, function() arrowIc:Paint(Theme.Accent:Lerp(WHITE, 0.2)) end)

	local shine = New("Frame", { Size = UDim2.fromScale(1, 1), BackgroundColor3 = WHITE, ZIndex = 3, Parent = btn })
	NonInteract(shine)
	Corner(shine, 9)
	local shineG = New("UIGradient", {
		Rotation = 18, Offset = Vector2.new(-1, 0),
		Transparency = NumberSequence.new({ nkp(0, 1), nkp(0.4, 1), nkp(0.5, 0.9), nkp(0.6, 1), nkp(1, 1) }),
		Parent = shine,
	})

	HoverRow(btn, rim, function()
		Spring(arrow, { Position = UDim2.new(1, -8, 0.5, 0), ImageTransparency = 0 }, Presets.Glide)
		if Settings.Effects.Shine then
			shineG.Offset = Vector2.new(-1, 0)
			Tween(shineG, { Offset = Vector2.new(1, 0) }, 0.9, Enum.EasingStyle.Quint)
		end
	end, function()
		Spring(arrow, { Position = UDim2.new(1, -13, 0.5, 0), ImageTransparency = 0.5 }, Presets.Smooth)
	end)
	btn.InputBegan:Connect(Guard(function(input)
		if IsPointer(input) then Ripple(btn, input) end
	end))
	btn.MouseButton1Click:Connect(Tap(Guard(function()
		Snap(rim, { Color = Theme.Accent, Transparency = 0 })
		Spring(rim, { Color = WHITE }, Presets.Gentle)
		fire(o)
	end)))

	local obj = { Type = "Button" }
	function obj:Destroy() btn:Destroy() end
	return obj
end

function SectionAPI:AddToggle(o)
	local state = o.Default == true
	local pressed = false
	local TW, TH, K = 40, 22, 16

	local row, rim = Row(self, 38, true)
	local label = Title(row, o.Name or "Toggle", 14, 1)
	label.Size = UDim2.new(1, -74, 1, 0)
	Extra.Words(label, "Names", "Text", o.TextColor)

	local bloomHolder = New("Frame", {
		Size = UDim2.fromOffset(TW, TH), AnchorPoint = Vector2.new(1, 0.5), Position = UDim2.new(1, -12, 0.5, 0),
		BackgroundTransparency = 1, Parent = row,
	})
	local _, bloom = Glow(bloomHolder, 74, "Accent", 0.3, 10)
	bloom.A = 1

	local track = New("Frame", {
		Size = UDim2.fromOffset(TW, TH), AnchorPoint = Vector2.new(1, 0.5), Position = UDim2.new(1, -12, 0.5, 0),
		Bind = { BackgroundColor3 = "Background" }, Parent = row,
	})
	Corner(track, "full")
	local trackRim = New("UIStroke", { Thickness = 1, Transparency = 0.2, ApplyStrokeMode = Enum.ApplyStrokeMode.Border, Bind = { Color = "Stroke" }, Parent = track })
	local fill = New("Frame", { Size = UDim2.new(0, TH, 1, 0), BackgroundColor3 = WHITE, BackgroundTransparency = 1, Parent = track })
	Corner(fill, "full")
	AccentGradient(fill, 0)
	local knob = New("Frame", {
		Size = UDim2.fromOffset(K, K), AnchorPoint = Vector2.new(0, 0.5), Position = UDim2.new(0, 3, 0.5, 0),
		BackgroundColor3 = Theme.SubText, ZIndex = 2, Parent = track,
	})
	Corner(knob, "full")
	Shade(knob, 0.14)

	local function render(instant)
		local w = pressed and (K + 6) or K
		local x = state and (TW - w - 3) or 3
		local pos, size = UDim2.new(0, x, 0.5, 0), UDim2.fromOffset(w, K)
		local fillSize = UDim2.new(0, state and TW or TH, 1, 0)
		local knobC = state and WHITE or Theme.SubText
		if instant then
			Snap(knob, { Position = pos, Size = size, BackgroundColor3 = knobC })
			Snap(fill, { Size = fillSize, BackgroundTransparency = state and 0 or 1 })
			Snap(bloom, { A = state and 0 or 1 })
			Snap(label, { TextColor3 = state and Theme.Text or Theme.SubText })
		else
			Spring(knob, { Position = pos }, Presets.Fluid)
			Spring(knob, { Size = size }, Presets.Fast)
			Spring(knob, { BackgroundColor3 = knobC }, Presets.Smooth)
			Spring(fill, { Size = fillSize }, Presets.Fluid)
			Spring(fill, { BackgroundTransparency = state and 0 or 1 }, Presets.Smooth)
			Spring(bloom, { A = state and 0 or 1 }, Presets.Gentle)
			Spring(trackRim, { Transparency = state and 1 or 0.2 }, Presets.Smooth)
			Spring(label, { TextColor3 = state and Theme.Text or Theme.SubText }, Presets.Smooth)
		end
	end
	render(true)
	trackRim.Transparency = state and 1 or 0.2
	react(row, function() render() end)

	HoverRow(row, rim, nil, function()
		pressed = false
		render()
	end)
	row.InputBegan:Connect(Guard(function(input)
		if IsPointer(input) then pressed = true; render() end
	end))
	row.InputEnded:Connect(Guard(function(input)
		if IsPointer(input) then pressed = false; render() end
	end))

	local obj = { Type = "Toggle", Value = state, _told = nil, _gone = false }
	local function locked()
		local blocked = rawget(o, "_nyxBlocked")
		return blocked ~= nil and blocked()
	end
	function obj:Set(v, silent)
		state = v and true or false
		self.Value = state
		setFlag(o, state)
		render()
		if silent then return end
		if not locked() and not o._nyxOwn then obj._told = state end
		fire(o, state)
	end
	function obj:_shut(all)
		local want = o.OffOnClose
		if want == nil then want = all end
		if want == false or o._nyxOwn or not state or obj._gone or obj._told ~= true and locked() then return end
		state, obj.Value, obj._told = false, false, false
		Extra.TurnOff(o, false)
	end
	function obj:_see()
		if state and not obj._gone and not locked() then Extra.Mark(o, "On") end
	end
	function obj:Get() return state end
	function obj:Destroy() row:Destroy() end

	row.MouseButton1Click:Connect(Tap(Guard(function() obj:Set(not state) end)))
	register(o, obj, state)
	return obj
end

function SectionAPI:_types(o)
	if o.Typing ~= nil then return o.Typing == true end
	return self.Window ~= nil and self.Window._typing == true
end

function SectionAPI:_typeBox(parent, min, max, fmt, commit, tight)
	local function wide(text) return TextService:GetTextSize(text, 13, Enum.Font.RobotoMono, Vector2.new(1000, 100)).X end
	local w = math.clamp(math.ceil(math.max(wide(fmt(min)), wide(fmt(max)))) + (tight and 10 or 16), tight and 28 or 34, 110)
	local pill = New("Frame", {
		Size = UDim2.fromOffset(w, 20), BackgroundTransparency = 0.35, ZIndex = 4, ClipsDescendants = true,
		Bind = { BackgroundColor3 = "Background" }, Parent = parent,
	})
	Corner(pill, 6)
	local line = New("UIStroke", { Thickness = 1, Transparency = 0.45, Bind = { Color = "Stroke" }, Parent = pill })
	local tb = New("TextBox", {
		Text = "", FontFace = Fonts.Mono, TextSize = 13, ClearTextOnFocus = false, ZIndex = 5,
		Size = UDim2.new(1, -4, 1, 0), Position = UDim2.fromOffset(2, 0), Bind = { TextColor3 = "Accent" }, Parent = pill,
	})
	local typing, shown, first = false, "", ""

	local function read(text)
		text = text:gsub("%s", "")
		local n = text:match("[%d%.,]+")
		if not n then return nil end
		local grouped = n:match("^%d+,%d%d%d$") and math.max(math.abs(min), math.abs(max)) >= 1000
		if n:match("^%d*,%d+$") and not grouped then n = n:gsub(",", ".") else n = n:gsub(",", "") end
		local v = tonumber(n)
		if v and text:match("^[^%d%.,]*%-") then v = -v end
		return v
	end

	OnHover(pill, function()
		if not typing then Spring(line, { Color = Theme.Accent, Transparency = 0.35 }, Presets.Smooth) end
	end, function()
		if not typing then Spring(line, { Color = Theme.Stroke, Transparency = 0.45 }, Presets.Gentle) end
	end)
	tb.Focused:Connect(Guard(function()
		typing = true
		first = shown:match("%-?[%d%.]+") or ""
		tb.Text = first
		Spring(line, { Color = Theme.Accent, Transparency = 0 }, Presets.Smooth)
		Spring(pill, { BackgroundTransparency = 0 }, Presets.Smooth)
		task.delay(0, function()
			if not typing then return end
			tb.CursorPosition = #tb.Text + 1
			tb.SelectionStart = 1
		end)
	end))
	tb.FocusLost:Connect(Guard(function(_, input)
		typing = false
		local text = tb.Text
		local v = read(text)
		tb.Text = shown
		Spring(pill, { BackgroundTransparency = 0.35 }, Presets.Gentle)
		if not v and text:match("%S") then Snap(line, { Color = Theme.Danger, Transparency = 0 }) end
		Spring(line, { Color = Theme.Stroke, Transparency = 0.45 }, Presets.Gentle)
		if v and text ~= first and not (input and input.KeyCode == Enum.KeyCode.Escape) then commit(v) end
	end))

	local box = { Frame = pill, Width = w, Text = tb }
	function box.Show(text)
		shown = text
		if not typing then tb.Text = text end
	end
	return box
end

function SectionAPI:AddSlider(o)
	local steps, placed = Extra.Steps(o)
	local listed = steps ~= nil and not placed
	local inc = tonumber(o.Increment) or 1
	if inc <= 0 then inc = 1 end
	local min = tonumber(o.Min) or listed and 1 or 0
	local max = tonumber(o.Max) or listed and min + (#steps - 1) * inc or 100
	if max < min then min, max = max, min end
	for i, s in ipairs(steps or {}) do s.At = s.At or min + (i - 1) * inc end
	if steps then table.sort(steps, function(a, b) return a.At < b.At end) end
	local function stepAt(v)
		local found = steps and steps[1]
		for _, s in ipairs(steps or {}) do
			if v >= s.At - 0.000001 then found = s end
		end
		return found
	end
	local suffix = o.Suffix or ""
	local decimals = 0
	do
		local frac = string.format("%.10g", inc):match("%.(%d+)")
		decimals = frac and #frac or 0
	end
	local function fmt(v) return steps and stepAt(v).Name or string.format("%." .. decimals .. "f", v) .. suffix end
	local function snapValue(v)
		v = math.floor((v - min) / inc + 0.5) * inc + min
		v = math.clamp(v, min, max)
		return tonumber(string.format("%." .. decimals .. "f", v))
	end
	local function read(v)
		for _, s in ipairs(type(v) == "string" and steps or {}) do
			if string.lower(s.Name) == string.lower(v) then return s.At end
		end
		return tonumber(v)
	end

	local value = snapValue(read(o.Default) or min)

	local row, rim = Row(self, 56)
	local notes = Extra.Notes(self, row, o, 53)
	local nameLbl = New("TextLabel", {
		Text = o.Name or "Slider", Size = UDim2.new(0.6, -14, 0, 18), Position = UDim2.fromOffset(14, 9),
		TextXAlignment = Enum.TextXAlignment.Left, TextTruncate = Enum.TextTruncate.AtEnd, Parent = row,
	})
	Extra.Words(nameLbl, "Names", "Text", o.TextColor)
	local typed, show, stepLbl, stepInk
	if not steps and self:_types(o) then
		local box = self:_typeBox(row, min, max, fmt, function(v) typed(v) end)
		Extra.Words(box.Text, "Values", "Value", o.ValueColor)
		box.Frame.AnchorPoint = Vector2.new(1, 0)
		box.Frame.Position = UDim2.new(1, -14, 0, 7)
		nameLbl.Size = UDim2.new(1, -box.Width - 36, 0, 18)
		show = box.Show
	else
		local valLbl = New("TextLabel", {
			Text = steps and "" or fmt(value), FontFace = steps and Fonts.Bold or Fonts.Mono, TextSize = 13, Size = UDim2.new(0.4, -14, 0, 18),
			Position = UDim2.new(0.6, 0, 0, 9), TextXAlignment = Enum.TextXAlignment.Right,
			TextTruncate = steps and Enum.TextTruncate.AtEnd or Enum.TextTruncate.None, Bind = { TextColor3 = "Accent" }, Parent = row,
		})
		local rec = Extra.Words(valLbl, "Values", "Value", o.ValueColor)
		show = function(text) valLbl.Text = text end
		if steps then stepLbl, stepInk, show = valLbl, rec, function() end end
	end
	local counter = Proxy({ V = value }, function(v) show(fmt(v.V)) end)

	local hit = New("TextButton", {
		Text = "", Size = UDim2.new(1, -28, 0, 24), Position = UDim2.fromOffset(14, 27), BackgroundTransparency = 1, Parent = row,
	})
	local track = New("Frame", {
		Size = UDim2.new(1, 0, 0, 4), AnchorPoint = Vector2.new(0, 0.5), Position = UDim2.new(0, 0, 0.5, 0),
		Bind = { BackgroundColor3 = "Background" }, Parent = hit,
	})
	Corner(track, "full")
	New("UIStroke", { Thickness = 1, Transparency = 0.4, Bind = { Color = "Stroke" }, Parent = track })
	local fill = New("Frame", { Size = UDim2.new(0, 0, 1, 0), BackgroundColor3 = WHITE, Parent = track })
	Corner(fill, "full")
	AccentGradient(fill, 0)

	local tip = Glow(track, 46, "Accent2", 0.55, 10)
	tip.Position = UDim2.new(0, 0, 0.5, 0)

	local knob = New("Frame", {
		Size = UDim2.fromOffset(14, 14), AnchorPoint = Vector2.new(0.5, 0.5), Position = UDim2.new(0, 0, 0.5, 0),
		BackgroundColor3 = WHITE, ZIndex = 3, Parent = track,
	})
	Corner(knob, "full")
	Shade(knob, 0.1)
	local knobScale = New("UIScale", { Scale = 0.8, Parent = knob })
	New("UIStroke", { Thickness = 3, Transparency = 0.55, Bind = { Color = "Accent" }, Parent = knob })

	local bubble = New("Frame", {
		AutomaticSize = Enum.AutomaticSize.XY, Size = UDim2.new(), BackgroundColor3 = WHITE,
		AnchorPoint = Vector2.new(0.5, 1), Position = UDim2.new(0, 0, 0, -12), ZIndex = 6, Parent = track,
	})
	Corner(bubble, 7)
	Pad(bubble, 8, 3, 8, 4)
	AccentGradient(bubble, 0)
	local bubbleText = New("TextLabel", {
		Text = fmt(value), FontFace = Fonts.Bold, TextSize = 12, TextColor3 = WHITE,
		AutomaticSize = Enum.AutomaticSize.XY, Size = UDim2.new(), ZIndex = 7, Parent = bubble,
	})
	react(bubbleText, function() bubbleText.TextColor3 = Palette.Ink() end)
	local bubbleFade = GroupFade({ bubble })
	bubbleFade.A = 1

	local obj = { Type = "Slider", Value = value, Step = nil, _reink = nil, _again = nil }
	local shown
	local function ink(instant)
		local own = shown.Color
		if own == nil then own = o.ValueColor end
		Extra.Recolor(stepInk, own, instant)
	end
	local function name(instant)
		local s = stepAt(value)
		if s == shown then return end
		shown, obj.Step = s, s.Name
		stepLbl.Text = s.Name
		ink(true)
		if not instant then
			Snap(stepLbl, { TextTransparency = 1, Position = UDim2.new(0.6, 8, 0, 9) })
			Spring(stepLbl, { TextTransparency = 0, Position = UDim2.new(0.6, 0, 0, 9) }, Presets.Smooth)
		end
		notes.Show(s.Note, instant)
	end
	if steps then
		for _, s in ipairs(steps) do
			if s.Description ~= nil and tostring(s.Description) ~= "" then s.Note = notes.Add(tostring(s.Description)) end
		end
		obj._reink = function() ink() end
	else
		notes.Show(nil, true)
	end
	notes.Fit(true)

	local dragging, hovering = false, false
	local function visual(instant)
		if steps then name(instant) end
		local a = (max == min) and 0 or (value - min) / (max - min)
		local fp, kp, bp = UDim2.new(a, 0, 1, 0), UDim2.new(a, 0, 0.5, 0), UDim2.new(a, 0, 0, dragging and -12 or -6)
		if instant then
			Snap(fill, { Size = fp })
			Snap(knob, { Position = kp })
			Snap(tip, { Position = kp })
			Snap(bubble, { Position = bp })
			Snap(counter, { V = value })
		else
			Spring(fill, { Size = fp }, Presets.Fast)
			Spring(knob, { Position = kp }, Presets.Fast)
			Spring(tip, { Position = kp }, Presets.Smooth)
			Spring(bubble, { Position = bp }, Presets.Glide)
			Spring(counter, { V = value }, Presets.Smooth)
		end
		bubbleText.Text = fmt(value)
	end
	visual(true)

	local function knobState()
		Spring(knobScale, { Scale = dragging and 1.25 or (hovering and 1.05 or 0.8) }, Presets.Bouncy)
		Spring(bubbleFade, { A = dragging and 0 or 1 }, dragging and Presets.Smooth or Presets.Snappy)
		visual()
		Spring(track, { Size = UDim2.new(1, 0, 0, (dragging or hovering) and 6 or 4) }, Presets.Fluid)
	end

	local function tell()
		if steps then fire(o, value, obj.Step) else fire(o, value) end
	end
	obj._again = tell
	function obj:SetDescription(text)
		notes.Set(text)
		return self
	end
	function obj:Set(v, silent)
		local nv = snapValue(read(v) or value)
		local changed = nv ~= value
		value = nv
		self.Value = value
		setFlag(o, value)
		visual()
		if changed and not silent then tell() end
	end
	function obj:Get() return value end
	function obj:Destroy() row:Destroy() end
	typed = function(v)
		obj:Set(v)
		Snap(counter, { V = value })
	end

	local section = self
	Dragger(hit, function()
		dragging = true
		LockScroll(section, true)
		knobState()
	end, function(pos)
		local a = math.clamp((pos.X - track.AbsolutePosition.X) / math.max(track.AbsoluteSize.X, 1), 0, 1)
		obj:Set(min + a * (max - min))
	end, function()
		dragging = false
		LockScroll(section, false)
		knobState()
	end)

	OnHover(hit, function() hovering = true; knobState() end, function() hovering = false; knobState() end)
	HoverRow(row, rim)

	register(o, obj, value)
	return obj
end

function Extra.Plaintext(t) return (tostring(t):gsub("&", "&amp;"):gsub("<", "&lt;"):gsub(">", "&gt;")) end

function Extra.Match(text, q)
	if q == "" then return Extra.Plaintext(text) end
	local a, b = string.find(string.lower(text), q, 1, true)
	if not a then return Extra.Plaintext(text) end
	local hex = Theme.Accent:Lerp(WHITE, 0.4):ToHex()
	return Extra.Plaintext(text:sub(1, a - 1)) .. '<font color="#' .. hex .. '">' .. Extra.Plaintext(text:sub(a, b)) .. "</font>" .. Extra.Plaintext(text:sub(b + 1))
end

function Extra.Finder(parent, y, hint, changed, enter)
	local tall = IS_TOUCH and 36 or 30
	local bar = New("Frame", {
		Name = "Finder", Size = UDim2.new(1, -2, 0, tall), Position = UDim2.fromOffset(1, y), Visible = false,
		Bind = { BackgroundColor3 = "Background" }, Parent = parent,
	})
	Corner(bar, 8)
	local stroke = New("UIStroke", { Thickness = 1, Transparency = 0.3, Bind = { Color = "Stroke" }, ApplyStrokeMode = Enum.ApplyStrokeMode.Border, Parent = bar })
	local icon = DrawIcon(bar, "search", 14, Theme.Muted)
	icon.Holder.AnchorPoint = Vector2.new(0, 0.5)
	icon.Holder.Position = UDim2.new(0, 10, 0.5, 0)
	react(bar, function() icon:Paint(Theme.Muted) end)
	local box = New("TextBox", {
		Text = "", PlaceholderText = hint, ClearTextOnFocus = false, TextSize = 13, TextXAlignment = Enum.TextXAlignment.Left,
		TextTruncate = Enum.TextTruncate.AtEnd, Position = UDim2.fromOffset(32, 0), Size = UDim2.new(1, -32 - tall, 1, 0),
		Bind = { PlaceholderColor3 = "Muted" }, Parent = bar,
	})
	local wipe = New("TextButton", {
		Name = "Clear", Text = "", Size = UDim2.fromOffset(tall, tall), AnchorPoint = Vector2.new(1, 0.5), Position = UDim2.new(1, 0, 0.5, 0),
		BackgroundTransparency = 1, Visible = false, Parent = bar,
	})
	local cross = DrawIcon(wipe, "x", 12, Theme.SubText)
	cross.Holder.AnchorPoint = Vector2.new(0.5, 0.5)
	cross.Holder.Position = UDim2.fromScale(0.5, 0.5)
	react(wipe, function() cross:Paint(Theme.SubText) end)
	OnHover(wipe, function() cross:Paint(Theme.Text) end, function() cross:Paint(Theme.SubText) end)

	local f = { Bar = bar, Box = box, Tall = tall, On = false, Query = "" }
	local function read()
		local q = string.lower(box.Text):gsub("^%s+", ""):gsub("%s+$", "")
		if q == f.Query then return end
		f.Query = q
		wipe.Visible = q ~= ""
		changed(q)
	end
	function f.Clear()
		box.Text = ""
		read()
	end
	function f.Show(on)
		f.On = on
		bar.Visible = on
	end
	box:GetPropertyChangedSignal("Text"):Connect(Guard(read))
	box.Focused:Connect(Guard(function() Spring(stroke, { Color = Theme.Accent, Transparency = 0.25 }, Presets.Smooth) end))
	box.FocusLost:Connect(Guard(function(entered)
		Spring(stroke, { Color = Theme.Stroke, Transparency = 0.3 }, Presets.Gentle)
		if entered and not IS_TOUCH and f.Query ~= "" then enter() end
	end))
	wipe.MouseButton1Click:Connect(Tap(Guard(f.Clear)))
	return f
end

function SectionAPI:AddDropdown(o)
	local HEAD, ITEM, GAP, MAXV = 38, 30, 2, 5
	local multi = o.Multi == true
	local win = self.Window
	local stay = o.KeepOpen
	if stay == nil then stay = multi or win ~= nil and win._keepOpen == true end
	local options = o.Options or {}
	local single
	local chosen = {}
	local open = false

	local holder = New("Frame", {
		Size = UDim2.new(1, 0, 0, HEAD), BackgroundTransparency = 1, ClipsDescendants = true,
		LayoutOrder = nextOrder(self), Parent = self.Card,
	})
	local head = New("TextButton", { Text = "", Position = UDim2.fromOffset(1, 1), Size = UDim2.new(1, -2, 0, HEAD - 2), Bind = { BackgroundColor3 = "Element" }, Parent = holder })
	Corner(head, 9)
	Shade(head, 0.16)
	local rim = Rim(head, 0.78, 0.94, RIM_IDLE)

	local nameLbl, share = Title(head, o.Name or "Dropdown", 14, 0.5), 0.5
	Extra.Words(nameLbl, "Names", "Text", o.TextColor)
	local valLbl = New("TextLabel", {
		Text = "", Size = UDim2.new(0.5, -40, 1, 0), Position = UDim2.new(0.5, 0, 0, 0),
		TextXAlignment = Enum.TextXAlignment.Right, TextTruncate = Enum.TextTruncate.AtEnd, TextSize = 13,
		Bind = { TextColor3 = "SubText" }, Parent = head,
	})
	local valInk = Extra.Words(valLbl, "Values", "Value", o.ValueColor)
	local function hue(opt)
		local c = o.OptionColors
		if type(c) == "function" then
			local ok, got = pcall(c, opt)
			if not ok then Report("OptionColors", got) end
			return ok and got or nil
		end
		return opt ~= nil and type(c) == "table" and c[opt] or nil
	end
	local chevIc = DrawIcon(head, "chevron-right", 16, Theme.Accent)
	local chevron = chevIc.Holder
	chevron.AnchorPoint = Vector2.new(1, 0.5)
	chevron.Position = UDim2.new(1, -11, 0.5, 0)
	react(chevron, function() chevIc:Paint(Theme.Accent:Lerp(WHITE, 0.2)) end)

	local list = New("ScrollingFrame", {
		Position = UDim2.fromOffset(1, HEAD + 6), Size = UDim2.new(1, -2, 0, 0),
		CanvasSize = UDim2.new(), CanvasPosition = Vector2.new(), AutomaticCanvasSize = Enum.AutomaticSize.Y,
		ScrollBarThickness = 2, ScrollBarImageTransparency = 0.3, BorderSizePixel = 0,
		Bind = { BackgroundColor3 = "Surface", ScrollBarImageColor3 = "Accent" }, Parent = holder,
	})
	Corner(list, 9)
	Rim(list, 0.84, 0.95, 0)
	Pad(list, 4, 4, 4, 4)
	List(list, GAP)
	local none = New("TextLabel", {
		Name = "None", Text = "Nothing matches", TextSize = 13, Size = UDim2.new(1, 0, 0, ITEM), Visible = false,
		Bind = { TextColor3 = "Muted" }, Parent = list,
	})

	local items, hits, finder = {}, 0, nil
	local obj = { Type = "Dropdown", Value = nil, _reink = nil }

	local function summary()
		if multi then
			local names = {}
			for _, opt in ipairs(options) do
				if chosen[opt] then names[#names + 1] = tostring(opt) end
			end
			if #names == 0 then return "None" end
			if #names <= 2 then return table.concat(names, ", ") end
			return #names .. " selected"
		end
		return single ~= nil and tostring(single) or "None"
	end

	local function isSelected(opt)
		if multi then return chosen[opt] == true end
		return single == opt
	end

	local function currentValue()
		if multi then
			local out = {}
			for _, opt in ipairs(options) do
				if chosen[opt] then out[#out + 1] = opt end
			end
			return out
		end
		return single
	end

	local function reink()
		local own = not multi and hue(single) or nil
		if own == nil then own = o.ValueColor end
		Extra.Recolor(valInk, own, true)
	end

	local function divide(text)
		local w = head.AbsoluteSize.X / Extra.ScaleOf(head)
		if w < 60 then return end
		local a, b = (utf8.len(nameLbl.Text) or #nameLbl.Text) * 7.2 + 22, (utf8.len(text) or #text) * 6.8 + 42
		local at = w / 2
		if a > at then at = math.min(a, math.max(w - b, at)) elseif b > at then at = math.max(a, w - b) end
		share = math.clamp(at / w, 0.25, 0.75)
		nameLbl.Size, valLbl.Size = UDim2.new(share, -14, 1, 0), UDim2.new(1 - share, -40, 1, 0)
		Snap(valLbl, { Position = UDim2.new(share, 0, 0, 0) })
	end
	head:GetPropertyChangedSignal("AbsoluteSize"):Connect(Guard(function() divide(valLbl.Text) end))

	local function paint(instant)
		local text = summary()
		reink()
		divide(text)
		if valLbl.Text ~= text then
			valLbl.Text = text
			if not instant then
				Snap(valLbl, { TextTransparency = 1, Position = UDim2.new(share, 8, 0, 0) })
				Spring(valLbl, { TextTransparency = 0, Position = UDim2.new(share, 0, 0, 0) }, Presets.Smooth)
			end
		end
		for _, it in ipairs(items) do
			local sel = isSelected(it.opt)
			local textC = sel and Theme.Text or Theme.SubText
			local bar = UDim2.fromOffset(3, sel and 14 or 0)
			if instant then
				Snap(it.label, { TextColor3 = textC })
				Snap(it.bar, { Size = bar })
			else
				Spring(it.label, { TextColor3 = textC }, Presets.Smooth)
				Spring(it.bar, { Size = bar }, Presets.Bouncy)
			end
		end
	end

	obj._reink = reink
	local function listTop()
		return HEAD + 6 + (finder and finder.On and finder.Tall + 6 or 0)
	end
	local function listHeight()
		local n = math.clamp(hits, 1, MAXV)
		return n * ITEM + (n - 1) * GAP + 8
	end
	local function openHeight()
		return #options > 0 and (listTop() + listHeight() + 1) or HEAD
	end

	local function choose(opt)
		if multi then
			chosen[opt] = not chosen[opt] or nil
		else
			single = opt
		end
		obj.Value = currentValue()
		setFlag(o, obj.Value)
		paint()
		fire(o, obj.Value)
		if not stay then obj:Toggle(false) end
	end

	local function sift()
		local q = finder and finder.Query or ""
		local words = {}
		for w in q:gmatch("%S+") do words[#words + 1] = w end
		hits = 0
		for _, it in ipairs(items) do
			local fits = true
			for _, w in ipairs(words) do fits = fits and string.find(it.low, w, 1, true) ~= nil end
			it.btn.Visible = fits
			if fits then hits = hits + 1 end
			it.label.RichText = q ~= ""
			it.label.Text = q ~= "" and Extra.Match(tostring(it.opt), #words == 1 and words[1] or q) or tostring(it.opt)
		end
		none.Visible = hits == 0 and #options > 0
	end

	local function fit(instant)
		local size, place = UDim2.new(1, -2, 0, listHeight()), UDim2.fromOffset(1, listTop())
		if open and not instant then
			Spring(list, { Size = size, Position = place }, Presets.Smooth)
			Spring(holder, { Size = UDim2.new(1, 0, 0, openHeight()) }, Presets.Smooth)
		else
			Snap(list, { Size = size, Position = place })
			if open then Snap(holder, { Size = UDim2.new(1, 0, 0, openHeight()) }) end
		end
	end

	local function wantsFinder()
		local want = o.Searchable
		if want == nil and win then want = win._dropSearch end
		if want == nil then want = 8 end
		if type(want) == "number" then return #options >= want end
		return want == true and #options > 0
	end

	local function look()
		local want = wantsFinder()
		if want and not finder then
			finder = Extra.Finder(holder, HEAD + 6, o.SearchText or "Search", function()
				sift()
				list.CanvasPosition = Vector2.new()
				fit()
			end, function()
				for _, it in ipairs(items) do
					if it.btn.Visible then
						choose(it.opt)
						break
					end
				end
			end)
		end
		if finder and (want or not open) then finder.Show(want) end
	end

	local function build()
		for _, it in ipairs(items) do it.btn:Destroy() end
		items = {}
		for i, opt in ipairs(options) do
			local btn = New("TextButton", {
				Text = "", Size = UDim2.new(1, 0, 0, ITEM), BackgroundTransparency = 1,
				Bind = { BackgroundColor3 = "Element" }, LayoutOrder = i, Parent = list,
			})
			Corner(btn, 7)
			local bar = New("Frame", {
				Size = UDim2.fromOffset(3, 0), AnchorPoint = Vector2.new(0, 0.5), Position = UDim2.new(0, 5, 0.5, 0),
				BackgroundColor3 = WHITE, Parent = btn,
			})
			Corner(bar, "full")
			AccentGradient(bar, 90)
			local label = New("TextLabel", {
				Text = tostring(opt), Size = UDim2.new(1, -22, 1, 0), Position = UDim2.fromOffset(16, 0),
				TextXAlignment = Enum.TextXAlignment.Left, TextSize = 13, TextColor3 = Theme.SubText, Parent = btn,
			})
			local own = hue(opt)
			if own ~= nil then Extra.Words(label, nil, "Option", own) end
			local colors = rawget(o, "_swatch") and o._swatch(opt)
			if colors then Palette.Swatch(btn, colors) end
			OnHover(btn, function() Spring(btn, { BackgroundTransparency = 0 }, Presets.Smooth) end,
				function() Spring(btn, { BackgroundTransparency = 1 }, Presets.Gentle) end)
			btn.MouseButton1Click:Connect(Tap(Guard(function() choose(opt) end)))
			items[#items + 1] = { opt = opt, low = string.lower(tostring(opt)), btn = btn, bar = bar, label = label }
		end
		look()
		sift()
		fit()
		paint(true)
	end

	function obj:Toggle(state)
		if state == nil then state = not open end
		if state == open then return end
		if state then
			look()
			if finder then finder.Clear() end
			fit(true)
		elseif finder and UserInputService:GetFocusedTextBox() == finder.Box then
			finder.Box:ReleaseFocus()
		end
		open = state
		Spring(holder, { Size = UDim2.new(1, 0, 0, open and openHeight() or HEAD) }, open and Presets.Glide or Presets.Smooth)
		Spring(chevron, { Rotation = open and 90 or 0 }, Presets.Bouncy)
		Spring(rim, { Color = open and Theme.Accent or WHITE }, Presets.Smooth)
		if open then
			local first = math.floor(list.CanvasPosition.Y / (ITEM + GAP))
			for i, it in ipairs(items) do
				local at = i - 1 - first
				if at >= 0 and at <= MAXV then
					Snap(it.label, { TextTransparency = 1, Position = UDim2.fromOffset(28, 0) })
					Delay(at * 0.035, function()
						if it.label.Parent then
							Spring(it.label, { TextTransparency = 0, Position = UDim2.fromOffset(16, 0) }, Presets.Glide)
						end
					end)
				end
			end
		end
	end

	function obj:Set(v, silent)
		if multi then
			chosen = {}
			for _, opt in ipairs(type(v) == "table" and v or {}) do chosen[opt] = true end
		else
			single = v
		end
		self.Value = currentValue()
		setFlag(o, self.Value)
		paint()
		if not silent then fire(o, self.Value) end
	end
	function obj:Get() return currentValue() end
	function obj:Refresh(newOptions, keep)
		options = newOptions or {}
		local here = {}
		for _, opt in ipairs(options) do here[opt] = true end
		if not keep or not here[single] then single = nil end
		for opt in pairs(chosen) do
			if not keep or not here[opt] then chosen[opt] = nil end
		end
		build()
		self.Value = currentValue()
		setFlag(o, self.Value)
	end
	function obj:Destroy() holder:Destroy() end

	HoverRow(head, rim)
	head.MouseButton1Click:Connect(Tap(Guard(function() obj:Toggle() end)))

	if multi then
		for _, v in ipairs(type(o.Default) == "table" and o.Default or {}) do chosen[v] = true end
	else
		single = o.Default
	end
	build()
	react(holder, function() paint() end)
	obj.Value = currentValue()
	register(o, obj, obj.Value)
	return obj
end

function SectionAPI:AddTextbox(o)
	local value = tostring(o.Default or "")
	local row, rim = Row(self, 40)
	local label = Title(row, o.Name or "Textbox", 14, 0.42)
	Extra.Words(label, "Names", "Text", o.TextColor)

	local box = New("Frame", {
		Size = UDim2.new(0.58, -18, 0, 28), AnchorPoint = Vector2.new(1, 0.5), Position = UDim2.new(1, -8, 0.5, 0),
		ClipsDescendants = true, Bind = { BackgroundColor3 = "Background" }, Parent = row,
	})
	Corner(box, 7)
	local stroke = New("UIStroke", { Thickness = 1, Transparency = 0.3, Bind = { Color = "Stroke" }, Parent = box })
	local tb = New("TextBox", {
		Text = value, PlaceholderText = o.Placeholder or "Type here...", ClearTextOnFocus = false,
		Size = UDim2.new(1, -18, 1, 0), Position = UDim2.fromOffset(9, 0), TextSize = 13,
		TextXAlignment = Enum.TextXAlignment.Left, TextTruncate = Enum.TextTruncate.AtEnd,
		Bind = { PlaceholderColor3 = "Muted" }, Parent = box,
	})
	Extra.Words(tb, "Values", "Value", o.ValueColor)
	local line = New("Frame", {
		Size = UDim2.new(0, 0, 0, 2), AnchorPoint = Vector2.new(0.5, 1), Position = UDim2.new(0.5, 0, 1, 0),
		BackgroundColor3 = WHITE, Parent = box,
	})
	AccentGradient(line, 0)

	local obj = { Type = "Textbox", Value = value }
	function obj:Set(v, silent)
		value = tostring(v)
		tb.Text = value
		self.Value = value
		setFlag(o, value)
		if not silent then fire(o, value) end
	end
	function obj:Get() return value end
	function obj:Destroy() row:Destroy() end

	if o.Numeric then
		tb:GetPropertyChangedSignal("Text"):Connect(Guard(function()
			local clean = tb.Text:gsub("[^%d%.%-]", "")
			if clean ~= tb.Text then tb.Text = clean end
		end))
	end
	tb.Focused:Connect(Guard(function()
		Spring(line, { Size = UDim2.new(1, -14, 0, 2) }, Presets.Fluid)
		Spring(stroke, { Color = Theme.Accent, Transparency = 0.25 }, Presets.Smooth)
		Spring(label, { TextColor3 = Theme.Accent:Lerp(WHITE, 0.35) }, Presets.Smooth)
	end))
	tb.FocusLost:Connect(Guard(function(enter)
		Spring(line, { Size = UDim2.new(0, 0, 0, 2) }, Presets.Smooth)
		Spring(stroke, { Color = Theme.Stroke, Transparency = 0.3 }, Presets.Gentle)
		Spring(label, { TextColor3 = Theme.Text }, Presets.Gentle)
		if tb.Text ~= value or enter then obj:Set(tb.Text) end
	end))
	HoverRow(row, rim)

	register(o, obj, value)
	return obj
end

Extra.Mouse = { MouseButton1 = "Left click", MouseButton2 = "Right click", MouseButton3 = "Middle click" }
Extra.Clicks = {
	LeftClick = "MouseButton1", RightClick = "MouseButton2", MiddleClick = "MouseButton3",
	MouseLeftButton = "MouseButton1", MouseRightButton = "MouseButton2", MouseMiddleButton = "MouseButton3",
}

local function asKey(k)
	local name = typeof(k) == "EnumItem" and k.Name or k
	if type(name) ~= "string" then return k end
	name = Extra.Clicks[name] or name
	if Extra.Mouse[name] then return Enum.UserInputType[name] end
	if name ~= k then return k end
	local ok, code = pcall(function() return Enum.KeyCode[name] end)
	return ok and code or nil
end

function Extra.KeyName(k) return Extra.Mouse[k.Name] or k.Name end

function Extra.KeyOf(input)
	local code, kind = input.KeyCode, input.UserInputType
	if code ~= nil and code ~= Enum.KeyCode.Unknown then return code end
	return kind ~= nil and Extra.Mouse[kind.Name] and kind or nil
end

Extra.Plainly = { Return = true, KeypadEnter = true, Escape = true, Slash = true, Tab = true }

function Extra.Typing()
	local ok, busy = pcall(function() return UserInputService:GetFocusedTextBox() ~= nil end)
	if ok and busy then return true end
	ok, busy = pcall(function() return game:GetService("TextChatService").ChatInputBarConfiguration.IsFocused end)
	if ok and busy == true then return true end
	ok, busy = pcall(function() return game:GetService("GuiService").MenuIsOpen end)
	return ok and busy == true
end

function Extra.OverButton(at)
	local ok, list = pcall(function() return LocalPlayer:FindFirstChildOfClass("PlayerGui"):GetGuiObjectsAtPosition(at.X, at.Y) end)
	if not ok or type(list) ~= "table" then return true end
	for _, gui in ipairs(list) do
		if gui:IsA("GuiButton") or gui:IsA("TextBox") or gui.Active then return true end
	end
	return false
end

function Extra.Taken(input, processed, shared)
	if not processed then return false end
	if shared == false then return true end
	local kind, code = input.UserInputType, input.KeyCode
	if kind ~= nil and Extra.Mouse[kind.Name] then
		local ok, bound = pcall(function()
			for _, action in pairs(game:GetService("ContextActionService"):GetAllBoundActionInfo()) do
				for _, v in ipairs(action.inputTypes or {}) do
					if v == kind then return true end
				end
			end
			return false
		end)
		return not (ok and bound and not Extra.OverButton(input.Position))
	end
	return code ~= nil and Extra.Plainly[code.Name] == true or Extra.Typing()
end

function Extra.KeyDown(input)
	local key = Extra.KeyOf(input)
	if key and Extra.Mouse[key.Name] and Extra.Covered(input.Position) then return nil end
	return key
end

function SectionAPI:AddKeybind(o)
	local key = asKey(o.Default)
	local listening, picked = false, false
	local mode = o.Mode or "Press"
	local win = self.Window
	local entry = { Name = o.Name or "Keybind", Mode = mode, Active = false }
	local function ping(pressed)
		local f = win._bindPing
		if f then f(entry, pressed) end
	end
	local function free() return not (win.Destroyed or win._gated or win._blocked or win._choosing) end

	local row, rim = Row(self, 38)
	local label = Title(row, o.Name or "Keybind", 14, 1)
	label.Size = UDim2.new(1, -110, 1, 0)
	Extra.Words(label, "Names", "Text", o.TextColor)

	local chip = New("TextButton", {
		Text = "", Size = UDim2.fromOffset(60, 24), AnchorPoint = Vector2.new(1, 0.5), Position = UDim2.new(1, -9, 0.5, 0),
		Bind = { BackgroundColor3 = "Background" }, Parent = row,
	})
	Corner(chip, 7)
	local chipStroke = New("UIStroke", { Thickness = 1, Transparency = 0.3, Bind = { Color = "Stroke" }, Parent = chip })
	local chipText = New("TextLabel", {
		Text = "", FontFace = Fonts.Mono, TextSize = 12, Size = UDim2.fromScale(1, 1), Bind = { TextColor3 = "SubText" }, Parent = chip,
	})

	Extra.Words(chipText, "Values", "Value", o.ValueColor)
	local pulse
	local function paint()
		local txt = listening and "..." or (key and Extra.KeyName(key) or "None")
		chipText.Text = txt
		local w = math.max(TextService:GetTextSize(txt, 12, Enum.Font.RobotoMono, Vector2.new(1000, 100)).X + 22, 40)
		Spring(chip, { Size = UDim2.fromOffset(w, 24) }, Presets.Glide)
		Spring(chipText, { TextColor3 = listening and Theme.Accent or (key and Theme.Text or Theme.Muted) }, Presets.Smooth)
		Spring(chipStroke, { Color = listening and Theme.Accent or Theme.Stroke }, Presets.Smooth)
		if listening then
			if not pulse then
				local t = 0
				Snap(chipStroke, { Transparency = 0 })
				pulse = function(dt)
					if not chip.Parent then Tickers[pulse] = nil; return end
					t = t + dt
					chipStroke.Transparency = 0.15 + 0.5 * (0.5 + 0.5 * math.sin(t * 7))
				end
				Tickers[pulse] = true
			end
		else
			if pulse then Tickers[pulse] = nil; pulse = nil end
			Spring(chipStroke, { Transparency = 0.3 }, Presets.Smooth)
		end
	end
	react(row, paint)

	local obj = { Type = "Keybind", Value = key, Mode = mode, Active = false, _lockTap = nil }
	function obj:Set(k, silent)
		k = asKey(k)
		key = k
		self.Value = k
		listening = false
		setFlag(o, k)
		paint()
		ping()
		if not silent and o.Changed then
			local blocked = rawget(o, "_nyxBlocked")
			if not (blocked and blocked()) then task.spawn(Guard(o.Changed, "Changed of '" .. tostring(o.Name or o.Flag or "keybind") .. "'"), k) end
		end
	end
	function obj:Get() return key end
	function obj:_off()
		if not entry.Active then return end
		entry.Active, obj.Active = false, false
		ping()
		if o.Callback then task.spawn(Guard(o.Callback, "callback of '" .. tostring(o.Name or o.Flag or "keybind") .. "'"), false) end
	end
	function obj:_press(down, tapped)
		if not down then
			if mode == "Hold" then obj:_off() end
			return true
		end
		if not free() then return false end
		local blocked = rawget(o, "_nyxBlocked")
		if blocked and blocked() then
			if tapped and obj._lockTap then obj:_lockTap() end
			return false
		end
		if listening then
			listening = false
			paint()
		end
		if mode == "Hold" then
			if entry.Active then return true end
			entry.Active, obj.Active = true, true
			ping()
			fire(o, true)
		elseif mode == "Toggle" then
			entry.Active = not entry.Active
			obj.Active = entry.Active
			ping()
			fire(o, entry.Active)
		else
			ping(true)
			fire(o, key)
		end
		return true
	end
	local conns = {}
	function obj:Destroy()
		listening = false
		for _, c in ipairs(conns) do c:Disconnect() end
		for i, e in ipairs(win._binds) do
			if e == entry then
				table.remove(win._binds, i)
				break
			end
		end
		row:Destroy()
		ping()
	end
	entry.Obj, entry.Row = obj, row
	table.insert(win._binds, entry)
	ping()

	chip.MouseButton1Click:Connect(Tap(Guard(function()
		if picked then return end
		listening = not listening
		paint()
	end)))

	conns[1] = win:_conn(UserInputService.InputBegan:Connect(Guard(function(input, processed)
		if listening then
			local kind = input.UserInputType
			local left = kind == Enum.UserInputType.MouseButton1
			if kind == Enum.UserInputType.Keyboard then
				if input.KeyCode == Enum.KeyCode.Escape or input.KeyCode == Enum.KeyCode.Backspace then
					obj:Set(nil)
				else
					obj:Set(input.KeyCode)
				end
			elseif Extra.Mouse[kind.Name] and o.Mouse ~= false and (not left or o.Mouse == "All") then
				picked = left
				obj:Set(kind)
			elseif left or kind == Enum.UserInputType.Touch then
				local a, z, x, y = chip.AbsolutePosition, chip.AbsoluteSize, input.Position.X, input.Position.Y
				if x < a.X - 8 or x > a.X + z.X + 8 or y < a.Y - 8 or y > a.Y + z.Y + 8 then
					listening = false
					paint()
				end
			end
			return
		end
		if not key or Extra.KeyDown(input) ~= key then return end
		local shared = o.Shared
		if shared == nil then shared = win._shared end
		if not Extra.Taken(input, processed, shared) then obj:_press(true) end
	end)))
	conns[2] = win:_conn(UserInputService.InputEnded:Connect(Guard(function(input)
		if picked and input.UserInputType == Enum.UserInputType.MouseButton1 then Delay(0.1, function() picked = false end) end
		if not listening and key and Extra.KeyOf(input) == key then obj:_press(false) end
	end)))

	HoverRow(row, rim)
	register(o, obj, key)
	return obj
end

function SectionAPI:AddColorPicker(o)
	local HEAD, PH = 38, 110
	local h, s, v = (typeof(o.Default) == "Color3" and o.Default or Theme.Accent):ToHSV()
	local open = false

	local holder = New("Frame", {
		Size = UDim2.new(1, 0, 0, HEAD), BackgroundTransparency = 1, ClipsDescendants = true,
		LayoutOrder = nextOrder(self), Parent = self.Card,
	})
	local head = New("TextButton", { Text = "", Position = UDim2.fromOffset(1, 1), Size = UDim2.new(1, -2, 0, HEAD - 2), Bind = { BackgroundColor3 = "Element" }, Parent = holder })
	Corner(head, 9)
	Shade(head, 0.16)
	local rim = Rim(head, 0.78, 0.94, RIM_IDLE)
	local label = Title(head, o.Name or "Color", 14, 1)
	label.Size = UDim2.new(1, -118, 1, 0)
	Extra.Words(label, "Names", "Text", o.TextColor)

	local hex = New("TextLabel", {
		Text = "", FontFace = Fonts.Mono, TextSize = 12, Size = UDim2.new(0, 70, 1, 0),
		AnchorPoint = Vector2.new(1, 0), Position = UDim2.new(1, -48, 0, 0), TextXAlignment = Enum.TextXAlignment.Right,
		Bind = { TextColor3 = "SubText" }, Parent = head,
	})
	Extra.Words(hex, "Values", "Value", o.ValueColor)
	local swatch = New("Frame", {
		Size = UDim2.fromOffset(26, 18), AnchorPoint = Vector2.new(1, 0.5), Position = UDim2.new(1, -12, 0.5, 0),
		BackgroundColor3 = Color3.fromHSV(h, s, v), Parent = head,
	})
	Corner(swatch, 6)
	Rim(swatch, 0.55, 0.85, 0)

	local panel = New("Frame", {
		Position = UDim2.fromOffset(1, HEAD + 6), Size = UDim2.new(1, -2, 0, PH + 16),
		Bind = { BackgroundColor3 = "Surface" }, Parent = holder,
	})
	Corner(panel, 9)
	Rim(panel, 0.84, 0.95, 0)

	local sv = New("Frame", {
		Position = UDim2.fromOffset(8, 8), Size = UDim2.new(1, -40, 0, PH), BackgroundColor3 = Color3.fromHSV(h, 1, 1),
		ClipsDescendants = true, Parent = panel,
	})
	Corner(sv, 7)
	local whiteL = New("Frame", { Size = UDim2.fromScale(1, 1), BackgroundColor3 = WHITE, Parent = sv })
	Corner(whiteL, 7)
	New("UIGradient", { Transparency = NumberSequence.new(0, 1), Parent = whiteL })
	local blackL = New("Frame", { Size = UDim2.fromScale(1, 1), BackgroundColor3 = BLACK, Parent = sv })
	Corner(blackL, 7)
	New("UIGradient", { Rotation = 90, Transparency = NumberSequence.new(1, 0), Parent = blackL })
	local cursor = New("Frame", {
		Size = UDim2.fromOffset(14, 14), AnchorPoint = Vector2.new(0.5, 0.5), BackgroundTransparency = 1, ZIndex = 3, Parent = sv,
	})
	Corner(cursor, "full")
	New("UIStroke", { Thickness = 2, Color = WHITE, Parent = cursor })
	local cursorScale = New("UIScale", { Parent = cursor })

	local hueBar = New("Frame", {
		Position = UDim2.new(1, -24, 0, 8), Size = UDim2.fromOffset(14, PH), BackgroundColor3 = WHITE, Parent = panel,
	})
	Corner(hueBar, 7)
	local hueKeys = {}
	for i = 0, 6 do hueKeys[#hueKeys + 1] = ckp(i / 6, Color3.fromHSV((i / 6) % 1, 1, 1)) end
	New("UIGradient", { Rotation = 90, Color = ColorSequence.new(hueKeys), Parent = hueBar })
	local hueMark = New("Frame", {
		Size = UDim2.fromOffset(20, 6), AnchorPoint = Vector2.new(0.5, 0.5), BackgroundColor3 = WHITE, ZIndex = 3, Parent = hueBar,
	})
	Corner(hueMark, 3)
	New("UIStroke", { Thickness = 1.5, Color = BLACK, Transparency = 0.6, Parent = hueMark })

	local obj = { Type = "ColorPicker" }

	local function paint(instant)
		local col = Color3.fromHSV(h, s, v)
		hex.Text = "#" .. col:ToHex():upper()
		local cp, hp = UDim2.fromScale(s, 1 - v), UDim2.new(0.5, 0, h, 0)
		if instant then
			Snap(cursor, { Position = cp })
			Snap(hueMark, { Position = hp })
			Snap(swatch, { BackgroundColor3 = col })
			Snap(sv, { BackgroundColor3 = Color3.fromHSV(h, 1, 1) })
		else
			Spring(cursor, { Position = cp }, Presets.Fast)
			Spring(hueMark, { Position = hp }, Presets.Fast)
			Spring(swatch, { BackgroundColor3 = col }, Presets.Smooth)
			Spring(sv, { BackgroundColor3 = Color3.fromHSV(h, 1, 1) }, Presets.Fast)
		end
		obj.Value = col
		setFlag(o, col)
		return col
	end
	paint(true)

	function obj:Set(c, silent)
		h, s, v = c:ToHSV()
		local col = paint()
		if not silent then fire(o, col) end
	end
	function obj:Get() return Color3.fromHSV(h, s, v) end
	function obj:Destroy() holder:Destroy() end

	local section = self
	Dragger(sv, function()
		LockScroll(section, true)
		Spring(cursorScale, { Scale = 1.35 }, Presets.Bouncy)
	end, function(pos)
		s = math.clamp((pos.X - sv.AbsolutePosition.X) / math.max(sv.AbsoluteSize.X, 1), 0, 1)
		v = 1 - math.clamp((pos.Y - sv.AbsolutePosition.Y) / math.max(sv.AbsoluteSize.Y, 1), 0, 1)
		fire(o, paint())
	end, function()
		LockScroll(section, false)
		Spring(cursorScale, { Scale = 1 }, Presets.Bouncy)
	end)

	Dragger(hueBar, function() LockScroll(section, true) end, function(pos)
		h = math.clamp((pos.Y - hueBar.AbsolutePosition.Y) / math.max(hueBar.AbsoluteSize.Y, 1), 0, 0.999)
		fire(o, paint())
	end, function() LockScroll(section, false) end)

	HoverRow(head, rim)
	head.MouseButton1Click:Connect(Tap(Guard(function()
		open = not open
		Spring(holder, { Size = UDim2.new(1, 0, 0, open and (HEAD + 7 + PH + 16) or HEAD) }, open and Presets.Glide or Presets.Smooth)
		Spring(rim, { Color = open and Theme.Accent or WHITE }, Presets.Smooth)
	end)))

	register(o, obj, obj.Value)
	return obj
end

function SectionAPI:AddLabel(text)
	local o = type(text) == "table" and text or {}
	if type(text) == "table" then text = text.Text or text.Name end
	local lbl = New("TextLabel", {
		Text = tostring(text or ""), TextSize = 13, TextWrapped = true, TextXAlignment = Enum.TextXAlignment.Left,
		Size = UDim2.new(1, 0, 0, 0), AutomaticSize = Enum.AutomaticSize.Y, LayoutOrder = nextOrder(self),
		Bind = { TextColor3 = "SubText" }, Parent = self.Card,
	})
	Pad(lbl, 4, 2, 4, 2)
	Extra.Words(lbl, "Content", "Text", o.TextColor)
	local obj = { Type = "Label" }
	function obj:Set(t) lbl.Text = tostring(t) end
	function obj:Destroy() lbl:Destroy() end
	return obj
end

function SectionAPI:AddParagraph(o)
	local box = New("Frame", {
		Size = UDim2.new(1, 0, 0, 0), AutomaticSize = Enum.AutomaticSize.Y, LayoutOrder = nextOrder(self),
		Bind = { BackgroundColor3 = "Element" }, Parent = self.Card,
	})
	Corner(box, 9)
	Shade(box, 0.12)
	Rim(box, 0.8, 0.95, RIM_IDLE)
	Pad(box, 14, 11, 14, 12)
	List(box, 4)
	local title = New("TextLabel", {
		Text = o.Title or "", FontFace = Fonts.Bold, TextSize = 14, TextXAlignment = Enum.TextXAlignment.Left,
		Size = UDim2.new(1, 0, 0, 0), AutomaticSize = Enum.AutomaticSize.Y, TextWrapped = true, LayoutOrder = 1, Parent = box,
	})
	local body = New("TextLabel", {
		Text = o.Content or "", TextSize = 13, TextXAlignment = Enum.TextXAlignment.Left, TextWrapped = true,
		Size = UDim2.new(1, 0, 0, 0), AutomaticSize = Enum.AutomaticSize.Y, LayoutOrder = 2, LineHeight = 1.1,
		Bind = { TextColor3 = "SubText" }, Parent = box,
	})
	Extra.Words(title, "Headings", "Title", o.TitleColor)
	Extra.Words(body, "Content", "Text", o.TextColor)
	local obj = { Type = "Paragraph" }
	function obj:Set(t, c)
		if t then title.Text = t end
		if c then body.Text = c end
	end
	function obj:Destroy() box:Destroy() end
	return obj
end

function SectionAPI:AddDivider()
	local d = New("Frame", {
		Size = UDim2.new(1, 0, 0, 1), LayoutOrder = nextOrder(self), Bind = { BackgroundColor3 = "Stroke" }, Parent = self.Card,
	})
	New("UIGradient", { Transparency = NumberSequence.new({ nkp(0, 1), nkp(0.5, 0.2), nkp(1, 1) }), Parent = d })
	return { Type = "Divider", Destroy = function() d:Destroy() end }
end


local function lockLabel(lock)
	if lock.premium then return "Premium" end
	if type(lock.reason) == "string" and #lock.reason > 0 and #lock.reason <= 18 then return lock.reason end
	return "Locked"
end

local function lockMessage(lock)
	if type(lock.reason) == "string" and lock.reason ~= "" then return lock.reason end
	return lock.premium and "This is a premium feature. Enter a key to unlock it." or "This is locked right now."
end

local RESETS = { Toggle = true, Slider = true, RangeSlider = true, Dropdown = true, ColorPicker = true }
local function sameValue(a, b)
	if type(a) ~= "table" or type(b) ~= "table" then return a == b end
	if #a ~= #b then return false end
	for i = 1, #a do
		if a[i] ~= b[i] then return false end
	end
	return true
end

local function newLock(premium, reason)
	return { premium = premium == true, reason = reason }
end

local function lockFrom(o, win)
	if o.Premium and not (win and win.KeyValid) then return newLock(true, o.LockReason) end
	if o.Locked then return newLock(false, type(o.Locked) == "string" and o.Locked or o.LockReason) end
	return nil
end

local function LockClicked(win, lock)
	if lock.premium and win and win.KeySystem and not win.KeyValid and win.OpenKey then
		win:OpenKey()
		return
	end
	if lock.plan and win and win._plans and win.OpenPlans then
		win:OpenPlans()
		return
	end
	if win then
		local now = os.clock()
		if win._lockNote and now - win._lockNote < 1.5 then return end
		win._lockNote = now
	end
	Library:Notify({
		Title = lock.premium and "Premium feature" or "Locked", Content = lockMessage(lock),
		Type = "warning", Icon = "lock", Duration = 3,
	})
end

local SHAKE = { 34, 0.22 }

local function LockChip(parent, small)
	local chip = New("Frame", {
		AutomaticSize = Enum.AutomaticSize.X, Size = UDim2.fromOffset(0, small and 16 or 20),
		AnchorPoint = Vector2.new(1, 0.5), BackgroundTransparency = 1, Parent = parent,
	})
	NonInteract(chip)
	List(chip, small and 5 or 6, true).VerticalAlignment = Enum.VerticalAlignment.Center
	local icSize = small and 12 or 14
	local lockIc = DrawIcon(chip, "lock", icSize, WHITE)
	local crownIc = DrawIcon(chip, "crown", icSize, WHITE)
	lockIc.Holder.LayoutOrder, crownIc.Holder.LayoutOrder = 1, 1
	local text = New("TextLabel", {
		Text = "Locked", FontFace = Fonts.Medium, TextSize = small and 11 or 12, AutomaticSize = Enum.AutomaticSize.X,
		Size = UDim2.fromScale(0, 1), LayoutOrder = 2, TextColor3 = WHITE, Parent = chip,
	})
	local textG = New("UIGradient", { Parent = text })
	local api = { Frame = chip, Base = UDim2.new(), Lock = nil }
	function api:Place(pos) self.Base, chip.Position = pos, pos end
	local function paint()
		local lock = api.Lock
		if not lock then return end
		local premium = lock.premium == true
		lockIc.Holder.Visible = not premium
		crownIc.Holder.Visible = premium
		if premium then
			crownIc:Paint(Theme.Accent:Lerp(WHITE, 0.35))
			text.TextColor3 = WHITE
			textG.Enabled = true
		else
			lockIc:Paint(Theme.SubText)
			textG.Enabled = false
			text.TextColor3 = Theme.SubText
		end
	end
	Palette.Paint(textG, 0.45, 0.3)
	react(chip, paint)
	function api:Set(lock)
		self.Lock = lock
		text.Text = lockLabel(lock)
		paint()
	end
	function api:Shake()
		Snap(chip, { Position = self.Base + UDim2.fromOffset(6, 0) })
		Spring(chip, { Position = self.Base }, SHAKE)
	end
	return api
end

local VEIL = 0
local function Veil(root, onClick, label)
	local veil = New("TextButton", {
		Text = "", Size = UDim2.fromScale(1, 1), BackgroundTransparency = 1, Visible = false, ZIndex = 40,
		Bind = { BackgroundColor3 = "Element" }, Parent = root,
	})
	Corner(veil, 9)
	New("UIGradient", {
		Transparency = NumberSequence.new({ nkp(0, 0.5), nkp(0.46, 0.5), nkp(0.7, 0.03), nkp(1, 0.03) }),
		Parent = veil,
	})
	local chip = LockChip(veil)
	chip:Place(UDim2.new(1, -14, 0, 19))
	local chipFade = GroupFade({ chip.Frame })
	chipFade.A = 1
	local state = { shown = false, chip = false }
	local cap, wasTrunc
	local function fit()
		if not (label and label.Parent) then return end
		if not (state.shown and state.chip) then
			if cap then
				cap:Destroy()
				cap = nil
				label.TextTruncate = wasTrunc
			end
			return
		end
		local cf = chip.Frame
		local k = cf.AbsoluteSize.Y / math.max(cf.Size.Y.Offset, 1)
		if k <= 0 then return end
		local left = (label.AbsolutePosition.X - root.AbsolutePosition.X) / k
		local room = root.AbsoluteSize.X / k - 14 - cf.AbsoluteSize.X / k - left - 12
		if not cap then
			wasTrunc = label.TextTruncate
			label.TextTruncate = Enum.TextTruncate.AtEnd
			cap = New("UISizeConstraint", { Parent = label })
		end
		cap.MaxSize = Vector2.new(math.max(24, math.floor(room)), math.huge)
	end
	if label then
		chip.Frame:GetPropertyChangedSignal("AbsoluteSize"):Connect(Guard(fit))
		root:GetPropertyChangedSignal("AbsoluteSize"):Connect(Guard(fit))
	end
	veil.MouseButton1Click:Connect(Tap(Guard(function()
		if state.chip then chip:Shake() end
		onClick()
	end)))
	local v = {}
	function v:Show(lock, withChip, instant)
		if withChip then chip:Set(lock) end
		local g = veil:FindFirstChildOfClass("UIGradient")
		if g then
			g.Transparency = withChip and NumberSequence.new({ nkp(0, 0.5), nkp(0.46, 0.5), nkp(0.7, 0.03), nkp(1, 0.03) })
				or NumberSequence.new(0.45)
		end
		LockedRoots[root] = true
		veil.Visible = true
		if instant then
			Snap(veil, { BackgroundTransparency = VEIL })
			Snap(chipFade, { A = withChip and 0 or 1 })
		else
			Spring(veil, { BackgroundTransparency = VEIL }, Presets.Smooth)
			Spring(chipFade, { A = withChip and 0 or 1 }, Presets.Smooth)
		end
		state.shown, state.chip = true, withChip
		fit()
		Delay(0, fit)
	end
	function v:Hide(instant)
		LockedRoots[root] = nil
		if not state.shown then return end
		state.shown, state.chip = false, false
		fit()
		if instant then
			Snap(chipFade, { A = 1 })
			Snap(veil, { BackgroundTransparency = 1 })
			veil.Visible = false
			return
		end
		Spring(chipFade, { A = 1 }, Presets.Snappy)
		Spring(veil, { BackgroundTransparency = 1 }, Presets.Smooth, function()
			if not state.shown then veil.Visible = false end
		end)
	end
	return v
end

Extra.Tips = setmetatable({}, { __mode = "k" })
Extra.Hooked = setmetatable({}, { __mode = "k" })

function Extra.TipView(win)
	if win._tip then return win._tip end
	local gui = win.Gui
	local box = New("Frame", {
		Size = UDim2.fromOffset(10, 10), Visible = false, ZIndex = 60, BackgroundTransparency = 0.03,
		Bind = { BackgroundColor3 = "Surface" }, Parent = gui,
	})
	NonInteract(box)
	Corner(box, 8)
	Shade(box, 0.18)
	New("UIStroke", { Thickness = 1, Transparency = 0.35, ApplyStrokeMode = Enum.ApplyStrokeMode.Border, Bind = { Color = "Stroke" }, Parent = box })
	local edge = New("Frame", { Size = UDim2.new(0, 2, 1, -12), Position = UDim2.fromOffset(0, 6), BackgroundColor3 = WHITE, Parent = box })
	Corner(edge, "full")
	AccentGradient(edge, 90)
	local label = New("TextLabel", {
		Text = "", TextSize = 12, TextWrapped = true, TextXAlignment = Enum.TextXAlignment.Left, TextYAlignment = Enum.TextYAlignment.Top,
		LineHeight = 1.05, Position = UDim2.fromOffset(11, 6), Size = UDim2.new(1, -20, 1, -12), Bind = { TextColor3 = "Text" }, Parent = box,
	})
	Extra.Words(label, "Tooltips", "Text")
	local fade = GroupFade({ box })
	fade.A = 1
	local view = { box = box, label = label, fade = fade }
	function view.hide(owner)
		if owner and view.owner ~= owner then return end
		view.token, view.owner = nil, nil
		Spring(fade, { A = 1 }, Presets.Snappy, function()
			if not view.owner then box.Visible = false end
		end)
	end
	function view.show(root)
		local text = Extra.Tips[root]
		if not text or not root.Parent or not win.Visible or win.Destroyed then return end
		local wrap = TextService:GetTextSize(text, 12, Enum.Font.GothamMedium, Vector2.new(220, 1000))
		local w, h = math.ceil(wrap.X) + 24, math.ceil(wrap.Y) + 14
		label.Text = text
		box.Size = UDim2.fromOffset(w, h)
		local gp, rp, rs = gui.AbsolutePosition, root.AbsolutePosition, root.AbsoluteSize
		local span = gui.AbsoluteSize
		local x = math.clamp(rp.X - gp.X + 10, 6, math.max(6, span.X - w - 6))
		local y = rp.Y - gp.Y - h - 6
		local from = 4
		if y < 6 then
			y = rp.Y - gp.Y + math.min(rs.Y, 40) + 6
			from = -4
		end
		view.owner = root
		box.Visible = true
		Snap(box, { Position = UDim2.fromOffset(x, y + from) })
		Spring(box, { Position = UDim2.fromOffset(x, y) }, Presets.Glide)
		Spring(fade, { A = 0 }, Presets.Smooth)
	end
	win._tip = view
	return view
end

function Extra.Tip(win, root, text)
	text = text ~= nil and tostring(text) or nil
	if text == "" then text = nil end
	Extra.Tips[root] = text
	if Extra.Hooked[root] then
		if not text and win._tip then win._tip.hide(root) end
		return
	end
	if not text then return end
	Extra.Hooked[root] = true
	local view = Extra.TipView(win)
	local sc = root.Parent
	while sc and not sc:IsA("ScrollingFrame") do sc = sc.Parent end
	if sc and not Extra.Hooked[sc] then
		Extra.Hooked[sc] = true
		sc:GetPropertyChangedSignal("CanvasPosition"):Connect(Guard(function()
			view.token = nil
			if view.owner then view.hide() end
		end))
	end
	if not IS_TOUCH then
		root.MouseEnter:Connect(Guard(function()
			local token = {}
			view.token = token
			Delay(0.45, function()
				if view.token == token then view.show(root) end
			end)
		end))
		root.MouseLeave:Connect(Guard(function()
			view.token = nil
			view.hide(root)
		end))
		root.InputBegan:Connect(Guard(function(i)
			if i.UserInputType == Enum.UserInputType.MouseButton1 then
				view.token = nil
				view.hide(root)
			end
		end))
	else
		root.InputBegan:Connect(Guard(function(i)
			if i.UserInputType ~= Enum.UserInputType.Touch then return end
			local token = {}
			view.token = token
			Delay(0.45, function()
				if view.token == token and Press.input and not Press.moved then
					Press.moved = true
					view.show(root)
				end
			end)
		end))
		root.InputEnded:Connect(Guard(function(i)
			if i.UserInputType ~= Enum.UserInputType.Touch then return end
			view.token = nil
			if view.owner == root then
				Delay(1.6, function()
					if view.owner == root and not view.token then view.hide(root) end
				end)
			end
		end))
	end
end

function SectionAPI:AddRangeSlider(o)
	local min, max = tonumber(o.Min) or 0, tonumber(o.Max) or 100
	if max < min then min, max = max, min end
	local inc = tonumber(o.Increment) or 1
	if inc <= 0 then inc = 1 end
	local suffix = o.Suffix or ""
	local frac = string.format("%.10g", inc):match("%.(%d+)")
	local decimals = frac and #frac or 0
	local gap = math.clamp(tonumber(o.MinGap) or 0, 0, max - min)
	local function fmt(v) return string.format("%." .. decimals .. "f", v) .. suffix end
	local function snapValue(v)
		v = math.floor((v - min) / inc + 0.5) * inc + min
		return tonumber(string.format("%." .. decimals .. "f", math.clamp(v, min, max)))
	end
	local function order(a, b)
		a, b = snapValue(a), snapValue(b)
		if a > b then a, b = b, a end
		if b - a < gap then
			b = math.min(max, a + gap)
			a = math.max(min, b - gap)
		end
		return a, b
	end
	local d = type(o.Default) == "table" and o.Default or {}
	local lo, hi = order(tonumber(d[1]) or min, tonumber(d[2]) or max)

	local row, rim = Row(self, 56)
	local nameLbl = New("TextLabel", {
		Text = o.Name or "Range", Size = UDim2.new(0.5, -14, 0, 18), Position = UDim2.fromOffset(14, 9),
		TextXAlignment = Enum.TextXAlignment.Left, TextTruncate = Enum.TextTruncate.AtEnd, Parent = row,
	})
	Extra.Words(nameLbl, "Names", "Text", o.TextColor)
	local notes = Extra.Notes(self, row, o, 53)
	notes.Show(nil, true)
	notes.Fit(true)
	local typed, show
	if self:_types(o) then
		local low = self:_typeBox(row, min, max, fmt, function(v) typed(v, hi) end, true)
		local high = self:_typeBox(row, min, max, fmt, function(v) typed(lo, v) end, true)
		Extra.Words(low.Text, "Values", "Value", o.ValueColor)
		Extra.Words(high.Text, "Values", "Value", o.ValueColor)
		low.Frame.AnchorPoint, high.Frame.AnchorPoint = Vector2.new(1, 0), Vector2.new(1, 0)
		high.Frame.Position = UDim2.new(1, -14, 0, 7)
		low.Frame.Position = UDim2.new(1, -24 - high.Width, 0, 7)
		New("TextLabel", {
			Text = "-", FontFace = Fonts.Mono, TextSize = 13, Size = UDim2.fromOffset(10, 20), AnchorPoint = Vector2.new(1, 0),
			Position = UDim2.new(1, -14 - high.Width, 0, 7), Bind = { TextColor3 = "Muted" }, Parent = row,
		})
		nameLbl.Size = UDim2.new(1, -low.Width - high.Width - 44, 0, 18)
		show = function(a, b)
			low.Show(a)
			high.Show(b)
		end
	else
		local valLbl = New("TextLabel", {
			Text = "", FontFace = Fonts.Mono, TextSize = 13, Size = UDim2.new(0.5, -14, 0, 18),
			Position = UDim2.new(0.5, 0, 0, 9), TextXAlignment = Enum.TextXAlignment.Right, TextTruncate = Enum.TextTruncate.AtEnd,
			Bind = { TextColor3 = "Accent" }, Parent = row,
		})
		Extra.Words(valLbl, "Values", "Value", o.ValueColor)
		show = function(a, b) valLbl.Text = a .. " - " .. b end
	end
	local counter = Proxy({ L = lo, H = hi }, function(v) show(fmt(v.L), fmt(v.H)) end)

	local hit = New("TextButton", {
		Text = "", Size = UDim2.new(1, -28, 0, 24), Position = UDim2.fromOffset(14, 27), BackgroundTransparency = 1, Parent = row,
	})
	local track = New("Frame", {
		Size = UDim2.new(1, 0, 0, 4), AnchorPoint = Vector2.new(0, 0.5), Position = UDim2.new(0, 0, 0.5, 0),
		Bind = { BackgroundColor3 = "Background" }, Parent = hit,
	})
	Corner(track, "full")
	New("UIStroke", { Thickness = 1, Transparency = 0.4, Bind = { Color = "Stroke" }, Parent = track })
	local fill = New("Frame", { Size = UDim2.new(0, 0, 1, 0), BackgroundColor3 = WHITE, Parent = track })
	Corner(fill, "full")
	AccentGradient(fill, 0)

	local K = {}
	for i = 1, 2 do
		local k = New("Frame", {
			Size = UDim2.fromOffset(14, 14), AnchorPoint = Vector2.new(0.5, 0.5), Position = UDim2.new(0, 0, 0.5, 0),
			BackgroundColor3 = WHITE, ZIndex = 3, Parent = track,
		})
		Corner(k, "full")
		Shade(k, 0.1)
		New("UIStroke", { Thickness = 3, Transparency = 0.55, Bind = { Color = "Accent" }, Parent = k })
		local b = New("Frame", {
			AutomaticSize = Enum.AutomaticSize.XY, Size = UDim2.new(), BackgroundColor3 = WHITE,
			AnchorPoint = Vector2.new(0.5, 1), Position = UDim2.new(0, 0, 0, -12), ZIndex = 6, Parent = track,
		})
		Corner(b, 7)
		Pad(b, 8, 3, 8, 4)
		AccentGradient(b, 0)
		local t = New("TextLabel", {
			Text = "", FontFace = Fonts.Bold, TextSize = 12, TextColor3 = WHITE,
			AutomaticSize = Enum.AutomaticSize.XY, Size = UDim2.new(), ZIndex = 7, Parent = b,
		})
		react(t, function() t.TextColor3 = Palette.Ink() end)
		local f = GroupFade({ b })
		f.A = 1
		K[i] = { k = k, s = New("UIScale", { Scale = 0.8, Parent = k }), b = b, t = t, f = f }
	end

	local active, hovering = nil, false
	local function at(v) return (max == min) and 0 or (v - min) / (max - min) end
	local function visual(instant)
		local a, b = at(lo), at(hi)
		local moves = {
			{ fill, { Position = UDim2.new(a, 0, 0, 0), Size = UDim2.new(b - a, 0, 1, 0) } },
			{ K[1].k, { Position = UDim2.new(a, 0, 0.5, 0) } },
			{ K[2].k, { Position = UDim2.new(b, 0, 0.5, 0) } },
			{ K[1].b, { Position = UDim2.new(a, 0, 0, active == 1 and -12 or -6) } },
			{ K[2].b, { Position = UDim2.new(b, 0, 0, active == 2 and -12 or -6) } },
		}
		for _, m in ipairs(moves) do
			if instant then Snap(m[1], m[2]) else Spring(m[1], m[2], Presets.Fast) end
		end
		if instant then Snap(counter, { L = lo, H = hi }) else Spring(counter, { L = lo, H = hi }, Presets.Smooth) end
		K[1].t.Text, K[2].t.Text = fmt(lo), fmt(hi)
	end
	visual(true)

	local function knobState()
		for i = 1, 2 do
			local on = active == i
			Spring(K[i].s, { Scale = on and 1.25 or (hovering and 1.05 or 0.8) }, Presets.Bouncy)
			Spring(K[i].f, { A = on and 0 or 1 }, on and Presets.Smooth or Presets.Snappy)
			K[i].k.ZIndex = on and 4 or 3
		end
		visual()
		Spring(track, { Size = UDim2.new(1, 0, 0, (active or hovering) and 6 or 4) }, Presets.Fluid)
	end

	local obj = { Type = "RangeSlider", Value = { lo, hi } }
	local function apply(a, b, silent)
		a, b = order(a, b)
		local changed = a ~= lo or b ~= hi
		lo, hi = a, b
		obj.Value = { lo, hi }
		setFlag(o, { lo, hi })
		visual()
		if changed and not silent then fire(o, lo, hi) end
	end
	function obj:Set(a, b, c)
		if type(a) == "table" then
			apply(tonumber(a[1]) or lo, tonumber(a[2]) or hi, b)
		else
			apply(tonumber(a) or lo, tonumber(b) or hi, c)
		end
	end
	function obj:Get() return lo, hi end
	function obj:Destroy() row:Destroy() end
	function obj:SetDescription(text)
		notes.Set(text)
		return self
	end
	typed = function(a, b)
		apply(a, b)
		Snap(counter, { L = lo, H = hi })
	end

	local section = self
	local function valueAt(x)
		local w = math.max(track.AbsoluteSize.X, 1)
		return min + math.clamp((x - track.AbsolutePosition.X) / w, 0, 1) * (max - min)
	end
	Dragger(hit, function(pos)
		local v = valueAt(pos.X)
		if lo == hi then
			active = (v < lo or hi >= max) and 1 or 2
		else
			active = math.abs(v - lo) <= math.abs(v - hi) and 1 or 2
		end
		LockScroll(section, true)
		knobState()
	end, function(pos)
		local v = valueAt(pos.X)
		if active == 1 then apply(math.min(v, hi - gap), hi) else apply(lo, math.max(v, lo + gap)) end
	end, function()
		active = nil
		LockScroll(section, false)
		knobState()
	end)

	OnHover(hit, function() hovering = true; knobState() end, function() hovering = false; knobState() end)
	HoverRow(row, rim)

	register(o, obj, { lo, hi })
	return obj
end

function SectionAPI:AddProgress(o)
	if type(o) ~= "table" then o = { Name = o } end
	local top = tonumber(o.Max) or 100
	if top <= 0 then top = 100 end
	local value = math.clamp(tonumber(o.Value) or 0, 0, top)
	local name = tostring(o.Name or "Progress")
	local function label(v)
		local f = o.Format
		if type(f) == "function" then
			local ok, s = pcall(f, v, top)
			return ok and tostring(s) or ""
		end
		if f == "None" then return "" end
		if f == "Count" then return math.floor(v + 0.5) .. " / " .. string.format("%.10g", top) end
		return math.floor(v / top * 100 + 0.5) .. "%"
	end

	local row, rim = Row(self, 50)
	local title = New("TextLabel", {
		Text = name, Size = UDim2.new(1, -110, 0, 18), Position = UDim2.fromOffset(14, 9),
		TextXAlignment = Enum.TextXAlignment.Left, TextTruncate = Enum.TextTruncate.AtEnd, Parent = row,
	})
	local valLbl = New("TextLabel", {
		Text = "", FontFace = Fonts.Mono, TextSize = 13, Size = UDim2.new(0, 90, 0, 18), AnchorPoint = Vector2.new(1, 0),
		Position = UDim2.new(1, -14, 0, 9), TextXAlignment = Enum.TextXAlignment.Right, TextTruncate = Enum.TextTruncate.AtEnd,
		Bind = { TextColor3 = "Accent" }, Parent = row,
	})
	Extra.Words(title, "Names", "Text", o.TextColor)
	Extra.Words(valLbl, "Values", "Value", o.ValueColor)
	local counter = Proxy({ V = value }, function(v) valLbl.Text = label(v.V) end)

	local track = New("Frame", {
		Size = UDim2.new(1, -28, 0, 6), Position = UDim2.fromOffset(14, 33),
		Bind = { BackgroundColor3 = "Background" }, Parent = row,
	})
	Corner(track, "full")
	New("UIStroke", { Thickness = 1, Transparency = 0.4, Bind = { Color = "Stroke" }, Parent = track })
	local fill = New("Frame", { Size = UDim2.new(value / top, 0, 1, 0), BackgroundColor3 = WHITE, Parent = track })
	Corner(fill, "full")
	AccentGradient(fill, 0)
	local sheen = New("Frame", { Size = UDim2.fromScale(1, 1), BackgroundColor3 = WHITE, ZIndex = 2, Parent = fill })
	NonInteract(sheen)
	Corner(sheen, "full")
	local sheenG = New("UIGradient", {
		Offset = Vector2.new(-1, 0),
		Transparency = NumberSequence.new({ nkp(0, 1), nkp(0.35, 1), nkp(0.5, 0.55), nkp(0.65, 1), nkp(1, 1) }),
		Parent = sheen,
	})
	local tip, glow = Glow(track, 40, "Accent2", 0.5, 8)
	tip.Position = UDim2.new(value / top, 0, 0.5, 0)
	glow.A = value > 0 and 0 or 1

	local loop
	local function sheenOn()
		local want = Settings.Effects.Shine and not Settings.ReduceMotion and value > 0 and value < top
		if want and not loop then
			sheenG.Offset = Vector2.new(-1, 0)
			loop = TweenService:Create(sheenG, TweenInfo.new(1.6, Enum.EasingStyle.Sine, Enum.EasingDirection.InOut, -1, false, 0.4), { Offset = Vector2.new(1, 0) })
			loop:Play()
		elseif not want and loop then
			loop:Cancel()
			loop = nil
			sheenG.Offset = Vector2.new(-1, 0)
		end
	end

	local function render(instant)
		local a = value / top
		local props = {
			{ fill, { Size = UDim2.new(a, 0, 1, 0) }, Presets.Fluid },
			{ tip, { Position = UDim2.new(a, 0, 0.5, 0) }, Presets.Fluid },
			{ glow, { A = value > 0 and 0 or 1 }, Presets.Smooth },
			{ counter, { V = value }, Presets.Smooth },
		}
		for _, p in ipairs(props) do
			if instant then Snap(p[1], p[2]) else Spring(p[1], p[2], p[3]) end
		end
		sheenOn()
	end
	render(true)
	react(row, function() sheenOn() end)
	HoverRow(row, rim)

	local obj = { Type = "Progress", Value = value, Max = top }
	function obj:Set(v, newMax)
		local m = tonumber(newMax)
		if m and m > 0 then
			top = m
			self.Max = top
		end
		local was = value
		value = math.clamp(tonumber(v) or value, 0, top)
		self.Value = value
		render()
		if value >= top and was < top then
			Snap(rim, { Color = Theme.Accent, Transparency = 0 })
			Spring(rim, { Color = WHITE, Transparency = RIM_IDLE }, Presets.Gentle)
			if type(o.OnComplete) == "function" then
				task.spawn(Guard(o.OnComplete, "OnComplete of '" .. name .. "'"))
			end
		end
	end
	function obj:Get() return value end
	function obj:Increment(n) self:Set(value + (tonumber(n) or 1)) end
	function obj:SetMax(m) self:Set(value, m) end
	function obj:SetText(t)
		name = tostring(t)
		title.Text = name
	end
	function obj:Destroy()
		if loop then loop:Cancel() end
		row:Destroy()
	end
	return obj
end

Extra.Meter = { On = false, FPS = 60, Ping = 0, Memory = 0, Born = os.clock() }

function Extra.MeterOn()
	local m = Extra.Meter
	if m.On then return end
	m.On = true
	local frames, acc = 0, 0
	local function read()
		local ok, v = pcall(function() return LocalPlayer:GetNetworkPing() * 1000 end)
		if not ok or type(v) ~= "number" or v <= 0 then
			ok, v = pcall(function() return game:GetService("Stats").Network.ServerStatsItem["Data Ping"]:GetValue() end)
		end
		m.Ping = ok and type(v) == "number" and v or 0
		ok, v = pcall(function() return game:GetService("Stats"):GetTotalMemoryUsageMb() end)
		m.Memory = ok and type(v) == "number" and v or 0
	end
	read()
	Tickers[function(dt)
		frames, acc = frames + 1, acc + dt
		if acc < 0.5 then return end
		m.FPS = frames / acc
		frames, acc = 0, 0
		read()
	end] = true
end

function Extra.Figure(v)
	if type(v) ~= "number" then return tostring(v) end
	if v ~= v or v == math.huge or v == -math.huge then return "-" end
	local big = math.abs(v)
	if big >= 99.95 or math.abs(v - math.floor(v + 0.5)) < 0.05 then
		local s = string.format("%.0f", v)
		if big < 999.5 then return s end
		local out = s:reverse():gsub("(%d%d%d)", "%1,"):reverse():gsub("^(%-?),", "%1")
		return out
	end
	return string.format("%.1f", v)
end

function Extra.Span(s)
	s = math.max(math.floor(s), 0)
	if s < 3600 then return string.format("%d:%02d", math.floor(s / 60), s % 60) end
	return string.format("%d:%02d:%02d", math.floor(s / 3600), math.floor(s / 60) % 60, s % 60)
end

Extra.Sources = {
	fps = { Name = "Frame rate", Unit = "fps", Icon = "activity", Read = function() return math.floor(Extra.Meter.FPS + 0.5) end },
	ping = { Name = "Ping", Unit = "ms", Icon = "wifi", Read = function() return Extra.Meter.Ping > 0 and math.floor(Extra.Meter.Ping + 0.5) or nil end },
	memory = { Name = "Memory", Unit = "MB", Icon = "cpu", Read = function() return Extra.Meter.Memory > 0 and math.floor(Extra.Meter.Memory + 0.5) or nil end },
	players = { Name = "Players", Unit = "", Icon = "users", Read = function() return #Players:GetPlayers() end },
	session = { Name = "Session", Unit = "", Icon = "clock", Format = Extra.Span, Read = function() return os.clock() - Extra.Meter.Born end },
	executor = { Name = "Executor", Unit = "", Icon = "terminal", Words = true, Read = function() return Library.Executor.Name end },
	game = { Name = "Game", Unit = "", Icon = "gamepad-2", Words = true, Read = function() return Extra.Meter.Game or "Roblox" end },
	clock = {
		Name = "Time", Unit = "", Icon = "clock", Words = true,
		Read = function()
			local t = os.date("*t")
			return string.format("%d:%02d %s", (t.hour + 11) % 12 + 1, t.min, t.hour < 12 and "am" or "pm")
		end,
	},
}

function Extra.SourceOf(v, where)
	if v == nil then return nil end
	if type(v) == "function" then
		local warned = false
		return {
			Name = nil, Unit = nil, Icon = nil, Format = nil, Words = false,
			Read = function()
				local ok, got = pcall(v)
				if ok then return got end
				if not warned then Report(where .. " Source", got) end
				warned = true
				return nil
			end,
		}
	end
	local known = Extra.Sources[string.lower(tostring(v))]
	if not known then
		Report(where, "Source doesn't know \"" .. tostring(v) .. "\". Use FPS, Ping, Memory, Players, Session, Executor, Game, Clock or a function")
		return nil
	end
	Extra.MeterOn()
	if known == Extra.Sources.game and not Extra.Meter.Game then
		Spawn(function() Extra.Meter.Game = Extra.PlaceName() end)
	end
	return known
end

function Extra.Hue(v, where)
	local look = v ~= nil and Extra.TextLook(v) or nil
	if v ~= nil and not look then Report(where, "Color should be a color, a theme's name or a list of colors") end
	return function(t)
		if look then return Extra.StopAt(look.Read(), t) end
		local show = Palette.Show
		if t <= 0.5 then return show.A:Lerp(show.M, t * 2) end
		return show.M:Lerp(show.B, math.min(t * 2 - 1, 1))
	end
end

function Extra.Recolored(owner, paint)
	react(owner, paint)
	Palette.Watch(owner, paint)
end

function Extra.InView(section, row)
	local win, tab = section.Window, section.Tab
	if not win.Visible or win.Destroyed or win.Current ~= tab or not tab.Plain.Visible or not row.Visible then return false end
	local sc = tab.Scroller
	local top, height = sc.AbsolutePosition.Y, sc.AbsoluteSize.Y
	local y = row.AbsolutePosition.Y
	return y < top + height and y + row.AbsoluteSize.Y > top
end

function Extra.Room(section)
	local column = section.Card.Parent
	return math.max((column and column.Size.X.Offset or 0) - 20, 140)
end

function Extra.NiceTop(v)
	if v <= 0 then return 1 end
	local unit = 10 ^ math.floor(math.log(v) / math.log(10) + 0.000001)
	for _, m in ipairs({ 1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10 }) do
		if v <= m * unit * 1.0001 then return m * unit end
	end
	return 10 * unit
end

function Extra.Reader(o, source)
	local unit = o.Unit ~= nil and tostring(o.Unit) or source and source.Unit or ""
	local form = o.Format or source and source.Format
	return function(v)
		if v == nil then return "-" end
		if type(form) == "function" then
			local ok, s = pcall(form, v)
			return ok and tostring(s) or "-"
		end
		return Extra.Figure(v) .. (unit ~= "" and unit ~= "%" and " " or "") .. unit
	end
end

function Extra.ChartHead(row, o, name, y)
	local title = New("TextLabel", {
		Text = name, Size = UDim2.new(1, -124, 0, 18), Position = UDim2.fromOffset(14, y), TextXAlignment = Enum.TextXAlignment.Left, TextTruncate = Enum.TextTruncate.AtEnd, Parent = row,
	})
	Extra.Words(title, "Names", "Text", o.TextColor)
	local note
	if o.Description then
		note = New("TextLabel", {
			Text = tostring(o.Description), TextSize = 12, Size = UDim2.new(1, -28, 0, 15), Position = UDim2.fromOffset(14, y + 18), TextXAlignment = Enum.TextXAlignment.Left,
			TextTruncate = Enum.TextTruncate.AtEnd, Bind = { TextColor3 = "SubText" }, Parent = row,
		})
		Extra.Words(note, "Descriptions", "Description", o.DescriptionColor)
	end
	return title, note
end

function SectionAPI:AddGraph(o)
	if type(o) ~= "table" then o = { Name = o } end
	local section = self
	local source = Extra.SourceOf(o.Source, "AddGraph")
	local kind = string.lower(tostring(o.Type or "Area"))
	if kind ~= "area" and kind ~= "line" and kind ~= "bars" then
		Report("AddGraph", "Type should be \"Area\", \"Line\" or \"Bars\", not " .. tostring(o.Type))
		kind = "area"
	end
	local bars = kind == "bars"
	local lite = Lite()
	local count = math.clamp(math.floor(tonumber(o.Points) or (bars and 24 or 30)), 4, 60)
	local every = math.max(tonumber(o.Every) or 1, 0.1)
	local tall = math.clamp(tonumber(o.Height) or 92, 44, 300)
	local head = o.Description and 53 or 36
	local PAD, TOP = 10, o.Scale ~= false and 19 or 10
	local wide = Extra.Room(self) - 24 - 2 * PAD
	local step = bars and wide / count or wide / (count - 1)
	local cuts = (bars or lite) and 1 or 2
	local fixedLow, fixedHigh = tonumber(o.Min), tonumber(o.Max)
	local say = Extra.Reader(o, source)
	local hue = Extra.Hue(o.Color, "AddGraph")
	local name = tostring(o.Name or source and source.Name or "Graph")
	local data = {}

	local row, rim = Row(self, head + tall + 12)
	local title = Extra.ChartHead(row, o, name, 9)
	local reading = New("TextLabel", {
		Text = "", FontFace = Fonts.Bold, Size = UDim2.fromOffset(104, 18), AnchorPoint = Vector2.new(1, 0), Position = UDim2.new(1, -14, 0, 9), TextXAlignment = Enum.TextXAlignment.Right,
		TextTruncate = Enum.TextTruncate.AtEnd, Parent = row,
	})
	Extra.Words(reading, "Values", "Value", o.ValueColor)
	local plot = New("Frame", {
		Name = "Plot", Position = UDim2.fromOffset(12, head), Size = UDim2.new(1, -24, 0, tall), BackgroundTransparency = 0.4, Bind = { BackgroundColor3 = "Background" }, Parent = row,
	})
	Corner(plot, 8)
	New("UIStroke", { Thickness = 1, Transparency = 0.6, Bind = { Color = "Stroke" }, Parent = plot })
	if o.Grid ~= false then
		for i = 0, 2 do
			New("Frame", {
				Position = UDim2.new(0, PAD, 0, math.floor(TOP + (tall - TOP - PAD) * i / 2 + 0.5)), Size = UDim2.new(1, -2 * PAD, 0, 1), BackgroundTransparency = 0.5, Bind = { BackgroundColor3 = "Stroke" }, Parent = plot,
			})
		end
	end
	local peak = New("TextLabel", {
		Text = "", FontFace = Fonts.Mono, TextSize = 9, Position = UDim2.fromOffset(PAD, 6), Size = UDim2.fromOffset(80, 10), TextXAlignment = Enum.TextXAlignment.Left, ZIndex = 4,
		Visible = o.Scale ~= false, Bind = { TextColor3 = "Muted" }, Parent = plot,
	})

	local function layer(class, z)
		local group = New(class, {
			Position = UDim2.fromOffset(PAD, 0), Size = UDim2.fromOffset(wide, tall), BackgroundTransparency = 1, ClipsDescendants = true, ZIndex = z, Parent = plot,
		})
		NonInteract(group)
		return group, New("Frame", { Size = UDim2.fromScale(1, 1), BackgroundTransparency = 1, Parent = group })
	end
	local under, fillStrip, lines, lineStrip
	local fills, marks = {}, {}
	if bars then
		lines, lineStrip = layer("Frame", 2)
		local thick = math.max(step - math.clamp(step * 0.28, 2, 5), 2)
		for i = 0, count do
			marks[i + 1] = New("Frame", {
				AnchorPoint = Vector2.new(0, 1), Position = UDim2.fromOffset((i - 1) * step + (step - thick) / 2, tall - PAD), Size = UDim2.fromOffset(thick, 0), Visible = false, Parent = lineStrip,
			})
			Corner(marks[i + 1], math.min(thick / 2, 3))
		end
	else
		if kind == "area" then
			under, fillStrip = layer("CanvasGroup", 2)
			New("UIGradient", { Rotation = 90, Transparency = NumberSequence.new({ nkp(0, 0.5), nkp(0.45, 0.72), nkp(1, 0.98) }), Parent = under })
		end
		lines, lineStrip = layer("CanvasGroup", 3)
		New("UIGradient", { Transparency = NumberSequence.new({ nkp(0, 1), nkp(0.08, 0), nkp(1, 0) }), Parent = lines })
		for i = 1, count * cuts do
			if fillStrip then fills[i] = New("Frame", { Visible = false, Parent = fillStrip }) end
			marks[i] = New("Frame", { AnchorPoint = Vector2.new(0.5, 0.5), Visible = false, Parent = lineStrip })
			if not lite then Corner(marks[i], "full") end
		end
	end
	local tip = New("Frame", { AnchorPoint = Vector2.new(0.5, 0.5), Size = UDim2.fromOffset(8, 8), Visible = false, ZIndex = 5, Parent = plot })
	NonInteract(tip)
	Corner(tip, "full")
	local halo = New("UIStroke", { Thickness = 3, Transparency = 0.7, Parent = tip })
	local spot = New("Frame", {
		AnchorPoint = Vector2.new(0.5, 0), Position = UDim2.fromOffset(0, TOP), Size = UDim2.fromOffset(1, tall - TOP - PAD), BackgroundTransparency = 0.4, Visible = false, ZIndex = 4, Bind = { BackgroundColor3 = "SubText" }, Parent = plot,
	})
	NonInteract(spot)
	local goal
	if tonumber(o.Goal) then
		goal = New("Frame", {
			Position = UDim2.fromOffset(PAD, 0), Size = UDim2.new(1, -2 * PAD, 0, 1), BackgroundTransparency = 0.45, ZIndex = 2, Bind = { BackgroundColor3 = "SubText" }, Parent = plot,
		})
		NonInteract(goal)
	end

	local dirty, phase, acc, over = true, 0, 0, nil
	local range = Proxy({ Lo = fixedLow or 0, Hi = fixedHigh or 1 }, function() dirty = true end)
	local function height(v)
		return TOP + 2 + (tall - TOP - PAD - 4) * (1 - math.clamp((v - range.Lo) / math.max(range.Hi - range.Lo, 0.000001), 0, 1))
	end
	local function slot(i) return data[#data - count + i] end
	local function curve(i, t)
		local b, c = slot(i), slot(i + 1)
		if b == nil or c == nil then return b or c end
		if cuts == 1 then return b + (c - b) * t end
		local a, d = slot(i - 1) or b, slot(i + 2) or c
		local v = 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t)
		local slack = math.abs(c - b) * 0.12
		return math.clamp(v, math.min(b, c) - slack, math.max(b, c) + slack)
	end
	local function place()
		local x = math.floor(phase * step * 4 + 0.5) / 4
		lineStrip.Position = UDim2.fromOffset(x, 0)
		if fillStrip then fillStrip.Position = UDim2.fromOffset(x, 0) end
		if not bars and #data > 0 then
			local v = #data > 1 and curve(count - 1, 1 - phase) or data[#data]
			tip.Position = UDim2.fromOffset(PAD + wide, height(v))
		end
	end
	local function draw()
		dirty = false
		tip.Visible = not bars and #data > 0 and o.Tip ~= false
		if goal then
			local g = tonumber(o.Goal)
			goal.Visible = g >= range.Lo and g <= range.Hi
			goal.Position = UDim2.fromOffset(PAD, math.floor(height(g) + 0.5))
		end
		if bars then
			for i = 0, count do
				local v, bar = slot(i), marks[i + 1]
				bar.Visible = v ~= nil
				if v ~= nil then bar.Size = UDim2.fromOffset(bar.Size.X.Offset, math.max(tall - PAD - height(v), 2)) end
			end
		else
			local thick = math.clamp(tonumber(o.Thickness) or 2.5, 1, 8)
			for i = 0, count - 1 do
				local seen = slot(i) ~= nil and slot(i + 1) ~= nil
				local y = seen and height(slot(i)) or 0
				for k = 1, cuts do
					local at = i * cuts + k
					local mark, fill = marks[at], fills[at]
					mark.Visible = seen
					if fill then fill.Visible = seen end
					if seen then
						local x1, x2 = (i - 1 + (k - 1) / cuts) * step, (i - 1 + k / cuts) * step
						local y2 = height(curve(i, k / cuts))
						local dx, dy = x2 - x1, y2 - y
						mark.Position = UDim2.fromOffset((x1 + x2) / 2, (y + y2) / 2)
						mark.Size = UDim2.fromOffset(math.sqrt(dx * dx + dy * dy) + (lite and 1 or thick * 0.8), thick)
						mark.Rotation = math.deg(math.atan2(dy, dx))
						if fill then
							local top = (y + y2) / 2
							fill.Position, fill.Size = UDim2.fromOffset(x1, top), UDim2.fromOffset(dx + 0.6, math.max(tall - PAD - top, 0))
						end
						y = y2
					end
				end
			end
		end
		place()
	end
	Extra.Recolored(row, function()
		for i, m in ipairs(marks) do
			local c = hue(math.clamp((i - 1) / (#marks - 1), 0, 1))
			m.BackgroundColor3 = c
			if fills[i] then fills[i].BackgroundColor3 = c end
		end
		local c = hue(1)
		tip.BackgroundColor3, halo.Color = c:Lerp(WHITE, 0.35), c
	end)

	local function scale(instant)
		local low, high = fixedLow, fixedHigh
		local small, big = math.huge, -math.huge
		for i = 0, count do
			local v = slot(i)
			if v ~= nil then small, big = math.min(small, v), math.max(big, v) end
		end
		if small == math.huge then small, big = 0, 1 end
		if low == nil then low = small < 0 and -Extra.NiceTop(-small * 1.05) or 0 end
		if high == nil then high = low + Extra.NiceTop(math.max(big, tonumber(o.Goal) or big) * 1.08 - low) end
		if high <= low then high = low + 1 end
		peak.Text = #data > 0 and say(high) or ""
		if instant or Settings.Performance == "Low" then Snap(range, { Lo = low, Hi = high }) else Spring(range, { Lo = low, Hi = high }, Presets.Smooth) end
		dirty = true
	end
	local function tell()
		local v = data[#data]
		if over then v = slot(over) end
		local text = say(v)
		if reading.Text ~= text then reading.Text = text end
	end
	local slide = Proxy({ P = 0 }, function(v) phase = v.P end)
	local function still() return Settings.ReduceMotion or Settings.Performance == "Low" end
	local obj = { Type = "Graph", Value = nil }
	local function push(v, quick)
		v = tonumber(v)
		if v == nil or v ~= v then return false end
		data[#data + 1] = v
		while #data > count + 2 do table.remove(data, 1) end
		obj.Value = v
		scale(#data == 1 or quick)
		tell()
		return true
	end

	local ticker
	ticker = function(dt)
		if not row.Parent then
			Tickers[ticker] = nil
			return
		end
		if source then
			acc = acc + dt
			if acc >= every then
				acc = acc < every * 2 and acc - every or 0
				push(source.Read())
			end
		end
		local seen = Extra.InView(section, row)
		if lines.Visible ~= seen then
			lines.Visible = seen
			if under then under.Visible = seen end
			dirty = dirty or seen
		end
		if not seen then return end
		if source then phase = still() and 0 or 1 - acc / every end
		if dirty then draw() else place() end
	end
	Tickers[ticker] = true

	plot.InputChanged:Connect(Guard(function(input)
		if input.UserInputType ~= Enum.UserInputType.MouseMovement or #data == 0 then return end
		local k = math.max(section.Window._scale.Scale, 0.05)
		local x = (input.Position.X - plot.AbsolutePosition.X) / k - PAD - phase * step
		local i = math.clamp(bars and math.floor(x / step) + 1 or math.floor(x / step + 0.5) + 1, math.max(count - #data + 1, 1), count)
		over = i
		spot.Visible = true
		spot.Position = UDim2.fromOffset(math.clamp(PAD + (bars and (i - 0.5) or (i - 1)) * step + phase * step, PAD, PAD + wide), TOP)
		tell()
	end))
	OnHover(plot, function() end, function()
		over = nil
		spot.Visible = false
		tell()
	end)
	HoverRow(row, rim)

	function obj:Add(v)
		if push(v) and not source and #data > 1 and not still() then
			Snap(slide, { P = 1 })
			Spring(slide, { P = 0 }, Presets.Glide)
		end
		return self
	end
	function obj:Set(v)
		if type(v) ~= "table" then return self:Add(v) end
		data = {}
		for _, one in ipairs(v) do push(one, true) end
		if #data == 0 then self:Clear() end
		return self
	end
	function obj:Get() return self.Value end
	function obj:GetAll()
		local out = {}
		for i = math.max(#data - count + 1, 1), #data do out[#out + 1] = data[i] end
		return out
	end
	function obj:Clear()
		data, self.Value = {}, nil
		scale(true)
		tell()
		return self
	end
	function obj:SetRange(low, high)
		fixedLow, fixedHigh = tonumber(low), tonumber(high)
		scale()
		return self
	end
	function obj:SetSource(v)
		source = Extra.SourceOf(v, "AddGraph")
		say, acc, phase = Extra.Reader(o, source), 0, 0
		return self
	end
	function obj:SetText(t) title.Text = tostring(t) end
	function obj:Destroy()
		Tickers[ticker] = nil
		row:Destroy()
	end
	if type(o.Values) == "table" then obj:Set(o.Values) end
	if source then push(source.Read(), true) end
	if #data == 0 then scale(true) end
	tell()
	return obj
end

function Extra.RingFace(parent, size, thick)
	local holder = New("Frame", { Name = "Ring", Size = UDim2.fromOffset(size, size), BackgroundTransparency = 1, Parent = parent })
	NonInteract(holder)
	local back = New("Frame", { Position = UDim2.fromOffset(thick, thick), Size = UDim2.new(1, -2 * thick, 1, -2 * thick), BackgroundTransparency = 1, Parent = holder })
	Corner(back, "full")
	New("UIStroke", { Thickness = thick, Transparency = 0.25, ApplyStrokeMode = Enum.ApplyStrokeMode.Border, Bind = { Color = "Background" }, Parent = back })
	local sweep = Extra.Sweep(holder, thick, "full", 2)
	local caps = {}
	for i = 1, 2 do
		caps[i] = New("Frame", { AnchorPoint = Vector2.new(0.5, 0.5), Size = UDim2.fromOffset(thick, thick), Position = UDim2.new(0.5, 0, 0, thick / 2), Visible = false, ZIndex = 3, Parent = holder })
		Corner(caps[i], "full")
	end
	local api = { Holder = holder }
	function api.Set(part, color)
		part = math.clamp(part, 0, 1)
		local angle, r = part * 360, (size - thick) / 2
		sweep.Turn(angle)
		sweep.Paint(color)
		caps[1].Visible, caps[2].Visible = part > 0.003, part > 0.003
		caps[1].BackgroundColor3, caps[2].BackgroundColor3 = color, color
		caps[2].Position = UDim2.new(0.5, math.sin(math.rad(angle)) * r, 0.5, -math.cos(math.rad(angle)) * r)
	end
	return api
end

function SectionAPI:AddRing(o)
	if type(o) ~= "table" then o = { Name = o } end
	local section = self
	local source = Extra.SourceOf(o.Source, "AddRing")
	local size = math.floor(math.clamp(tonumber(o.Size) or 58, 36, 160) / 2 + 0.5) * 2
	local thick = math.clamp(tonumber(o.Thickness) or math.floor(size / 10 + 0.5), 2, math.floor(size / 4))
	local top = tonumber(o.Max) or 100
	if top <= 0 then top = 100 end
	local value = tonumber(o.Value) or source and tonumber(source.Read()) or 0
	local hue = Extra.Hue(o.Color, "AddRing")
	local name = tostring(o.Name or source and source.Name or "Ring")
	local zones = {}
	for _, z in ipairs(type(o.Zones) == "table" and o.Zones or {}) do
		if type(z) == "table" and tonumber(z.At or z[1]) then zones[#zones + 1] = { At = tonumber(z.At or z[1]), Hue = Extra.Hue(z.Color or z[2], "AddRing Zones") } end
	end
	table.sort(zones, function(a, b) return a.At < b.At end)
	local form = o.Format
	local function say(v)
		if type(form) == "function" then
			local ok, s = pcall(form, v, top)
			return ok and tostring(s) or "-"
		end
		if form == "Percent" then return math.floor(v / top * 100 + 0.5) .. "%" end
		if form == "None" then return "" end
		return Extra.Figure(v)
	end

	local left = o.Side == "Left"
	local tall = size + 22
	local row, rim = Row(self, tall)
	local face = Extra.RingFace(row, size, thick)
	face.Holder.AnchorPoint, face.Holder.Position = Vector2.new(left and 0 or 1, 0.5), UDim2.new(left and 0 or 1, left and 12 or -12, 0.5, 0)
	local mid = New("TextLabel", {
		Text = "", FontFace = Fonts.Bold, TextSize = math.clamp(math.floor(size * 0.26 + 0.5), 10, 34), AnchorPoint = Vector2.new(0.5, 0.5), Position = UDim2.fromScale(0.5, 0.5), Size = UDim2.new(1, -2 * thick - 2, 0, size / 2),
		TextTruncate = Enum.TextTruncate.AtEnd, ZIndex = 4, Parent = face.Holder,
	})
	Extra.Words(mid, "Values", "Value", o.ValueColor)
	local title, note = Extra.ChartHead(row, o, name, math.floor(tall / 2 - (o.Description and 17 or 9)))
	for _, l in ipairs({ title, note }) do
		l.Size = UDim2.new(1, -size - 38, 0, l.Size.Y.Offset)
		if left then l.Position = UDim2.fromOffset(size + 26, l.Position.Y.Offset) end
	end
	local function tone(v)
		local pick = nil
		for _, z in ipairs(zones) do
			if v >= z.At then pick = z end
		end
		if not pick then pick = zones[1] end
		return pick and pick.Hue(0.5) or hue(math.clamp(v / top, 0, 1))
	end
	local live = Proxy({ V = 0 }, function(v)
		face.Set(v.V / top, tone(v.V))
		local text = say(v.V)
		if mid.Text ~= text then mid.Text = text end
	end)
	Extra.Recolored(row, function() face.Set(live.V / top, tone(live.V)) end)
	HoverRow(row, rim)
	local obj = { Type = "Ring", Value = value, Max = top }
	local function go(instant)
		obj.Value, obj.Max = value, top
		if instant then Snap(live, { V = value }) else Spring(live, { V = value }, Presets.Smooth) end
	end
	local ticker
	if source then
		local acc, every = 0, math.max(tonumber(o.Every) or 0.5, 0.1)
		ticker = function(dt)
			if not row.Parent then
				Tickers[ticker] = nil
				return
			end
			acc = acc + dt
			if acc < every then return end
			acc = 0
			local v = tonumber(source.Read())
			if v == nil or v == value then return end
			value = v
			go(not Extra.InView(section, row))
		end
		Tickers[ticker] = true
	end
	function obj:Set(v, max)
		top = tonumber(max) and tonumber(max) > 0 and tonumber(max) or top
		value = tonumber(v) or value
		go()
		return self
	end
	function obj:Get() return value end
	function obj:SetText(t) title.Text = tostring(t) end
	function obj:SetDescription(t)
		if note then note.Text = tostring(t) end
	end
	function obj:Destroy()
		if ticker then Tickers[ticker] = nil end
		row:Destroy()
	end
	go(o.Value == nil or Settings.ReduceMotion)
	return obj
end

function SectionAPI:AddStats(o)
	if type(o) ~= "table" then o = { o } end
	local section, items = self, type(o.Items) == "table" and o.Items or o
	local wide, GAP = Extra.Room(self), 7
	local cols = math.clamp(math.floor(tonumber(o.Columns) or 2), 1, 4)
	if wide / cols < 84 then cols = math.max(math.floor(wide / 84), 1) end
	local tall = math.clamp(tonumber(o.Height) or 62, 48, 120)
	local w = math.floor((wide - GAP * (cols - 1)) / cols)
	local holder = New("Frame", { Size = UDim2.new(1, 0, 0, 0), LayoutOrder = nextOrder(self), BackgroundTransparency = 1, Parent = self.Card })
	local tiles, byName = {}, {}
	local obj = { Type = "Stats", Tiles = tiles }

	local function build(item, i)
		if type(item) ~= "table" then item = { Source = item } end
		local source = Extra.SourceOf(item.Source, "AddStats")
		local words = source ~= nil and source.Words == true or type(item.Value) == "string"
		local name = tostring(item.Name or source and source.Name or "Stat")
		local unit = item.Unit ~= nil and tostring(item.Unit) or source and source.Unit or ""
		local form = item.Format or source and source.Format
		local hue = Extra.Hue(item.Color, "AddStats")
		local x, y = (i - 1) % cols, math.floor((i - 1) / cols)
		local box = New("Frame", {
			Position = UDim2.fromOffset(x * (w + GAP), y * (tall + GAP)), Size = UDim2.fromOffset(x == cols - 1 and wide - x * (w + GAP) or w, tall), Bind = { BackgroundColor3 = "Element" }, Parent = holder,
		})
		Corner(box, 9)
		Shade(box, 0.16)
		HoverRow(box, Rim(box, 0.78, 0.94, RIM_IDLE))
		local icon = item.Icon or source and source.Icon
		local art = type(icon) == "string" and DrawIcon(box, icon, 13, WHITE) or nil
		if icon and not art then Report("AddStats", "unknown icon '" .. tostring(icon) .. "' (Nyx.Icons lists them all)") end
		if art then
			art.Holder.Position = UDim2.fromOffset(12, 11)
			Extra.Recolored(art.Holder, function() art:Paint(hue(0.2):Lerp(WHITE, 0.2)) end)
		end
		local label = New("TextLabel", {
			Text = name, TextSize = 12, TextXAlignment = Enum.TextXAlignment.Left, TextTruncate = Enum.TextTruncate.AtEnd, Position = UDim2.fromOffset(art and 31 or 12, 10), Size = UDim2.new(1, art and -40 or -22, 0, 15),
			Bind = { TextColor3 = "SubText" }, Parent = box,
		})
		Extra.Words(label, "Names", "Text", item.TextColor or o.TextColor)
		local bottom = New("Frame", { Position = UDim2.new(0, 12, 1, -34), Size = UDim2.new(1, -22, 0, 24), BackgroundTransparency = 1, Parent = box })
		local lay = List(bottom, 4, true)
		lay.VerticalAlignment = Enum.VerticalAlignment.Center
		local big = New("TextLabel", {
			Text = "", FontFace = Fonts.Heavy, TextSize = words and 15 or 20, TextXAlignment = Enum.TextXAlignment.Left, TextTruncate = Enum.TextTruncate.AtEnd, AutomaticSize = words and Enum.AutomaticSize.None or Enum.AutomaticSize.X,
			Size = words and UDim2.fromScale(1, 1) or UDim2.fromScale(0, 1), LayoutOrder = 1, Parent = bottom,
		})
		Extra.Words(big, "Values", "Value", item.ValueColor or o.ValueColor)
		if unit ~= "" then
			New("TextLabel", { Text = unit, TextSize = 12, AutomaticSize = Enum.AutomaticSize.X, Size = UDim2.new(0, 0, 1, -5), TextYAlignment = Enum.TextYAlignment.Bottom, LayoutOrder = 2, Bind = { TextColor3 = "Muted" }, Parent = bottom })
		end
		local trend = item.Trend
		if trend == nil then trend = o.Trend ~= false and source ~= nil and (source == Extra.Sources.fps or source == Extra.Sources.ping or source == Extra.Sources.memory) end
		local sticks, past = {}, {}
		if trend and not words and w >= 128 and Settings.Performance ~= "Low" then
			local strip = New("Frame", { AnchorPoint = Vector2.new(1, 1), Position = UDim2.new(1, -12, 1, -13), Size = UDim2.fromOffset(43, 18), BackgroundTransparency = 1, Parent = box })
			NonInteract(strip)
			for k = 1, 9 do
				sticks[k] = New("Frame", {
					AnchorPoint = Vector2.new(0, 1), Position = UDim2.new(0, (k - 1) * 5, 1, 0), Size = UDim2.fromOffset(3, 2), BackgroundTransparency = 0.75 - 0.07 * k, Parent = strip,
				})
				Corner(sticks[k], 1.5)
			end
			Extra.Recolored(strip, function()
				for k, s in ipairs(sticks) do s.BackgroundColor3 = hue(k / #sticks) end
			end)
		end
		local tile = { Name = name, Source = source, Value = nil, Words = words, Roll = nil }
		local function write(v)
			local text
			if type(form) == "function" then
				local ok, s = pcall(form, v)
				text = ok and tostring(s) or "-"
			else
				text = v == nil and "-" or Extra.Figure(v)
			end
			if big.Text ~= text then big.Text = text end
		end
		tile.Roll = Proxy({ V = 0 }, function(v) if type(tile.Value) == "number" then write(v.V) end end)
		function tile.Set(v, quick)
			local was = tile.Value
			tile.Value = v
			if type(v) == "number" and type(was) == "number" and not quick and not source and not Settings.ReduceMotion then
				local whole = v == math.floor(v) and was == math.floor(was)
				if whole and not form then tile.Roll.V = was end
				Spring(tile.Roll, { V = v }, Presets.Smooth)
			else
				if type(v) == "number" then Snap(tile.Roll, { V = v }) end
				write(v)
			end
			if #sticks == 0 or type(v) ~= "number" then return end
			past[#past + 1] = v
			if #past > #sticks then table.remove(past, 1) end
			local most = 0
			for _, p in ipairs(past) do most = math.max(most, p) end
			for k, s in ipairs(sticks) do
				local p = past[#past - #sticks + k]
				Spring(s, { Size = UDim2.fromOffset(3, p and most > 0 and math.max(18 * p / most, 2) or 2) }, Presets.Smooth)
			end
		end
		tile.Set(source and source.Read() or item.Value, true)
		tiles[#tiles + 1], byName[string.lower(name)] = tile, tile
		return tile
	end
	for i, item in ipairs(items) do build(item, i) end
	holder.Size = UDim2.new(1, 0, 0, math.max(math.ceil(#tiles / cols), 1) * (tall + GAP) - GAP)

	local acc, every = 0, math.max(tonumber(o.Every) or 1, 0.1)
	local ticker
	ticker = function(dt)
		if not holder.Parent then
			Tickers[ticker] = nil
			return
		end
		acc = acc + dt
		if acc < every or not Extra.InView(section, holder) then return end
		acc = 0
		for _, t in ipairs(tiles) do
			if t.Source then t.Set(t.Source.Read()) end
		end
	end
	Tickers[ticker] = true
	local function find(which)
		local t = type(which) == "number" and tiles[which] or byName[string.lower(tostring(which))]
		if not t then Report("AddStats", "there's no stat called \"" .. tostring(which) .. "\"") end
		return t
	end
	function obj:Set(which, v)
		local t = find(which)
		if t then t.Set(v) end
		return self
	end
	function obj:Get(which)
		local t = find(which)
		return t and t.Value or nil
	end
	function obj:Destroy()
		Tickers[ticker] = nil
		holder:Destroy()
	end
	return obj
end

function SectionAPI:AddChart(o)
	if type(o) ~= "table" then o = { Name = o } end
	local kind = string.lower(tostring(o.Type or "Donut"))
	if kind ~= "donut" and kind ~= "bars" then
		Report("AddChart", "Type should be \"Donut\" or \"Bars\", not " .. tostring(o.Type))
		kind = "donut"
	end
	local donut = kind == "donut"
	local row, rim = Row(self, 60)
	local title = Extra.ChartHead(row, o, tostring(o.Name or "Chart"), 9)
	local head = o.Description and 53 or 36
	local body = New("Frame", { Position = UDim2.fromOffset(14, head), Size = UDim2.new(1, -28, 1, -head - 12), BackgroundTransparency = 1, Parent = row })
	local base = Extra.Hue(o.Color, "AddChart")
	local size = math.floor(math.clamp(tonumber(o.Size) or 92, 60, 180) / 2 + 0.5) * 2
	local thick = math.clamp(tonumber(o.Thickness) or math.floor(size / 7), 4, math.floor(size / 3))
	local unit = o.Unit and " " .. tostring(o.Unit) or ""
	local data, parts, ends, sum, tint = {}, {}, nil, 0, nil
	local under = donut and Extra.Room(self) - 28 - size - 16 < 130
	local obj = { Type = "Chart", Total = 0 }

	local function read(list)
		local out = {}
		for k, v in pairs(type(list) == "table" and list or {}) do
			if type(v) == "table" then
				out[#out + 1] = { Name = tostring(v.Name or v[1] or k), Value = math.max(tonumber(v.Value or v[2]) or 0, 0), Color = v.Color, At = type(k) == "number" and k or 999 }
			else
				out[#out + 1] = { Name = tostring(k), Value = math.max(tonumber(v) or 0, 0), Color = nil, At = type(k) == "number" and k or 999 }
			end
		end
		table.sort(out, function(a, b)
			if a.At ~= b.At then return a.At < b.At end
			if a.Value ~= b.Value then return a.Value > b.Value end
			return a.Name < b.Name
		end)
		while #out > 8 do
			local last = table.remove(out)
			out[8].Name, out[8].Color = "Other", nil
			out[8].Value = out[8].Value + last.Value
		end
		return out
	end
	local function toneOf(i)
		local d = data[i]
		if d.Color ~= nil then return Extra.Hue(d.Color, "AddChart")(0.5) end
		local c = base(#data > 1 and (i - 1) / (#data - 1) or 0)
		return i % 2 == 0 and c:Lerp(WHITE, 0.22) or c
	end
	local function share(v) return sum > 0 and v / sum or 0 end
	local function words(d)
		if type(o.Format) == "function" then
			local ok, s = pcall(o.Format, d.Value, share(d.Value), d.Name)
			return ok and tostring(s) or "-"
		end
		if donut and o.Percent ~= false or o.Percent == true then return math.floor(share(d.Value) * 100 + 0.5) .. "%" end
		return Extra.Figure(d.Value) .. unit
	end
	local function build()
		for _, c in ipairs(body:GetChildren()) do c:Destroy() end
		local mine = {}
		parts, ends = mine, nil
		local n = #data
		local tall = donut and (under and size + 10 + n * 20 or math.max(size, n * 20)) or math.max(n * 32 - 6, 20)
		row.Size = UDim2.new(1, 0, 0, head + tall + 14)
		if donut then
			local ring = New("Frame", { AnchorPoint = under and Vector2.new(0.5, 0) or Vector2.new(0, 0.5), Position = under and UDim2.fromScale(0.5, 0) or UDim2.fromScale(0, 0.5), Size = UDim2.fromOffset(size, size), BackgroundTransparency = 1, Parent = body })
			local back = New("Frame", { Position = UDim2.fromOffset(thick, thick), Size = UDim2.new(1, -2 * thick, 1, -2 * thick), BackgroundTransparency = 1, Parent = ring })
			Corner(back, "full")
			New("UIStroke", { Thickness = thick, Transparency = 0.25, ApplyStrokeMode = Enum.ApplyStrokeMode.Border, Bind = { Color = "Background" }, Parent = back })
			local center = New("TextLabel", {
				Text = "", FontFace = Fonts.Heavy, TextSize = math.floor(size * 0.2 + 0.5), AnchorPoint = Vector2.new(0.5, 0.5), Position = UDim2.fromScale(0.5, 0.5), Size = UDim2.new(1, -2 * thick - 4, 0, size / 2),
				TextTruncate = Enum.TextTruncate.AtEnd, ZIndex = 40, Parent = ring,
			})
			Extra.Words(center, "Values", "Value", o.ValueColor)
			parts.Center = center
			local init = {}
			for i = 1, n do
				init["E" .. i] = 0
				parts[i] = { Gap = Extra.Sweep(ring, thick, "full", 2 * (n - i) + 2), Arc = Extra.Sweep(ring, thick, "full", 2 * (n - i) + 3) }
			end
			ends = Proxy(init, function(v)
				for i = 1, n do
					local from, to = i > 1 and v["E" .. (i - 1)] or 0, v["E" .. i]
					local gap = n > 1 and to - from > 5 and 3 or 0
					mine[i].Gap.Turn(to)
					mine[i].Arc.Turn(to - from < 0.3 and 0 or to - gap)
				end
			end)
		end
		for i, d in ipairs(data) do
			local p = parts[i] or { Fill = nil }
			parts[i] = p
			local line = New("Frame", {
				Position = under and UDim2.fromOffset(0, size + 10 + (i - 1) * 20) or donut and UDim2.new(0, size + 16, 0.5, (i - 1) * 20 - n * 10) or UDim2.fromOffset(0, (i - 1) * 32),
				Size = UDim2.new(1, donut and not under and -size - 16 or 0, 0, donut and 20 or 26), BackgroundTransparency = 1, Parent = body,
			})
			local x = 0
			if donut then
				p.Dot = New("Frame", { AnchorPoint = Vector2.new(0, 0.5), Position = UDim2.fromScale(0, 0.5), Size = UDim2.fromOffset(8, 8), Parent = line })
				Corner(p.Dot, "full")
				x = 15
			end
			New("TextLabel", {
				Text = d.Name, TextSize = 12, TextXAlignment = Enum.TextXAlignment.Left, TextTruncate = Enum.TextTruncate.AtEnd, Position = UDim2.fromOffset(x, 0), Size = UDim2.new(1, -x - 52, 0, donut and 20 or 15),
				Bind = { TextColor3 = "SubText" }, Parent = line,
			})
			p.Say = New("TextLabel", {
				Text = words(d), FontFace = Fonts.Bold, TextSize = 12, TextXAlignment = Enum.TextXAlignment.Right, AnchorPoint = Vector2.new(1, 0), Position = UDim2.fromScale(1, 0), Size = UDim2.fromOffset(donut and 48 or 80, donut and 20 or 15), Parent = line,
			})
			if not donut then
				local track = New("Frame", { Position = UDim2.fromOffset(0, 19), Size = UDim2.new(1, 0, 0, 6), Bind = { BackgroundColor3 = "Background" }, Parent = line })
				Corner(track, "full")
				p.Fill = New("Frame", { Size = UDim2.fromScale(0, 1), Parent = track })
				Corner(p.Fill, "full")
			end
		end
		tint()
	end
	function tint()
		for i in ipairs(data) do
			local p, c = parts[i], toneOf(i)
			if p.Arc then
				p.Arc.Paint(c)
				p.Gap.Paint(Theme.Element)
			end
			if p.Dot then p.Dot.BackgroundColor3 = c end
			if p.Fill then p.Fill.BackgroundColor3 = c end
		end
	end
	local function show(instant)
		local move = instant and Snap or Spring
		local most, run = tonumber(o.Max) or 0, 0
		for _, d in ipairs(data) do most = math.max(most, d.Value) end
		local to = {}
		for i, d in ipairs(data) do
			run = run + d.Value
			to["E" .. i] = share(run) * 360
			parts[i].Say.Text = words(d)
			if parts[i].Fill then move(parts[i].Fill, { Size = UDim2.fromScale(most > 0 and d.Value / most or 0, 1) }, Presets.Smooth) end
		end
		if ends and #data > 0 then move(ends, to, Presets.Smooth) end
		if parts.Center then parts.Center.Text = o.Center ~= nil and tostring(o.Center) or Extra.Figure(sum) end
	end
	function obj:Set(list)
		local fresh = read(list)
		local same = #fresh == #data
		for i, d in ipairs(fresh) do same = same and data[i].Name == d.Name end
		data, sum = fresh, 0
		for _, d in ipairs(data) do sum = sum + d.Value end
		self.Total = sum
		if not same or not parts[1] then build() end
		show(Settings.ReduceMotion)
		return self
	end
	function obj:Get()
		local out = {}
		for i, d in ipairs(data) do out[i] = { Name = d.Name, Value = d.Value } end
		return out
	end
	function obj:SetText(t) title.Text = tostring(t) end
	function obj:Destroy() row:Destroy() end
	obj:Set(o.Data)
	Extra.Recolored(row, function() tint() end)
	HoverRow(row, rim)
	return obj
end

function Extra.Picture(v, where, ready)
	if v == nil or v == false or v == "" then return "" end
	if type(v) == "number" or type(v) == "string" and v:match("^%d+$") then return "rbxassetid://" .. (type(v) == "number" and string.format("%.0f", v) or v) end
	if type(v) == "string" then
		local low = string.lower(v)
		if low == "avatar" then return LocalPlayer and "rbxthumb://type=AvatarHeadShot&id=" .. string.format("%.0f", LocalPlayer.UserId) .. "&w=150&h=150" or "" end
		if low == "game" then return "rbxthumb://type=GameIcon&id=" .. string.format("%.0f", tonumber(game.GameId) or 0) .. "&w=150&h=150" end
		if low == "banner" then return "rbxthumb://type=GameThumbnail&id=" .. string.format("%.0f", tonumber(game.PlaceId) or 0) .. "&w=768&h=432" end
		if low:find("^rbx") then return v end
		local emoji = Extra.EmojiOf(v)
		if emoji then
			local now = ""
			Extra.EmojiImage(emoji, function(image)
				now = image or now
				if ready then ready(now) end
			end)
			return now
		end
	end
	Report(where, "'" .. tostring(v) .. "' isn't an image id, a Discord emoji, \"Avatar\", \"Game\" or \"Banner\"")
	return ""
end

function SectionAPI:AddImage(o)
	if type(o) ~= "table" then o = { Image = o } end
	local tall = math.clamp(tonumber(o.Height) or 130, 24, 500)
	local press = type(o.Callback) == "function"
	local row, rim = Row(self, tall, press)
	local corner = tonumber(o.Corner) or 9
	row:FindFirstChildOfClass("UICorner").CornerRadius = UDim.new(0, math.floor(corner * Settings.Roundness + 0.5))
	if o.Background == false then
		row.BackgroundTransparency = 1
		rim.Enabled = false
	end
	local img = New("ImageLabel", {
		BackgroundTransparency = 1, Size = UDim2.fromScale(1, 1), ScaleType = string.lower(tostring(o.Fit or "Crop")) == "fit" and Enum.ScaleType.Fit or Enum.ScaleType.Crop,
		ImageTransparency = math.clamp(tonumber(o.Transparency) or 0, 0, 1), Parent = row,
	})
	NonInteract(img)
	Corner(img, corner)
	if o.Color ~= nil then
		local hue = Extra.Hue(o.Color, "AddImage")
		Extra.Recolored(img, function() img.ImageColor3 = hue(0.5) end)
	end
	local function show(v)
		img.Image = Extra.Picture(v, "AddImage", function(image)
			if img.Parent then img.Image = image end
		end)
	end
	show(o.Image)
	local title, note, dim
	if o.Name or o.Description then
		dim = New("Frame", { AnchorPoint = Vector2.new(0, 1), Position = UDim2.fromScale(0, 1), Size = UDim2.new(1, 0, 0, math.min(tall, 76)), BackgroundColor3 = BLACK, ZIndex = 2, Parent = row })
		NonInteract(dim)
		Corner(dim, corner)
		New("UIGradient", { Rotation = 90, Transparency = NumberSequence.new({ nkp(0, 1), nkp(0.35, 0.7), nkp(1, 0.2) }), Parent = dim })
		title, note = Extra.ChartHead(row, o, tostring(o.Name or ""), 0)
		title.FontFace, title.ZIndex = Fonts.Bold, 3
		title.Position, title.Size = UDim2.new(0, 14, 1, note and -44 or -28), UDim2.new(1, -28, 0, 18)
		if note then note.Position, note.Size, note.ZIndex = UDim2.new(0, 14, 1, -26), UDim2.new(1, -28, 0, 15), 3 end
	end
	HoverRow(row, rim)
	if press then
		row.MouseButton1Click:Connect(Tap(Guard(function()
			if Extra.Used then Extra.Used({ Name = o.Name, Track = o.Track }) end
			o.Callback()
		end, "callback of the image")))
	end
	local obj = { Type = "Image" }
	function obj:Set(v)
		show(v)
		return self
	end
	function obj:SetText(t)
		if title then title.Text = tostring(t) end
	end
	function obj:SetDescription(t)
		if note then note.Text = tostring(t) end
	end
	function obj:Destroy() row:Destroy() end
	return obj
end

function Extra.Hello(section, o)
	local row, rim = Row(section, 74)
	local face = New("Frame", { AnchorPoint = Vector2.new(0, 0.5), Position = UDim2.new(0, 12, 0.5, 0), Size = UDim2.fromOffset(50, 50), Bind = { BackgroundColor3 = "Hover" }, Parent = row })
	Corner(face, 14)
	local img = New("ImageLabel", { BackgroundTransparency = 1, Size = UDim2.fromScale(1, 1), ScaleType = Enum.ScaleType.Crop, Image = Extra.Picture(o.Image or "Avatar", "AddDashboard"), Parent = face })
	Corner(img, 14)
	local edge = New("UIStroke", { Thickness = 1.5, Color = WHITE, Parent = face })
	Palette.Paint(New("UIGradient", { Rotation = 45, Parent = edge }), 0.3)
	local hour = os.date("*t").hour
	local hi = hour < 5 and "Good night" or hour < 12 and "Good morning" or hour < 18 and "Good afternoon" or "Good evening"
	local title = New("TextLabel", {
		Text = tostring(o.Greeting or (Extra.Room(section) < 250 and "Hi" or hi) .. ", " .. (LocalPlayer and LocalPlayer.DisplayName or "Player")), FontFace = Fonts.Bold, TextSize = 15, TextXAlignment = Enum.TextXAlignment.Left, TextTruncate = Enum.TextTruncate.AtEnd,
		Position = UDim2.new(0, 74, 0.5, -19), Size = UDim2.new(1, -86, 0, 19), Parent = row,
	})
	Extra.Words(title, "Headings", "Title", o.TitleColor)
	local sub = New("TextLabel", {
		Text = tostring(o.Message or ""), TextSize = 12, TextXAlignment = Enum.TextXAlignment.Left, TextTruncate = Enum.TextTruncate.AtEnd, Position = UDim2.new(0, 74, 0.5, 2), Size = UDim2.new(1, -86, 0, 16),
		Bind = { TextColor3 = "SubText" }, Parent = row,
	})
	Extra.Words(sub, "Content", "Text", o.TextColor)
	if not o.Message then
		Spawn(function()
			local name = Extra.PlaceName()
			if sub.Parent then sub.Text = name and "Playing " .. name or "Glad you're here" end
		end)
	end
	HoverRow(row, rim)
end

function Extra.Dashboard(tab, o)
	if type(o) ~= "table" then o = {} end
	local show = type(o.Show) == "table" and o.Show or { "Welcome", "Session", "FPS", "Ping" }
	local out = {}
	local makers = {
		welcome = function()
			out.Welcome = tab:AddSection({ Name = o.Name or "Welcome", Icon = "sparkles" })
			Extra.Hello(out.Welcome, o)
			if o.Stats then out.Stats = out.Welcome:AddStats(o.Stats) end
		end,
		fps = function()
			out.Performance = tab:AddSection({ Name = "Performance", Icon = "activity" })
			out.FPS = out.Performance:AddGraph({ Source = "FPS", Name = "Frame rate", Color = o.Color })
			out.FPSRing = out.Performance:AddRing({
				Source = "FPS", Name = "Right now", Description = "Out of " .. Extra.Figure(tonumber(o.TargetFPS) or 60) .. " fps", Max = tonumber(o.TargetFPS) or 60, Color = o.Color,
			})
		end,
		ping = function()
			out.Connection = tab:AddSection({ Name = "Connection", Icon = "wifi" })
			out.Ping = out.Connection:AddGraph({ Source = "Ping", Name = "Ping", Type = "Bars", Color = o.Color })
		end,
		session = function()
			out.Overview = tab:AddSection({ Name = "Session", Icon = "clock" })
			out.Session = out.Overview:AddStats({ { Source = "Session", Name = "Playing for" }, { Source = "Players" }, { Source = "Memory" }, { Source = "Executor" }, Color = o.Color })
		end,
	}
	for _, name in ipairs(show) do
		local make = makers[string.lower(tostring(name))]
		if make then make() else Report("AddDashboard", "Show doesn't know \"" .. tostring(name) .. "\". Use Welcome, Session, FPS or Ping") end
	end
	return out
end

function Extra.KeyTimeBar(parent, order, tall)
	local track = New("Frame", { Name = "Bar", Size = UDim2.new(1, 0, 0, tall), LayoutOrder = order, Bind = { BackgroundColor3 = "Background" }, Parent = parent })
	Corner(track, "full")
	New("UIStroke", { Thickness = 1, Transparency = 0.5, Bind = { Color = "Stroke" }, Parent = track })
	local fill = New("Frame", { Size = UDim2.fromScale(0, 1), BackgroundColor3 = WHITE, Parent = track })
	Corner(fill, "full")
	New("UISizeConstraint", { MinSize = Vector2.new(tall, 0), Parent = fill })
	local shade = New("UIGradient", { Parent = fill })
	local tone = Proxy({ C = Theme.Accent }, function(v) shade.Color = ColorSequence.new(v.C, v.C:Lerp(WHITE, 0.28)) end)
	return {
		Holder = track,
		Set = function(part, color, instant)
			local c = resolveColor(color)
			c = typeof(c) == "Color3" and c or Theme.Accent
			local to = { Size = UDim2.fromScale(math.clamp(part, 0, 1), 1) }
			if instant then
				Snap(fill, to)
				Snap(tone, { C = c })
			else
				Spring(fill, to, Presets.Fluid)
				Spring(tone, { C = c }, Presets.Smooth)
			end
		end,
	}
end

function SectionAPI:AddKeyTime(o)
	if type(o) ~= "table" then o = { Name = o } end
	local win = self.Window
	if not win.KeySystem then Report("AddKeyTime", "this window has no KeySystem, so there's no key to show") end
	win._timeRow = true
	local row, rim = Row(self, 58, true)
	row.ClipsDescendants = true
	local holder = New("Frame", { Size = UDim2.fromScale(1, 1), BackgroundTransparency = 1, Parent = row })
	NonInteract(holder)
	local tile = New("Frame", { Size = UDim2.fromOffset(36, 36), Position = UDim2.fromOffset(11, 11), BackgroundTransparency = 0.84, Parent = holder })
	Corner(tile, 11)
	local edge = New("UIStroke", { Thickness = 1, Transparency = 0.55, Parent = tile })
	local name = New("TextLabel", {
		Text = "", FontFace = Fonts.Bold, TextSize = 14, Size = UDim2.new(1, -130, 0, 18), Position = UDim2.fromOffset(57, 11), TextXAlignment = Enum.TextXAlignment.Left,
		TextTruncate = Enum.TextTruncate.AtEnd, Parent = holder,
	})
	local note = New("TextLabel", {
		Text = "", TextSize = 12, Size = UDim2.new(1, -69, 0, 16), Position = UDim2.fromOffset(57, 30), TextXAlignment = Enum.TextXAlignment.Left,
		TextTruncate = Enum.TextTruncate.AtEnd, Bind = { TextColor3 = "SubText" }, Parent = holder,
	})
	local time = New("TextLabel", {
		Text = "", FontFace = Fonts.Bold, TextSize = 14, AutomaticSize = Enum.AutomaticSize.X, Size = UDim2.fromOffset(0, 18), AnchorPoint = Vector2.new(1, 0), Position = UDim2.new(1, -12, 0, 11),
		TextXAlignment = Enum.TextXAlignment.Right, Parent = holder,
	})
	Extra.Words(name, "Names", "Text", o.TextColor)
	Extra.Words(note, "Descriptions", "Description", o.DescriptionColor)
	local ink = Extra.Words(time, "Values", "Value", o.ValueColor)
	ink.Flat = true
	time:GetPropertyChangedSignal("TextBounds"):Connect(Guard(function()
		local x = math.ceil(time.TextBounds.X / 4) * 4
		name.Size = UDim2.new(1, -69 - (x > 0 and x + 8 or 0), 0, 18)
	end))
	local bar = Extra.KeyTimeBar(holder, 1, 4)
	bar.Holder.Position, bar.Holder.Size = UDim2.new(0, 12, 1, -11), UDim2.new(1, -24, 0, 4)
	bar.Holder.Visible = false
	local icon = { Name = nil, Draw = nil }
	local tint = Proxy({ C = Theme.Accent }, function(v)
		tile.BackgroundColor3, edge.Color = v.C, v.C
		if icon.Draw then icon.Draw:Paint(v.C:Lerp(WHITE, 0.3)) end
		Snap(time, { TextColor3 = v.C:Lerp(WHITE, 0.35) })
	end)
	local obj = { Type = "KeyTime", State = nil }
	local function paint(first)
		local state, left, total = Extra.KeyClock(win)
		local info = win.KeyInfo
		local plan = state ~= "None" and state ~= "Trial" and (win._keyPlan or info and info.Tier) or nil
		local title = o.Name and tostring(o.Name) or plan and tostring(plan) .. " key" or "Your key"
		local sub, big, glyph, tone = "", "", "timer", o.Color or "Success"
		if state == "None" then
			title, sub, glyph, tone = win._keyOver and "Your key has ended" or "No key", "Press to enter one", "key", "Warning"
		elseif state == "Trial" then
			title, sub, big, tone = "Free trial", "Press to enter a key", Extra.ClockText(left), left <= math.min(300, total * 0.25) and "Warning" or "Accent"
		elseif state == "Left" then
			sub, big, tone = "Ends " .. Extra.DateText(info.Expires), Extra.ClockText(left), Extra.KeyTone(left, total) or tone
		elseif state == "Over" then
			sub, big, tone = "Ended " .. Extra.DateText(info.Expires), "Ended", "Danger"
		elseif state == "Lifetime" then
			sub, big, glyph = "Never ends", o.Lifetime and tostring(o.Lifetime) or "Lifetime", "infinity"
		else
			sub, big, glyph = "Your key works", o.Unknown and tostring(o.Unknown) or "Active", "shield-check"
		end
		if name.Text ~= title then name.Text = title end
		if note.Text ~= sub then note.Text = sub end
		if time.Text ~= big then time.Text = big end
		glyph = state ~= "None" and o.Icon or glyph
		if icon.Name ~= glyph then
			if icon.Draw then icon.Draw.Holder:Destroy() end
			icon.Name, icon.Draw = glyph, DrawIcon(tile, glyph, 18, WHITE)
			icon.Draw.Holder.AnchorPoint, icon.Draw.Holder.Position = Vector2.new(0.5, 0.5), UDim2.fromScale(0.5, 0.5)
		end
		local c = resolveColor(tone)
		c = typeof(c) == "Color3" and c or Theme.Success
		if first then Snap(tint, { C = c }) else Spring(tint, { C = c }, Presets.Smooth) end
		local wants = o.Bar ~= false and total ~= nil
		if wants then bar.Set(left / total, tone, first or not bar.Holder.Visible) end
		if bar.Holder.Visible ~= wants then
			bar.Holder.Visible = wants
			local up = wants and -5 or 0
			for part, y in pairs({ [tile] = 11, [name] = 11, [note] = 30, [time] = 11 }) do
				local to = UDim2.new(part.Position.X.Scale, part.Position.X.Offset, 0, y + up)
				if first then Snap(part, { Position = to }) else Spring(part, { Position = to }, Presets.Smooth) end
			end
			local tall = UDim2.new(1, 0, 0, wants and 66 or 58)
			if first then Snap(row, { Size = tall }) else Spring(row, { Size = tall }, Presets.Smooth) end
		end
		obj.State = state
	end
	paint(true)
	react(row, function() paint(true) end)
	HoverRow(row, rim)
	row.MouseButton1Click:Connect(Tap(Guard(function()
		if type(o.Callback) == "function" then Spawn(o.Callback, obj.State) else win:OpenKey() end
	end)))
	local since = 0
	local function step(dt)
		if win.Destroyed or not row.Parent then
			Tickers[step] = nil
			return
		end
		since = since + dt
		if since < 0.25 or not win.Visible then return end
		since = 0
		paint(false)
	end
	Tickers[step] = true
	function obj:Get() return win:GetKeyTime() end
	function obj:Destroy() row:Destroy() end
	return obj
end

Extra.StarterIcons = { "crown", "star", "heart", "flame", "zap", "gem", "shield", "ghost", "skull", "swords", "moon", "rocket" }

function Extra.Hash(text)
	local band, bxor, bnot, rrotate, rshift = bit32.band, bit32.bxor, bit32.bnot, bit32.rrotate, bit32.rshift
	local C = Extra._cube
	if not C then
		C = { K = {}, H = {} }
		local n, count = 2, 0
		while count < 64 do
			local prime = true
			for i = 2, math.floor(math.sqrt(n)) do
				if n % i == 0 then
					prime = false
					break
				end
			end
			if prime then
				count = count + 1
				C.K[count] = math.floor((n ^ (1 / 3) % 1) * 4294967296)
				if count <= 8 then C.H[count] = math.floor((math.sqrt(n) % 1) * 4294967296) end
			end
			n = n + 1
		end
		Extra._cube = C
	end
	local size = #text
	text = text .. "\128" .. string.rep("\0", (55 - size) % 64 + 4)
	size = size * 8
	text = text .. string.char(rshift(size, 24) % 256, rshift(size, 16) % 256, rshift(size, 8) % 256, size % 256)
	local h = { table.unpack(C.H) }
	for at = 1, #text, 64 do
		local w = {}
		for i = 1, 16 do
			local a, b, c, d = string.byte(text, at + i * 4 - 4, at + i * 4 - 1)
			w[i] = a * 16777216 + b * 65536 + c * 256 + d
		end
		for i = 17, 64 do
			local x, y = w[i - 15], w[i - 2]
			local s0 = bxor(rrotate(x, 7), rrotate(x, 18), rshift(x, 3))
			local s1 = bxor(rrotate(y, 17), rrotate(y, 19), rshift(y, 10))
			w[i] = (w[i - 16] + s0 + w[i - 7] + s1) % 4294967296
		end
		local a, b, c, d, e, f, g, last = table.unpack(h)
		for i = 1, 64 do
			local s1 = bxor(rrotate(e, 6), rrotate(e, 11), rrotate(e, 25))
			local t1 = last + s1 + bxor(band(e, f), band(bnot(e), g)) + C.K[i] + w[i]
			local s0 = bxor(rrotate(a, 2), rrotate(a, 13), rrotate(a, 22))
			local t2 = s0 + bxor(band(a, b), band(a, c), band(b, c))
			last, g, f, e, d, c, b, a = g, f, e, (d + t1) % 4294967296, c, b, a, (t1 + t2) % 4294967296
		end
		for i, v in ipairs({ a, b, c, d, e, f, g, last }) do h[i] = (h[i] + v) % 4294967296 end
	end
	local out = {}
	for i, v in ipairs(h) do out[i] = string.format("%08x", v) end
	return table.concat(out)
end

function Extra.Web()
	for _, path in ipairs({ "request", "http_request", "syn.request", "http.request", "fluxus.request" }) do
		local ok, f = pcall(function()
			local at = getgenv and getgenv() or _G
			for part in path:gmatch("[^%.]+") do at = at[part] end
			return at
		end)
		if ok and type(f) == "function" then return f end
		ok, f = pcall(function() return loadstring("return " .. path)() end)
		if ok and type(f) == "function" then return f end
	end
	return nil
end

function Extra.Tint(c)
	if type(c) == "string" then c = Theme[c] end
	return typeof(c) == "Color3" and c or nil
end

Extra.Ink = Color3.fromRGB(9, 8, 13)
Extra.IconShapes = { "Circle", "Rounded", "Square", "Diamond", "Hexagon", "Octagon", "Shield", "Star", "Seal", "Heart" }
Extra.Shapes = {
	circle = { R = 0.5, Y = 0.5, Parts = { { 0.5, 0.5, 1, 1, 0, 0.5 } } },
	rounded = { R = 0.47, Y = 0.5, Parts = { { 0.5, 0.5, 0.94, 0.94, 0, 0.3 } } },
	square = { R = 0.46, Y = 0.5, Parts = { { 0.5, 0.5, 0.92, 0.92, 0, 0.12 } } },
	diamond = { R = 0.41, Y = 0.5, Parts = { { 0.5, 0.5, 0.76, 0.76, 45, 0.2 } } },
	hexagon = { R = 0.433, Y = 0.5, Parts = { { 0.5, 0.5, 0.866, 0.5, 0, 0 }, { 0.5, 0.5, 0.866, 0.5, 60, 0 }, { 0.5, 0.5, 0.866, 0.5, 120, 0 } } },
	octagon = {
		R = 0.48, Y = 0.5,
		Parts = { { 0.5, 0.5, 0.96, 0.398, 0, 0 }, { 0.5, 0.5, 0.96, 0.398, 45, 0 }, { 0.5, 0.5, 0.96, 0.398, 90, 0 }, { 0.5, 0.5, 0.96, 0.398, 135, 0 } },
	},
	shield = { R = 0.39, Y = 0.434, Parts = { { 0.5, 0.244, 0.78, 0.4, 0, 0.22 }, { 0.5, 0.373, 0.78, 0.386, 0, 0 }, { 0.5, 0.566, 0.5932, 0.5932, 45, 0.12 } } },
	star = { R = 0.385, Y = 0.5, Parts = { { 0.5, 0.5, 0.74, 0.74, 0, 0.08 }, { 0.5, 0.5, 0.74, 0.74, 45, 0.08 } } },
	seal = { R = 0.42, Y = 0.5, Parts = { { 0.5, 0.5, 0.82, 0.82, 0, 0.24 }, { 0.5, 0.5, 0.82, 0.82, 30, 0.24 }, { 0.5, 0.5, 0.82, 0.82, 60, 0.24 } } },
	heart = {
		R = 0.36, Y = 0.5, Inset = true,
		Parts = { { 0.5, 0.54, 0.57, 0.57, 45, 0 }, { 0.2985, 0.3385, 0.57, 0.57, 0, 0.5 }, { 0.7015, 0.3385, 0.57, 0.57, 0, 0.5 } },
	},
}

function Extra.ShapeOf(v, where)
	if v == nil then return Extra.Shapes.circle end
	local known = type(v) == "string" and Extra.Shapes[v:lower()] or nil
	if known then return known end
	local id = type(v) == "number" and string.format("%.0f", v) or tostring(v):match("^%d+$") or tostring(v):match("^rbxassetid://(%d+)$")
	if id then return { R = 0.42, Y = 0.5, Image = "rbxassetid://" .. id, Parts = { { 0.5, 0.5, 1, 1, 0, 0 } } } end
	Report(where or "Icon Shape", "Shape \"" .. tostring(v) .. "\" isn't one of " .. table.concat(Extra.IconShapes, ", ") .. ", or an image ID. Using Circle")
	return Extra.Shapes.circle
end

function Extra.Stops(v, pick)
	local out = {}
	if typeof(v) == "ColorSequence" then
		for _, k in ipairs(v.Keypoints) do out[#out + 1] = { k.Time, k.Value } end
		return out
	end
	if type(v) == "table" and typeof(v) == "table" and #v > 0 then
		for i, one in ipairs(v) do
			local at = #v > 1 and (i - 1) / (#v - 1) or 0
			if type(one) == "table" and typeof(one) == "table" and tonumber(one[1]) then at, one = math.clamp(one[1], 0, 1), one[2] end
			out[#out + 1] = { at, pick(one) }
		end
		table.sort(out, function(a, b) return a[1] < b[1] end)
		return out
	end
	return { { 0, pick(v) } }
end

function Extra.StopAt(stops, t)
	if t <= stops[1][1] then return stops[1][2] end
	for i = 2, #stops do
		local a, b = stops[i - 1], stops[i]
		if t <= b[1] then return a[2]:Lerp(b[2], (t - a[1]) / math.max(b[1] - a[1], 0.0001)) end
	end
	return stops[#stops][2]
end

function Extra.Blend(stops, from, to)
	local wide = math.max(to - from, 0.0001)
	local keys = { ColorSequenceKeypoint.new(0, Extra.StopAt(stops, from)) }
	for _, k in ipairs(stops) do
		local t = (k[1] - from) / wide
		if t > 0.002 and t < 0.998 and #keys < 18 then keys[#keys + 1] = ColorSequenceKeypoint.new(t, k[2]) end
	end
	keys[#keys + 1] = ColorSequenceKeypoint.new(1, Extra.StopAt(stops, to))
	return ColorSequence.new(keys)
end

function Extra.StopsKey(stops)
	local out = {}
	for i, k in ipairs(stops) do
		out[i] = string.format("%.3f:%.0f,%.0f,%.0f", k[1], k[2].R * 255, k[2].G * 255, k[2].B * 255)
	end
	return table.concat(out, "|")
end

Extra.TextRoles = {
	Title = true, Subtitle = true, Tabs = true, Pages = true, Sections = true, Names = true, Values = true,
	Descriptions = true, Headings = true, Content = true, Buttons = true, Tooltips = true, Navigation = true, Profile = true,
	Badges = true, All = true,
}
Extra.Rainbow = {
	{ 0, Color3.fromRGB(255, 110, 110) }, { 0.2, Color3.fromRGB(255, 190, 90) }, { 0.4, Color3.fromRGB(130, 235, 120) },
	{ 0.6, Color3.fromRGB(90, 215, 255) }, { 0.8, Color3.fromRGB(150, 140, 255) }, { 1, Color3.fromRGB(255, 130, 220) },
}
Extra.TextLooks = {}
Extra.Marks = setmetatable({}, { __mode = "k" })
Extra.Drifting = {}

function Extra.Hex(v)
	local r, g, b = string.match(v, "^#(%x%x)(%x%x)(%x%x)$")
	return r and Color3.fromRGB(tonumber(r, 16), tonumber(g, 16), tonumber(b, 16)) or nil
end

function Extra.NamedStops(name, goal)
	local low = string.lower(name)
	if low == "rainbow" then return Extra.Rainbow end
	local one, mid, two
	if low == "theme" then
		local now = goal and Palette.Goal() or Palette.Show
		one, mid, two = now.A, now.M, now.B
	else
		local look = Library.Themes[name]
		for k, t in pairs(Library.Themes) do
			if not look and string.lower(tostring(k)) == low then look = t end
		end
		if type(look) ~= "table" or typeof(look.Accent) ~= "Color3" then return nil end
		one, two = look.Accent, look.Accent2 or look.Accent
		mid = look.AccentMid or one:Lerp(two, 0.5)
	end
	return { { 0, one:Lerp(WHITE, 0.1) }, { 0.5, mid:Lerp(WHITE, 0.1) }, { 1, two:Lerp(WHITE, 0.1) } }
end

function Extra.TextLook(v)
	if v == nil or v == false then return nil end
	if type(v) == "string" and Extra.TextLooks[v] then return Extra.TextLooks[v] end
	local look = { Read = nil, One = false, Live = false, Speed = 0, Vertical = false }
	local c = v
	if type(v) == "table" and typeof(v) == "table" and v.Color ~= nil then
		c = v.Color
		look.Speed = v.Moving and math.clamp(tonumber(v.Speed) or 1, 0.05, 10) or 0
		look.Vertical = v.Vertical == true
	end
	local function plain(x)
		if typeof(x) == "Color3" then return x end
		if type(x) ~= "string" then return nil end
		return typeof(Theme[x]) == "Color3" and Theme[x] or Extra.Hex(x)
	end
	if plain(c) then
		look.One = true
		look.Read = function() return { { 0, plain(c) } } end
	elseif type(c) == "string" then
		if not Extra.NamedStops(c) then return nil end
		look.Live = string.lower(c) == "theme"
		look.Read = function() return Extra.NamedStops(c) or Extra.Rainbow end
	elseif typeof(c) == "ColorSequence" or type(c) == "table" and typeof(c) == "table" and #c > 0 then
		local fine = true
		local function pick(x)
			local got = plain(x)
			fine = fine and got ~= nil
			return got or WHITE
		end
		Extra.Stops(c, pick)
		if not fine then return nil end
		look.Read = function() return Extra.Stops(c, pick) end
	else
		return nil
	end
	if type(v) == "string" and not Extra.Hex(v) then Extra.TextLooks[v] = look end
	return look
end

function Extra.Fancy(v)
	if type(v) == "string" then
		if typeof(Theme[v]) == "Color3" or v == "Health" or v == "Team" or Extra.Hex(v) then return false end
	elseif v == nil or typeof(v) == "Color3" then
		return false
	end
	local look = Extra.TextLook(v)
	return look ~= nil and not look.One
end

function Extra.TextSpan(label, upright)
	local box, text = label.AbsoluteSize, label.TextBounds
	local whole, part = upright and box.Y or box.X, upright and text.Y or text.X
	if whole < 1 or part < 1 or part >= whole then return 0, 1 end
	local side = upright and label.TextYAlignment.Name or label.TextXAlignment.Name
	local pad, before, after = label:FindFirstChildOfClass("UIPadding"), 0, 0
	if pad then
		before = upright and pad.PaddingTop.Offset or pad.PaddingLeft.Offset
		after = upright and pad.PaddingBottom.Offset or pad.PaddingRight.Offset
	end
	local at = (whole - part + before - after) / 2
	if side == "Left" or side == "Top" then at = before elseif side == "Right" or side == "Bottom" then at = whole - part - after end
	at = math.clamp(at, 0, whole - part)
	return -at / part, (whole - at) / part
end

function Extra.Spread(rec)
	local label, look, g = rec[1], rec.Look, rec.Paint
	if not look or look.One or not g then return end
	local stops = look.Read()
	if look.Speed > 0 then
		local moved = {}
		for i = 0, 8 do
			local u = (i / 8 - rec.Phase) % 2
			moved[i + 1] = { i / 8, Extra.StopAt(stops, u > 1 and 2 - u or u) }
		end
		stops = moved
	end
	local upright = look.Vertical and not rec.Shared
	if not rec.Shared then g.Rotation = upright and 90 or 0 end
	local from, to = Extra.TextSpan(label, upright)
	g.Color = Extra.Blend(stops, from, to)
end

function Extra.Dye(rec, instant)
	local label, want = rec[1], rec.Own
	local move = instant and Snap or Spring
	if want == nil and rec.Role then
		want = Settings.TextColors[rec.Role]
		if want == nil then want = Settings.TextColors.All end
	end
	local look = Extra.TextLook(want)
	if want and not look then Report("text color", "\"" .. tostring(want) .. "\" isn't a color, a theme or a list of colors") end
	if not look and not rec.Look then return end
	if not rec.Look then
		local st = Index[label] and Index[label].TextColor3
		rec.Asked = st and not st.dead and Color3.new(st.t[1], st.t[2], st.t[3]) or label.TextColor3
	end
	rec.Look = look
	if rec.Paint and (not look or look.One) then
		if rec.Shared then rec.Paint.Color = ColorSequence.new(WHITE) else rec.Paint:Destroy() end
		rec.Paint = nil
	end
	if not look then
		Palette.Dyed[label] = nil
		move(label, { TextColor3 = rec.Asked }, Presets.Smooth)
		return
	end
	Palette.Dyed[label] = rec
	rec.Base = look.One and look.Read()[1][2] or WHITE
	if not look.One and not rec.Paint then
		local there = label:FindFirstChildOfClass("UIGradient")
		rec.Shared = there ~= nil
		rec.Paint = there or New("UIGradient", { Parent = label })
	end
	if look.Speed > 0 and not look.One then Extra.Drifting[rec] = true end
	if not rec.Wired then
		rec.Wired = true
		local function fit() Extra.Spread(rec) end
		label:GetPropertyChangedSignal("TextBounds"):Connect(fit)
		label:GetPropertyChangedSignal("AbsoluteSize"):Connect(fit)
		Palette.Watch(label, function()
			if rec.Look and rec.Look.Live then Extra.Spread(rec) end
		end)
		react(label, function()
			local now = rec.Look
			if not now then return end
			if now.One then rec.Base = now.Read()[1][2] end
			Extra.Spread(rec)
			Spring(label, { TextColor3 = rec.Asked }, Presets.Gentle)
		end)
	end
	Extra.Spread(rec)
	move(label, { TextColor3 = rec.Asked }, Presets.Smooth)
end

function Extra.Words(label, role, part, own, rest)
	local rec = {
		label, Role = role, Part = part, Own = own, Rest = rest or Palette.Keys[label] or "Text", Flat = role == nil, Base = WHITE, Asked = WHITE,
		Look = nil, Paint = nil, Shared = false, Wired = false, Phase = 0, Seen = false, Check = 0, out = nil,
	}
	Palette.Inks[#Palette.Inks + 1] = rec
	Extra.Dye(rec, true)
	return rec
end

function Extra.Recolor(rec, own, instant)
	if rec.Own == own then return end
	rec.Own = own
	Extra.Dye(rec, instant)
end

function Extra.InkOf(label)
	for _, rec in ipairs(Palette.Inks) do
		if rec[1] == label then return rec end
	end
	return nil
end

function Extra.RedText(label)
	local rec = Extra.InkOf(label)
	if rec then
		rec.Role = nil
		Extra.Dye(rec, true)
	end
	react(label, function() Snap(label, { TextColor3 = Theme.Danger:Lerp(WHITE, 0.2) }) end)
end

function Extra.TitleTone(i, n)
	local want = Settings.TextColors.Title
	if want == nil then want = Settings.TextColors.All end
	local look = Extra.TextLook(want)
	if not look then return Theme.Text end
	return Extra.StopAt(look.Live and Extra.NamedStops("theme", true) or look.Read(), n > 1 and (i - 1) / (n - 1) or 0.5)
end

function Extra.InkLabel(host, label, want, plain)
	if not Extra.Fancy(want) then
		if host.dye == nil then return false end
		host.dye = nil
		host.ink.Asked = plain
		Extra.Recolor(host.ink, nil, true)
		return false
	end
	local key = type(want) == "string" and want or Extra.StopsKey(Extra.TextLook(want).Read())
	if host.dye == key then return true end
	host.dye = key
	if host.ink then Extra.Recolor(host.ink, want, true) else host.ink = Extra.Words(label, nil, "Text", want) end
	return true
end

function Extra.TextParts(obj, root, spec)
	function obj:SetTextColor(color, part)
		part = tostring(part or "Text")
		local found = false
		spec[part .. "Color"] = color
		for _, rec in ipairs(Palette.Inks) do
			if rec.Part == part and (rec[1] == root or rec[1]:IsDescendantOf(root)) then
				found = true
				rec.Own = color
				Extra.Dye(rec)
			end
		end
		if obj._reink then obj._reink() end
		if not found then Report("SetTextColor", "this " .. tostring(obj.Type or "element") .. " has no \"" .. part .. "\" text") end
		return self
	end
end

Tickers[function(dt)
	if Settings.ReduceMotion or Settings.Performance == "Low" then return end
	for rec in pairs(Extra.Drifting) do
		local label, look = rec[1], rec.Look
		if not look or look.One or look.Speed <= 0 or label.Parent == nil then
			Extra.Drifting[rec] = nil
		else
			rec.Check = rec.Check - dt
			if rec.Check <= 0 then
				rec.Check, rec.Seen = 0.25, true
				local o = label
				while o and o ~= game do
					if o:IsA("GuiObject") and o.Visible == false or o:IsA("ScreenGui") and o.Enabled == false then rec.Seen = false end
					o = o.Parent
				end
			end
			if rec.Seen then
				rec.Phase = (rec.Phase + dt * look.Speed * 0.4) % 2
				Extra.Spread(rec)
			end
		end
	end
end] = true

function Library:ColorText(label, color)
	local fine = typeof(label) == "Instance" and (label:IsA("TextLabel") or label:IsA("TextButton") or label:IsA("TextBox"))
	if not fine then
		Report("ColorText", "needs a TextLabel, TextButton or TextBox")
		return label
	end
	local rec = Extra.InkOf(label)
	if rec then Extra.Recolor(rec, color) else Extra.Words(label, nil, "Text", color) end
	return label
end

function Extra.Wipe(g, at)
	return Proxy({ At = at }, function(v)
		local a, b = 0.4 + v.At, 0.6 + v.At
		if a >= 1 or b <= 0 then
			g.Transparency = NumberSequence.new(b <= 0 and 1 or 0)
			return
		end
		local keys = { nkp(0, math.clamp(-a / 0.2, 0, 1)) }
		if a > 0.002 then keys[#keys + 1] = nkp(a, 0) end
		if b < 0.998 then keys[#keys + 1] = nkp(b, 1) end
		keys[#keys + 1] = nkp(1, math.clamp((1 - a) / 0.2, 0, 1))
		g.Transparency = NumberSequence.new(keys)
	end)
end

function Extra.Tall(root, h, instant)
	local st = Extra.Folds[root]
	if st and not st.rest and st.size then
		st.size, st.h = UDim2.new(st.size.X.Scale, st.size.X.Offset, 0, h), h
		return
	end
	local to = { Size = UDim2.new(root.Size.X.Scale, root.Size.X.Offset, 0, h) }
	if instant then Snap(root, to) else Spring(root, to, Presets.Smooth) end
end

function Extra.Notes(section, row, o, top)
	local base, tall = row.Size.Y.Offset, row.Size.Y.Offset
	local column = section.Card.Parent
	local wide = math.max((column and column.Size.X.Offset or 0) - 48, 120)
	local list, own, now = {}, nil, nil
	local function fit(instant)
		local scale, most = math.max(section.Window._scale.Scale, 0.05), 0
		for _, n in ipairs(list) do
			local h = n.Label.AbsoluteSize.Y / scale
			if n.Label.Text ~= "" then most = math.max(most, h > 1 and h or n.Guess) end
		end
		local want = most > 0 and top + math.floor(most + 0.5) + 10 or base
		if math.abs(want - tall) < 2 then return end
		tall = want
		Extra.Tall(row, want, instant)
	end
	local function add(text)
		local n = { Label = nil, Guess = 0, Fresh = true }
		n.Label = New("TextLabel", {
			Text = "", TextSize = 12, TextXAlignment = Enum.TextXAlignment.Left, TextWrapped = true, LineHeight = 1.1, TextTransparency = 1,
			Size = UDim2.new(1, -28, 0, 0), AutomaticSize = Enum.AutomaticSize.Y, Position = UDim2.fromOffset(14, top),
			Bind = { TextColor3 = "SubText" }, Parent = row,
		})
		function n.Write(words)
			n.Label.Text = words
			n.Guess = TextService:GetTextSize(words, n.Label.TextSize, Enum.Font.GothamMedium, Vector2.new(wide, 2000)).Y * 1.1
		end
		n.Write(text)
		Extra.Words(n.Label, "Descriptions", "Description", o.DescriptionColor)
		n.Label:GetPropertyChangedSignal("AbsoluteSize"):Connect(Guard(function()
			fit(n.Fresh)
			n.Fresh = false
		end))
		list[#list + 1] = n
		return n
	end
	local function show(n, instant)
		n = n or own
		if n == now then return end
		if now then
			if instant then Snap(now.Label, { TextTransparency = 1 }) else Spring(now.Label, { TextTransparency = 1 }, Presets.Fast) end
		end
		now = n
		if not n then return end
		if instant then
			Snap(n.Label, { TextTransparency = 0 })
		else
			Snap(n.Label, { Position = UDim2.fromOffset(14, top + 5) })
			Spring(n.Label, { Position = UDim2.fromOffset(14, top), TextTransparency = 0 }, Presets.Smooth)
		end
	end
	local api = { Add = add, Show = show, Fit = fit }
	function api.Set(text)
		text = text ~= nil and tostring(text) or ""
		if own then own.Write(text) elseif text ~= "" then own = add(text) else return end
		if now == nil then show(own) end
		fit()
	end
	if o.Description ~= nil and tostring(o.Description) ~= "" then own = add(tostring(o.Description)) end
	return api
end

function Extra.Steps(o)
	if type(o.Steps) ~= "table" or #o.Steps == 0 then return nil, false end
	local list, placed = {}, false
	for i, s in ipairs(o.Steps) do
		if type(s) ~= "table" then s = { Name = s } end
		list[i] = { At = tonumber(s.At), Name = tostring(s.Name or i), Description = s.Description, Color = s.Color, Note = nil }
		placed = placed or list[i].At ~= nil
	end
	return list, placed
end

function Extra.ShapeLayer(parent, shape, order, round)
	local layer = { Holder = nil, Parts = {}, Tones = {}, _stops = nil, _key = nil, _angle = nil }
	local holder = New("Frame", {
		BackgroundTransparency = 1, AnchorPoint = Vector2.new(0.5, shape.Y), Position = UDim2.fromScale(0.5, shape.Y), ZIndex = order, Parent = parent,
	})
	NonInteract(holder)
	layer.Holder = holder
	for i, q in ipairs(shape.Parts) do
		local f
		if shape.Image then
			f = New("ImageLabel", { Image = shape.Image, BackgroundTransparency = 1, ScaleType = Enum.ScaleType.Fit, Parent = holder })
		else
			f = New("Frame", { BackgroundColor3 = WHITE, Parent = holder })
			if #shape.Parts > 1 then round = nil end
			if round or q[6] > 0 then New("UICorner", { CornerRadius = round and UDim.new(0, round) or UDim.new(q[6], 0), Parent = f }) end
		end
		f.AnchorPoint, f.Position, f.Size, f.Rotation = Vector2.new(0.5, 0.5), UDim2.fromScale(q[1], q[2]), UDim2.fromScale(q[3], q[4]), q[5]
		NonInteract(f)
		layer.Parts[i], layer.Tones[i] = f, New("UIGradient", { Parent = f })
	end
	function layer.Size(size, cut)
		cut = cut or 0
		if shape.Inset then
			holder.Size = UDim2.fromOffset(size, size)
			for i, q in ipairs(shape.Parts) do layer.Parts[i].Size = UDim2.new(q[3], -cut * 2, q[4], -cut * 2) end
		else
			local left = math.max(size - cut / shape.R, 0)
			holder.Size = UDim2.fromOffset(left, left)
		end
	end
	function layer.Fade(t)
		for _, f in ipairs(layer.Parts) do
			if shape.Image then f.ImageTransparency = t else f.BackgroundTransparency = t end
		end
	end
	function layer.Turn(angle, fresh)
		local stops = layer._stops
		if not stops or #stops < 2 or angle == layer._angle and not fresh then return end
		layer._angle = angle
		for i, q in ipairs(shape.Parts) do
			local tone = layer.Tones[i]
			local turn, own = math.rad(angle), math.rad(angle - q[5])
			local x, y = math.cos(own) * q[3], math.sin(own) * q[4]
			if fresh or #shape.Parts > 1 or q[5] ~= 0 then
				local half = math.sqrt(x * x + y * y) / 2
				local mid = 0.5 + (q[1] - 0.5) * math.cos(turn) + (q[2] - 0.5) * math.sin(turn)
				tone.Color = Extra.Blend(stops, mid - half, mid + half)
			end
			tone.Rotation = math.deg(math.atan2(y, x))
		end
	end
	function layer.Paint(stops, angle)
		local key = Extra.StopsKey(stops)
		local fresh = key ~= layer._key
		if fresh then
			layer._key, layer._stops = key, stops
			local many = #stops > 1
			for i, f in ipairs(layer.Parts) do
				layer.Tones[i].Enabled = many
				local c = many and WHITE or stops[1][2]
				if shape.Image then f.ImageColor3 = c else f.BackgroundColor3 = c end
			end
		end
		layer.Turn(angle, fresh)
	end
	return layer
end

function Extra.Halo(parent, from, to, strength, wide)
	local n = Settings.Performance == "Low" and 2 or Lite() and 6 or 11
	local holder = New("Frame", {
		BackgroundTransparency = 1, AnchorPoint = Vector2.new(0.5, 0.5), Position = UDim2.fromScale(0.5, 0.5), Size = wide and UDim2.fromScale(1, 1) or UDim2.fromOffset(to, to), Parent = parent,
	})
	NonInteract(holder)
	local halo = { Holder = holder, Rings = {}, Base = {} }
	local outside = 1
	for i = n, 1, -1 do
		local through = 1 - strength * (1 - (i - 1) / n) ^ 2
		local size, more = (from + (to - from) * i / n) / to, math.floor((to - from) * i / n / 2 + 0.5) * 2
		local f = New("Frame", {
			AnchorPoint = Vector2.new(0.5, 0.5), Position = UDim2.fromScale(0.5, 0.5), Size = wide and UDim2.new(1, more, 1, more) or UDim2.fromScale(size, size),
			BackgroundTransparency = math.min(through / outside, 1), Parent = holder,
		})
		NonInteract(f)
		New("UICorner", { CornerRadius = UDim.new(1, 0), Parent = f })
		halo.Rings[i], halo.Base[i] = f, f.BackgroundTransparency
		outside = through
	end
	function halo.Paint(c)
		for _, f in ipairs(halo.Rings) do f.BackgroundColor3 = c end
	end
	function halo.Dim(a)
		for i, f in ipairs(halo.Rings) do f.BackgroundTransparency = halo.Base[i] + (1 - halo.Base[i]) * a end
	end
	return halo
end

Extra.IconLooks = {
	"Medal", "Solid", "Sticker", "Glass", "Neon", "Gold", "Silver", "Bronze", "Ice", "Fire", "Toxic", "Galaxy", "Rainbow", "Dark", "Light", "Minimal", "Classic",
}
Library.IconLooks, Library.IconShapes = Extra.IconLooks, Extra.IconShapes
function Extra.InkOn(c)
	return c.R * 0.299 + c.G * 0.587 + c.B * 0.114 > 0.66 and c:Lerp(Extra.Ink, 0.8) or WHITE
end
function Extra.Metal(rim, back, icon, glow)
	return {
		Outline = rim, OutlineThickness = 2.5, OutlineRotation = 55, Ring = back[2], RingThickness = 1, Background = back, IconColor = icon,
		Glow = glow, GlowStrength = 0.4, Shine = 0.1,
	}
end
Extra.Looks = {
	medal = function(c)
		return {
			Outline = { c:Lerp(WHITE, 0.62), c, c:Lerp(Extra.Ink, 0.42) }, Background = { c:Lerp(Extra.Ink, 0.58), c:Lerp(Extra.Ink, 0.86) }, Ring = c:Lerp(Extra.Ink, 0.9),
			IconColor = { c:Lerp(WHITE, 0.9), c:Lerp(WHITE, 0.42) }, Glow = c, GlowStrength = 0.35, Shine = 0.1,
		}
	end,
	solid = function(c)
		return {
			Outline = { c:Lerp(WHITE, 0.75), c:Lerp(WHITE, 0.2) }, OutlineThickness = 1.5, Background = { c:Lerp(WHITE, 0.12), c:Lerp(Extra.Ink, 0.24) }, Ring = false,
			IconColor = Extra.InkOn(c), IconShadow = Extra.InkOn(c) == WHITE and 0.5 or 0, Glow = c, GlowStrength = 0.3, Shine = 0.14,
		}
	end,
	sticker = function(c)
		return {
			Outline = { WHITE, Color3.fromRGB(226, 228, 236) }, OutlineThickness = 3, Background = { c:Lerp(WHITE, 0.16), c:Lerp(Extra.Ink, 0.2) }, Ring = false,
			IconColor = WHITE, Glow = false, Shadow = 0.6, Shine = 0,
		}
	end,
	glass = function(c)
		return {
			Outline = { WHITE, c:Lerp(WHITE, 0.35) }, OutlineThickness = 1.5, OutlineTransparency = 0.15, Background = { c:Lerp(WHITE, 0.4), c:Lerp(Extra.Ink, 0.2) }, Transparency = 0.45,
			Ring = false, IconColor = WHITE, Glow = false, Shadow = 0, Shine = 0.25,
		}
	end,
	neon = function(c)
		return {
			Outline = { c:Lerp(WHITE, 0.45), c }, Background = { c:Lerp(Extra.Ink, 0.86), Extra.Ink }, Ring = c:Lerp(Extra.Ink, 0.7), IconColor = { WHITE, c:Lerp(WHITE, 0.35) },
			Glow = c, GlowStrength = 0.85, GlowSize = 1.25, Shine = 0, Animate = "Pulse",
		}
	end,
	gold = function()
		return Extra.Metal(
			{ Color3.fromRGB(255, 246, 196), Color3.fromRGB(240, 186, 58), Color3.fromRGB(142, 90, 20), Color3.fromRGB(255, 224, 122), Color3.fromRGB(176, 118, 28) },
			{ Color3.fromRGB(78, 52, 14), Color3.fromRGB(28, 18, 6) }, { Color3.fromRGB(255, 249, 214), Color3.fromRGB(244, 186, 56) }, Color3.fromRGB(255, 190, 60)
		)
	end,
	silver = function()
		return Extra.Metal(
			{ WHITE, Color3.fromRGB(184, 194, 210), Color3.fromRGB(98, 106, 124), Color3.fromRGB(236, 241, 250), Color3.fromRGB(138, 148, 168) },
			{ Color3.fromRGB(62, 68, 84), Color3.fromRGB(22, 24, 32) }, { WHITE, Color3.fromRGB(176, 188, 208) }, Color3.fromRGB(196, 210, 236)
		)
	end,
	bronze = function()
		return Extra.Metal(
			{ Color3.fromRGB(255, 222, 190), Color3.fromRGB(214, 134, 76), Color3.fromRGB(112, 58, 28), Color3.fromRGB(240, 172, 118), Color3.fromRGB(142, 78, 40) },
			{ Color3.fromRGB(74, 38, 20), Color3.fromRGB(28, 14, 8) }, { Color3.fromRGB(255, 232, 208), Color3.fromRGB(220, 142, 84) }, Color3.fromRGB(226, 140, 80)
		)
	end,
	ice = function()
		return Extra.Metal(
			{ WHITE, Color3.fromRGB(134, 220, 255), Color3.fromRGB(48, 128, 226), Color3.fromRGB(196, 242, 255) },
			{ Color3.fromRGB(24, 74, 122), Color3.fromRGB(8, 22, 48) }, { WHITE, Color3.fromRGB(150, 224, 255) }, Color3.fromRGB(96, 196, 255)
		)
	end,
	fire = function()
		return Extra.Metal(
			{ Color3.fromRGB(255, 236, 140), Color3.fromRGB(255, 138, 46), Color3.fromRGB(222, 34, 56) },
			{ Color3.fromRGB(104, 28, 18), Color3.fromRGB(30, 8, 12) }, { Color3.fromRGB(255, 244, 176), Color3.fromRGB(255, 142, 58) }, Color3.fromRGB(255, 92, 40)
		)
	end,
	toxic = function()
		return Extra.Metal(
			{ Color3.fromRGB(240, 255, 158), Color3.fromRGB(116, 232, 66), Color3.fromRGB(20, 126, 72) },
			{ Color3.fromRGB(26, 84, 38), Color3.fromRGB(6, 26, 18) }, { Color3.fromRGB(244, 255, 196), Color3.fromRGB(126, 236, 78) }, Color3.fromRGB(110, 236, 80)
		)
	end,
	galaxy = function()
		return Extra.Metal(
			{ Color3.fromRGB(255, 190, 244), Color3.fromRGB(166, 96, 255), Color3.fromRGB(62, 100, 255), Color3.fromRGB(126, 226, 255) },
			{ Color3.fromRGB(66, 32, 128), Color3.fromRGB(14, 10, 42) }, { WHITE, Color3.fromRGB(196, 164, 255) }, Color3.fromRGB(150, 92, 255)
		)
	end,
	rainbow = function()
		return {
			Outline = {
				Color3.fromRGB(255, 82, 96), Color3.fromRGB(255, 178, 62), Color3.fromRGB(132, 232, 92), Color3.fromRGB(72, 206, 246), Color3.fromRGB(140, 112, 255),
				Color3.fromRGB(255, 104, 206),
			},
			OutlineThickness = 2.5, Background = { Color3.fromRGB(42, 40, 58), Color3.fromRGB(14, 13, 22) }, Ring = Color3.fromRGB(12, 11, 18), IconColor = WHITE,
			Glow = Color3.fromRGB(150, 130, 255), GlowStrength = 0.35, Shine = 0.1, Animate = "Spin",
		}
	end,
	dark = function()
		return {
			Outline = { Color3.fromRGB(112, 114, 130), Color3.fromRGB(38, 39, 48) }, OutlineThickness = 1.5, Background = { Color3.fromRGB(38, 38, 48), Color3.fromRGB(13, 13, 18) },
			Ring = false, IconColor = { WHITE, Color3.fromRGB(196, 198, 214) }, Glow = false, Shine = 0.06,
		}
	end,
	light = function(c)
		return {
			Outline = { WHITE, Color3.fromRGB(204, 208, 222) }, OutlineThickness = 1.5, Background = { WHITE, Color3.fromRGB(228, 231, 241) }, Ring = false,
			IconColor = { c, c:Lerp(Extra.Ink, 0.28) }, Glow = false, Shine = 0, IconShadow = 0,
		}
	end,
	minimal = function(c)
		return { Outline = false, Background = Extra.Ink, Transparency = 0.4, Ring = false, IconColor = c:Lerp(WHITE, 0.2), Glow = false, Shadow = 0, Shine = 0 }
	end,
	classic = function(c)
		return {
			Outline = "Accent", OutlineThickness = 1, OutlineTransparency = 0.35, Background = { "Background", "Background" }, Ring = false, IconColor = c, Glow = false, Shadow = 0,
			Shine = 0, Padding = 5, IconShadow = 0,
		}
	end,
}
Extra.LookKeys = {
	"Shape", "Padding", "Corner", "Background", "Background2", "Transparency", "GradientRotation", "Outline", "Outline2", "OutlineThickness", "OutlineTransparency",
	"OutlineRotation", "Ring", "RingThickness", "IconColor", "Glow", "GlowStrength", "GlowSize", "Shadow", "Shine", "Animate", "Speed", "Fill", "IconShadow", "Size",
}

function Extra.LookOf(name, base, more)
	local key = tostring(name):lower()
	local make = more and more.Looks[key] or Extra.Looks[key]
	if not make then
		local list = table.concat(more and more.Names or Extra.IconLooks, ", ")
		Report(more and more.Where or "UserIcons Look", "Look \"" .. tostring(name) .. "\" isn't one of " .. list .. ". Using " .. (more and more.Names[1] or "Medal"))
		make = more and more.Looks[more.Names[1]:lower()] or Extra.Looks.medal
	end
	return make(base)
end

function Extra.Style(layers, base, first, more)
	local start = {
		Shape = nil, Padding = 8, Corner = nil, Background = nil, Transparency = 0, GradientRotation = 90, Outline = nil, OutlineThickness = 2, OutlineTransparency = 0,
		OutlineRotation = 60, Ring = false, RingThickness = 1, IconColor = nil, Glow = false, GlowStrength = 0.35, GlowSize = 1, Shadow = 0.45, Shine = 0, Animate = false,
		Speed = 1, Fill = true, IconShadow = 0.5, Size = 24, Background2 = nil, Outline2 = nil,
	}
	local out, given = { Lined = false }, {}
	for key, v in pairs(start) do out[key] = v end
	local function look(name)
		for _, key in ipairs(more and more.Keys or Extra.LookKeys) do
			if not given[key] then out[key] = start[key] end
		end
		for key, v in pairs(Extra.LookOf(name, base, more)) do out[key], given[key] = v, nil end
	end
	look(first)
	for _, t in ipairs(layers) do
		if t.Look ~= nil then look(t.Look) end
		if t.Background ~= nil then out.Background2 = nil end
		if t.Outline ~= nil then out.Outline2, out.Lined = nil, t.Outline ~= false end
		for _, key in ipairs(more and more.Keys or Extra.LookKeys) do
			if t[key] ~= nil then out[key], given[key] = t[key], true end
		end
	end
	if out.Background == false and not out.Lined then out.Outline = false end
	return out
end

function Extra.Lit(stops, shine)
	shine = math.clamp(tonumber(shine) or 0, 0, 1)
	if shine == 0 then return stops end
	local out = {}
	local function add(t, c) out[#out + 1] = { t, c:Lerp(WHITE, shine * math.max(1 - t * 1.7, 0)) } end
	for i = 0, 4 do add(i / 4, Extra.StopAt(stops, i / 4)) end
	for _, q in ipairs(stops) do
		if #stops > 2 and q[1] % 0.25 > 0.01 then add(q[1], q[2]) end
	end
	table.sort(out, function(x, y) return x[1] < y[1] end)
	return out
end

function Extra.Loop(stops)
	if #stops < 2 or Extra.StopsKey({ { 0, stops[1][2] } }) == Extra.StopsKey({ { 0, stops[#stops][2] } }) then return stops end
	local out = {}
	for _, q in ipairs(stops) do out[#out + 1] = { q[1] / 2, q[2] } end
	for i = #stops - 1, 1, -1 do out[#out + 1] = { 1 - stops[i][1] / 2, stops[i][2] } end
	return out
end

function Extra.Moves(v, where)
	local out = { spin = false, pulse = false, float = false, shimmer = false }
	for _, name in ipairs(type(v) == "table" and v or { v or nil }) do
		local kind = tostring(name):lower()
		if out[kind] ~= nil then
			out[kind] = not Settings.ReduceMotion
		elseif kind ~= "none" then
			Report(where, "\"" .. tostring(name) .. "\" isn't Spin, Pulse, Float, Shimmer or None")
		end
	end
	return out
end

Extra.Emojis = {}

function Extra.EmojiOf(v)
	if type(v) ~= "string" then return nil end
	local name, id = v:match("^%s*<a?:([%w_]+):(%d+)>%s*$")
	if not id then id = v:match("^%s*https?://%w+%.discordapp%.%a+/emojis/(%d+)") end
	if not id or #id < 15 or #id > 22 then return nil end
	return id, name or id
end

function Extra.EmojiFile(id)
	local load = getcustomasset or getsynasset
	if type(load) ~= "function" or type(writefile) ~= "function" then error("this executor can't show pictures from files", 0) end
	local folder = Library.ConfigFolder .. "/emojis"
	local path = folder .. "/" .. id .. ".png"
	if type(isfile) == "function" and isfile(path) then
		local ok, image = pcall(load, path)
		if ok and type(image) == "string" and image ~= "" then return image end
	end
	local url = "https://cdn.discordapp.com/emojis/" .. id .. ".png?size=128"
	local web, body = Extra.Web(), nil
	if web then
		local res = Extra.Within(20, web, { Url = url, Method = "GET" })
		body = type(res) == "table" and res.Body
	else
		body = Extra.Within(20, function() return game:HttpGet(url) end)
	end
	if type(body) ~= "string" or body:sub(2, 4) ~= "PNG" or #body > 1000000 then error("Discord didn't send this emoji. Was it deleted?", 0) end
	Extra.MakeFolder(folder)
	writefile(path, body)
	return load(path)
end

function Extra.EmojiImage(id, ready)
	local e = Extra.Emojis[id]
	if not e then
		e = { Image = "", Done = false, Good = false, Wait = {} }
		Extra.Emojis[id] = e
		task.spawn(function()
			local ok, image = pcall(Extra.EmojiFile, id)
			e.Good = ok and type(image) == "string" and image ~= ""
			if not e.Good then Report("Emoji " .. id, ok and "this executor gave no picture" or image, true) end
			e.Image, e.Done = e.Good and image or "rbxassetid://" .. IconData["smile"], true
			for _, f in ipairs(e.Wait) do
				local fine, err = pcall(f, e.Image, e.Good)
				if not fine then Report("Emoji", err) end
			end
			e.Wait = {}
		end)
	end
	if ready then
		if e.Done then ready(e.Image, e.Good) else e.Wait[#e.Wait + 1] = ready end
	end
	return e.Image
end

function Extra.IconEntry(key, spec)
	local e = { Key = "", Name = nil, Image = nil, Color = nil, Glyph = false, Style = nil, Emoji = nil }
	local src = spec
	if type(spec) == "table" then
		src = spec.Image or spec.Icon or spec[1]
		e.Name, e.Color, e.Style = spec.Name, spec.Color, spec
	end
	if type(src) == "number" then src = string.format("%.0f", src) end
	if type(src) == "string" then
		local id, name = Extra.EmojiOf(src)
		if id then
			e.Emoji, e.Image, src = id, "", ":" .. name .. ":"
			Extra.EmojiImage(id, function(image, good) e.Image, e.Glyph = image, not good end)
		elseif IconData[src] then
			e.Image, e.Glyph = "rbxassetid://" .. IconData[src], true
		elseif src:match("^%d+$") then
			e.Image = "rbxassetid://" .. src
		elseif src:find("^rbx%a+://") then
			e.Image = src
		end
	end
	e.Key = tostring(key or e.Name or src)
	return e
end

function Extra.IconList(raw)
	local list, seen, named = {}, {}, {}
	local function add(key, spec)
		local e = Extra.IconEntry(key, spec)
		if not e.Image then
			Report("Icons", "'" .. e.Key .. "' isn't an icon name, an image id or a Discord emoji, so it's left out")
		elseif #e.Key > 60 or e.Key:find("^#") then
			Report("Icons", "'" .. e.Key:sub(1, 20) .. "...' needs a name of up to 60 letters that doesn't start with #")
		elseif not seen[e.Key] then
			seen[e.Key] = true
			list[#list + 1] = e
		end
	end
	raw = type(raw) == "table" and raw or Extra.StarterIcons
	for _, spec in ipairs(raw) do add(nil, spec) end
	for key in pairs(raw) do
		if type(key) == "string" then named[#named + 1] = key end
	end
	table.sort(named)
	for _, key in ipairs(named) do add(key, raw[key]) end
	return list
end

function Extra.IconLook(v, list, custom)
	if type(v) == "string" then
		local id = Extra.EmojiOf(v)
		for _, e in ipairs(list) do
			if e.Key == v or id and e.Emoji == id then return e end
		end
		if IconData[v] then return Extra.IconEntry(nil, v) end
		if v:match("^%d+$") then v = tonumber(v) end
	end
	if type(v) ~= "number" or not custom or v < 1 or v > 2 ^ 53 then return nil end
	local id = string.format("%.0f", v)
	return { Key = id, Name = "Custom", Image = "rbxthumb://type=Asset&id=" .. id .. "&w=150&h=150", Color = nil, Glyph = false, Style = nil, Emoji = nil }
end

function SectionAPI:AddIconPicker(o)
	local HEAD, TILE, GAP, MAXR = 38, 36, 6, 4
	local hub = type(o.For) == "table" and type(o.For.Icons) == "table" and o.For or nil
	local list = hub and not o.Icons and hub.Icons or Extra.IconList(o.Icons)
	local custom = o.Custom
	if custom == nil then custom = hub ~= nil and hub.Custom end
	local cols = math.clamp(math.floor(tonumber(o.Columns) or 6), 2, 12)
	local value, open, tiles, built = false, false, {}, false

	local holder = New("Frame", {
		Size = UDim2.new(1, 0, 0, HEAD), BackgroundTransparency = 1, ClipsDescendants = true,
		LayoutOrder = nextOrder(self), Parent = self.Card,
	})
	local head = New("TextButton", { Text = "", Position = UDim2.fromOffset(1, 1), Size = UDim2.new(1, -2, 0, HEAD - 2), Bind = { BackgroundColor3 = "Element" }, Parent = holder })
	Corner(head, 9)
	Shade(head, 0.16)
	local rim = Rim(head, 0.78, 0.94, RIM_IDLE)
	Extra.Words(Title(head, o.Name or "Icon", 14, 0.5), "Names", "Text", o.TextColor)
	local nameLbl = New("TextLabel", {
		Text = "", Size = UDim2.new(0.5, -66, 1, 0), Position = UDim2.new(0.5, 0, 0, 0),
		TextXAlignment = Enum.TextXAlignment.Right, TextTruncate = Enum.TextTruncate.AtEnd, TextSize = 13,
		Bind = { TextColor3 = "SubText" }, Parent = head,
	})
	Extra.Words(nameLbl, "Values", "Value", o.ValueColor)
	local shown = New("ImageLabel", {
		BackgroundTransparency = 1, Size = UDim2.fromOffset(20, 20), AnchorPoint = Vector2.new(1, 0.5), Position = UDim2.new(1, -36, 0.5, 0),
		ScaleType = Enum.ScaleType.Fit, Visible = false, Parent = head,
	})
	NonInteract(shown)
	local chevIc = DrawIcon(head, "chevron-right", 16, Theme.Accent)
	local chevron = chevIc.Holder
	chevron.AnchorPoint = Vector2.new(1, 0.5)
	chevron.Position = UDim2.new(1, -11, 0.5, 0)
	react(chevron, function() chevIc:Paint(Theme.Accent:Lerp(WHITE, 0.2)) end)

	local grid = New("ScrollingFrame", {
		Position = UDim2.fromOffset(0, HEAD + 6), Size = UDim2.new(1, 0, 0, 0), CanvasSize = UDim2.new(),
		ScrollBarThickness = 2, ScrollBarImageTransparency = 0.3, BorderSizePixel = 0,
		Bind = { BackgroundColor3 = "Surface", ScrollBarImageColor3 = "Accent" }, Parent = holder,
	})
	Corner(grid, 9)
	Rim(grid, 0.84, 0.95, 0)

	local obj = { Type = "IconPicker", Value = value }

	local function paint(instant)
		local look = Extra.IconLook(value, list, custom)
		local text = look and tostring(look.Name or look.Key) or "None"
		if look and not look.Name then
			if look.Emoji then text = text:gsub(":", ""):gsub("_", " ") end
			text = text:match("^%d+$") and "Image" or (text:gsub("%-", " "):gsub("^%l", string.upper))
		end
		nameLbl.Text = text
		nameLbl.Position = UDim2.new(0.5, look and 0 or 26, 0, 0)
		if look then
			shown.Image = look.Image
			shown.ImageColor3 = look.Glyph and (Extra.Tint(look.Color) or Theme.Accent) or WHITE
		end
		shown.Visible = look ~= nil
		for _, t in ipairs(tiles) do
			local on = t.value == value
			local line = { Color = on and Theme.Accent or Theme.Stroke, Transparency = on and 0 or 0.6 }
			if t.glyph then t.pic.ImageColor3 = Extra.Tint(t.color) or (on and Theme.Accent or Theme.Text) end
			if instant then Snap(t.line, line) else Spring(t.line, line, Presets.Smooth) end
		end
	end

	local function choose(v)
		obj:Set(v)
	end

	local function gridHeight()
		local n = #list + (o.None ~= false and 1 or 0)
		return math.min(math.max(math.ceil(n / cols), 1), MAXR) * (TILE + GAP) + GAP
	end
	local function openHeight()
		return HEAD + 6 + gridHeight() + (custom and 36 or 0)
	end

	local function build()
		for _, t in ipairs(tiles) do t.btn:Destroy() end
		tiles = {}
		built = true
		local at = 0
		local function tile(v, image, glyph, color, emoji)
			local col, row = at % cols, math.floor(at / cols)
			at = at + 1
			local btn = New("TextButton", {
				Text = "", Size = UDim2.new(1 / cols, -GAP, 0, TILE), Position = UDim2.new(col / cols, GAP / 2, 0, row * (TILE + GAP) + GAP),
				Bind = { BackgroundColor3 = "Element" }, Parent = grid,
			})
			Corner(btn, 8)
			local line = New("UIStroke", { Thickness = 1, Transparency = 0.6, Color = Theme.Stroke, ApplyStrokeMode = Enum.ApplyStrokeMode.Border, Parent = btn })
			local size = glyph and 20 or 26
			local pic = New("ImageLabel", {
				Image = image, BackgroundTransparency = 1, Size = UDim2.fromOffset(size, size), AnchorPoint = Vector2.new(0.5, 0.5),
				Position = UDim2.fromScale(0.5, 0.5), ScaleType = Enum.ScaleType.Fit, Parent = btn,
			})
			NonInteract(pic)
			OnHover(btn, function() Spring(btn, { BackgroundColor3 = Theme.Hover }, Presets.Smooth) end,
				function() Spring(btn, { BackgroundColor3 = Theme.Element }, Presets.Gentle) end)
			btn.MouseButton1Click:Connect(Tap(Guard(function() choose(v) end)))
			local t = { btn = btn, line = line, pic = pic, value = v, glyph = glyph, color = color }
			tiles[#tiles + 1] = t
			if emoji and image == "" then
				Extra.EmojiImage(emoji, function(now, good)
					if not btn.Parent then return end
					pic.Image, pic.ImageTransparency, t.glyph = now, 1, not good
					Spring(pic, { ImageTransparency = 0 }, Presets.Smooth)
					paint(true)
				end)
			end
		end
		if o.None ~= false then tile(false, "rbxassetid://" .. IconData["x"], true, "Muted") end
		for _, e in ipairs(list) do tile(e.Key, e.Image, e.Glyph, e.Color, e.Emoji) end
		grid.Size = UDim2.new(1, 0, 0, gridHeight())
		grid.CanvasSize = UDim2.fromOffset(0, math.ceil(at / cols) * (TILE + GAP) + GAP)
		paint(true)
	end

	if custom then
		local box = New("Frame", {
			Size = UDim2.new(1, 0, 0, 30), Position = UDim2.fromOffset(0, HEAD + 12 + gridHeight()),
			Bind = { BackgroundColor3 = "Background" }, Parent = holder,
		})
		Corner(box, 8)
		local stroke = New("UIStroke", { Thickness = 1, Transparency = 0.3, Bind = { Color = "Stroke" }, ApplyStrokeMode = Enum.ApplyStrokeMode.Border, Parent = box })
		local tb = New("TextBox", {
			Text = "", PlaceholderText = o.Placeholder or "Or paste an image ID", ClearTextOnFocus = false, TextSize = 13,
			Size = UDim2.new(1, -20, 1, 0), Position = UDim2.fromOffset(10, 0), TextXAlignment = Enum.TextXAlignment.Left,
			TextTruncate = Enum.TextTruncate.AtEnd, Bind = { PlaceholderColor3 = "Muted" }, Parent = box,
		})
		tb.Focused:Connect(Guard(function() Spring(stroke, { Color = Theme.Accent, Transparency = 0.25 }, Presets.Smooth) end))
		tb.FocusLost:Connect(Guard(function()
			local text = tb.Text
			local id = tonumber(text:match("%d%d%d%d+"))
			tb.Text = ""
			if id and Extra.IconLook(id, list, true) then
				choose(id)
			elseif text:find("%S") then
				Snap(stroke, { Color = Theme.Danger, Transparency = 0 })
			end
			Spring(stroke, { Color = Theme.Stroke, Transparency = 0.3 }, Presets.Gentle)
		end))
		obj._box = box
	end

	function obj:Toggle(state)
		if state == nil then state = not open end
		if state == open then return end
		open = state
		if open and not built then build() end
		Spring(holder, { Size = UDim2.new(1, 0, 0, open and openHeight() or HEAD) }, open and Presets.Glide or Presets.Smooth)
		Spring(chevron, { Rotation = open and 90 or 0 }, Presets.Bouncy)
		Spring(rim, { Color = open and Theme.Accent or WHITE }, Presets.Smooth)
	end
	function obj:Set(v, silent)
		local look = Extra.IconLook(v, list, custom)
		if look and look.Emoji then v = look.Key end
		if look then value = type(v) == "string" and v:match("^%d+$") and look.Name == "Custom" and tonumber(v) or v else value = false end
		self.Value = value
		setFlag(o, value)
		paint()
		if silent then return end
		local blocked = rawget(o, "_nyxBlocked")
		if hub and not (blocked and blocked()) then hub:SetIcon(value) end
		fire(o, value)
	end
	function obj:Get() return value end
	function obj:Refresh(icons)
		list = icons == nil and hub and hub.Icons or Extra.IconList(icons)
		if built then build() end
		if self._box then self._box.Position = UDim2.fromOffset(0, HEAD + 12 + gridHeight()) end
		if open then Spring(holder, { Size = UDim2.new(1, 0, 0, openHeight()) }, Presets.Smooth) end
		if value and not Extra.IconLook(value, list, custom) then self:Set(false) else paint(true) end
	end
	function obj:Destroy()
		if hub then hub._pickers[obj] = nil end
		holder:Destroy()
	end

	HoverRow(head, rim)
	head.MouseButton1Click:Connect(Tap(Guard(function() obj:Toggle() end)))
	if hub then
		value = hub:GetIcon() or false
		hub._pickers[obj] = true
	end
	if o.Default ~= nil and Extra.IconLook(o.Default, list, custom) then
		value = o.Default
		if Extra.EmojiOf(value) then value = Extra.IconLook(value, list, custom).Key end
		if hub then hub:SetIcon(value) end
	end
	obj.Value = value
	paint(true)
	for _, e in ipairs(list) do
		if e.Emoji and e.Image == "" then
			Extra.EmojiImage(e.Emoji, function()
				if holder.Parent then paint(true) end
			end)
		end
	end
	react(holder, function() paint(true) end)
	register(o, obj, value)
	return obj
end

Extra.Watch = {}
Extra.Folds = setmetatable({}, { __mode = "k" })

function Extra.Truthy(v)
	if v == nil or v == false or v == "" or v == 0 then return false end
	if type(v) == "table" and #v == 0 and next(v) == nil then return false end
	return true
end

function Extra.Test(rule)
	local F = Library.Flags
	if type(rule) == "function" then
		local ok, res = pcall(rule, F)
		if not ok then
			Report("ShowIf", res)
			return true
		end
		return res and true or false
	end
	if type(rule) == "string" then
		local flip = rule:sub(1, 1) == "!"
		local on = Extra.Truthy(F[flip and rule:sub(2) or rule])
		if flip then return not on end
		return on
	end
	if type(rule) == "table" then
		if type(rule.Get) == "function" then return Extra.Truthy(rule.Value) end
		local src = rule[1]
		local v
		if type(src) == "table" and type(src.Get) == "function" then v = src.Value else v = F[src] end
		if #rule < 2 then return Extra.Truthy(v) end
		for i = 2, #rule do
			local want = rule[i]
			if type(v) == "table" then
				for _, x in ipairs(v) do
					if x == want then return true end
				end
			elseif v == want then
				return true
			end
		end
		return false
	end
	return true
end

function Extra.ScaleOf(gui)
	local k = 1
	while gui and not gui:IsA("ScreenGui") do
		local s = gui:FindFirstChildOfClass("UIScale")
		if s then k = k * s.Scale end
		gui = gui.Parent
	end
	return math.max(k, 0.05)
end

function Extra.Fold(root, show, instant)
	local st = Extra.Folds[root]
	if not st then
		local auto = root.AutomaticSize
		st = {
			shown = true, rest = true, auto = auto, clip = root.ClipsDescendants, fade = GroupFade({ root }),
			grows = auto == Enum.AutomaticSize.Y or auto == Enum.AutomaticSize.XY,
		}
		Extra.Folds[root] = st
	end
	if st.shown == show then return end
	st.shown = show
	if not show then
		local h = root.AbsoluteSize.Y / Extra.ScaleOf(root)
		if st.rest then
			st.size = root.Size
			st.h = st.grows and h or root.Size.Y.Offset
		end
		st.rest = false
		local s = st.size
		root.AutomaticSize = Enum.AutomaticSize.None
		root.ClipsDescendants = true
		if instant or not root.Visible then
			Snap(root, { Size = UDim2.new(s.X.Scale, s.X.Offset, 0, 0) })
			Snap(st.fade, { A = 1 })
			root.Visible = false
			return
		end
		Snap(root, { Size = UDim2.new(s.X.Scale, s.X.Offset, 0, h) })
		Spring(st.fade, { A = 1 }, Presets.Smooth)
		Spring(root, { Size = UDim2.new(s.X.Scale, s.X.Offset, 0, 0) }, Presets.Fast, function()
			if not st.shown then root.Visible = false end
		end)
		return
	end
	local function settle()
		if not st.shown then return end
		Snap(root, { Size = st.size })
		root.AutomaticSize = st.auto
		root.ClipsDescendants = st.clip
		st.rest = true
	end
	root.Visible = true
	local s = st.size
	if instant or not s or (st.h or 0) <= 0 then
		Snap(st.fade, { A = 0 })
		if s then settle() else st.rest = true end
		return
	end
	Spring(st.fade, { A = 0 }, Presets.Smooth)
	Spring(root, { Size = UDim2.new(s.X.Scale, s.X.Offset, 0, st.h) }, Presets.Glide, settle)
end

function Extra.Apply(w, instant)
	if not w.root.Parent then return end
	local on = w.want and (w.rule == nil or Extra.Test(w.rule))
	if w.obj.Visible == on then return end
	w.obj.Visible = on
	Extra.Fold(w.root, on, instant)
end

function Extra.Bind(obj, root, rule)
	local w = { obj = obj, root = root, rule = rule, want = true }
	obj.Visible = true
	function obj:SetVisible(on)
		w.want = on ~= false
		Extra.Apply(w)
		return self
	end
	function obj:SetShowIf(r)
		w.rule = r
		Extra.Apply(w)
		return self
	end
	Extra.Watch[#Extra.Watch + 1] = w
	if rule ~= nil then Extra.Apply(w, true) end
end

function Extra.Recheck()
	local list, n = Extra.Watch, 0
	for i = 1, #list do
		local w = list[i]
		list[i] = nil
		if w.root.Parent then
			n = n + 1
			list[n] = w
			if w.rule ~= nil then Extra.Apply(w) end
		end
	end
end
Library._flagged = Extra.Recheck

Extra.Starts = { Toggle = true, Slider = true, RangeSlider = true, Dropdown = true, ColorPicker = true, Textbox = true }

function Extra.Start(win, o, obj)
	if o._nyxOwn or not Extra.Starts[obj.Type] then return end
	local set = obj.Set
	obj._ran = false
	function obj:Set(...)
		local n = select("#", ...)
		if n < 2 or select(n, ...) ~= true then obj._ran = true end
		return set(self, ...)
	end
	local function run()
		Extra.Fill(obj.Type == "Toggle" and "On" or "Skip", function()
			if obj.Type == "Toggle" then obj:Set(obj:Get()) elseif obj._again then obj._again() else fire(o, obj:Get()) end
		end)
	end
	local list = win._starts
	list[#list + 1] = { obj = obj, run = run }
	if #list > 1 then return end
	Delay(0.2, function()
		while (win._gated or win._blocked or win._barred or win._choosing or win._loading) and not win.Destroyed do task.wait(0.1) end
		if win.Destroyed then return end
		win._starts = {}
		for _, item in ipairs(list) do
			local e = item.obj
			local v = e.Value
			local empty = v == nil or v == false or v == "" or type(v) == "table" and next(v) == nil
			if not e._ran and not e._gone and not empty then
				if e:IsLocked() then
					e._held = e._held or { Raw = Library:_raw(v), Value = v, Run = item.run }
				else
					item.run()
				end
			end
		end
	end)
end

function Extra.Plain(list)
	for _, method in ipairs(list) do
		local build = SectionAPI[method]
		SectionAPI[method] = function(self, o, ...)
			local obj = build(self, o, ...)
			if type(obj) ~= "table" then return obj end
			local root
			for _, c in ipairs(self.Card:GetChildren()) do
				if c:IsA("GuiObject") and c.LayoutOrder == self._order then root = c end
			end
			if not root then return obj end
			local spec = type(o) == "table" and o or {}
			local win = self.Window
			if spec.Tooltip ~= nil then Extra.Tip(win, root, spec.Tooltip) end
			function obj:SetTooltip(text) Extra.Tip(win, root, text) end
			Extra.TextParts(obj, root, spec)
			Extra.Bind(obj, root, spec.ShowIf)
			return obj
		end
	end
end

function SectionAPI:AddFold(o)
	if type(o) ~= "table" then o = { Name = o } end
	local HEAD = 38
	local parent, open = self, o.Open == true
	local root = New("Frame", {
		Name = "Fold", Size = UDim2.new(1, 0, 0, 0), AutomaticSize = Enum.AutomaticSize.Y, BackgroundTransparency = 1, LayoutOrder = nextOrder(self), Parent = self.Card,
	})
	List(root, 0)
	local head = New("TextButton", { Text = "", Size = UDim2.new(1, 0, 0, HEAD), LayoutOrder = 1, Bind = { BackgroundColor3 = "Element" }, Parent = root })
	Corner(head, 9)
	Shade(head, 0.16)
	local rim = Rim(head, 0.78, 0.94, RIM_IDLE)
	local left = 14
	if o.Icon ~= nil and o.Icon ~= false then
		local tile = New("Frame", { Size = UDim2.fromOffset(16, 16), AnchorPoint = Vector2.new(0, 0.5), Position = UDim2.new(0, 13, 0.5, 0), BackgroundTransparency = 1, Parent = head })
		NonInteract(tile)
		local paint = Extra.TabIcon(tile, { _icon = o.Icon }, 15, Theme.SubText)
		react(tile, function() paint(Theme.SubText) end)
		left = 38
	end
	local name = New("TextLabel", {
		Text = o.Name or "More", TextXAlignment = Enum.TextXAlignment.Left, TextTruncate = Enum.TextTruncate.AtEnd, Position = UDim2.fromOffset(left, 0), Size = UDim2.new(0.6, -left, 1, 0), Parent = head,
	})
	Extra.Words(name, "Names", "Text", o.TextColor)
	local hint = New("TextLabel", {
		Text = "", Size = UDim2.new(0.4, -40, 1, 0), Position = UDim2.fromScale(0.6, 0), TextXAlignment = Enum.TextXAlignment.Right, TextTruncate = Enum.TextTruncate.AtEnd, TextSize = 13,
		Bind = { TextColor3 = "SubText" }, Parent = head,
	})
	Extra.Words(hint, "Values", "Value", o.ValueColor)
	local chev = DrawIcon(head, "chevron-right", 16, Theme.Accent)
	chev.Holder.AnchorPoint, chev.Holder.Position = Vector2.new(1, 0.5), UDim2.new(1, -11, 0.5, 0)
	react(chev.Holder, function() chev:Paint(Theme.Accent:Lerp(WHITE, 0.2)) end)

	local box = New("Frame", { Name = "Inside", Size = UDim2.new(1, 0, 0, 0), BackgroundTransparency = 1, ClipsDescendants = true, Visible = false, LayoutOrder = 2, Parent = root })
	local card = New("Frame", { Size = UDim2.new(1, 0, 0, 0), AutomaticSize = Enum.AutomaticSize.Y, BackgroundTransparency = 1, Parent = box })
	Pad(card, 10, 7, 1, 1)
	List(card, 7)
	local thread = New("Frame", { Size = UDim2.new(0, 2, 1, -9), Position = UDim2.fromOffset(2, 8), BackgroundTransparency = 0.5, Bind = { BackgroundColor3 = "Accent" }, Parent = box })
	Corner(thread, "full")
	local fade = GroupFade({ card, thread }, { Visible = true })

	local fold = setmetatable({ Type = "Fold", Name = o.Name or "More", Card = card, Open = false, _order = 0, _lock = nil }, {
		__index = function(_, k)
			if k == "Section" then return parent end
			return parent[k]
		end,
	})
	function fold:_applyLock(instant)
		for _, item in ipairs(parent._items) do item:_applyLock(instant) end
	end
	function fold:SetText(text)
		text = text == nil and "" or tostring(text)
		if hint.Text ~= text then hint.Text = text end
		return self
	end
	function fold:Toggle(on, instant)
		if on == nil then on = not self.Open end
		on = on == true
		if on == self.Open then return self end
		self.Open = on
		instant = instant == true or not box:IsDescendantOf(game)
		local turn, edge = { Rotation = on and 90 or 0 }, { Color = on and Theme.Accent or WHITE }
		if instant then
			Snap(chev.Holder, turn)
			Snap(rim, edge)
		else
			Spring(chev.Holder, turn, Presets.Bouncy)
			Spring(rim, edge, Presets.Smooth)
		end
		local function settle()
			if not self.Open then return end
			box.AutomaticSize, box.ClipsDescendants = Enum.AutomaticSize.Y, false
			Snap(box, { Size = UDim2.new(1, 0, 0, 0) })
		end
		local tall = card.AbsoluteSize.Y / Extra.ScaleOf(card)
		if on then
			box.Visible = true
			if instant then
				Snap(fade, { A = 0 })
				settle()
			else
				if box.Size.Y.Offset < 1 then Snap(fade, { A = 1 }) end
				Spring(fade, { A = 0 }, Presets.Smooth)
				Spring(box, { Size = UDim2.new(1, 0, 0, tall) }, Presets.Glide, settle)
			end
		else
			if box.AutomaticSize == Enum.AutomaticSize.Y then Snap(box, { Size = UDim2.new(1, 0, 0, tall) }) end
			box.AutomaticSize, box.ClipsDescendants = Enum.AutomaticSize.None, true
			local function gone()
				if not self.Open then box.Visible = false end
			end
			if instant then
				Snap(box, { Size = UDim2.new(1, 0, 0, 0) })
				gone()
			else
				Spring(fade, { A = 1 }, Presets.Fast)
				Spring(box, { Size = UDim2.new(1, 0, 0, 0) }, Presets.Fast, gone)
			end
		end
		if type(o.OnToggle) == "function" then Spawn(o.OnToggle, on) end
		return self
	end
	HoverRow(head, rim)
	head.MouseButton1Click:Connect(Tap(Guard(function() fold:Toggle() end)))
	fold:SetText(o.Text)
	if open then fold:Toggle(true, true) end
	return fold
end

Extra.Plain({ "AddFold", "AddLabel", "AddParagraph", "AddDivider", "AddProgress", "AddKeyTime", "AddGraph", "AddRing", "AddStats", "AddChart", "AddImage" })

for _, method in ipairs({ "AddButton", "AddToggle", "AddSlider", "AddRangeSlider", "AddDropdown", "AddTextbox", "AddKeybind", "AddColorPicker", "AddIconPicker" }) do
	local build = SectionAPI[method]
	SectionAPI[method] = function(self, o, ...)
		if type(o) == "string" then o = { Name = o } end
		o = o or {}
		o._nyxFrom = self
		local obj = build(self, o, ...)
		if type(obj) ~= "table" then return obj end
		local root
		for _, c in ipairs(self.Card:GetChildren()) do
			if c:IsA("GuiObject") and c.LayoutOrder == self._order then root = c end
		end
		if not root then return obj end
		local section, win = self, self.Window
		Extra.Removable(o.Flag, obj)

		local function current()
			if obj._lock then return obj._lock, true end
			if section._lock then return section._lock, false end
			local tab = section.Tab
			if tab and tab._lock then return tab._lock, false end
			return nil, false
		end
		local nameLbl
		for _, d in ipairs(root:GetDescendants()) do
			if d:IsA("TextLabel") and d.Text == o.Name then
				nameLbl = d
				break
			end
		end
		local veil = Veil(root, function()
			local l = current()
			if l then LockClicked(win, l) end
		end, nameLbl)
		function obj:_applyLock(instant)
			local l, own = current()
			if l then
				veil:Show(l, own, instant)
			else
				veil:Hide(instant)
				local held = self._held
				self._held = nil
				if held ~= nil then
					Spawn(held.Run or function()
						Extra.Fill(Extra.Loaded(self, held.Raw), function() self:Set(held.Value) end)
					end)
				end
			end
		end
		function obj:Lock(reason)
			self._lock = newLock(false, reason)
			self:_applyLock()
			return self
		end
		function obj:Unlock()
			self._lock = nil
			self:_applyLock()
			return self
		end
		function obj:IsLocked() return current() ~= nil end
		o._nyxBlocked = function() return current() ~= nil end
		function obj:_lockTap()
			local l = current()
			if l then LockClicked(win, l) end
		end

		if o.RunDefault == true or o.RunDefault == nil and win._runDefaults then Extra.Start(win, o, obj) end
		obj._lock = lockFrom(o, win)
		obj._default = type(obj.Value) == "table" and { table.unpack(obj.Value) } or obj.Value
		if o.Premium then
			obj._keyReason = o.LockReason
			table.insert(win._premium, obj)
		end
		table.insert(section._items, obj)
		obj:_applyLock(true)
		if o.Tooltip ~= nil then Extra.Tip(win, root, o.Tooltip) end
		function obj:SetTooltip(text) Extra.Tip(win, root, text) end
		Extra.TextParts(obj, root, o)
		Extra.Bind(obj, root, o.ShowIf)
		if win._index and type(o.Name) == "string" and o.Name ~= "" and o.Search ~= false then
			table.insert(win._index, { Name = o.Name, Type = obj.Type, Row = root, Section = section, Tab = section.Tab, Obj = obj })
		end
		return obj
	end
end

function SectionAPI:Lock(reason)
	self._lock = newLock(false, reason)
	if self._applyLock then self:_applyLock() end
	return self
end
function SectionAPI:Unlock()
	self._lock = nil
	if self._applyLock then self:_applyLock() end
	return self
end
function SectionAPI:IsLocked()
	return self._lock ~= nil or (self.Tab ~= nil and self.Tab._lock ~= nil)
end

function SectionAPI:AddSearchToggle(o)
	if type(o) ~= "table" then o = { Name = o } end
	local win = self.Window
	local S = win._search
	local t = self:AddToggle({
		Name = o.Name or "Search bar", Default = S.enabled, Flag = o.Flag, Search = o.Search, _nyxOwn = true,
		Callback = function(on)
			win:SetSearch(on)
			if o.Callback then o.Callback(on) end
		end,
	})
	S.links[#S.links + 1] = t
	return t
end

function SectionAPI:AddWatermarkToggle(o)
	if type(o) ~= "table" then o = { Name = o } end
	local wm = self.Window:_watermark()
	local t
	t = self:AddToggle({
		Name = o.Name or "Watermark", Default = wm.Visible, Flag = o.Flag, Search = o.Search, _nyxOwn = true,
		Callback = function(on)
			if not wm:SetVisible(on) and t then t:Set(true, true) end
			if o.Callback then o.Callback(wm.Visible) end
		end,
	})
	wm._link(t)
	return t
end

function SectionAPI:AddPlayerDropdown(o, callback)
	if type(o) ~= "table" then o = { Name = o, Callback = callback } end
	local me = o.IncludeSelf == true
	local function roster()
		local out = {}
		for _, p in ipairs(Players:GetPlayers()) do
			if me or p ~= LocalPlayer then out[#out + 1] = p.Name end
		end
		table.sort(out, function(a, b) return string.lower(a) < string.lower(b) end)
		return out
	end
	local function find(name)
		local p = type(name) == "string" and Players:FindFirstChild(name) or nil
		if p and p:IsA("Player") then return p end
		return nil
	end
	local function players(v)
		if type(v) ~= "table" then return find(v) end
		local list = {}
		for _, name in ipairs(v) do
			local p = find(name)
			if p then list[#list + 1] = p end
		end
		return list
	end
	local spec = {}
	for k, v in pairs(o) do spec[k] = v end
	spec.Name = o.Name or "Player"
	spec.Options = roster()
	spec.Callback = function(v)
		if type(o.Callback) == "function" then o.Callback(players(v)) end
	end
	local dd = self:AddDropdown(spec)
	if type(dd) ~= "table" or type(dd.Refresh) ~= "function" then return dd end
	local function sync()
		if dd._gone then return end
		local list = roster()
		local had = dd:Get()
		dd:Refresh(list, true)
		local now = dd:Get()
		if type(now) == "table" then
			if #now ~= #(type(had) == "table" and had or {}) then dd:Set(now) end
		elseif had ~= nil and now == nil then
			dd:Set(nil)
		end
	end
	function dd:GetPlayer() return players(self:Get()) end
	function dd:Update() sync() end
	local win = self.Window
	win:_conn(Players.PlayerAdded:Connect(function() Delay(0.1, sync) end))
	win:_conn(Players.PlayerRemoving:Connect(function() Delay(0.1, sync) end))
	return dd
end

function SectionAPI:AddPerformance(o)
	if type(o) ~= "table" then o = { Name = o } end
	local win = self.Window
	local rows = win._perf.Rows
	local row = self:AddDropdown({
		Name = o.Name or "Performance", Options = { "High", "Low" }, Default = Settings.Performance, Search = o.Search, _nyxOwn = true,
		Callback = function(choice)
			win:SetPerformance(choice)
			if o.Callback then o.Callback(choice) end
		end,
	})
	rows[#rows + 1] = row
	if win._perf.Tell then win._perf.Tell() end
	return row
end

function SectionAPI:AddKeybindListToggle(o)
	if type(o) ~= "table" then o = { Name = o } end
	local kl = self.Window:_keybinds()
	local t = self:AddToggle({
		Name = o.Name or "Keybind list", Default = kl.Visible, Flag = o.Flag, Search = o.Search, _nyxOwn = true,
		Callback = function(on)
			kl:SetVisible(on)
			if o.Callback then o.Callback(on) end
		end,
	})
	kl._links = kl._links or {}
	table.insert(kl._links, t)
	return t
end

local function trimKey(k)
	return (tostring(k or ""):gsub("^%s+", ""):gsub("%s+$", ""))
end

function Extra.KeySay(text) error({ Say = text }, 0) end

function Extra.Away(why)
	local text = tostring(type(why) == "table" and why.Say or why)
	Library._aways[text] = true
	return text
end
function Extra.Fetch(url)
	local ok, body = pcall(Extra.Within, 20, function() return game:HttpGet(url) end)
	if ok then return tostring(body) end
	if tostring(body):find("404", 1, true) then error(body, 0) end
	error(Extra.Away(body), 0)
end
function Extra.Within(seconds, fn, ...)
	local done, ok, back = false, false, nil
	local args = table.pack(...)
	task.spawn(function()
		ok, back = pcall(function() return fn(table.unpack(args, 1, args.n)) end)
		done = true
	end)
	local from = os.clock()
	while not done and os.clock() - from < seconds do task.wait() end
	if not done then error("no answer after " .. seconds .. " seconds", 0) end
	if not ok then error(back, 0) end
	return back
end

function Extra.Escape(v)
	return (tostring(v):gsub("[^%w%-_%.~]", function(c) return string.format("%%%02X", string.byte(c)) end))
end

function Extra.FormBody(t)
	local out = {}
	for k, v in pairs(t) do out[#out + 1] = Extra.Escape(k) .. "=" .. Extra.Escape(v) end
	table.sort(out)
	return table.concat(out, "&")
end

function Extra.Seek(url, send, headers, method)
	local web = Extra.Web()
	local req = { Url = url, Method = method or (send ~= nil and "POST" or "GET"), Headers = {} }
	for k, v in pairs(headers or {}) do req.Headers[k] = v end
	if type(send) == "table" then
		req.Headers["Content-Type"] = req.Headers["Content-Type"] or "application/json"
		req.Body = HttpService:JSONEncode(send)
	elseif send ~= nil then
		req.Headers["Content-Type"] = req.Headers["Content-Type"] or "application/x-www-form-urlencoded"
		req.Body = send
	end
	local code, body
	if web then
		local sent, res = pcall(Extra.Within, 20, web, req)
		if not sent then error(Extra.Away(res), 0) end
		if type(res) ~= "table" then error(Extra.Away("the executor's request function gave no answer"), 0) end
		code, body = tonumber(res.StatusCode) or 0, tostring(res.Body or "")
	elseif req.Method == "GET" and next(req.Headers) == nil then
		code, body = 200, Extra.Fetch(url)
	else
		Extra.KeySay("Your executor can't check keys.")
	end
	if code >= 400 and body:lower():find("error[^%d]+1027") then error(Extra.Away("the server has used up its requests for today"), 0) end
	if code == 429 then Extra.KeySay("Too many tries. Wait a minute and try again.") end
	if code >= 500 or code == 0 then error(Extra.Away("the server answered " .. code), 0) end
	local ok, data = pcall(function() return HttpService:JSONDecode(body) end)
	return ok and data or nil, code, body
end

function Extra.SeekTable(...)
	local data, code = Extra.Seek(...)
	if type(data) ~= "table" then error("the answer (" .. code .. ") wasn't what this service sends", 0) end
	return data, code
end

function Extra.Remote(url)
	Extra._remote = Extra._remote or {}
	if Extra._remote[url] == nil then
		Extra._remote[url] = Extra.Within(20, function()
			local f, err = loadstring(Extra.Fetch(url))
			if not f then error(err, 0) end
			return f()
		end)
	end
	return Extra._remote[url]
end

function Extra.Device()
	local tries = {
		function() return gethwid() end,
		function() return game:GetService("RbxAnalyticsService"):GetClientId() end,
	}
	for _, f in ipairs(tries) do
		local ok, id = pcall(f)
		if ok and type(id) == "string" and id ~= "" then return id end
	end
	return "user-" .. tostring(LocalPlayer.UserId)
end

function Extra.DeviceHash()
	if Extra._device == nil then Extra._device = Extra.Hash("nyx-device|" .. Extra.Device()) end
	return Extra._device
end
function Library:GetDeviceId()
	if Extra.Log and Extra.Log.Id then return Extra.Log.Id end
	local letters, hash, out = "ABCDEFGHJKMNPQRSTVWXYZ23456789", Extra.DeviceHash(), ""
	for i = 0, 7 do
		local at = tonumber(hash:sub(i * 2 + 1, i * 2 + 2), 16) % #letters + 1
		out = out .. letters:sub(at, at) .. (i == 3 and "-" or "")
	end
	return out
end
function Extra.ServerAt(address)
	local at = tostring(address):gsub("%s", ""):gsub("/+$", "")
	return at:find("^https?://") and at or "https://" .. at
end
function Extra.LogAnswer(log, back)
	log.Heard = true
	if type(back.id) == "string" and back.id:find("^%w%w%w%w%-%w%w%w%w$") then log.Id = back.id end
	if back.blocked == true then
		local why = type(back.reason) == "string" and back.reason or back.message
		if type(why) ~= "string" or not why:find("%S") or why == "You can't use this script." then why = "No reason given." end
		log.Blocked, log.Old = why:sub(1, 200), nil
		log.Ends = Extra.EndsAt(back.left)
		if back.old == true then
			log.Old = Extra.GateOld(back.oldest, back.plain ~= true and back.reason, back.link, true)
			log.Blocked = log.Old and log.Old.Say or nil
		end
	else
		if type(back.outdated) == "table" then Extra.GateOld(back.outdated.oldest, back.outdated.plain ~= true and back.outdated.message, back.outdated.link, false) end
		log.Blocked = nil
		if back.ok == true and back.look ~= true then log.Done = true end
	end
end
function Extra.EndsAt(left)
	if type(left) ~= "number" then return nil end
	return left > 0 and os.clock() + left or 0
end
function Extra.TimeText(seconds)
	if seconds < 60 then return "Less than a minute" end
	local parts = {}
	local function add(n, name)
		if n > 0 then parts[#parts + 1] = string.format("%.0f", n) .. " " .. name .. (n == 1 and "" or "s") end
	end
	if seconds >= 5184000 then
		local days, years = math.ceil(seconds / 86400), 0
		if days >= 730 or days % 365 == 0 then years = math.floor(days / 365) end
		days = days - years * 365
		add(years, "year")
		add(math.floor(days / 30), "month")
		if years == 0 then add(days % 30, "day") end
	else
		local step = seconds > 86400 and 60 or 1
		local minutes = math.ceil(seconds / 60 / step) * step
		add(math.floor(minutes / 1440), "day")
		add(math.floor(minutes / 60) % 24, "hour")
		add(minutes % 60, "minute")
	end
	return table.concat(parts, " ")
end
function Extra.ClockText(seconds)
	local s = math.max(math.ceil(seconds), 0)
	local days, hours, minutes = math.floor(s / 86400), math.floor(s / 3600) % 24, math.floor(s / 60) % 60
	if days > 0 then return string.format("%.0fd %.0fh", days, hours) end
	if hours > 0 then return string.format("%.0f:%02.0f:%02.0f", hours, minutes, s % 60) end
	return string.format("%.0f:%02.0f", minutes, s % 60)
end
function Extra.ReadTime(v)
	local text = string.lower(tostring(v))
	local sizes = { y = 31536000, mo = 2592000, w = 604800, d = 86400, h = 3600, m = 60, s = 1 }
	local total = 0
	for n, unit in text:gmatch("([%d%.]+)%s*(%a+)") do
		local size = unit:sub(1, 2) == "mo" and sizes.mo or sizes[unit:sub(1, 1)]
		total = total + (tonumber(n) or 0) * (size or 0)
	end
	return total
end
function Extra.AppealLink(v, where)
	if v == nil or v == false then return nil end
	local discord, link = false, v
	if type(v) == "table" then
		discord = v.Discord ~= nil
		link = v.Discord or v.Web
	end
	link = type(link) == "string" and link:gsub("%s", "") or ""
	if link == "" then
		local name = where == "VersionGate" and "Get" or "Appeal"
		Report(where or "PlayerLog", name .. " needs a link, like " .. name .. " = { Discord = \"https://discord.gg/yourserver\" } or " .. name .. " = { Web = \"https://your.site\" }")
		return nil
	end
	if discord and not link:find("[/%.]") then link = "discord.gg/" .. link end
	if not link:find("^%a+://") then link = "https://" .. link end
	local low = link:lower()
	if type(v) == "string" then discord = low:find("discord.gg/", 1, true) ~= nil or low:find("discord%a*%.com/invite/") ~= nil end
	return { Discord = discord, Link = link, Short = (link:gsub("^%a+://", ""):gsub("^www%.", ""):gsub("/+$", "")) }
end
function Extra.LogPass(win)
	if not win or not win.KeySystem or win.Destroyed then return nil end
	local info = win.KeyInfo
	if not info then return { kind = "none" } end
	if win.KeyFree or info.Keyless then return { kind = "free" } end
	local state, left = Extra.KeyClock(win)
	if info.Expires and not win._trial then left = math.max(info.Expires - Extra.Now(), 0) end
	if win._trial and not win._trial.From then left = math.min(left, win._trial.Time) end
	return {
		kind = info.Trial and "trial" or "key", left = left > 0 and left < 315360000 and math.ceil(left) or nil, life = state == "Lifetime" or nil,
		plan = info.Tier and Extra.Cut(info.Tier, 40) or info.Premium and "premium" or nil, service = info.Service and Extra.Cut(tostring(info.Service), 30) or nil,
	}
end
function Extra.VersionText(v)
	if type(v) ~= "string" and type(v) ~= "number" then return nil end
	local text = Extra.Cut((tostring(v):gsub("%s+", " ")), 24)
	return text:find("%d") and text or nil
end
function Extra.OlderThan(a, b)
	local function parts(v)
		local out = {}
		for n in v:gmatch("%d+") do
			if #out < 6 then out[#out + 1] = tonumber(n) end
		end
		return out
	end
	local x, y = parts(a), parts(b)
	for i = 1, 6 do
		local p, q = x[i] or 0, y[i] or 0
		if p ~= q then return p < q end
	end
	return false
end
function Extra.GateSetup(version, rule, log, ks)
	Extra.Gate = nil
	local o = type(rule) == "table" and rule or {}
	local own = o.Version
	if own == nil then own = version end
	local text = Extra.VersionText(own)
	if own ~= nil and not text then
		Report("CreateWindow", "Version needs a number in it, like Version = \"1.5\"")
	end
	if rule == nil or rule == false then
		if text then
			Extra.Gate = { Version = text, Server = nil, File = nil, Newest = nil, Stop = true, Say = nil, Get = nil, Down = false, OnOld = nil, Tell = nil, Told = false, Alone = false }
		end
		return nil
	end
	local function link(v)
		return type(v) == "string" and v:find("^https://%S+$") and v or nil
	end
	local server = type(o.Server) == "string" and o.Server ~= "" and Extra.ServerAt(o.Server) or log and log.Server or nil
	for _, one in ipairs(ks and Extra.KeyEntries(ks) or {}) do
		if server == nil and one.Mine and type(one.Opt.Server) == "string" then server = Extra.ServerAt(one.Opt.Server) end
	end
	local file = link(o.File)
	if o.File ~= nil and not file then Report("VersionGate", "File needs to be an address that starts with https://") end
	if o.Newest ~= nil and not link(o.Newest) then Report("VersionGate", "Newest needs to be an address that starts with https://") end
	local gate = {
		Version = text, Server = not file and server or nil, File = file, Newest = link(o.Newest), Stop = o.Old ~= "Tell",
		Say = type(o.Message) == "string" and o.Message:find("%S") and Extra.Cut(o.Message, 200) or nil, Get = Extra.AppealLink(o.Get, "VersionGate"),
		Down = o.WhenDown == "Stop", OnOld = o.OnOld, Tell = nil, Told = false, Alone = false,
	}
	Extra.Gate = gate
	if not text then
		Report("VersionGate", "needs Version, like Version = \"1.5\"")
		return nil
	end
	if not gate.File and not gate.Server then
		Report("VersionGate", "needs File or Server, the place that knows which versions still work")
		return nil
	end
	return gate
end
function Extra.GateOld(oldest, say, get, stop)
	local gate = Extra.Gate
	local mine = gate and gate.Version or nil
	local text = type(say) == "string" and say:find("%S") and Extra.Cut(say, 200) or gate and gate.Say
		or "This version of the script doesn't work anymore. Get the newest one to go on."
	local old = {
		Say = text, Mine = mine or "Unknown", Oldest = Extra.VersionText(oldest), Get = gate and gate.Get or type(get) == "string" and get ~= "" and Extra.AppealLink(get, "VersionGate") or nil,
	}
	if stop == nil then stop = not gate or gate.Stop end
	if gate and not stop then
		gate.Tell = old
		if not gate.Told then
			gate.Told = true
			Spawn(Extra.GateTell, gate)
		end
		return nil
	end
	return old
end
function Extra.GateTell(gate)
	local old = gate.Tell
	while not gate.Alone and not (Library.Windows[1] and Library.Windows[1].Visible) do
		task.wait(0.2)
		if Extra.Gate ~= gate or Extra.Stopped then return end
	end
	Library:Notify({ Title = "A newer version is out", Content = old.Say .. (old.Get and "\n" .. old.Get.Short or ""), Icon = "download", Duration = 12 })
end
function Extra.GateAsk(gate)
	local oldest, say, get, stop
	if gate.File then
		local body = Extra.Fetch(gate.File)
		local first, rest = body:gsub("^\239\187\191", ""):match("^%s*([^\r\n]*)%s*(.*)$")
		oldest = first and first:match("^[vV]?%d[%w%._%-]*") == first:gsub("%s+$", "") and Extra.VersionText(first) or nil
		if not oldest then error("the first line of File isn't a version", 0) end
		if not Extra.OlderThan(gate.Version, oldest) then return nil end
		say = rest
	else
		local back = Extra.SeekTable(gate.Server .. "/version", { version = gate.Version })
		if type(back.ok) ~= "boolean" or back.old == nil then error("Server isn't a Nyx server from version 2.46 or newer", 0) end
		if back.old ~= true then return nil end
		oldest, say, get, stop = back.oldest, back.plain ~= true and back.message, back.link, back.tell ~= true
	end
	return Extra.GateOld(oldest, say, get, stop)
end
function Extra.GateFirst(gate, title)
	local over, late, since, stop = false, false, os.clock(), nil
	Spawn(function()
		local ok, back = pcall(Extra.GateAsk, gate)
		if not ok then
			Report("VersionGate", type(back) == "table" and back.Say or back, true)
			back = gate.Down and { Say = "The version couldn't be checked. Look at your internet connection and run the script again.", Mine = gate.Version, Oldest = nil, Get = gate.Get, Down = true } or nil
		end
		stop, over = back, true
		if late and back then Extra.StopAll({ Blocked = back.Say, Old = back }, title, nil) end
	end)
	if not over and coroutine.isyieldable() then
		Extra.Looking = true
		while not over and (gate.Down or os.clock() - since < 6) do task.wait() end
		Extra.Looking = false
	end
	late = not over
	if stop then
		Extra.StopAll({ Blocked = stop.Say, Old = stop }, title, nil)
		while true do coroutine.yield() end
	end
end
function Extra.GateSwap(gate)
	local env = (getgenv and getgenv()) or _G
	local last = env.__NYX_NEWEST
	if type(last) == "table" and last.Url == gate.Newest and os.clock() - last.At < 120 then return false end
	local ok, run = pcall(function()
		local f, err = loadstring(Extra.Fetch(gate.Newest))
		if not f then error(err, 0) end
		return f
	end)
	if not ok or type(run) ~= "function" then
		local why = "couldn't load Newest. " .. tostring(run)
		Report("VersionGate", Library._aways[tostring(run)] and Extra.Away(why) or why, true)
		return false
	end
	env.__NYX_NEWEST = { Url = gate.Newest, At = os.clock() }
	task.spawn(run)
	return true
end
function Extra.LogJob(log)
	local job = log.Job and tostring(game.JobId or "") or ""
	return job ~= "" and Extra.Cut(job, 60) or nil
end
function Extra.LogAsk(log, look, win)
	if log.Done then return end
	if not look then log.Done = true end
	local ok, back = pcall(Extra.SeekTable, log.Server .. "/player", {
		user = string.format("%.0f", LocalPlayer.UserId), name = LocalPlayer.Name, device = Extra.DeviceHash(), look = look or nil,
		access = not look and Extra.LogPass(win) or nil, job = not look and Extra.LogJob(log) or nil, version = Extra.Gate and Extra.Gate.Version or nil,
	})
	if not ok or type(back.ok) ~= "boolean" then
		local why = ok and "Server isn't the address of a Nyx server" or type(back) == "table" and back.Say or back
		Report("PlayerLog", why, true)
		return
	end
	Extra.LogAnswer(log, back)
end
function Extra.LogSend(log, gone)
	if log.Stats and not gone then Extra.UsedOn() end
	local room = 1300
	local function take(list, most, free)
		local out = {}
		while #list > 0 and #out < most and (free or #list[1] + 3 <= room) do
			if not free then room = room - #list[1] - 3 end
			table.insert(out, table.remove(list, 1))
		end
		return out
	end
	local function back(list, taken)
		for i = #taken, 1, -1 do table.insert(list, 1, taken[i]) end
	end
	local events, features, both = take(log.Events, 8, true), take(log.Features, 12), take(log.Both, 12)
	local on = take(log.On, 60)
	local ok, answer = pcall(Extra.SeekTable, log.Server .. "/player", {
		user = string.format("%.0f", LocalPlayer.UserId), name = LocalPlayer.Name, device = Extra.DeviceHash(), look = true, still = true,
		gone = gone or nil, features = #features > 0 and features or nil, events = #events > 0 and events or nil,
		on = #on > 0 and on or nil, both = #both > 0 and both or nil,
		access = Extra.LogPass(log.Window), job = Extra.LogJob(log), key = not gone and Extra.KeyPollMine(log.Window, log) or nil,
		about = log.Stats and { app = Extra.Cut(Library.Executor.Name, 40), phone = Library.IsMobile == true, game = log.Game } or nil,
	})
	if ok and answer.ok ~= nil then return answer end
	back(log.Features, features)
	back(log.Events, events)
	back(log.Both, both)
	back(log.On, on)
	return nil
end
function Extra.LogStill(win, log)
	local wait, early = 5, log.Stats
	if log.Stats then
		Spawn(function()
			local name = Extra.PlaceName()
			log.Game = name and Extra.Cut(name, 60) or "Place " .. string.format("%.0f", game.PlaceId)
		end)
	end
	while true do
		task.wait(wait)
		if win.Destroyed or Extra.Stopped or Extra.Log ~= log then return end
		local back = Extra.LogSend(log)
		if win.Destroyed or Extra.Stopped then return end
		if back and back.blocked == true then
			Extra.LogAnswer(log, back)
			win:_shut()
			return
		end
		if back and back.ok == true and type(back.wait) ~= "number" then
			Report("PlayerLog", (log.Stats and "Analytics" or "Online") .. " needs a newer Nyx server, version 2.35 or newer. Update your server.js", true)
			log.Stats = false
			return
		end
		wait = early and 60 or math.max(60, back and tonumber(back.wait) or 300)
		if back and type(back.key) == "table" then Extra.KeyPollHeard(win, log, back.key, wait) end
		early = false
	end
end
function Extra.LogFirst(log, look, early)
	local over, since = false, os.clock()
	Spawn(function()
		if early then
			local p = early()
			while not p.done do task.wait() end
		end
		if not log.Heard then Extra.LogAsk(log, look) end
		over = true
		if log.Window then log.Window:_shut() end
	end)
	if over or not coroutine.isyieldable() then return end
	Extra.Looking = true
	while not over and os.clock() - since < 6 do task.wait() end
	Extra.Looking = false
end
function Extra.StopAll(log, title, fill)
	if Extra.Stopped then return end
	Extra.Stopped = true
	Extra.DropToasts()
	for i = #Library.Windows, 1, -1 do
		local w = Library.Windows[i]
		pcall(function() w:Destroy(true) end)
	end
	Extra.ClearOverlays()
	local old, gate = log.Old, Extra.Gate
	if old then
		if gate and type(gate.OnOld) == "function" and not old.Down then Spawn(gate.OnOld, old.Mine, old.Oldest) end
		if gate and gate.Newest and not old.Down and Extra.GateSwap(gate) then return end
	elseif type(log.OnBlocked) == "function" then
		Spawn(log.OnBlocked, log.Blocked, log.Id)
	end
	local gui = Extra.BlockedGui()
	Extra.StopGui = gui
	Extra.ShowBlocked(gui, { Title = title, Destroyed = false, _fill = fill, _burst = nil }, log, function()
		Delay(0.6, function() gui:Destroy() end)
	end)
end
function Extra.BlockedGui()
	local gui = New("ScreenGui", {
		Name = HttpService:GenerateGUID(false), ResetOnSpawn = false, DisplayOrder = 1001,
		ZIndexBehavior = Enum.ZIndexBehavior.Sibling,
	})
	Mount(gui)
	return gui
end
function Extra.LogSetup(rule, ks)
	Extra.Log = nil
	if rule == nil or rule == false then return nil end
	local o = type(rule) == "table" and rule or {}
	local server = type(rule) == "string" and rule or o.Server
	for _, one in ipairs(ks and Extra.KeyEntries(ks) or {}) do
		if server == nil and one.Mine then server = one.Opt.Server end
	end
	if type(server) ~= "string" or server == "" then
		Report("PlayerLog", "needs Server, the address of your Nyx server")
		return nil
	end
	local live = o.Online == true or o.Online == nil and ks ~= nil and Extra.KeyPollSetup(ks.Recheck, true) ~= nil
	local log = {
		Server = Extra.ServerAt(server), OnBlocked = o.OnBlocked, Done = false, Told = false, Id = nil, Blocked = nil, Old = nil,
		Heard = false, Ends = nil, Window = nil, Online = live or o.Analytics == true, Still = false, Since = 0, KeyNext = nil,
		Stats = o.Analytics == true, Game = nil, Seen = {}, Features = {}, On = {}, Both = {}, Events = {}, Hurry = false, Appeal = Extra.AppealLink(o.Appeal) or ks and Extra.AppealLink(ks.Appeal, "KeySystem") or nil,
		Quiet = o.Notice == false, Job = o.JobId ~= false,
		Notice = type(o.Notice) == "string" and o.Notice:find("%S") and o.Notice
			or o.Analytics == true and "This script saves your Roblox name and ID, a device ID, your executor, the game" .. (o.JobId ~= false and " server" or "") .. " and which features you use, to see how it's used and stop abuse."
			or "This script saves your Roblox name and ID, a device ID" .. (o.JobId ~= false and ", the game server you're in" or "") .. " and when you " .. (live and "use" or "run") .. " it, to see how it's used and stop abuse.",
	}
	Extra.Log = log
	return log
end
function Extra.LogTell(win, log)
	if log.Quiet then return end
	local path = Library.ConfigFolder .. "/told.txt"
	local ok, told = pcall(function() return isfile(path) and readfile(path) == log.Notice end)
	if ok and told then return end
	if not log.Told then
		while not win.Visible and not win.Destroyed do task.wait(0.2) end
		if win.Destroyed then return end
		log.Told = true
		Library:Notify({ Title = "What's saved", Content = log.Notice, Icon = "info", Duration = 10 })
	end
	pcall(function()
		Extra.MakeFolder()
		writefile(path, log.Notice)
	end)
end

function Extra.When(v)
	if type(v) == "number" or tonumber(v) then
		v = tonumber(v)
		return v > 100000000000 and v / 1000 or v
	end
	local y, mo, d, h, mi, s = tostring(v or ""):match("^(%d%d%d%d)%-(%d%d)%-(%d%d)[T ]?(%d*):?(%d*):?(%d*)")
	if not y then return nil end
	return os.time({
		year = tonumber(y), month = tonumber(mo), day = tonumber(d),
		hour = tonumber(h) or 0, min = tonumber(mi) or 0, sec = tonumber(s) or 0,
	})
end

function Extra.Now()
	local ok, now = pcall(function() return workspace:GetServerTimeNow() end)
	return ok and type(now) == "number" and now > 1600000000 and now or os.time()
end
function Extra.DateText(at, short)
	local ok, d = pcall(os.date, "*t", math.floor(at))
	if not ok or type(d) ~= "table" then return "" end
	local months = { "Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec" }
	local day = string.format("%.0f %s", d.day, months[d.month])
	local far = math.abs(at - Extra.Now()) > 25920000
	if short or far then return far and day .. string.format(" %.0f", d.year) or day end
	local clock = string.format("%02.0f:%02.0f", d.hour, d.min)
	for i, word in ipairs({ "today", "tomorrow" }) do
		local n = os.date("*t", math.floor(Extra.Now()) + (i - 1) * 86400)
		if n.day == d.day and n.month == d.month and n.year == d.year then return word .. " at " .. clock end
	end
	return day .. ", " .. clock
end

function Extra.KeyLeft(v)
	local at = Extra.When(v)
	if not at or at <= 0 then return nil end
	local left = at - Extra.Now()
	if left <= 0 then return nil end
	local n, unit = math.ceil(left / 86400), "day"
	if left < 86400 then n, unit = math.ceil(left / 3600), "hour" end
	return "Key accepted. " .. n .. " " .. unit .. (n == 1 and "" or "s") .. " left."
end
function Extra.KeyGood(ends, premium, tier, began, silent)
	return true, Extra.KeyLeft(ends), { Premium = premium == true, Tier = tier, Expires = ends, Started = began, Lifetime = not silent and (Extra.When(ends) or 0) <= 0 }
end
function Extra.KeyFact(service, info, keyless, trial)
	info = type(info) == "table" and info or {}
	local ends, began = Extra.When(info.Expires), Extra.When(info.Started)
	ends = ends and ends > 0 and ends < math.huge and ends or nil
	return {
		Service = service, Premium = info.Premium == true, Tier = info.Tier ~= nil and tostring(info.Tier) or nil,
		Expires = ends, Started = ends and began and began > 0 and began < ends and began or nil,
		Lifetime = not ends and not keyless and info.Lifetime == true, Keyless = keyless == true, Trial = trial == true, Down = info.Down == true,
	}
end
function Extra.KeyEnds(ks, key, info)
	if ks.Expires ~= nil then Extra.KeyEndsBy(ks, key, info) end
	local real = Extra.KeyTimes[ks]
	if real and real.Key == key then info.Expires, info.Started, info.Lifetime = real.Ends, real.Began, real.Life end
end
function Extra.KeyEndsBy(ks, key, info)
	local ends, began = ks.Expires, nil
	if type(ends) == "function" then
		local ok, a, b = pcall(Extra.Within, 10, function()
			local e, st = ks.Expires(key, info)
			return { e, st }
		end)
		if not ok then
			Report("KeySystem.Expires", a)
			return
		end
		ends, began = a[1], a[2] or b
	end
	if ends == nil then return end
	if ends == math.huge or type(ends) == "string" and ends:lower() == "lifetime" then
		info.Expires, info.Started, info.Lifetime = nil, nil, true
		return
	end
	local at = Extra.When(ends)
	if not at then
		Report("KeySystem.Expires", "needs a Unix time, a date like \"2027-01-31\" or \"Lifetime\", got " .. tostring(ends))
		return
	end
	if at <= 0 then
		info.Expires, info.Started, info.Lifetime = nil, nil, true
		return
	end
	began = Extra.When(began) or info.Started
	info.Expires, info.Lifetime = at, false
	info.Started = began and began > 0 and began < at and began or nil
end
function Extra.KeyClock(win)
	if win._trial then return "Trial", math.max(win._trial.Ends - os.clock(), 0), win._trial.Time end
	local info = win.KeyInfo
	if not info or not win.KeyValid then return "None", 0, nil end
	if info.Expires then
		local left = info.Expires - Extra.Now()
		if left > 315360000 then return "Lifetime", 0, nil end
		return left > 0 and "Left" or "Over", math.max(left, 0), info.Started and info.Expires - info.Started or nil
	end
	return info.Lifetime and "Lifetime" or "Active", 0, nil
end
function Extra.KeyTone(left, total)
	if left <= math.min(600, (total or 600) * 0.1) then return "Danger" end
	return left <= (total and math.clamp(total * 0.1, math.min(3600, total * 0.25), 86400) or 3600) and "Warning" or nil
end
function Extra.KeyTier(want, ...)
	if want == nil then return true end
	for _, w in ipairs(type(want) == "table" and want or { want }) do
		for _, have in ipairs({ ... }) do
			if tostring(w):lower() == tostring(have):lower() then return true end
		end
	end
	return false
end

function Extra.KeyOver(v)
	local at = Extra.When(v)
	return at ~= nil and at > 0 and at <= Extra.Now()
end

function Extra.KeySame(entry, key)
	entry = trimKey(entry)
	local hash = entry:lower():match("^sha256:(%x+)$")
	if hash then
		if Extra._hashed == nil or Extra._hashed.Key ~= key then Extra._hashed = { Key = key, Hash = Extra.Hash(key) } end
		return Extra._hashed.Hash == hash
	end
	return entry ~= "" and entry == key
end

function Library:HashKey(key) return "sha256:" .. Extra.Hash(trimKey(key)) end

function Extra.KeySetup()
	local GONE, OFF, OTHER = "This key has expired.", "This key was turned off.", "This key belongs to another device."
	local ELSE, SLOW = "This key is for something else.", "Too many tries. Wait a minute and try again."
	local PREMIUM, PLAN = "This needs a premium key.", "This key's plan doesn't include this script."
	local S = {}
	Extra.KeyServices, Extra.KeyElse = S, { [ELSE] = true, [PLAN] = true, [PREMIUM] = true }

	S.nyx = { Name = "Nyx", Needs = { "Server" }, Check = function(o, key, still)
		local server, log = Extra.ServerAt(o.Server), Extra.Log
		local ask = { key = key, user = string.format("%.0f", LocalPlayer.UserId), version = Extra.Gate and Extra.Gate.Version or nil }
		if log and log.Server ~= server then log = nil end
		ask.still, ask.every = still or nil, still and o._every or nil
		if log and (not still or o._wait) then ask.name, ask.device = LocalPlayer.Name, Extra.DeviceHash() end
		local back = Extra.SeekTable(server .. "/check", ask)
		if type(back.ok) ~= "boolean" then error("Server isn't the address of a Nyx server", 0) end
		if still then o._wait = tonumber(back.wait) end
		if log then Extra.LogAnswer(log, back) end
		if back.old == true and not still then
			local old = Extra.GateOld(back.oldest, back.plain ~= true and back.reason, back.link, true)
			if old then Extra.KeyBan(nil, old.Say, nil, old) end
		elseif back.blocked == true then
			local why = back.reason or back.message
			Extra.KeyBan(nil, why ~= "You can't use this script." and why or nil, back.left)
		end
		local ends, lasts = tonumber(back["until"]), tonumber(back.lasts)
		return back.ok, back.message, {
			Expires = ends, Started = ends and lasts and lasts > 0 and ends - lasts or nil, Lifetime = back.ok and not ends,
			Tier = type(back.from) == "string" and back.from or nil,
		}
	end }
	local function adLink(name)
		return { Name = name, Needs = { "Server" }, Check = S.nyx.Check, Ad = true, Link = function(o)
			return Extra.ServerAt(o.Server) .. "/get" .. (o._both and "" or "/" .. name:lower())
		end }
	end
	S.linkvertise, S.lootlabs = adLink("Linkvertise"), adLink("LootLabs")

	S.luarmor = { Name = "Luarmor", Needs = { "ScriptId" }, Check = function(o, key)
		local api = Extra.Remote("https://sdkapi-public.luarmor.net/library.lua")
		api.script_id = o.ScriptId
		local back = Extra.Within(20, api.check_key, key)
		local code = type(back) == "table" and back.code or nil
		if code == "KEY_VALID" then return Extra.KeyGood(type(back.data) == "table" and back.data.auth_expire or nil) end
		if code == "KEY_EXPIRED" then return false, GONE end
		if code == "KEY_BANNED" then Extra.KeyBan("key") end
		if code == "KEY_HWID_LOCKED" then return false, OTHER end
		if code == "KEY_INCORRECT" or code == "KEY_INVALID" then return false end
		error(tostring(code or "no code") .. " " .. tostring(type(back) == "table" and back.message or ""), 0)
	end }

	local JUNKIE = {
		KEY_EXPIRED = GONE, KEY_INVALIDATED = OFF, HWID_MISMATCH = OTHER, PREMIUM_REQUIRED = PREMIUM,
		ALREADY_USED = "This key was already used.", SERVICE_MISMATCH = ELSE,
	}
	local function junkie(o)
		local api = Extra.Remote("https://jnkie.com/sdk/library.lua")
		api.service, api.identifier, api.provider = o.ServiceId, tostring(o.UserId), o.Provider
		return api
	end
	local function junkieAsk(o, key, still)
		local id = tostring(o.ServiceId) .. "|" .. tostring(o.UserId) .. "|" .. key
		local seen = Extra._junkie
		Extra._junkie = nil
		local back = seen and seen.Id == id and os.clock() - seen.At < 10 and seen.Back or Extra.Within(20, junkie(o).check_key, key)
		if type(back) ~= "table" then error("no answer", 0) end
		if back.valid == true then
			local low = o.Premium and back.is_premium ~= true
			if low or not Extra.KeyTier(o.Tier, back.JD_TIER, back.JD_TIER_NAME) then
				Extra._junkie = { Id = id, Back = back, At = os.clock() }
				return false, low and PREMIUM or PLAN
			end
			local ok, msg, info = Extra.KeyGood(nil, back.is_premium, back.JD_TIER, nil, true)
			o._info = info
			return ok, msg, info
		end
		local why = tostring(back.error)
		if still and why == "ALREADY_USED" then return true, nil, o._info end
		if why == "HWID_BANNED" then Extra.KeyBan("device") end
		if JUNKIE[why] then return false, JUNKIE[why] end
		if why == "KEY_INVALID" then return false end
		if why:find("429", 1, true) then Extra.KeySay(SLOW) end
		if why == "SERVICE_NOT_FOUND" or why == "http 400" then error("Junkie doesn't know this ServiceId and UserId", 0) end
		error(why, 0)
	end
	S.junkie = {
		Name = "Junkie", Needs = { "ServiceId", "UserId" }, Check = junkieAsk,
		Free = function(o) return junkieAsk(o, "KEYLESS") end,
		Run = function(o, key)
			local env = getgenv and getgenv() or _G
			env.SCRIPT_KEY = key
			local api = junkie(o)
			api.script_id = o.ScriptId
			api.load_script()
		end,
		Link = function(o)
			if not o.Provider then return nil end
			return Extra.Within(20, function()
				local link, err = junkie(o).get_key_link()
				if not link then
					if tostring(err):find("^RATE_LIMIT") then Extra.KeySay(SLOW) end
					error(tostring(err), 0)
				end
				return link
			end)
		end,
	}

	local function pandaSdk(o, name)
		local mine = type(o.Sdk) == "table"
		local lib = mine and o.Sdk or Extra.Remote("https://secure.pandauth.com/pv4/lib")
		if type(lib) ~= "table" then error("Panda's library didn't start on this executor. Take Sdk out to check keys without it", 0) end
		if not mine and not o._ready then
			lib.configure({ serviceId = o.ServiceId, debug = false, kickOnDetect = false })
			o._ready = true
		end
		return lib[name] or lib[name:sub(1, 1):upper() .. name:sub(2)]
	end
	S.panda = {
		Name = "Panda", Needs = { "ServiceId" },
		Check = function(o, key)
			if o.Sdk then
				local back = Extra.Within(40, function() return table.pack(pandaSdk(o, "validateEx")(key)) end)
				if back[1] == true then
					if o.Premium and back[3] ~= true then return false, PREMIUM end
					o._live = true
					local ends = pandaSdk(o, "getExpiryUnix")
					return Extra.KeyGood(ends and ends() or nil, back[3])
				end
				local why = tostring(back[2])
				if why == "INVALID_KEY" or why == "NO_KEY" then return false end
				if why == "RATE_LIMITED" then Extra.KeySay(SLOW) end
				error("Panda's library said " .. why, 0)
			end
			local me = string.format("%.0f", LocalPlayer.UserId)
			local back = Extra.SeekTable("https://api.pandauth.com/api/v1/keys/" .. (o.Accounts and "validate-account" or "validate"), {
				ServiceID = o.ServiceId, HWID = Extra.Device(), Key = key, RobloxUserId = me, AccountID = o.Accounts and me or nil,
			})
			if back.Authenticated_Status == "Success" then
				if o.Premium and back.Key_Premium ~= true then return false, PREMIUM end
				return Extra.KeyGood(back.Expire_Date, back.Key_Premium)
			end
			local note = tostring(back.Note or "")
			if back.Authenticated_Status ~= "Failed" or note:find("^Service") then error(note, 0) end
			return false, note ~= "" and note or nil
		end,
		Link = function(o)
			local own = o.Sdk and pandaSdk(o, "getKeyUrl")
			if own then return own() end
			return "https://ads.pandauth.com/getkey/" .. Extra.Escape(o.ServiceId) .. "?hwid=" .. Extra.Escape(Extra.Device())
		end,
		Stop = function(o)
			if not o._live then return end
			o._live = false
			local stop = pandaSdk(o, "disconnect")
			if stop then stop() end
		end,
	}

	local function plato(path, send)
		local hosts, last = { "https://api.platoboost.net", "https://api.platoboost.app" }, nil
		for _, host in ipairs(hosts) do
			local ok, back = pcall(Extra.SeekTable, host .. path, send)
			if ok then return back end
			if type(back) == "table" then error(back, 0) end
			last = back
		end
		error(last, 0)
	end
	S.platoboost = {
		Name = "Platoboost", Needs = { "ServiceId" },
		Check = function(o, key, still)
			local service, me = Extra.Escape(o.ServiceId), Extra.Hash(Extra.Device())
			local nonce = o.Secret and HttpService:GenerateGUID(false):gsub("%-", "") or nil
			local function good(back)
				if type(back.data) ~= "table" or back.data.valid ~= true then return false end
				if nonce and back.data.hash ~= Extra.Hash("true-" .. nonce .. "-" .. tostring(o.Secret)) then
					error("the answer wasn't signed with this Secret", 0)
				end
				return true
			end
			local back = plato("/public/whitelist/" .. service .. "?identifier=" .. me .. "&key=" .. Extra.Escape(key) .. (nonce and "&nonce=" .. nonce or ""))
			if back.success ~= true then error(tostring(back.message), 0) end
			if good(back) then return true end
			if still or key:sub(1, 4) ~= "KEY_" then return false end
			back = plato("/public/redeem/" .. service, { identifier = me, key = key, nonce = nonce })
			if back.success == true then return good(back) end
			local why = tostring(back.message or "")
			if why:find("^unique constraint violation") then return false, "You already have a key that works. Use that one until it runs out." end
			if why:lower():find("key is invalid", 1, true) then return false end
			return false, why ~= "" and why or nil
		end,
		Link = function(o)
			if o._link and os.clock() - o._at < 540 then return o._link end
			local back = plato("/public/start", { service = tonumber(o.ServiceId) or o.ServiceId, identifier = Extra.Hash(Extra.Device()) })
			if back.success ~= true or type(back.data) ~= "table" then error(tostring(back.message), 0) end
			o._link, o._at = back.data.url, os.clock()
			return o._link
		end,
	}

	local UUID = ("%x"):rep(8) .. "%-" .. (("%x"):rep(4) .. "%-"):rep(3) .. ("%x"):rep(12)
	local function inkLink(want, have, tier)
		if type(want) ~= "table" then
			return tostring(want) == tostring(have) or tonumber(want) ~= nil and tonumber(want) == tonumber(have), tier
		end
		for name, one in pairs(want) do
			local fits, found = inkLink(one, have, type(name) == "string" and name or tier)
			if fits then return true, found end
		end
		return false, nil
	end
	local function inkTime(o, tier)
		local v = o.Time
		if type(v) == "table" then
			local by = {}
			for name, time in pairs(v) do by[tostring(name):lower()] = time end
			v = by[tostring(tier):lower()] or by.default
		end
		if v == nil then return nil end
		local word = tostring(v):lower():gsub("%s", "")
		if word == "lifetime" or word == "permanent" or word == "perm" or word == "forever" then return 0 end
		local time = math.floor(Extra.ReadTime(v))
		return time >= 60 and time or nil
	end
	local function inkNote(key, note)
		local path, id = "NyxUI/workink.txt", Extra.Hash("nyx-ink|" .. key):sub(1, 12)
		local function seal(text)
			return text .. " " .. Extra.Hash("nyx-ink|" .. Extra.DeviceHash() .. "|" .. key .. "|" .. text):sub(1, 16)
		end
		local ok, raw = pcall(function() return isfile(path) and readfile(path) or "" end)
		raw = ok and tostring(raw) or ""
		if not note then
			for line in (raw .. "\n" .. tostring(Extra._ink or "")):gmatch("[^\r\n]+") do
				local text = line:match("^(%x+ %S+ %d+ %d+) %x+$")
				if text and text:sub(1, 13) == id .. " " and seal(text) == line then
					local link, ends, began = text:match("^%x+ (%S+) (%d+) (%d+)$")
					return { Link = link, Ends = tonumber(ends), Began = tonumber(began) }
				end
			end
			return nil
		end
		local lines = { seal(string.format("%s %s %.0f %.0f", id, tostring(note.Link), note.Ends, note.Began)) }
		for line in raw:gmatch("[^\r\n]+") do
			local ends = tonumber(line:match("^%x+ %S+ (%d+) %d+ %x+$"))
			if ends and #lines < 50 and not Extra.KeyOver(ends) and line:sub(1, 12) ~= id then lines[#lines + 1] = line end
		end
		Extra._ink = table.concat(lines, "\n")
		pcall(function()
			Extra.MakeFolder("NyxUI")
			writefile(path, Extra._ink)
		end)
		return note
	end
	local function inkAsk(key, spend)
		local data, code = Extra.Seek("https://work.ink/_api/v2/token/isValid/" .. Extra.Escape(key) .. (spend and "?deleteToken=1" or ""))
		if code == 403 then
			error("Work.ink doesn't let scripts check this key. Turn on Public validation endpoint in your Work.ink key system settings", 0)
		end
		if type(data) ~= "table" then error("the answer (" .. code .. ") wasn't what this service sends", 0) end
		return data
	end
	S.workink = {
		Name = "WorkInk", Needs = { "LinkId" },
		Ready = function(o)
			for _, v in pairs(type(o.Time) == "table" and o.Time or { o.Time }) do
				if not inkTime({ Time = v }) then
					Report("KeySystem", "WorkInk's Time needs a length like \"12h\", \"1d\" or \"lifetime\", got " .. tostring(v))
				end
			end
		end,
		Check = function(o, typed, still)
			local key, keep = typed:match(UUID) or typed, o.OneDevice or o.Time ~= nil
			if still and o.OneUse and not keep then return true, nil, o._info end
			local function good(link, ends, began)
				local fits, tier = inkLink(o.LinkId, link)
				if not fits then return false, ELSE end
				local once = o.OneUse and not keep
				local ok, msg, info = Extra.KeyGood(not once and ends or nil, tier ~= nil and tier:lower() == "premium", tier, began, once)
				o._info = info
				return ok, msg, info
			end
			local mine = keep and inkNote(key) or nil
			if mine then
				if Extra.KeyOver(mine.Ends) then return false, GONE end
				return good(mine.Link, mine.Ends, mine.Began)
			end
			local back = inkAsk(key)
			local info, spent = type(back.info) == "table" and back.info or {}, false
			if back.valid ~= true and o._spending and o._spending.Key == key then info, spent = o._spending.Info, true end
			if not spent and back.valid ~= true or info.linkId == nil then return false end
			local fits, tier = inkLink(o.LinkId, info.linkId)
			if not fits then return false, ELSE end
			local ends, began = Extra.When(info.expiresAfter) or 0, Extra.When(info.createdAt) or 0
			if o.OneUse or keep then
				if not spent then
					o._spending = { Key = key, Info = info }
					spent = inkAsk(key, true).valid == true
				end
				o._spending = nil
				if not spent then return false, "This key was already used." end
			end
			if keep then
				local time = inkTime(o, tier)
				if time then
					began = math.floor(Extra.Now())
					ends = time > 0 and began + time or 0
				end
				inkNote(key, { Link = info.linkId, Ends = ends, Began = began })
			end
			return good(info.linkId, ends, began)
		end,
	}

	S.keyauth = { Name = "KeyAuth", Needs = { "AppName", "OwnerId" }, Check = function(o, key)
		local function call(t)
			t.name, t.ownerid = o.AppName, o.OwnerId
			local data, _, body = Extra.Seek("https://keyauth.win/api/1.3/", Extra.FormBody(t))
			if body == "KeyAuth_Invalid" then error("KeyAuth doesn't know this AppName and OwnerId", 0) end
			if type(data) ~= "table" then error("KeyAuth's answer couldn't be read", 0) end
			return data
		end
		local start = call({ type = "init", ver = o.Version or "1.0" })
		if start.message == "invalidver" then error("Version isn't the one set on KeyAuth", 0) end
		if start.success ~= true then
			if type(start.message) == "string" and start.message ~= "" then Extra.KeySay(start.message) end
			error("KeyAuth's answer couldn't be read", 0)
		end
		local device = Extra.Device()
		if #device < 20 then device = Extra.Hash(device) end
		local back = call({ type = "license", key = key, hwid = device, sessionid = start.sessionid })
		if back.success ~= true then
			local why = tostring(back.message or "")
			if not Extra.KeyBanWords(why) then
				local ok, black = pcall(call, { type = "checkblacklist", hwid = device, sessionid = start.sessionid })
				if ok and black.success == true then Extra.KeyBan("device") end
			end
			for _, setup in ipairs({ "^HWID must be", "^Force HWID", "disabled by app owner", "^Unhandled Error", "^Session " }) do
				if why:find(setup) then error(why, 0) end
			end
			if why == "No active subscription(s) found" then return false, GONE end
			return false, why ~= "" and why or nil
		end
		local info = type(back.info) == "table" and back.info or {}
		local best, level, ends = nil, -1, -1
		for _, sub in ipairs(type(info.subscriptions) == "table" and info.subscriptions or {}) do
			if type(sub) == "table" and Extra.KeyTier(o.Subscription, sub.subscription) then
				local l, at = tonumber(sub.level) or 0, Extra.When(sub.expiry) or 0
				if l > level or l == level and at > ends then best, level, ends = sub, l, at end
			end
		end
		if o.Subscription and not best then return false, PLAN end
		return Extra.KeyGood(best and best.expiry or nil, Extra.KeyTier("premium", best and best.subscription or ""), best and best.subscription or nil, info.createdate, not best)
	end }

	S.lemonsqueezy = { Name = "LemonSqueezy", Needs = { "ProductId" }, Check = function(o, key)
		local back = Extra.SeekTable("https://api.lemonsqueezy.com/v1/licenses/validate", Extra.FormBody({ license_key = key }), { Accept = "application/json" })
		local meta, info = type(back.meta) == "table" and back.meta or {}, type(back.license_key) == "table" and back.license_key or {}
		if meta.product_id == nil or tonumber(meta.product_id) ~= tonumber(o.ProductId) then return false end
		if o.VariantId and tonumber(meta.variant_id) ~= tonumber(o.VariantId) then return false end
		if info.status == "expired" then return false, GONE end
		if info.status == "disabled" then return false, OFF end
		if back.valid ~= true then return false end
		return Extra.KeyGood(info.expires_at, false, nil, info.created_at)
	end }

	S.gumroad = { Name = "Gumroad", Needs = { "ProductId" }, Check = function(o, key)
		local back = Extra.SeekTable("https://api.gumroad.com/v2/licenses/verify", Extra.FormBody({
			product_id = o.ProductId, license_key = key, increment_uses_count = "false",
		}))
		if back.success ~= true then return false end
		local p = type(back.purchase) == "table" and back.purchase or {}
		if p.refunded == true or p.chargebacked == true or (p.disputed == true and p.dispute_won ~= true) then
			return false, "This purchase was refunded."
		end
		for _, at in ipairs({ "subscription_ended_at", "subscription_cancelled_at", "subscription_failed_at" }) do
			if Extra.KeyOver(p[at]) then return false, "This membership has ended." end
		end
		return true
	end }

	S.polar = { Name = "Polar", Needs = { "OrganizationId" }, Check = function(o, key)
		local back, code = Extra.SeekTable("https://api.polar.sh/v1/customer-portal/license-keys/validate", {
			key = key, organization_id = o.OrganizationId, benefit_id = o.BenefitId,
		})
		if code == 404 then return false end
		if code ~= 200 then error("Polar answered " .. code .. ". Is OrganizationId right?", 0) end
		if back.status ~= "granted" then return false end
		if Extra.KeyOver(back.expires_at) then return false, GONE end
		return Extra.KeyGood(back.expires_at, false, nil, back.created_at)
	end }

	S.keygen = { Name = "Keygen", Needs = { "Account" }, Check = function(o, key)
		local ask = { meta = { key = key } }
		if o.ProductId then ask.meta.scope = { product = o.ProductId } end
		local back, code = Extra.SeekTable("https://api.keygen.sh/v1/accounts/" .. Extra.Escape(o.Account) .. "/licenses/actions/validate-key", ask, {
			["Content-Type"] = "application/vnd.api+json", Accept = "application/vnd.api+json",
		})
		local meta = type(back.meta) == "table" and back.meta or {}
		if type(meta.valid) ~= "boolean" then error("Keygen answered " .. code .. ". Is Account right?", 0) end
		local info = type(back.data) == "table" and type(back.data.attributes) == "table" and back.data.attributes or {}
		if meta.valid then return Extra.KeyGood(info.expiry, false, nil, info.created) end
		if meta.code == "EXPIRED" then return false, GONE end
		if meta.code == "BANNED" then Extra.KeyBan("account") end
		if meta.code == "SUSPENDED" then return false, OFF end
		if tostring(meta.code):find("SCOPE_REQUIRED", 1, true) or tostring(meta.code):find("^NO_MACHINE") then error(tostring(meta.detail), 0) end
		return false
	end }

	S.keyforge = { Name = "Keyforge", Needs = { "ProductId" }, Check = function(o, key, still)
		local ask = { licenseKey = key, deviceIdentifier = Extra.Hash(Extra.Device()), productId = o.ProductId }
		local root = "https://keyforge.dev/api/v1/public/licenses/"
		local back = Extra.SeekTable(root .. "validate", ask)
		if back.isValid ~= true and not still then
			ask.deviceName = "Roblox"
			back = Extra.SeekTable(root .. "activate", ask)
		end
		if back.isValid == true then
			local info = type(back.license) == "table" and back.license or {}
			return Extra.KeyGood(info.expiresAt, false, nil, info.createdAt, type(back.license) ~= "table")
		end
		local err = type(back.error) == "table" and back.error or {}
		if err.code == "invalid_license" then return false end
		return false, err.message
	end }

	local GATE = {
		EXPIRED = GONE, NOT_ACTIVE = OFF, LICENSE_SCOPE_FAILED = ELSE,
		IP_LIMIT_EXCEEDED = "This key is used in too many places.", RATE_LIMIT_EXCEEDED = SLOW,
	}
	S.licensegate = { Name = "LicenseGate", Needs = { "UserId" }, Check = function(o, key)
		local root = tostring(o.Server or "https://api.licensegate.io"):gsub("/+$", "")
		local back = Extra.SeekTable(root .. "/license/" .. Extra.Escape(o.UserId) .. "/" .. Extra.Escape(key) .. "/verify" .. (o.Scope and "?scope=" .. Extra.Escape(o.Scope) or ""))
		return back.valid == true, GATE[back.result]
	end }

	S.list = { Name = "List", Needs = { "Url" }, Check = function(o, key)
		local _, code, body = Extra.Seek(o.Url)
		if code ~= 200 then error("the key list answered " .. code, 0) end
		if body:find("^%s*<") then error("Url is a web page. Use the link to the raw text", 0) end
		local why
		for line in body:gmatch("[^\r\n]+") do
			local name, rest = line:match("^([^|]*)|?(.*)$")
			if not line:find("^%s*#") and (Extra.KeySame(name, key) or o.Backup and Extra.KeySame(name, key:upper())) then
				local user, last
				for part in rest:gmatch("[^|]+") do
					part = trimKey(part)
					if part:find("^%d%d%d%d%-%d%d%-%d%d$") then last = part elseif part:find("^%d+$") then user = part end
				end
				if user and user ~= string.format("%.0f", LocalPlayer.UserId) then
					why = "This key belongs to another Roblox account."
				elseif last and Extra.When(last) + 86400 <= Extra.Now() then
					why = GONE
				else
					return Extra.KeyGood(last and Extra.When(last) + 86400 or nil)
				end
			end
		end
		return false, why
	end }

	S.web = { Name = "Web", Needs = { "Url" }, Check = function(o, key)
		local values = {
			key = key, user = string.format("%.0f", LocalPlayer.UserId), name = LocalPlayer.Name,
			hwid = Extra.Device(), place = string.format("%.0f", game.PlaceId),
		}
		local function fill(v, plain)
			if type(v) == "table" then
				local out = {}
				for k, x in pairs(v) do out[k] = fill(x, plain) end
				return out
			end
			if type(v) ~= "string" then return v end
			return (v:gsub("{(%l+)}", function(n)
				if values[n] == nil then return nil end
				return plain and values[n] or Extra.Escape(values[n])
			end))
		end
		local data, code, body = Extra.Seek(fill(o.Url), fill(o.Body, type(o.Body) == "table"), fill(o.Headers, true), o.Method)
		if type(o.Good) == "function" then return o.Good(data, code, key) end
		if type(data) == "table" and (data.banned == true or data.blocked == true) then
			return false, { Banned = true, Reason = data.reason or data.message, Time = data.time, Until = data["until"] }
		end
		if code < 200 or code > 299 then return false, type(data) == "table" and data.message or nil end
		local facts = type(data) == "table" and { Premium = data.premium, Tier = data.tier, Expires = data.expires, Started = data.started, Lifetime = data.lifetime } or nil
		if o.Field then
			local at = data
			for part in tostring(o.Field):gmatch("[^%.]+") do at = type(at) == "table" and at[part] or nil end
			return at == true, type(data) == "table" and data.message or nil, facts
		end
		if type(data) == "table" then return data.ok == true or data.valid == true or data.success == true, data.message, facts end
		return trimKey(body):lower() == "true"
	end }

	local ALSO = {
		pandaauth = "panda", pandauth = "panda", jnkie = "junkie", junkiedevelopment = "junkie", platorelay = "platoboost",
		lootlab = "lootlabs", lootlink = "lootlabs", lemon = "lemonsqueezy", server = "nyx", url = "web", api = "web", pastebin = "list", github = "list",
	}
	Library.KeyServices = {}
	for _, s in pairs(S) do Library.KeyServices[#Library.KeyServices + 1] = s.Name end
	table.sort(Library.KeyServices)

	function Extra.KeyEntries(ks)
		if Extra.KeySeen == nil then Extra.KeySeen = setmetatable({}, { __mode = "k" }) end
		if Extra.KeySeen[ks] then return Extra.KeySeen[ks] end
		local raw, out, away = ks.Service or ks.Services, {}, ks.WhenDown
		if away and away ~= true and Extra.ReadTime(away) <= 0 then Report("KeySystem", "WhenDown needs a time like \"1d\" or \"12h\", or false") end
		if type(raw) == "string" or type(raw) == "table" and (raw.Name or raw.Check or type(raw[1]) == "string") then raw = { raw } end
		if raw ~= nil and type(raw) ~= "table" then
			Report("KeySystem", "Service needs a table, like { Name = \"Luarmor\", ScriptId = \"...\" }")
			raw = nil
		end
		for _, one in ipairs(raw or {}) do
			local o = {}
			if type(one) == "table" then
				for k, v in pairs(one) do o[k] = v end
			else
				o.Name = one
			end
			o.Name = o.Name or o[1]
			local own = o.Link and function()
				if type(o.Link) == "function" then return Extra.Within(20, o.Link) end
				return o.Link
			end or nil
			local id = tostring(o.Name or ""):lower():gsub("[^%w]", "")
			local def = S[ALSO[id] or id]
			if type(o.Check) == "function" then
				out[#out + 1] = { Name = tostring(o.Name or "your own check"), Opt = o, Check = function(_, key) return o.Check(key) end, Link = own, Words = false, Free = nil, Run = nil, Stop = nil, Mine = false, Ad = false }
			elseif not def then
				Report("KeySystem", "'" .. tostring(o.Name) .. "' isn't a key service. There are: " .. table.concat(Library.KeyServices, ", "))
			else
				local missing
				for _, need in ipairs(def.Needs) do
					if o[need] == nil or o[need] == "" then missing = missing or need end
				end
				if missing then
					Report("KeySystem", def.Name .. " needs " .. missing)
				else
					if def.Ready then def.Ready(o) end
					out[#out + 1] = {
						Name = def.Name, Opt = o, Check = def.Check, Link = own or def.Link, Words = def ~= S.web and def.Check ~= S.nyx.Check,
						Free = o.Keyless and def.Free or nil, Run = o.ScriptId and def.Run or nil, Stop = def.Stop,
						Mine = def.Check == S.nyx.Check, Ad = def.Ad == true and own == nil,
					}
				end
			end
		end
		local theirs, mine, spare, same = {}, {}, {}, {}
		for _, one in ipairs(out) do
			local at = one.Mine and tostring(one.Opt.Backup) .. Extra.ServerAt(one.Opt.Server) or nil
			local first = at and same[at]
			if not first then
				local to = one.Opt.Backup and spare or one.Mine and mine or theirs
				to[#to + 1] = one
				if at then same[at] = one end
			elseif first.Ad and one.Ad then
				first.Opt._both = first.Opt._both or first.Name ~= one.Name
			elseif not first.Link or first.Ad and one.Link then
				first.Link, first.Opt._both, first.Ad = one.Link, one.Opt._both, one.Ad
				if one.Ad then first.Name = one.Name end
			end
		end
		for _, list in ipairs({ mine, spare }) do
			for _, one in ipairs(list) do theirs[#theirs + 1] = one end
		end
		Extra.KeySeen[ks] = theirs
		return theirs
	end
end
Extra.KeySetup()

function Extra.KeyAllowed(ks)
	local a = ks.Allow
	if type(a) ~= "table" then return false end
	local me = LocalPlayer
	local function each(v, fn)
		if v == nil then return false end
		if type(v) ~= "table" or v.Id ~= nil then v = { v } end
		for _, x in ipairs(v) do
			local ok, yes = pcall(Extra.Within, 10, fn, x)
			if ok and yes == true then return true end
			if not ok then Report("KeySystem.Allow", yes) end
		end
		return false
	end
	if each(a.Users, function(u)
		return tonumber(u) == me.UserId or type(u) == "string" and u:lower():gsub("^@", "") == me.Name:lower()
	end) then return true end
	if each(a.GamePass, function(id)
		return game:GetService("MarketplaceService"):UserOwnsGamePassAsync(me.UserId, tonumber(id))
	end) then return true end
	if each(a.Group, function(g)
		local id, rank = g, 1
		if type(g) == "table" then id, rank = g.Id, tonumber(g.Rank) or 1 end
		local ok, mine = pcall(function() return me:GetRankInGroupAsync(tonumber(id)) end)
		if not ok then mine = me:GetRankInGroup(tonumber(id)) end
		return mine >= rank
	end) then return true end
	if type(a.Check) == "function" then
		return each({ me }, function(p) return a.Check(p) == true end)
	end
	return false
end

function Extra.KeyLinker(ks)
	if type(ks.Link) == "function" then return function() return Extra.Within(20, ks.Link) end end
	if ks.Link then return function() return ks.Link end end
	for _, s in ipairs(Extra.KeyEntries(ks)) do
		if s.Link and (s.Name ~= "Junkie" or s.Opt.Provider or s.Opt.Link) then
			return function() return s.Link(s.Opt) end
		end
	end
	local pass = type(ks.Allow) == "table" and ks.Allow.GamePass or nil
	if type(pass) == "table" then pass = pass[1] end
	if tonumber(pass) then
		return function() return "https://www.roblox.com/game-pass/" .. string.format("%.0f", tonumber(pass)) end
	end
	return nil
end

Extra.KeyBans = setmetatable({}, { __mode = "k" })
function Extra.KeyBan(what, reason, left, old)
	error({ Ban = { What = what, Reason = reason, Left = left, Old = old } }, 0)
end
function Extra.KeyBanned(ks, key, ban)
	local function text(v) return type(v) == "string" and v:find("%S") and v:sub(1, 200) or nil end
	local plain = ban.What and "This " .. tostring(ban.What) .. " is banned." or "You're banned."
	local why = text(ban.Banned) or text(ban.Reason)
	if ks.BanScreen == false then return why or plain end
	local left, at = ban.Left, Extra.When(ban.Until)
	if at then
		left = at <= 0 and 0 or at > os.time() and at - os.time() or nil
	elseif ban.Time ~= nil then
		left = Extra.ReadTime(ban.Time)
	end
	Extra.KeyBans[ks] = {
		Blocked = why or text(ks.BanReason) or plain .. " The owner of this script can tell you why.",
		Ends = Extra.EndsAt(left), Id = not ban.Old and key or nil, Key = not ban.Old and key or nil, Old = ban.Old, OnBlocked = ks.OnBanned,
		Appeal = Extra.AppealLink(ks.Appeal, "KeySystem") or Extra.Log and Extra.Log.Appeal or nil,
	}
	return why or plain
end
function Extra.KeyBanWords(text)
	local low = text:lower()
	local device = low:find("blacklisted", 1, true) ~= nil
	if not device and not low:find("%f[%a]banned%f[%A]") then return nil end
	local usual = { ["your license is banned"] = true, ["the user is banned"] = true, ["you've been blacklisted from our application"] = true }
	return { What = device and "device" or "key", Reason = not usual[low] and text or nil }
end
function Extra.KeyBanNote(ks, set)
	local path = Library.ConfigFolder .. "/" .. tostring(ks.SaveAs or "key") .. ".ban"
	local ok, there = pcall(function() return isfile(path) and readfile(path) == "1" end)
	there = ok and there == true
	if set == nil or set == there then return there end
	pcall(function()
		if not set and delfile then
			delfile(path)
			return
		end
		Extra.MakeFolder()
		writefile(path, set and "1" or "")
	end)
	return set
end

Extra.KeyFacts = setmetatable({}, { __mode = "k" })
function Extra.KeyKeyless(ks)
	for _, s in ipairs(Extra.KeyEntries(ks)) do
		if s.Free then
			local ok, good, _, info = pcall(s.Free, s.Opt)
			if ok and good then
				Extra.KeyFacts[ks] = { From = s, Info = Extra.KeyFact(s.Name, info, true) }
				return true
			elseif not ok and type(good) == "table" and good.Ban then
				Extra.KeyBanned(ks, nil, good.Ban)
				return false
			end
			Report("KeySystem (" .. s.Name .. ")", ok and "Keyless isn't turned on for this service, so people need a key" or type(good) == "table" and good.Say or good, true)
		end
	end
	return false
end
function Extra.KeyRun(ks, key)
	local facts = Extra.KeyFacts[ks]
	for _, s in ipairs(Extra.KeyEntries(ks)) do
		if s.Run and not s.Opt._ran then
			if facts and facts.From == s then
				s.Opt._ran = true
				Spawn(function()
					local ok, err = pcall(s.Run, s.Opt, key or "KEYLESS")
					if not ok then Report("KeySystem (" .. s.Name .. ")", err) end
				end)
			else
				Report("KeySystem (" .. s.Name .. ")", "ScriptId wasn't started, because this person got in without a " .. s.Name .. " key")
			end
		end
	end
end
function Extra.KeyStop(ks)
	local trial = ks and Extra.Trials[ks] or nil
	for _, from in ipairs({ ks or false, trial and trial.From or false }) do
		for _, s in ipairs(from and Extra.KeyEntries(from) or {}) do
			if s.Stop then pcall(s.Stop, s.Opt) end
		end
	end
end
function Extra.KeyPlan(rule, info, part)
	if type(rule) == "function" then
		local ok, plan = pcall(rule, info)
		if not ok then Report("Plan.KeyPlan", plan) end
		return ok and plan or nil
	elseif type(rule) ~= "table" then
		return not part and rule or nil
	end
	local by = {}
	for name, plan in pairs(rule) do by[tostring(name):lower()] = plan end
	if info.Trial then return by.trial or not part and by.default or nil end
	return info.Tier and by[info.Tier:lower()] or info.Premium and by.premium or by.default
end

local function CheckKey(ks, key, still)
	key = trimKey(key)
	Extra.KeyBans[ks], Extra.KeyFacts[ks] = nil, nil
	if key == "" then return false, "Enter a key first.", false end
	local why, down, asked, banned, lost = nil, nil, nil, nil, {}
	local function ask(where, from, fn, ...)
		local last, args = Extra.KeyLast(ks, from, key), table.pack(...)
		local function run() return table.pack(fn(table.unpack(args, 1, args.n))) end
		local ok, back = pcall(last and Extra.Within or run, 6, run)
		local good, msg, info = back, nil, nil
		if ok then good, msg, info = back[1], back[2], back[3] end
		local ban = nil
		if not ok then
			ban = type(good) == "table" and good.Ban or nil
		elseif not good then
			if type(msg) == "table" and msg.Banned then ban = msg end
			if from and from.Words and type(msg) == "string" then ban = Extra.KeyBanWords(msg) end
		end
		if last and (ban or ok and not good) then Extra.KeyLast(ks, from, key, false) end
		if ban then
			banned = Extra.KeyBanned(ks, key, ban)
			return false
		end
		if ok then
			if good then
				Extra.KeyFacts[ks] = { From = from, Info = Extra.KeyFact(from and from.Name, info) }
				Extra.KeyLast(ks, from, key, Extra.KeyFacts[ks].Info)
				return true, type(msg) == "string" and msg or nil
			end
			if type(msg) == "string" and msg ~= "" then why = why or msg end
			return false
		end
		if type(good) == "table" and good.Say then
			asked = asked or good.Say
		else
			if last then lost[#lost + 1] = { From = from, Info = last } end
			Report(where, good)
			down = "Couldn't check the key right now. Try again."
		end
		return false
	end
	if type(ks.Check) == "function" then
		local good, msg = ask("KeySystem.Check", nil, ks.Check, key)
		if good then return true, msg end
		if banned then return false, banned, false, true end
	else
		local keys = ks.Keys or ks.Key
		if type(keys) == "string" then keys = { keys } end
		for _, k in ipairs(type(keys) == "table" and keys or {}) do
			if Extra.KeySame(k, key) then
				Extra.KeyFacts[ks] = { From = nil, Info = Extra.KeyFact(nil, { Lifetime = true }) }
				return true
			end
		end
	end
	local all = Extra.KeyEntries(ks)
	if type(still) == "table" then
		all = { still }
		for _, s in ipairs(Extra.KeyEntries(ks)) do
			if s ~= still then all[#all + 1] = s end
		end
	end
	for i, s in ipairs(all) do
		if i == 1 or down or not s.Opt.Backup then
			local good, msg = ask("KeySystem (" .. s.Name .. ")", s, s.Check, s.Opt, key, still ~= nil or nil)
			if good then return true, msg end
			if banned then return false, banned, false, true end
		end
	end
	if lost[1] then
		local from = lost[1].From
		Extra.KeyFacts[ks] = { From = from, Info = Extra.KeyFact(from and from.Name, lost[1].Info) }
		return true
	end
	return false, why or asked or down or "That key isn't valid.", asked == nil and down == nil
end

Extra.KeyTries = setmetatable({}, { __mode = "k" })
function Extra.KeyLimit(ks)
	if ks.Limit == false then return nil end
	local l = type(ks.Limit) == "table" and ks.Limit or {}
	return {
		Tries = math.max(math.floor(tonumber(l.Tries) or 3), 1), Within = math.max(tonumber(l.Within) or 30, 1), Wait = math.max(tonumber(l.Wait) or 30, 1),
		Remember = l.Remember ~= false,
	}
end
function Extra.KeyTried(ks)
	local t = Extra.KeyTries[ks]
	if t then return t end
	t = { At = {}, Till = 0 }
	Extra.KeyTries[ks] = t
	local limit = Extra.KeyLimit(ks)
	if not limit or not limit.Remember then return t end
	local ok, raw = pcall(function() return readfile(Library.ConfigFolder .. "/" .. tostring(ks.SaveAs or "key") .. ".wait") end)
	local now, clock, first = os.time(), os.clock(), true
	for word in string.gmatch(ok and tostring(raw) or "", "%d+") do
		local at = tonumber(word) or 0
		if first then
			if at > now then t.Till = clock + math.min(at - now, limit.Wait) end
			first = false
		elseif at <= now and now - at <= limit.Within then
			t.At[#t.At + 1] = clock - (now - at)
		end
	end
	return t
end
function Extra.KeyWait(ks)
	if not Extra.KeyLimit(ks) then return 0 end
	return math.max(Extra.KeyTried(ks).Till - os.clock(), 0)
end
function Extra.KeyWrong(ks)
	local limit = Extra.KeyLimit(ks)
	if not limit then return end
	local t, now = Extra.KeyTried(ks), os.clock()
	local recent = { now }
	for _, at in ipairs(t.At) do
		if now - at <= limit.Within then recent[#recent + 1] = at end
	end
	t.At = recent
	if #recent >= limit.Tries then t.At, t.Till = {}, now + limit.Wait end
	if not limit.Remember then return end
	local function stamp(at) return string.format("%.0f", os.time() + math.ceil(at - now)) end
	local words = { t.Till > now and stamp(t.Till) or "0" }
	for _, at in ipairs(t.At) do words[#words + 1] = stamp(at) end
	pcall(function()
		Extra.MakeFolder()
		writefile(Library.ConfigFolder .. "/" .. tostring(ks.SaveAs or "key") .. ".wait", table.concat(words, " "))
	end)
end

function Extra.MakeFolder(folder)
	if not makefolder then return end
	local path = ""
	for part in string.gmatch(folder or Library.ConfigFolder, "[^/\\]+") do
		path = path == "" and part or path .. "/" .. part
		local there = false
		if isfolder then
			local ok, v = pcall(isfolder, path)
			there = ok and v
		end
		if not there then pcall(makefolder, path) end
	end
end

function Extra.ScriptFolder(id)
	id = tostring(id)
	local name = Extra.Clean(id):gsub("^[%.%s]+", ""):gsub("[%.%s]+$", ""):gsub("%s", " ")
	if name == id then return name end
	local h = 5381
	for i = 1, #id do h = (h * 33 + string.byte(id, i)) % 4294967296 end
	return (name ~= "" and name .. "-" or "") .. string.format("%08x", h)
end

local function keyPath(ks)
	return Library.ConfigFolder .. "/" .. tostring(ks.SaveAs or "key") .. ".key"
end
local function readSavedKey(ks)
	if ks.Save == false then return nil end
	local ok, v = pcall(function()
		if isfile and not isfile(keyPath(ks)) then return nil end
		return readfile(keyPath(ks))
	end)
	if not ok or type(v) ~= "string" then return nil end
	v = trimKey(v)
	return v ~= "" and v or nil
end
local function saveKey(ks, key)
	if ks.Save == false then return end
	pcall(function()
		Extra.MakeFolder()
		writefile(keyPath(ks), key)
	end)
end
local function forgetKey(ks)
	pcall(function()
		if delfile then delfile(keyPath(ks)) else writefile(keyPath(ks), "") end
	end)
	Extra.KeyLast(ks, nil, "", false)
end
function Extra.KeyAway(ks, s)
	local v = ks.WhenDown
	if v == nil then v = s ~= nil and s.Mine and not s.Opt.Backup end
	if not v or ks.Save == false then return 0 end
	return math.min(v == true and 86400 or Extra.ReadTime(v), 2592000)
end
function Extra.KeyLast(ks, s, key, info)
	local path, time = keyPath(ks):gsub("%.key$", "") .. ".last", info ~= false and Extra.KeyAway(ks, s) or 0
	if info == false then
		pcall(function()
			if not isfile(path) then return end
			if delfile then delfile(path) else writefile(path, "") end
		end)
	end
	if time <= 0 then return nil end
	local function seal(text)
		local by = s and s.Name .. "|" .. (s.Mine and Extra.ServerAt(s.Opt.Server) or "") or ""
		return text .. " " .. Extra.Hash("nyx-key|" .. Extra.DeviceHash() .. "|" .. key .. "|" .. by .. "|" .. text):sub(1, 16)
	end
	local now = Extra.Now()
	if info then
		local tier = info.Tier and "=" .. Extra.Escape(info.Tier) or "-"
		local text = string.format("%.0f %.0f %.0f %s %s", now, info.Expires or 0, info.Started or 0, info.Premium and "premium" or info.Lifetime and "lifetime" or "-", tier)
		pcall(function()
			Extra.MakeFolder()
			writefile(path, seal(text))
		end)
		return nil
	end
	local ok, raw = pcall(function() return isfile(path) and readfile(path) or "" end)
	raw = ok and type(raw) == "string" and raw or ""
	local text = raw:match("^(%d+ %d+ %d+ %S+ %S+) %x+$")
	if not text or seal(text) ~= raw then return nil end
	local at, ends, began, kind, tier = text:match("^(%d+) (%d+) (%d+) (%S+) (%S+)$")
	at, ends, began = tonumber(at), tonumber(ends), tonumber(began)
	if now - at > time or at - now > 300 or ends > 0 and ends <= now then return nil end
	tier = tier:sub(1, 1) == "=" and tier:sub(2):gsub("%%(%x%x)", function(h) return string.char(tonumber(h, 16)) end) or nil
	return { Premium = kind == "premium", Tier = tier, Expires = ends > 0 and ends or nil, Started = began > 0 and began or nil, Lifetime = kind == "lifetime", Down = true }
end

Extra.Trials = setmetatable({}, { __mode = "k" })
Extra.TrialPlaces = {
	server = "server", nyx = "server", service = "service", provider = "service", key = "service", keys = "service",
	device = "device", client = "device", player = "device", file = "device", ["local"] = "device", check = "check",
}
function Extra.TrialService(ks, o)
	if o.Service == nil then
		Report("KeySystem.Trial", "Keep = \"Service\" needs a Service with your trial keys, like Service = { Name = \"Junkie\", ServiceId = \"my-trial\", UserId = \"1234\" }")
		return nil
	end
	local from = {
		Service = o.Service, Link = o.Link, Appeal = ks.Appeal, BanReason = ks.BanReason, BanScreen = ks.BanScreen, OnBanned = ks.OnBanned, WhenDown = false,
	}
	local skip = { Name = true, Link = true, Backup = true, Time = true, Provider = true, OneDevice = true, OneUse = true, Keyless = true }
	local function covers(a, b)
		for k, v in pairs(a) do
			if type(k) == "string" and not skip[k] and k:sub(1, 1) ~= "_" and tostring(v) ~= tostring(b[k]) then return false end
		end
		return true
	end
	local all = Extra.KeyEntries(from)
	for _, one in ipairs(all) do
		if one.Name == "WorkInk" and one.Opt.Time == nil then one.Opt.Time = o.Time end
		for _, main in ipairs(Extra.KeyEntries(ks)) do
			local same = one.Name == main.Name and covers(one.Opt, main.Opt) and covers(main.Opt, one.Opt)
			if one.Mine and main.Mine then same = Extra.ServerAt(one.Opt.Server) == Extra.ServerAt(main.Opt.Server) end
			if same then
				Report("KeySystem.Trial", "the trial's Service is the same as your key service, so Nyx can't tell trial keys from real ones. Give it its own product, tier or link")
				return nil
			end
		end
	end
	return #all > 0 and from or nil
end
function Extra.TrialSetup(ks, log)
	if ks.Trial == nil or ks.Trial == false then return end
	local o = type(ks.Trial) == "table" and ks.Trial or { Time = ks.Trial }
	local time = math.floor(Extra.ReadTime(o.Time))
	if time < 60 then
		Report("KeySystem.Trial", "Time needs a length like \"30m\", \"2h\" or \"3d\"")
		return
	end
	if o.Premium == false and ks.Required == false then
		Report("KeySystem.Trial", "there's nothing to try with Required = false and Premium = false, because everything else is already open")
		return
	end
	local count = string.lower(tostring(o.Count or "Always"))
	if count ~= "always" and count ~= "playing" then
		Report("KeySystem.Trial", "Count = \"" .. tostring(o.Count) .. "\" isn't one of Always or Playing. Using Always")
	end
	local server = o.Server
	for _, one in ipairs(Extra.KeyEntries(ks)) do
		if server == nil and one.Mine then server = one.Opt.Server end
	end
	if server == nil and log then server = log.Server end
	local alerts = {}
	for _, v in ipairs(o.Warn == nil and { "5m", "1m" } or type(o.Warn) == "table" and o.Warn or { o.Warn or nil }) do
		local at = Extra.ReadTime(v)
		if at > 0 and at < time then alerts[#alerts + 1] = at end
	end
	local own = type(o.Check) == "function" and o.Check or nil
	local keep = o.Keep ~= nil and Extra.TrialPlaces[string.lower(tostring(o.Keep))] or nil
	if o.Keep ~= nil and not keep then
		Report("KeySystem.Trial", "Keep = \"" .. tostring(o.Keep) .. "\" isn't one of Server, Service or Device")
		return
	end
	keep = keep or own and "check" or o.Service ~= nil and "service" or server and "server" or "device"
	if keep == "server" and not server then
		Report("KeySystem.Trial", "Keep = \"Server\" needs the address of your Nyx server, like Server = \"https://your-worker.your-name.workers.dev\"")
		return
	elseif keep == "check" and not own then
		Report("KeySystem.Trial", "Keep = \"Check\" needs your own Check function")
		return
	end
	local from = nil
	if keep == "service" then
		from = Extra.TrialService(ks, o)
		if not from then return end
		if o.Auto == true then Report("KeySystem.Trial", "Auto does nothing with a key service, because people need a trial key first") end
	end
	Extra.Trials[ks] = {
		Time = time, Length = time, Check = keep == "check" and own or nil, Server = keep == "server" and Extra.ServerAt(server) or nil,
		From = from, Linker = from and Extra.KeyLinker(from) or nil, Note = nil, Name = nil, Tier = nil,
		Path = keyPath(ks):gsub("%.key$", "") .. ".trial",
		Slice = count == "playing" and (keep == "server" or keep == "device") and math.clamp(math.floor(time / 30), 60, 600) or nil,
		Premium = o.Premium ~= false, Auto = o.Auto == true and not from, Timer = o.Timer ~= false, Warn = alerts, OnEnd = o.OnEnd,
		Button = o.Button and tostring(o.Button) or "Try it free for " .. Extra.TimeText(time),
		Ended = o.Ended and tostring(o.Ended) or "Your free trial is over.",
		AfterKey = o.AfterKey == true, Mark = nil, Asking = false, State = nil, Say = nil, Ends = 0, Next = nil,
	}
end
function Extra.TrialMark(t, set)
	local path = t.Path:gsub("%.trial$", "") .. ".keyed"
	if set == nil then
		if t.Mark == nil then
			local ok, raw = pcall(function() return isfile(path) and readfile(path) or "" end)
			raw = ok and tostring(raw) or ""
			t.Mark = raw == "2" and "2" or raw ~= "" and "1" or false
		end
		return t.Mark or nil
	end
	t.Mark = set
	pcall(function()
		if set then
			Extra.MakeFolder()
			writefile(path, set)
		elseif isfile(path) then
			if delfile then delfile(path) else writefile(path, "") end
		end
	end)
	return set or nil
end
function Extra.TrialKeyed(win, ks)
	local t = Extra.Trials[ks]
	if not t or t.AfterKey then return end
	local mark = Extra.TrialMark(t) or Extra.TrialMark(t, "1")
	t.State, t.Ends, t.Next = "used", 0, nil
	if t.Server and not t.Check and mark == "1" then
		Spawn(function()
			Extra.TrialAsk(ks, false, true)
			win:_shut()
		end)
	end
end
function Extra.TrialFile(t, start, look)
	local function seal(text)
		return text .. " " .. Extra.Hash("nyx-trial|" .. Extra.DeviceHash() .. "|" .. text):sub(1, 16)
	end
	local ok, raw = pcall(function() return isfile(t.Path) and readfile(t.Path) or nil end)
	raw = ok and type(raw) == "string" and raw or nil
	local now = os.time()
	local began, used, paid, changed = now, 0, now, false
	if raw then
		local text = raw:match("^(%d+ %d+ %d+) %x+$")
		if not text or seal(text) ~= raw then return { started = true, left = 0 } end
		local a, b, c = text:match("^(%d+) (%d+) (%d+)$")
		began, used, paid = tonumber(a), tonumber(b), tonumber(c)
	elseif start then
		changed = true
	else
		return { started = false }
	end
	if t.Slice and not look and paid <= now and used < t.Time then
		local take = math.min(t.Slice, t.Time - used)
		used, paid, changed = used + take, now + take, true
	end
	if changed then
		local text = seal(string.format("%.0f %.0f %.0f", began, used, paid))
		local saved, same = pcall(function()
			Extra.MakeFolder()
			writefile(t.Path, text)
			return isfile(t.Path) and readfile(t.Path) == text
		end)
		if not saved or not same then Extra.KeySay("Your executor can't save files, so the free trial doesn't work on it.") end
	end
	return { started = true, age = now - began, used = used, paid = math.max(paid - now, 0) }
end
function Extra.TrialNote(t, key)
	local function seal(text)
		return text .. " " .. Extra.Hash("nyx-trial-key|" .. Extra.DeviceHash() .. "|" .. text):sub(1, 16)
	end
	if key then
		local note = { Key = key, Began = os.time(), Kept = false }
		local hex = key:gsub(".", function(c) return string.format("%02x", string.byte(c)) end)
		local text = seal(string.format("key %s %.0f", hex, note.Began))
		local ok, same = pcall(function()
			Extra.MakeFolder()
			writefile(t.Path, text)
			return isfile(t.Path) and readfile(t.Path) == text
		end)
		note.Kept = ok and same == true
		t.Note = note
	elseif t.Note == nil then
		local ok, raw = pcall(function() return isfile(t.Path) and readfile(t.Path) or "" end)
		raw = ok and tostring(raw) or ""
		t.Note = false
		if raw ~= "" then
			local text = raw:match("^(key %x+ %d+) %x+$")
			local hex, began = tostring(text):match("^key (%x+) (%d+)$")
			local good = text ~= nil and seal(text) == raw and #hex % 2 == 0
			t.Note = {
				Key = good and hex:gsub("%x%x", function(c) return string.char(tonumber(c, 16) or 0) end) or "",
				Began = good and tonumber(began) or 0, Kept = true,
			}
		end
	end
	return t.Note or nil
end
function Extra.TrialKey(ks, key)
	local t = Extra.Trials[ks]
	key = trimKey(key)
	if not t or not t.From or key == "" then return nil, nil, false end
	local good, msg, wrong = CheckKey(t.From, key)
	if Extra.KeyBans[t.From] then
		Extra.KeyBans[ks] = Extra.KeyBans[t.From]
		t.State, t.Say = "down", msg
		return false, msg, false
	end
	if not good then return nil, msg, not wrong end
	if not t.AfterKey and Extra.TrialMark(t) then return false, "The free trial is only for people who never had a key.", false end
	local note = Extra.TrialNote(t)
	if note and note.Key ~= key then
		return false, t.State == "over" and t.Ended .. " You only get one." or "You already have a trial key. Use that one.", false
	end
	note = note or Extra.TrialNote(t, key)
	local info, sync = Extra.KeyFacts[t.From].Info, Extra.KeySyncs[ks]
	if sync and not info.Expires then
		local got = Extra.KeySyncGet(sync, key, info.Service)
		if got and got.Ends then info.Expires, info.Started = got.Ends, got.Began end
	end
	if not info.Expires and not note.Kept then
		return false, "Your executor can't save files, so the free trial doesn't work on it.", false
	end
	local left = info.Expires and info.Expires - Extra.Now() or t.Length - math.max(os.time() - note.Began, 0)
	t.Name, t.Tier, t.Say = info.Service, info.Tier, nil
	t.Time = math.max(info.Expires and info.Started and info.Expires - info.Started or t.Length, left)
	t.State = left > 0 and "on" or "over"
	t.Ends = os.clock() + math.max(left, 0)
	if left > 0 then return true, nil, false end
	return false, t.Ended, false
end
function Extra.TrialAsk(ks, start, look)
	local t = Extra.Trials[ks]
	local mark = not t.AfterKey and Extra.TrialMark(t) or nil
	local far, slice = t.Server and not t.Check, not look and t.Slice or nil
	if mark and not far then
		t.State, t.Say = "used", nil
		return false
	end
	if t.From then
		local note = Extra.TrialNote(t)
		if not note or note.Key == "" then
			t.State, t.Say = note and "over" or "new", nil
			return false
		end
		local on, say, down = Extra.TrialKey(ks, note.Key)
		if on == nil then t.State, t.Say = down and "down" or "over", down and say or nil end
		return on == true
	end
	start = start and not mark
	local ok, back = pcall(function()
		if t.Check then
			local left = Extra.Within(20, t.Check, start == true, Extra.DeviceHash())
			return { started = left ~= nil, left = tonumber(left) or 0 }
		elseif not t.Server then
			return Extra.TrialFile(t, start, look)
		end
		local data, code = Extra.SeekTable(t.Server .. "/trial", {
			user = string.format("%.0f", LocalPlayer.UserId), name = LocalPlayer.Name, device = Extra.DeviceHash(),
			start = start or nil, slice = slice, total = slice and t.Time or nil,
			keyed = mark == "1" or nil, after = t.AfterKey or nil,
		})
		if code == 404 then error("this server doesn't know free trials yet. Put the newest server.js on it", 0) end
		if type(data.ok) ~= "boolean" then error("Server isn't the address of a Nyx server", 0) end
		if Extra.Log and Extra.Log.Server == t.Server and (data.ok or data.blocked == true) then
			data.look = true
			Extra.LogAnswer(Extra.Log, data)
		end
		if data.blocked == true then
			local why = data.reason or data.message
			Extra.KeyBan(nil, why ~= "You can't use this script." and why or nil, data.left)
		end
		if not data.ok then error(tostring(data.message), 0) end
		return data
	end)
	t.Say = nil
	if ok and far and not t.AfterKey then
		if back.keyed == true then
			mark = mark == "2" and mark or Extra.TrialMark(t, "2")
		elseif back.keyed == false and mark == "2" then
			mark = Extra.TrialMark(t, false)
		end
	end
	if mark and not (type(back) == "table" and back.Ban) then
		t.State = "used"
		return false
	end
	if ok and start and back.started ~= true then ok, back = false, "the trial wasn't started" end
	if not ok then
		t.State = "down"
		if type(back) == "table" and back.Ban then
			t.Say = Extra.KeyBanned(ks, nil, back.Ban)
		elseif type(back) == "table" and back.Say then
			t.Say = back.Say
		else
			Report("KeySystem.Trial", back, far)
		end
		return false
	end
	if back.started ~= true then
		t.State = "new"
		return false
	end
	local paid = tonumber(back.paid) or 0
	local left = back.left or t.Slice and t.Time - (tonumber(back.used) or t.Time) + paid or t.Time - (tonumber(back.age) or t.Time)
	if not t.Check then left = math.min(left, t.Time) end
	t.State = left > 0 and "on" or "over"
	t.Ends = os.clock() + math.max(left, 0)
	t.Next = t.Slice and os.clock() + paid + 1 or nil
	return left > 0
end
function Extra.TrialRun(win, ks, t)
	local told, asking, last = false, false, t.Ends - os.clock()
	while win._trial == t and not win.Destroyed do
		local now = os.clock()
		local left = t.Ends - now
		if left <= 0 and Extra.KeySyncLast(win, ks) then left = t.Ends - os.clock() end
		if left <= 0 or win._trial ~= t or win.Destroyed then break end
		if win._timePill and t.Timer then
			win._timePill:Set(t, Extra.ClockText(left), left <= math.min(60, t.Time * 0.1) and "Danger" or left <= math.min(300, t.Time * 0.25) and "Warning" or "Accent", "timer", "Free trial: " .. Extra.ClockText(left))
		end
		if not told and win.Visible and not win._gated then
			told = true
			Library:Notify({ Title = "Free trial", Content = "You have `" .. Extra.TimeText(left):lower() .. "` left.", Icon = "timer", Duration = 6 })
		end
		local due = nil
		for _, at in ipairs(t.Warn) do
			if last > at and left <= at and at < (due or math.huge) then due = at end
		end
		if due then
			Library:Notify({
				Title = "Free trial", Content = "`" .. Extra.TimeText(due) .. "` left. Enter a key to keep going.",
				Type = "warning", Icon = "timer", Duration = 8,
			})
		end
		last = left
		if t.Next and now >= t.Next and not asking then
			asking, t.Next = true, now + 60
			Spawn(function()
				Extra.TrialAsk(ks, true)
				asking = false
				win:_shut()
			end)
		end
		task.wait(math.min(left, 0.25))
	end
	if win.Destroyed then return end
	local over = win._trial == t
	if over then
		t.State = "over"
		win:_lockAgain(t)
	end
	if win._timePill then win._timePill:Hide(t) end
	if over and type(t.OnEnd) == "function" then Spawn(t.OnEnd) end
end

function Extra.KeyTimeRun(win, ks)
	local mine, o = {}, win._keyTime
	win._keyTimeLoop = mine
	if not o then return end
	local function alive() return win._keyTimeLoop == mine and win.KeyValid and not win._trial and not win.Destroyed end
	local function remind(at)
		Library:Notify({ Title = "Your key", Content = "`" .. Extra.TimeText(at):lower() .. "` left.", Type = "warning", Icon = "timer", Duration = 7 })
	end
	local told, ended, again, last = false, false, 0, nil
	local till = os.clock() + 4
	while alive() and win._syncing and os.clock() < till do task.wait(0.1) end
	while alive() do
		local state, left, total = Extra.KeyClock(win)
		local pill = win._timePill
		if pill and o.Title then
			local words, long, glyph, tone = nil, nil, "timer", o.Color or "Success"
			if state == "Left" then
				words = o.Date and Extra.DateText(win.KeyInfo.Expires, true) or Extra.ClockText(left)
				long, tone, glyph = (o.Date and "Key ends " or "Key: ") .. words .. (o.Date and "" or " left"), Extra.KeyTone(left, total) or tone, o.Date and "calendar" or "timer"
			elseif state == "Over" then
				words, long, tone = "Ended", "Your key has ended", "Danger"
			elseif state == "Lifetime" and o.Lifetime then
				words, long, glyph = o.Lifetime, "Key: " .. o.Lifetime, "infinity"
			elseif state == "Active" and o.Active then
				words, long, glyph = o.Active, "Key: " .. o.Active, "key"
			end
			if words then pill:Set(mine, words, tone, o.Icon or glyph, long) else pill:Hide(mine) end
		end
		if state == "Left" then
			ended = false
			if win.Visible and not win._gated then
				local due = nil
				for _, at in ipairs(o.Warn) do
					if not due and left <= at and (last == nil or last > at) then due = at end
				end
				if due then remind(told and due or left) end
				told, last = true, left
			end
		elseif state == "Over" and os.clock() >= again and not Extra.KeySyncLast(win, ks) then
			if not alive() then break end
			local good, wait = false, false
			if o.Lock then
				local key = win.Key
				if key then good = CheckKey(ks, key) else good = Extra.KeyAllowed(ks) or Extra.KeyKeyless(ks) end
				if not alive() then break end
				if good then
					local info = Extra.KeyFacts[ks] and Extra.KeyFacts[ks].Info or Extra.KeyFact()
					Extra.KeyEnds(ks, key, info)
					if not alive() then break end
					win.KeyInfo = info
					wait = Extra.KeyClock(win) == "Over" and ks.Expires == nil
					good = wait or Extra.KeyClock(win) ~= "Over"
				elseif win:_shut() then
					break
				end
			end
			again = os.clock() + 300
			if not good and not ended then
				ended = true
				if o.Lock then
					win._keyOver = o.Ended
					win:_lockAgain({ Ended = o.Ended, Key = true })
				else
					Library:Notify({ Title = "Key ended", Content = "You'll need a new one the next time you start this.", Type = "warning", Icon = "timer", Duration = 8 })
				end
				if type(o.OnEnd) == "function" then Spawn(o.OnEnd) end
			end
		end
		task.wait(0.25)
	end
	if win._timePill then win._timePill:Hide(mine) end
end

function Extra.KeyPollSetup(v, quiet)
	if v == nil or v == false then return nil end
	local function report(text)
		if not quiet then Report("KeySystem Recheck", text) end
	end
	local function span(x)
		if type(x) == "number" then return x end
		return Extra.ReadTime(x)
	end
	if v ~= true and type(v) ~= "string" and type(v) ~= "number" and type(v) ~= "table" then
		report("needs true, a time like \"5m\" or a table, got " .. type(v))
		return nil
	end
	local o = type(v) == "table" and v or { Every = v ~= true and v or nil }
	local every = o.Every == nil and 300 or span(o.Every)
	if every <= 0 then
		report("Every needs a time like \"5m\", got " .. tostring(o.Every) .. ". Using 5m")
		every = 300
	elseif every < 60 then
		report("Every can't be shorter than a minute. Using 1m")
		every = 60
	end
	local action = tostring(o.Action or "Lock"):lower()
	if action ~= "lock" and action ~= "close" and action ~= "notify" then
		report("Action = \"" .. tostring(o.Action) .. "\" isn't one of Lock, Close or Notify. Using Lock")
		action = "lock"
	end
	return {
		Every = every, Action = action, Grace = o.Grace and math.max(span(o.Grace), 0) or 0, MaxDown = o.MaxDown and math.max(span(o.MaxDown), every) or nil,
		Expired = o.Expired ~= false, Check = type(o.Check) == "function" and o.Check or nil, OnFail = o.OnFail, OnCheck = o.OnCheck,
	}
end
function Extra.KeyPollMine(win, log)
	local from = win and win._keyFrom or nil
	if not from or not win._recheck or win._recheck.Check or not win.KeyValid or win._trial or not from.Mine then return nil end
	return Extra.ServerAt(from.Opt.Server) == log.Server and win.Key or nil
end
function Extra.KeyPollHeard(win, log, back, wait)
	if not Extra.KeyPollMine(win, log) then return end
	log.KeyNext = os.clock() + wait + 120
	if back.ok == true then
		local ends, lasts = tonumber(back["until"]), tonumber(back.lasts)
		Extra.KeyPollNews(win, win.KeySystem, Extra.KeyFact(win._keyFrom.Name, {
			Expires = ends, Started = ends and lasts and lasts > 0 and ends - lasts or nil, Lifetime = not ends, Tier = type(back.from) == "string" and back.from or nil,
		}))
	elseif back.ok == false then
		win._pollNow = true
	end
end
function Extra.KeyPollNews(win, ks, info)
	local old, real = win.KeyInfo, Extra.KeyTimes[ks]
	if not old or info.Down or info.Service ~= old.Service then return end
	if real and win._keyFrom and win._keyFrom.Mine then real.Ends, real.Began, real.Life = info.Expires, info.Started, info.Lifetime end
	if ks.Expires ~= nil or real then
		local key = win.Key
		Extra.KeyEnds(ks, key, info)
		if win.Key ~= key or not win.KeyValid or win.Destroyed then return end
	end
	win:_keyNews(info)
end
function Extra.KeyPollCan(win, ks, o)
	local t = win._trial
	if t then return t.From ~= nil or t.Server ~= nil or t.Check ~= nil end
	if not win.KeyValid then return false end
	if o.Check or win.KeyInfo and win.KeyInfo.Expires then return true end
	if win.Key then return win._keyFrom ~= nil or type(ks.Check) == "function" end
	return win.KeyInfo ~= nil and win.KeyInfo.Keyless == true
end
function Extra.KeyPollAsk(win, ks, o)
	local t, key = win._trial, win.Key
	local GONE = "This key doesn't work anymore."
	local function told(good, msg, wrong, banned)
		if Extra.KeyBans[ks] then return "Banned", msg end
		if good then return "Good", nil end
		if not wrong and not banned then return "Down", msg end
		return "Bad", msg ~= nil and msg ~= "That key isn't valid." and msg or GONE
	end
	if o.Check then
		local ok, good, msg = pcall(Extra.Within, 20, function()
			local a, b = o.Check(key, win.KeyInfo)
			return { a, b }
		end)
		if not ok then
			Report("KeySystem.Recheck.Check", good)
			return "Down", nil
		end
		good, msg = good[1], good[2]
		if type(msg) == "table" and msg.Banned then
			return told(false, Extra.KeyBanned(ks, key, msg), false, true)
		end
		if good == nil then return "Down", nil end
		return told(good == true, type(msg) == "string" and msg or nil, true)
	end
	if t and t.From then
		local note = Extra.TrialNote(t)
		local good, msg, wrong, banned = CheckKey(t.From, note and note.Key or "", true)
		Extra.KeyBans[ks] = Extra.KeyBans[t.From] or Extra.KeyBans[ks]
		return told(good, msg, wrong, banned)
	elseif t then
		if t.Slice or win._log and win._log.Online and win._log.Server == t.Server then return "Good", nil end
		Extra.TrialAsk(ks, false, true)
		if Extra.KeyBans[ks] or win._log and win._log.Blocked then return "Banned", t.Say end
		return t.State == "down" and "Down" or "Good", nil
	elseif not key then
		for _, s in ipairs(Extra.KeyEntries(ks)) do
			if s.Free then
				local ok, good = pcall(s.Free, s.Opt)
				if not ok and type(good) == "table" and good.Ban then return told(false, Extra.KeyBanned(ks, nil, good.Ban), false, true) end
				if not ok then return "Down", nil end
			end
		end
		return "Good", nil
	end
	local good, msg, wrong, banned = CheckKey(ks, key, win._keyFrom or true)
	if win._log and win._log.Blocked then return "Banned", msg end
	local info = good and Extra.KeyFacts[ks] and Extra.KeyFacts[ks].Info or nil
	if info and info.Down then return "Down", nil end
	if info and win.Key == key and win.KeyValid then Extra.KeyPollNews(win, ks, info) end
	if good and ks.Expires ~= nil and Extra.KeyClock(win) == "Over" then return "Bad", "This key has expired." end
	return told(good, msg, wrong, banned)
end
function Extra.KeyPollFail(win, ks, o, say, alive)
	local key = win.Key
	if win._pollTold == say then return end
	if type(o.OnFail) == "function" then
		local ok, keep = pcall(o.OnFail, say, key)
		if not ok then Report("KeySystem.Recheck.OnFail", keep) end
		if ok and keep == false then
			win._pollTold = say
			return
		end
		if not alive() then return end
	end
	if o.Action == "notify" then
		win._pollTold = say
		Library:Notify({ Title = "Your key", Content = say, Type = "warning", Icon = "key", Duration = 8 })
		return
	end
	if o.Grace > 0 then
		Library:Notify({
			Title = "Your key", Content = say .. " This " .. (o.Action == "close" and "closes" or "locks") .. " in `" .. Extra.ClockText(o.Grace) .. "`.",
			Type = "warning", Icon = "key", Duration = math.min(o.Grace, 12),
		})
		task.wait(o.Grace)
		if not alive() then return end
		local state = Extra.KeyPollAsk(win, ks, o)
		if not alive() or state == "Good" then return end
	end
	if o.Action == "close" then
		Library:Notify({ Title = tostring(win.Title), Content = say, Type = "warning", Icon = "key", Duration = 8 })
		win:Destroy()
	elseif win._trial then
		win._trial.Ends = os.clock()
	else
		win._keyOver = say
		win:_lockAgain({ Ended = say, Key = true })
	end
end
function Extra.KeyPollTurn(win, ks, o)
	while win._polling do task.wait(0.1) end
	local key, trial = win.Key, win._trial
	local function alive()
		return not win.Destroyed and not Extra.Stopped and win.Key == key and win._trial == trial and (win.KeyValid or trial ~= nil)
	end
	if not alive() then return "None" end
	win._polling = true
	local ok, state, say = pcall(function()
		local state, say = Extra.KeyPollAsk(win, ks, o)
		if state == "Bad" and alive() then
			task.wait(10)
			if alive() then state, say = Extra.KeyPollAsk(win, ks, o) end
		end
		return state, say
	end)
	win._polling = false
	if not ok then
		Report("KeySystem.Recheck", state)
		state, say = "Down", nil
	end
	if not alive() then return "None" end
	if state == "Bad" and not o.Expired and (Extra.KeyClock(win) == "Over" or say == "This key has expired.") then state = "Good" end
	if type(o.OnCheck) == "function" then Spawn(o.OnCheck, state, win.KeyInfo) end
	if state == "Banned" then
		Extra.KeyBanNote(ks, true)
		win:_shut()
	elseif state == "Bad" then
		Extra.KeyPollFail(win, ks, o, say, alive)
	elseif state == "Good" then
		win._pollTold = nil
	end
	return state
end
function Extra.KeyPollRun(win, ks)
	local o, mine = win._recheck, {}
	win._pollLoop, win._pollNow, win._pollTold = mine, false, nil
	if not o or not Extra.KeyPollCan(win, ks, o) then return end
	local function alive() return win._pollLoop == mine and not win.Destroyed and not Extra.Stopped and (win.KeyValid or win._trial ~= nil) end
	local wait, lost, past = o.Every, nil, nil
	while alive() do
		local due = os.clock() + wait * (0.85 + math.random() * 0.3)
		while alive() and os.clock() < due and not win._pollNow do
			local ends = o.Expired and not win._trial and win.KeyInfo and win.KeyInfo.Expires or nil
			if ends and ends ~= past and Extra.KeyClock(win) == "Over" then
				past = ends
				break
			end
			task.wait(1)
		end
		if not alive() then return end
		local log, state = win._log, nil
		if not win._pollNow and log and log.KeyNext and os.clock() < log.KeyNext and (o.Every >= 240 or log.KeyNext - os.clock() > 420) and Extra.KeyClock(win) ~= "Over" then
			state = "Good"
		else
			win._pollNow = false
			if win._keyFrom then win._keyFrom.Opt._every = math.floor(wait) end
			state = Extra.KeyPollTurn(win, ks, o)
		end
		if not alive() then return end
		if state == "Down" then
			lost = lost or os.clock()
			wait = math.min(wait * 2, math.max(o.Every, 1800), o.MaxDown and math.max(o.MaxDown / 2, 60) or 1800)
			if o.MaxDown and os.clock() - lost >= o.MaxDown then Extra.KeyPollFail(win, ks, o, "Your key couldn't be checked for too long.", alive) end
		else
			lost, wait = nil, o.Every
			if win._keyFrom then wait = math.max(wait, tonumber(win._keyFrom.Opt._wait) or 0) end
		end
	end
end
Extra.KeyTimes = setmetatable({}, { __mode = "k" })
Extra.KeySyncs = setmetatable({}, { __mode = "k" })
function Extra.KeySyncSetup(ks, log)
	local v = ks.TimeSync
	if v == false then return end
	if v ~= nil and v ~= true and type(v) ~= "string" and type(v) ~= "number" and type(v) ~= "table" then
		Report("KeySystem.TimeSync", "needs true, false, a time like \"5m\" or a table, got " .. type(v))
		return
	end
	local o = type(v) == "table" and v or { Every = v ~= true and v or nil }
	local every = o.Every == nil and 300 or type(o.Every) == "number" and o.Every or Extra.ReadTime(o.Every)
	if every <= 0 then
		Report("KeySystem.TimeSync", "Every needs a time like \"5m\", got " .. tostring(o.Every) .. ". Using 5m")
		every = 300
	elseif every < 60 then
		Report("KeySystem.TimeSync", "Every can't be shorter than a minute. Using 1m")
		every = 60
	end
	local server = o.Server
	for _, one in ipairs(Extra.KeyEntries(ks)) do
		if server == nil and one.Mine then server = one.Opt.Server end
	end
	if server == nil and log then server = log.Server end
	if server == nil and type(ks.Trial) == "table" then server = ks.Trial.Server end
	if server == nil and (v == nil or type(ks.Expires) ~= "function") then
		if v ~= nil then Report("KeySystem.TimeSync", "needs the address of your Nyx server, like Server = \"https://your-worker.your-name.workers.dev\"") end
		return
	end
	Extra.KeySyncs[ks] = {
		Server = server and Extra.ServerAt(server) or nil, Every = every, Asked = v ~= nil, Service = o.Service and tostring(o.Service) or nil, Names = o.Names ~= false,
		OnChange = type(o.OnChange) == "function" and o.OnChange or nil, Wait = 0, Dead = false, Told = false,
	}
end
Extra.KeySyncFor = {
	nyx = true, linkvertise = true, lootlabs = true, junkie = true, keyauth = true, luarmor = true, keygen = true, keyforge = true,
	polar = true, lemonsqueezy = true, licensegate = true, gumroad = true,
}
function Extra.KeySyncGet(o, key, service)
	if not o.Server or o.Dead then return nil end
	if not o.Asked and not Extra.KeySyncFor[string.lower(service or "")] then return nil end
	local function tell(why)
		if o.Told or not o.Asked then return end
		o.Told = true
		Report("KeySystem.TimeSync", why, true)
	end
	local ok, back, code = pcall(Extra.Within, 8, function()
		local data, status = Extra.SeekTable(o.Server .. "/time", {
			key = key, user = string.format("%.0f", LocalPlayer.UserId), name = o.Names and LocalPlayer.Name or nil,
			device = o.Names and Extra.DeviceHash() or nil, who = o.Names, service = o.Service or service, every = math.floor(math.max(o.Every, o.Wait)),
		})
		return { data, status }
	end)
	if not ok then
		if type(back) ~= "table" then tell(back) end
		return nil
	end
	back, code = back[1], back[2]
	if code == 404 then
		o.Dead = true
		tell("this server can't look up key times yet. Put the newest server.js on it")
		return nil
	end
	o.Wait = tonumber(back.wait) or 0
	if back.off == true then
		tell("your server isn't connected to " .. (o.Service or service or "your key service") .. ", so it can't look up its keys. Connect it on the server's page or in the Nyx app")
	end
	if back.found ~= true then return nil end
	local ends, began = tonumber(back["until"]), tonumber(back.since)
	if ends and ends > 0 then return { Key = key, Ends = ends, Began = began and began > 0 and began < ends and began or nil, Life = false } end
	return back.forever == true and { Key = key, Ends = nil, Began = nil, Life = true } or nil
end
function Extra.KeySyncTurn(win, ks)
	local o, t, key, from = win._sync, win._trial, win.Key, win._keyFrom
	if not o or win.Destroyed then return false end
	if t then
		local note = t.From and Extra.TrialNote(t) or nil
		if not note or note.Key == "" then return false end
		local got = Extra.KeySyncGet(o, note.Key, t.Name)
		if not got or not got.Ends or win._trial ~= t or win.Destroyed then return false end
		local left = math.max(got.Ends - Extra.Now(), 0)
		t.Time = got.Began and got.Ends - got.Began or math.max(t.Time, left)
		t.Ends = os.clock() + left
		if win.KeyInfo then win.KeyInfo.Expires, win.KeyInfo.Started = got.Ends, got.Began end
		return true
	end
	if not key or not win.KeyValid then return false end
	local got = Extra.KeySyncGet(o, key, from and from.Name or nil)
	local old = win.KeyInfo
	if win.Key ~= key or not win.KeyValid or win.Destroyed or not old then return false end
	if got then Extra.KeyTimes[ks] = got elseif not o.Asked or type(ks.Expires) ~= "function" then return false end
	local info = {}
	for k, x in pairs(old) do info[k] = x end
	Extra.KeyEnds(ks, key, info)
	if win.Key ~= key or not win.KeyValid or win.Destroyed or win.KeyInfo ~= old then return false end
	win:_keyNews(info)
	if o.OnChange and (info.Lifetime ~= old.Lifetime or math.abs((info.Expires or 0) - (old.Expires or 0)) > 1) then Spawn(o.OnChange, info, old) end
	return true
end
function Extra.KeySyncLast(win, ks)
	local o, t = win._sync, win._trial
	if not o or o.Dead or t and not t.From then return false end
	Extra.KeySyncTurn(win, ks)
	if win._trial then return win._trial.Ends > os.clock() end
	return win.KeyValid and Extra.KeyClock(win) ~= "Over"
end
function Extra.KeySyncRun(win, ks)
	local o, mine = win._sync, {}
	win._syncLoop, win._syncing = mine, false
	if not o or o.Dead then return end
	local t, from, check = win._trial, win._keyFrom, win._recheck
	if t and not t.From or not t and win.Key == nil then return end
	local fresh = not t and from ~= nil and from.Mine and ks.Expires == nil and not (win.KeyInfo and win.KeyInfo.Down)
	if fresh and check and not check.Check and check.Every <= o.Every then return end
	local function alive() return win._syncLoop == mine and not win.Destroyed and not Extra.Stopped and (win.KeyValid or win._trial ~= nil) end
	if not fresh and not t then
		win._syncing = true
		Extra.KeySyncTurn(win, ks)
		if win._syncLoop == mine then win._syncing = false end
	end
	while alive() and not o.Dead do
		local due = os.clock() + math.max(o.Every, o.Wait) * (0.9 + math.random() * 0.2)
		while alive() and (os.clock() < due or not (o.Asked or win._keyTime or win._timeRow or t)) do task.wait(1) end
		if alive() then Extra.KeySyncTurn(win, ks) end
	end
end

local function KeyButton(parent, text, primary, size, order)
	local b = New("TextButton", {
		Text = "", Size = size, LayoutOrder = order or 0, BackgroundTransparency = primary and 1 or 0,
		Bind = { BackgroundColor3 = "Element" }, Parent = parent,
	})
	Corner(b, 10)
	if primary then
		local fill = New("Frame", { Size = UDim2.fromScale(1, 1), BackgroundColor3 = WHITE, Parent = b })
		NonInteract(fill)
		Corner(fill, 10)
		AccentGradient(fill, 0)
	else
		New("UIStroke", { Thickness = 1, Transparency = 0.3, ApplyStrokeMode = Enum.ApplyStrokeMode.Border, Bind = { Color = "Stroke" }, Parent = b })
	end
	local tint = New("Frame", { Size = UDim2.fromScale(1, 1), BackgroundColor3 = WHITE, BackgroundTransparency = 1, ZIndex = 2, Parent = b })
	NonInteract(tint)
	Corner(tint, 10)
	local lbl = New("TextLabel", {
		Text = text, FontFace = primary and Fonts.Bold or Fonts.Medium, TextSize = 13, Size = UDim2.fromScale(1, 1), ZIndex = 2,
		TextColor3 = primary and WHITE or nil, Parent = b,
	})
	if primary then react(lbl, function() Snap(lbl, { TextColor3 = Palette.Ink() }) end) else Extra.Words(lbl, "Buttons", "Text") end
	OnHover(b, function() Spring(tint, { BackgroundColor3 = WHITE, BackgroundTransparency = 0.92 }, Presets.Smooth) end,
		function() Spring(tint, { BackgroundColor3 = WHITE, BackgroundTransparency = 1 }, Presets.Gentle) end)
	b.MouseButton1Down:Connect(Guard(function() Spring(tint, { BackgroundColor3 = BLACK, BackgroundTransparency = 0.86 }, Presets.Fast) end))
	b.MouseButton1Up:Connect(Guard(function() Spring(tint, { BackgroundColor3 = WHITE, BackgroundTransparency = 0.92 }, Presets.Smooth) end))
	return b, lbl
end

local function copyText(s)
	local copy = setclipboard or toclipboard or (syn and syn.write_clipboard)
	return copy ~= nil and pcall(copy, tostring(s))
end

local placeName
local function fetchPlaceName()
	if placeName then return placeName end
	local market = game:GetService("MarketplaceService")
	for _, method in ipairs({ "GetProductInfoAsync", "GetProductInfo" }) do
		local ok, info = pcall(function() return market[method](market, game.PlaceId) end)
		if ok and type(info) == "table" and type(info.Name) == "string" and info.Name ~= "" then
			placeName = info.Name
			return placeName
		end
	end
	return nil
end

Extra.PlaceName = fetchPlaceName

local function maskKey(k)
	k = tostring(k or "")
	local show = math.min(4, math.floor(#k / 3))
	return string.sub(k, 1, show) .. string.rep("\226\128\162", math.clamp(#k - show, 4, 12))
end

local function PanelShell(parent, win, onClose, floating, maxW, tone)
	local glow = floating and Glow(parent, 620, tone or "Accent", 0.14, 26)
	local card = New("TextButton", {
		Text = "", Size = UDim2.new(1, -40, 0, 0), AutomaticSize = Enum.AutomaticSize.Y,
		AnchorPoint = Vector2.new(0.5, 0.5), Position = UDim2.fromScale(0.5, 0.5), BackgroundTransparency = 0,
		Bind = { BackgroundColor3 = "Surface" }, Parent = parent,
	})
	New("UISizeConstraint", { MaxSize = Vector2.new(maxW or 340, 10000), Parent = card })
	local glows, glowFrames
	if floating then
		glowFrames = { glow }
		glows = GroupFade(glowFrames)
		glows.A = 1
	end
	Corner(card, 18)
	Shade(card, 0.22)
	local rim = New("UIStroke", {
		Thickness = floating and 1.25 or 1, Transparency = 0, Color = WHITE, ApplyStrokeMode = Enum.ApplyStrokeMode.Border, Parent = card,
	})
	local rimG = New("UIGradient", {
		Rotation = 35, Transparency = NumberSequence.new(floating
			and { nkp(0, 0.1), nkp(0.12, 0.55), nkp(0.3, 0.86), nkp(0.7, 0.86), nkp(0.88, 0.55), nkp(1, 0.1) }
			or { nkp(0, 0.15), nkp(0.5, 0.82), nkp(1, 0.45) }),
		Parent = rim,
	})
	if tone then
		react(card, function()
			local c = Theme[tone]
			rimG.Color = ColorSequence.new({ ckp(0, c), ckp(0.5, c:Lerp(WHITE, 0.25)), ckp(1, c) })
		end)
	else
		Palette.Paint(rimG, not floating and 0.3 or nil, nil, floating)
	end
	if floating then
		local spin
		spin = function(dt)
			if not card.Parent then Tickers[spin] = nil; return end
			if Settings.Effects.Comet and not Settings.ReduceMotion then rimG.Rotation = (rimG.Rotation + dt * 28) % 360 end
		end
		Tickers[spin] = true
	end
	Pad(card, 20, 14, 20, 18)
	List(card, 10).HorizontalAlignment = Enum.HorizontalAlignment.Center
	local scale = New("UIScale", { Parent = card })

	local fitS, closing = 1, false
	local function refit(instant)
		if closing or not card.Parent then return end
		local tall = parent.AbsoluteSize.Y
		local share = floating and win and win._fill and tonumber(win._fill[2]) or 1
		local room = math.min(tall - 24, tall * share)
		local natural = card.AbsoluteSize.Y / math.max(scale.Scale, 0.01)
		if room < 60 or natural < 60 then return end
		local s = math.min(1, room / natural)
		if math.abs(s - fitS) <= 0.01 then return end
		fitS = s
		if instant == true then Snap(scale, { Scale = fitS }) else Spring(scale, { Scale = fitS }, Presets.Smooth) end
	end
	local function refitSoon()
		Spawn(function()
			for _ = 1, 30 do
				RunService.Heartbeat:Wait()
				if card.AbsoluteSize.Y >= 60 then break end
			end
			refit()
		end)
	end

	local bar = New("Frame", { Size = UDim2.new(1, 0, 0, 22), BackgroundTransparency = 1, LayoutOrder = 0, Parent = card })
	local brand = New("Frame", { Size = UDim2.new(1, -34, 1, 0), BackgroundTransparency = 1, Parent = bar })
	local brandLay = List(brand, 8, true)
	brandLay.VerticalAlignment = Enum.VerticalAlignment.Center
	local brandDot = New("Frame", { Size = UDim2.fromOffset(6, 6), BackgroundColor3 = WHITE, LayoutOrder = 1, Parent = brand })
	Corner(brandDot, "full")
	AccentGradient(brandDot, 45)
	local brandName = New("TextLabel", {
		Text = string.upper(tostring(win.Title or "Nyx")), FontFace = Fonts.Bold, TextSize = 12, AutomaticSize = Enum.AutomaticSize.X,
		Size = UDim2.fromScale(0, 1), TextTruncate = Enum.TextTruncate.AtEnd, LayoutOrder = 2, Parent = brand,
	})
	New("UISizeConstraint", { MaxSize = Vector2.new(190, 22), Parent = brandName })
	Clip(brandName, 190)
	New("TextLabel", {
		Text = "v" .. Library.Version, FontFace = Fonts.Mono, TextSize = 10, AutomaticSize = Enum.AutomaticSize.X, Visible = tone ~= "Warning",
		Size = UDim2.fromScale(0, 1), LayoutOrder = 3, Bind = { TextColor3 = "Muted" }, Parent = brand,
	})
	if onClose then
		local x = New("TextButton", {
			Text = "", Size = UDim2.fromOffset(24, 24), AnchorPoint = Vector2.new(1, 0.5), Position = UDim2.new(1, 4, 0.5, 0),
			BackgroundTransparency = 1, Bind = { BackgroundColor3 = "Element" }, Parent = bar,
		})
		Corner(x, 8)
		local xIc = DrawIcon(x, "x", 14, Theme.SubText)
		xIc.Holder.AnchorPoint = Vector2.new(0.5, 0.5)
		xIc.Holder.Position = UDim2.fromScale(0.5, 0.5)
		local xC = Proxy({ C = Theme.SubText }, function(v) xIc:Paint(v.C) end)
		react(x, function() Snap(xC, { C = Theme.SubText }) end)
		OnHover(x, function()
			Spring(x, { BackgroundTransparency = 0 }, Presets.Smooth)
			Spring(xC, { C = Theme.Text }, Presets.Smooth)
		end, function()
			Spring(x, { BackgroundTransparency = 1 }, Presets.Gentle)
			Spring(xC, { C = Theme.SubText }, Presets.Gentle)
		end)
		x.MouseButton1Click:Connect(Tap(Guard(function() onClose() end)))
	end
	local divider = New("Frame", { Size = UDim2.new(1, 0, 0, 1), BackgroundColor3 = WHITE, LayoutOrder = 1, Parent = card })
	local divG = New("UIGradient", { Transparency = NumberSequence.new({ nkp(0, 0.35), nkp(0.6, 0.85), nkp(1, 1) }), Parent = divider })
	Palette.Paint(divG)
	New("Frame", { Size = UDim2.new(1, 0, 0, 4), BackgroundTransparency = 1, LayoutOrder = 1, Parent = card })

	local shell = { Card = card, Scale = scale, RefitSoon = refitSoon }
	function shell.Fit() return fitS end
	function shell.Shake()
		Snap(card, { Position = UDim2.new(0.5, 12, 0.5, 0) })
		Spring(card, { Position = UDim2.fromScale(0.5, 0.5) }, SHAKE)
	end
	local fade
	function shell:Open()
		fade = GroupFade({ card })
		fade.A = 1
		local burst = win and win._burst and os.clock() - win._burst < 2.5
		if burst then win._burst = nil end
		Spawn(function()
			local since = os.clock()
			while not Library.FontsReady and card.Parent and os.clock() - since < 1.5 do
				RunService.Heartbeat:Wait()
			end
			local last, still = -1, 0
			for _ = 1, 30 do
				if not card.Parent then break end
				local h = card.AbsoluteSize.Y
				still = h >= 60 and math.abs(h - last) < 0.5 and still + 1 or 0
				if still >= 2 then break end
				last = h
				RunService.Heartbeat:Wait()
			end
			if closing or not card.Parent then return end
			refit(true)
			Snap(card, { Position = UDim2.new(0.5, 0, 0.5, burst and 10 or 14) })
			Spring(card, { Position = UDim2.fromScale(0.5, 0.5) }, Presets.Glide)
			if burst and glow then
				local bloom = New("UIScale", { Scale = 0.45, Parent = glow })
				Spring(bloom, { Scale = 1 }, Presets.Gentle)
			end
			Spring(fade, { A = 0 }, Presets.Smooth)
			if glows then Spring(glows, { A = 0 }, Presets.Gentle) end
		end)
		Delay(0.6, refit)
		parent:GetPropertyChangedSignal("AbsoluteSize"):Connect(Guard(refit))
	end
	function shell:Close(done)
		if closing then return end
		closing = true
		if glows then
			Spring(glows, { A = 1 }, Presets.Snappy)
			Delay(0.6, function()
				for _, g in ipairs(glowFrames) do g:Destroy() end
			end)
		end
		Spring(card, { Position = UDim2.new(0.5, 0, 0.5, 8) }, Presets.Smooth)
		local function finish()
			card:Destroy()
			if done then done() end
		end
		if fade then Spring(fade, { A = 1 }, Presets.Snappy, finish) else finish() end
	end
	return shell
end

local function InfoTop(card, order, icon, color, title, ink)
	local top = New("Frame", { Size = UDim2.new(1, 0, 0, 46), BackgroundTransparency = 1, LayoutOrder = order, Parent = card })
	local tile = New("Frame", { Size = UDim2.fromOffset(46, 46), Bind = { BackgroundColor3 = "Element" }, Parent = top })
	Corner(tile, 14)
	local stroke = New("UIStroke", { Thickness = 1, Transparency = 0.35, Parent = tile })
	local ic = DrawIcon(tile, icon, 20, WHITE)
	ic.Holder.AnchorPoint = Vector2.new(0.5, 0.5)
	ic.Holder.Position = UDim2.fromScale(0.5, 0.5)
	Extra.Words(New("TextLabel", {
		Text = title, FontFace = Fonts.Bold, TextSize = 17, Size = UDim2.new(1, -58, 0, 22), Position = UDim2.fromOffset(58, 1),
		TextXAlignment = Enum.TextXAlignment.Left, TextTruncate = Enum.TextTruncate.AtEnd, Parent = top,
	}), "Headings", "Title", ink)
	local sub = New("Frame", { Size = UDim2.new(1, -58, 0, 20), Position = UDim2.fromOffset(58, 25), BackgroundTransparency = 1, Parent = top })
	List(sub, 8, true).VerticalAlignment = Enum.VerticalAlignment.Center
	react(tile, function()
		local c = resolveColor(color)
		stroke.Color = c
		ic:Paint(c:Lerp(WHITE, 0.25))
	end)
	return { Frame = top, Sub = sub }
end

local function StatusPill(parent, color, text, order)
	local pill = New("Frame", {
		AutomaticSize = Enum.AutomaticSize.X, Size = UDim2.fromOffset(0, 20), BackgroundTransparency = 0.86,
		LayoutOrder = order or 0, Parent = parent,
	})
	Corner(pill, "full")
	Pad(pill, 8, 0, 9, 0)
	local stroke = New("UIStroke", { Thickness = 1, Transparency = 0.55, Parent = pill })
	local lay = List(pill, 6, true)
	lay.VerticalAlignment = Enum.VerticalAlignment.Center
	local dot = New("Frame", { Size = UDim2.fromOffset(6, 6), LayoutOrder = 1, Parent = pill })
	Corner(dot, "full")
	local lbl = New("TextLabel", {
		Text = text, FontFace = Fonts.Medium, TextSize = 11, AutomaticSize = Enum.AutomaticSize.X, Size = UDim2.fromScale(0, 1),
		TextColor3 = WHITE, LayoutOrder = 2, Parent = pill,
	})
	react(pill, function()
		local c = resolveColor(color)
		pill.BackgroundColor3 = c
		stroke.Color = c
		dot.BackgroundColor3 = c
		lbl.TextColor3 = c:Lerp(WHITE, 0.35)
	end)
	return pill
end

local function Caption(card, text, order)
	return New("TextLabel", {
		Text = text, FontFace = Fonts.Bold, TextSize = 10, Size = UDim2.new(1, 0, 0, 12), TextXAlignment = Enum.TextXAlignment.Left,
		LayoutOrder = order, Bind = { TextColor3 = "Muted" }, Parent = card,
	})
end
local function GroupBox(card, order, padX, padY, gap)
	local box = New("Frame", {
		Size = UDim2.new(1, 0, 0, 0), AutomaticSize = Enum.AutomaticSize.Y, LayoutOrder = order,
		Bind = { BackgroundColor3 = "Element" }, Parent = card,
	})
	Corner(box, 10)
	New("UIStroke", { Thickness = 1, Transparency = 0.5, ApplyStrokeMode = Enum.ApplyStrokeMode.Border, Bind = { Color = "Stroke" }, Parent = box })
	Pad(box, padX, padY, padX, padY)
	List(box, gap or 0)
	return box
end

Extra.Frames = { plain = true, soft = true, outline = true, solid = true, glow = true }

function Extra.TimePill(win, titleRow, header, line)
	local api = { Owner = nil, Tone = "Accent", Icon = "timer", Text = "", Long = "", Low = false, Room = 200, Look = win._bars.Time, Put = nil }
	local pill = New("TextButton", {
		Name = "TimePill", Text = "", AutomaticSize = Enum.AutomaticSize.X, Size = UDim2.fromOffset(0, 18), LayoutOrder = 4, Visible = false,
		BackgroundTransparency = 0.84, BackgroundColor3 = WHITE, Parent = titleRow,
	})
	Corner(pill, "full")
	local stroke = New("UIStroke", { Thickness = 1, Transparency = 0.45, ApplyStrokeMode = Enum.ApplyStrokeMode.Border, Parent = pill })
	local halo = {}
	for i = 1, 3 do
		halo[i] = New("Frame", {
			Name = "Halo", AnchorPoint = Vector2.new(0.5, 0.5), Position = UDim2.fromScale(0.5, 0.5), Size = UDim2.new(1, i * 5, 1, i * 5), BackgroundTransparency = 0.8 + i * 0.05, Visible = false, ZIndex = 0,
			Parent = pill,
		})
		NonInteract(halo[i])
		Corner(halo[i], "full")
	end
	local row = New("Frame", { AutomaticSize = Enum.AutomaticSize.X, Size = UDim2.fromScale(0, 1), BackgroundTransparency = 1, ZIndex = 2, Parent = pill })
	NonInteract(row)
	local pad = Pad(row, 6, 0, 8, 0)
	List(row, 4, true).VerticalAlignment = Enum.VerticalAlignment.Center
	local icon = nil
	local text = New("TextLabel", {
		Text = "", FontFace = Fonts.Mono, TextSize = 11, AutomaticSize = Enum.AutomaticSize.X, Size = UDim2.fromScale(0, 1), LayoutOrder = 2, Parent = row,
	})
	local kind, idle, busy = "soft", 0.84, 0.72
	local tint = Proxy({ C = Theme.Accent }, function(v)
		local ink = v.C:Lerp(WHITE, 0.45)
		if kind == "solid" then
			ink = v.C.R * 0.3 + v.C.G * 0.59 + v.C.B * 0.11 > 0.5 and Extra.Ink or WHITE
		elseif kind == "plain" and api.Look.Color == nil and api.Tone ~= "Danger" and api.Tone ~= "Warning" then
			ink = Theme.SubText
		end
		pill.BackgroundColor3 = v.C
		stroke.Color = v.C
		for _, h in ipairs(halo) do h.BackgroundColor3 = v.C end
		if icon then icon:Paint(kind == "solid" and ink or kind == "plain" and ink or v.C:Lerp(WHITE, 0.3)) end
		text.TextColor3 = ink
	end)
	local function tone()
		local c = resolveColor(api.Look.Color ~= nil and api.Tone ~= "Danger" and api.Tone ~= "Warning" and api.Look.Color or api.Tone)
		return typeof(c) == "Color3" and c or Theme.Accent
	end
	local function glyph()
		if icon then icon.Holder:Destroy() end
		icon = nil
		local want = api.Look.Icon
		if want == false or want == nil and kind == "plain" then return end
		icon = DrawIcon(row, type(want) == "string" and IconData[want] and want or api.Icon, api.Look.Size, WHITE)
		icon.Holder.LayoutOrder = 1
	end
	local function words()
		local out = api.Low and api.Long or api.Text
		local own = api.Look.Text
		if type(own) == "function" then
			local ok, got = pcall(own, api.Text, api.Long)
			if ok and got ~= nil then out = tostring(got) elseif not ok then Report("TopBar Time Text", got) end
		elseif own ~= nil then
			out = tostring(own):gsub("{time}", function() return api.Text end)
		end
		local wide = #out * api.Look.Size * 0.62 + (kind == "plain" and 4 or 32)
		if wide > api.Room and api.Low then out = api.Text end
		if text.Text ~= out then text.Text = out end
	end
	local fade = GroupFade({ pill })
	fade.A = 1
	function api:Dress()
		kind = self.Look.Frame
		local plain, size = kind == "plain", self.Look.Size
		idle, busy = plain and 1 or kind == "outline" and 0.94 or kind == "solid" and 0 or kind == "glow" and 0.78 or 0.84, plain and 1 or kind == "solid" and 0.12 or 0.72
		pill.BackgroundTransparency = idle
		stroke.Transparency = (plain or kind == "solid") and 1 or kind == "outline" and 0.1 or kind == "glow" and 0.05 or 0.45
		stroke.Thickness = kind == "outline" and 1.25 or 1
		for _, h in ipairs(halo) do h.Visible = kind == "glow" end
		text.TextSize = plain and size + 1 or size
		text.FontFace = plain and Fonts.Regular or Fonts.Mono
		pad.PaddingLeft, pad.PaddingRight = UDim.new(0, plain and 0 or 6), UDim.new(0, plain and 0 or 8)
		pill.Size = UDim2.fromOffset(0, size + 7)
		glyph()
		words()
		Snap(tint, { C = tone() })
	end
	function api:Sit(low, room)
		self.Low, self.Room = low, room
		pill.Parent = low and header or titleRow
		pill.Position = low and UDim2.fromOffset(62, 42 - math.floor((self.Look.Size + 7) / 2)) or UDim2.new()
		win._subOff = low and self.Owner ~= nil and self.Look.Shown
		line.Visible = not win._subOff
		words()
	end
	react(pill, function() Snap(tint, { C = tone() }) end)
	OnHover(pill, function()
		if kind == "plain" then return end
		Spring(pill, { BackgroundTransparency = busy }, Presets.Smooth)
		if kind ~= "solid" then Spring(stroke, { Transparency = 0 }, Presets.Smooth) end
	end, function()
		if kind == "plain" then return end
		Spring(pill, { BackgroundTransparency = idle }, Presets.Gentle)
		if kind ~= "solid" then Spring(stroke, { Transparency = kind == "outline" and 0.1 or kind == "glow" and 0.05 or 0.45 }, Presets.Gentle) end
	end)
	pill.MouseButton1Click:Connect(Tap(Guard(function() win:OpenKey() end)))
	local function show()
		local on = api.Owner ~= nil and api.Look.Shown
		win._subOff = api.Low and on
		line.Visible = not win._subOff
		if on then
			pill.Visible = true
			Spring(fade, { A = 0 }, Presets.Gentle)
			return
		end
		local function gone()
			if api.Owner == nil or not api.Look.Shown then pill.Visible = false end
		end
		if win._gated then Delay(0.6, gone) else Spring(fade, { A = 1 }, Presets.Smooth, gone) end
	end
	function api:Change(look)
		self.Look = look
		if self.Put then return end
		if not pill.Visible then
			self:Dress()
			if win._layTop then win._layTop() end
			show()
			return
		end
		self.Put = true
		Spring(fade, { A = 1 }, Presets.Fast, function()
			self.Put = nil
			if not pill.Parent then return end
			Snap(fade, { A = 0 })
			self:Dress()
			if win._layTop then win._layTop() end
			Snap(fade, { A = 1 })
			show()
		end)
	end
	function api:Set(owner, short, color, name, long)
		if self.Put then return end
		if self.Text ~= short or self.Long ~= long then
			self.Text, self.Long = short, long
			words()
		end
		if name ~= self.Icon then
			self.Icon = name
			glyph()
			Snap(tint, { C = tint.C })
		end
		if color ~= self.Tone then
			self.Tone = color
			if self.Owner then Spring(tint, { C = tone() }, Presets.Smooth) else Snap(tint, { C = tone() }) end
		end
		if not self.Owner and win.Visible then
			self.Owner = owner
			show()
		elseif self.Owner then
			self.Owner = owner
		end
	end
	function api:Hide(owner)
		if self.Owner == nil or self.Owner ~= owner then return end
		self.Owner = nil
		show()
	end
	api:Dress()
	return api
end

function Extra.KeyTimeSetup(v)
	if v == nil or v == false then return nil end
	if v ~= true and type(v) ~= "string" and type(v) ~= "table" then
		Report("KeySystem ShowTime", "needs true, \"Title\", \"Card\" or a table, got " .. type(v))
		return nil
	end
	local o = type(v) == "table" and v or { Where = type(v) == "string" and v or nil }
	local t = {
		Title = false, Card = false, Date = false, Bar = o.Bar ~= false, Color = o.Color, Icon = o.Icon, Lock = o.Lock == true, OnEnd = o.OnEnd,
		Lifetime = o.Lifetime == nil and "Lifetime" or o.Lifetime and tostring(o.Lifetime) or nil, Active = o.Unknown and tostring(o.Unknown) or nil,
		Ended = o.Ended and tostring(o.Ended) or "Your key has ended.", Warn = {},
	}
	for _, where in ipairs(type(o.Where) == "table" and o.Where or { o.Where or "Both" }) do
		local at = tostring(where):lower()
		if at == "title" or at == "both" then t.Title = true end
		if at == "card" or at == "both" then t.Card = true end
		if at ~= "title" and at ~= "card" and at ~= "both" then Report("KeySystem ShowTime Where", "\"" .. tostring(where) .. "\" isn't Title, Card or Both") end
	end
	local shape = tostring(o.Format or "Left"):lower()
	t.Date = shape == "date"
	if shape ~= "left" and shape ~= "date" then Report("KeySystem ShowTime Format", "\"" .. tostring(o.Format) .. "\" isn't Left or Date. Using Left") end
	for _, w in ipairs(o.Warn == nil and { "1h", "10m" } or type(o.Warn) == "table" and o.Warn or { o.Warn or nil }) do
		local at = Extra.ReadTime(w)
		if at > 0 then t.Warn[#t.Warn + 1] = at end
	end
	table.sort(t.Warn)
	return t
end

function Extra.KeyTimeBox(win, card, order, o)
	local state = Extra.KeyClock(win)
	if state == "None" or state == "Trial" or state == "Lifetime" and not o.Lifetime or state == "Active" and not o.Active then return end
	local box = GroupBox(card, order, 14, 11, 7)
	box.Name = "KeyTime"
	local rows = {}
	local function row(name, at)
		local line = New("Frame", { Size = UDim2.new(1, 0, 0, 18), BackgroundTransparency = 1, LayoutOrder = at, Parent = box })
		New("TextLabel", {
			Text = name, TextSize = 13, Size = UDim2.new(0.4, 0, 1, 0), TextXAlignment = Enum.TextXAlignment.Left, Bind = { TextColor3 = "SubText" }, Parent = line,
		})
		rows[name] = New("TextLabel", {
			Text = "", FontFace = Fonts.Bold, TextSize = 13, Size = UDim2.fromScale(0.6, 1), Position = UDim2.fromScale(0.4, 0), TextXAlignment = Enum.TextXAlignment.Right,
			TextTruncate = Enum.TextTruncate.AtEnd, Parent = line,
		})
	end
	row("Time left", 1)
	if state == "Left" or state == "Over" then row("Ends", 2) end
	local bar = Extra.KeyTimeBar(box, 3, 5)
	bar.Holder.Visible = false
	local tone = Proxy({ C = Theme.Text }, function(v) rows["Time left"].TextColor3 = v.C end)
	local function paint(first)
		local now, left, total = Extra.KeyClock(win)
		if now == "None" then return end
		local color = now == "Over" and "Danger" or now == "Left" and Extra.KeyTone(left, total) or o.Color or "Text"
		local c = resolveColor(color)
		c = typeof(c) == "Color3" and c or Theme.Text
		if first then Snap(tone, { C = c }) else Spring(tone, { C = c }, Presets.Smooth) end
		rows["Time left"].Text = now == "Over" and "Ended" or now == "Left" and Extra.ClockText(left) or now == "Lifetime" and (o.Lifetime or "Lifetime") or o.Active or "Active"
		if rows.Ends then
			rows.Ends.Text = win.KeyInfo.Expires and Extra.DateText(win.KeyInfo.Expires):gsub("^%l", string.upper) or ""
		end
		if o.Bar and total and now ~= "Lifetime" then
			bar.Holder.Visible = true
			bar.Set(left / total, color == "Text" and "Accent" or color, first)
		end
	end
	paint(true)
	react(box, function() paint(true) end)
	Spawn(function()
		while box.Parent and not win.Destroyed do
			task.wait(0.25)
			if box.Parent then paint(false) end
		end
	end)
end

Extra.KeyLooks = {
	Where = "KeySystem Button",
	Names = { "Dot", "Check", "Ring", "Tint", "Plan", "Timer", "Alert", "Button", "Locked", "Quiet" },
	Keys = { "Icon", "Text", "Mark", "MarkColor", "Click", "Tooltip", "Plain" },
	Tones = { alert = "Warning", button = "Accent", locked = "Danger" },
	Looks = {
		dot = function() return { Plain = true, Mark = "Dot" } end,
		check = function() return { Plain = true, Mark = "Check" } end,
		quiet = function() return { Plain = true } end,
		ring = function(c)
			return { Outline = { c:Lerp(WHITE, 0.45), c, c:Lerp(Extra.Ink, 0.25) }, Background = { "Hover", "Element" }, IconColor = c:Lerp(WHITE, 0.35), Shadow = 0 }
		end,
		tint = function(c)
			return { Outline = c, OutlineThickness = 1, OutlineTransparency = 0.45, Background = c, Transparency = 0.82, IconColor = c:Lerp(WHITE, 0.4), Shadow = 0, IconShadow = 0 }
		end,
		plan = function(c)
			local t = Extra.Looks.solid(c)
			t.Text = "{plan}"
			return t
		end,
		timer = function(c)
			local t = Extra.KeyLooks.Looks.tint(c)
			t.Text, t.Icon = "{time}", "timer"
			return t
		end,
		alert = function(c)
			return {
				Outline = { c:Lerp(WHITE, 0.4), c }, OutlineThickness = 1.5, Background = { c:Lerp(Extra.Ink, 0.6), c:Lerp(Extra.Ink, 0.8) }, IconColor = c:Lerp(WHITE, 0.45),
				Glow = c, GlowStrength = 0.4, Shadow = 0, IconShadow = 0, Animate = "Pulse", Text = "No key",
			}
		end,
		button = function(c)
			return {
				Outline = { c:Lerp(WHITE, 0.6), c:Lerp(WHITE, 0.1) }, OutlineThickness = 1, Background = { c:Lerp(WHITE, 0.1), c:Lerp(Extra.Ink, 0.22) }, IconColor = Extra.InkOn(c),
				Glow = c, GlowStrength = 0.3, Shadow = 0, IconShadow = Extra.InkOn(c) == WHITE and 0.3 or 0, Animate = "Shimmer", Text = "Enter key",
			}
		end,
		locked = function(c)
			local t = Extra.KeyLooks.Looks.tint(c)
			t.Text, t.Icon = "Locked", "lock"
			return t
		end,
	},
}
function Extra.KeyLooks.Join()
	for _, name in ipairs(Extra.IconLooks) do
		if name ~= "Classic" then table.insert(Extra.KeyLooks.Names, name) end
	end
	for _, key in ipairs(Extra.LookKeys) do table.insert(Extra.KeyLooks.Keys, key) end
end
Extra.KeyLooks.Join()
Library.KeyButtonLooks = Extra.KeyLooks.Names

function Extra.KeyButton(win, header, ks, texts, onWidth)
	local api = { Button = nil, Width = 30, State = "NoKey" }
	local TALL = 30
	local opt, looks = { Look = nil, NoKey = nil, Trial = nil, Plans = nil }, Extra.KeyLooks
	local skin, stamp, version, clock, tick = nil, nil, 0, 0, 0

	local b = New("TextButton", {
		Name = "KeyButton", Text = "", Size = UDim2.fromOffset(TALL, TALL), AnchorPoint = Vector2.new(1, 0), Position = UDim2.new(1, -92, 0, 14),
		BackgroundTransparency = 1, Parent = header,
	})
	api.Button = b

	local function norm(v)
		if v == false then return { Look = "Quiet" } end
		return type(v) == "table" and v or { Look = v }
	end
	local function timeText()
		local kind, left = Extra.KeyClock(win)
		return kind == "Left" and Extra.ClockText(left) or kind == "Lifetime" and "Lifetime" or kind == "Over" and "Ended" or "Active"
	end
	local function planOf()
		local list = win._plans
		local i = list and Extra.FindPlan(list, win.Plan)
		local info = win.KeyInfo
		local p = i and (i > 1 or win._keyPlan ~= nil and Extra.FindPlan(list, win._keyPlan) == i) and list[i] or nil
		return p, p and p.Name or info and info.Tier or nil
	end
	local function layersFor(state, name)
		if state ~= "Key" then
			local list = { norm(opt.NoKey) }
			if state == "Trial" then
				if type(opt.NoKey) ~= "table" or opt.NoKey.Animate == nil then list[2] = { Animate = "None" } end
				list[#list + 1] = norm(opt.Trial)
			end
			return list, "Alert"
		end
		local list = { opt }
		for key, v in pairs(type(opt.Plans) == "table" and opt.Plans or {}) do
			if name and tostring(key):lower() == name:lower() then list[2] = norm(v) end
		end
		return list, "Dot"
	end
	local function styleFor(state, plan, name)
		local layers, first = layersFor(state, name)
		local tint, own, look = nil, nil, first
		for _, t in ipairs(layers) do
			if t.Look ~= nil then own, look = nil, t.Look end
			if t.Color ~= nil then
				tint = t.Color
				if typeof(tint) == "ColorSequence" then
					tint, own = tint.Keypoints[1].Value, tint
				elseif type(tint) == "table" and typeof(tint) == "table" then
					tint, own = tint[1], tint
					if type(tint) == "table" and typeof(tint) == "table" then tint = tint[2] end
				end
			end
			if t.IconColor ~= nil then own = t.IconColor end
		end
		if tint == nil then
			if state == "Key" then tint = plan and plan.Color or "Accent" else tint = looks.Tones[tostring(look):lower()] or state == "Trial" and "Accent" or "Warning" end
		end
		local base = resolveColor(tint)
		if typeof(base) ~= "Color3" then base = Theme.Accent end
		local s = Extra.Style(layers, base, first, looks)
		s.Base = base
		if own ~= nil then s.IconColor = own end
		return s
	end

	local function wordsOf(v, name)
		if not v or not texts then return nil end
		if type(v) == "function" then
			local ok, out = pcall(v, win, api.State, name)
			if not ok then Report("KeySystem Button Text", out) end
			v = ok and out or nil
		end
		if v == nil or v == false or v == "" then return nil end
		local left = timeText()
		local out = tostring(v):gsub("{(%a+)}", function(key)
			key = key:lower()
			if key == "plan" then return name or "Premium" end
			if key == "time" then return left end
			return nil
		end)
		return out ~= "" and out or nil
	end
	local function wide(text) return text and math.min(math.ceil((utf8.len(text) or #text) * 7) + 42, 150) or TALL end
	local function hug(label)
		local x = label and label.TextBounds.X or 0
		return x > 0 and math.min(math.ceil(x / 2) * 2 + 42, 150) or wide(label and label.Text)
	end

	local function tip(s, state, name)
		if s.Tooltip == false then return "" end
		if s.Tooltip ~= nil then return tostring(s.Tooltip) end
		local open = s.Click == nil or tostring(s.Click):lower() == "key"
		if state ~= "Key" then return (state == "Trial" and "You're on a free trial." or "You have no active key.") .. (open and " Click to enter one." or "") end
		local kind, rest = Extra.KeyClock(win)
		local left = kind == "Left" and Extra.ClockText(rest) .. " left" or kind == "Lifetime" and "never ends" or nil
		return "Key active" .. (name and ": " .. name or "") .. (left and (name and ", " or ": ") .. left or "")
	end

	local function dress(state, plan, name)
		local s = styleFor(state, plan, name)
		local words = wordsOf(s.Text, name)
		local k = { Holder = nil, Fade = nil, Style = s, Name = name, State = state, Words = words, Label = nil, Turn = nil, Paint = nil, Hover = nil, Press = nil, Step = nil, Live = false }
		local holder = New("Frame", {
			BackgroundTransparency = 1, AnchorPoint = Vector2.new(0.5, 0.5), Position = UDim2.fromScale(0.5, 0.5), Size = UDim2.fromScale(1, 1), Parent = b,
		})
		NonInteract(holder)
		k.Holder = holder
		local grow = not words and New("UIScale", { Parent = holder }) or nil
		local shape = not words and s.Shape and Extra.ShapeOf(s.Shape, "KeySystem Button Shape") or Extra.Shapes.circle
		local round = shape == Extra.Shapes.circle
		local many = #shape.Parts > 1 or shape.Image ~= nil
		local moves = Extra.Moves(s.Animate, "KeySystem Button Animate")
		local speed = math.clamp(tonumber(s.Speed) or 1, 0.05, 10)
		local clear = many and 0 or math.clamp(tonumber(s.Transparency) or 0, 0, 1)
		local seeing = clear >= 0.02 or s.Background == false
		local thick = s.Outline ~= false and s.Outline ~= nil and math.clamp(tonumber(s.OutlineThickness) or 2, 0, 6) or 0
		local gap = s.Ring and math.clamp(tonumber(s.RingThickness) or 1, 0, 6) or 0
		local rimClear = math.clamp(tonumber(s.OutlineTransparency) or 0, 0, 1)
		local face, rim, ring, halo, shade, line, lineTone, lit, band, plain, plainRim
		local spin, glowTone = 0, nil

		local function fit(layer, cut, extra)
			if round then
				layer.Holder.Size = UDim2.new(1, (extra or 0) - cut * 2, 1, (extra or 0) - cut * 2)
			else
				layer.Size(TALL + 2 + (extra or 0), cut)
				layer.Holder.Position = UDim2.new(0, TALL / 2, shape.Y, 0)
			end
		end
		if s.Plain then
			plain = New("Frame", { Size = UDim2.fromScale(1, 1), ZIndex = 5, Bind = { BackgroundColor3 = "Element" }, Parent = holder })
			NonInteract(plain)
			Corner(plain, "full")
			Shade(plain, 0.18)
			plainRim = Rim(plain, 0.75, 0.94, RIM_IDLE)
		else
			if s.Glow then
				local strength = math.clamp((tonumber(s.GlowStrength) or 0.35) * 1.2, 0, 0.95)
				halo = Extra.Halo(holder, TALL - 2, TALL - 2 + 22 * math.clamp(tonumber(s.GlowSize) or 1, 0.1, 2.5), strength, true)
				halo.Holder.ZIndex = 1
			end
			local dark = math.clamp(tonumber(s.Shadow) or 0, 0, 1)
			if dark > 0 and not seeing then
				shade = Extra.ShapeLayer(holder, shape, 2)
				fit(shade, 0)
				shade.Holder.Position = shade.Holder.Position + UDim2.fromOffset(0, 2)
				if not many then
					shade.Paint({ { 0, BLACK } }, 0)
					shade.Fade(1 - dark)
				end
			end
			if thick > 0 and not seeing then
				rim = Extra.ShapeLayer(holder, shape, 3)
				fit(rim, 0)
				rim.Fade(many and 0 or rimClear)
			end
			if gap > 0 and not seeing then
				ring = Extra.ShapeLayer(holder, shape, 4)
				fit(ring, thick)
			end
			face = Extra.ShapeLayer(holder, shape, 5)
			fit(face, thick + (seeing and 0 or gap))
			face.Fade(s.Background == false and 1 or clear)
			if thick > 0 and seeing and not many then
				line = New("UIStroke", { ApplyStrokeMode = Enum.ApplyStrokeMode.Border, Thickness = thick, Transparency = rimClear, Color = WHITE, Parent = face.Parts[1] })
				lineTone = New("UIGradient", { Parent = line })
			end
			if moves.shimmer and round then
				band = New("Frame", {
					BackgroundColor3 = WHITE, AnchorPoint = Vector2.new(0.5, 0.5), Position = UDim2.fromScale(0.5, 0.5), Size = UDim2.new(1, -thick * 2, 1, -thick * 2), ZIndex = 6, Parent = holder,
				})
				NonInteract(band)
				Corner(band, "full")
				k.Turn = New("UIGradient", {
					Rotation = 20, Offset = Vector2.new(-1.2, 0), Transparency = NumberSequence.new({ nkp(0, 1), nkp(0.36, 1), nkp(0.5, 0.6), nkp(0.64, 1), nkp(1, 1) }), Parent = band,
				})
			end
			if round then
				lit = New("Frame", { BackgroundColor3 = WHITE, BackgroundTransparency = 1, Size = UDim2.fromScale(1, 1), ZIndex = 6, Parent = holder })
				NonInteract(lit)
				Corner(lit, "full")
			end
		end

		local look = Extra.IconEntry(nil, s.Icon or not s.Plain and plan and plan.Icon or "key")
		if not look.Image then
			Report("KeySystem Button Icon", "\"" .. tostring(s.Icon) .. "\" isn't an icon name or an image ID. Using key")
			look = Extra.IconEntry(nil, "key")
		end
		local px = look.Glyph and math.clamp(math.floor((tonumber(s.Size) ~= 24 and tonumber(s.Size) or 14) / 2 + 0.5) * 2, 8, 24) or 22
		local spot = UDim2.new(0, words and 17 or TALL / 2, shape.Y, 0)
		local under
		local soft = math.clamp(tonumber(s.IconShadow) or 0, 0, 1)
		if look.Glyph and soft > 0 and not s.Plain then
			under = New("ImageLabel", {
				Image = look.Image, BackgroundTransparency = 1, ScaleType = Enum.ScaleType.Fit, ImageColor3 = BLACK, ImageTransparency = 1 - soft, AnchorPoint = Vector2.new(0.5, 0.5),
				Position = spot + UDim2.fromOffset(0, 1), Size = UDim2.fromOffset(px, px), ZIndex = 7, Parent = holder,
			})
			NonInteract(under)
		end
		local icon = New("ImageLabel", {
			Name = "Icon", Image = look.Image, BackgroundTransparency = 1, ScaleType = look.Glyph and Enum.ScaleType.Fit or Enum.ScaleType.Crop, AnchorPoint = Vector2.new(0.5, 0.5),
			Position = spot, Size = UDim2.fromOffset(px, px), ZIndex = 8, Parent = holder,
		})
		NonInteract(icon)
		if not look.Glyph then Corner(icon, "full") end
		local iconTone = New("UIGradient", { Enabled = false, Rotation = 90, Parent = icon })
		if words then
			local frame = New("Frame", {
				BackgroundTransparency = 1, ClipsDescendants = true, Position = UDim2.fromOffset(29, 0), Size = UDim2.new(1, -38, 1, 0), ZIndex = 8, Parent = holder,
			})
			NonInteract(frame)
			k.Label = New("TextLabel", {
				Name = "Words", Text = words, FontFace = Fonts.Bold, TextSize = 12, TextXAlignment = Enum.TextXAlignment.Left, TextTruncate = Enum.TextTruncate.AtEnd,
				Size = UDim2.fromOffset(112, TALL), Parent = frame,
			})
			NonInteract(k.Label)
		end
		if s.Mark then
			local ticked = tostring(s.Mark):lower() == "check"
			local size = ticked and 13 or 8
			local dot = New("Frame", {
				Name = "Mark", Size = UDim2.fromOffset(size, size), AnchorPoint = Vector2.new(0.5, 0.5), Position = UDim2.new(1, -5, 0, 5), ZIndex = 9, Parent = holder,
			})
			NonInteract(dot)
			Corner(dot, "full")
			New("UIStroke", { Thickness = 2, Bind = { Color = "Surface" }, Parent = dot })
			if ticked then
				local mark = DrawIcon(dot, "check", 9, Extra.Ink)
				mark.Holder.AnchorPoint, mark.Holder.Position = Vector2.new(0.5, 0.5), UDim2.fromScale(0.5, 0.5)
			end
			local bounce = New("UIScale", { Scale = 0, Parent = dot })
			Delay(0.12, function() Spring(bounce, { Scale = 1 }, Presets.Pop) end)
			react(dot, function()
				local c = resolveColor(s.MarkColor or "Success")
				dot.BackgroundColor3 = typeof(c) == "Color3" and c or Theme.Success
			end)
		end

		local plainTone = s.Plain and Proxy({ C = Theme.SubText }, function(v) icon.ImageColor3 = v.C end) or nil
		local rimStops, turn = nil, tonumber(s.OutlineRotation) or 60
		react(holder, function()
			local now = styleFor(state, plan, name)
			local base = now.Base
			local function pick(v)
				local c = v == "Icon" and base or resolveColor(v)
				return typeof(c) == "Color3" and c or Theme.Accent
			end
			if s.Plain then
				Snap(plainTone, { C = now.IconColor and Extra.Stops(now.IconColor, pick)[1][2] or Theme.SubText })
			else
				local tones = Extra.Stops(now.IconColor or WHITE, pick)
				if look.Glyph then
					icon.ImageColor3 = #tones > 1 and WHITE or tones[1][2]
					iconTone.Enabled = #tones > 1
					if #tones > 1 then iconTone.Color = Extra.Blend(tones, 0, 1) end
				end
				if k.Label then k.Label.TextColor3 = Extra.StopAt(tones, 0.35) end
				if s.Background ~= false then face.Paint(Extra.Lit(Extra.Stops(now.Background, pick), s.Shine), tonumber(s.GradientRotation) or 90) end
				if ring then ring.Paint(Extra.Stops(now.Ring, pick), 90) end
				if thick > 0 then
					rimStops = Extra.Stops(now.Outline, pick)
					if moves.spin then rimStops = Extra.Loop(rimStops) end
					if rim then rim.Paint(rimStops, turn + spin) end
					if line then
						line.Color = #rimStops > 1 and WHITE or rimStops[1][2]
						lineTone.Enabled = #rimStops > 1
						if #rimStops > 1 then lineTone.Color = Extra.Blend(rimStops, 0, 1) end
						lineTone.Rotation = turn + spin
					end
				end
				if shade and many then shade.Paint({ { 0, Extra.StopAt(rimStops or Extra.Stops(now.Background, pick), 1):Lerp(BLACK, 0.6) } }, 0) end
				if halo then
					glowTone = now.Glow == true and base or pick(now.Glow)
					halo.Paint(glowTone)
				end
			end
		end)

		function k.Hover(on)
			local feel = on and Presets.Smooth or Presets.Gentle
			if plain then
				Spring(plain, { BackgroundColor3 = on and Theme.Hover or Theme.Element }, feel)
				Spring(plainTone, { C = on and WHITE or Theme.SubText }, feel)
				Spring(plainRim, { Transparency = on and 0 or RIM_IDLE }, feel)
			end
			if lit then Spring(lit, { BackgroundTransparency = on and 0.86 or 1 }, feel) end
			if grow then Spring(grow, { Scale = on and 1.1 or 1 }, Presets.Bouncy) end
		end
		function k.Press(on)
			if grow then Spring(grow, { Scale = on and 0.9 or 1 }, on and Presets.Fast or Presets.Bouncy) end
			if lit and words then Spring(lit, { BackgroundTransparency = on and 0.72 or 0.86 }, Presets.Fast) end
		end
		k.Live = moves.spin or moves.pulse or moves.shimmer or moves.float
		function k.Step(dt)
			if moves.spin and rimStops and #rimStops > 1 then
				spin = (spin + dt * 60 * speed) % 360
				if rim then rim.Turn(turn + spin) end
				if lineTone then lineTone.Rotation = (turn + spin) % 360 end
			end
			if moves.pulse and halo and glowTone then
				halo.Paint(glowTone:Lerp(Theme.Surface, (0.5 - 0.5 * math.cos(clock * 2.6 * speed)) * 0.75))
			end
			if k.Turn then k.Turn.Offset = Vector2.new(math.clamp((clock * speed % 3.4) / 0.9, 0, 1) * 2.4 - 1.2, 0) end
			if moves.float then
				local y = math.sin(clock * 2.2 * speed) * 1.5
				icon.Position = spot + UDim2.fromOffset(0, y)
				if under then under.Position = spot + UDim2.fromOffset(0, y + 1) end
			end
		end
		k.Fade = GroupFade({ holder })
		return k
	end

	local function resize(to, quick)
		if api.Width == to then return end
		api.Width = to
		if quick then Snap(b, { Size = UDim2.fromOffset(to, TALL) }) else Spring(b, { Size = UDim2.fromOffset(to, TALL) }, Presets.Smooth) end
		onWidth(to, quick)
	end

	function api.Refresh(quick)
		if win.Destroyed then return end
		local state = win._trial and "Trial" or win.KeyValid and "Key" or "NoKey"
		local plan, name = nil, nil
		if state == "Key" then plan, name = planOf() end
		local now = version .. state .. tostring(name)
		if now == stamp then return end
		stamp, api.State = now, state
		quick = quick or not win.Visible
		local old, new = skin, dress(state, plan, name)
		skin = new
		resize(new.Label and hug(new.Label) or TALL, quick)
		if new.Label then
			new.Label:GetPropertyChangedSignal("TextBounds"):Connect(Guard(function()
				if skin == new then resize(hug(new.Label)) end
			end))
		end
		if old then
			if quick then
				old.Holder:Destroy()
			else
				Snap(new.Fade, { A = 1 })
				Spring(new.Fade, { A = 0 }, Presets.Smooth)
				Spring(old.Fade, { A = 1 }, Presets.Smooth, function() old.Holder:Destroy() end)
			end
		end
		if Extra.Hooked[b] then Extra.Tip(win, b, tip(new.Style, state, name)) end
	end

	function api.Widest()
		if not texts then return TALL end
		local most = 0
		local function take(state, plan, name)
			local v = styleFor(state, plan, name).Text
			if type(v) == "string" then v = v:gsub("{time}", "00d 00h") end
			most = math.max(most, type(v) == "function" and 110 or wide(wordsOf(v, name)))
		end
		take("NoKey")
		if Extra.Trials[ks] then take("Trial") end
		take("Key")
		for _, p in ipairs(win._plans or {}) do take("Key", p, p.Name) end
		for key in pairs(type(opt.Plans) == "table" and opt.Plans or {}) do take("Key", nil, tostring(key)) end
		return most
	end

	function api.Set(v)
		if v ~= nil and type(v) ~= "string" and type(v) ~= "table" then
			Report("KeySystem Button", "needs a look's name or a table, got " .. type(v))
			return false
		end
		opt = type(v) == "table" and v or { Look = v }
		version = version + 1
		return true
	end

	OnHover(b, function()
		if not skin then return end
		Extra.Tip(win, b, tip(skin.Style, skin.State, skin.Name))
		skin.Hover(true)
	end, function() if skin then skin.Hover(false) end end)
	b.MouseButton1Down:Connect(Guard(function() if skin then skin.Press(true) end end))
	b.MouseButton1Up:Connect(Guard(function() if skin then skin.Press(false) end end))
	b.MouseButton1Click:Connect(Tap(Guard(function()
		local act = skin and skin.Style.Click
		if type(act) == "function" then
			Spawn(act, win, skin.State, skin.Name)
			return
		end
		local kind = tostring(act or "Key"):lower()
		if kind == "none" or act == false then return end
		if kind:find("^https?://") then
			local ok = copyText(act)
			Library:Notify({ Title = ok and "Link copied" or "Link", Content = ok and "Paste it in your browser." or act, Icon = "link", Duration = 5 })
		elseif kind == "plans" and win._plans then
			win:OpenPlans()
		else
			if kind ~= "key" and kind ~= "plans" then Report("KeySystem Button Click", "\"" .. tostring(act) .. "\" isn't Key, Plans, None, a link or a function. Using Key") end
			win:OpenKey()
		end
	end)))
	table.insert(win._planHooks, function() api.Refresh() end)

	local function step(dt)
		if win.Destroyed or not b.Parent then
			Tickers[step] = nil
			return
		end
		if not skin or not win.Visible then return end
		clock, tick = clock + dt, tick + dt
		if skin.Live then skin.Step(dt) end
		if tick >= 0.5 then
			tick = 0
			local v = skin.Style.Text
			if skin.Label and v and (type(v) == "function" or tostring(v):lower():find("{time}")) then
				local words = wordsOf(v, skin.Name)
				if words ~= skin.Words and words then
					skin.Words, skin.Label.Text = words, words
					resize(hug(skin.Label))
				end
			end
		end
	end
	Tickers[step] = true
	return api
end

local function KeyPanel(parent, win, ks, onClose, onSkip, floating)
	local active = win.KeyValid and not win._trial
	local trial = not active and Extra.Trials[ks] or nil
	local shell = PanelShell(parent, win, onClose, floating)
	local card = shell.Card

	local top = New("Frame", { Size = UDim2.new(1, 0, 0, 50), BackgroundTransparency = 1, LayoutOrder = 2, Parent = card })
	local tile = New("Frame", {
		Size = UDim2.fromOffset(50, 50), AnchorPoint = Vector2.new(0.5, 0), Position = UDim2.fromScale(0.5, 0),
		Bind = { BackgroundColor3 = "Element" }, Parent = top,
	})
	Corner(tile, 15)
	local tileScale = New("UIScale", { Parent = tile })
	local tileStroke = New("UIStroke", { Thickness = 1, Transparency = 0.35, Parent = tile })
	local tileIcon = DrawIcon(tile, active and "shield-check" or win._trial and "timer" or "key", 22, WHITE)
	tileIcon.Holder.AnchorPoint = Vector2.new(0.5, 0.5)
	tileIcon.Holder.Position = UDim2.fromScale(0.5, 0.5)
	local function paintTile()
		local c = active and Theme.Success or Theme.Accent
		tileStroke.Color = c
		tileIcon:Paint(c:Lerp(WHITE, 0.25))
	end
	react(tile, paintTile)

	Extra.Words(New("TextLabel", {
		Text = active and "Key active" or win._trial and "Free trial" or ks.Title or "Key required", FontFace = Fonts.Bold, TextSize = 18,
		Size = UDim2.new(1, 0, 0, 22), LayoutOrder = 3, Parent = card,
	}), "Headings", "Title", ks.TitleColor)
	local function noteText()
		if active then return "Premium features are unlocked." end
		if win._keyOver and not win._trial then return win._keyOver .. " Enter a new one to keep using " .. tostring(win.Title or "this script") .. "." end
		local more = ks.Note or ks.Required == false and "Enter a key to unlock premium features."
			or "Enter a key to keep using " .. tostring(win.Title or "this script") .. "."
		if win._trial then return Extra.TimeText(win._trial.Ends - os.clock()) .. " left. " .. more end
		if trial and trial.State == "over" then return trial.Ended .. " " .. more end
		return ks.Note or onSkip and "Enter a key to unlock premium features, or skip and look around first."
			or ks.Required == false and more or "Enter your key to use " .. tostring(win.Title or "this script") .. "."
	end
	local note = New("TextLabel", {
		Text = noteText(), TextSize = 13, TextWrapped = true, Size = UDim2.new(1, 0, 0, 0), AutomaticSize = Enum.AutomaticSize.Y,
		LineHeight = 1.15, Bind = { TextColor3 = "SubText" }, LayoutOrder = 4, Parent = card,
	})
	Extra.Words(note, "Content", "Text", ks.TextColor)
	if win._trial then
		Spawn(function()
			while card.Parent and win._trial do
				note.Text = noteText()
				task.wait(1)
			end
		end)
	end

	if active and win._keyTime and win._keyTime.Card then Extra.KeyTimeBox(win, card, 4, win._keyTime) end

	local field = New("Frame", {
		Size = UDim2.new(1, 0, 0, 42), LayoutOrder = 5, ClipsDescendants = true, Bind = { BackgroundColor3 = "Element" }, Parent = card,
	})
	Corner(field, 10)
	local fieldStroke = New("UIStroke", { Thickness = 1, Transparency = 0.3, ApplyStrokeMode = Enum.ApplyStrokeMode.Border, Color = Theme.Stroke, Parent = field })
	local box = New("TextBox", {
		Text = active and (win.KeyFree and "No key needed" or maskKey(win.Key)) or "", PlaceholderText = ks.Placeholder or "Paste your key here",
		FontFace = Fonts.Mono, TextSize = 13, ClearTextOnFocus = false, TextEditable = not active,
		Size = UDim2.new(1, -28, 1, 0), Position = UDim2.fromOffset(14, 0), TextXAlignment = Enum.TextXAlignment.Left,
		Bind = { PlaceholderColor3 = "SubText" }, Parent = field,
	})

	local status = New("TextLabel", {
		Text = "", TextSize = 12, TextWrapped = true, Size = UDim2.new(1, 0, 0, 16), AutomaticSize = Enum.AutomaticSize.Y,
		TextColor3 = Theme.SubText, LayoutOrder = 6, Parent = card,
	})
	local function setStatus(text, kind)
		status.Text = text or ""
		status.TextColor3 = kind == "bad" and Theme.Danger or kind == "good" and Theme.Success or Theme.SubText
		shell.RefitSoon()
	end

	local row = New("Frame", { Size = UDim2.new(1, 0, 0, 38), BackgroundTransparency = 1, LayoutOrder = 7, Parent = card })
	List(row, 8, true)
	local linker = not active and Extra.KeyLinker(ks) or nil
	local secondText = active and not win.KeyFree and ks.ForgetButton ~= false and "Forget key" or linker and "Get key" or nil
	local half, whole = UDim2.new(0.5, -4, 1, 0), UDim2.fromScale(1, 1)
	local secBtn = secondText and KeyButton(row, secondText, false, half, 1)
	local okBtn, okLbl = KeyButton(row, active and "Done" or "Unlock", true, secondText and half or whole, 2)

	local tryBtn, tryLbl
	local again = trial and (trial.State == "on" or trial.From and trial.State == "down")
	local fetch = trial and trial.From and not again and trial.Linker or nil
	if trial and not win._trial and trial.State ~= "over" and trial.State ~= "used" and (fetch or again or not trial.From) then
		tryBtn, tryLbl = KeyButton(card, again and "Continue free trial" or trial.Button, false, UDim2.new(1, 0, 0, 38), 8)
	end

	if onSkip then
		local skip = New("TextButton", {
			Text = "Skip for now", FontFace = Fonts.Medium, TextSize = 12, Size = UDim2.new(1, 0, 0, 18), LayoutOrder = 9,
			BackgroundTransparency = 1, TextColor3 = Theme.SubText, Parent = card,
		})
		OnHover(skip, function() Spring(skip, { TextColor3 = Theme.Text }, Presets.Smooth) end,
			function() Spring(skip, { TextColor3 = Theme.SubText }, Presets.Gentle) end)
		skip.MouseButton1Click:Connect(Tap(Guard(function()
			if not active then onSkip() end
		end)))
	end

	if win._log and not win._log.Quiet and not active then
		win._log.Told = true
		New("TextLabel", {
			Text = win._log.Notice, TextSize = 11, TextWrapped = true, Size = UDim2.new(1, 0, 0, 0), AutomaticSize = Enum.AutomaticSize.Y,
			Bind = { TextColor3 = "SubText" }, LayoutOrder = 10, Parent = card,
		})
	end

	local past = nil
	local busy, linking, held = false, false, false
	local function tell(what)
		past = what
		if what.Key then box.Text = maskKey(what.Key) end
		setStatus(what.Say, not what.Wait and "bad" or nil)
	end
	if win._past and not active then
		tell(win._past)
		local wait, say = past.Wait, past.Say
		if wait then
			Spawn(function()
				while card.Parent and not wait.done do task.wait() end
				task.wait()
				if not card.Parent or win.KeyValid or status.Text ~= say then return end
				if win._past and box.Text == "" then tell(win._past) else setStatus("") end
			end)
		end
	end
	local TOO_MANY = "Too many wrong keys. Wait a moment, then try again."
	local function hold()
		if held or active or Extra.KeyWait(ks) <= 0 then return end
		held = true
		setStatus(TOO_MANY, "bad")
		Spawn(function()
			while card.Parent and not active do
				local rest = Extra.KeyWait(ks)
				if rest <= 0 then break end
				okLbl.Text = "Wait " .. string.format("%.0f", math.ceil(rest)) .. "s"
				task.wait(0.2)
			end
			held = false
			if not card.Parent or active then return end
			okLbl.Text = "Unlock"
			if status.Text == TOO_MANY then setStatus("You can try again now.") end
		end)
	end
	local function submit()
		if busy or active or held then return end
		busy = true
		setStatus("Checking key...")
		okLbl.Text = "Checking..."
		local typed = past and past.Key and box.Text == maskKey(past.Key) and past.Key or box.Text
		Spawn(function()
			local try, say, down = Extra.TrialKey(ks, typed)
			local ok, msg, wrong = try == true and not win._trial, say, false
			if try == true then
				msg = ok and "Your free trial is on. Have fun!" or "Your free trial is already on. Enter a real key here."
			elseif try == nil then
				ok, msg, wrong = CheckKey(ks, typed)
				if not ok and wrong and down then
					msg, wrong = say, false
				elseif not ok and say and msg == "That key isn't valid." and not Extra.KeyElse[say] then
					msg = say
				end
			end
			local free = not ok and trimKey(typed) == "" and (Extra.KeyAllowed(ks) or Extra.KeyKeyless(ks))
			if free then ok, msg = true, nil end
			busy = false
			if not card.Parent then return end
			if ok then
				active = true
				okLbl.Text = "Unlocked"
				setStatus(type(msg) == "string" and msg or "Key accepted. Welcome in!", "good")
				paintTile()
				Snap(tileScale, { Scale = 1.14 })
				Spring(tileScale, { Scale = 1 }, Presets.Pop)
				if try then win:_acceptKey(nil, false, trial) else win:_acceptKey(not free and trimKey(typed) or nil) end
			elseif not win:_shut() then
				okLbl.Text = "Unlock"
				setStatus(msg, "bad")
				if wrong then Extra.KeyWrong(ks) end
				hold()
				shell.Shake()
				Snap(fieldStroke, { Color = Theme.Danger, Transparency = 0 })
				Spring(fieldStroke, { Color = Theme.Stroke, Transparency = 0.3 }, Presets.Gentle)
			end
		end)
	end

	local function copyLink(get, plain, done)
		linking = true
		if not plain then setStatus("Getting your link...") end
		local ok, link = pcall(get)
		linking = false
		if not card.Parent or active then return end
		if not ok or type(link) ~= "string" then
			if type(link) == "table" and link.Say then
				setStatus(link.Say, "bad")
			else
				Report("KeySystem.Link", link)
				setStatus("Couldn't get the link right now. Try again.", "bad")
			end
		elseif copyText(link) then
			setStatus(done, "good")
		else
			setStatus(link)
		end
	end

	if tryBtn then
		tryBtn.MouseButton1Click:Connect(Tap(Guard(function()
			if busy or active then return end
			if fetch then
				if not linking then copyLink(fetch, false, "Link copied. Get your trial key there and paste it here.") end
				return
			end
			busy = true
			local was = tryLbl.Text
			tryLbl.Text = "Starting..."
			setStatus("")
			Spawn(function()
				local on = Extra.TrialAsk(ks, true)
				if not card.Parent then return end
				if on then
					tryLbl.Text = "Started"
					setStatus("Your free trial is on. Have fun!", "good")
					win:_acceptKey(nil, false, trial)
					return
				end
				busy = false
				if win:_shut() then return end
				tryLbl.Text = was
				if trial.State == "over" or trial.State == "used" then
					tryBtn.Visible = false
					note.Text = noteText()
				else
					setStatus(trial.Say or "Couldn't start the free trial right now. Try again.", "bad")
				end
				shell.RefitSoon()
				shell.Shake()
			end)
		end)))
	end

	hold()
	box.Focused:Connect(Guard(function()
		Spring(fieldStroke, { Color = Theme.Accent, Transparency = 0 }, Presets.Smooth)
	end))
	box.FocusLost:Connect(Guard(function(enter)
		Spring(fieldStroke, { Color = Theme.Stroke, Transparency = 0.3 }, Presets.Gentle)
		if enter then submit() end
	end))
	okBtn.MouseButton1Click:Connect(Tap(Guard(function()
		if not active then submit() elseif not floating and onClose then onClose() end
	end)))
	if secBtn then
		secBtn.MouseButton1Click:Connect(Tap(Guard(function()
			if active then
				win:ForgetKey()
			elseif linker and not linking then
				copyLink(linker, type(ks.Link) == "string", "Key link copied to your clipboard.")
			end
		end)))
	end

	shell:Open()
	return shell
end

local SUPPORT = {
	Full = {
		Color = "Success", Icon = "shield-check", Label = "Fully supported",
		Text = "Your executor is fully supported. Everything should work as intended.",
		Legend = "Green: fully supported, everything works",
	},
	Partial = {
		Color = "Warning", Icon = "shield-alert", Label = "Semi-supported",
		Text = "Your executor is semi-supported. Some features may not function as intended.",
		Legend = "Yellow: semi-supported, some features may not work",
	},
	Unstable = {
		Color = "Danger", Icon = "shield-off", Label = "Unstable",
		Text = "This script is unstable on your executor. Use it at your own risk.",
		Legend = "Red: unstable, use at your own risk",
	},
	Unsupported = {
		Color = "Danger", Icon = "shield-close", Label = "Unsupported",
		Text = "Your executor is missing something this script can't work without.",
		Legend = "Red: unsupported, the script will break",
	},
}
local ExecutorChecks, ExecutorSupport
do
	local function build()
		local GROUPS = {
			{ "Closures", {
				{ "checkcaller", "Check the caller" },
				{ "clonefunction", "Clone functions" },
				{ "getcallingscript", "Find the calling script" },
				{ "hookfunction", "Hook functions", "replaceclosure", "detour_function" },
				{ "hookmetamethod", "Hook metamethods" },
				{ "iscclosure", "Spot C functions" },
				{ "islclosure", "Spot Lua functions" },
				{ "isexecutorclosure", "Spot executor functions", "checkclosure", "isourclosure", "is_synapse_function" },
				{ "loadstring", "Run code from text" },
				{ "newcclosure", "Wrap as C functions" },
				{ "restorefunction", "Undo hooks", "restoreclosure" },
			} },
			{ "Metatables", {
				{ "getrawmetatable", "Read metatables" },
				{ "setrawmetatable", "Set metatables" },
				{ "setreadonly", "Unlock read-only tables", "make_writeable" },
				{ "isreadonly", "Check read-only tables" },
				{ "getnamecallmethod", "Read the namecall method" },
				{ "setnamecallmethod", "Set the namecall method" },
			} },
			{ "Debug", {
				{ "debug.getconstant", "Read a constant", "getconstant" },
				{ "debug.getconstants", "Read constants", "getconstants" },
				{ "debug.setconstant", "Change constants", "setconstant" },
				{ "debug.getinfo", "Function info", "getinfo" },
				{ "debug.getproto", "Read a proto", "getproto" },
				{ "debug.getprotos", "Read protos", "getprotos" },
				{ "debug.getstack", "Read the stack", "getstack" },
				{ "debug.setstack", "Change the stack", "setstack" },
				{ "debug.getupvalue", "Read an upvalue", "getupvalue" },
				{ "debug.getupvalues", "Read upvalues", "getupvalues" },
				{ "debug.setupvalue", "Change upvalues", "setupvalue" },
			} },
			{ "Environment", {
				{ "getgenv", "Executor globals" },
				{ "getrenv", "Roblox globals" },
				{ "getsenv", "Script environments" },
				{ "getgc", "Scan the garbage collector", "get_gc_objects" },
				{ "getreg", "Lua registry", "getregistry", "debug.getregistry" },
				{ "getthreadidentity", "Read thread identity", "getidentity", "getthreadcontext", "syn.get_thread_identity" },
				{ "setthreadidentity", "Set thread identity", "setidentity", "setthreadcontext", "syn.set_thread_identity" },
				{ "identifyexecutor", "Executor name", "getexecutorname" },
			} },
			{ "Instances", {
				{ "cloneref", "Safe instance references" },
				{ "compareinstances", "Compare instances" },
				{ "getinstances", "List every instance" },
				{ "getnilinstances", "Find nil-parented instances" },
				{ "gethui", "Hidden UI container", "get_hidden_gui" },
				{ "gethiddenproperty", "Read hidden properties" },
				{ "sethiddenproperty", "Set hidden properties" },
				{ "isscriptable", "Check scriptable properties" },
				{ "setscriptable", "Make properties scriptable" },
				{ "getconnections", "Read signal connections", "get_signal_cons" },
				{ "firesignal", "Fire signals" },
				{ "getcallbackvalue", "Read callbacks" },
				{ "fireclickdetector", "Click ClickDetectors" },
				{ "fireproximityprompt", "Trigger proximity prompts" },
				{ "firetouchinterest", "Touch parts" },
				{ "isnetworkowner", "Check network ownership" },
				{ "setsimulationradius", "Simulation radius", "set_simulation_radius" },
				{ "getcustomasset", "Load custom assets", "getsynasset" },
				{ "saveinstance", "Save the game" },
			} },
			{ "Scripts", {
				{ "getscripts", "List scripts" },
				{ "getrunningscripts", "List running scripts" },
				{ "getloadedmodules", "List loaded modules" },
				{ "getscriptbytecode", "Read script bytecode", "dumpstring" },
				{ "getscripthash", "Hash scripts" },
				{ "getscriptclosure", "Get a script's function", "getscriptfunction" },
				{ "decompile", "Decompile scripts" },
			} },
			{ "Files", {
				{ "readfile", "Read files" },
				{ "writefile", "Write files" },
				{ "appendfile", "Append to files" },
				{ "listfiles", "List files" },
				{ "isfile", "Check files" },
				{ "isfolder", "Check folders" },
				{ "makefolder", "Make folders" },
				{ "delfolder", "Delete folders" },
				{ "delfile", "Delete files" },
				{ "loadfile", "Load Lua files" },
				{ "dofile", "Run Lua files" },
			} },
			{ "Input", {
				{ "mouse1click", "Left click" },
				{ "mouse1press", "Hold left click" },
				{ "mouse1release", "Release left click" },
				{ "mouse2click", "Right click" },
				{ "mouse2press", "Hold right click" },
				{ "mouse2release", "Release right click" },
				{ "mousemoveabs", "Move the mouse to a point" },
				{ "mousemoverel", "Move the mouse by an amount" },
				{ "mousescroll", "Scroll the mouse wheel" },
				{ "keypress", "Press keys" },
				{ "keyrelease", "Release keys" },
				{ "isrbxactive", "Check if Roblox is focused", "iswindowactive" },
			} },
			{ "Network", {
				{ "request", "Web requests", "http_request", "syn.request", "http.request", "fluxus.request" },
				{ "WebSocket", "WebSockets", "WebSocket.connect", "syn.websocket.connect" },
				{ "queue_on_teleport", "Run code after teleporting", "queueonteleport", "syn.queue_on_teleport", "fluxus.queue_on_teleport" },
				{ "setclipboard", "Copy to the clipboard", "toclipboard", "set_clipboard", "syn.write_clipboard" },
			} },
			{ "Rendering", {
				{ "Drawing", "Drawing library", "Drawing.new" },
				{ "cleardrawcache", "Clear drawings" },
				{ "getrenderproperty", "Read drawing properties" },
				{ "setrenderproperty", "Set drawing properties" },
				{ "isrenderobj", "Check drawing objects" },
			} },
			{ "Crypt", {
				{ "base64encode", "Base64 encode", "crypt.base64encode", "crypt.base64.encode", "base64_encode" },
				{ "base64decode", "Base64 decode", "crypt.base64decode", "crypt.base64.decode", "base64_decode" },
				{ "crypt.encrypt", "Encrypt data" },
				{ "crypt.decrypt", "Decrypt data" },
				{ "crypt.generatebytes", "Random bytes" },
				{ "crypt.generatekey", "Generate keys" },
				{ "crypt.hash", "Hash data" },
				{ "lz4compress", "Compress data" },
				{ "lz4decompress", "Decompress data" },
			} },
			{ "Console", {
				{ "rconsoleprint", "Print to the console" },
				{ "rconsoleclear", "Clear the console" },
				{ "rconsolecreate", "Open the console" },
				{ "rconsoledestroy", "Close the console" },
				{ "rconsoleinput", "Read console input" },
				{ "rconsolesettitle", "Name the console", "rconsolename" },
			} },
			{ "Cache", {
				{ "cache.invalidate", "Forget cached instances" },
				{ "cache.iscached", "Check cached instances" },
				{ "cache.replace", "Swap cached instances" },
			} },
			{ "Misc", {
				{ "setfpscap", "Change the FPS cap" },
				{ "getfpscap", "Read the FPS cap" },
				{ "messagebox", "Show message boxes" },
				{ "run_on_actor", "Run code in actors", "syn.run_on_actor" },
				{ "getactors", "List actors" },
			} },
		}

		local byName, byGroup = {}, {}
		Library.Features = {}
		for _, g in ipairs(GROUPS) do
			local names = {}
			for _, f in ipairs(g[2]) do
				byName[string.lower(f[1])] = f
				names[#names + 1] = f[1]
				for i = 3, #f do
					local alias = string.lower(f[i])
					if byName[alias] == nil then byName[alias] = f end
				end
			end
			byGroup[string.lower(g[1])] = g
			Library.Features[g[1]] = names
		end

		local function outside(path)
			if type(loadstring) ~= "function" or not path:match("^[%a_][%w_%.]*$") then return nil end
			local ok, v = pcall(function()
				local f = loadstring("return " .. path)
				return f and f()
			end)
			return ok and v or nil
		end

		local function find(path)
			local env = getgenv and getgenv() or _G
			local cur, root = nil, true
			for part in string.gmatch(path, "[^%.]+") do
				local from, first = cur, root
				local ok, v = pcall(function()
					if first then
						local got = env[part]
						if got == nil and part == "debug" then got = debug end
						return got
					end
					return from[part]
				end)
				cur, root = ok and v or nil, false
				if cur == nil then return outside(path) end
			end
			return cur
		end

		local function has(f)
			for i = 1, #f do
				local v = i ~= 2 and find(f[i])
				if type(v) == "function" or type(v) == "table" then return true end
			end
			return false
		end

		local function check(item, kind)
			local own = type(item) == "table" and item or {}
			local key = tostring(item)
			if type(item) == "table" then key = tostring(item.Name or item[1] or "Custom check") end
			if own.Vital == true then kind = "Vital" elseif own.Optional == true then kind = "Optional" end
			local row = {
				Name = key, Key = key, Ok = false, Required = kind ~= "Optional", Vital = kind == "Vital",
				Why = own.Why ~= nil and tostring(own.Why) or nil, Missing = nil, Count = nil,
			}
			local low = string.lower(key)
			if type(own.Check) == "function" then
				local good, r = pcall(own.Check)
				if not good then Report("Requires check '" .. key .. "'", r) end
				row.Ok = good and r == true
			elseif byGroup[low] then
				local g = byGroup[low]
				local missing = {}
				for _, f in ipairs(g[2]) do
					if not has(f) then missing[#missing + 1] = f[1] end
				end
				row.Name, row.Key, row.Ok, row.Missing, row.Count = g[1], g[1], #missing == 0, missing, #g[2]
			elseif byName[low] then
				local f = byName[low]
				row.Name, row.Key, row.Ok = f[2], f[1], has(f)
			else
				row.Ok = has({ key })
			end
			if own.Label ~= nil then row.Name = tostring(own.Label) end
			return row
		end

		local function basics()
			local env = getgenv and getgenv() or _G
			local function on(...)
				for _, name in ipairs({ ... }) do
					local ok, f = pcall(function() return env[name] end)
					if ok and type(f) == "function" then return true end
				end
				return false
			end
			local function fn(f) return type(f) == "function" end
			local synT = type(syn) == "table" and syn or {}
			return {
				{ Name = "Hidden UI container", Required = true, Ok = fn(gethui) or on("gethui") or fn(synT.protect_gui) },
				{ Name = "Save configs and keys", Required = true,
					Ok = (fn(writefile) or on("writefile")) and (fn(readfile) or on("readfile")) and (fn(isfile) or on("isfile")) },
				{ Name = "Copy links", Required = true,
					Ok = fn(setclipboard) or fn(toclipboard) or on("setclipboard", "toclipboard") or fn(synT.write_clipboard) },
				{ Name = "Executor console", Ok = Library.HasConsole == true },
				{ Name = "Web requests", Ok = on("request", "http_request") or fn(synT.request) },
			}
		end

		function ExecutorChecks(requires)
			if type(requires) ~= "table" then return basics(), false end
			local rows, seen = {}, {}
			local function add(list, kind)
				if type(list) == "string" then list = { list } end
				if type(list) ~= "table" then return end
				for _, item in ipairs(list) do
					local row = check(item, kind)
					local id = string.lower(row.Key)
					local had = seen[id]
					if had then
						if row.Vital then had.Vital, had.Required = true, true end
						had.Why = had.Why or row.Why
					else
						seen[id] = row
						rows[#rows + 1] = row
					end
				end
			end
			add(requires.Vital, "Vital")
			add(requires, "Needed")
			add(requires.Optional, "Optional")
			return rows, true
		end

		function Library:CheckFeatures(list)
			local rows = ExecutorChecks(type(list) == "table" and list or { list })
			local missing = {}
			for _, r in ipairs(rows) do
				if not r.Ok then missing[#missing + 1] = r.Key end
			end
			return #missing == 0, missing, rows
		end

		local function supportLevel(v)
			local s = string.lower(tostring(v or ""))
			if s == "full" or s == "supported" or s == "green" then return "Full" end
			if s == "partial" or s == "semi" or s == "yellow" then return "Partial" end
			if s == "unstable" or s == "red" then return "Unstable" end
			if s == "unsupported" then return "Unsupported" end
			return nil
		end

		function Extra.Barred(win, rule)
			if rule == true then rule = {} end
			if type(rule) ~= "table" then return nil end
			local rank = { Full = 0, Partial = 1, Unstable = 2, Unsupported = 3 }
			local from = supportLevel(rule.Level)
			if rule.Level ~= nil and not from then
				Report("BlockUnsupported", "Level \"" .. tostring(rule.Level) .. "\" isn't one of Unsupported, Unstable or Partial. Using Unsupported")
			end
			return rank[win.ExecutorSupport] >= math.max(rank[from or "Unsupported"], 1) and rule or nil
		end

		function ExecutorSupport(override, checks, custom)
			local vital = false
			for _, c in ipairs(checks) do
				if c.Vital then
					if not c.Ok then return "Unsupported" end
					vital = true
				end
			end
			local name = Library.Executor.Name
			local lname = string.lower(name)
			local function matches(n)
				return type(n) == "string" and n ~= "" and string.sub(lname, 1, #n) == string.lower(n)
			end
			local level
			if type(override) == "function" then
				local ok, r = pcall(override, name, checks)
				if ok then level = supportLevel(r) else Report("ExecutorSupport", r) end
			elseif type(override) == "table" then
				for k, v in pairs(override) do
					if type(v) == "table" and supportLevel(k) then
						for _, n in ipairs(v) do
							if matches(n) then level = supportLevel(k) end
						end
					elseif matches(k) then
						level = supportLevel(v) or level
					end
				end
			end
			if level then return level end
			if custom then
				local need, want = 0, 0
				for _, c in ipairs(checks) do
					if not c.Ok then
						if c.Required then need = need + 1 else want = want + 1 end
					end
				end
				if need > 0 then return vital and "Partial" or "Unstable" end
				return want > 0 and "Partial" or "Full"
			end
			local missing = 0
			for _, c in ipairs(checks) do
				if c.Required and not c.Ok then missing = missing + 1 end
			end
			if missing >= 3 then return "Unstable" end
			if missing > 0 or name == "Unknown" then return "Partial" end
			return "Full"
		end
	end
	build()
end

local function ExecutorPanel(parent, win, onClose, gate, onAnyway)
	local level = SUPPORT[win.ExecutorSupport] and win.ExecutorSupport or "Partial"
	local info = SUPPORT[level]
	local ex = Library.Executor
	local shell = PanelShell(parent, win, onClose, gate ~= nil, 350)
	local card = shell.Card
	local checks = win.ExecutorChecks or {}
	local vital, lacking = false, false
	for _, c in ipairs(checks) do
		vital = vital or c.Vital == true
		lacking = lacking or win._needs and c.Required and not c.Ok
	end
	local function toneOf(c)
		if c.Ok then return "Success" end
		if c.Vital or c.Required and not vital then return "Danger" end
		return c.Required and "Warning" or "Muted"
	end

	local exName = ex.Name == "Unknown" and "Unknown executor" or ex.Name
	local message = info.Text
	if gate then
		local who, it = tostring(win.Title or "This script"), ex.Name == "Unknown" and "your executor" or ex.Name
		if gate.Text ~= nil then
			message = tostring(gate.Text)
		elseif onAnyway then
			message = who .. (lacking and " needs something " .. it .. " doesn't have." or " doesn't support " .. it .. ".")
				.. " You can still load it, but parts of it won't work."
		else
			message = who .. (lacking and " needs something " .. it .. " doesn't have, so it can't run here." or " doesn't work on " .. it .. ".")
				.. " Try a different executor."
		end
	end
	local top = InfoTop(card, 2, info.Icon, info.Color, gate and tostring(gate.Title or "Executor not supported") or exName)
	StatusPill(top.Sub, info.Color, gate and exName or info.Label, 1)
	if ex.Version then
		New("TextLabel", {
			Text = versionText(ex.Version), FontFace = Fonts.Mono, TextSize = 11, AutomaticSize = Enum.AutomaticSize.X,
			Size = UDim2.fromScale(0, 1), LayoutOrder = 2, Bind = { TextColor3 = "Muted" }, Parent = top.Sub,
		})
	end
	New("TextLabel", {
		Text = message, TextSize = 13, TextWrapped = true, TextXAlignment = Enum.TextXAlignment.Left,
		Size = UDim2.new(1, 0, 0, 0), AutomaticSize = Enum.AutomaticSize.Y, LineHeight = 1.15,
		Bind = { TextColor3 = "SubText" }, LayoutOrder = 3, Parent = card,
	})

	if win._needs then
		local function esc(t) return (t:gsub("&", "&amp;"):gsub("<", "&lt;"):gsub(">", "&gt;")) end
		local ready, list, long = 0, {}, 0
		for i, c in ipairs(checks) do
			if c.Ok then ready = ready + 1 end
			list[i] = { c = c, i = i, rank = (c.Ok and 3 or 0) + (c.Vital and 1 or c.Required and 2 or 3) }
			long = long + 1 + (c.Why and not c.Ok and math.ceil(#c.Why / 46) * 0.6 or 0)
		end
		table.sort(list, function(a, b)
			if a.rank ~= b.rank then return a.rank < b.rank end
			return a.i < b.i
		end)
		local split = ready < #checks
		if split then long = long + (ready > 0 and 1.7 or 0.85) end
		local cap = Caption(card, "WHAT THIS SCRIPT NEEDS", 4)
		New("TextLabel", {
			Text = ready .. " OF " .. #checks .. " READY", FontFace = Fonts.Mono, TextSize = 10,
			TextXAlignment = Enum.TextXAlignment.Right, Size = UDim2.fromScale(1, 1), Bind = { TextColor3 = "Muted" }, Parent = cap,
		})
		local box = GroupBox(card, 5, 12, 10, 8)
		local meter = New("Frame", { Size = UDim2.new(1, 0, 0, 4), LayoutOrder = 0, Bind = { BackgroundColor3 = "Raised" }, Parent = box })
		Corner(meter, "full")
		local fill = New("Frame", { Size = UDim2.fromScale(#checks > 0 and ready / #checks or 1, 1), Parent = meter })
		Corner(fill, "full")
		New("UIGradient", { Transparency = NumberSequence.new({ nkp(0, 0.45), nkp(1, 0) }), Parent = fill })
		react(fill, function() fill.BackgroundColor3 = Theme[info.Color] end)
		if vital then
			local note = New("TextLabel", {
				RichText = true, TextSize = 12, TextWrapped = true, TextXAlignment = Enum.TextXAlignment.Left, LayoutOrder = 1,
				Size = UDim2.new(1, 0, 0, 0), AutomaticSize = Enum.AutomaticSize.Y, Bind = { TextColor3 = "SubText" }, Parent = box,
			})
			react(note, function()
				note.Text = '<b><font color="#' .. Theme.Accent:Lerp(WHITE, 0.25):ToHex() .. '">Vital</font></b> means the script can\'t work without it.'
			end)
		end

		local ROW = 26
		local tall = parent.AbsoluteSize.Y
		if tall < 10 then tall = 480 end
		local fits = math.clamp(math.floor((tall - (vital and 354 or 330)) / ROW), 3, 8)
		local holder
		if long > fits + 0.5 then
			local view = New("Frame", {
				Size = UDim2.new(1, 0, 0, math.floor((fits + 0.5) * ROW)), BackgroundTransparency = 1, LayoutOrder = 2, Parent = box,
			})
			holder = New("ScrollingFrame", {
				Size = UDim2.fromScale(1, 1), CanvasSize = UDim2.new(), AutomaticCanvasSize = Enum.AutomaticSize.Y,
				ScrollingDirection = Enum.ScrollingDirection.Y, ScrollBarThickness = 3, ScrollBarImageTransparency = 0.35,
				BorderSizePixel = 0, BackgroundTransparency = 1, Bind = { ScrollBarImageColor3 = info.Color }, Parent = view,
			})
			Pad(holder, 0, 0, 9, 0)
		else
			holder = New("Frame", {
				Size = UDim2.new(1, 0, 0, 0), AutomaticSize = Enum.AutomaticSize.Y, BackgroundTransparency = 1, LayoutOrder = 2, Parent = box,
			})
		end
		List(holder, 0)
		for n, it in ipairs(list) do
			local c = it.c
			local tone = toneOf(c)
			n = n * 2
			if split and (n == 2 or c.Ok and not list[n / 2 - 1].c.Ok) then
				New("TextLabel", {
					Text = c.Ok and "READY" or "MISSING", FontFace = Fonts.Bold, TextSize = 10, Size = UDim2.new(1, 0, 0, 22),
					TextXAlignment = Enum.TextXAlignment.Left, LayoutOrder = n - 1, Bind = { TextColor3 = "Muted" }, Parent = holder,
				})
			end
			local into, order = holder, n
			if c.Why and not c.Ok then
				into, order = New("Frame", {
					Size = UDim2.new(1, 0, 0, 0), AutomaticSize = Enum.AutomaticSize.Y, BackgroundTransparency = 1, LayoutOrder = n, Parent = holder,
				}), 1
				List(into, 0)
				Pad(into, 0, 0, 0, 6)
				local why = New("TextLabel", {
					Text = c.Why, TextSize = 12, TextWrapped = true, TextXAlignment = Enum.TextXAlignment.Left, Size = UDim2.new(1, 0, 0, 0),
					AutomaticSize = Enum.AutomaticSize.Y, LayoutOrder = 2, Bind = { TextColor3 = "SubText" }, Parent = into,
				})
				Pad(why, 24, 0, 4, 0)
			end
			local row = New("Frame", { Size = UDim2.new(1, 0, 0, ROW), BackgroundTransparency = 1, LayoutOrder = order, Parent = into })
			local ic = DrawIcon(row, c.Ok and "check-circle-2" or tone == "Danger" and "x-circle" or tone == "Warning" and "alert-triangle" or "minus-circle", 15, WHITE)
			ic.Holder.AnchorPoint = Vector2.new(0, 0.5)
			ic.Holder.Position = UDim2.new(0, 0, 0.5, 0)
			local detail
			if c.Missing then
				detail = #c.Missing > 0 and (#c.Missing .. " of " .. c.Count .. " missing") or (c.Count .. " functions")
			elseif c.Key ~= c.Name then
				detail = c.Key
			end
			local label = New("TextLabel", {
				Text = c.Name, RichText = detail ~= nil, TextSize = 13, Size = UDim2.new(1, -80, 1, 0), Position = UDim2.fromOffset(24, 0),
				FontFace = c.Vital and Fonts.Bold or Fonts.Medium,
				TextXAlignment = Enum.TextXAlignment.Left, TextTruncate = Enum.TextTruncate.AtEnd, Parent = row,
			})
			local right = New("TextLabel", {
				Text = c.Vital and "Vital" or c.Required and "Needed" or "Optional", FontFace = c.Vital and Fonts.Bold or Fonts.Medium, TextSize = 11,
				Size = c.Vital and UDim2.fromOffset(42, 18) or UDim2.new(0, 60, 1, 0), AnchorPoint = Vector2.new(1, 0.5), Position = UDim2.fromScale(1, 0.5),
				TextXAlignment = c.Vital and Enum.TextXAlignment.Center or Enum.TextXAlignment.Right, TextColor3 = WHITE, Parent = row,
			})
			local edge
			if c.Vital then
				Corner(right, "full")
				edge = New("UIStroke", { Thickness = 1, Transparency = 0.5, ApplyStrokeMode = Enum.ApplyStrokeMode.Border, Parent = right })
				right.BackgroundTransparency = 0.84
			end
			react(row, function()
				ic:Paint(Theme[tone]:Lerp(WHITE, 0.15))
				if edge then
					local col = c.Ok and Theme.Accent or Theme.Danger
					right.BackgroundColor3, edge.Color, right.TextColor3 = col, col, col:Lerp(WHITE, 0.35)
				else
					right.TextColor3 = not c.Ok and c.Required and Theme[tone]:Lerp(WHITE, 0.25) or Theme.Muted
				end
				if detail then
					label.Text = esc(c.Name) .. '  <font family="' .. Fonts.Mono.Family .. '" size="11" color="#'
						.. Theme.Muted:ToHex() .. '">' .. esc(detail) .. "</font>"
				end
			end)
		end
	elseif not gate then
		Caption(card, "WHAT YOUR EXECUTOR CAN DO", 4)
		local box = GroupBox(card, 5, 12, 6)
		for i, c in ipairs(checks) do
			local row = New("Frame", { Size = UDim2.new(1, 0, 0, 24), BackgroundTransparency = 1, LayoutOrder = i, Parent = box })
			local ic = DrawIcon(row, c.Ok and "check-circle-2" or "x-circle", 15, WHITE)
			ic.Holder.AnchorPoint = Vector2.new(0, 0.5)
			ic.Holder.Position = UDim2.new(0, 0, 0.5, 0)
			New("TextLabel", {
				Text = c.Name, TextSize = 13, Size = UDim2.new(1, -112, 1, 0), Position = UDim2.fromOffset(24, 0),
				TextXAlignment = Enum.TextXAlignment.Left, TextTruncate = Enum.TextTruncate.AtEnd, Parent = row,
			})
			local right = New("TextLabel", {
				Text = c.Ok and "Available" or c.Required and "Missing" or "Not available", FontFace = Fonts.Medium, TextSize = 11,
				Size = UDim2.new(0, 90, 1, 0), AnchorPoint = Vector2.new(1, 0), Position = UDim2.fromScale(1, 0),
				TextXAlignment = Enum.TextXAlignment.Right, TextColor3 = WHITE, Parent = row,
			})
			react(row, function()
				local col = c.Ok and Theme.Success or c.Required and Theme.Danger or Theme.Muted
				ic:Paint(col:Lerp(WHITE, 0.15))
				right.TextColor3 = not c.Ok and c.Required and Theme.Danger:Lerp(WHITE, 0.25) or Theme.Muted
			end)
		end
	end

	if gate then
		local row = New("Frame", { Size = UDim2.new(1, 0, 0, 38), BackgroundTransparency = 1, LayoutOrder = 8, Parent = card })
		List(row, 8, true)
		local link = type(gate.Link) == "string" and gate.Link or nil
		local pair = onAnyway or link
		local half = UDim2.new(0.5, -4, 1, 0)
		local quit = KeyButton(row, "Close", not pair, pair and half or UDim2.fromScale(1, 1), 1)
		quit.MouseButton1Click:Connect(Tap(Guard(onClose)))
		if onAnyway then
			local go = KeyButton(row, "Load anyway", not link, half, 2)
			go.MouseButton1Click:Connect(Tap(Guard(onAnyway)))
		end
		if link then
			local text, into = tostring(gate.LinkText or "Copy link"), row
			if onAnyway then
				into = New("Frame", { Size = UDim2.new(1, 0, 0, 38), BackgroundTransparency = 1, LayoutOrder = 7, Parent = card })
			end
			local get, getLbl = KeyButton(into, text, true, onAnyway and UDim2.fromScale(1, 1) or half, 2)
			local shown = false
			get.MouseButton1Click:Connect(Tap(Guard(function()
				if copyText(link) then
					getLbl.Text = "Link copied"
					Delay(2, function() if getLbl.Parent then getLbl.Text = text end end)
				elseif not shown then
					shown = true
					New("TextLabel", {
						Text = link, FontFace = Fonts.Mono, TextSize = 11, TextWrapped = true, Size = UDim2.new(1, 0, 0, 0),
						AutomaticSize = Enum.AutomaticSize.Y, LayoutOrder = 9, Bind = { TextColor3 = "SubText" }, Parent = card,
					})
					shell.RefitSoon()
				end
			end)))
		end
		shell:Open()
		return shell
	end

	Caption(card, "WHAT THE COLORS MEAN", 6)
	local legend = New("Frame", {
		Size = UDim2.new(1, 0, 0, 0), AutomaticSize = Enum.AutomaticSize.Y, BackgroundTransparency = 1, LayoutOrder = 7, Parent = card,
	})
	List(legend, 3)
	local red = (level == "Unsupported" or vital and level ~= "Unstable") and "Unsupported" or "Unstable"
	for i, key in ipairs({ "Full", "Partial", red }) do
		local s = SUPPORT[key]
		local row = New("Frame", { Size = UDim2.new(1, 0, 0, 17), BackgroundTransparency = 1, LayoutOrder = i, Parent = legend })
		local dot = New("Frame", {
			Size = UDim2.fromOffset(8, 8), AnchorPoint = Vector2.new(0, 0.5), Position = UDim2.new(0, 3, 0.5, 0), Parent = row,
		})
		Corner(dot, "full")
		local txt = New("TextLabel", {
			Text = s.Legend, TextSize = 12, FontFace = key == level and Fonts.Bold or Fonts.Medium,
			Size = UDim2.new(1, -20, 1, 0), Position = UDim2.fromOffset(20, 0), TextXAlignment = Enum.TextXAlignment.Left,
			TextTruncate = Enum.TextTruncate.AtEnd, TextColor3 = WHITE, Parent = row,
		})
		react(row, function()
			dot.BackgroundColor3 = Theme[s.Color]
			txt.TextColor3 = key == level and Theme.Text or Theme.SubText
		end)
	end

	shell:Open()
	return shell
end

local function CloseAskPanel(parent, win, onClose, hint, onMinimize, onDestroy)
	local shell = PanelShell(parent, win, onClose, false, 340)
	local card = shell.Card
	InfoTop(card, 1, "power", "Danger", "Close " .. tostring(win.Title) .. "?")
	local text = hint and ("Minimize hides the menu and keeps your script running. " .. hint .. "\n\n") or ""
	New("TextLabel", {
		Text = text .. "Close removes the menu for good. To get it back you'll have to run the script again.",
		TextSize = 13, TextWrapped = true, TextXAlignment = Enum.TextXAlignment.Left, LineHeight = 1.15,
		Size = UDim2.new(1, 0, 0, 0), AutomaticSize = Enum.AutomaticSize.Y, Bind = { TextColor3 = "SubText" },
		LayoutOrder = 2, Parent = card,
	})
	local buttons = New("Frame", { Size = UDim2.new(1, 0, 0, 38), BackgroundTransparency = 1, LayoutOrder = 3, Parent = card })
	List(buttons, 8, true)
	local both = UDim2.new(0.5, -4, 1, 0)
	local quit, quitLbl = KeyButton(buttons, "Close", not hint, hint and both or UDim2.fromScale(1, 1), 1)
	if hint then
		Extra.RedText(quitLbl)
		local mini = KeyButton(buttons, "Minimize", true, both, 2)
		mini.MouseButton1Click:Connect(Tap(Guard(onMinimize)))
	end
	quit.MouseButton1Click:Connect(Tap(Guard(onDestroy)))
	shell:Open()
	return shell
end

function Extra.BlockedPanel(parent, win, log, onClose)
	local old = log.Old
	local tone = old and "Warning" or "Danger"
	local shell = PanelShell(parent, win, onClose, true, 360, tone)
	local card = shell.Card
	local left = Enum.TextXAlignment.Left
	local top = InfoTop(card, 1, old and "refresh-cw" or "shield-close", tone, old and (old.Down and "Couldn't check" or "Time to update") or "You're blocked")
	StatusPill(top.Sub, tone, old and (old.Down and "No answer" or "Old version") or "Access denied", 1)

	local box = New("Frame", {
		Size = UDim2.new(1, 0, 0, 0), AutomaticSize = Enum.AutomaticSize.Y, BackgroundTransparency = 0.9,
		Bind = { BackgroundColor3 = tone }, LayoutOrder = 2, Parent = card,
	})
	Corner(box, 12)
	New("UIStroke", { Thickness = 1, Transparency = 0.55, Bind = { Color = tone }, Parent = box })
	Pad(box, 14, 11, 14, 13)
	List(box, 5)
	local head = New("TextLabel", {
		Text = old and (old.Down and "What happened:" or "What to do:") or "Reason:", FontFace = Fonts.Bold, TextSize = 12, TextXAlignment = left, Size = UDim2.new(1, 0, 0, 15), LayoutOrder = 1, Parent = box,
	})
	react(head, function() head.TextColor3 = Theme[tone]:Lerp(WHITE, 0.3) end)
	New("TextLabel", {
		Text = log.Blocked, FontFace = Fonts.Medium, TextSize = 15, TextWrapped = true, TextXAlignment = left, LineHeight = 1.12,
		Size = UDim2.new(1, 0, 0, 0), AutomaticSize = Enum.AutomaticSize.Y, Bind = { TextColor3 = "Text" }, LayoutOrder = 2, Parent = box,
	})

	local facts = New("Frame", {
		Size = UDim2.new(1, 0, 0, 0), AutomaticSize = Enum.AutomaticSize.Y, BackgroundTransparency = 1, LayoutOrder = 3, Parent = card,
	})
	Pad(facts, 2, 2, 2, 0)
	List(facts, 0)
	local function fact(name, value, order)
		local row = New("Frame", { Size = UDim2.new(1, 0, 0, 28), BackgroundTransparency = 1, LayoutOrder = order, Parent = facts })
		New("TextLabel", {
			Text = name, TextSize = 13, TextXAlignment = left, Size = UDim2.fromScale(0.4, 1), Bind = { TextColor3 = "SubText" }, Parent = row,
		})
		local label = New("TextLabel", {
			Text = value, FontFace = Fonts.Medium, TextSize = 13, TextXAlignment = Enum.TextXAlignment.Right, AnchorPoint = Vector2.new(1, 0),
			Position = UDim2.fromScale(1, 0), Size = UDim2.fromScale(0.6, 1), Bind = { TextColor3 = "Text" }, Parent = row,
		})
		return row, label
	end
	if old then
		fact("Your version", old.Mine, 1)
		if old.Oldest then fact("Oldest that works", old.Oldest, 2) end
	elseif log.Ends then
		local function text()
			if log.Ends == 0 then return "Permanent" end
			local rest = log.Ends - os.clock()
			return rest > 0 and Extra.TimeText(rest) or "Over. Run the script again."
		end
		local _, label = fact(log.Ends == 0 and "Length" or "Time left", text(), 1)
		if log.Ends > 0 then
			Spawn(function()
				while label.Parent and parent.Parent do
					label.Text = text()
					task.wait(1)
				end
			end)
		end
	end
	if log.Id and not old then
		local row, label = fact(log.Key and "Your key" or "Nyx ID", log.Key and maskKey(log.Key) or log.Id, 2)
		label.Position = UDim2.new(1, -60, 0, 0)
		label.FontFace = Fonts.Mono
		local copy, word = KeyButton(row, "Copy", false, UDim2.fromOffset(52, 24), 1)
		copy.AnchorPoint, copy.Position = Vector2.new(1, 0.5), UDim2.fromScale(1, 0.5)
		word.TextSize = 12
		copy.MouseButton1Click:Connect(Tap(Guard(function() word.Text = copyText(log.Id) and "Copied" or "No copy" end)))
	end

	local appeal = log.Appeal
	if old then appeal = old.Get end
	if appeal then
		local note = New("Frame", { Size = UDim2.new(1, 0, 0, 38), BackgroundTransparency = 1, LayoutOrder = 4, Parent = card })
		Pad(note, 2, 0, 2, 0)
		New("TextLabel", {
			Text = old and (appeal.Discord and "The newest version is in our Discord:" or "The newest version is here:")
				or appeal.Discord and "Think this is a mistake? Appeal in our Discord:" or "Think this is a mistake? Appeal on our website:",
			TextSize = 12, TextXAlignment = left, Size = UDim2.new(1, 0, 0, 16), Bind = { TextColor3 = "SubText" }, Parent = note,
		})
		New("TextLabel", {
			Text = appeal.Short, FontFace = Fonts.Medium, TextSize = 13, TextXAlignment = left, TextTruncate = Enum.TextTruncate.AtEnd,
			Position = UDim2.fromOffset(0, 17), Size = UDim2.new(1, 0, 0, 17), Bind = { TextColor3 = "Text" }, Parent = note,
		})
	end
	local buttons = New("Frame", { Size = UDim2.new(1, 0, 0, 38), BackgroundTransparency = 1, LayoutOrder = 5, Parent = card })
	List(buttons, 8, true)
	local quit = KeyButton(buttons, "Close", false, appeal and UDim2.new(0.34, -4, 1, 0) or UDim2.fromScale(1, 1), 1)
	quit.MouseButton1Click:Connect(Tap(Guard(onClose)))
	if appeal then
		local words = appeal.Discord and "Copy Discord invite" or old and "Copy the link" or "Copy appeal link"
		local go, word = KeyButton(buttons, words, true, UDim2.new(0.66, -4, 1, 0), 2)
		local middle = New("Frame", { Size = UDim2.fromScale(1, 1), BackgroundTransparency = 1, ZIndex = 3, Parent = go })
		NonInteract(middle)
		local row = List(middle, 8, true)
		row.HorizontalAlignment, row.VerticalAlignment = Enum.HorizontalAlignment.Center, Enum.VerticalAlignment.Center
		local icon = DrawIcon(middle, appeal.Discord and "message-circle" or "globe", 15, WHITE)
		icon.Holder.LayoutOrder, icon.Holder.ZIndex = 1, 3
		word.AutomaticSize, word.Size, word.LayoutOrder, word.Parent = Enum.AutomaticSize.X, UDim2.fromScale(0, 1), 2, middle
		go.MouseButton1Click:Connect(Tap(Guard(function()
			word.Text = copyText(appeal.Link) and "Copied" or "Can't copy here"
			Delay(1.6, function()
				if word.Parent then word.Text = words end
			end)
		end)))
	end
	shell:Open()
	return shell
end

local function gameList(g)
	local list = type(g.Supported) == "table" and g.Supported or g
	local ids, names, seen = {}, {}, {}
	for k, v in pairs(list) do
		local id, name
		if type(v) == "number" then
			id = v
		elseif type(v) == "string" and tonumber(v) then
			id = tonumber(v)
		elseif type(v) == "string" and type(k) == "number" then
			id, name = k, v
		elseif type(v) == "table" then
			id, name = tonumber(v.Id or v.PlaceId or v.GameId), v.Name
		end
		if id then
			ids[#ids + 1] = id
			if type(name) == "string" and name ~= "" and not seen[name] then
				seen[name] = true
				names[#names + 1] = name
			end
		end
	end
	table.sort(names)
	return ids, names
end

local function inGame(ids)
	for _, id in ipairs(ids) do
		if id == game.PlaceId or id == game.GameId then return true end
	end
	return false
end

local function GamePanel(parent, win, g, names, onClose, onAnyway)
	local tones = { "Accent", "Accent2", "Success", "Warning" }
	local canLoad = g.LoadAnyway ~= false
	local tone = canLoad and "Warning" or "Danger"
	local who = tostring(win.Title or "This script")
	local shell = PanelShell(parent, win, onClose, true, 350)
	local card = shell.Card
	local tall = parent.AbsoluteSize.Y
	if tall < 10 then tall = workspace.CurrentCamera and workspace.CurrentCamera.ViewportSize.Y or 720 end
	local tight = tall < 560
	local hs = tight and 0.6 or 1
	local function z(n) return math.floor(n * hs + 0.5) end

	local top, hero = card, nil
	if tight then
		top = New("Frame", { Size = UDim2.new(1, 0, 0, z(100)), BackgroundTransparency = 1, LayoutOrder = 2, Parent = card })
		local lay = List(top, 12, true)
		lay.HorizontalAlignment = Enum.HorizontalAlignment.Center
		lay.VerticalAlignment = Enum.VerticalAlignment.Center
		hero = New("Frame", { Size = UDim2.fromOffset(z(100), z(100)), BackgroundTransparency = 1, LayoutOrder = 1, Parent = top })
	else
		hero = New("Frame", { Size = UDim2.new(1, 0, 0, 100), BackgroundTransparency = 1, LayoutOrder = 2, Parent = card })
	end
	local halo = Glow(hero, z(200), tone, 0.2, 12)
	local breathe = New("UIScale", { Parent = halo })

	local track = New("Frame", {
		Size = UDim2.fromOffset(z(92), z(92)), AnchorPoint = Vector2.new(0.5, 0.5), Position = UDim2.fromScale(0.5, 0.5),
		BackgroundTransparency = 1, Parent = hero,
	})
	Corner(track, "full")
	New("UIStroke", { Thickness = 1, Transparency = 0.55, Bind = { Color = "Stroke" }, Parent = track })
	local orbit = New("Frame", {
		Size = UDim2.fromScale(1, 1), BackgroundTransparency = 1, Parent = track,
	})
	Corner(orbit, "full")
	local orbitLine = New("UIStroke", { Thickness = 2, Color = WHITE, Parent = orbit })
	local orbitG = New("UIGradient", {
		Transparency = NumberSequence.new({ nkp(0, 0), nkp(0.3, 0.6), nkp(0.5, 1), nkp(1, 1) }), Parent = orbitLine,
	})
	react(orbitG, function() orbitG.Color = ColorSequence.new(Theme[tone], Theme.Accent) end)

	local tile = New("Frame", {
		Size = UDim2.fromOffset(z(70), z(70)), AnchorPoint = Vector2.new(0.5, 0.5), Position = UDim2.fromScale(0.5, 0.5),
		Bind = { BackgroundColor3 = "Element" }, Parent = hero,
	})
	Corner(tile, z(20))
	local tileScale = New("UIScale", { Scale = 0.72, Parent = tile })
	local stand = DrawIcon(tile, "gamepad-2", z(28), Theme.Muted)
	react(stand.Holder, function() stand:Paint(Theme.Muted) end)
	stand.Holder.AnchorPoint = Vector2.new(0.5, 0.5)
	stand.Holder.Position = UDim2.fromScale(0.5, 0.5)
	if (tonumber(game.GameId) or 0) > 0 then
		local thumb = New("ImageLabel", {
			Image = "rbxthumb://type=GameIcon&id=" .. game.GameId .. "&w=150&h=150", Size = UDim2.fromScale(1, 1),
			BackgroundTransparency = 1, ScaleType = Enum.ScaleType.Crop, Parent = tile,
		})
		NonInteract(thumb)
		Corner(thumb, z(20))
		New("UIGradient", { Rotation = 90, Color = ColorSequence.new(WHITE, Color3.new(0.7, 0.7, 0.7)), Parent = thumb })
	end
	New("UIStroke", {
		Thickness = 1.5, Transparency = 0.2, ApplyStrokeMode = Enum.ApplyStrokeMode.Border, Bind = { Color = tone }, Parent = tile,
	})

	local bs = math.max(22, z(28))
	local badge = New("Frame", {
		Size = UDim2.fromOffset(bs, bs), AnchorPoint = Vector2.new(0.5, 0.5), Position = UDim2.new(1, -z(5), 1, -z(5)),
		Bind = { BackgroundColor3 = "Surface" }, Parent = tile,
	})
	Corner(badge, "full")
	local badgeScale = New("UIScale", { Scale = 0, Parent = badge })
	local badgeFill = New("Frame", {
		Size = UDim2.fromOffset(bs - 6, bs - 6), AnchorPoint = Vector2.new(0.5, 0.5), Position = UDim2.fromScale(0.5, 0.5),
		Bind = { BackgroundColor3 = tone }, Parent = badge,
	})
	Corner(badgeFill, "full")
	New("UIGradient", { Rotation = 90, Color = ColorSequence.new(WHITE, Color3.new(0.82, 0.82, 0.82)), Parent = badgeFill })
	local mark = DrawIcon(badgeFill, canLoad and "alert-triangle" or "x", (canLoad and 12 or 13) - (tight and 2 or 0), Theme.Background)
	mark.Holder.AnchorPoint = Vector2.new(0.5, 0.5)
	mark.Holder.Position = UDim2.new(0.5, 0, 0.5, canLoad and -1 or 0)
	react(mark.Holder, function() mark:Paint(Theme.Background) end)

	local side = card
	if tight then
		side = New("Frame", {
			AutomaticSize = Enum.AutomaticSize.X, Size = UDim2.fromOffset(0, z(100)), BackgroundTransparency = 1, LayoutOrder = 2, Parent = top,
		})
		List(side, 5).VerticalAlignment = Enum.VerticalAlignment.Center
	end
	StatusPill(side, tone, canLoad and "Unsupported game" or "Not available here", 3)

	local nameLbl = New("TextLabel", {
		Text = placeName or "This game", FontFace = Fonts.Heavy, TextSize = 20, TextTruncate = Enum.TextTruncate.AtEnd,
		Size = UDim2.new(1, 0, 0, 24), LayoutOrder = 4, Parent = side,
	})
	if tight then
		nameLbl.AutomaticSize = Enum.AutomaticSize.X
		nameLbl.Size = UDim2.fromOffset(0, 24)
		nameLbl.TextXAlignment = Enum.TextXAlignment.Left
		New("UISizeConstraint", { MaxSize = Vector2.new(298 - z(100), 24), Parent = nameLbl })
		Clip(nameLbl, 298 - z(100))
	end
	if not placeName then
		Spawn(function()
			local n = fetchPlaceName()
			if n and nameLbl.Parent then
				nameLbl.Text = n
				if tight then Clip(nameLbl, 298 - z(100)) end
			end
		end)
	end
	local message
	if g.Note then
		message = tostring(g.Note)
	elseif canLoad then
		message = who .. " doesn't support this game yet. You can still load it, but some features may not work."
	elseif #names > 0 then
		message = who .. " only works in the games below. Join one of them and run it again."
	elseif g.Link then
		message = who .. " only works in certain games. Copy the link to see which ones, then run it again there."
	else
		message = who .. " only works in certain games, and this isn't one of them."
	end
	New("TextLabel", {
		Text = message, TextSize = 13, TextWrapped = true, LineHeight = 1.15, Size = UDim2.new(1, 0, 0, 0),
		AutomaticSize = Enum.AutomaticSize.Y, Bind = { TextColor3 = "SubText" }, LayoutOrder = 5, Parent = card,
	})

	if #names > 0 then
		local box = GroupBox(card, 6, 12, 10, 8)
		local cap = Caption(box, canLoad and "WORKS IN" or "ONLY WORKS IN", 1)
		if #names <= 6 then
			local flow = New("Frame", {
				Size = UDim2.new(1, 0, 0, 0), AutomaticSize = Enum.AutomaticSize.Y, BackgroundTransparency = 1, LayoutOrder = 2, Parent = box,
			})
			local flowLay = List(flow, 6, true)
			local wraps = pcall(function() flowLay.Wraps = true end)
			local function chip(text, order, more)
				local c = New("Frame", {
					AutomaticSize = Enum.AutomaticSize.X, Size = UDim2.fromOffset(0, 24), LayoutOrder = order,
					Bind = { BackgroundColor3 = "Raised" }, Parent = flow,
				})
				Corner(c, "full")
				Pad(c, more and 10 or 9, 0, 10, 0)
				New("UIStroke", { Thickness = 1, Transparency = 0.4, ApplyStrokeMode = Enum.ApplyStrokeMode.Border, Bind = { Color = "Stroke" }, Parent = c })
				List(c, 6, true).VerticalAlignment = Enum.VerticalAlignment.Center
				if not more then
					local dot = New("Frame", { Size = UDim2.fromOffset(6, 6), Bind = { BackgroundColor3 = "Success" }, LayoutOrder = 1, Parent = c })
					Corner(dot, "full")
				end
				local l = New("TextLabel", {
					Text = text, TextSize = 12, AutomaticSize = Enum.AutomaticSize.X, Size = UDim2.fromScale(0, 1),
					TextTruncate = Enum.TextTruncate.AtEnd, LayoutOrder = 2, Bind = { TextColor3 = more and "SubText" or "Text" }, Parent = c,
				})
				New("UISizeConstraint", { MaxSize = Vector2.new(150, 24), Parent = l })
				Clip(l, 150)
			end
			local shown = math.min(#names, wraps and 6 or 2)
			for i = 1, shown do chip(names[i], i) end
			if #names > shown then chip("+" .. (#names - shown) .. " more", shown + 1, true) end
		else
			New("TextLabel", {
				Text = #names .. " GAMES", FontFace = Fonts.Mono, TextSize = 10, TextXAlignment = Enum.TextXAlignment.Right,
				Size = UDim2.fromScale(1, 1), Bind = { TextColor3 = "Muted" }, Parent = cap,
			})
			local ROW = 30
			local rows = {}
			local query
			if #names > 8 then
				local field = New("Frame", { Size = UDim2.new(1, 0, 0, 30), LayoutOrder = 2, Bind = { BackgroundColor3 = "Raised" }, Parent = box })
				Corner(field, 8)
				local fieldLine = New("UIStroke", {
					Thickness = 1, Transparency = 0.4, ApplyStrokeMode = Enum.ApplyStrokeMode.Border, Color = Theme.Stroke, Parent = field,
				})
				local focused = false
				local glass = DrawIcon(field, "search", 13, Theme.Muted)
				glass.Holder.AnchorPoint = Vector2.new(0, 0.5)
				glass.Holder.Position = UDim2.new(0, 10, 0.5, 0)
				query = New("TextBox", {
					Text = "", PlaceholderText = "Search " .. #names .. " games", TextSize = 12, ClearTextOnFocus = false,
					TextXAlignment = Enum.TextXAlignment.Left, Position = UDim2.fromOffset(30, 0), Size = UDim2.new(1, -38, 1, 0),
					Bind = { PlaceholderColor3 = "Muted" }, Parent = field,
				})
				query.Focused:Connect(Guard(function()
					focused = true
					Spring(fieldLine, { Color = Theme[tone], Transparency = 0.1 }, Presets.Smooth)
					glass:Paint(Theme[tone])
				end))
				query.FocusLost:Connect(Guard(function()
					focused = false
					Spring(fieldLine, { Color = Theme.Stroke, Transparency = 0.4 }, Presets.Gentle)
					glass:Paint(Theme.Muted)
				end))
				react(field, function()
					local c = focused and Theme[tone] or Theme.Stroke
					Snap(fieldLine, { Color = c })
					glass:Paint(focused and Theme[tone] or Theme.Muted)
				end)
			end
			local fits = tall >= 700 and 4.5 or tall >= 560 and 3.5 or 2.5
			local view = New("Frame", {
				Size = UDim2.new(1, 0, 0, math.floor(fits * (ROW + 4))), BackgroundTransparency = 1, LayoutOrder = 3, Parent = box,
			})
			local scroller = New("ScrollingFrame", {
				Size = UDim2.fromScale(1, 1), CanvasSize = UDim2.new(), AutomaticCanvasSize = Enum.AutomaticSize.Y,
				ScrollingDirection = Enum.ScrollingDirection.Y, ScrollBarThickness = 3, ScrollBarImageTransparency = 0.35,
				BorderSizePixel = 0, BackgroundTransparency = 1, Bind = { ScrollBarImageColor3 = tone }, Parent = view,
			})
			List(scroller, 4)
			Pad(scroller, 0, 0, 9, 0)
			local empty = New("TextLabel", {
				Text = "No games match that", TextSize = 12, Size = UDim2.fromScale(1, 1), Visible = false,
				Bind = { TextColor3 = "Muted" }, Parent = view,
			})
			for i, name in ipairs(names) do
				local r = New("Frame", { Size = UDim2.new(1, 0, 0, ROW), LayoutOrder = i, Bind = { BackgroundColor3 = "Raised" }, Parent = scroller })
				Corner(r, 8)
				local sum = 0
				for b = 1, #name do sum = sum + string.byte(name, b) end
				local hue = tones[sum % #tones + 1]
				local tag = New("Frame", {
					Size = UDim2.fromOffset(20, 20), AnchorPoint = Vector2.new(0, 0.5), Position = UDim2.new(0, 5, 0.5, 0),
					BackgroundTransparency = 0.8, Bind = { BackgroundColor3 = hue }, Parent = r,
				})
				Corner(tag, 6)
				local initial = New("TextLabel", {
					Text = string.upper(string.match(name, "%w") or "?"), FontFace = Fonts.Bold, TextSize = 11, Size = UDim2.fromScale(1, 1),
					TextColor3 = WHITE, Parent = tag,
				})
				react(initial, function() initial.TextColor3 = Theme[hue]:Lerp(WHITE, 0.35) end)
				New("TextLabel", {
					Text = name, TextSize = 13, TextXAlignment = Enum.TextXAlignment.Left, TextTruncate = Enum.TextTruncate.AtEnd,
					Position = UDim2.fromOffset(33, 0), Size = UDim2.new(1, -58, 1, 0), Parent = r,
				})
				local tick = DrawIcon(r, "check", 12, Theme.Success)
				tick.Holder.AnchorPoint = Vector2.new(1, 0.5)
				tick.Holder.Position = UDim2.new(1, -9, 0.5, 0)
				tick.Holder.ImageTransparency = 0.35
				react(tick.Holder, function() tick:Paint(Theme.Success) end)
				OnHover(r, function() Spring(r, { BackgroundColor3 = Theme.Hover }, Presets.Smooth) end,
					function() Spring(r, { BackgroundColor3 = Theme.Raised }, Presets.Gentle) end)
				rows[i] = { frame = r, key = string.lower(name) }
			end
			if query then
				query:GetPropertyChangedSignal("Text"):Connect(Guard(function()
					local q = string.lower(query.Text):match("^%s*(.-)%s*$")
					local any = false
					for _, r in ipairs(rows) do
						local on = q == "" or string.find(r.key, q, 1, true) ~= nil
						r.frame.Visible = on
						any = any or on
					end
					empty.Visible = not any
					scroller.CanvasPosition = Vector2.new()
				end))
			end
		end
	end

	local row = New("Frame", { Size = UDim2.new(1, 0, 0, 38), BackgroundTransparency = 1, LayoutOrder = 8, Parent = card })
	List(row, 8, true)
	local half = UDim2.new(0.5, -4, 1, 0)
	local linkBtn = not canLoad and g.Link ~= nil
	local quit = KeyButton(row, "Close", not canLoad and not linkBtn, (canLoad or linkBtn) and half or UDim2.fromScale(1, 1), 1)
	quit.MouseButton1Click:Connect(Tap(Guard(onClose)))
	if canLoad then
		local go = KeyButton(row, "Load anyway", true, half, 2)
		go.MouseButton1Click:Connect(Tap(Guard(onAnyway)))
	elseif linkBtn then
		local get, getLbl = KeyButton(row, "Copy games link", true, half, 2)
		local shownLink
		get.MouseButton1Click:Connect(Tap(Guard(function()
			if copyText(g.Link) then
				getLbl.Text = "Link copied"
				Delay(2, function() if getLbl.Parent then getLbl.Text = "Copy games link" end end)
			elseif not shownLink then
				shownLink = New("TextLabel", {
					Text = tostring(g.Link), FontFace = Fonts.Mono, TextSize = 11, TextWrapped = true, Size = UDim2.new(1, 0, 0, 0),
					AutomaticSize = Enum.AutomaticSize.Y, LayoutOrder = 9, Bind = { TextColor3 = "SubText" }, Parent = card,
				})
				shell.RefitSoon()
			end
		end)))
	end

	local function footLink(text, icon, order, onClick)
		local b = New("TextButton", { Text = "", Size = UDim2.new(1, 0, 0, 18), BackgroundTransparency = 1, LayoutOrder = order, Parent = card })
		local lay = List(b, 6, true)
		lay.HorizontalAlignment = Enum.HorizontalAlignment.Center
		lay.VerticalAlignment = Enum.VerticalAlignment.Center
		local ic = DrawIcon(b, icon, 13, Theme.Muted)
		ic.Holder.LayoutOrder = 1
		local l = New("TextLabel", {
			Text = text, FontFace = Fonts.Medium, TextSize = 12, AutomaticSize = Enum.AutomaticSize.X, Size = UDim2.fromScale(0, 1),
			LayoutOrder = 2, TextColor3 = Theme.SubText, Parent = b,
		})
		local tint = Proxy({ C = Theme.SubText }, function(v)
			l.TextColor3 = v.C
			ic:Paint(v.C)
		end)
		react(b, function() Snap(tint, { C = Theme.SubText }) end)
		OnHover(b, function() Spring(tint, { C = Theme.Text }, Presets.Smooth) end,
			function() Spring(tint, { C = Theme.SubText }, Presets.Gentle) end)
		b.MouseButton1Click:Connect(Tap(Guard(function() onClick(l, tint) end)))
	end
	local function copied(l, tint, text, back)
		l.Text = text
		Snap(tint, { C = Theme.Success })
		Spring(tint, { C = Theme.SubText }, Presets.Gentle)
		Delay(2, function() if l.Parent then l.Text = back end end)
	end
	if canLoad and g.Link then
		footLink("Copy the supported games link", "link", 9, function(l, tint)
			if copyText(g.Link) then copied(l, tint, "Link copied to your clipboard", "Copy the supported games link") else l.Text = tostring(g.Link) end
		end)
	end
	local idText = "Place ID " .. tostring(game.PlaceId)
	footLink(idText, "copy", 10, function(l, tint)
		if copyText(game.PlaceId) then copied(l, tint, "Place ID copied", idText) end
	end)

	shell:Open()
	Delay(0.12, function() Spring(tileScale, { Scale = 1 }, Presets.Bouncy) end)
	Delay(0.45, function()
		Snap(badge, { Rotation = -45 })
		Spring(badgeScale, { Scale = 1 }, Presets.Pop)
		Spring(badge, { Rotation = 0 }, Presets.Bouncy)
	end)
	local spin, clock = 0, 0
	local ticker
	ticker = function(dt)
		if not card.Parent then Tickers[ticker] = nil; return end
		if Settings.ReduceMotion then return end
		clock = clock + dt
		spin = (spin + dt * 110) % 360
		orbitG.Rotation = spin
		breathe.Scale = 1 + math.sin(clock * 1.7) * 0.06
	end
	Tickers[ticker] = true
	return shell
end

local PLAN_STYLE = {
	free = { Icon = "user", Color = "SubText" },
	premium = { Icon = "crown", Color = "Accent" },
	pro = { Icon = "rocket", Color = "Accent2" },
	ultra = { Icon = "gem", Color = "Warning" },
}
local PLAN_FALLBACK = { PLAN_STYLE.free, PLAN_STYLE.premium, PLAN_STYLE.pro, PLAN_STYLE.ultra }

function Extra.Robux(v)
	if v == nil or v == false or v == "" then return nil end
	local n = tonumber(v)
	if not n then return tostring(v) end
	local text = string.format("%.0f", n)
	repeat
		local more
		text, more = text:gsub("^(%-?%d+)(%d%d%d)", "%1,%2")
	until more == 0
	return "\238\128\130 " .. text
end

local function PlanList(po)
	local src = type(po.Plans) == "table" and #po.Plans > 0 and po.Plans or { "Free", "Premium", "Pro", "Ultra" }
	local out = {}
	for i, p in ipairs(src) do
		local e = type(p) == "table" and p or { Name = tostring(p) }
		local name = tostring(e.Name or ("Plan " .. i))
		local style = PLAN_STYLE[string.lower(name)] or PLAN_FALLBACK[math.min(i, #PLAN_FALLBACK)]
		local perks = e.Perks or (type(po.Perks) == "table" and po.Perks[name]) or {}
		if type(perks) ~= "table" then perks = { tostring(perks) } end
		if e.Icon ~= nil and not (type(e.Icon) == "string" and IconData[e.Icon]) then
			Report("Plan '" .. name .. "'", "unknown icon '" .. tostring(e.Icon) .. "' (Nyx.Icons lists them all)")
		end
		local col = e.Color
		if not (typeof(col) == "Color3" or (type(col) == "string" and typeof(Theme[col]) == "Color3")) then col = style.Color end
		out[i] = {
			Name = name, Rank = i,
			Icon = type(e.Icon) == "string" and IconData[e.Icon] and e.Icon or style.Icon,
			Color = col,
			Price = e.Price or (type(po.Prices) == "table" and po.Prices[name]) or nil,
			Robux = Extra.Robux(e.Robux or (type(po.Robux) == "table" and po.Robux[name]) or nil),
			Perks = perks, Link = e.Link,
		}
	end
	return out
end

local function findPlan(plans, name)
	if type(name) ~= "string" then return nil end
	name = string.lower(name)
	for i, p in ipairs(plans) do
		if string.lower(p.Name) == name then return i end
	end
	return nil
end
Extra.FindPlan = findPlan

local function PlanPanel(parent, win, onClose)
	local po, plans = win._planOpts, win._plans
	local cur = findPlan(plans, win.Plan) or 1
	local plan = plans[cur]
	local highest = cur >= #plans
	local hasLink = type(po.UpgradeLink) == "string" and po.UpgradeLink ~= ""
	for i = cur + 1, #plans do
		if type(plans[i].Link) == "string" then hasLink = true end
	end
	local canUpgrade = not highest and (hasLink or type(po.OnUpgrade) == "function")
	local target = canUpgrade and cur + 1 or nil

	local shell = PanelShell(parent, win, onClose, false, 380)
	local card = shell.Card
	local top = InfoTop(card, 2, plan.Icon, plan.Color, plan.Name .. " plan")
	New("TextLabel", {
		Text = "Your current plan", TextSize = 12, AutomaticSize = Enum.AutomaticSize.X, Size = UDim2.fromScale(0, 1),
		LayoutOrder = 1, Bind = { TextColor3 = "SubText" }, Parent = top.Sub,
	})
	New("TextLabel", {
		Text = po.Note or highest and "You're on the highest plan. Thanks for the support!" or "Upgrade to unlock more features.",
		TextSize = 13, TextWrapped = true, TextXAlignment = Enum.TextXAlignment.Left,
		Size = UDim2.new(1, 0, 0, 0), AutomaticSize = Enum.AutomaticSize.Y, LineHeight = 1.15,
		Bind = { TextColor3 = "SubText" }, LayoutOrder = 3, Parent = card,
	})

	local box = GroupBox(card, 4, 6, 6, 2)
	local rows = {}
	local upLbl
	local function paintRows(instant)
		for i, r in ipairs(rows) do
			local c = resolveColor(r.plan.Color)
			r.icon:Paint(c:Lerp(WHITE, 0.2))
			r.stroke.Color = c
			local bg = i == cur and 0 or i == target and 0.45 or 1
			local st = i == target and 0.3 or 1
			if instant then
				Snap(r.row, { BackgroundTransparency = bg })
				Snap(r.stroke, { Transparency = st })
			else
				Spring(r.row, { BackgroundTransparency = bg }, Presets.Smooth)
				Spring(r.stroke, { Transparency = st }, Presets.Smooth)
			end
		end
		if upLbl and target then upLbl.Text = "Upgrade to " .. plans[target].Name end
	end
	for i, p in ipairs(plans) do
		local row = New("TextButton", {
			Text = "", Size = UDim2.new(1, 0, 0, 40), BackgroundTransparency = 1, LayoutOrder = i,
			Bind = { BackgroundColor3 = "Hover" }, Parent = box,
		})
		Corner(row, 8)
		local stroke = New("UIStroke", { Thickness = 1, Transparency = 1, ApplyStrokeMode = Enum.ApplyStrokeMode.Border, Parent = row })
		local ic = DrawIcon(row, p.Icon, 16, WHITE)
		ic.Holder.AnchorPoint = Vector2.new(0, 0.5)
		ic.Holder.Position = UDim2.new(0, 11, 0.5, 0)
		local perks = #p.Perks > 0
		New("TextLabel", {
			Text = p.Name, FontFace = Fonts.Bold, TextSize = 13, Size = UDim2.new(1, -135, 0, 16),
			Position = UDim2.fromOffset(37, perks and 5 or 12),
			TextXAlignment = Enum.TextXAlignment.Left, TextTruncate = Enum.TextTruncate.AtEnd, Parent = row,
		})
		if perks then
			New("TextLabel", {
				Text = table.concat(p.Perks, " \194\183 "), TextSize = 11,
				Size = UDim2.new(1, -135, 0, 14), Position = UDim2.fromOffset(37, 21), TextXAlignment = Enum.TextXAlignment.Left,
				TextTruncate = Enum.TextTruncate.AtEnd, Bind = { TextColor3 = "SubText" }, Parent = row,
			})
		end
		local right = New("Frame", {
			Size = UDim2.new(0, 80, 1, 0), AnchorPoint = Vector2.new(1, 0), Position = UDim2.new(1, -10, 0, 0),
			BackgroundTransparency = 1, Parent = row,
		})
		local rl = List(right, 0)
		rl.HorizontalAlignment = Enum.HorizontalAlignment.Right
		rl.VerticalAlignment = Enum.VerticalAlignment.Center
		if i == cur then
			StatusPill(right, p.Color, "Current", 1)
		else
			local costs = {}
			if i < cur then
				costs[1] = "Included"
			else
				if p.Price then costs[1] = tostring(p.Price) end
				if p.Robux then costs[#costs + 1] = p.Robux end
			end
			for n, text in ipairs(costs) do
				New("TextLabel", {
					Text = text, FontFace = Fonts.Medium, TextSize = 12, TextXAlignment = Enum.TextXAlignment.Right,
					AutomaticSize = Enum.AutomaticSize.X, Size = UDim2.fromOffset(0, #costs > 1 and 16 or 40), LayoutOrder = n,
					Bind = { TextColor3 = i < cur and "Muted" or "SubText" }, Parent = right,
				})
			end
		end
		rows[i] = { row = row, stroke = stroke, icon = ic, plan = p }
		if canUpgrade and i > cur then
			OnHover(row, function()
				if target ~= i then Spring(row, { BackgroundTransparency = 0.7 }, Presets.Smooth) end
			end, function() paintRows() end)
			row.MouseButton1Click:Connect(Tap(Guard(function()
				target = i
				paintRows()
			end)))
		end
	end

	local status = New("TextLabel", {
		Text = "", TextSize = 12, TextWrapped = true, Size = UDim2.new(1, 0, 0, 0), AutomaticSize = Enum.AutomaticSize.Y,
		Visible = false, TextColor3 = Theme.SubText, LayoutOrder = 5, Parent = card,
	})
	local buttons = New("Frame", { Size = UDim2.new(1, 0, 0, 38), BackgroundTransparency = 1, LayoutOrder = 6, Parent = card })
	List(buttons, 8, true)
	if canUpgrade then
		local later = KeyButton(buttons, "Not now", false, UDim2.new(0.5, -4, 1, 0), 1)
		local up
		up, upLbl = KeyButton(buttons, "", true, UDim2.new(0.5, -4, 1, 0), 2)
		later.MouseButton1Click:Connect(Tap(Guard(function() onClose() end)))
		up.MouseButton1Click:Connect(Tap(Guard(function()
			local to = plans[target]
			if type(po.OnUpgrade) == "function" then Spawn(po.OnUpgrade, plan.Name, to.Name) end
			local link = to.Link or po.UpgradeLink
			if type(link) == "string" and link ~= "" then
				status.Visible = true
				if copyText(link) then
					status.Text = "Upgrade link copied. Open it in your browser to get " .. to.Name .. "."
					status.TextColor3 = Theme.Success
				else
					status.Text = link
					status.TextColor3 = Theme.SubText
				end
				shell.RefitSoon()
			end
		end)))
	else
		local done = KeyButton(buttons, "Done", true, UDim2.fromScale(1, 1), 1)
		done.MouseButton1Click:Connect(Tap(Guard(function() onClose() end)))
	end
	paintRows(true)
	react(box, function() paintRows(true) end)

	shell:Open()
	return shell
end

local notifGui, notifHolder, notifList, notifK = nil, nil, nil, 1
local notifCount = 0

local NOTIF_SPOTS = {
	BottomRight = { 1, 1 }, BottomLeft = { 0, 1 }, TopRight = { 1, 0 }, TopLeft = { 0, 0 },
}
local function notifSpot()
	return NOTIF_SPOTS[Settings.Notifications.Position] or NOTIF_SPOTS.BottomRight
end
local function notifSide()
	return notifSpot()[1] == 0 and -1 or 1
end
local function placeNotifs()
	if not notifHolder then return end
	local spot = notifSpot()
	local x, y = spot[1], spot[2]
	notifHolder.AnchorPoint = Vector2.new(x, y)
	notifHolder.Position = UDim2.new(x, x == 1 and -20 or 20, y, y == 1 and -20 or 20)
	notifList.VerticalAlignment = y == 1 and Enum.VerticalAlignment.Bottom or Enum.VerticalAlignment.Top
	notifList.HorizontalAlignment = x == 1 and Enum.HorizontalAlignment.Right or Enum.HorizontalAlignment.Left
end

local function ensureNotifHolder()
	if notifGui and notifGui.Parent then return end
	notifGui = New("ScreenGui", {
		Name = HttpService:GenerateGUID(false), ResetOnSpawn = false, DisplayOrder = 1000,
		ZIndexBehavior = Enum.ZIndexBehavior.Sibling,
	})
	notifGui.Enabled = not Extra.Hushed
	Mount(notifGui)
	notifK = Handheld() and 0.78 or 1
	notifHolder = New("Frame", { Size = UDim2.new(0, 330, 1 / notifK, -40 / notifK), BackgroundTransparency = 1, Parent = notifGui })
	if notifK ~= 1 then New("UIScale", { Scale = notifK, Parent = notifHolder }) end
	notifList = New("UIListLayout", { Padding = UDim.new(0, 10), SortOrder = Enum.SortOrder.LayoutOrder, Parent = notifHolder })
	placeNotifs()
	Extra.Toasts.Live = {}
end

Extra.Toasts = { Live = {}, Queue = {} }
function Extra.DropToasts()
	if notifGui then notifGui:Destroy() end
	notifGui = nil
	Extra.Toasts.Live, Extra.Toasts.Queue = {}, {}
end
function Extra.ToastRoom()
	local most = Settings.Notifications.Max
	if most == false then return true end
	local live = Extra.Toasts.Live
	if #live == 0 then return true end
	if #live >= math.max(math.floor(tonumber(most) or 5), 1) then return false end
	local tall = notifHolder and notifHolder.Parent and notifHolder.AbsoluteSize.Y / notifK or 0
	if tall < 60 then return true end
	local used = 84
	for _, sh in ipairs(live) do used = used + sh.Tall + 10 end
	return used <= tall
end
function Extra.ToastGone(sh)
	local live = Extra.Toasts.Live
	for i, one in ipairs(live) do
		if one == sh then
			table.remove(live, i)
			Delay(0.12, Extra.NextToast)
			return
		end
	end
end
function Extra.NextToast()
	local queue = Extra.Toasts.Queue
	while #queue > 0 and Extra.ToastRoom() do
		local item = table.remove(queue, 1)
		item.Shell = Extra.ShowToast(item)
	end
end
function Extra.HushToasts(on)
	Extra.Hushed = on
	if notifGui then notifGui.Enabled = not on end
end

Extra.ToastLooks = { classic = "Classic", card = "Card", compact = "Compact" }
Extra.ToastTimers = { auto = "Auto", bar = "Bar", outline = "Outline", seconds = "Seconds", ring = "Ring", none = "None" }

function Extra.ToastWord(list, v, what, names)
	if v == nil then return nil end
	if v == false then v = "None" end
	local word = list[string.lower(tostring(v))]
	if not word then Report("Notifications", what .. " should be " .. names .. ", not " .. tostring(v)) end
	return word
end

function Extra.ToastStyle(o)
	local rules = Settings.Notifications
	local looks, timers = "\"Classic\", \"Card\" or \"Compact\"", "\"Bar\", \"Outline\", \"Seconds\", \"Ring\", \"None\" or \"Auto\""
	local look = Extra.ToastWord(Extra.ToastLooks, o.Look, "Look", looks) or Extra.ToastLooks[string.lower(tostring(rules.Look))] or "Classic"
	local timer = Extra.ToastWord(Extra.ToastTimers, o.Timer, "Timer", timers) or Extra.ToastTimers[string.lower(tostring(rules.Timer))] or "Auto"
	if timer == "Auto" then timer = look == "Classic" and "Bar" or "Outline" end
	return look, timer
end

function Extra.Sweep(parent, thick, corner, z)
	local api = { Clips = {}, Lines = {}, Turns = {} }
	local cut = NumberSequence.new({ nkp(0, 0), nkp(0.496, 0), nkp(0.504, 1), nkp(1, 1) })
	for side = 1, 2 do
		local clip = New("Frame", {
			Size = UDim2.fromScale(0.5, 1), Position = UDim2.fromScale(side == 1 and 0.5 or 0, 0), BackgroundTransparency = 1, ClipsDescendants = true,
			Visible = false, ZIndex = z or 1, Parent = parent,
		})
		NonInteract(clip)
		local face = New("Frame", {
			Size = UDim2.new(2, -2 * thick, 1, -2 * thick), Position = UDim2.new(side == 1 and -1 or 0, thick, 0, thick), BackgroundTransparency = 1, Parent = clip,
		})
		if corner == "full" then Corner(face, "full") else New("UICorner", { CornerRadius = UDim.new(0, math.max(corner - thick, 0)), Parent = face }) end
		local line = New("UIStroke", { Thickness = thick, Color = WHITE, ApplyStrokeMode = Enum.ApplyStrokeMode.Border, Parent = face })
		api.Clips[side], api.Lines[side] = clip, line
		api.Turns[side] = New("UIGradient", { Transparency = cut, Rotation = side == 1 and 0 or 180, Parent = line })
	end
	function api.Turn(angle)
		angle = math.clamp(angle, 0, 360)
		api.Clips[1].Visible = angle > 0.4
		api.Clips[2].Visible = angle > 180.4
		api.Turns[1].Rotation = math.min(angle, 180)
		api.Turns[2].Rotation = math.max(angle, 180)
	end
	function api.Paint(color) api.Lines[1].Color, api.Lines[2].Color = color, color end
	return api
end

function Extra.EdgeAngle(part, w, h)
	local s = math.clamp(part, 0, 1) * 2 * (w + h)
	local x, y
	if s <= w / 2 then
		x, y = s, -h / 2
	elseif s <= w / 2 + h then
		x, y = w / 2, s - w / 2 - h / 2
	elseif s <= w * 1.5 + h then
		x, y = w - (s - h), h / 2
	elseif s <= w * 1.5 + 2 * h then
		x, y = -w / 2, h / 2 - (s - w * 1.5 - h)
	else
		x, y = s - 2 * (w + h), -h / 2
	end
	local angle = math.deg(math.atan2(x / w, -y / h))
	if angle < 0 then angle = angle + 360 end
	if part >= 1 then angle = 360 end
	return angle
end

local function toastShell(color)
	ensureNotifHolder()
	notifHolder.Visible = true
	notifCount = notifCount + 1
	local sh = { Tall = 84 }
	sh.wrap = New("Frame", {
		Size = UDim2.new(1, 0, 0, 0), BackgroundTransparency = 1, LayoutOrder = notifCount, Parent = notifHolder,
	})
	sh.toast = New("Frame", {
		Size = UDim2.new(1, 0, 0, 64), Position = UDim2.fromOffset(46 * notifSide(), 0), ClipsDescendants = true,
		BackgroundTransparency = 0.04, Bind = { BackgroundColor3 = "Background" }, Parent = sh.wrap,
	})
	sh.corners = { Corner(sh.toast, 14) }
	Shade(sh.toast, 0.3)
	sh.wash = New("Frame", { Size = UDim2.fromScale(1, 1), BackgroundColor3 = color, Parent = sh.toast })
	NonInteract(sh.wash)
	sh.corners[2] = Corner(sh.wash, 14)
	sh.washG = New("UIGradient", {
		Rotation = 12, Transparency = NumberSequence.new({ nkp(0, 0.8), nkp(0.32, 0.94), nkp(1, 1) }), Parent = sh.wash,
	})

	local sheen = New("Frame", {
		Position = UDim2.fromOffset(18, 0), Size = UDim2.new(1, -36, 0, 1), BackgroundColor3 = WHITE,
		BackgroundTransparency = 0.8, Parent = sh.toast,
	})
	NonInteract(sheen)
	New("UIGradient", { Transparency = NumberSequence.new({ nkp(0, 1), nkp(0.22, 0), nkp(0.65, 0.6), nkp(1, 1) }), Parent = sheen })

	local spine = New("Frame", {
		AnchorPoint = Vector2.new(0, 0.5), Position = UDim2.new(0, 6, 0.5, 0), Size = UDim2.new(0, 3, 1, -30),
		BackgroundColor3 = color, BackgroundTransparency = 0.2, Parent = sh.toast,
	})
	NonInteract(spine)
	sh.spine = spine
	Corner(spine, "full")
	New("UIGradient", {
		Rotation = 90, Color = ColorSequence.new(color:Lerp(WHITE, 0.45), color),
		Transparency = NumberSequence.new({ nkp(0, 0.6), nkp(0.45, 0), nkp(1, 0.7) }), Parent = spine,
	})

	sh.rim = New("UIStroke", { Thickness = 1, Color = WHITE, ApplyStrokeMode = Enum.ApplyStrokeMode.Border, Parent = sh.toast })
	sh.rimG = New("UIGradient", {
		Rotation = 20, Color = ColorSequence.new(color:Lerp(WHITE, 0.3), WHITE),
		Transparency = NumberSequence.new({ nkp(0, 0.3), nkp(0.45, 0.88), nkp(1, 0.62) }), Parent = sh.rim,
	})
	sh.inner = New("Frame", {
		Size = UDim2.new(1, 0, 0, 0), AutomaticSize = Enum.AutomaticSize.Y, BackgroundTransparency = 1, Parent = sh.toast,
	})
	sh.pad = Pad(sh.inner, 20, 14, 14, 22)

	local track = New("Frame", {
		AnchorPoint = Vector2.new(0, 1), Position = UDim2.new(0, 20, 1, -10), Size = UDim2.new(1, -34, 0, 2),
		BackgroundColor3 = WHITE, BackgroundTransparency = 0.93, Parent = sh.toast,
	})
	Corner(track, "full")
	sh.track = track
	sh.prog = New("Frame", { Size = UDim2.fromScale(1, 1), BackgroundColor3 = color, Parent = track })
	Corner(sh.prog, "full")
	New("UIGradient", { Transparency = NumberSequence.new({ nkp(0, 0.75), nkp(1, 0) }), Parent = sh.prog })
	local head = New("Frame", {
		AnchorPoint = Vector2.new(0.5, 0.5), Position = UDim2.fromScale(1, 0.5), Size = UDim2.fromOffset(6, 6),
		BackgroundTransparency = 1, Parent = sh.prog,
	})
	Glow(head, 22, color, 0.55, 4)
	local dot = New("Frame", { Size = UDim2.fromScale(1, 1), BackgroundColor3 = color:Lerp(WHITE, 0.6), Parent = head })
	Corner(dot, "full")

	local gloss = New("Frame", {
		Size = UDim2.fromScale(1, 1), BackgroundColor3 = WHITE, BackgroundTransparency = 0.88, ZIndex = 4, Parent = sh.toast,
	})
	NonInteract(gloss)
	sh.corners[3] = Corner(gloss, 14)
	sh.glossG = New("UIGradient", {
		Rotation = 14, Offset = Vector2.new(-1, 0),
		Transparency = NumberSequence.new({ nkp(0, 1), nkp(0.38, 1), nkp(0.5, 0.2), nkp(0.62, 1), nkp(1, 1) }),
		Parent = gloss,
	})
	function sh.shine()
		if not Settings.Effects.Shine or not sh.toast.Parent then return end
		Snap(sh.glossG, { Offset = Vector2.new(-1, 0) })
		Spring(sh.glossG, { Offset = Vector2.new(1, 0) }, Presets.Gentle)
	end

	sh.click = New("TextButton", { Text = "", Size = UDim2.fromScale(1, 1), BackgroundTransparency = 1, ZIndex = 5, Parent = sh.toast })
	return sh
end

local function launchToast(sh, dur, onEnter, onTick)
	local gone, hovered, remaining = false, false, dur
	local live = Extra.Toasts.Live
	live[#live + 1] = sh
	local fade = GroupFade({ sh.toast })
	fade.A = 1

	local function fit()
		if gone then return end
		local h = math.ceil(sh.inner.AbsoluteSize.Y / notifK)
		if h < 10 then return end
		sh.Tall = h
		sh.toast.Size = UDim2.new(1, 0, 0, h)
		Spring(sh.wrap, { Size = UDim2.new(1, 0, 0, h) }, Presets.Smooth)
	end
	sh.inner:GetPropertyChangedSignal("AbsoluteSize"):Connect(Guard(fit))

	local ticker
	local function dismiss()
		if gone then return end
		gone = true
		Tickers[ticker] = nil
		Extra.ToastGone(sh)
		Spring(sh.toast, { Position = UDim2.fromOffset(40 * notifSide(), 0) }, Presets.Smooth)
		Spring(fade, { A = 1 }, Presets.Snappy, function()
			Spring(sh.wrap, { Size = UDim2.new(1, 0, 0, 0) }, Presets.Smooth, function()
				sh.wrap:Destroy()
				notifHolder.Visible = notifHolder:FindFirstChildOfClass("Frame") ~= nil
			end)
		end)
	end
	ticker = function(dt)
		if not sh.toast.Parent then
			Tickers[ticker] = nil
			Extra.ToastGone(sh)
			return
		end
		if not hovered then remaining = remaining - dt end
		if sh.tick then sh.tick(math.clamp(remaining / dur, 0, 1), math.max(remaining, 0)) else sh.prog.Size = UDim2.new(math.clamp(remaining / dur, 0, 1), 0, 1, 0) end
		if onTick then onTick(dt) end
		if remaining <= 0 then dismiss() end
	end

	local function hover(on)
		if gone then return end
		hovered = on
		sh.rimG.Transparency = on and NumberSequence.new({ nkp(0, 0.1), nkp(0.45, 0.7), nkp(1, 0.4) })
			or NumberSequence.new({ nkp(0, 0.3), nkp(0.45, 0.88), nkp(1, 0.62) })
		if sh.hover then sh.hover(on) end
	end
	function sh.renew(seconds) dur, remaining = seconds, seconds end
	sh.click.MouseButton1Click:Connect(Tap(Guard(dismiss)))
	OnHover(sh.click, function() hover(true) end, function() hover(false) end)

	Spawn(function()
		RunService.Heartbeat:Wait()
		if gone or not sh.toast.Parent then return end
		fit()
		Spring(sh.toast, { Position = UDim2.fromOffset(0, 0) }, Presets.Glide)
		Spring(fade, { A = 0 }, Presets.Smooth)
		Tickers[ticker] = true
		if onEnter then onEnter() end
	end)
	return dismiss
end


Extra.Inbox = { List = {}, Unread = 0, Views = {} }

function Extra.InboxTell(fresh)
	for view in pairs(Extra.Inbox.Views) do view(fresh) end
end

function Extra.InboxAdd(o, old)
	if o.Keep == false then return nil end
	local box, list = Extra.Inbox, Extra.Inbox.List
	local most = math.max(math.floor(tonumber(Settings.Notifications.History) or 50), 0)
	if Settings.Notifications.History == false or most == 0 then return nil end
	local entry = old or { Title = nil, Content = nil, Rich = false, Type = "info", Icon = nil, At = 0, Count = 0, Unread = false }
	for i, one in ipairs(list) do
		if one == entry then
			table.remove(list, i)
			break
		end
	end
	local kind = string.lower(tostring(o.Type or "info"))
	entry.Title, entry.Content, entry.Rich = o.Title and tostring(o.Title) or nil, o.Content and tostring(o.Content) or nil, o.RichText == true
	entry.Type, entry.Icon, entry.At, entry.Count = kind, type(o.Icon) == "string" and o.Icon or nil, os.time(), entry.Count + 1
	if not entry.Unread then box.Unread = box.Unread + 1 end
	entry.Unread = true
	table.insert(list, 1, entry)
	while #list > most do
		if list[#list].Unread then box.Unread = box.Unread - 1 end
		list[#list] = nil
	end
	Extra.InboxTell(true)
	return entry
end

function Extra.InboxRead()
	local box = Extra.Inbox
	if box.Unread == 0 then return end
	for _, e in ipairs(box.List) do e.Unread = false end
	box.Unread = 0
	Extra.InboxTell(false)
end

function Library:GetNotifications()
	local out = {}
	for i, e in ipairs(Extra.Inbox.List) do
		out[i] = { Title = e.Title, Content = e.Content, Type = e.Type, Icon = e.Icon, Time = e.At, Count = e.Count, Unread = e.Unread }
	end
	return out
end

function Library:ClearNotifications()
	Extra.Inbox.List, Extra.Inbox.Unread = {}, 0
	Extra.InboxTell(false)
end

function Library:Notify(o)
	if Extra.Stopped then return { Dismiss = function() end } end
	if type(o) == "string" then o = { Content = o } end
	if type(o) ~= "table" then o = {} end
	local toasts, rules = Extra.Toasts, Settings.Notifications
	local same = table.concat({ string.lower(tostring(o.Type or "info")), tostring(o.Title), tostring(o.Content), tostring(o.Icon), tostring(o.RichText) }, "\0")
	if rules.Merge ~= false then
		for _, list in ipairs({ toasts.Live, toasts.Queue }) do
			for _, one in ipairs(list) do
				local item = list == toasts.Live and one.Item or one
				if item and item.Same == same then
					item.Count, item.Options = item.Count + 1, o
					item.Entry = Extra.InboxAdd(o, item.Entry)
					if item.Shell then item.Shell.again(item.Count, Extra.ToastTime(o)) end
					return item.Handle
				end
			end
		end
	end
	local item = { Options = o, Same = same, Count = 1, Shell = nil, Handle = nil, Entry = Extra.InboxAdd(o, nil) }
	item.Handle = {
		Dismiss = function()
			if item.Shell then
				item.Shell.dismiss()
				return
			end
			for i, one in ipairs(Extra.Toasts.Queue) do
				if one == item then
					table.remove(Extra.Toasts.Queue, i)
					break
				end
			end
		end,
	}
	if #toasts.Queue == 0 and Extra.ToastRoom() then
		item.Shell = Extra.ShowToast(item)
	else
		while #toasts.Queue >= math.max(math.floor(tonumber(rules.Waiting) or 20), 1) do table.remove(toasts.Queue, 1) end
		toasts.Queue[#toasts.Queue + 1] = item
	end
	return item.Handle
end

function Extra.ToastTime(o)
	return math.max(tonumber(o.Duration) or tonumber(Settings.Notifications.Duration) or 4.5, 0.5)
end

function Extra.ToastRing(sh, host, color, size)
	local holder = New("Frame", {
		AnchorPoint = Vector2.new(0.5, 0.5), Position = UDim2.fromScale(0.5, 0.5), Size = UDim2.fromOffset(size, size), BackgroundTransparency = 1, Parent = host,
	})
	NonInteract(holder)
	local ring = Extra.Sweep(holder, 2, "full")
	ring.Paint(color:Lerp(WHITE, 0.15))
	ring.Turn(360)
	sh.tick = function(part) ring.Turn(part * 360) end
end

function Extra.ToastClock(sh, timer, color, corner)
	if timer == "Bar" then return end
	sh.track.Visible = false
	sh.pad.PaddingBottom = UDim.new(0, 14)
	sh.tick = function() end
	if timer == "Outline" then
		local round = corner == "full" and "full" or math.floor(corner * Settings.Roundness + 0.5)
		local edge = Extra.Sweep(sh.toast, 2, round, 3)
		edge.Paint(color:Lerp(WHITE, 0.12))
		edge.Turn(360)
		sh.tick = function(part)
			local size = sh.toast.AbsoluteSize
			if size.X < 1 or size.Y < 1 then return end
			edge.Turn(Extra.EdgeAngle(part, size.X, size.Y))
		end
	elseif timer == "Seconds" then
		sh.chip = New("Frame", {
			AnchorPoint = Vector2.new(1, 0), Position = UDim2.new(1, -22, 0, -1), Size = UDim2.fromOffset(0, 20), AutomaticSize = Enum.AutomaticSize.X,
			Bind = { BackgroundColor3 = "Element" }, Parent = sh.inner,
		})
		Corner(sh.chip, "full")
		Pad(sh.chip, 8, 0, 8, 0)
		local left = New("TextLabel", {
			Text = "", FontFace = Fonts.Bold, TextSize = 11, AutomaticSize = Enum.AutomaticSize.X, Size = UDim2.fromScale(0, 1), Bind = { TextColor3 = "SubText" }, Parent = sh.chip,
		})
		sh.tick = function(_, seconds)
			local text = math.max(math.ceil(seconds - 0.02), 0) .. "s"
			if left.Text ~= text then left.Text = text end
		end
	end
end

function Extra.ToastPlain(sh, item, kind, color, look, timer, launch)
	local o = item.Options
	local light, small = color:Lerp(WHITE, 0.2), look == "Compact"
	local glyphs = { info = "info", success = "check-circle-2", warning = "alert-triangle", error = "x-circle" }
	sh.spine.Visible = false
	sh.washG.Transparency = NumberSequence.new({ nkp(0, 0.93), nkp(0.5, 0.98), nkp(1, 1) })
	sh.rimG.Color = ColorSequence.new(WHITE)
	sh.rimG.Transparency = NumberSequence.new({ nkp(0, 0.86), nkp(1, 0.9) })
	Extra.ToastClock(sh, timer, color, small and "full" or 14)
	local low = timer == "Bar" and 18 or 13
	if small then
		for _, c in ipairs(sh.corners) do c.CornerRadius = UDim.new(1, 0) end
		sh.pad.PaddingLeft, sh.pad.PaddingRight, sh.pad.PaddingTop, sh.pad.PaddingBottom = UDim.new(0, 14), UDim.new(0, 16), UDim.new(0, 0), UDim.new(0, 0)
		sh.track.Position, sh.track.Size = UDim2.new(0, 24, 1, -4), UDim2.new(1, -48, 0, 2)
	else
		sh.pad.PaddingLeft, sh.pad.PaddingTop, sh.pad.PaddingBottom = UDim.new(0, 13), UDim.new(0, 13), UDim.new(0, low)
		sh.track.Position, sh.track.Size = UDim2.new(0, 14, 1, -8), UDim2.new(1, -28, 0, 2)
	end

	local px = small and 22 or 38
	local body = New("Frame", { Size = UDim2.new(1, 0, 0, small and 42 or 38), AutomaticSize = Enum.AutomaticSize.Y, BackgroundTransparency = 1, Parent = sh.inner })
	local tile = New("Frame", {
		AnchorPoint = Vector2.new(0, 0.5), Position = UDim2.fromScale(0, 0.5), Size = UDim2.fromOffset(px, px), BackgroundColor3 = color,
		BackgroundTransparency = small and 1 or 0.84, Parent = body,
	})
	Corner(tile, timer == "Ring" and "full" or 10)
	local pop = New("UIScale", { Scale = 0.6, Parent = tile })
	local icon = type(o.Icon) == "string" and o.Icon ~= "" and o.Icon or nil
	local size = small and 17 or 18
	if icon and icon:find("rbxasset") then
		New("ImageLabel", {
			Image = icon, BackgroundTransparency = 1, Size = UDim2.fromOffset(size, size), AnchorPoint = Vector2.new(0.5, 0.5), Position = UDim2.fromScale(0.5, 0.5),
			ImageColor3 = light, Parent = tile,
		})
	else
		if icon and not IconData[icon] then
			Report("Nyx:Notify()", "unknown icon '" .. icon .. "' (Nyx.Icons lists them all)")
			icon = nil
		end
		local ic = DrawIcon(tile, icon or glyphs[kind], size, light)
		ic.Holder.AnchorPoint, ic.Holder.Position = Vector2.new(0.5, 0.5), UDim2.fromScale(0.5, 0.5)
	end
	if timer == "Ring" then Extra.ToastRing(sh, tile, color, small and 28 or 46) end

	local words = tostring(o.Content or "")
	local rich = o.RichText == true
	if words:find("`[^`]+`") then
		if not rich then words = Extra.Plaintext(words) end
		words, rich = words:gsub("`([^`]+)`", '<font color="#' .. color:Lerp(WHITE, 0.5):ToHex() .. '">%1</font>'), true
	end
	local x = px + (small and 9 or 12)
	local side = timer == "Seconds" and 44 or 0
	local text = New("Frame", {
		Position = UDim2.new(0, x, 0, 0), Size = UDim2.new(1, -x - side, 0, small and 42 or 38), AutomaticSize = small and Enum.AutomaticSize.None or Enum.AutomaticSize.Y,
		BackgroundTransparency = 1, ClipsDescendants = small, Parent = body,
	})
	local lay = List(text, small and 8 or 2, small)
	lay.VerticalAlignment = Enum.VerticalAlignment.Center
	local title = New("TextLabel", {
		Text = tostring(o.Title or (words == "" or small and o.Content == nil) and "Notice" or ""), FontFace = Fonts.Bold, TextSize = 14, TextXAlignment = Enum.TextXAlignment.Left, LayoutOrder = 1,
		Size = small and UDim2.fromScale(0, 1) or UDim2.fromScale(1, 0), AutomaticSize = small and Enum.AutomaticSize.X or Enum.AutomaticSize.Y, TextWrapped = not small, Parent = text,
	})
	title.Visible = title.Text ~= ""
	if small then New("UISizeConstraint", { MaxSize = Vector2.new(words == "" and 250 or 170, 42), Parent = title }) end
	Clip(title, small and 250 or 9999)
	Extra.Words(title, "Headings", "Title", o.TitleColor)
	if words ~= "" then
		local para = New("TextLabel", {
			Text = small and words:gsub("%s*\n%s*", " ") or words, RichText = rich, TextSize = 13, TextXAlignment = Enum.TextXAlignment.Left, LayoutOrder = 2, LineHeight = 1.12,
			Size = UDim2.new(1, 0, small and 1 or 0, 0), AutomaticSize = small and Enum.AutomaticSize.None or Enum.AutomaticSize.Y, TextWrapped = not small,
			TextTruncate = small and Enum.TextTruncate.AtEnd or Enum.TextTruncate.None, Bind = { TextColor3 = "SubText" }, Parent = text,
		})
		Extra.Words(para, "Content", "Text", o.TextColor)
		if small then
			local function room() para.Size = UDim2.new(1, title.Visible and -math.ceil(title.AbsoluteSize.X / notifK) - 8 or 0, 1, 0) end
			title:GetPropertyChangedSignal("AbsoluteSize"):Connect(Guard(room))
			room()
		end
	end
	if sh.chip then
		sh.chip.AnchorPoint, sh.chip.Position, sh.chip.Parent = Vector2.new(1, 0.5), UDim2.new(1, 0, 0.5, 0), body
	end

	local times = New("Frame", {
		AnchorPoint = Vector2.new(0.5, 0.5), Position = UDim2.new(1, small and 0 or -2, 0, small and 3 or 2), Size = UDim2.fromOffset(16, 16), AutomaticSize = Enum.AutomaticSize.X,
		BackgroundColor3 = color, Visible = item.Count > 1, ZIndex = 3, Parent = tile,
	})
	Corner(times, "full")
	Pad(times, 4, 0, 4, 0)
	local count = New("TextLabel", {
		Text = tostring(item.Count), FontFace = Fonts.Bold, TextSize = 10, AutomaticSize = Enum.AutomaticSize.X, Size = UDim2.new(0, 8, 1, 0), TextColor3 = WHITE, ZIndex = 3, Parent = times,
	})
	sh.Item = item
	sh.dismiss = launch(sh, Extra.ToastTime(o), function() Spring(pop, { Scale = 1 }, Presets.Bouncy) end)
	function sh.again(n, seconds)
		times.Visible = true
		count.Text = n > 99 and "99+" or tostring(n)
		sh.renew(seconds)
		Snap(pop, { Scale = 0.85 })
		Spring(pop, { Scale = 1 }, Presets.Bouncy)
	end
	return sh
end

function Extra.ShowToast(item)
	local o = item.Options
	local keys = { info = "Accent", success = "Success", warning = "Warning", error = "Danger" }
	local kind = string.lower(tostring(o.Type or "info"))
	if not keys[kind] then kind = "info" end
	local color = Theme[keys[kind]]
	local light = color:Lerp(WHITE, 0.3)
	local sh = toastShell(color)
	local look, timer = Extra.ToastStyle(o)
	if look ~= "Classic" then return Extra.ToastPlain(sh, item, kind, color, look, timer, launchToast) end
	Extra.ToastClock(sh, timer, color, 14)

	local badge = New("Frame", { Position = UDim2.fromOffset(0, 5), Size = UDim2.fromOffset(34, 34), BackgroundTransparency = 1, Parent = sh.inner })
	Glow(badge, 70, color, 0.32, 8)
	local ring = New("Frame", {
		AnchorPoint = Vector2.new(0.5, 0.5), Position = UDim2.fromScale(0.5, 0.5), Size = UDim2.fromOffset(34, 34),
		BackgroundTransparency = 1, Parent = badge,
	})
	Corner(ring, "full")
	local ringLine = New("UIStroke", { Thickness = 1.5, Color = color, Transparency = 1, Parent = ring })
	local disc = New("Frame", {
		AnchorPoint = Vector2.new(0.5, 0.5), Position = UDim2.fromScale(0.5, 0.5), Size = UDim2.fromScale(1, 1),
		BackgroundColor3 = color, BackgroundTransparency = 0.78, Parent = badge,
	})
	Corner(disc, "full")
	New("UIGradient", { Rotation = 90, Transparency = NumberSequence.new({ nkp(0, 0), nkp(1, 0.55) }), Parent = disc })
	local discRim = New("UIStroke", { Thickness = 1, Color = light, Transparency = 0.35, Parent = disc })
	New("UIGradient", { Rotation = 90, Transparency = NumberSequence.new({ nkp(0, 0), nkp(1, 0.75) }), Parent = discRim })
	local pop = New("UIScale", { Scale = 0.5, Parent = disc })

	local iconName = type(o.Icon) == "string" and o.Icon ~= "" and o.Icon or nil
	if iconName and iconName:find("rbxasset") then
		New("ImageLabel", {
			Image = iconName, BackgroundTransparency = 1, Size = UDim2.fromOffset(16, 16), AnchorPoint = Vector2.new(0.5, 0.5),
			Position = UDim2.fromScale(0.5, 0.5), ImageColor3 = light, Parent = disc,
		})
	else
		if iconName and not IconData[iconName] then
			Report("Nyx:Notify()", "unknown icon '" .. iconName .. "' (Nyx.Icons lists them all)")
			iconName = nil
		end
		local icons = { info = "info", success = "check-circle-2", warning = "alert-triangle", error = "x-circle" }
		local ic = DrawIcon(disc, iconName or icons[kind], 16, light)
		ic.Holder.AnchorPoint = Vector2.new(0.5, 0.5)
		ic.Holder.Position = UDim2.fromScale(0.5, 0.5)
	end

	if timer == "Ring" then Extra.ToastRing(sh, disc, color, 42) end
	local close = DrawIcon(sh.inner, "x", 12, Theme.Muted)
	close.Holder.AnchorPoint = Vector2.new(1, 0)
	close.Holder.Position = UDim2.new(1, 0, 0, 3)
	close.Holder.ImageTransparency = 0.25

	local times = New("Frame", {
		AnchorPoint = Vector2.new(1, 0), Position = UDim2.new(1, -20, 0, 0), Size = UDim2.fromOffset(0, 18),
		AutomaticSize = Enum.AutomaticSize.X, BackgroundColor3 = color, BackgroundTransparency = 0.72, Visible = item.Count > 1, Parent = sh.inner,
	})
	Corner(times, "full")
	Pad(times, 7, 0, 7, 0)
	local timesText = New("TextLabel", {
		Text = "x" .. item.Count, FontFace = Fonts.Bold, TextSize = 11, AutomaticSize = Enum.AutomaticSize.X,
		Size = UDim2.fromScale(0, 1), TextColor3 = WHITE, Parent = times,
	})

	local text = New("Frame", {
		Position = UDim2.fromOffset(48 + 10 * notifSide(), 0), Size = UDim2.new(1, -48, 0, 0), AutomaticSize = Enum.AutomaticSize.Y,
		BackgroundTransparency = 1, Parent = sh.inner,
	})
	List(text, 0)

	local chip = New("Frame", {
		Size = UDim2.fromOffset(0, 18), AutomaticSize = Enum.AutomaticSize.X, BackgroundColor3 = color,
		BackgroundTransparency = 0.86, LayoutOrder = 1, Parent = text,
	})
	Corner(chip, "full")
	Pad(chip, 7, 0, 8, 0)
	New("UIStroke", { Thickness = 1, Color = color, Transparency = 0.65, Parent = chip })
	local chipRow = List(chip, 5, true)
	chipRow.VerticalAlignment = Enum.VerticalAlignment.Center
	local pip = New("Frame", { Size = UDim2.fromOffset(4, 4), BackgroundColor3 = light, LayoutOrder = 1, Parent = chip })
	Corner(pip, "full")
	New("TextLabel", {
		Text = string.upper(kind), FontFace = Fonts.Mono, TextSize = 10, AutomaticSize = Enum.AutomaticSize.X,
		Size = UDim2.fromOffset(0, 18), TextColor3 = light, LayoutOrder = 2, Parent = chip,
	})

	local title = New("TextLabel", {
		Text = tostring(o.Title or "Notice"), FontFace = Fonts.Bold, TextSize = 15, TextXAlignment = Enum.TextXAlignment.Left,
		Size = UDim2.new(1, -4, 0, 0), AutomaticSize = Enum.AutomaticSize.Y, TextWrapped = true, LayoutOrder = 2,
		TextColor3 = WHITE, Parent = text,
	})
	Pad(title, 0, 7, 0, 0)
	if not Extra.Words(title, "Headings", "Title", o.TitleColor, WHITE).Look then
		local titleG = New("UIGradient", { Parent = title })
		react(titleG, function() titleG.Color = ColorSequence.new(Theme.Text, Theme.Text:Lerp(light, 0.55)) end)
	end

	if o.Content and o.Content ~= "" then
		local body = tostring(o.Content)
		local rich = o.RichText == true
		if body:find("`[^`]+`") then
			if not rich then body = body:gsub("&", "&amp;"):gsub("<", "&lt;"):gsub(">", "&gt;") end
			local tint = color:Lerp(WHITE, 0.5):ToHex()
			body = body:gsub("`([^`]+)`", function(code)
				return '<font family="' .. Fonts.Mono.Family .. '" size="12" color="#' .. tint .. '">' .. code .. "</font>"
			end)
			rich = true
		end
		local para = New("TextLabel", {
			Text = body, TextSize = 13, TextXAlignment = Enum.TextXAlignment.Left, TextWrapped = true, LineHeight = 1.18,
			RichText = rich, Size = UDim2.new(1, -6, 0, 0), AutomaticSize = Enum.AutomaticSize.Y, LayoutOrder = 3,
			Bind = { TextColor3 = "SubText" }, Parent = text,
		})
		Pad(para, 0, 5, 0, 0)
		Extra.Words(para, "Content", "Text", o.TextColor)
	end

	function sh.hover(on)
		Spring(close.Holder, { ImageColor3 = on and Theme.Text or Theme.Muted }, Presets.Snappy)
	end

	sh.Item = item
	sh.dismiss = launchToast(sh, Extra.ToastTime(o), function()
		Spring(pop, { Scale = 1 }, Presets.Bouncy)
		Spring(text, { Position = UDim2.fromOffset(48, 0) }, Presets.Glide)
		Delay(0.1, function()
			if not sh.toast.Parent then return end
			Snap(ringLine, { Transparency = 0.3 })
			Spring(ring, { Size = UDim2.fromOffset(62, 62) }, Presets.Gentle)
			Spring(ringLine, { Transparency = 1 }, Presets.Gentle)
		end)
		Delay(0.3, sh.shine)
	end)
	function sh.again(count, seconds)
		times.Visible = true
		timesText.Text = count > 999 and "x999+" or "x" .. count
		sh.renew(seconds)
		Snap(pop, { Scale = 0.82 })
		Spring(pop, { Scale = 1 }, Presets.Bouncy)
	end
	return sh
end

local function WelcomeToast(title, keyName, buttonName, icon)
	if Extra.Stopped then return end
	local accent = Theme.Accent
	local sh = toastShell(accent)
	sh.washG.Transparency = NumberSequence.new({ nkp(0, 0.78), nkp(0.5, 0.95), nkp(1, 0.9) })
	sh.rim.Thickness = 1.2
	sh.rimG.Color = ColorSequence.new({ ckp(0, Theme.Accent:Lerp(WHITE, 0.25)), ckp(0.5, Theme.Accent2), ckp(1, Theme.Accent:Lerp(WHITE, 0.25)) })
	sh.rimG.Transparency = NumberSequence.new({ nkp(0, 0), nkp(0.3, 0.75), nkp(0.7, 0.9), nkp(1, 0.4) })

	local markHolder = New("Frame", { Size = UDim2.fromOffset(40, 40), BackgroundTransparency = 1, Parent = sh.inner })
	local logo = Logo(markHolder, 40, icon)
	logo:Set(0)

	local text = New("Frame", {
		Position = UDim2.fromOffset(54, 0), Size = UDim2.new(1, -54, 0, 0), AutomaticSize = Enum.AutomaticSize.Y,
		BackgroundTransparency = 1, Parent = sh.inner,
	})
	List(text, 4)
	New("TextLabel", {
		Text = 'Welcome to <font color="#' .. accent:Lerp(WHITE, 0.35):ToHex() .. '">' .. string.upper(title) .. "</font>",
		RichText = true, FontFace = Fonts.Heavy, TextSize = 15, TextXAlignment = Enum.TextXAlignment.Left,
		Size = UDim2.new(1, 0, 0, 0), AutomaticSize = Enum.AutomaticSize.Y, TextWrapped = true, LayoutOrder = 1, Parent = text,
	})
	local ex = Library.Executor
	New("TextLabel", {
		Text = "v" .. Library.Version .. "  \194\183  " .. ex.Name .. (ex.Version and (" " .. versionText(ex.Version)) or ""),
		FontFace = Fonts.Mono, TextSize = 10, TextXAlignment = Enum.TextXAlignment.Left, TextTruncate = Enum.TextTruncate.AtEnd,
		Size = UDim2.new(1, 0, 0, 13), LayoutOrder = 2, Bind = { TextColor3 = "Muted" }, Parent = text,
	})

	local row = New("Frame", { Size = UDim2.new(1, 0, 0, 24), BackgroundTransparency = 1, LayoutOrder = 3, Parent = text })
	local rowLay = List(row, 6, true)
	rowLay.VerticalAlignment = Enum.VerticalAlignment.Center
	local function words(t, order)
		New("TextLabel", {
			Text = t, TextSize = 13, AutomaticSize = Enum.AutomaticSize.X, Size = UDim2.fromOffset(0, 18),
			LayoutOrder = order, Bind = { TextColor3 = "SubText" }, Parent = row,
		})
	end
	words(IS_TOUCH and "Tap" or "Press", 1)
	local cap = New("Frame", {
		AutomaticSize = Enum.AutomaticSize.X, Size = UDim2.fromOffset(0, 21), LayoutOrder = 2,
		Bind = { BackgroundColor3 = "Element" }, Parent = row,
	})
	Corner(cap, 6)
	Pad(cap, 8, 0, 8, 2)
	Rim(cap, 0.55, 0.9, 0)
	local lip = New("Frame", {
		AnchorPoint = Vector2.new(0, 1), Position = UDim2.new(0, 0, 1, 0), Size = UDim2.new(1, 0, 0, 2),
		BackgroundColor3 = accent, BackgroundTransparency = 0.45, Parent = cap,
	})
	Corner(lip, "full")
	New("TextLabel", {
		Text = IS_TOUCH and buttonName or keyName, FontFace = Fonts.Mono, TextSize = 11, AutomaticSize = Enum.AutomaticSize.X,
		Size = UDim2.fromScale(0, 1), Parent = cap,
	})
	words(IS_TOUCH and "to open or close" or "to show or hide", 3)

	local spin = 0
	launchToast(sh, 7, function()
		logo:Draw(0.1)
		Delay(0.55, sh.shine)
	end, function(dt)
		spin = (spin + dt * 70) % 360
		sh.rimG.Rotation = spin
	end)
end

local function fontFamily(v)
	if typeof(v) == "Font" then return v.Family end
	if typeof(v) == "EnumItem" then
		local ok, fam = pcall(function() return Font.fromEnum(v).Family end)
		return ok and fam or nil
	end
	if type(v) ~= "string" then return nil end
	if v:find("rbxasset", 1, true) then return v end
	local ok, fam = pcall(function() return Font.fromEnum(Enum.Font[v]).Family end)
	if ok and fam then return fam end
	ok, fam = pcall(function() return Font.fromName(v).Family end)
	return ok and fam or nil
end

local function setFonts(main, mono, exact)
	if main ~= nil then
		local fam = fontFamily(main)
		if fam then
			Fonts.Regular = Font.new(fam, Enum.FontWeight.Regular)
			Fonts.Medium = Font.new(fam, Enum.FontWeight.Medium)
			Fonts.Bold = Font.new(fam, Enum.FontWeight.Bold)
			Fonts.Heavy = Font.new(fam, Enum.FontWeight.ExtraBold)
		else
			Report("Configure", "unknown font '" .. tostring(main) .. "'")
		end
	end
	if mono ~= nil then
		local fam = fontFamily(mono)
		if fam then Fonts.Mono = Font.new(fam, Enum.FontWeight.Medium) else Report("Configure", "unknown font '" .. tostring(mono) .. "'") end
	end
	if type(exact) == "table" then
		for k, f in pairs(exact) do
			if Fonts[k] and typeof(f) == "Font" then Fonts[k] = f end
		end
	end
	if main ~= nil or mono ~= nil or exact ~= nil then LoadFonts() end
end

function Extra.SetTextColors(list)
	if list == false then
		Settings.TextColors, list = {}, {}
	elseif type(list) ~= "table" or typeof(list) ~= "table" or list.Color ~= nil or list[1] ~= nil then
		if Extra.TextLook(list) then Settings.TextColors = {} end
		list = { All = list }
	end
	for role, v in pairs(list) do
		if not Extra.TextRoles[role] then
			Report("TextColors", "there's no \"" .. tostring(role) .. "\". Use Title, Subtitle, Tabs, Pages, Sections, Names, Values, Descriptions, Headings, Content, Buttons, Tooltips, Navigation, Profile, Badges or All")
		elseif v ~= false and not Extra.TextLook(v) then
			Report("TextColors", "\"" .. tostring(v) .. "\" isn't a color, a theme or a list of colors")
		else
			Settings.TextColors[role] = v
		end
	end
	for _, rec in ipairs(Palette.Inks) do
		if rec.Role and rec.Own == nil then Extra.Dye(rec) end
	end
	for label, tone in pairs(Extra.Marks) do Spring(label, { TextColor3 = tone() }, Presets.Smooth) end
end

function Library:Configure(c)
	if type(c) ~= "table" then return self end
	if c.Theme ~= nil then self:SetTheme(c.Theme) end
	for _, k in ipairs({ "AnimationSpeed", "Roundness", "TextScale" }) do
		local n = tonumber(c[k])
		if n then Settings[k] = k == "AnimationSpeed" and math.clamp(n, 0.1, 10) or math.max(n, 0) end
	end
	local into = Extra.Wish or Settings
	if c.ServerErrors ~= nil then Settings.ServerErrors = c.ServerErrors == true end
	if c.ReduceMotion ~= nil then into.ReduceMotion = c.ReduceMotion == true end
	if c.Quality ~= nil then
		local q = ({ auto = "Auto", high = "High", low = "Low" })[string.lower(tostring(c.Quality))]
		if q then Settings.Quality = q else Report("Configure", "Quality should be Auto, High or Low") end
	end
	if type(c.Effects) == "table" then
		for k, v in pairs(c.Effects) do
			if into.Effects[k] == nil then Report("Configure", "unknown effect '" .. tostring(k) .. "'") end
			into.Effects[k] = v ~= false
		end
	elseif c.Effects == false then
		for k in pairs(into.Effects) do into.Effects[k] = false end
	end
	if type(c.Notifications) == "table" then
		local n = c.Notifications
		Extra.ToastWord(Extra.ToastLooks, n.Look, "Look", "\"Classic\", \"Card\" or \"Compact\"")
		Extra.ToastWord(Extra.ToastTimers, n.Timer, "Timer", "\"Bar\", \"Outline\", \"Seconds\", \"Ring\", \"None\" or \"Auto\"")
		for k, v in pairs(n) do Settings.Notifications[k] = v end
		if n.Timer == false then Settings.Notifications.Timer = "None" end
		placeNotifs()
		Extra.NextToast()
	end
	if c.TextColors ~= nil then Extra.SetTextColors(c.TextColors) end
	if c.Font ~= nil or c.MonoFont ~= nil or c.Fonts ~= nil then setFonts(c.Font, c.MonoFont, c.Fonts) end
	if type(c.Presets) == "table" then
		for k, v in pairs(c.Presets) do
			local f = type(v) == "table" and tonumber(v[1]) or nil
			local z = type(v) == "table" and tonumber(v[2]) or nil
			if f and z then Presets[k] = { math.max(f, 0.1), math.max(z, 0.05) } end
		end
	end
	return self
end

local SCRAMBLE = {
	upper = "ABCDEFGHJKLMNPQRSTUVWXYZ",
	lower = "abcdefghjkmnpqrstuvwxyz",
	digit = "0123456789",
	sign = "#%&*+=?/<>",
}

local function glyph(c)
	local set = SCRAMBLE.sign
	if c:match("^%u$") then
		set = SCRAMBLE.upper
	elseif c:match("^%l$") then
		set = SCRAMBLE.lower
	elseif c:match("^%d$") then
		set = SCRAMBLE.digit
	end
	local k = math.random(1, #set)
	return string.sub(set, k, k)
end

local function scrambled(text, p)
	if p >= 1 or text:find("[\128-\255]") then return text end
	local keep = math.floor(#text * math.max(p, 0))
	local out = { string.sub(text, 1, keep) }
	for i = keep + 1, #text do
		local c = string.sub(text, i, i)
		out[#out + 1] = c == " " and " " or glyph(c)
	end
	return table.concat(out)
end

function Extra.Lockdown(gui, done)
	local veil = New("Frame", {
		Position = UDim2.fromOffset(0, -80), Size = UDim2.new(1, 0, 1, 160), BackgroundColor3 = BLACK, BackgroundTransparency = 1,
		ZIndex = 0, Parent = gui,
	})
	NonInteract(veil)
	local function lift()
		Spring(veil, { BackgroundTransparency = 1 }, Presets.Smooth, function() veil:Destroy() end)
	end
	if Settings.ReduceMotion then
		Spring(veil, { BackgroundTransparency = 0.5 }, Presets.Smooth)
		Spawn(done)
		return lift
	end

	local DOOR = 96
	local lite = Lite()
	local speed = math.clamp(tonumber(Settings.AnimationSpeed) or 1, 0.1, 2)
	local wide = gui.AbsoluteSize.X
	if wide < 10 then wide = workspace.CurrentCamera and workspace.CurrentCamera.ViewportSize.X or 1280 end
	local mid = UDim2.fromScale(0.5, 0.5)
	local stage = New("Frame", {
		AnchorPoint = Vector2.new(0.5, 0.5), Position = mid, Size = UDim2.fromScale(1, 1), BackgroundTransparency = 1, ZIndex = 60, Parent = gui,
	})
	NonInteract(stage)
	local function red(obj, prop, light)
		react(obj, function() obj[prop] = Theme.Danger:Lerp(WHITE, light) end)
	end
	local function box(parent, size, at, z)
		local f = New("Frame", {
			AnchorPoint = Vector2.new(0.5, 0.5), Position = at or mid, Size = size, BackgroundTransparency = 1, ZIndex = z or 1, Parent = parent,
		})
		NonInteract(f)
		return f
	end
	local _, haze = Glow(box(stage, UDim2.new(), nil, 1), 760, "Danger", 0.3, 26)
	haze.A = 1

	local ends = NumberSequence.new({ nkp(0, 1), nkp(0.22, 0.06), nkp(0.78, 0.06), nkp(1, 1) })
	local doors, stripes = {}, {}
	for i = 1, 2 do
		local up = i == 1 and -1 or 1
		local door = New("Frame", {
			AnchorPoint = Vector2.new(0.5, i == 1 and 1 or 0), Position = UDim2.new(0.5, 0, 0.5, up * 260), Size = UDim2.new(1, 0, 0, DOOR),
			BackgroundColor3 = WHITE, ClipsDescendants = true, ZIndex = 2, Parent = stage,
		})
		NonInteract(door)
		local tint = New("UIGradient", { Transparency = ends, Parent = door })
		react(door, function()
			local dark, warm = Theme.Background:Lerp(BLACK, 0.35), Theme.Background:Lerp(Theme.Danger, 0.13)
			tint.Color = ColorSequence.new({ ckp(0, dark), ckp(0.5, warm), ckp(1, dark) })
		end)
		local lip = New("Frame", {
			AnchorPoint = Vector2.new(0, i == 1 and 0 or 1), Position = UDim2.fromScale(0, i == 1 and 0 or 1), Size = UDim2.new(1, 0, 0, 1), Parent = door,
		})
		red(lip, "BackgroundColor3", 0.1)
		New("UIGradient", { Transparency = NumberSequence.new({ nkp(0, 1), nkp(0.3, 0.45), nkp(0.7, 0.45), nkp(1, 1) }), Parent = lip })
		local row = { Holder = box(door, UDim2.new(1, 120, 0, 12), nil, 2), Dir = -up, X = 0, Marks = {} }
		row.Home = UDim2.new(0.5, 0, i == 1 and 0 or 1, -up * 15)
		row.Holder.Position = row.Home
		for k = 0, math.ceil((wide + 120) / 26) do
			local m = New("Frame", {
				AnchorPoint = Vector2.new(0.5, 0.5), Position = UDim2.new(0, k * 26, 0.5, 0), Size = UDim2.fromOffset(12, 3), Rotation = -55, Parent = row.Holder,
			})
			red(m, "BackgroundColor3", 0)
			local far = math.clamp(math.abs(k * 26 - (wide + 120) / 2) / (wide * 0.36), 0, 1)
			m.BackgroundTransparency = 0.45 + 0.55 * far * far
			row.Marks[#row.Marks + 1] = m
		end
		stripes[i] = row
		doors[i] = { f = door, up = up, fade = GroupFade({ door }) }
		doors[i].fade.A = 1
	end

	local seam = New("Frame", {
		AnchorPoint = Vector2.new(0.5, 0.5), Position = mid, Size = UDim2.new(0, 0, 0, 2), BackgroundTransparency = 1, ZIndex = 4, Parent = stage,
	})
	NonInteract(seam)
	red(seam, "BackgroundColor3", 0.35)
	New("UIGradient", { Transparency = NumberSequence.new({ nkp(0, 1), nkp(0.3, 0.35), nkp(0.5, 0), nkp(0.7, 0.35), nkp(1, 1) }), Parent = seam })
	local _, flash = Glow(box(stage, UDim2.new(), nil, 5), 420, "Danger", 0.6, 24)
	flash.A = 1
	local rings = {}
	for i, to in ipairs({ 520, 340, 210 }) do
		local f = box(stage, UDim2.fromOffset(60, 60), nil, 5)
		Corner(f, "full")
		local line = New("UIStroke", { Thickness = i == 1 and 2 or 1.25, Transparency = 1, Parent = f })
		red(line, "Color", 0.2)
		rings[i] = { f = f, line = line, to = to }
	end

	local seal = box(stage, UDim2.fromOffset(150, 150), UDim2.new(0.5, 0, 0.5, -30), 7)
	local sealRound = Corner(seal, 40)
	react(seal, function() seal.BackgroundColor3 = Theme.Background:Lerp(Theme.Danger, 0.08) end)
	local sealLine = New("UIStroke", { Thickness = 1.5, Transparency = 1, Parent = seal })
	red(sealLine, "Color", 0.1)
	local mark = DrawIcon(seal, "shield-close", 32, WHITE)
	mark.Holder.AnchorPoint, mark.Holder.Position = Vector2.new(0.5, 0.5), mid
	mark.Holder.Size, mark.Holder.ImageTransparency = UDim2.fromScale(0.5, 0.5), 1
	react(mark.Holder, function() mark:Paint(Theme.Danger:Lerp(WHITE, 0.3)) end)

	local word = New("Frame", {
		AnchorPoint = Vector2.new(0.5, 0.5), Position = UDim2.new(0.5, 0, 0.5, 36), Size = UDim2.new(1, 0, 0, 34), BackgroundTransparency = 1, ZIndex = 7, Parent = stage,
	})
	NonInteract(word)
	local small = wide < 520
	local lay = List(word, small and 4 or 7, true)
	lay.HorizontalAlignment, lay.VerticalAlignment = Enum.HorizontalAlignment.Center, Enum.VerticalAlignment.Center
	local letters = {}
	for ch in ("ACCESS DENIED"):gmatch(".") do
		local px = small and 18 or 24
		local slot = New("TextLabel", {
			Text = ch, FontFace = Fonts.Heavy, TextSize = px, TextTransparency = 1, AutomaticSize = Enum.AutomaticSize.X,
			Size = UDim2.fromOffset(ch == " " and 8 or 0, px + 8), LayoutOrder = #letters + 1, Parent = word,
		})
		letters[#letters + 1] = {
			ch = ch, t0 = nil, flip = -1, done = false,
			l = New("TextLabel", {
				Text = ch, FontFace = Fonts.Heavy, TextSize = px, TextTransparency = 1, Size = UDim2.fromScale(1, 1), Position = UDim2.fromOffset(0, 7), Parent = slot,
			}),
		}
	end

	local scan = New("Frame", {
		AnchorPoint = Vector2.new(0.5, 0.5), Position = UDim2.new(-0.2, 0, 0.5, 0), Size = UDim2.fromOffset(220, DOOR * 2 - 4), BackgroundTransparency = 0, ZIndex = 6, Parent = stage,
	})
	NonInteract(scan)
	red(scan, "BackgroundColor3", 0.3)
	New("UIGradient", { Transparency = NumberSequence.new({ nkp(0, 1), nkp(0.55, 0.9), nkp(0.8, 0.82), nkp(1, 1) }), Parent = scan })

	local sparks = {}
	for i = 1, lite and 18 or 40 do
		local f = box(stage, UDim2.fromOffset(6, 2), nil, 5)
		Corner(f, "full")
		red(f, "BackgroundColor3", math.random() * 0.6)
		local side = i % 2 == 0 and 1 or -1
		sparks[i] = {
			f = f, x = side * math.random() * wide * 0.22, y = 0, vx = side * (120 + math.random() * 520), vy = -260 + math.random() * 380,
			life = 0.45 + math.random() * 0.55, age = 0, grow = 0.5 + math.random(),
		}
	end

	local T, flying, folding, over = 0, false, false, false
	local cues, nextCue = {}, 1
	local function cue(t, fn) cues[#cues + 1] = { t, fn } end
	local function finish()
		if over then return end
		over = true
		Spawn(done)
	end
	cue(0, function()
		Spring(veil, { BackgroundTransparency = 0.42 }, Presets.Smooth)
		Spring(haze, { A = 0.35 }, Presets.Gentle)
		Spring(seam, { Size = UDim2.new(0.9, 0, 0, 2), BackgroundTransparency = 0.3 }, Presets.Smooth)
		for _, d in ipairs(doors) do Spring(d.fade, { A = 0 }, Presets.Smooth) end
	end)
	cue(0.16, function()
		for _, d in ipairs(doors) do Spring(d.f, { Position = mid }, { 19, 0.86 }) end
	end)
	cue(0.36, function()
		flying = true
		Snap(flash, { A = 0 })
		Spring(flash, { A = 1 }, Presets.Gentle)
		Spring(haze, { A = 0 }, Presets.Smooth)
		Spring(seam, { BackgroundTransparency = 0 }, Presets.Fast)
		Snap(stage, { Position = UDim2.new(0.5, 0, 0.5, 7) })
		Spring(stage, { Position = mid }, { 30, 0.3 })
		for i, r in ipairs(rings) do
			Delay((i - 1) * 0.07 / speed, function()
				if not r.f.Parent then return end
				Snap(r.line, { Transparency = 0.1 })
				Spring(r.f, { Size = UDim2.fromOffset(r.to, r.to) }, Presets.Glide)
				Spring(r.line, { Transparency = 1 }, Presets.Gentle)
			end)
		end
	end)
	cue(0.5, function()
		Spring(seal, { Size = UDim2.fromOffset(62, 62), BackgroundTransparency = 0 }, Presets.Fluid)
		Spring(sealRound, { CornerRadius = UDim.new(0, 18) }, Presets.Fluid)
		Spring(sealLine, { Transparency = 0.1 }, Presets.Smooth)
		Spring(mark.Holder, { ImageTransparency = 0 }, Presets.Smooth)
	end)
	cue(0.62, function()
		local centre = (#letters + 1) / 2
		for i, L in ipairs(letters) do L.t0 = 0.62 + math.abs(i - centre) * 0.035 end
	end)
	cue(0.95, function() Spring(scan, { Position = UDim2.new(1.2, 0, 0.5, 0) }, { 5, 1 }) end)
	cue(1.95, function()
		folding = true
		for _, L in ipairs(letters) do
			L.done = true
			Spring(L.l, { TextTransparency = 1, Position = UDim2.fromOffset(0, -6) }, Presets.Snappy)
		end
		Spring(mark.Holder, { ImageTransparency = 1 }, Presets.Snappy)
		Spring(sealLine, { Transparency = 1 }, Presets.Snappy)
		Spring(seal, { Size = UDim2.fromOffset(44, 44), BackgroundTransparency = 1, Position = mid }, Presets.Snappy)
		Spring(scan, { BackgroundTransparency = 1 }, Presets.Snappy)
		for _, d in ipairs(doors) do
			Spring(d.f, { Size = UDim2.new(1, 0, 0, 0) }, Presets.Glide)
			Spring(d.fade, { A = 1 }, Presets.Smooth)
		end
		Spring(haze, { A = 1 }, Presets.Smooth)
	end)
	cue(2.1, function()
		Spring(seam, { Size = UDim2.new(0, 0, 0, 2), BackgroundTransparency = 1 }, Presets.Smooth)
		finish()
	end)
	cue(3.2, function() stage:Destroy() end)

	local function frame(dt)
		T = T + math.min(dt * speed, 0.05)
		while cues[nextCue] and cues[nextCue][1] <= T do
			nextCue = nextCue + 1
			cues[nextCue - 1][2]()
		end
		if not stage.Parent then return end
		for _, row in ipairs(stripes) do
			row.X = (row.X + dt * 34) % 26
			row.Holder.Position = row.Home + UDim2.fromOffset(row.Dir * row.X, 0)
		end
		for _, L in ipairs(letters) do
			if L.t0 and not L.done and T >= L.t0 then
				local tau = T - L.t0
				if L.flip < 0 then Spring(L.l, { Position = UDim2.new() }, Presets.Glide) end
				if tau >= 0.36 or L.ch == " " then
					L.done = true
					L.l.Text = L.ch
					Spring(L.l, { TextTransparency = 0, TextColor3 = Theme.Text }, Presets.Gentle)
				else
					if L.flip < 0 or tau - L.flip >= 0.05 then
						L.flip = tau
						L.l.Text = glyph(L.ch)
						L.l.TextColor3 = Theme.Danger:Lerp(WHITE, 0.3)
					end
					L.l.TextTransparency = math.max(0.15, 1 - tau * 8)
				end
			end
		end
		if not folding then sealLine.Thickness = 1.5 + 0.9 * (0.5 + 0.5 * math.sin(T * 7)) end
		if not flying then return end
		for _, s in ipairs(sparks) do
			if s.age < s.life then
				s.age = s.age + dt * speed
				local slow = math.exp(-2.4 * dt * speed)
				s.vx, s.vy = s.vx * slow, s.vy * slow + 420 * dt * speed
				s.x, s.y = s.x + s.vx * dt * speed, s.y + s.vy * dt * speed
				local left = math.clamp(1 - s.age / s.life, 0, 1)
				s.f.Position = UDim2.new(0.5, s.x, 0.5, s.y)
				s.f.Rotation = math.deg(math.atan2(s.vy, s.vx))
				s.f.Size = UDim2.fromOffset(math.max(2, 14 * left * s.grow), 2)
				s.f.BackgroundTransparency = 1 - left
			end
		end
	end
	local ticker
	ticker = function(dt)
		local ok, err = pcall(frame, dt)
		if not ok then
			Report("blocked animation", err)
			if stage.Parent then stage:Destroy() end
			finish()
		end
		if not stage.Parent then
			Tickers[ticker] = nil
			finish()
		end
	end
	Tickers[ticker] = true
	return lift
end

function Extra.ShowBlocked(gui, win, log, closed)
	local lift
	local function enter(f)
		if log.Old then
			f()
			return nil
		end
		return Extra.Lockdown(gui, f)
	end
	lift = enter(function()
		if win.Destroyed or not gui.Parent then return end
		win._burst = os.clock()
		local panel, gone = nil, false
		panel = Extra.BlockedPanel(gui, win, log, function()
			if gone then return end
			gone = true
			if panel then panel:Close() end
			if lift then lift() end
			Delay(0.15, closed)
		end)
	end)
end

Extra.Site = "https://tazasa.github.io/nyx-ui/"
Extra.Maker = "Nyx Library"
Extra.Signs = {}
function Extra.Tally(text)
	local sum = 7
	for i = 1, #text do sum = (sum * 31 + string.byte(text, i) * i) % 2147483 end
	return sum
end

function Extra.Badge(parent)
	local badge = New("TextButton", {
		Text = "", AnchorPoint = Vector2.new(0.5, 0), Size = UDim2.fromOffset(0, 28), AutomaticSize = Enum.AutomaticSize.X,
		BackgroundTransparency = 0.06, Bind = { BackgroundColor3 = "Background" }, Parent = parent,
	})
	Corner(badge, "full")
	Pad(badge, 7, 0, 11, 0)
	List(badge, 6, true).VerticalAlignment = Enum.VerticalAlignment.Center
	local edge = New("UIStroke", { Thickness = 1, Color = WHITE, Transparency = 0.35, ApplyStrokeMode = Enum.ApplyStrokeMode.Border, Parent = badge })
	Palette.Paint(New("UIGradient", { Parent = edge }), 0.3)
	local mark = New("Frame", { Size = UDim2.fromOffset(16, 16), BackgroundTransparency = 1, LayoutOrder = 1, Parent = badge })
	Logo(mark, 16):Set(1)
	local made = New("TextLabel", {
		Text = "Made with", FontFace = Fonts.Medium, TextSize = 12, AutomaticSize = Enum.AutomaticSize.X, Size = UDim2.fromScale(0, 1),
		LayoutOrder = 2, Bind = { TextColor3 = "SubText" }, Parent = badge,
	})
	local name = New("TextLabel", {
		Text = Extra.Maker, FontFace = Fonts.Heavy, TextSize = 13, AutomaticSize = Enum.AutomaticSize.X, Size = UDim2.fromScale(0, 1),
		LayoutOrder = 3, Bind = { TextColor3 = "Text" }, Parent = badge,
	})
	for _, o in ipairs({ mark, made, name }) do NonInteract(o) end
	return badge, mark, made, name
end

function Extra.Legible(label, gui)
	local ink, back = label.TextColor3, Theme.Background
	if gui.Enabled == false or label.AbsoluteSize.Y < 4 then return false end
	if math.abs(ink.R - back.R) + math.abs(ink.G - back.G) + math.abs(ink.B - back.B) < 0.2 then return false end
	if label.TextTransparency > 0.6 or label.TextSize < 8 then return false end
	local at, size, from, room = label.AbsolutePosition, label.AbsoluteSize, gui.AbsolutePosition, gui.AbsoluteSize
	local x, y = at.X + size.X * 0.5 - from.X, at.Y + size.Y * 0.5 - from.Y
	return room.X < 10 or x > -80 and y > -80 and x < room.X + 80 and y < room.Y + 80
end

function Extra.Vouch(gui, nyx)
	local sign = Extra.Signs[gui]
	if not sign then return end
	local look
	look = function(dt)
		if nyx.Leaving or nyx.Gone then
			Tickers[look] = nil
			return
		end
		for label, word in pairs(nyx.Marks) do
			if label.Text ~= word then label.Text, sign.Hurt = word, true end
		end
		local o = nyx.Name
		while o and o ~= gui do
			if not o.Visible then o.Visible, sign.Hurt = true, true end
			o = o.Parent
		end
		if not o then
			sign.Hurt = true
			Tickers[look] = nil
		elseif Extra.Tally(nyx.Name.Text) == 286463 and (os.clock() < nyx.Till or Extra.Legible(nyx.Name, gui)) then
			sign.Seen = sign.Seen + math.min(dt, 0.1)
		end
	end
	Tickers[look] = true
end

function Extra.Unsigned(win)
	local why = "The Nyx credit was taken out of it. Leave it in and the menu stays open."
	Library:Notify({ Title = "This menu closed", Content = why, Type = "error", Duration = 20 })
	Report("Nyx credit", why)
	win:Destroy(true)
end

function Extra.Owe(win, gui, root)
	local sign = Extra.Signs[gui]
	if sign.Tag then return end
	local name, up = nil, false
	local function put()
		local holder = New("Frame", {
			Position = UDim2.new(0.5, 0, 1, -14), Size = UDim2.new(), BackgroundTransparency = 1, ZIndex = 60, Parent = root,
		})
		local badge, _, _, label = Extra.Badge(holder)
		badge.MouseButton1Click:Connect(Guard(function()
			if copyText(Extra.Site) then Library:Notify({ Title = Extra.Maker, Content = "Link copied.", Icon = "link", Duration = 4 }) end
		end, "Nyx credit"))
		sign.Tag, sign.Fade, name, up = holder, GroupFade({ badge }), label, false
		sign.Fade.A = 1
	end
	local function whole()
		local o = name
		while o and o ~= root do
			if not o.Visible then return false end
			o = o.Parent
		end
		return o ~= nil and Extra.Tally(name.Text) == 286463 and (sign.Fade.A > 0.4 or name.TextTransparency <= 0.6)
	end
	put()
	pcall(warn, "[Nyx " .. Library.Version .. "] the Nyx credit " .. (sign.Hurt and "was changed" or "didn't show") .. " during the startup, so the menu shows it")
	Spawn(function()
		while not win.Destroyed and gui.Parent do
			if not whole() then
				sign.Count = sign.Count + 1
				sign.Tag:Destroy()
				if sign.Count > 3 then
					Extra.Unsigned(win)
					return
				end
				put()
			end
			if win.Visible ~= up then
				up = win.Visible
				Spring(sign.Fade, { A = up and 0 or 1 }, Presets.Smooth)
			end
			task.wait(0.1)
		end
	end)
end

function Extra.Credit(gui, cx, y, place)
	local layer = New("Frame", { Size = UDim2.fromScale(1, 1), BackgroundTransparency = 1, ZIndex = 49, Parent = gui })
	local out = { Layer = layer, Over = false, Till = 0, Leaving = false, Gone = false, Links = {}, Hits = {}, Tone = nil, Badge = nil, Fade = nil, Tag = nil, Brand = nil, Word = nil, Icon = nil, Name = nil, Marks = {} }

	local function flip(on, move)
		for _, link in ipairs(out.Links) do
			for i, set in ipairs({ link.Rest, link.Said }) do
				for _, o in ipairs(set) do
					local hide = (i == 1) == on
					move(o, { [o:IsA("ImageLabel") and "ImageTransparency" or "TextTransparency"] = hide and 1 or 0 }, hide and { 34, 1 } or Presets.Smooth)
				end
			end
		end
	end
	function out.Icons(parent, px, at)
		local holder = New("Frame", {
			AnchorPoint = Vector2.new(0, 0.5), Position = at or UDim2.new(), Size = UDim2.fromOffset(px, px), BackgroundTransparency = 1, Parent = parent,
		})
		local copy, check = DrawIcon(holder, "copy", px, Theme.SubText), DrawIcon(holder, "check", px, Theme.Success)
		check.Holder.ImageTransparency = 1
		react(holder, function()
			copy:Paint(Theme.SubText)
			check:Paint(Theme.Success)
		end)
		return copy.Holder, check.Holder, holder
	end
	function out.Hover(hit, icon, label, back)
		OnHover(hit, function()
			if back then out.Over = true end
			Spring(icon, { ImageColor3 = Theme.Accent:Lerp(WHITE, 0.35) }, Presets.Smooth)
			if label then Spring(label, { TextColor3 = Theme.Text }, Presets.Smooth) end
			if back then Spring(back, { BackgroundColor3 = Theme.Background:Lerp(Theme.Accent, 0.2) }, Presets.Smooth) end
		end, function()
			if back then out.Over = false end
			Spring(icon, { ImageColor3 = Theme.SubText }, Presets.Gentle)
			if label then Spring(label, { TextColor3 = Theme.SubText }, Presets.Gentle) end
			if back then Spring(back, { BackgroundColor3 = Theme.Background }, Presets.Gentle) end
		end)
	end
	function out.Area(x, top, wide, high)
		local hit = New("TextButton", {
			Text = "", Position = UDim2.fromOffset(x, top), Size = UDim2.fromOffset(wide, high), BackgroundTransparency = 1, Visible = false, Parent = layer,
		})
		hit.MouseButton1Click:Connect(Guard(function() out.Copy() end, "Nyx credit"))
		out.Hits[#out.Hits + 1] = hit
		return hit
	end
	function out.Copy()
		if out.Gone then return end
		if not copyText(Extra.Site) then
			Library:Notify({ Title = "Nyx Library", Content = "It's at " .. Extra.Site:gsub("^https://(.-)/?$", "%1"), Icon = "link", Duration = 8 })
			return
		end
		if out.Fade and out.Fade.A > 0 then Snap(out.Fade, { A = 0 }) end
		local till = os.clock() + 1.6
		out.Till = till
		flip(true, Spring)
		Delay(1.6, function()
			if out.Till == till and not out.Gone and layer.Parent then flip(false, Spring) end
		end)
	end
	function out.Settle()
		for _, hit in ipairs(out.Hits) do hit.Visible = false end
		if not out.Badge then flip(os.clock() < out.Till, Snap) end
	end
	function out.Leave()
		if out.Leaving then return end
		out.Leaving = true
		if out.Fade and (out.Over or os.clock() < out.Till) then layer.ZIndex = 52 end
		local from = os.clock()
		Spawn(function()
			while layer.Parent and os.clock() - from < 8 and (out.Over or os.clock() < out.Till) do task.wait() end
			if not layer.Parent then return end
			out.Gone = true
			if not out.Fade then
				layer:Destroy()
				return
			end
			Spring(out.Fade, { A = 1 }, Presets.Snappy, function() layer:Destroy() end)
		end)
	end
	function out.Stop()
		out.Gone = true
		layer:Destroy()
	end
	if place == "card" then return out end

	local spot = New("Frame", { Position = UDim2.fromOffset(cx, y), Size = UDim2.new(), BackgroundTransparency = 1, Parent = layer })
	local badge, mark, made, name = Extra.Badge(spot)
	local said = New("TextLabel", {
		Text = "Link copied", FontFace = Fonts.Bold, TextSize = 12, TextXAlignment = Enum.TextXAlignment.Left, TextTransparency = 1,
		Position = UDim2.fromOffset(22, 0), Size = UDim2.fromOffset(110, 16), Bind = { TextColor3 = "Text" }, Parent = mark,
	})
	local copy, check, icons = out.Icons(badge, 12)
	icons.LayoutOrder = 4
	for _, o in ipairs({ said, icons }) do NonInteract(o) end
	out.Links[1] = { Rest = { made, name, copy }, Said = { said, check } }
	out.Hover(badge, copy, made, badge)
	badge.MouseButton1Click:Connect(Guard(out.Copy, "Nyx credit"))
	out.Badge, out.Name, out.Marks[name] = spot, name, Extra.Maker
	out.Fade = GroupFade({ badge })
	out.Fade.A = 1
	return out
end

local OPEN = { 14, 0.72 }
local MORPH = { 11, 0.92 }

Extra.Linger = 0.5

local function SplashScene(stage, gui, title, tagline, onDone, handoff, support, icon, place)
	local S, MARK, MARK_Y, WORD_Y, FUSE_Y = 232, 70, 28, 122, 184
	local TRACK = S - 56
	local speed = math.clamp(tonumber(Settings.AnimationSpeed) or 1, 0.1, 2)
	local calm = Settings.ReduceMotion
	local lite = Lite()

	local scr = gui.AbsoluteSize
	if scr.X < 10 then scr = workspace.CurrentCamera and workspace.CurrentCamera.ViewportSize or Vector2.new(1280, 720) end
	local cx, cy = math.floor(scr.X / 2), math.floor(scr.Y / 2)
	local at = UDim2.fromOffset(cx, cy)
	local lx, ly = cx, cy - S / 2 + MARK_Y + MARK / 2

	local function pin(parent, x, y, z)
		local f = New("Frame", { Position = UDim2.fromOffset(x, y), Size = UDim2.new(), BackgroundTransparency = 1, ZIndex = z or 1, Parent = parent })
		NonInteract(f)
		return f
	end

	local _, aura = Glow(pin(stage, cx, cy, 1), S + 220, "Accent", 0.18, 24)
	aura.A = 1

	local card = New("Frame", {
		AnchorPoint = Vector2.new(0.5, 0.5), Position = at, Size = UDim2.fromOffset(4, 2), ZIndex = 2,
		BackgroundTransparency = 1, Bind = { BackgroundColor3 = "Background" }, Parent = stage,
	})
	NonInteract(card)
	local round = Corner(card, 26)
	Shade(card, 0.3)
	local shade = GroupFade({ SoftShadow(stage, card, 26, 12, 0.4, 52) })
	shade.A = 1
	local edge = New("UIStroke", {
		Thickness = 1, Color = WHITE, Transparency = 1, ApplyStrokeMode = Enum.ApplyStrokeMode.Border, Parent = card,
	})
	local edgeG = New("UIGradient", {
		Rotation = 35, Transparency = NumberSequence.new({ nkp(0, 0.05), nkp(0.5, 0.8), nkp(1, 0.3) }), Parent = edge,
	})
	Palette.Paint(edgeG, 0.3)
	local gloss = New("Frame", { Size = UDim2.fromScale(1, 1), BackgroundColor3 = WHITE, BackgroundTransparency = 0.85, Parent = card })
	NonInteract(gloss)
	local glossRound = Corner(gloss, 26)
	local glossG = New("UIGradient", {
		Rotation = 20, Offset = Vector2.new(-1, 0),
		Transparency = NumberSequence.new({ nkp(0, 1), nkp(0.4, 1), nkp(0.5, 0.15), nkp(0.6, 1), nkp(1, 1) }), Parent = gloss,
	})
	local size = Proxy({ W = 4, H = 2 }, function(v)
		card.Size = UDim2.fromOffset(math.max(2, v.W), math.max(2, v.H))
	end)

	local face = New("Frame", {
		AnchorPoint = Vector2.new(0.5, 0.5), Position = at, Size = UDim2.fromOffset(S, S), BackgroundTransparency = 1, ZIndex = 3, Parent = stage,
	})
	NonInteract(face)
	local faceScale = New("UIScale", { Parent = face })

	local stars = {}
	for i = 1, calm and 0 or (lite and 10 or 16) do
		local d = math.random() < 0.25 and 2 or 1
		local f = New("Frame", {
			Size = UDim2.fromOffset(d, d), Position = UDim2.fromOffset(math.random(14, S - 14), math.random(14, S - 14)),
			BackgroundColor3 = WHITE, BackgroundTransparency = 1, Parent = face,
		})
		NonInteract(f)
		stars[i] = { f = f, a = 0.25 + math.random() * 0.45, w = 1.2 + math.random() * 2.4, p = math.random() * 6.28 }
	end
	local life = Proxy({ A = 0 }, function() end)

	local core = New("Frame", { Size = UDim2.fromScale(1, 1), BackgroundTransparency = 1, Parent = face })
	NonInteract(core)
	local _, charge = Glow(pin(core, S / 2, MARK_Y + MARK / 2), 150, "Accent", 0.36, 24)
	charge.A = 1
	local orbit = New("Frame", {
		AnchorPoint = Vector2.new(0.5, 0.5), Position = UDim2.fromOffset(S / 2, MARK_Y + MARK / 2), Size = UDim2.fromOffset(100, 100),
		BackgroundTransparency = 1, Parent = core,
	})
	Corner(orbit, "full")
	New("UIStroke", { Thickness = 1, Color = WHITE, Transparency = 0.93, Parent = orbit })
	local orbitArc = New("Frame", { Size = UDim2.fromScale(1, 1), BackgroundTransparency = 1, Parent = orbit })
	Corner(orbitArc, "full")
	local arcLine = New("UIStroke", { Thickness = 1.5, Color = WHITE, Parent = orbitArc })
	local arcG = New("UIGradient", {
		Transparency = NumberSequence.new({ nkp(0, 0), nkp(0.45, 0.55), nkp(0.7, 1), nkp(1, 1) }), Parent = arcLine,
	})
	Palette.Paint(arcG, 0.35)
	local orbitFade = GroupFade({ orbit })
	orbitFade.A = 1

	local markHolder = New("Frame", {
		Size = UDim2.fromOffset(MARK, MARK), AnchorPoint = Vector2.new(0.5, 0.5), Position = UDim2.fromOffset(S / 2, MARK_Y + MARK / 2),
		BackgroundTransparency = 1, Parent = core,
	})
	local markScale = Extra.EvenScale(markHolder, MARK, 0.001)
	local branded = place ~= "below" and string.upper(tostring(title)) ~= "NYX" and (not calm or place == "card")
	local logo = Logo(markHolder, MARK, (calm or not branded) and icon() or nil)
	logo:Set(0)
	local nest = New("Frame", { Size = UDim2.fromOffset(MARK, MARK), BackgroundTransparency = 1, Parent = core })
	New("UIScale", { Scale = 0.001, Parent = nest })
	local mine, own = branded and not calm and icon() or nil, nil
	if mine then own = Logo(nest, MARK, mine) end

	local info = New("Frame", { Size = UDim2.fromScale(1, 1), BackgroundTransparency = 1, Parent = face })
	NonInteract(info)
	local topLight = New("Frame", {
		AnchorPoint = Vector2.new(0.5, 0), Position = UDim2.new(0.5, 0, 0, 0), Size = UDim2.new(0, 120, 0, 1),
		BackgroundColor3 = WHITE, Parent = info,
	})
	New("UIGradient", { Transparency = NumberSequence.new({ nkp(0, 1), nkp(0.5, 0.25), nkp(1, 1) }), Parent = topLight })

	local ticks = {}
	local TICK, IN = 9, 11
	for _, c in ipairs({ { 0, 0 }, { 1, 0 }, { 0, 1 }, { 1, 1 } }) do
		local holder = New("Frame", {
			AnchorPoint = Vector2.new(c[1], c[2]), Size = UDim2.fromOffset(TICK, TICK), BackgroundTransparency = 1, Parent = info,
		})
		NonInteract(holder)
		for _, bar in ipairs({ Vector2.new(TICK, 1), Vector2.new(1, TICK) }) do
			NonInteract(New("Frame", {
				AnchorPoint = Vector2.new(c[1], c[2]), Position = UDim2.fromScale(c[1], c[2]), Size = UDim2.fromOffset(bar.X, bar.Y),
				BackgroundColor3 = WHITE, BackgroundTransparency = 0.72, Parent = holder,
			}))
		end
		local sx, sy = c[1] == 0 and -1 or 1, c[2] == 0 and -1 or 1
		local hx, hy = c[1] == 0 and IN or S - IN, c[2] == 0 and IN or S - IN
		local tick = {
			f = holder, home = UDim2.fromOffset(hx, hy),
			away = UDim2.fromOffset(hx + sx * 16, hy + sy * 16), nudge = UDim2.fromOffset(hx + sx * 4, hy + sy * 4),
		}
		holder.Position = calm and tick.home or tick.away
		ticks[#ticks + 1] = tick
	end

	local badgeY = math.min(cy + S / 2 + 12, scr.Y - 32)
	local nyx = Extra.Credit(gui, cx, badgeY, place)
	if place == "card" then
		local row = New("Frame", { Position = UDim2.fromOffset(24, 12), Size = UDim2.fromOffset(110, 14), BackgroundTransparency = 1, Parent = info })
		local copy, check = nyx.Icons(row, 10, UDim2.fromScale(0, 0.5))
		local function line(text, clear, color)
			return New("TextLabel", {
				Text = text, FontFace = Fonts.Bold, TextSize = 10, TextXAlignment = Enum.TextXAlignment.Left, TextTransparency = clear,
				Position = UDim2.fromOffset(14, 0), Size = UDim2.new(1, -14, 1, 0), Bind = { TextColor3 = color }, Parent = row,
			})
		end
		local name, said = line(Extra.Maker, 0, "SubText"), line("Link copied", 1, "Text")
		nyx.Links[1] = { Rest = { name, copy }, Said = { said, check } }
		nyx.Name, nyx.Marks[name] = name, Extra.Maker
		nyx.Tag = nyx.Area(cx - S / 2 + 14, cy - S / 2 + 4, 86, 23)
		nyx.Hover(nyx.Tag, copy, name)
	else
		New("TextLabel", {
			Text = "v" .. Library.Version, FontFace = Fonts.Mono, TextSize = 10, TextXAlignment = Enum.TextXAlignment.Left,
			Position = UDim2.fromOffset(25, 13), Size = UDim2.fromOffset(80, 12), Bind = { TextColor3 = "Muted" }, Parent = info,
		})
	end
	Extra.Vouch(gui, nyx)
	local dot = New("Frame", {
		AnchorPoint = Vector2.new(0.5, 0.5), Position = UDim2.fromOffset(S - 28, 19), Size = UDim2.fromOffset(6, 6),
		Bind = { BackgroundColor3 = "Accent" }, Parent = info,
	})
	Corner(dot, "full")
	local dotHalo = New("Frame", {
		AnchorPoint = Vector2.new(0.5, 0.5), Position = UDim2.fromScale(0.5, 0.5), Size = UDim2.fromOffset(6, 6),
		BackgroundTransparency = 1, Bind = { BackgroundColor3 = "Accent" }, Parent = dot,
	})
	Corner(dotHalo, "full")

	local wordText = tostring(title)
	if not utf8.len(wordText) then wordText = wordText:gsub("[\128-\255]", "?") end
	local whole = wordText:find("[\128-\255]") ~= nil
	if not whole then wordText = string.upper(wordText) end
	local count = utf8.len(wordText)
	if count > 14 and not whole then
		wordText = string.sub(wordText, 1, 13) .. "\226\128\166"
		count = 14
	end
	local k = math.min(1, 8 / math.max(count, 1))
	local tsize = math.max(13, math.floor(24 * k + 0.5))
	local gap = math.max(1, math.floor(7 * k + 0.5))
	local word = New("Frame", {
		Position = UDim2.fromOffset(0, WORD_Y), Size = UDim2.new(1, 0, 0, tsize + 8), BackgroundTransparency = 1, Parent = info,
	})
	NonInteract(word)
	local wordLay = List(word, (calm or whole) and gap or gap + math.max(4, math.floor(12 * k + 0.5)), true)
	wordLay.HorizontalAlignment = Enum.HorizontalAlignment.Center
	wordLay.VerticalAlignment = Enum.VerticalAlignment.Center
	local letters, brand = {}, {}
	local function letter(ch, into, row, px)
		into, px = into or letters, px or tsize
		local slot = New("TextLabel", {
			Text = ch, FontFace = Fonts.Heavy, TextSize = px, TextTransparency = 1, AutomaticSize = Enum.AutomaticSize.X,
			Size = UDim2.fromOffset(0, px + 8), LayoutOrder = #into + 1, Parent = row or word,
		})
		if whole and not row then New("UISizeConstraint", { MaxSize = Vector2.new(S - 32, px + 8), Parent = slot }) end
		into[#into + 1] = {
			ch = ch, whole = whole and not row,
			l = New("TextLabel", {
				Text = ch, FontFace = Fonts.Heavy, TextSize = px, TextTransparency = 1, TextColor3 = Theme.Accent:Lerp(WHITE, 0.35),
				TextTruncate = Enum.TextTruncate.AtEnd, Size = UDim2.fromScale(1, 1), Position = UDim2.fromOffset(0, calm and 0 or 7),
				Parent = slot,
			}),
		}
	end
	if whole then
		letter(wordText)
	else
		for _, code in utf8.codes(wordText) do letter(utf8.char(code)) end
	end
	local brandTag
	local function brandLine(clear, y, preset)
		local move = preset and Spring or Snap
		move(nyx.Word, { TextTransparency = clear }, preset)
		move(nyx.Icon, { ImageTransparency = clear }, preset)
		if y then move(brandTag, { Position = UDim2.fromOffset(0, y) }, preset) end
	end
	if branded then
		local row = New("Frame", {
			Position = UDim2.fromOffset(0, WORD_Y), Size = UDim2.new(1, 0, 0, 32), BackgroundTransparency = 1, Parent = info,
		})
		NonInteract(row)
		local lay = List(row, 9, true)
		lay.HorizontalAlignment = Enum.HorizontalAlignment.Center
		lay.VerticalAlignment = Enum.VerticalAlignment.Center
		for ch in ("NYX"):gmatch(".") do letter(ch, brand, row, 24) end
		brandTag = New("Frame", {
			Position = UDim2.fromOffset(0, calm and 153 or 159), Size = UDim2.new(1, 0, 0, 16), BackgroundTransparency = 1, Parent = info,
		})
		local line = List(brandTag, 5, true)
		line.HorizontalAlignment = Enum.HorizontalAlignment.Center
		line.VerticalAlignment = Enum.VerticalAlignment.Center
		nyx.Word = New("TextLabel", {
			Text = "LIBRARY", FontFace = Fonts.Bold, TextSize = 11, AutomaticSize = Enum.AutomaticSize.X, Size = UDim2.fromScale(0, 1),
			TextTransparency = 1, LayoutOrder = 1, Bind = { TextColor3 = "SubText" }, Parent = brandTag,
		})
		local icons
		nyx.Marks[nyx.Word] = "LIBRARY"
		nyx.Icon, _, icons = nyx.Icons(brandTag, 11)
		icons.LayoutOrder = 2
		nyx.Icon.ImageTransparency = 1
		nyx.Brand = nyx.Area(cx - S / 2, cy - S / 2, S, S)
		nyx.Hover(nyx.Brand, nyx.Icon, nyx.Word)
	end
	function nyx.Tone(i) return Extra.TitleTone(i, #letters) end
	react(word, function()
		for i, L in ipairs(letters) do
			if L.done then Spring(L.l, { TextColor3 = nyx.Tone(i) }, Presets.Gentle) end
		end
	end)

	local tag = New("TextLabel", {
		Text = tagline or "", TextSize = 12, Position = UDim2.fromOffset(16, 153),
		Size = UDim2.new(1, -32, 0, 16), TextTransparency = 1, TextTruncate = Enum.TextTruncate.AtEnd,
		Bind = { TextColor3 = "SubText" }, Parent = info,
	})

	local fuse = New("Frame", {
		AnchorPoint = Vector2.new(0.5, 0), Position = UDim2.fromOffset(S / 2, FUSE_Y), Size = UDim2.fromOffset(0, 2),
		BackgroundColor3 = WHITE, BackgroundTransparency = 0.9, Parent = info,
	})
	Corner(fuse, "full")
	local fill = New("Frame", { Size = UDim2.new(0, 0, 1, 0), BackgroundColor3 = WHITE, Parent = fuse })
	Corner(fill, "full")
	local fillG = AccentGradient(fill, 0)
	fillG.Transparency = NumberSequence.new({ nkp(0, 0.6), nkp(0.7, 0.15), nkp(1, 0) })
	local head = New("Frame", {
		AnchorPoint = Vector2.new(0.5, 0.5), Position = UDim2.fromScale(1, 0.5), Size = UDim2.fromOffset(4, 4),
		BackgroundTransparency = 1, Parent = fill,
	})
	local _, headGlow = Glow(head, 28, "Accent", 0.65, 6)
	headGlow.A = 1
	local headCore = New("Frame", {
		AnchorPoint = Vector2.new(0.5, 0.5), Position = UDim2.fromScale(0.5, 0.5), Size = UDim2.fromOffset(4, 4),
		BackgroundColor3 = WHITE, BackgroundTransparency = 1, Parent = head,
	})
	Corner(headCore, "full")

	local sparks = {}
	for i = 1, calm and 0 or (lite and 16 or 26) do
		local f = New("Frame", {
			AnchorPoint = Vector2.new(0.5, 0.5), Size = UDim2.fromOffset(2, 2), BackgroundColor3 = WHITE,
			BackgroundTransparency = 1, Visible = false, Parent = info,
		})
		NonInteract(f)
		sparks[i] = { f = f, life = 0, max = 1, x = 0, y = 0, vx = 0, vy = 0 }
	end
	local function emit(x, y, power)
		for _, s in ipairs(sparks) do
			if s.life <= 0 then
				s.max = 0.22 + math.random() * 0.34 * power
				s.life = s.max
				s.x, s.y = x + math.random() * 2 - 1, y
				s.vx = (-25 + math.random() * 60) * power
				s.vy = -(35 + math.random() * 95) * power
				s.f.Visible = true
				return
			end
		end
	end

	local foot = New("Frame", {
		Position = UDim2.fromOffset(28, 193), Size = UDim2.fromOffset(TRACK, 14), BackgroundTransparency = 1, Parent = info,
	})
	local function footRow()
		local f = New("Frame", { Size = UDim2.new(1, -44, 1, 0), BackgroundTransparency = 1, Parent = foot })
		List(f, 6, true).VerticalAlignment = Enum.VerticalAlignment.Center
		local d = New("Frame", { Size = UDim2.fromOffset(5, 5), BackgroundTransparency = 1, LayoutOrder = 1, Parent = f })
		Corner(d, "full")
		return f, d
	end
	local exRow, exDot = footRow()
	local ex = Library.Executor
	local exName = New("TextLabel", {
		Text = #ex.Name > 22 and ex.Name:sub(1, 20) .. "..." or ex.Name, FontFace = Fonts.Medium, TextSize = 11,
		AutomaticSize = Enum.AutomaticSize.X, Size = UDim2.fromScale(0, 1),
		TextTransparency = 1, LayoutOrder = 2, Bind = { TextColor3 = "SubText" }, Parent = exRow,
	})
	local exVer = New("TextLabel", {
		Text = ex.Version and versionText(ex.Version) or "", FontFace = Fonts.Mono, TextSize = 10, TextXAlignment = Enum.TextXAlignment.Right,
		Size = UDim2.fromScale(1, 1), TextTransparency = 1, Bind = { TextColor3 = "Muted" }, Parent = foot,
	})
	local tone = SUPPORT[support] and SUPPORT[support].Color or "Accent"
	react(exDot, function() exDot.BackgroundColor3 = Theme[tone] end)
	local waitRow, waitDot = footRow()
	local waitLbl = New("TextLabel", {
		Text = "Checking your key", FontFace = Fonts.Medium, TextSize = 11, AutomaticSize = Enum.AutomaticSize.X,
		Size = UDim2.fromScale(0, 1), TextTransparency = 1, LayoutOrder = 2, Bind = { TextColor3 = "SubText" }, Parent = waitRow,
	})
	react(waitDot, function() waitDot.BackgroundColor3 = Theme.Accent end)

	local progress = Proxy({ P = 0 }, function(v)
		fill.Size = UDim2.new(math.clamp(v.P, 0, 1), 0, 1, 0)
	end)
	local infoFade = GroupFade({ info })
	infoFade.A = 1

	local swarm = {}
	local trail = NumberSequence.new({ nkp(0, 1), nkp(0.55, 0.65), nkp(0.9, 0.12), nkp(1, 0) })
	local flock = calm and 0 or (lite and 22 or 34)
	for i = 1, flock do
		local f = New("Frame", {
			AnchorPoint = Vector2.new(1, 0.5), Size = UDim2.fromOffset(2, 2), BackgroundTransparency = 1, ZIndex = 5,
			BackgroundColor3 = WHITE, Parent = stage,
		})
		NonInteract(f)
		Corner(f, "full")
		local mix, grad = math.random(), New("UIGradient", { Transparency = trail, Parent = f })
		react(grad, function()
			local hue = Theme.Accent:Lerp(Theme.Accent2, mix)
			grad.Color = ColorSequence.new(hue, hue:Lerp(WHITE, 0.55))
		end)
		swarm[i] = {
			f = f, t0 = 0.4 + (i - 1) / flock * 0.26 + math.random() * 0.06, d = 0.36 + math.random() * 0.12,
			r = 110 + math.random() * 110, a = math.random() * math.pi * 2, turn = 2.3 + math.random() * 1.1, w = 1.6 + math.random() * 0.9,
		}
	end
	local arrived = 0

	local rings = {}
	for i, to in ipairs({ 330, 220 }) do
		local f = New("Frame", {
			AnchorPoint = Vector2.new(0.5, 0.5), Position = UDim2.fromOffset(lx, ly), Size = UDim2.fromOffset(MARK, MARK),
			BackgroundTransparency = 1, ZIndex = 5, Parent = stage,
		})
		NonInteract(f)
		Corner(f, "full")
		local line = New("UIStroke", { Thickness = i == 1 and 2 or 1.25, Color = WHITE, Transparency = 1, Parent = f })
		local g = New("UIGradient", { Rotation = 40 * i, Parent = line })
		Palette.Paint(g, 0.4)
		rings[i] = { f = f, line = line, to = to }
	end
	local _, flash = Glow(pin(stage, lx, ly, 5), 220, WHITE, 0.42, 28)
	flash.A = 1

	local streak = New("Frame", {
		AnchorPoint = Vector2.new(0.5, 0.5), Position = at, Size = UDim2.fromOffset(0, 1), BackgroundTransparency = 0.1,
		ZIndex = 6, Parent = stage,
	})
	NonInteract(streak)
	react(streak, function() streak.BackgroundColor3 = Theme.Accent:Lerp(WHITE, 0.5) end)
	New("UIGradient", { Transparency = NumberSequence.new({ nkp(0, 1), nkp(0.35, 0.6), nkp(0.5, 0), nkp(0.65, 0.6), nkp(1, 1) }), Parent = streak })
	local streakFade = GroupFade({ streak })
	streakFade.A = 1

	local spark = New("Frame", {
		AnchorPoint = Vector2.new(0.5, 0.5), Position = at, Size = UDim2.fromOffset(160, 160), BackgroundTransparency = 1, ZIndex = 6, Parent = stage,
	})
	NonInteract(spark)
	local sparkScale = New("UIScale", { Scale = 0.001, Parent = spark })
	Glow(spark, 120, "Accent", 0.5, 22)
	Glow(spark, 44, WHITE, 0.45, 12)
	local taper = NumberSequence.new({ nkp(0, 1), nkp(0.2, 0.75), nkp(0.42, 0.1), nkp(0.5, 0), nkp(0.58, 0.1), nkp(0.8, 0.75), nkp(1, 1) })
	local rayH = New("Frame", {
		AnchorPoint = Vector2.new(0.5, 0.5), Position = UDim2.fromScale(0.5, 0.5), Size = UDim2.new(1, 0, 0, 2), BackgroundColor3 = WHITE, Parent = spark,
	})
	New("UIGradient", { Transparency = taper, Parent = rayH })
	local rayV = New("Frame", {
		AnchorPoint = Vector2.new(0.5, 0.5), Position = UDim2.fromScale(0.5, 0.5), Size = UDim2.new(0, 2, 0.6, 0), BackgroundColor3 = WHITE, Parent = spark,
	})
	New("UIGradient", { Rotation = 90, Transparency = taper, Parent = rayV })
	New("Frame", {
		AnchorPoint = Vector2.new(0.5, 0.5), Position = UDim2.fromScale(0.5, 0.5), Size = UDim2.fromOffset(8, 8), Rotation = 45,
		BackgroundColor3 = WHITE, Parent = spark,
	})
	local sparkFade = GroupFade({ spark })
	local sparkAt = Proxy({ X = cx, Y = cy }, function(v) spark.Position = UDim2.fromOffset(v.X, v.Y) end)
	local gx, gy = cx - MARK / 2 + math.floor(MARK * 0.82 + 0.5), cy - S / 2 + MARK_Y + math.floor(MARK * 0.19 + 0.5)

	local T, boost, burning, lastP, pending = 0, 0, false, 0, 0
	local events, nextEvent, halted = {}, 1, false
	local function cue(t, fn)
		if halted then return end
		local i = #events + 1
		while i > nextEvent and events[i - 1][1] > t do i = i - 1 end
		table.insert(events, i, { t, fn })
	end
	local function after(d, fn) cue(T + d, fn) end
	local function credit()
		if place == "card" then return end
		if not calm then
			Snap(nyx.Badge, { Position = UDim2.fromOffset(cx, badgeY - 34) })
			Spring(nyx.Badge, { Position = UDim2.fromOffset(cx, badgeY) }, Presets.Glide)
		end
		Spring(nyx.Fade, { A = 0 }, Presets.Smooth)
	end
	local function executorLine()
		Snap(exRow, { Position = UDim2.fromOffset(0, 5) })
		Spring(exRow, { Position = UDim2.new() }, Presets.Smooth)
		Spring(exDot, { BackgroundTransparency = 0 }, Presets.Smooth)
		Spring(exName, { TextTransparency = 0 }, Presets.Smooth)
		Spring(exVer, { TextTransparency = 0 }, Presets.Smooth)
		Spring(progress, { P = 1 }, Presets.Smooth)
	end

	local finished = false
	local function finish(how)
		if finished then return end
		finished = true
		Spawn(onDone, how)
	end
	local function settle()
		for _, L in ipairs(letters) do
			local shown = L.t0 ~= nil or L.done
			L.done = true
			L.l.Text = L.ch
			Snap(L.l, { TextTransparency = shown and 0 or 1 })
		end
		for _, L in ipairs(brand) do L.done = true; Snap(L.l, { TextTransparency = 1 }) end
		if brandTag then brandLine(1) end
		nyx.Settle()
		nyx.Leave()
		for _, t in ipairs({ exName, exVer, waitLbl, tag }) do
			Snap(t, { TextTransparency = t.TextTransparency < 0.98 and 0 or 1 })
		end
		Snap(exDot, { BackgroundTransparency = exDot.BackgroundTransparency < 0.98 and 0 or 1 })
		Snap(exRow, { Position = UDim2.new() })
		Snap(waitRow, { Position = UDim2.new() })
	end
	local function leave(delay)
		after(delay, function()
			Spring(GroupFade({ stage }), { A = 1 }, Presets.Smooth, function() stage:Destroy() end)
		end)
	end

	local function ignite()
		boost = 1.6
		Snap(markScale, { Scale = 1.18 })
		Spring(markScale, { Scale = 1 }, Presets.Bouncy)
		Snap(flash, { A = 0 })
		Spring(flash, { A = 1 }, Presets.Gentle)
		Spring(charge, { A = 0.55 }, Presets.Gentle)
		Spring(orbitFade, { A = 0 }, Presets.Gentle)
		Spring(sparkScale, { Scale = 0.8 }, Presets.Pop)
		after(0.1, function() Spring(sparkFade, { A = 1 }, Presets.Smooth) end)
		for i, r in ipairs(rings) do
			after((i - 1) * 0.09, function()
				Snap(r.f, { Size = UDim2.fromOffset(MARK, MARK) })
				Snap(r.line, { Transparency = 0.15 })
				Spring(r.f, { Size = UDim2.fromOffset(r.to, r.to) }, Presets.Glide)
				Spring(r.line, { Transparency = 1 }, Presets.Gentle)
			end)
		end
		if Settings.Effects.Shine then
			Snap(glossG, { Offset = Vector2.new(-1, 0) })
			Spring(glossG, { Offset = Vector2.new(1, 0) }, Presets.Gentle)
		end
	end

	local function swapLogo()
		local now = icon()
		if now ~= mine then
			if own then own.Tile:Destroy() end
			mine, own = now, now and Logo(nest, MARK, now) or nil
		end
		if not own then return end
		Spring(markScale, { Scale = 0.001 }, Presets.Snappy)
		Spring(markHolder, { Rotation = 70 }, Presets.Fast)
		after(0.13, function()
			logo.Tile:Destroy()
			logo = own
			logo:Set(0)
			logo.Tile.Parent = markHolder
			Snap(markHolder, { Rotation = -40 })
			Spring(markHolder, { Rotation = 0 }, Presets.Smooth)
			Snap(markScale, { Scale = 0.3 })
			Spring(markScale, { Scale = 1 }, Presets.Bouncy)
			logo:Stroke(1)
			boost = 1.2
			Snap(flash, { A = 0.45 })
			Spring(flash, { A = 1 }, Presets.Gentle)
			local r = rings[2]
			Snap(r.f, { Size = UDim2.fromOffset(MARK, MARK) })
			Snap(r.line, { Transparency = 0.25 })
			Spring(r.f, { Size = UDim2.fromOffset(190, 190) }, Presets.Glide)
			Spring(r.line, { Transparency = 1 }, Presets.Gentle)
		end)
	end

	local function morph(target)
		settle()
		Spring(GroupFade({ face }), { A = 1 }, Presets.Snappy)
		Spring(life, { A = 0 }, Presets.Snappy)
		Spring(faceScale, { Scale = 0.92 }, Presets.Smooth)
		local to = typeof(target.Center) == "Vector2" and UDim2.fromOffset(target.Center.X, target.Center.Y) or at
		Spring(card, { Position = to }, MORPH)
		Spring(face, { Position = to }, MORPH)
		Spring(size, { W = target.Size.X, H = target.Size.Y }, MORPH)
		local r = UDim.new(0, tonumber(target.Corner) or 16)
		Spring(round, { CornerRadius = r }, MORPH)
		Spring(glossRound, { CornerRadius = r }, MORPH)
		Spring(aura, { A = 1 }, Presets.Smooth)
		if Settings.Effects.Shine then
			Snap(glossG, { Offset = Vector2.new(-1, 0) })
			Spring(glossG, { Offset = Vector2.new(1, 0) }, Presets.Smooth)
		end
		boost = 1.4
		after(0.42, function() finish("morph") end)
		leave(0.46)
	end

	local function implode()
		settle()
		Spring(GroupFade({ info }), { A = 1 }, { 36, 1 })
		Spring(life, { A = 0 }, Presets.Snappy)
		Spring(orbitFade, { A = 1 }, Presets.Snappy)
		Spring(charge, { A = 1 }, Presets.Smooth)
		Spring(aura, { A = 1 }, Presets.Smooth)
		Spring(face, { Position = at + UDim2.fromOffset(0, cy - ly) }, Presets.Smooth)
		Spring(size, { W = MARK + 22, H = MARK + 22 }, Presets.Smooth)
		Spring(round, { CornerRadius = UDim.new(0, 28) }, Presets.Smooth)
		Spring(glossRound, { CornerRadius = UDim.new(0, 28) }, Presets.Smooth)
		after(0.34, function()
			Spring(markScale, { Scale = 0.001 }, Presets.Snappy)
			Spring(markHolder, { Rotation = 90 }, Presets.Fast)
			Spring(size, { W = 2, H = 2 }, Presets.Snappy)
			Spring(card, { BackgroundTransparency = 1 }, Presets.Snappy)
			Spring(edge, { Transparency = 1 }, Presets.Snappy)
			Spring(shade, { A = 1 }, Presets.Snappy)
			Snap(sparkAt, { X = cx, Y = cy })
			Snap(sparkScale, { Scale = 0.001 })
			Snap(sparkFade, { A = 0 })
			Spring(sparkScale, { Scale = 1.1 }, Presets.Pop)
			after(0.12, function() Spring(sparkFade, { A = 1 }, Presets.Smooth) end)
			for i, r in ipairs(rings) do
				r.f.Position = at
				after((i - 1) * 0.07, function()
					Snap(r.f, { Size = UDim2.fromOffset(24, 24) })
					Snap(r.line, { Transparency = 0.2 })
					Spring(r.f, { Size = UDim2.fromOffset(r.to * 0.8, r.to * 0.8) }, Presets.Glide)
					Spring(r.line, { Transparency = 1 }, Presets.Smooth)
				end)
			end
			after(0.14, function() finish("implode") end)
			leave(0.5)
		end)
	end

	local function fadeOut()
		settle()
		Spring(life, { A = 0 }, Presets.Smooth)
		after(0.1, function() finish("fade") end)
		leave(0)
	end

	local holding, holdUntil, deadline = false, nil, 5.5
	local function handOff()
		local ok, target = pcall(handoff or function() end)
		if not ok then Report("startup splash", target) end
		if ok and target == "wait" then
			holdUntil = holdUntil or os.clock() + 4
			if os.clock() < holdUntil then
				if not holding then
					holding = T
					Spring(exName, { TextTransparency = 1 }, Presets.Fast)
					Spring(exVer, { TextTransparency = 1 }, Presets.Fast)
					Spring(exDot, { BackgroundTransparency = 1 }, Presets.Fast)
					Snap(waitRow, { Position = UDim2.fromOffset(0, 5) })
					Spring(waitRow, { Position = UDim2.new() }, Presets.Smooth)
					Spring(waitLbl, { TextTransparency = 0 }, Presets.Smooth)
					if not calm then Snap(charge, { A = charge.A }) end
				end
				deadline = T + 2
				after(0.15, handOff)
				return
			end
		end
		holding = false
		if calm then
			fadeOut()
		elseif ok and type(target) == "table" and typeof(target.Size) == "Vector2" then
			morph(target)
		else
			implode()
		end
	end

	if nyx.Tag then cue(calm and 0.4 or 1, function() nyx.Tag.Visible = true end) end
	if calm then
		cue(0, function()
			Snap(size, { W = S, H = S })
			Spring(card, { BackgroundTransparency = 0.03 }, Presets.Smooth)
			Spring(edge, { Transparency = 0 }, Presets.Smooth)
			Spring(shade, { A = 0 }, Presets.Smooth)
			Spring(aura, { A = 0 }, Presets.Smooth)
			Spring(infoFade, { A = 0 }, Presets.Smooth)
			Spring(orbitFade, { A = 0 }, Presets.Smooth)
			Spring(life, { A = 1 }, Presets.Smooth)
			Snap(markScale, { Scale = 1 })
			logo:Set(1)
		end)
		local late = Extra.Linger + (branded and 1 or 0)
		if branded then
			cue(0.12, function()
				for _, L in ipairs(brand) do
					L.done = true
					Spring(L.l, { TextTransparency = 0, TextColor3 = Theme.Text }, Presets.Smooth)
				end
				brandLine(0, nil, Presets.Smooth)
				nyx.Brand.Visible = true
			end)
			cue(0.88 + Extra.Linger, function()
				for _, L in ipairs(brand) do Spring(L.l, { TextTransparency = 1 }, Presets.Smooth) end
				brandLine(1, nil, Presets.Smooth)
				nyx.Brand.Visible = false
			end)
		end
		cue(branded and 0.12 + late or 0.12, function()
			for i, L in ipairs(letters) do
				L.done = true
				Spring(L.l, { TextTransparency = 0, TextColor3 = nyx.Tone(i) }, Presets.Smooth)
			end
			Spring(tag, { TextTransparency = 0 }, Presets.Smooth)
		end)
		cue(0.2, function()
			Snap(fuse, { Size = UDim2.fromOffset(TRACK, 2) })
			credit()
			Spring(progress, { P = 0.5 }, Presets.Smooth)
		end)
		cue(branded and 0.6 + late or 0.6, executorLine)
		cue(1.2 + late, handOff)
	else
		cue(0, function()
			Snap(spark, { Rotation = -60 })
			Spring(spark, { Rotation = 0 }, Presets.Fluid)
			Spring(sparkScale, { Scale = 1 }, Presets.Pop)
			Spring(streakFade, { A = 0 }, Presets.Fast)
			Spring(streak, { Size = UDim2.fromOffset(340, 1) }, Presets.Glide)
		end)
		cue(0.12, function()
			boost = 1
			Spring(size, { W = S }, Presets.Fast)
			Spring(card, { BackgroundTransparency = 0.03 }, Presets.Smooth)
			Spring(edge, { Transparency = 0 }, Presets.Fast)
		end)
		cue(0.26, function()
			Spring(size, { H = S }, OPEN)
			Spring(shade, { A = 0 }, Presets.Gentle)
			Spring(aura, { A = 0 }, Presets.Gentle)
			Spring(streakFade, { A = 1 }, Presets.Smooth)
		end)
		cue(0.34, function()
			Spring(sparkAt, { X = gx }, Presets.Glide)
			Spring(sparkAt, { Y = gy }, Presets.Soft)
			Spring(sparkScale, { Scale = 0.24 }, Presets.Smooth)
		end)
		cue(0.5, function() Spring(markScale, { Scale = 1 }, Presets.Bouncy) end)
		cue(0.52, function()
			Spring(infoFade, { A = 0 }, Presets.Gentle)
			Spring(life, { A = 1 }, Presets.Gentle)
			for _, t in ipairs(ticks) do Spring(t.f, { Position = t.home }, Presets.Snappy) end
		end)
		for i, t in ipairs(logo.Beats) do cue(0.66 + t, function() logo:Stroke(i) end) end
		cue(1.2, ignite)
		cue(1.3, credit)
		local start, late = 1.26, Extra.Linger
		if branded then
			start, late = 2.03 + Extra.Linger, 0.42 + Extra.Linger
			for i, L in ipairs(brand) do
				cue(1.22 + math.abs(i - 2) * 0.05, function()
					L.t0 = T
					Spring(L.l, { Position = UDim2.new() }, Presets.Glide)
				end)
			end
			cue(1.36, function()
				brandLine(0, 153, Presets.Smooth)
				nyx.Brand.Visible = true
			end)
			cue(1.88 + Extra.Linger, function()
				for _, L in ipairs(brand) do
					L.done = true
					Spring(L.l, { TextTransparency = 1, Position = UDim2.fromOffset(0, -9) }, Presets.Snappy)
				end
				brandLine(1, 148, Presets.Snappy)
				nyx.Brand.Visible = false
				swapLogo()
			end)
		end
		cue(start - 0.02, function() Spring(wordLay, { Padding = UDim.new(0, gap) }, Presets.Gentle) end)
		local mid = (#letters + 1) / 2
		local step = math.min(0.09, 0.4 / math.max(1, math.floor(mid - 1)))
		for i, L in ipairs(letters) do
			cue(start + math.floor(math.abs(i - mid)) * step, function()
				L.t0 = T
				L.l.TextColor3 = Theme.Accent:Lerp(WHITE, 0.35)
				Spring(L.l, { Position = UDim2.new() }, Presets.Glide)
			end)
		end
		cue(start + 0.36, function()
			Snap(tag, { Position = UDim2.fromOffset(16, 159) })
			Spring(tag, { TextTransparency = 0, Position = UDim2.fromOffset(16, 153) }, Presets.Smooth)
		end)
		cue(1.7, function()
			Spring(fuse, { Size = UDim2.fromOffset(TRACK, 2) }, Presets.Fluid)
		end)
		cue(1.82, function()
			burning = true
			Spring(headGlow, { A = 0.15 }, Presets.Smooth)
			Spring(headCore, { BackgroundTransparency = 0 }, Presets.Smooth)
			Spring(progress, { P = 0.35 }, Presets.Smooth)
		end)
		cue(1.98 + late / 2, function()
			Spring(progress, { P = 0.55 }, Presets.Smooth)
		end)
		cue(2.14 + late, function()
			Spring(progress, { P = 0.76 }, Presets.Smooth)
		end)
		cue(2.52 + late, executorLine)
		cue(2.82 + late, function()
			burning = false
			logo:Twinkle()
			Snap(headGlow, { A = 0 })
			Spring(headGlow, { A = 1 }, Presets.Gentle)
			Spring(headCore, { BackgroundTransparency = 1 }, Presets.Gentle)
			for _ = 1, 12 do emit(S / 2 + TRACK / 2, FUSE_Y + 1, 1.5) end
			for _, t in ipairs(ticks) do
				Snap(t.f, { Position = t.nudge })
				Spring(t.f, { Position = t.home }, Presets.Bouncy)
			end
		end)
		cue(3.02 + late, handOff)
	end
	local function bail(err)
		Report("startup splash", err)
		pcall(function() stage:Destroy() end)
		pcall(nyx.Stop)
		finish()
	end

	local checked = -1
	local function frame(dt)
		local sdt = math.min(dt * speed, 0.05)
		T = T + sdt
		if T > deadline and not finished then error("the intro never handed over") end
		while events[nextEvent] and events[nextEvent][1] <= T do
			local e = events[nextEvent]
			nextEvent = nextEvent + 1
			e[2]()
		end

		boost = boost * math.exp(-2.6 * sdt)
		edgeG.Rotation = (edgeG.Rotation + sdt * (36 + boost * 480)) % 360
		arcG.Rotation = (T * 200) % 360

		local a = math.clamp(life.A, 0, 1)
		for _, s in ipairs(stars) do
			s.f.BackgroundTransparency = 1 - a * s.a * (0.4 + 0.6 * (0.5 + 0.5 * math.sin(T * s.w + s.p)))
		end
		local beat = (T * 0.9) % 1
		local grow = 6 + math.floor(beat * 12 + 0.5)
		dotHalo.Size = UDim2.fromOffset(grow, grow)
		dotHalo.BackgroundTransparency = 1 - (1 - beat) * 0.55 * a

		if arrived < #swarm then
			for _, p in ipairs(swarm) do
				if not p.done then
					local u = (T - p.t0) / p.d
					if u >= 1 then
						p.done = true
						p.f.Visible = false
						arrived = arrived + 1
						charge.A = 1 - 0.72 * arrived / #swarm
					elseif u > 0 then
						local e = u ^ 2.4
						local r = p.r * (1 - e)
						local ang = p.a + p.turn * e
						local x, y = lx + math.cos(ang) * r, ly + math.sin(ang) * r
						if p.x then
							local dx, dy = x - p.x, y - p.y
							local v = math.sqrt(dx * dx + dy * dy) / math.max(dt, 0.001)
							if v > 1 then p.f.Rotation = math.deg(math.atan2(dy, dx)) end
							p.f.Size = UDim2.fromOffset(math.clamp(v * 0.034, 3, 30), p.w)
						end
						p.x, p.y = x, y
						p.f.Position = UDim2.fromOffset(x, y)
						p.f.BackgroundTransparency = 1 - 0.95 * math.min(1, u / 0.22)
					end
				end
			end
		end

		for _, set in ipairs({ brand, letters }) do
			for i, L in ipairs(set) do
				if L.t0 and not L.done then
					local tau = T - L.t0
					if tau >= 0.34 or L.ch == " " then
						L.done = true
						L.l.Text = L.ch
						Spring(L.l, { TextTransparency = 0, TextColor3 = set == letters and nyx.Tone(i) or Theme.Text }, Presets.Gentle)
					else
						if not L.whole and tau - (L.flip or -1) >= 0.05 then
							L.flip = tau
							L.l.Text = glyph(L.ch)
						end
						L.l.TextTransparency = tau < 0.06 and 0.3 or tau < 0.1 and 0.85 or tau < 0.16 and 0.2 or tau < 0.22 and 0.7 or 0.15
					end
				end
			end
		end

		if holding then
			local held = T - holding
			waitDot.BackgroundTransparency = 0.15 + 0.6 * (0.5 + 0.5 * math.cos(held * 4.4))
			if not calm then charge.A = 0.55 - 0.17 * math.sin(held * 3.4) end
		end

		if burning then
			local P = math.clamp(progress.P, 0, 1)
			local v = math.abs(P - lastP) * TRACK / math.max(sdt, 0.001)
			lastP = P
			pending = pending + sdt * (24 + math.min(v, 400) * 0.6)
			while pending >= 1 do
				pending = pending - 1
				emit(S / 2 - TRACK / 2 + P * TRACK, FUSE_Y + 1, 1)
			end
		end
		local ember = Theme.Accent:Lerp(WHITE, 0.55)
		for _, s in ipairs(sparks) do
			if s.life > 0 then
				s.life = s.life - sdt
				if s.life <= 0 then
					s.f.Visible = false
				else
					s.vy = s.vy + 420 * sdt
					s.x, s.y = s.x + s.vx * sdt, s.y + s.vy * sdt
					local u = s.life / s.max
					s.f.Position = UDim2.fromOffset(s.x, s.y)
					s.f.Size = UDim2.fromOffset(u > 0.45 and 2 or 1, u > 0.45 and 2 or 1)
					s.f.BackgroundColor3 = ember:Lerp(Theme.Accent2, 1 - u)
					s.f.BackgroundTransparency = 1 - 0.9 * u
				end
			end
		end
	end

	local ticker
	ticker = function(dt)
		if not stage.Parent then Tickers[ticker] = nil; return end
		local ok, err = xpcall(frame, debug.traceback, dt)
		if not ok then
			Tickers[ticker] = nil
			bail(err)
		end
	end
	Tickers[ticker] = true

	local function watch()
		if finished or not stage.Parent then return end
		if T <= checked then
			Tickers[ticker] = nil
			bail("the intro stopped moving, so it was skipped")
			return
		end
		checked = T
		Delay(1.5, watch)
	end
	Delay(1.5, watch)

	local function cancel()
		if halted then return end
		halted, holding, finished = true, false, true
		nextEvent = #events + 1
		if not stage.Parent then return end
		local veil = New("CanvasGroup", { Size = UDim2.fromScale(1, 1), BackgroundTransparency = 1, ZIndex = 50, Parent = gui })
		NonInteract(veil)
		stage.Parent = veil
		nyx.Gone = true
		if nyx.Layer.Parent then nyx.Layer.Parent = veil end
		Spring(veil, { GroupTransparency = 1 }, Presets.Fast, function() veil:Destroy() end)
	end
	return { Cancel = cancel }
end

local function Splash(gui, ...)
	local stage = New("Frame", { Size = UDim2.fromScale(1, 1), BackgroundTransparency = 1, ZIndex = 50, Parent = gui })
	NonInteract(stage)
	local ok, res = xpcall(SplashScene, debug.traceback, stage, gui, ...)
	if not ok then
		stage:Destroy()
		error(res, 0)
	end
	return res
end

local Closing = {}

local function OutroScene(stage, from, title, done, icon)
	local S, MARK = 232, 70
	local speed = math.max(tonumber(Settings.AnimationSpeed) or 1, 0.1)
	local cx, cy = math.floor(from.Center.X + 0.5), math.floor(from.Center.Y + 0.5)
	local at, ly = UDim2.fromOffset(cx, cy), cy - 16

	local function pin(x, y, z)
		local f = New("Frame", { Position = UDim2.fromOffset(x, y), Size = UDim2.new(), BackgroundTransparency = 1, ZIndex = z, Parent = stage })
		NonInteract(f)
		return f
	end

	local _, aura = Glow(pin(cx, cy, 1), S + 220, "Accent", 0.18, 24)
	aura.A = 1
	local card = New("Frame", {
		AnchorPoint = Vector2.new(0.5, 0.5), Position = at, Size = UDim2.fromOffset(from.Size.X, from.Size.Y), ZIndex = 2,
		BackgroundTransparency = 1, Bind = { BackgroundColor3 = "Background" }, Parent = stage,
	})
	NonInteract(card)
	local round = Corner(card, 0)
	round.CornerRadius = UDim.new(0, from.Corner)
	Shade(card, 0.3)
	local edge = New("UIStroke", {
		Thickness = 1, Color = WHITE, Transparency = 1, ApplyStrokeMode = Enum.ApplyStrokeMode.Border, Parent = card,
	})
	local edgeG = New("UIGradient", {
		Rotation = 35, Transparency = NumberSequence.new({ nkp(0, 0.05), nkp(0.5, 0.8), nkp(1, 0.3) }), Parent = edge,
	})
	Palette.Paint(edgeG, 0.3)
	local gloss = New("Frame", { Size = UDim2.fromScale(1, 1), BackgroundColor3 = WHITE, BackgroundTransparency = 0.85, Parent = card })
	NonInteract(gloss)
	local glossRound = Corner(gloss, 0)
	glossRound.CornerRadius = round.CornerRadius
	local glossG = New("UIGradient", {
		Rotation = 20, Offset = Vector2.new(-1, 0),
		Transparency = NumberSequence.new({ nkp(0, 1), nkp(0.4, 1), nkp(0.5, 0.15), nkp(0.6, 1), nkp(1, 1) }), Parent = gloss,
	})
	local size = Proxy({ W = from.Size.X, H = from.Size.Y }, function(v)
		card.Size = UDim2.fromOffset(math.max(2, v.W), math.max(2, v.H))
	end)
	local function corner(r, preset)
		Spring(round, { CornerRadius = UDim.new(0, r) }, preset)
		Spring(glossRound, { CornerRadius = UDim.new(0, r) }, preset)
	end

	local _, charge = Glow(pin(cx, ly, 3), 150, "Accent", 0.36, 24)
	charge.A = 1
	local _, flash = Glow(pin(cx, ly, 3), 200, WHITE, 0.34, 24)
	flash.A = 1

	local markHolder = New("Frame", {
		Size = UDim2.fromOffset(MARK, MARK), AnchorPoint = Vector2.new(0.5, 0.5), Position = UDim2.fromOffset(cx, ly),
		BackgroundTransparency = 1, ZIndex = 4, Parent = stage,
	})
	NonInteract(markHolder)
	local markScale = New("UIScale", { Scale = 0.6, Parent = markHolder })
	local logo = Logo(markHolder, MARK, icon)
	logo:Set(1)
	local markFade = GroupFade({ markHolder })
	markFade.A = 1

	local word = tostring(title or "Nyx")
	if not utf8.len(word) then word = word:gsub("[\128-\255]", "?") end
	if not word:find("[\128-\255]") then
		word = string.upper(word)
		if #word > 14 then word = string.sub(word, 1, 13) .. "\226\128\166" end
	end
	local name = New("TextLabel", {
		Text = word, FontFace = Fonts.Heavy, TextSize = 20, AnchorPoint = Vector2.new(0.5, 0), Position = UDim2.fromOffset(cx, ly + MARK / 2 + 14),
		Size = UDim2.fromOffset(S - 32, 26), TextTransparency = 1, TextTruncate = Enum.TextTruncate.AtEnd, ZIndex = 4,
		Bind = { TextColor3 = "Text" }, Parent = stage,
	})

	local ring = New("Frame", {
		AnchorPoint = Vector2.new(0.5, 0.5), Position = UDim2.fromOffset(cx, ly), Size = UDim2.fromOffset(330, 330),
		BackgroundTransparency = 1, ZIndex = 5, Parent = stage,
	})
	NonInteract(ring)
	Corner(ring, "full")
	local ringLine = New("UIStroke", { Thickness = 1.5, Color = WHITE, Transparency = 1, Parent = ring })
	local ringG = New("UIGradient", { Rotation = 40, Parent = ringLine })
	Palette.Paint(ringG, 0.4)

	local embers = {}
	local trail = NumberSequence.new({ nkp(0, 1), nkp(0.55, 0.65), nkp(0.9, 0.12), nkp(1, 0) })
	for i = 1, Lite() and 18 or 30 do
		local f = New("Frame", {
			AnchorPoint = Vector2.new(1, 0.5), Size = UDim2.fromOffset(2, 2), BackgroundTransparency = 1, Visible = false, ZIndex = 6,
			BackgroundColor3 = WHITE, Parent = stage,
		})
		NonInteract(f)
		Corner(f, "full")
		local mix, grad = math.random(), New("UIGradient", { Transparency = trail, Parent = f })
		react(grad, function()
			local hue = Theme.Accent:Lerp(Theme.Accent2, mix)
			grad.Color = ColorSequence.new(hue, hue:Lerp(WHITE, 0.55))
		end)
		embers[i] = {
			f = f, a = math.random() * math.pi * 2, r = 120 + math.random() * 140, turn = 1.6 + math.random() * 1.3,
			d = 0.42 + math.random() * 0.22, w = 1.5 + math.random() * 1, lag = math.random() * 0.1,
		}
	end

	local streak = New("Frame", {
		AnchorPoint = Vector2.new(0.5, 0.5), Position = at, Size = UDim2.fromOffset(S, 1), BackgroundTransparency = 0.1, ZIndex = 6, Parent = stage,
	})
	NonInteract(streak)
	react(streak, function() streak.BackgroundColor3 = Theme.Accent:Lerp(WHITE, 0.5) end)
	New("UIGradient", { Transparency = NumberSequence.new({ nkp(0, 1), nkp(0.35, 0.6), nkp(0.5, 0), nkp(0.65, 0.6), nkp(1, 1) }), Parent = streak })
	local streakFade = GroupFade({ streak })
	streakFade.A = 1

	local spark = New("Frame", {
		AnchorPoint = Vector2.new(0.5, 0.5), Position = at, Size = UDim2.fromOffset(160, 160), BackgroundTransparency = 1, ZIndex = 7, Parent = stage,
	})
	NonInteract(spark)
	local sparkScale = New("UIScale", { Scale = 0.001, Parent = spark })
	Glow(spark, 120, "Accent", 0.5, 22)
	Glow(spark, 44, WHITE, 0.45, 12)
	local taper = NumberSequence.new({ nkp(0, 1), nkp(0.2, 0.75), nkp(0.42, 0.1), nkp(0.5, 0), nkp(0.58, 0.1), nkp(0.8, 0.75), nkp(1, 1) })
	local rayH = New("Frame", {
		AnchorPoint = Vector2.new(0.5, 0.5), Position = UDim2.fromScale(0.5, 0.5), Size = UDim2.new(1, 0, 0, 2), BackgroundColor3 = WHITE, Parent = spark,
	})
	New("UIGradient", { Transparency = taper, Parent = rayH })
	local rayV = New("Frame", {
		AnchorPoint = Vector2.new(0.5, 0.5), Position = UDim2.fromScale(0.5, 0.5), Size = UDim2.new(0, 2, 0.6, 0), BackgroundColor3 = WHITE, Parent = spark,
	})
	New("UIGradient", { Rotation = 90, Transparency = taper, Parent = rayV })
	New("Frame", {
		AnchorPoint = Vector2.new(0.5, 0.5), Position = UDim2.fromScale(0.5, 0.5), Size = UDim2.fromOffset(8, 8), Rotation = 45,
		BackgroundColor3 = WHITE, Parent = spark,
	})
	local sparkFade = GroupFade({ spark })

	local T, boost, scramble, exhale = 0, 0, nil, nil
	local events, nextEvent, finished, ticker = {}, 1, false, nil
	local function cue(t, fn)
		local i = #events + 1
		while i > nextEvent and events[i - 1][1] > t do i = i - 1 end
		table.insert(events, i, { t, fn })
	end
	local function finish()
		if finished then return end
		finished = true
		Closing[finish] = nil
		Tickers[ticker] = nil
		pcall(function() stage:Destroy() end)
		if done then Spawn(done) end
	end
	Closing[finish] = true

	cue(0, function()
		Spring(card, { BackgroundTransparency = 0.03 }, { 30, 1 })
		Spring(edge, { Transparency = 0 }, Presets.Fast)
	end)
	cue(0.06, function()
		boost = 1.2
		Spring(size, { W = S, H = S }, MORPH)
		corner(26, MORPH)
		Spring(aura, { A = 0 }, Presets.Gentle)
		Spring(markFade, { A = 0 }, Presets.Smooth)
		Spring(markScale, { Scale = 1 }, Presets.Smooth)
		Spring(name, { TextTransparency = 0 }, Presets.Smooth)
		if Settings.Effects.Shine then Spring(glossG, { Offset = Vector2.new(1, 0) }, Presets.Smooth) end
	end)
	cue(0.48, function()
		scramble = T
		Snap(name, { TextTransparency = name.TextTransparency })
		Snap(ringLine, { Transparency = 1 })
		Spring(ring, { Size = UDim2.fromOffset(MARK + 10, MARK + 10) }, Presets.Glide)
		Spring(ringLine, { Transparency = 0.15 }, Presets.Smooth)
		Spring(charge, { A = 0.3 }, Presets.Smooth)
		Spring(markScale, { Scale = 0.9 }, Presets.Smooth)
	end)
	cue(0.7, function()
		exhale = T
		boost = 1.8
		Snap(markScale, { Scale = 1.14 })
		Spring(markScale, { Scale = 1 }, Presets.Bouncy)
		Spring(ring, { Size = UDim2.fromOffset(MARK - 20, MARK - 20) }, Presets.Fast)
		Spring(ringLine, { Transparency = 1 }, Presets.Fast)
		Snap(flash, { A = 0.35 })
		Spring(flash, { A = 1 }, Presets.Gentle)
		Spring(charge, { A = 1 }, Presets.Gentle)
		Spring(aura, { A = 1 }, Presets.Gentle)
		for i = 1, 4 do cue(T + 0.04 + (i - 1) * 0.07, function() logo:Erase(i) end) end
	end)
	cue(1.02, function()
		Spring(markFade, { A = 1 }, Presets.Fast)
		Spring(size, { H = 2 }, Presets.Fast)
		corner(1, Presets.Fast)
		Spring(name, { TextTransparency = 1 }, Presets.Fast)
	end)
	cue(1.14, function()
		boost = 1
		Spring(streakFade, { A = 0 }, Presets.Fast)
		Spring(streak, { Size = UDim2.fromOffset(320, 1) }, Presets.Fast)
		Spring(card, { BackgroundTransparency = 1 }, Presets.Fast)
		Spring(edge, { Transparency = 1 }, Presets.Fast)
		Spring(size, { W = 4 }, Presets.Snappy)
	end)
	cue(1.24, function()
		Spring(streak, { Size = UDim2.fromOffset(0, 1) }, Presets.Snappy)
		Snap(spark, { Rotation = 0 })
		Spring(sparkScale, { Scale = 1 }, Presets.Pop)
	end)
	cue(1.38, function()
		Spring(streakFade, { A = 1 }, Presets.Fast)
		Spring(spark, { Rotation = 60 }, Presets.Smooth)
		Spring(sparkScale, { Scale = 0.001 }, Presets.Smooth)
	end)
	cue(1.46, function() Spring(sparkFade, { A = 1 }, Presets.Smooth) end)
	cue(1.7, finish)

	local function frame(dt)
		local sdt = math.min(dt * speed, 0.05)
		T = T + sdt
		while events[nextEvent] and events[nextEvent][1] <= T do
			local e = events[nextEvent]
			nextEvent = nextEvent + 1
			e[2]()
		end
		boost = boost * math.exp(-2.6 * sdt)
		edgeG.Rotation = (edgeG.Rotation + sdt * (36 + boost * 480)) % 360
		ringG.Rotation = (ringG.Rotation - sdt * 220) % 360

		if scramble then
			local p = 1 - (T - scramble) / 0.34
			if p <= 0 then
				scramble = nil
				name.TextTransparency = 1
			else
				name.Text = scrambled(word, p)
				name.TextTransparency = 0.6 * (1 - p)
			end
		end

		if exhale then
			local live = false
			for _, p in ipairs(embers) do
				local u = (T - exhale - p.lag) / p.d
				if u > 0 and u < 1 then
					live = true
					local e = 1 - (1 - u) ^ 2.4
					local r = 6 + p.r * e
					local ang = p.a - p.turn * e
					local x, y = cx + math.cos(ang) * r, ly + math.sin(ang) * r
					if p.x then
						local dx, dy = x - p.x, y - p.y
						local v = math.sqrt(dx * dx + dy * dy) / math.max(sdt, 0.001)
						if v > 1 then p.f.Rotation = math.deg(math.atan2(dy, dx)) end
						p.f.Size = UDim2.fromOffset(math.clamp(v * 0.03, 3, 28), p.w)
					end
					p.x, p.y = x, y
					p.f.Visible = true
					p.f.Position = UDim2.fromOffset(x, y)
					p.f.BackgroundTransparency = 1 - 0.95 * math.min(1, u / 0.1) * (1 - u) ^ 0.7
				elseif u >= 1 and p.f.Visible then
					p.f.Visible = false
				elseif u <= 0 then
					live = true
				end
			end
			if not live then exhale = nil end
		end
	end

	ticker = function(dt)
		if finished then return end
		if not stage.Parent then finish(); return end
		local ok, err = xpcall(frame, debug.traceback, dt)
		if not ok then
			Report("closing animation", err)
			finish()
		end
	end
	Tickers[ticker] = true
	Delay(4 / speed + 1, finish)
	return finish
end

local function Outro(gui, from, title, done, icon)
	local stage = New("Frame", { Size = UDim2.fromScale(1, 1), BackgroundTransparency = 1, ZIndex = 50, Parent = gui })
	NonInteract(stage)
	local ok, res = xpcall(OutroScene, debug.traceback, stage, from, title, done, icon)
	if not ok then
		stage:Destroy()
		error(res, 0)
	end
	return res
end



function Extra.Clean(name)
	local s = tostring(name or ""):gsub("[^%w%s%-_%.]", ""):gsub("^%s+", ""):gsub("%s+$", "")
	if #s > 40 then s = s:sub(1, 40) end
	return s
end

function Extra.Short(k)
	if typeof(k) ~= "EnumItem" then return "None" end
	local n = k.Name
	local map = {
		LeftShift = "LShift", RightShift = "RShift", LeftControl = "LCtrl", RightControl = "RCtrl",
		LeftAlt = "LAlt", RightAlt = "RAlt", Return = "Enter", Backquote = "`", Insert = "Ins", Delete = "Del",
		PageUp = "PgUp", PageDown = "PgDn", CapsLock = "Caps", MouseButton1 = "LMB", MouseButton2 = "RMB", MouseButton3 = "MMB",
	}
	return map[n] or n
end

function Extra.TabIcon(parent, tab, size, color)
	local spec = tab._icon
	if type(spec) == "string" and spec:find("rbxasset") then
		local img = New("ImageLabel", {
			Image = spec, BackgroundTransparency = 1, Size = UDim2.fromOffset(size, size), AnchorPoint = Vector2.new(0.5, 0.5),
			Position = UDim2.fromScale(0.5, 0.5), ImageColor3 = color, Parent = parent,
		})
		return function(c) img.ImageColor3 = c end
	end
	local ic = DrawIcon(parent, (type(spec) == "string" and IconData[spec]) and spec or "layers", size, color)
	ic.Holder.AnchorPoint = Vector2.new(0.5, 0.5)
	ic.Holder.Position = UDim2.fromScale(0.5, 0.5)
	return function(c) ic:Paint(c) end
end

function Extra.Appear(frame, fade, on, instant, done)
	if on then
		if not frame.Visible then
			frame.Visible = true
			Snap(fade, { A = 0 })
			Snap(fade, { A = 1 })
		end
		if instant then Snap(fade, { A = 0 }) else Spring(fade, { A = 0 }, Presets.Smooth) end
	else
		local function hide()
			if fade.A > 0.99 then frame.Visible = false end
			if done then done() end
		end
		if instant then
			Snap(fade, { A = 1 })
			hide()
		else
			Spring(fade, { A = 1 }, Presets.Snappy, hide)
		end
	end
end

function Extra.TagText(v)
	if v == nil or v == false or v == "" then return nil end
	v = tostring(v)
	return v:find("^%d") and "v" .. v or v
end

Extra.BarParts = { "Search", "Bell", "Minimize", "Close", "Key", "Plan" }

function Extra.BarTime(v, now)
	local out = { Shown = true, Frame = "soft", Size = 11, Place = "auto", Color = nil, Icon = nil, Text = nil }
	for k, old in pairs(now or {}) do out[k] = old end
	if v == nil then return out end
	if type(v) == "boolean" then
		out.Shown = v
		return out
	end
	local t = type(v) == "table" and v or { Frame = v }
	out.Shown = t.Shown ~= false
	local frame = t.Frame
	if frame ~= nil then
		frame = frame == false and "plain" or string.lower(tostring(frame))
		if frame == "none" then frame = "plain" end
		if Extra.Frames[frame] then out.Frame = frame else Report("TopBar Time", "\"" .. tostring(t.Frame) .. "\" isn't Soft, Outline, Solid, Glow or Plain") end
	end
	if t.Place ~= nil then
		local place = string.lower(tostring(t.Place))
		if place == "auto" or place == "title" or place == "below" then out.Place = place else Report("TopBar Time Place", "\"" .. tostring(t.Place) .. "\" isn't Auto, Title or Below") end
	end
	if t.Size ~= nil then out.Size = math.floor(math.clamp(tonumber(t.Size) or 11, 9, 14)) end
	for _, k in ipairs({ "Color", "Icon", "Text" }) do
		if t[k] ~= nil then out[k] = t[k] end
	end
	return out
end

function Extra.TopBar(v, now, own)
	local out = { Search = true, Bell = true, Minimize = true, Close = true, Key = true, Plan = true, Executor = "auto", Tag = nil, Own = false, Width = 200, Time = nil }
	local t = v
	if type(v) ~= "table" then
		local word = v == nil and "full" or v == true and "full" or v == false and "classic" or string.lower(tostring(v))
		if word ~= "full" and word ~= "classic" then Report("TopBar", "use \"Full\", \"Classic\" or a table like { Search = true, Bell = true, Tag = \"v1.0\" }") end
		if word ~= "classic" and now and word ~= "full" then return now end
		t = word == "classic" and { Search = false, Bell = false } or {}
		if now then out.Tag, out.Own = now.Tag, now.Own end
	elseif now then
		for k, old in pairs(now) do out[k] = old end
	end
	for _, k in ipairs(Extra.BarParts) do
		if t[k] ~= nil then out[k] = t[k] ~= false end
	end
	if t.Tag ~= nil then
		out.Tag, out.Own = Extra.TagText(t.Tag), true
	elseif out.Tag == nil and not now then
		out.Tag = Extra.TagText((type(own) == "string" or type(own) == "number") and own or Library.Version)
	end
	if t.Executor ~= nil then
		local ex = t.Executor == true and "auto" or t.Executor == false and "off" or string.lower(tostring(t.Executor))
		if ex == "auto" or ex == "name" or ex == "dot" or ex == "off" then out.Executor = ex else Report("TopBar Executor", "\"" .. tostring(t.Executor) .. "\" isn't Auto, Name, Dot or false") end
	end
	if t.SearchWidth ~= nil then out.Width = math.clamp(tonumber(t.SearchWidth) or 200, 110, 400) end
	out.Time = Extra.BarTime(t.Time, now and type(v) == "table" and now.Time or nil)
	return out
end

function Extra.HeadRoom(win, c)
	local o, W, bars, keyBtn = c.Options, c.Width, win._bars, c.KeyBtn
	local small = W < 600
	local at, spots = 16, { Close = nil, Minimize = nil, Bell = nil }
	for _, part in ipairs({ "Close", "Minimize", "Bell" }) do
		if bars[part] and (part ~= "Bell" or W >= 420) then
			spots[part] = at
			at = at + 38
		end
	end
	local keyed = keyBtn ~= nil and bars.Key
	local edge = at + (keyed and 12 + keyBtn.Widest() or 4)
	local plan = c.Plan and bars.Plan
	local label = 53 + math.ceil(#Library.Executor.Name * 6.6)
	local badge, slim = bars.Executor ~= "off", bars.Executor == "dot"
	if small then
		badge = badge and bars.Executor ~= "auto" and W - 62 - edge - 41 >= 90
		slim = slim or W - 62 - edge - label < 90
	end
	local reserve = edge + (badge and (slim and 41 or label) or 10)
	local time = bars.Time
	local trial = c.Keys and Extra.Trials[c.Keys] and Extra.Trials[c.Keys].Timer or false
	win._canTime = trial or win._keyTime ~= nil and win._keyTime.Title
	local timed = time.Shown and win._canTime
	local dated = win._keyTime and win._keyTime.Title and win._keyTime.Date
	local low = time.Place == "below" or small
	local timeW = timed and not low and math.floor((dated and 116 or 90) * time.Size / 11) or 0
	local tag = bars.Tag ~= nil and not (small and plan)
	local tagW = tag and math.max(18 + #(bars.Tag or "") * 6, 52) or 0
	local longest = 0
	for _, p in ipairs(win._plans or {}) do longest = math.max(longest, #p.Name) end
	local tags = tagW + (plan and (34 + longest * 7) or 0) + timeW
	local head = math.clamp(math.max(#tostring(win.Title or "") * 10, #tostring(o.Subtitle or "") * 6), 90, 240)
	local spare = W - 62 - reserve - tags - 28 - head
	local least = bars.Executor == "name" and 86 or 110
	local seeking = bars.Search and (win._search == nil and o.Search ~= false or win._search ~= nil and win._search.enabled)
	if seeking and spare < least then
		local give = {
			Tag = tag and not bars.Own and tagW or 0, Time = time.Place == "auto" and timeW or 0, Name = badge and bars.Executor == "auto" and label - 41 or 0,
		}
		if spare + give.Tag + give.Time + give.Name >= least then
			for _, part in ipairs({ "Tag", "Time", "Name" }) do
				local w = give[part]
				if spare < least and w > 0 then
					spare = spare + w
					if part == "Name" then
						slim, reserve = true, reserve - w
					else
						tags = tags - w
						if part == "Tag" then tag = false else low = true end
					end
				end
			end
		end
	end
	local seek = seeking and spare >= least and { Header = c.Header, Right = at, Width = math.floor(math.min(spare, bars.Width) / 2) * 2 } or nil
	if seek then
		at = at + seek.Width + 10
		reserve = reserve + seek.Width + 10
	end
	return { Spots = spots, At = at, Keyed = keyed, Badge = badge, Slim = slim, Tag = tag, Plan = plan, TimeLow = low, Seek = seek, Reserve = reserve, Room = math.max(70, W - 62 - reserve - tags - 16) }
end

function Extra.TopRun(win, c)
	local fits = Extra.HeadRoom(win, c)
	local fades = {}
	local function fadeOf(gui)
		if not fades[gui] then fades[gui] = GroupFade({ gui }, { Visible = true }) end
		return fades[gui]
	end
	local function put(gui, right, quick)
		local was = gui.Visible
		if right then
			local to = { Position = UDim2.new(1, -right, 0, gui.Position.Y.Offset) }
			if quick or not was then Snap(gui, to) else Spring(gui, to, Presets.Smooth) end
		end
		if (right ~= nil) ~= was or fades[gui] then Extra.Appear(gui, fadeOf(gui), right ~= nil, quick) end
	end
	local function badgeAt(wide)
		return fits.At + (fits.Keyed and 12 + (wide or c.KeyBtn.Width) or 4)
	end
	local function slimmer(slim)
		c.BadgeName.Visible = not slim
		c.BadgePad.PaddingLeft, c.BadgePad.PaddingRight = UDim.new(0, slim and 11 or 10), UDim.new(0, slim and 11 or 12)
	end
	local function tags()
		c.Tag.Visible = fits.Tag
		if c.PlanPill then c.PlanPill.Visible = fits.Plan end
	end
	function win._layTop(quick)
		if win.Destroyed then return end
		local before = fits
		fits = Extra.HeadRoom(win, c)
		win._titleMax = fits.Room
		local spots = fits.Spots
		if spots.Bell and not win._bell then Extra.Bell(win, c.Body, c.Width, c.Height, c.Button(-spots.Bell, "Hover", "bell")) end
		put(c.CloseBtn, spots.Close, quick)
		put(c.MinBtn, spots.Minimize, quick)
		if win._bell then
			put(win._bell.Button, spots.Bell, quick)
			if not spots.Bell then win._bell.Close() end
		end
		if c.KeyBtn then put(c.KeyBtn.Button, fits.Keyed and fits.At or nil, quick) end
		put(c.Badge, fits.Badge and badgeAt() or nil, quick)
		if before.Slim ~= fits.Slim and not quick and c.Badge.Visible and fits.Badge then
			local fade = fadeOf(c.Badge)
			Spring(fade, { A = 1 }, Presets.Fast, function()
				Snap(fade, { A = 0 })
				slimmer(fits.Slim)
				Snap(fade, { A = 1 })
				Spring(fade, { A = 0 }, Presets.Smooth)
			end)
		else
			slimmer(fits.Slim)
		end
		c.TitleRow.Size = UDim2.new(1, -(62 + fits.Reserve), 0, 20)
		c.Sub.Size = UDim2.new(1, -(62 + fits.Reserve), 0, 14)
		c.TitleCap.MaxSize = Vector2.new(fits.Room, 20)
		Clip(c.TitleLabel, fits.Room)
		if win._bars.Tag then c.TagText.Text = win._bars.Tag end
		local turned = c.Tag.Visible ~= fits.Tag or c.PlanPill ~= nil and c.PlanPill.Visible ~= fits.Plan
		if turned and not quick and win._introDone then
			Spring(c.PillFade, { A = 1 }, Presets.Fast, function()
				Snap(c.PillFade, { A = 0 })
				tags()
				Snap(c.PillFade, { A = 1 })
				Spring(c.PillFade, { A = 0 }, Presets.Smooth)
			end)
		else
			tags()
		end
		if win._timePill and not win._timePill.Put then win._timePill:Sit(fits.TimeLow, c.Width - 62 - fits.Reserve) end
		local S = win._search
		if S and S.enabled then
			if (S.top ~= nil) ~= (fits.Seek ~= nil) then
				S.drop()
				c.Search.top = fits.Seek
				Extra.Search(win, c.Search)
			elseif fits.Seek then
				S.place(fits.Seek, quick)
			end
		end
	end
	function win:SetTopBar(v)
		local time = self._bars.Time
		self._bars = Extra.TopBar(v, self._bars, nil)
		if self._timePill and self._bars.Time ~= time then
			local same = true
			for _, k in ipairs({ "Shown", "Frame", "Size", "Place", "Color", "Icon", "Text" }) do same = same and time[k] == self._bars.Time[k] end
			if same then self._bars.Time = time else self._timePill:Change(self._bars.Time) end
		end
		self._layTop()
		for _, tell in ipairs(self._barRows) do tell() end
		return self
	end
	function win:GetTopBar()
		local b = self._bars
		local ex, frame = b.Executor, b.Time.Frame
		return {
			Search = b.Search, Bell = b.Bell, Minimize = b.Minimize, Close = b.Close, Key = b.Key, Plan = b.Plan, Tag = b.Tag or false, SearchWidth = b.Width,
			Executor = ex ~= "off" and (ex:gsub("^%l", string.upper)) or false,
			Time = {
				Shown = b.Time.Shown, Frame = (frame:gsub("^%l", string.upper)), Place = (b.Time.Place:gsub("^%l", string.upper)), Size = b.Time.Size,
				Color = b.Time.Color, Icon = b.Time.Icon, Text = b.Time.Text,
			},
		}
	end
	function win:SetTag(text)
		return self:SetTopBar({ Tag = text == nil and "" or text })
	end
	win._titleMax = fits.Room
	return fits, function(wide, quick)
		if not c.Badge then return end
		local to = { Position = UDim2.new(1, -badgeAt(wide), 0, 16) }
		if quick then Snap(c.Badge, to) else Spring(c.Badge, to, Presets.Smooth) end
	end
end

function Extra.Ago(at)
	local s = math.max(os.time() - at, 0)
	if s < 60 then return "now" end
	if s < 3600 then return math.floor(s / 60) .. "m" end
	if s < 86400 then return math.floor(s / 3600) .. "h" end
	return math.floor(s / 86400) .. "d"
end

function Extra.Bell(win, body, W, H, btn, icon)
	local api = { Shown = false, Button = nil }
	win._bell = api
	btn.Name, api.Button = "Bell", btn
	local dot = New("Frame", {
		Name = "Unread", AnchorPoint = Vector2.new(0.5, 0.5), Position = UDim2.new(1, -5, 0, 5), Size = UDim2.fromOffset(15, 15), AutomaticSize = Enum.AutomaticSize.X, ZIndex = 3,
		Visible = false, Bind = { BackgroundColor3 = "Accent" }, Parent = btn,
	})
	NonInteract(dot)
	Corner(dot, "full")
	Pad(dot, 4, 0, 4, 0)
	New("UIStroke", { Thickness = 2, Bind = { Color = "Background" }, Parent = dot })
	local number = New("TextLabel", {
		Text = "", FontFace = Fonts.Bold, TextSize = 10, AutomaticSize = Enum.AutomaticSize.X, Size = UDim2.new(0, 7, 1, 0), TextColor3 = WHITE, ZIndex = 3, Parent = dot,
	})
	react(number, function()
		local c = Theme.Accent
		number.TextColor3 = c.R * 0.3 + c.G * 0.59 + c.B * 0.11 > 0.62 and Theme.Background or WHITE
	end)
	local dotFade = GroupFade({ dot })

	local away = New("TextButton", { Name = "BellAway", Text = "", Size = UDim2.fromScale(1, 1), BackgroundTransparency = 1, Visible = false, ZIndex = 30, Parent = body })
	local wide, most = math.min(310, W - 24), math.min(352, H - 74)
	local panel = New("Frame", {
		Name = "BellPanel", AnchorPoint = Vector2.new(1, 0), Position = UDim2.new(1, -14, 0, 44), Size = UDim2.fromOffset(wide, 150), Active = true, Visible = false, ZIndex = 31,
		ClipsDescendants = true, Bind = { BackgroundColor3 = "Raised" }, Parent = body,
	})
	Corner(panel, 14)
	Shade(panel, 0.25)
	Rim(panel, 0.6, 0.9, 0)
	Extra.Words(New("TextLabel", {
		Text = "Notifications", FontFace = Fonts.Bold, TextSize = 14, TextXAlignment = Enum.TextXAlignment.Left, Size = UDim2.new(1, -100, 0, 18), Position = UDim2.fromOffset(16, 13), Parent = panel,
	}), "Headings", "Title")
	local wipe = New("TextButton", {
		Text = "", Size = UDim2.fromOffset(28, 28), AnchorPoint = Vector2.new(1, 0), Position = UDim2.new(1, -10, 0, 8), BackgroundTransparency = 1, Bind = { BackgroundColor3 = "Hover" }, Parent = panel,
	})
	Corner(wipe, "full")
	local bin = DrawIcon(wipe, "trash-2", 14, Theme.SubText)
	bin.Holder.AnchorPoint, bin.Holder.Position = Vector2.new(0.5, 0.5), UDim2.fromScale(0.5, 0.5)
	react(wipe, function() bin:Paint(Theme.SubText) end)
	OnHover(wipe, function()
		Spring(wipe, { BackgroundTransparency = 0 }, Presets.Smooth)
		bin:Paint(Theme.Text)
	end, function()
		Spring(wipe, { BackgroundTransparency = 1 }, Presets.Gentle)
		bin:Paint(Theme.SubText)
	end)
	local line = New("Frame", { Size = UDim2.new(1, -32, 0, 1), Position = UDim2.fromOffset(16, 43), Bind = { BackgroundColor3 = "Stroke" }, Parent = panel })
	New("UIGradient", { Transparency = NumberSequence.new({ nkp(0, 0), nkp(1, 0.8) }), Parent = line })
	local list = New("ScrollingFrame", {
		Position = UDim2.fromOffset(0, 44), Size = UDim2.new(1, 0, 1, -44), BackgroundTransparency = 1, ScrollBarThickness = IS_TOUCH and 0 or 3, ScrollBarImageTransparency = 0.4,
		CanvasSize = UDim2.new(), ScrollingDirection = Enum.ScrollingDirection.Y, Bind = { ScrollBarImageColor3 = "Accent" }, Parent = panel,
	})
	local inner = New("Frame", { Size = UDim2.new(1, 0, 0, 0), AutomaticSize = Enum.AutomaticSize.Y, BackgroundTransparency = 1, Parent = list })
	Pad(inner, 8, 7, 8, 8)
	List(inner, 4)
	local none = New("Frame", { Position = UDim2.fromOffset(0, 44), Size = UDim2.new(1, 0, 1, -44), BackgroundTransparency = 1, Parent = panel })
	local quiet = DrawIcon(none, "bell-off", 22, Theme.Muted)
	quiet.Holder.AnchorPoint, quiet.Holder.Position = Vector2.new(0.5, 0.5), UDim2.new(0.5, 0, 0.5, -13)
	react(none, function() quiet:Paint(Theme.Muted) end)
	New("TextLabel", {
		Text = "Nothing new", TextSize = 13, AnchorPoint = Vector2.new(0.5, 0.5), Position = UDim2.new(0.5, 0, 0.5, 13), Size = UDim2.new(1, -20, 0, 16), Bind = { TextColor3 = "SubText" }, Parent = none,
	})
	local fade = GroupFade({ panel }, { Visible = true })
	local glyphs = { info = "info", success = "check-circle-2", warning = "alert-triangle", error = "x-circle" }
	local tones = { info = "Accent", success = "Success", warning = "Warning", error = "Danger" }

	local function row(e, i)
		local tone = Theme[tones[e.Type] or "Accent"]
		local r = New("Frame", {
			Size = UDim2.new(1, 0, 0, 0), AutomaticSize = Enum.AutomaticSize.Y, LayoutOrder = i, BackgroundTransparency = e.Unread and 0.35 or 1, Bind = { BackgroundColor3 = "Element" }, Parent = inner,
		})
		Corner(r, 10)
		Pad(r, 9, 9, 10, 9)
		local tile = New("Frame", { Size = UDim2.fromOffset(28, 28), BackgroundColor3 = tone, BackgroundTransparency = 0.84, Parent = r })
		Corner(tile, 8)
		local name = e.Icon
		if name and name:find("rbxasset") then
			New("ImageLabel", {
				Image = name, BackgroundTransparency = 1, Size = UDim2.fromOffset(14, 14), AnchorPoint = Vector2.new(0.5, 0.5), Position = UDim2.fromScale(0.5, 0.5), ImageColor3 = tone:Lerp(WHITE, 0.2), Parent = tile,
			})
		else
			local ic = DrawIcon(tile, name and IconData[name] and name or glyphs[e.Type] or "info", 14, tone:Lerp(WHITE, 0.2))
			ic.Holder.AnchorPoint, ic.Holder.Position = Vector2.new(0.5, 0.5), UDim2.fromScale(0.5, 0.5)
		end
		New("TextLabel", {
			Text = (e.Count > 1 and "x" .. e.Count .. "  " or "") .. Extra.Ago(e.At), FontFace = Fonts.Mono, TextSize = 10, TextXAlignment = Enum.TextXAlignment.Right, AnchorPoint = Vector2.new(1, 0),
			Position = UDim2.new(1, 0, 0, 1), Size = UDim2.fromOffset(70, 14), Bind = { TextColor3 = "Muted" }, Parent = r,
		})
		local text = New("Frame", { Position = UDim2.fromOffset(38, 0), Size = UDim2.new(1, -38, 0, 28), AutomaticSize = Enum.AutomaticSize.Y, BackgroundTransparency = 1, Parent = r })
		List(text, 2).VerticalAlignment = Enum.VerticalAlignment.Center
		New("TextLabel", {
			Text = e.Title or "Notice", FontFace = Fonts.Bold, TextSize = 13, TextXAlignment = Enum.TextXAlignment.Left, TextTruncate = Enum.TextTruncate.AtEnd, Size = UDim2.new(1, -56, 0, 16),
			LayoutOrder = 1, Parent = text,
		})
		if e.Content and e.Content ~= "" then
			New("TextLabel", {
				Text = (e.Content:gsub("`([^`]+)`", "%1")), RichText = e.Rich, TextSize = 12, TextWrapped = true, TextXAlignment = Enum.TextXAlignment.Left, LineHeight = 1.1, LayoutOrder = 2,
				Size = UDim2.new(1, 0, 0, 0), AutomaticSize = Enum.AutomaticSize.Y, Bind = { TextColor3 = "SubText" }, Parent = text,
			})
		end
	end
	local function fit()
		local scale = math.max(win._scale.Scale, 0.05)
		local h = inner.AbsoluteSize.Y / scale
		if inner.AbsoluteSize.X < 1 then return end
		list.CanvasSize = UDim2.fromOffset(0, math.ceil(h))
		local tall = #Extra.Inbox.List == 0 and 150 or math.clamp(math.ceil(h) + 44, 96, most)
		if panel.Size.Y.Offset ~= tall then Spring(panel, { Size = UDim2.fromOffset(wide, tall) }, Presets.Smooth) end
	end
	inner:GetPropertyChangedSignal("AbsoluteSize"):Connect(Guard(fit))
	local function fill()
		for _, c in ipairs(inner:GetChildren()) do
			if c:IsA("Frame") then c:Destroy() end
		end
		local all = Extra.Inbox.List
		none.Visible, wipe.Visible, list.Visible = #all == 0, #all > 0, #all > 0
		for i, e in ipairs(all) do row(e, i) end
		fit()
	end

	function api.Close()
		if not api.Shown then return end
		api.Shown = false
		away.Visible = false
		Spring(panel, { Position = UDim2.new(1, -14, 0, 44) }, Presets.Smooth)
		Extra.Appear(panel, fade, false)
	end
	function api.Open()
		if api.Shown or win:_busy() or win.Destroyed then return api.Shown end
		if win._search and win._search.on then win._search.close(true) end
		api.Shown = true
		fill()
		Extra.InboxRead()
		away.Visible = true
		Snap(panel, { Position = UDim2.new(1, -14, 0, 44) })
		Spring(panel, { Position = UDim2.new(1, -14, 0, 52) }, Presets.Glide)
		Extra.Appear(panel, fade, true)
		return true
	end
	btn.MouseButton1Click:Connect(Tap(Guard(function()
		if api.Shown then api.Close() else api.Open() end
	end)))
	away.MouseButton1Click:Connect(Tap(Guard(api.Close)))
	wipe.MouseButton1Click:Connect(Tap(Guard(function() Library:ClearNotifications() end)))

	local function view(fresh)
		if not btn.Parent then
			Extra.Inbox.Views[view] = nil
			return
		end
		if api.Shown then
			fill()
			if fresh then Extra.InboxRead() end
		end
		local n = Extra.Inbox.Unread
		if n > 0 then number.Text = n > 99 and "99+" or tostring(n) end
		if dot.Visible ~= (n > 0) or n > 0 and dotFade.A > 0 then Extra.Appear(dot, dotFade, n > 0) end
		if fresh and n > 0 and not api.Shown and win.Visible and not Settings.ReduceMotion then
			Snap(icon.Holder, { Rotation = 16 })
			Spring(icon.Holder, { Rotation = 0 }, { 19, 0.16 })
		end
	end
	Extra.Inbox.Views[view] = true
	view(false)
	win:_conn({ Disconnect = function() Extra.Inbox.Views[view] = nil end })
	return api
end

function Extra.Search(win, ui)
	local content, pageTitle, pageDesc, top = ui.content, ui.pageTitle, ui.pageDesc, ui.top
	pageTitle.Size = UDim2.new(1, top and -40 or -66, 0, 24)
	pageDesc.Size = UDim2.new(1, top and -40 or -66, 0, 16)
	local S = { on = false, enabled = true, links = win._search and win._search.links or {}, top = top }
	win._search = S

	local btn = New("TextButton", {
		Text = "", Size = UDim2.fromOffset(30, 30), AnchorPoint = Vector2.new(1, 0), Position = UDim2.new(1, -16, 0, 14),
		ZIndex = 4, Bind = { BackgroundColor3 = "Element" }, Parent = content,
	})
	Corner(btn, "full")
	Shade(btn, 0.18)
	local btnRim = Rim(btn, 0.75, 0.94, RIM_IDLE)
	local btnScale = New("UIScale", { Parent = btn })
	local glass = DrawIcon(btn, "search", 14, Theme.SubText)
	glass.Holder.AnchorPoint = Vector2.new(0.5, 0.5)
	glass.Holder.Position = UDim2.fromScale(0.5, 0.5)
	local hot = false
	react(btn, function() glass:Paint(hot and Theme.Text or Theme.SubText) end)
	OnHover(btn, function()
		hot = true
		Spring(btn, { BackgroundColor3 = Theme.Hover }, Presets.Smooth)
		Spring(btnRim, { Transparency = 0 }, Presets.Smooth)
		Spring(btnScale, { Scale = 1.08 }, Presets.Bouncy)
		glass:Paint(Theme.Text)
	end, function()
		hot = false
		Spring(btn, { BackgroundColor3 = Theme.Element }, Presets.Gentle)
		Spring(btnRim, { Transparency = RIM_IDLE }, Presets.Gentle)
		Spring(btnScale, { Scale = 1 }, Presets.Bouncy)
		glass:Paint(Theme.SubText)
	end)
	local btnFade = GroupFade({ btn })
	btn.Visible = not top

	local bar = New("Frame", {
		Name = "SearchBar", Size = UDim2.fromOffset(top and top.Width or 30, 30), AnchorPoint = Vector2.new(1, 0), Position = UDim2.new(1, top and -top.Right or -16, 0, 14),
		Visible = top ~= nil, ClipsDescendants = true, ZIndex = 5, Bind = { BackgroundColor3 = "Element" }, Parent = top and top.Header or content,
	})
	Corner(bar, "full")
	local barLine = New("UIStroke", {
		Thickness = 1, Transparency = 0.35, ApplyStrokeMode = Enum.ApplyStrokeMode.Border, Bind = { Color = "Accent" }, Parent = bar,
	})
	local barIcon = DrawIcon(bar, "search", 14, Theme.Accent)
	barIcon.Holder.AnchorPoint = Vector2.new(0, 0.5)
	barIcon.Holder.Position = UDim2.new(0, 8, 0.5, 0)
	local barTone = Proxy({ C = Theme.SubText }, function(v) barIcon:Paint(v.C) end)
	react(bar, function()
		Snap(barTone, { C = (not top or S.on) and Theme.Accent:Lerp(WHITE, 0.25) or Theme.SubText })
		if top then Snap(barLine, { Color = S.on and Theme.Accent or Theme.Stroke }) end
	end)
	local box = New("TextBox", {
		Text = "", PlaceholderText = "Search", ClearTextOnFocus = false, TextSize = 13,
		TextXAlignment = Enum.TextXAlignment.Left, TextTruncate = Enum.TextTruncate.AtEnd,
		Position = UDim2.fromOffset(30, 0), Size = UDim2.new(1, -60, 1, 0), Bind = { PlaceholderColor3 = "Muted" }, Parent = bar,
	})
	local shut = New("TextButton", {
		Text = "", Size = UDim2.fromOffset(22, 22), AnchorPoint = Vector2.new(1, 0.5), Position = UDim2.new(1, -4, 0.5, 0),
		BackgroundTransparency = 1, Bind = { BackgroundColor3 = "Hover" }, Parent = bar,
	})
	Corner(shut, "full")
	local shutIc = DrawIcon(shut, "x", 12, Theme.SubText)
	shutIc.Holder.AnchorPoint = Vector2.new(0.5, 0.5)
	shutIc.Holder.Position = UDim2.fromScale(0.5, 0.5)
	react(shut, function() shutIc:Paint(Theme.SubText) end)
	OnHover(shut, function() Spring(shut, { BackgroundTransparency = 0 }, Presets.Smooth) end,
		function() Spring(shut, { BackgroundTransparency = 1 }, Presets.Gentle) end)
	local barFade, heading = nil, nil
	if top then
		shut.Visible = false
		barFade = GroupFade({ bar }, { Visible = true })
		OnHover(bar, function() Spring(bar, { BackgroundColor3 = Theme.Hover }, Presets.Smooth) end, function() Spring(bar, { BackgroundColor3 = Theme.Element }, Presets.Gentle) end)
		heading = New("TextLabel", {
			Text = "Search", FontFace = Fonts.Heavy, TextSize = 21, TextXAlignment = Enum.TextXAlignment.Left, TextTransparency = 1, TextTruncate = Enum.TextTruncate.AtEnd,
			Size = UDim2.new(1, -40, 0, 24), Position = UDim2.fromOffset(20, 13), Parent = content,
		})
		Extra.Words(heading, "Pages", "Text")
	end
	local function pageHead(shown)
		Spring(pageTitle, { TextTransparency = shown and 0 or 1 }, shown and Presets.Smooth or Presets.Fast)
		Spring(pageDesc, { TextTransparency = shown and 0 or 1 }, shown and Presets.Smooth or Presets.Fast)
	end
	local function barLook(on)
		Spring(barTone, { C = on and Theme.Accent:Lerp(WHITE, 0.25) or Theme.SubText }, Presets.Smooth)
		Spring(barLine, { Color = on and Theme.Accent or Theme.Stroke }, Presets.Smooth)
		shut.Visible = on
	end

	local note = New("TextLabel", {
		Text = "", FontFace = Fonts.Bold, TextSize = 10, TextXAlignment = Enum.TextXAlignment.Left, TextTransparency = 1,
		Size = UDim2.new(1, -44, 0, 12), Position = UDim2.fromOffset(top and 20 or 22, top and 42 or 50), Bind = { TextColor3 = "Muted" }, Parent = content,
	})

	local results = New("ScrollingFrame", {
		Position = UDim2.fromOffset(0, 72), Size = UDim2.new(1, 0, 1, -72), Visible = false, BackgroundTransparency = 1,
		ScrollBarThickness = IS_TOUCH and 0 or 3, ScrollBarImageTransparency = 0.4, CanvasSize = UDim2.new(),
		AutomaticCanvasSize = Enum.AutomaticSize.Y, ScrollingDirection = Enum.ScrollingDirection.Y, BorderSizePixel = 0, ZIndex = 2,
		Bind = { ScrollBarImageColor3 = "Accent" }, Parent = content,
	})
	Pad(results, 16, 4, 18, 16)
	List(results, 6)

	local empty = New("Frame", {
		Position = UDim2.fromOffset(0, 72), Size = UDim2.new(1, 0, 1, -72), Visible = false, BackgroundTransparency = 1, ZIndex = 2,
		Parent = content,
	})
	local emptyTile = New("Frame", {
		Size = UDim2.fromOffset(46, 46), AnchorPoint = Vector2.new(0.5, 1), Position = UDim2.new(0.5, 0, 0.42, 0),
		Bind = { BackgroundColor3 = "Element" }, Parent = empty,
	})
	Corner(emptyTile, 14)
	Rim(emptyTile, 0.75, 0.94, 0.2)
	local emptyIc = DrawIcon(emptyTile, "search", 20, Theme.Muted)
	emptyIc.Holder.AnchorPoint = Vector2.new(0.5, 0.5)
	emptyIc.Holder.Position = UDim2.fromScale(0.5, 0.5)
	react(emptyTile, function() emptyIc:Paint(Theme.Muted) end)
	local emptyTitle = New("TextLabel", {
		Text = "Nothing matches", FontFace = Fonts.Bold, TextSize = 15, Size = UDim2.new(1, -40, 0, 18),
		AnchorPoint = Vector2.new(0.5, 0), Position = UDim2.new(0.5, 0, 0.42, 12), TextTruncate = Enum.TextTruncate.AtEnd, Parent = empty,
	})
	New("TextLabel", {
		Text = "Try a shorter word, or the name of a tab.", TextSize = 12, Size = UDim2.new(1, -40, 0, 16),
		AnchorPoint = Vector2.new(0.5, 0), Position = UDim2.new(0.5, 0, 0.42, 33), Bind = { TextColor3 = "SubText" }, Parent = empty,
	})
	local emptyFade = GroupFade({ empty })

	local function pool()
		local list = {}
		for _, t in ipairs(win.Tabs) do list[#list + 1] = { Name = t.Name, Type = "Tab", Tab = t } end
		for _, e in ipairs(win._index) do
			if e.Row.Parent and e.Obj.Visible ~= false and e.Section.Visible ~= false then list[#list + 1] = e end
		end
		return list
	end

	local function rank(e, q, words)
		local name = string.lower(e.Name)
		local where = string.lower((e.Section and e.Section.Name or "") .. " " .. e.Tab.Name)
		local inName = true
		for _, w in ipairs(words) do
			local n = string.find(name, w, 1, true) ~= nil
			if not n and not string.find(where, w, 1, true) then return nil end
			inName = inName and n
		end
		local at = string.find(name, q, 1, true)
		local bonus = e.Type == "Tab" and 6 or 0
		if at == 1 then return 400 - math.min(#name, 60) + bonus end
		if at then return 250 - math.min(at, 60) + bonus end
		if inName then return 150 + bonus end
		return 50 + bonus
	end

	local LABEL = { ColorPicker = "COLOR", Textbox = "TEXT" }
	local rows, best, showing = {}, nil, false
	local go

	local function setShowing(on)
		if on == showing then return end
		showing = on
		if heading then
			pageHead(not on)
			Spring(heading, { TextTransparency = on and 0 or 1 }, on and Presets.Smooth or Presets.Fast)
		end
		local cur = win.Current
		if on then
			Spring(note, { TextTransparency = 0 }, Presets.Smooth)
			if cur then
				Spring(cur._fade, { A = 1 }, Presets.Snappy, function()
					if showing and win.Current == cur then cur.Plain.Visible = false end
				end)
			end
		else
			Spring(note, { TextTransparency = 1 }, Presets.Fast)
			if cur then
				cur.Plain.Visible = true
				Spring(cur._fade, { A = 0 }, Presets.Smooth)
			end
			results.Visible = false
			Extra.Appear(empty, emptyFade, false, true)
		end
	end

	local function clear()
		for _, r in ipairs(rows) do r:Destroy() end
		rows, best = {}, nil
	end

	local function row(e, i, q)
		local r = New("TextButton", {
			Text = "", Size = UDim2.new(1, 0, 0, 46), LayoutOrder = i, Bind = { BackgroundColor3 = "Element" }, Parent = results,
		})
		Corner(r, 10)
		Shade(r, 0.16)
		local rim = Rim(r, 0.78, 0.94, RIM_IDLE)
		local tile = New("Frame", {
			Size = UDim2.fromOffset(30, 30), AnchorPoint = Vector2.new(0, 0.5), Position = UDim2.new(0, 8, 0.5, 0),
			Bind = { BackgroundColor3 = "Background" }, Parent = r,
		})
		Corner(tile, 8)
		local paint = Extra.TabIcon(tile, e.Tab, 15, Theme.SubText)
		local locked = e.Type == "Tab" and e.Tab._lock ~= nil or (e.Obj and e.Obj.IsLocked and e.Obj:IsLocked())
		New("TextLabel", {
			Text = Extra.Match(e.Name, q), RichText = true, TextSize = 13, TextXAlignment = Enum.TextXAlignment.Left,
			TextTruncate = Enum.TextTruncate.AtEnd, Position = UDim2.fromOffset(48, 7), Size = UDim2.new(1, -124, 0, 17), Parent = r,
		})
		local path = New("Frame", {
			Position = UDim2.fromOffset(48, 25), Size = UDim2.new(1, -124, 0, 14), BackgroundTransparency = 1, ClipsDescendants = true, Parent = r,
		})
		List(path, 4, true).VerticalAlignment = Enum.VerticalAlignment.Center
		local function bit(text, order)
			text = tostring(text)
			if #text > 26 then text = text:sub(1, 24) .. "..." end
			New("TextLabel", {
				Text = text, TextSize = 11, AutomaticSize = Enum.AutomaticSize.X, Size = UDim2.fromScale(0, 1), LayoutOrder = order,
				Bind = { TextColor3 = "Muted" }, Parent = path,
			})
		end
		if e.Type == "Tab" then
			bit("Open this tab", 1)
		else
			bit(e.Tab.Name, 1)
			local chev = DrawIcon(path, "chevron-right", 10, Theme.Muted)
			chev.Holder.LayoutOrder = 2
			bit(e.Section and e.Section.Name or "", 3)
		end
		if locked then
			local lk = DrawIcon(r, "lock", 13, Theme.Muted)
			lk.Holder.AnchorPoint = Vector2.new(1, 0.5)
			lk.Holder.Position = UDim2.new(1, -14, 0.5, 0)
		else
			New("TextLabel", {
				Text = LABEL[e.Type] or string.upper(e.Type or ""), FontFace = Fonts.Mono, TextSize = 9,
				TextXAlignment = Enum.TextXAlignment.Right, AnchorPoint = Vector2.new(1, 0.5), Position = UDim2.new(1, -14, 0.5, 0),
				Size = UDim2.fromOffset(60, 12), Bind = { TextColor3 = "Muted" }, Parent = r,
			})
		end
		OnHover(r, function()
			Spring(r, { BackgroundColor3 = Theme.Hover }, Presets.Smooth)
			Spring(rim, { Transparency = 0 }, Presets.Smooth)
			paint(Theme.Accent:Lerp(WHITE, 0.3))
		end, function()
			Spring(r, { BackgroundColor3 = Theme.Element }, Presets.Gentle)
			Spring(rim, { Transparency = RIM_IDLE }, Presets.Gentle)
			paint(Theme.SubText)
		end)
		r.MouseButton1Click:Connect(Tap(Guard(function() go(e) end)))
		if i <= 10 and not Settings.ReduceMotion then
			local f = GroupFade({ r })
			Snap(f, { A = 1 })
			Delay((i - 1) * 0.022, function() Spring(f, { A = 0 }, Presets.Smooth) end)
		end
		return r
	end

	local function refresh()
		local q = string.lower(box.Text):match("^%s*(.-)%s*$")
		clear()
		if q == "" then
			setShowing(false)
			return
		end
		setShowing(true)
		local words = {}
		for w in string.gmatch(q, "%S+") do words[#words + 1] = w end
		local hits = {}
		for n, e in ipairs(pool()) do
			local s = rank(e, q, words)
			if s then hits[#hits + 1] = { e = e, s = s, n = n } end
		end
		table.sort(hits, function(a, b)
			if a.s ~= b.s then return a.s > b.s end
			return a.n < b.n
		end)
		if #hits == 0 then
			note.Text = "NO MATCHES"
			emptyTitle.Text = 'Nothing matches "' .. box.Text:match("^%s*(.-)%s*$") .. '"'
			results.Visible = false
			Extra.Appear(empty, emptyFade, true)
			return
		end
		Extra.Appear(empty, emptyFade, false, true)
		note.Text = #hits == 1 and "1 RESULT" or (#hits .. " RESULTS")
		results.CanvasPosition = Vector2.new()
		results.Visible = true
		best = hits[1].e
		for i = 1, math.min(#hits, 40) do rows[i] = row(hits[i].e, i, q) end
	end

	local due = 0
	box:GetPropertyChangedSignal("Text"):Connect(Guard(function()
		if not S.on then return end
		due = due + 1
		local mine = due
		Delay(0.06, function()
			if mine == due and S.on then refresh() end
		end)
	end))

	local function open(typing)
		if S.on then
			box:CaptureFocus()
			return
		end
		S.on = true
		bar.Visible = true
		box.Text = ""
		local n = #pool()
		box.PlaceholderText = "Search " .. n .. (n == 1 and " option" or " options")
		if top then
			barLook(true)
			if not typing then box:CaptureFocus() end
			return
		end
		Snap(bar, { Size = UDim2.fromOffset(30, 30) })
		Spring(bar, { Size = UDim2.new(1, -32, 0, 30) }, Presets.Glide)
		Snap(barLine, { Transparency = 0.9 })
		Spring(barLine, { Transparency = 0.35 }, Presets.Smooth)
		Spring(btnFade, { A = 1 }, Presets.Fast)
		Spring(pageTitle, { TextTransparency = 1 }, Presets.Fast)
		Spring(pageDesc, { TextTransparency = 1 }, Presets.Fast)
		Delay(0.05, function()
			if S.on then box:CaptureFocus() end
		end)
	end

	local function close(quick)
		if not S.on then return end
		S.on = false
		due = due + 1
		clear()
		setShowing(false)
		box:ReleaseFocus()
		if top then
			box.Text, box.PlaceholderText = "", "Search"
			barLook(false)
			return
		end
		Spring(bar, { Size = UDim2.fromOffset(30, 30) }, quick and Presets.Fast or Presets.Smooth, function()
			if not S.on then bar.Visible = false end
		end)
		Spring(barLine, { Transparency = 1 }, Presets.Fast)
		Spring(btnFade, { A = 0 }, Presets.Smooth)
		Spring(pageTitle, { TextTransparency = 0 }, Presets.Smooth)
		Spring(pageDesc, { TextTransparency = 0 }, Presets.Smooth)
	end
	S.close = close
	S.open = open
	function S.place(to, quick)
		local size, spot = UDim2.fromOffset(to.Width, 30), UDim2.new(1, -to.Right, 0, 14)
		if quick or not bar.Visible then Snap(bar, { Size = size, Position = spot }) else Spring(bar, { Size = size, Position = spot }, Presets.Smooth) end
	end
	function S.drop()
		close(true)
		S.gone = true
		for _, part in ipairs({ btn, bar, note, results, empty, heading }) do part:Destroy() end
	end

	local function focus(e)
		local r, sc = e.Row, e.Tab.Scroller
		if not (r.Parent and sc and sc.Parent) then return end
		local s = math.max(win._scale.Scale, 0.01)
		local now = sc.CanvasPosition and sc.CanvasPosition.Y or 0
		local view = sc.AbsoluteSize.Y / s
		local y = now + (r.AbsolutePosition.Y - sc.AbsolutePosition.Y) / s
		local goal = math.clamp(y - (view - r.AbsoluteSize.Y / s) / 2, 0, math.max(0, sc.CanvasSize.Y.Offset - view))
		local cp = Proxy({ Y = now }, function(v) sc.CanvasPosition = Vector2.new(0, v.Y) end)
		Spring(cp, { Y = goal }, Presets.Glide)
		local glow = New("Frame", {
			Size = UDim2.fromScale(1, 1), BackgroundTransparency = 0.8, ZIndex = 8, Bind = { BackgroundColor3 = "Accent" }, Parent = r,
		})
		NonInteract(glow)
		Corner(glow, 9)
		local line = New("UIStroke", {
			Thickness = 1.5, ApplyStrokeMode = Enum.ApplyStrokeMode.Border, Bind = { Color = "Accent" }, Parent = glow,
		})
		Delay(0.55, function()
			Spring(glow, { BackgroundTransparency = 1 }, Presets.Gentle)
			Spring(line, { Transparency = 1 }, Presets.Gentle, function() glow:Destroy() end)
		end)
	end

	function go(e)
		local tab = e.Tab
		if tab._lock and tab._noPreview then
			LockClicked(win, tab._lock)
			return
		end
		local moving = win.Current ~= tab
		local fold = e.Section and e.Section.Type == "Fold" and not e.Section.Open and e.Section or nil
		close(true)
		if moving then win:SelectTab(tab) end
		if fold then fold:Toggle(true, true) end
		if e.Type ~= "Tab" then Delay((moving or fold) and 0.2 or 0.05, function() focus(e) end) end
	end

	if top then
		box.Focused:Connect(Guard(function()
			if S.enabled and not S.on and not win.Destroyed then open(true) end
		end))
		bar.InputBegan:Connect(Guard(function(input)
			if IsPointer(input) and S.enabled and not S.on then open() end
		end))
	end

	function S.set(on, instant)
		on = on ~= false
		for _, t in ipairs(S.links) do
			if t:Get() ~= on then t:Set(on, true) end
		end
		if S.enabled == on then return end
		S.enabled = on
		if not on then close(true) end
		if top then
			Extra.Appear(bar, barFade, on, instant)
			if win._layTop then win._layTop(instant) end
			return
		end
		local w = on and -66 or -40
		pageTitle.Size = UDim2.new(1, w, 0, 24)
		pageDesc.Size = UDim2.new(1, w, 0, 16)
		Extra.Appear(btn, btnFade, on, instant)
		if on and win._layTop then win._layTop(instant) end
	end

	btn.MouseButton1Click:Connect(Tap(Guard(function()
		if S.enabled then open() end
	end)))
	shut.MouseButton1Click:Connect(Tap(Guard(function() close() end)))
	box.FocusLost:Connect(Guard(function(enter)
		if not S.on then return end
		if enter and best then
			go(best)
		elseif box.Text:match("^%s*$") then
			close()
		end
	end))
	win:_conn(UserInputService.InputBegan:Connect(Guard(function(input)
		if S.on and not S.gone and input.KeyCode == Enum.KeyCode.Escape then close() end
	end)))
end

function Extra.Configs(tab, co)
	if type(co) ~= "table" then co = { Name = co } end
	local win = tab.Window
	local sec = tab:AddSection({ Name = co.Name or "Configs", Icon = co.Icon or "folder", Side = co.Side })
	sec._nyxOwn = true
	local card = sec.Card
	local canSave = type(writefile) == "function" and type(readfile) == "function"

	local top = Row(sec, 40)
	local field = New("Frame", {
		Size = UDim2.new(1, -92, 0, 28), AnchorPoint = Vector2.new(0, 0.5), Position = UDim2.new(0, 6, 0.5, 0),
		ClipsDescendants = true, Bind = { BackgroundColor3 = "Background" }, Parent = top,
	})
	Corner(field, 7)
	local fieldLine = New("UIStroke", { Thickness = 1, Transparency = 0.3, Bind = { Color = "Stroke" }, Parent = field })
	local pen = DrawIcon(field, "file-plus", 13, Theme.Muted)
	pen.Holder.AnchorPoint = Vector2.new(0, 0.5)
	pen.Holder.Position = UDim2.new(0, 8, 0.5, 0)
	local nameBox = New("TextBox", {
		Text = "", PlaceholderText = canSave and "Config name" or "Saving isn't available", ClearTextOnFocus = false, TextSize = 13,
		TextXAlignment = Enum.TextXAlignment.Left, TextTruncate = Enum.TextTruncate.AtEnd, TextEditable = canSave,
		Position = UDim2.fromOffset(28, 0), Size = UDim2.new(1, -34, 1, 0), Bind = { PlaceholderColor3 = "Muted" }, Parent = field,
	})
	local saveBtn, saveText = KeyButton(top, "Save", true, UDim2.fromOffset(76, 28))
	saveBtn.AnchorPoint = Vector2.new(1, 0.5)
	saveBtn.Position = UDim2.new(1, -6, 0.5, 0)
	local focused = false
	react(field, function()
		pen:Paint(focused and Theme.Accent or Theme.Muted)
		Snap(fieldLine, { Color = focused and Theme.Accent or Theme.Stroke })
	end)
	nameBox.Focused:Connect(Guard(function()
		focused = true
		pen:Paint(Theme.Accent)
		Spring(fieldLine, { Color = Theme.Accent, Transparency = 0.15 }, Presets.Smooth)
	end))

	local list = New("Frame", {
		Size = UDim2.new(1, 0, 0, 0), AutomaticSize = Enum.AutomaticSize.Y, BackgroundTransparency = 1,
		LayoutOrder = nextOrder(sec), Parent = card,
	})
	List(list, 4)
	local foot = New("TextLabel", {
		Text = "", TextSize = 11, TextXAlignment = Enum.TextXAlignment.Left, TextWrapped = true, RichText = true,
		AutomaticSize = Enum.AutomaticSize.Y, Size = UDim2.new(1, -6, 0, 0), LayoutOrder = nextOrder(sec),
		Bind = { TextColor3 = "Muted" }, Parent = card,
	})
	Pad(foot, 3, 1, 0, 0)

	local items, names = {}, {}
	local refresh

	local function tool(parent, name, order, tint)
		local b = New("TextButton", {
			Text = "", Size = UDim2.fromOffset(24, 24), LayoutOrder = order, BackgroundTransparency = 1,
			Bind = { BackgroundColor3 = "Hover" }, Parent = parent,
		})
		Corner(b, 7)
		local ic = DrawIcon(b, name, 13, Theme.SubText)
		ic.Holder.AnchorPoint = Vector2.new(0.5, 0.5)
		ic.Holder.Position = UDim2.fromScale(0.5, 0.5)
		local t = { hot = false, on = false, warn = false }
		function t.paint()
			local c = Theme.SubText
			if t.warn then c = Theme.Danger elseif t.on then c = Theme.Accent elseif t.hot then c = tint and Theme[tint] or Theme.Text end
			ic:Paint(c)
		end
		react(b, t.paint)
		OnHover(b, function()
			t.hot = true
			Spring(b, { BackgroundTransparency = 0 }, Presets.Smooth)
			t.paint()
		end, function()
			t.hot = false
			Spring(b, { BackgroundTransparency = 1 }, Presets.Gentle)
			t.paint()
		end)
		t.button = b
		return t
	end

	local function find(name)
		local low = string.lower(name)
		for _, n in ipairs(names) do
			if string.lower(n) == low then return n end
		end
		return nil
	end

	local function sync()
		local name = Extra.Clean(nameBox.Text)
		local hit = name ~= "" and find(name)
		if saveText then saveText.Text = hit and "Update" or "Save" end
		for _, it in ipairs(items) do
			local on = hit ~= nil and hit == it.name
			Spring(it.stroke, { Transparency = on and 0.25 or (it.auto and 0.5 or 0.8) }, Presets.Smooth)
			it.stroke.Color = (on or it.auto) and Theme.Accent or Theme.Stroke
		end
	end

	local function say(title, text, kind, icon)
		Library:Notify({ Title = title, Content = text, Type = kind or "success", Icon = icon, Duration = 3 })
	end

	local function item(name, i, auto)
		local r = New("TextButton", {
			Text = "", Size = UDim2.new(1, 0, 0, 34), LayoutOrder = i, BackgroundTransparency = 0.2,
			Bind = { BackgroundColor3 = "Background" }, Parent = list,
		})
		Corner(r, 8)
		local stroke = New("UIStroke", {
			Thickness = 1, Transparency = auto and 0.5 or 0.8, Color = auto and Theme.Accent or Theme.Stroke,
			ApplyStrokeMode = Enum.ApplyStrokeMode.Border, Parent = r,
		})
		local ic = DrawIcon(r, auto and "star" or "file-text", 13, auto and Theme.Accent or Theme.Muted)
		ic.Holder.AnchorPoint = Vector2.new(0, 0.5)
		ic.Holder.Position = UDim2.new(0, 10, 0.5, 0)
		react(r, function() ic:Paint(auto and Theme.Accent:Lerp(WHITE, 0.2) or Theme.Muted) end)
		local lbl = New("TextLabel", {
			Text = name, TextSize = 13, TextXAlignment = Enum.TextXAlignment.Left, TextTruncate = Enum.TextTruncate.AtEnd,
			Position = UDim2.fromOffset(31, 0), Size = UDim2.new(1, -118, 1, 0), Parent = r,
		})
		local tools = New("Frame", {
			AutomaticSize = Enum.AutomaticSize.X, Size = UDim2.new(0, 0, 1, 0), AnchorPoint = Vector2.new(1, 0),
			Position = UDim2.new(1, -5, 0, 0), BackgroundTransparency = 1, Parent = r,
		})
		List(tools, 2, true).VerticalAlignment = Enum.VerticalAlignment.Center
		local star = tool(tools, "star", 1, "Accent")
		star.on = auto
		star.paint()
		local load = tool(tools, "download", 2, "Accent")
		local del = tool(tools, "trash-2", 3, "Danger")
		local it = { name = name, row = r, stroke = stroke, auto = auto }

		OnHover(r, function() Spring(r, { BackgroundTransparency = 0 }, Presets.Smooth) end,
			function() Spring(r, { BackgroundTransparency = 0.2 }, Presets.Gentle) end)
		r.MouseButton1Click:Connect(Tap(Guard(function()
			nameBox.Text = name
			sync()
		end)))
		star.button.MouseButton1Click:Connect(Tap(Guard(function()
			Library:SetAutoload(not auto and name or nil)
			refresh()
		end)))
		load.button.MouseButton1Click:Connect(Tap(Guard(function()
			local ok, err = Library:LoadConfig(name)
			if ok then
				say("Config loaded", "`" .. name .. "` is loaded.", "success", "folder-open")
			else
				say("Couldn't load", "`" .. name .. "`: " .. tostring(err) .. ".", "error")
			end
		end)))
		local armed = 0
		del.button.MouseButton1Click:Connect(Tap(Guard(function()
			if os.clock() - armed > 2.5 then
				armed = os.clock()
				del.warn = true
				del.paint()
				lbl.Text = IS_TOUCH and "Tap again to delete" or "Click again to delete"
				lbl.TextColor3 = Theme.Danger:Lerp(WHITE, 0.25)
				Delay(2.5, function()
					if r.Parent and os.clock() - armed >= 2.4 then
						del.warn = false
						del.paint()
						lbl.Text = name
						lbl.TextColor3 = Theme.Text
					end
				end)
				return
			end
			armed = 0
			Library:DeleteConfig(name)
			say("Config deleted", "`" .. name .. "` is gone.", "info", "trash-2")
			refresh()
		end)))
		items[#items + 1] = it
		return it
	end

	function refresh()
		for _, it in ipairs(items) do it.row:Destroy() end
		items = {}
		names = Library:ListConfigs()
		local auto = Library:GetAutoload()
		if auto and not find(auto) then auto = nil end
		for i, n in ipairs(names) do item(n, i, auto ~= nil and string.lower(n) == string.lower(auto)) end
		if #names == 0 then
			local blank = New("TextLabel", {
				Text = canSave and "No saved configs yet" or "Your executor can't save files", TextSize = 12, Size = UDim2.new(1, 0, 0, 30),
				Bind = { TextColor3 = "Muted" }, Parent = list,
			})
			items[1] = { row = blank, stroke = Instance.new("UIStroke"), name = "" }
		end
		local hex = Theme.Accent:Lerp(WHITE, 0.35):ToHex()
		if not canSave then
			foot.Text = "Configs need an executor with writefile and readfile."
		elseif auto then
			foot.Text = '<font color="#' .. hex .. '">' .. auto:gsub("&", "&amp;"):gsub("<", "&lt;") .. "</font> loads every time the script starts."
		else
			foot.Text = (IS_TOUCH and "Tap" or "Click") .. " the star on a config to load it every time the script starts."
		end
		sync()
	end

	local function save()
		if not canSave then return end
		local name = Extra.Clean(nameBox.Text)
		if name == "" then
			Snap(fieldLine, { Color = Theme.Danger, Transparency = 0 })
			Spring(fieldLine, { Color = Theme.Stroke, Transparency = 0.3 }, Presets.Gentle)
			Snap(field, { Position = UDim2.new(0, 11, 0.5, 0) })
			Spring(field, { Position = UDim2.new(0, 6, 0.5, 0) }, SHAKE)
			return
		end
		local existed = find(name)
		local ok, err = Library:SaveConfig(existed or name)
		if ok then
			say(existed and "Config updated" or "Config saved", "`" .. (existed or name) .. "` is saved.", "success", "save")
		else
			say("Couldn't save", tostring(err) .. ".", "error")
		end
		refresh()
	end

	nameBox:GetPropertyChangedSignal("Text"):Connect(Guard(sync))
	nameBox.FocusLost:Connect(Guard(function(enter)
		focused = false
		pen:Paint(Theme.Muted)
		Spring(fieldLine, { Color = Theme.Stroke, Transparency = 0.3 }, Presets.Gentle)
		if enter then save() end
	end))
	saveBtn.MouseButton1Click:Connect(Tap(Guard(save)))
	refresh()

	if co.AutoLoad ~= false and not win._autoloaded then
		win._autoloaded = true
		local auto = Library:GetAutoload()
		if auto and find(auto) then
			win._loading = true
			Delay(0.2, function()
				while (win._gated or win._blocked or win._barred or win._choosing) and not win.Destroyed do task.wait(0.1) end
				win._loading = false
				if win.Destroyed then return end
				local ok = Library:LoadConfig(auto)
				if not ok then return end
				Spawn(function()
					local t0 = os.clock()
					while not win.Visible and not win.Destroyed and os.clock() - t0 < 20 do task.wait(0.25) end
					if win.Visible then
						task.wait(1.6)
						say("Config loaded", "`" .. auto .. "` was loaded for you.", "success", "folder-open")
					end
				end)
			end)
		end
	end

	local api = { Section = sec }
	function api:Refresh() refresh() end
	return api
end

function Extra.Follow(win, frame)
	local sc = New("UIScale", { Parent = frame })
	local function sync()
		local ok, v = pcall(win._fit)
		sc.Scale = math.clamp(ok and tonumber(v) or 1, 0.7, 1)
	end
	sync()
	local cam = workspace.CurrentCamera
	if cam then win:_conn(cam:GetPropertyChangedSignal("ViewportSize"):Connect(Guard(sync))) end
end

function Extra.Keep(gui, frame, pos)
	local g, sz, an = gui.AbsoluteSize, frame.AbsoluteSize, frame.AnchorPoint
	if g.X < 1 or g.Y < 1 then return pos, false end
	local function axis(scale, off, size, a, span)
		local at = span * scale + off
		local lo = size * a + 6
		local hi = math.max(lo, span - size * (1 - a) - 6)
		return math.clamp(at, lo, hi), at
	end
	local x, x0 = axis(pos.X.Scale, pos.X.Offset, sz.X, an.X, g.X)
	local y, y0 = axis(pos.Y.Scale, pos.Y.Offset, sz.Y, an.Y, g.Y)
	if math.abs(x - x0) < 0.5 and math.abs(y - y0) < 0.5 then return pos, false end
	return UDim2.fromOffset(math.floor(x + 0.5), math.floor(y + 0.5)), true
end

function Extra.Area(gui, frame, pos)
	local at, g, z, a = gui.AbsolutePosition, gui.AbsoluteSize, frame.AbsoluteSize, frame.AnchorPoint
	local x = at.X + g.X * pos.X.Scale + pos.X.Offset - z.X * a.X
	local y = at.Y + g.Y * pos.Y.Scale + pos.Y.Offset - z.Y * a.Y
	return { math.floor(x), math.floor(y), math.ceil(x + z.X), math.ceil(y + z.Y) }
end

function Extra.Binds(win, gui, ko)
	if type(ko) ~= "table" then ko = {} end
	local api = { Visible = ko.Visible ~= nil and ko.Visible ~= false or (ko.Visible == nil and not IS_TOUCH) }
	local live = false
	local tap = ko.Tap
	if tap == nil then tap = UserInputService.TouchEnabled end
	tap = tap and true or false
	local taps = tap and Extra.Taps(function(c) win:_conn(c) end) or nil

	local card = New("Frame", {
		AnchorPoint = Vector2.new(0, 0.5), Position = typeof(ko.Position) == "UDim2" and ko.Position or UDim2.new(0, 14, 0.42, 0),
		Size = UDim2.fromOffset(tonumber(ko.Width) or 196, 0), AutomaticSize = Enum.AutomaticSize.Y, BackgroundTransparency = 0.06,
		Active = tap, Visible = false, ZIndex = 0, Bind = { BackgroundColor3 = "Background" }, Parent = gui,
	})
	Corner(card, 12)
	Shade(card, 0.3)
	Extra.Follow(win, card)
	Rim(card, 0.7, 0.92, 0)
	Pad(card, 10, 8, 10, 10)
	List(card, 6)
	local fade = GroupFade({ card })

	local head = New("Frame", { Size = UDim2.new(1, 0, 0, 20), BackgroundTransparency = 1, LayoutOrder = 1, Parent = card })
	local hic = DrawIcon(head, "keyboard", 14, Theme.Accent)
	hic.Holder.AnchorPoint = Vector2.new(0, 0.5)
	hic.Holder.Position = UDim2.new(0, 1, 0.5, 0)
	react(head, function() hic:Paint(Theme.Accent:Lerp(WHITE, 0.25)) end)
	Extra.Words(New("TextLabel", {
		Text = tostring(ko.Title or "Keybinds"), FontFace = Fonts.Bold, TextSize = 13, TextXAlignment = Enum.TextXAlignment.Left,
		Position = UDim2.fromOffset(22, 0), Size = UDim2.new(1, -60, 1, 0), TextTruncate = Enum.TextTruncate.AtEnd, Parent = head,
	}), "Headings", "Title", ko.TitleColor)
	local count = New("TextLabel", {
		Text = "0", FontFace = Fonts.Mono, TextSize = 10, TextXAlignment = Enum.TextXAlignment.Right,
		AnchorPoint = Vector2.new(1, 0), Position = UDim2.fromScale(1, 0), Size = UDim2.new(0, 40, 1, 0),
		Bind = { TextColor3 = "Muted" }, Parent = head,
	})
	local line = New("Frame", { Size = UDim2.new(1, 0, 0, 1), BackgroundColor3 = WHITE, LayoutOrder = 2, Parent = card })
	local lineG = New("UIGradient", { Transparency = NumberSequence.new({ nkp(0, 0.35), nkp(0.6, 0.85), nkp(1, 1) }), Parent = line })
	Palette.Paint(lineG)
	local holder = New("Frame", {
		Size = UDim2.new(1, 0, 0, 0), AutomaticSize = Enum.AutomaticSize.Y, BackgroundTransparency = 1, LayoutOrder = 3, Parent = card,
	})
	List(holder, tap and 0 or 2)

	local menu = { Name = "Menu", Active = win.Visible, menu = true }
	local shown, dirty = {}, true
	local tall, grab = 24, nil

	local function rowHeight()
		local want = tonumber(ko.RowHeight)
		if want then return math.clamp(math.floor(want + 0.5), 16, 120) end
		if not (tap and Handheld()) then return tap and 28 or 24 end
		local sc = card:FindFirstChildOfClass("UIScale")
		local room = gui.AbsoluteSize.Y / math.max(sc and sc.Scale or 1, 0.1) - 60
		if room < 100 then return 42 end
		return math.clamp(math.floor(room / math.max(#shown, 1)), 24, 42)
	end

	local function paint(e, instant)
		local v = e.view
		if not v then return end
		local on = e.Active == true or (e.flash or 0) > os.clock()
		local go = instant and Snap or function(o, p) Spring(o, p, Presets.Smooth) end
		go(v.lit, { BackgroundTransparency = on and (tap and 0.78 or 0.86) or 1 })
		go(v.bar, { Size = UDim2.fromOffset(2, on and math.floor(tall * 0.5) or 0) })
		go(v.name, { TextColor3 = on and Theme.Text or Theme.SubText })
		go(v.key, { TextColor3 = on and Theme.Accent:Lerp(WHITE, 0.35) or Theme.SubText })
		go(v.chipLine, { Color = on and Theme.Accent or Theme.Stroke, Transparency = on and 0.2 or 0.45 })
	end

	local function dip(e, down)
		local v = e.view
		if v then Spring(v.face, { Size = down and v.small or v.full }, down and Presets.Fast or Presets.Bouncy) end
	end

	local function refuse(e)
		local v = e.view
		if not v or Settings.ReduceMotion then return end
		Snap(v.face, { Position = UDim2.new(0.5, 5, 0.5, 0) })
		Spring(v.face, { Position = UDim2.fromScale(0.5, 0.5) }, SHAKE)
	end

	local function press(e, down)
		if not e.menu then return e.Obj ~= nil and e.Obj:_press(down, true) end
		if down and not (win.Destroyed or win._gated or win._blocked or win._choosing) then win:Toggle() end
		return true
	end

	local function touch(e, r)
		local hold = e.Mode == "Hold"
		taps.Watch(r, {
			Down = function(t)
				if hold and not press(e, true) then
					refuse(e)
					return false
				end
				grab(t.input, true, hold)
				dip(e, true)
				if e.view then Ripple(e.view.face, t.input) end
				return true
			end,
			Move = function()
				if hold then return false end
				dip(e, false)
				return true
			end,
			Up = function(t, good)
				local early = 0.09 - (Press.time - t.at)
				if early > 0 and not t.moved then Delay(early, dip, e, false) else dip(e, false) end
				if hold then
					press(e, false)
				elseif good and not press(e, true) then
					refuse(e)
				end
			end,
		})
	end

	local function view(e, i)
		local r = New(tap and "TextButton" or "Frame", {
			Name = "Row", Size = UDim2.new(1, 0, 0, tall), LayoutOrder = i, BackgroundTransparency = 1, Parent = holder,
		})
		if tap then r.Text = "" end
		local gap = tap and 4 or 0
		local full = UDim2.new(1, 0, 1, -gap)
		local face = New("Frame", {
			Name = "Face", AnchorPoint = Vector2.new(0.5, 0.5), Position = UDim2.fromScale(0.5, 0.5), Size = full, ClipsDescendants = tap,
			BackgroundTransparency = tap and 0.45 or 1, Bind = { BackgroundColor3 = "Element" }, Parent = r,
		})
		Corner(face, tap and 8 or 6)
		local lit = New("Frame", {
			Name = "Lit", Size = UDim2.fromScale(1, 1), BackgroundTransparency = 1, Bind = { BackgroundColor3 = "Accent" }, Parent = face,
		})
		Corner(lit, tap and 8 or 6)
		local bar = New("Frame", {
			Size = UDim2.fromOffset(2, 0), AnchorPoint = Vector2.new(0, 0.5), Position = UDim2.new(0, tap and 3 or 0, 0.5, 0),
			Bind = { BackgroundColor3 = "Accent" }, Parent = face,
		})
		Corner(bar, "full")
		local name = New("TextLabel", {
			Text = e.Name, TextSize = tall >= 32 and 13 or 12, TextXAlignment = Enum.TextXAlignment.Left, TextTruncate = Enum.TextTruncate.AtEnd,
			Position = UDim2.fromOffset(tap and 11 or 8, 0), Size = UDim2.new(1, tap and -84 or -78, 1, 0), TextColor3 = Theme.SubText, Parent = face,
		})
		local chip = New("Frame", {
			AutomaticSize = Enum.AutomaticSize.X, Size = UDim2.fromOffset(0, 18), AnchorPoint = Vector2.new(1, 0.5),
			Position = UDim2.new(1, tap and -8 or -3, 0.5, 0), Bind = { BackgroundColor3 = tap and "Background" or "Element" }, Parent = face,
		})
		Corner(chip, 5)
		Pad(chip, 6, 0, 6, 0)
		local chipLine = New("UIStroke", { Thickness = 1, Transparency = 0.45, Color = Theme.Stroke, Parent = chip })
		local key = New("TextLabel", {
			Text = Extra.Short(e.menu and win.ToggleKey or (e.Obj and e.Obj:Get())), FontFace = Fonts.Mono, TextSize = 10,
			AutomaticSize = Enum.AutomaticSize.X, Size = UDim2.fromScale(0, 1), TextColor3 = Theme.SubText, Parent = chip,
		})
		Extra.Words(name, "Names", "Text", ko.TextColor, "Text")
		Extra.Words(key, "Values", "Value", ko.ValueColor, "Text")
		e.view = { row = r, face = face, lit = lit, full = full, small = UDim2.new(1, -8, 1, -gap - 5), bar = bar, name = name, key = key, chipLine = chipLine }
		paint(e, true)
		react(r, function() paint(e, true) end)
		if tap then touch(e, r) end
	end

	local function rebuild()
		dirty = false
		for _, e in ipairs(shown) do
			if e.view then e.view.row:Destroy() end
			e.view = nil
		end
		shown = {}
		if not IS_TOUCH and ko.Menu ~= false then shown[1] = menu end
		for _, e in ipairs(win._binds) do
			if e.Obj and not e.Obj._menu and e.Obj:Get() ~= nil and e.Row and e.Row.Parent then shown[#shown + 1] = e end
		end
		tall = rowHeight()
		for i, e in ipairs(shown) do view(e, i) end
		count.Text = tostring(#shown)
	end

	local function want() return api.Visible and live and #shown > 0 end
	local function update(instant)
		if dirty then rebuild() end
		if taps and not want() then taps.Clear() end
		Extra.Appear(card, fade, want(), instant)
	end

	win._bindPing = function(e, pressed)
		if e and e.view and pressed then
			e.flash = os.clock() + 0.22
			paint(e)
			Delay(0.25, function() paint(e) end)
			return
		end
		if e and e.view and e.Obj and e.Obj:Get() ~= nil then
			e.view.key.Text = Extra.Short(e.Obj:Get())
			paint(e)
			return
		end
		dirty = true
		if card.Visible and fade.A < 0.01 then rebuild() end
		update()
	end
	win._onVisible = function(v)
		menu.Active = v
		paint(menu)
	end

	local dragging
	local rest = card.Position
	function api._area() return live and api.Visible and Extra.Area(gui, card, rest) or nil end
	local function keep()
		local p, moved = Extra.Keep(gui, card, rest)
		if moved then
			rest = p
			Spring(card, { Position = rest }, dragging and Presets.Drag or Presets.Smooth)
		end
	end
	card:GetPropertyChangedSignal("AbsoluteSize"):Connect(Guard(keep))
	win:_conn(gui:GetPropertyChangedSignal("AbsoluteSize"):Connect(Guard(function()
		if tap and not dirty and rowHeight() ~= tall then
			dirty = true
			if live and fade.A < 0.01 then update() end
		end
		keep()
	end)))
	grab = function(input, row, hold)
		if hold then
			if dragging and dragging.input == input then dragging = nil end
			return
		end
		local far = row and Extra.Slop(input) or 0
		if dragging and dragging.input == input then far = math.max(far, dragging.far) end
		dragging = { input = input, start = Vector2.new(input.Position.X, input.Position.Y), from = rest, far = far, moving = false }
	end
	card.InputBegan:Connect(Guard(function(input)
		if IsPointer(input) and not (taps and taps.Has(input)) and not Extra.Covered(input.Position) then grab(input) end
	end))
	win:_conn(UserInputService.InputChanged:Connect(Guard(function(i)
		local d0 = dragging
		if not d0 then return end
		local touch = d0.input.UserInputType == Enum.UserInputType.Touch
		if touch and i ~= d0.input then return end
		if not touch and i.UserInputType ~= Enum.UserInputType.MouseMovement then return end
		local d = Vector2.new(i.Position.X - d0.start.X, i.Position.Y - d0.start.Y)
		if not d0.moving and d.Magnitude < d0.far then return end
		d0.moving = true
		rest = UDim2.new(d0.from.X.Scale, d0.from.X.Offset + d.X, d0.from.Y.Scale, d0.from.Y.Offset + d.Y)
		rest = Extra.Keep(gui, card, rest)
		Spring(card, { Position = rest }, Presets.Drag)
	end)))
	win:_conn(UserInputService.InputEnded:Connect(Guard(function(i)
		local d0 = dragging
		if d0 and (i == d0.input or (IsPointer(i) and i.UserInputType == d0.input.UserInputType)) then dragging = nil end
	end)))

	function api:SetVisible(v)
		self.Visible = v and true or false
		update()
		for _, t in ipairs(self._links or {}) do
			if t:Get() ~= self.Visible then t:Set(self.Visible, true) end
		end
		return true
	end
	function api:Toggle() return self:SetVisible(not self.Visible) end
	function api._arrive()
		live = true
		dirty = true
		update()
	end
	function api._leave()
		live = false
		if taps then taps.Clear() end
		Halt(card)
		Sealed[card] = true
		Spring(fade, { A = 1 }, Presets.Fast)
	end
	win._overlays[#win._overlays + 1] = api
	return api
end

function Extra.Watermark(win, gui, wo, icon)
	if type(wo) ~= "table" then wo = {} end
	local api = { Visible = wo.Visible ~= false }
	local live, links = false, {}

	local function forced()
		local a = wo.AlwaysOn
		if a == true then return true end
		local plan = win.Plan and string.lower(tostring(win.Plan))
		if not plan then return false end
		if type(a) == "string" then return string.lower(tostring(a)) == plan end
		if type(a) == "table" then
			for _, p in ipairs(a) do
				if string.lower(tostring(p)) == plan then return true end
			end
		end
		return false
	end
	if forced() then api.Visible = true end
	api.Locked = forced()

	local SPOTS = { TopLeft = { 0, 0 }, TopRight = { 1, 0 }, BottomLeft = { 0, 1 }, BottomRight = { 1, 1 }, Top = { 0.5, 0 }, Bottom = { 0.5, 1 } }
	local spot
	local function locate(pos)
		if typeof(pos) == "UDim2" then
			spot = { 0, pos.Y.Scale >= 0.5 and 1 or 0 }
			return pos, Vector2.new()
		end
		spot = SPOTS[tostring(pos)] or SPOTS.TopLeft
		return UDim2.new(spot[1], spot[1] == 0 and 12 or (spot[1] == 1 and -12 or 0), spot[2], spot[2] == 0 and 10 or -10),
			Vector2.new(spot[1], spot[2])
	end
	local rest, anchor = locate(wo.Position)

	local bar = New("Frame", {
		AutomaticSize = Enum.AutomaticSize.X, Size = UDim2.fromOffset(0, 32), AnchorPoint = anchor,
		Position = rest, BackgroundTransparency = 0.05, Visible = false, ZIndex = 0, Bind = { BackgroundColor3 = "Background" }, Parent = gui,
	})
	Corner(bar, 11)
	Shade(bar, 0.28)
	Extra.Follow(win, bar)
	local rim = New("UIStroke", { Thickness = 1, Color = WHITE, Transparency = 0.2, ApplyStrokeMode = Enum.ApplyStrokeMode.Border, Parent = bar })
	local rimG = New("UIGradient", {
		Rotation = 12, Transparency = NumberSequence.new({ nkp(0, 0.15), nkp(0.45, 0.82), nkp(1, 0.55) }), Parent = rim,
	})
	Palette.Paint(rimG, 0.25)
	Pad(bar, 6, 0, 13, 0)
	local lay = List(bar, 9, true)
	lay.VerticalAlignment = Enum.VerticalAlignment.Center

	local order = 0
	local function nextSlot()
		order = order + 1
		return order
	end
	local markHolder = New("Frame", { Size = UDim2.fromOffset(22, 22), BackgroundTransparency = 1, LayoutOrder = nextSlot(), Parent = bar })
	local mark = Logo(markHolder, 22, icon)
	local titleLbl
	if wo.Title ~= false then
		titleLbl = New("TextLabel", {
			Text = tostring(wo.Text or win.Title or "Nyx"), FontFace = Fonts.Bold, TextSize = 13, AutomaticSize = Enum.AutomaticSize.X,
			Size = UDim2.fromScale(0, 1), LayoutOrder = nextSlot(), Parent = bar,
		})
		Extra.Words(titleLbl, "Title", "Title", wo.TitleColor)
	end

	local stats = { fps = 60, ping = 0 }
	local function clock()
		local t = os.date("*t")
		if wo.Clock24 then return string.format("%02d:%02d", t.hour, t.min), nil end
		local h = t.hour % 12
		if h == 0 then h = 12 end
		return string.format("%d:%02d", h, t.min), t.hour < 12 and "am" or "pm"
	end
	local placeName
	local FIELDS = {
		fps = { mono = true, get = function() return tostring(stats.fps), "fps" end },
		ping = { mono = true, get = function() return tostring(stats.ping), "ms" end },
		time = { mono = true, get = clock },
		executor = { get = function() return Library.Executor.Name, nil end },
		player = { get = function() return LocalPlayer and LocalPlayer.DisplayName or "Player", nil end },
		players = { mono = true, get = function() return tostring(#Players:GetPlayers()), "players" end },
		game = { get = function() return placeName or "Roblox", nil end },
		plan = { get = function() return win.Plan or "", nil end },
	}
	local segs, parts = {}, {}
	local function build(show)
		for _, part in ipairs(parts) do part:Destroy() end
		segs, parts = {}, {}
		for _, s in ipairs(show) do
			local f = type(s) == "function" and { get = s, custom = true } or FIELDS[string.lower(tostring(s))]
			if not f then
				Report("Watermark", "'" .. tostring(s) .. "' isn't something it can show (FPS, Ping, Time, Executor, Player, Players, Game, Plan or a function)")
			else
				if string.lower(tostring(s)) == "game" and not placeName then
					Spawn(function() placeName = fetchPlaceName() end)
				end
				local dot = New("Frame", { Size = UDim2.fromOffset(3, 3), LayoutOrder = nextSlot(), Bind = { BackgroundColor3 = "Muted" }, Parent = bar })
				Corner(dot, "full")
				local seg = New("Frame", {
					AutomaticSize = Enum.AutomaticSize.X, Size = UDim2.fromScale(0, 1), BackgroundTransparency = 1, LayoutOrder = nextSlot(), Parent = bar,
				})
				List(seg, 3, true).VerticalAlignment = Enum.VerticalAlignment.Center
				local val = New("TextLabel", {
					Text = "", FontFace = f.mono and Fonts.Mono or Fonts.Medium, TextSize = 12,
					AutomaticSize = Enum.AutomaticSize.X, Size = UDim2.fromScale(0, 1), LayoutOrder = 1,
					Bind = { TextColor3 = f.mono and "Text" or "SubText" }, Parent = seg,
				})
				Extra.Words(val, "Values", "Text", wo.TextColor)
				local unit = New("TextLabel", {
					Text = "", TextSize = 11, AutomaticSize = Enum.AutomaticSize.X, Size = UDim2.fromScale(0, 1), LayoutOrder = 2,
					Visible = false, Bind = { TextColor3 = "Muted" }, Parent = seg,
				})
				segs[#segs + 1] = { f = f, val = val, unit = unit }
				parts[#parts + 1] = dot
				parts[#parts + 1] = seg
			end
		end
	end
	build(type(wo.Show) == "table" and wo.Show or { "FPS", "Ping", "Time" })

	local fade = GroupFade({ bar })
	local function write()
		for _, s in ipairs(segs) do
			local ok, a, b = pcall(s.f.get)
			if not ok then
				if not s.warned then
					s.warned = true
					Report("Watermark", a)
				end
				a, b = "?", nil
			end
			local text = tostring(a == nil and "" or a)
			if s.val.Text ~= text then s.val.Text = text end
			local u = b ~= nil and tostring(b) or ""
			if s.unit.Text ~= u then
				s.unit.Text = u
				s.unit.Visible = u ~= ""
			end
		end
	end

	local frames, acc = 0, 0
	local function readPing()
		local ok, v = pcall(function() return LocalPlayer:GetNetworkPing() * 1000 end)
		if ok and type(v) == "number" and v > 0 then return v end
		ok, v = pcall(function()
			return game:GetService("Stats").Network.ServerStatsItem["Data Ping"]:GetValue()
		end)
		return ok and type(v) == "number" and v or 0
	end
	local ticker
	ticker = function(dt)
		if not bar.Parent then
			Tickers[ticker] = nil
			return
		end
		frames, acc = frames + 1, acc + dt
		if acc >= 0.5 then
			stats.fps = math.floor(frames / acc + 0.5)
			stats.ping = math.floor(readPing() + 0.5)
			frames, acc = 0, 0
			if bar.Visible then write() end
		end
	end
	Tickers[ticker] = true
	write()

	if wo.Draggable ~= false then
		local dragging
		bar.InputBegan:Connect(Guard(function(input)
			if not IsPointer(input) then return end
			local a, g = bar.AbsolutePosition, gui.AbsolutePosition
			local an = bar.AnchorPoint
			local s = bar.AbsoluteSize
			local base = UDim2.fromOffset(a.X - g.X + s.X * an.X, a.Y - g.Y + s.Y * an.Y)
			Snap(bar, { Position = base })
			rest = base
			dragging = { input = input, start = Vector2.new(input.Position.X, input.Position.Y), from = base }
		end))
		win:_conn(UserInputService.InputChanged:Connect(Guard(function(i)
			local d0 = dragging
			if not d0 then return end
			local touch = d0.input.UserInputType == Enum.UserInputType.Touch
			if touch and i ~= d0.input then return end
			if not touch and i.UserInputType ~= Enum.UserInputType.MouseMovement then return end
			local d = Vector2.new(i.Position.X - d0.start.X, i.Position.Y - d0.start.Y)
			rest = Extra.Keep(gui, bar, UDim2.new(0, d0.from.X.Offset + d.X, 0, d0.from.Y.Offset + d.Y))
			Spring(bar, { Position = rest }, Presets.Drag)
		end)))
		win:_conn(UserInputService.InputEnded:Connect(Guard(function(i)
			local d0 = dragging
			if d0 and (i == d0.input or (IsPointer(i) and i.UserInputType == d0.input.UserInputType)) then dragging = nil end
		end)))
	end

	local function keep()
		local p, moved = Extra.Keep(gui, bar, rest)
		if moved then
			rest = p
			Spring(bar, { Position = rest }, Presets.Smooth)
		end
	end
	bar:GetPropertyChangedSignal("AbsoluteSize"):Connect(Guard(keep))
	win:_conn(gui:GetPropertyChangedSignal("AbsoluteSize"):Connect(Guard(keep)))

	local function why() return wo.LockReason or (wo.AlwaysOn == true and "Always on" or "Upgrade to hide") end
	local function apply(t)
		if forced() then
			if not t:Get() then t:Set(true, true) end
			if not (t._lock and t._lock.wm) then
				local l = newLock(false, why())
				l.wm = true
				l.plan = wo.AlwaysOn ~= true and win._plans ~= nil
				t._lock = l
				t:_applyLock()
			end
		elseif t._lock and t._lock.wm then
			t._lock = nil
			t:_applyLock()
		end
	end

	local function present(instant)
		Extra.Appear(bar, fade, api.Visible and live, instant)
		if api.Visible and live then
			write()
			if not instant then
				mark:Twinkle()
				local lift = spot[2] == 1 and 8 or -8
				Snap(bar, { Position = UDim2.new(rest.X.Scale, rest.X.Offset, rest.Y.Scale, rest.Y.Offset + lift) })
				Spring(bar, { Position = rest }, Presets.Glide)
			end
		end
	end

	function api:SetVisible(v)
		v = v and true or false
		if not v and forced() then
			for _, t in ipairs(links) do
				if not t:Get() then t:Set(true, true) end
			end
			return false
		end
		if v ~= self.Visible then
			self.Visible = v
			present()
		end
		for _, t in ipairs(links) do
			if t:Get() ~= v then t:Set(v, true) end
		end
		return true
	end
	function api:Toggle() return self:SetVisible(not self.Visible) end
	function api:SetText(t)
		if titleLbl then titleLbl.Text = tostring(t) end
	end
	function api:CanHide() return not forced() end
	function api._area() return live and api.Visible and Extra.Area(gui, bar, rest) or nil end
	function api:SetShow(list)
		wo.Show = type(list) == "table" and list or { "FPS", "Ping", "Time" }
		build(wo.Show)
		write()
	end
	function api:SetPosition(pos)
		wo.Position = pos
		local function move()
			local goal, an = locate(pos)
			rest = goal
			bar.AnchorPoint = an
			Snap(bar, { Position = goal })
			present()
		end
		if bar.Visible and live then Extra.Appear(bar, fade, false, false, move) else move() end
	end
	function api:SetAlwaysOn(rule)
		wo.AlwaysOn = rule
		for _, t in ipairs(links) do
			if t._lock and t._lock.wm then
				t._lock = nil
				t:_applyLock()
			end
		end
		api._plan()
	end
	function api:SetClock24(on)
		wo.Clock24 = on and true or false
		write()
	end
	function api._icon(spec)
		mark.Tile:Destroy()
		mark = Logo(markHolder, 22, spec)
		if bar.Visible then mark:Twinkle() end
	end
	function api._link(t)
		links[#links + 1] = t
		local set = t.Set
		t.Set = function(self, v, silent)
			if not v and forced() then v = true end
			return set(self, v, silent)
		end
		apply(t)
	end
	function api._plan()
		api.Locked = forced()
		if api.Locked and not api.Visible then api:SetVisible(true) end
		for _, t in ipairs(links) do apply(t) end
	end
	function api._arrive()
		live = true
		present()
	end
	function api._leave()
		live = false
		Halt(bar)
		Sealed[bar] = true
		Spring(fade, { A = 1 }, Presets.Fast)
	end
	if typeof(wo.Key) == "EnumItem" or type(wo.Key) == "string" then
		local key = asKey(wo.Key)
		if key then
			win:_conn(UserInputService.InputBegan:Connect(Guard(function(input, processed)
				if not live or Extra.KeyDown(input) ~= key or Extra.Taken(input, processed, win._shared) then return end
				if not api:Toggle() then
					local reason = why()
					Library:Notify({ Title = "Watermark", Content = reason == "Upgrade to hide" and "Upgrade your plan to hide the watermark." or reason, Icon = "lock", Duration = 3 })
				end
			end)))
		end
	end
	table.insert(win._planHooks, api._plan)
	win._overlays[#win._overlays + 1] = api
	return api
end

Extra.Kinds = {
	info = { "Accent", "info" },
	success = { "Success", "check-circle-2" },
	warning = { "Warning", "alert-triangle" },
	error = { "Danger", "x-circle" },
}

function Extra.Glyph(name, fallback)
	if type(name) ~= "string" or name == "" then return fallback end
	if IconData[name] or name:find("^rbxasset") then return name end
	Report("Icon", "unknown icon '" .. name .. "' (Nyx.Icons lists them all)")
	return fallback
end

function Extra.Dialog(parent, win, d, close)
	local kind = Extra.Kinds[string.lower(tostring(d.Type or "info"))] or Extra.Kinds.info
	local open = d.Dismiss ~= false
	local shell = PanelShell(parent, win, open and close or nil, false, math.clamp(tonumber(d.Width) or 340, 240, 520))
	local card = shell.Card
	local top = InfoTop(card, 1, Extra.Glyph(d.Icon, kind[2]), kind[1], tostring(d.Title or "Heads up"), d.TitleColor)
	if d.Subtitle ~= nil and tostring(d.Subtitle) ~= "" then
		New("TextLabel", {
			Text = tostring(d.Subtitle), TextSize = 12, AutomaticSize = Enum.AutomaticSize.X, Size = UDim2.fromScale(0, 1),
			Bind = { TextColor3 = "Muted" }, Parent = top.Sub,
		})
	else
		for _, c in ipairs(top.Frame:GetChildren()) do
			if c:IsA("TextLabel") then c.Position = UDim2.fromOffset(58, 12) end
		end
	end
	if d.Content ~= nil and tostring(d.Content) ~= "" then
		Extra.Words(New("TextLabel", {
			Text = tostring(d.Content), RichText = d.RichText == true, TextSize = 13, TextWrapped = true,
			TextXAlignment = Enum.TextXAlignment.Left, LineHeight = 1.15, Size = UDim2.new(1, 0, 0, 0),
			AutomaticSize = Enum.AutomaticSize.Y, Bind = { TextColor3 = "SubText" }, LayoutOrder = 2, Parent = card,
		}), "Content", "Text", d.TextColor)
	end
	if type(d.List) == "table" and #d.List > 0 then
		local box = New("Frame", {
			Size = UDim2.new(1, 0, 0, 0), AutomaticSize = Enum.AutomaticSize.Y, Bind = { BackgroundColor3 = "Element" },
			LayoutOrder = 3, Parent = card,
		})
		Corner(box, 10)
		Pad(box, 12, 10, 12, 11)
		List(box, 7)
		for i, line in ipairs(d.List) do
			local row = New("Frame", {
				Size = UDim2.new(1, 0, 0, 0), AutomaticSize = Enum.AutomaticSize.Y, BackgroundTransparency = 1,
				LayoutOrder = i, Parent = box,
			})
			local dot = New("Frame", { Size = UDim2.fromOffset(5, 5), Position = UDim2.fromOffset(1, 6), BackgroundColor3 = WHITE, Parent = row })
			Corner(dot, "full")
			AccentGradient(dot, 45)
			Extra.Words(New("TextLabel", {
				Text = tostring(line), TextSize = 13, TextWrapped = true, TextXAlignment = Enum.TextXAlignment.Left,
				LineHeight = 1.1, Size = UDim2.new(1, -14, 0, 0), Position = UDim2.fromOffset(14, 0),
				AutomaticSize = Enum.AutomaticSize.Y, Bind = { TextColor3 = "Text" }, Parent = row,
			}), "Content", "Text", d.TextColor)
		end
	end

	local list = {}
	for _, b in ipairs(type(d.Buttons) == "table" and d.Buttons or {}) do
		if type(b) == "string" then b = { Name = b } end
		if type(b) == "table" then list[#list + 1] = b end
	end
	if #list == 0 then list[1] = { Name = "OK" } end
	local picked = false
	for _, b in ipairs(list) do
		if b.Primary ~= nil then picked = true end
	end
	local main = list[#list]
	for _, b in ipairs(list) do
		if b.Primary == true then main = b end
	end

	local chosen, conn = false, nil
	local function press(b)
		if chosen then return end
		chosen = true
		close()
		if type(b.Callback) == "function" then Spawn(b.Callback) end
	end

	local n = #list
	local wide = n <= 2
	local buttons = New("Frame", {
		Size = UDim2.new(1, 0, 0, wide and 38 or n * 38 + (n - 1) * 8), BackgroundTransparency = 1, LayoutOrder = 4, Parent = card,
	})
	List(buttons, 8, wide)
	local size = n == 1 and UDim2.fromScale(1, 1) or wide and UDim2.new(0.5, -4, 1, 0) or UDim2.new(1, 0, 0, 38)
	for i, b in ipairs(list) do
		local primary = b.Primary == true or (not picked and b == main)
		local btn, lbl = KeyButton(buttons, tostring(b.Name or "OK"), primary, size, i)
		if b.TextColor ~= nil then Library:ColorText(lbl, b.TextColor) elseif b.Danger and not primary then Extra.RedText(lbl) end
		btn.MouseButton1Click:Connect(Tap(Guard(function() press(b) end)))
	end

	conn = UserInputService.InputBegan:Connect(Guard(function(input, processed)
		if processed or chosen then return end
		if input.KeyCode == Enum.KeyCode.Return or input.KeyCode == Enum.KeyCode.KeypadEnter then
			press(main)
		elseif input.KeyCode == Enum.KeyCode.Escape and open then
			close()
		end
	end))

	local base = shell.Close
	function shell:Close(...)
		if conn then conn:Disconnect(); conn = nil end
		if not chosen then
			chosen = true
			if type(d.OnDismiss) == "function" then Spawn(d.OnDismiss) end
		end
		return base(self, ...)
	end
	shell:Open()
	return shell
end

function Extra.Changelog(win, c)
	local version = c.Version ~= nil and tostring(c.Version) or ""
	if version == "" then
		Report("Changelog", "needs a Version, like Version = \"1.3\"")
		return
	end
	local path = Library.ConfigFolder .. "/" .. (Extra.Clean(c.SaveAs) ~= "" and Extra.Clean(c.SaveAs) or "version") .. ".txt"
	local seen
	if readfile and isfile then
		local ok, v = pcall(function() return isfile(path) and readfile(path) or nil end)
		if ok then seen = v end
	end
	local function remember()
		if not writefile then return end
		pcall(function()
			Extra.MakeFolder()
			writefile(path, version)
		end)
	end
	if c.Always ~= true then
		if seen == version then return end
		if seen == nil and c.FirstRun ~= true then
			remember()
			return
		end
	end
	Spawn(function()
		local t0 = os.clock()
		local function ready() return win._live and win.Visible and not win:_busy() end
		while not win.Destroyed and not ready() and os.clock() - t0 < 180 do task.wait(0.3) end
		if win.Destroyed or not ready() then return end
		task.wait(1.3)
		while not win.Destroyed and not ready() and os.clock() - t0 < 180 do task.wait(0.3) end
		if win.Destroyed or not ready() then return end
		remember()
		win:Dialog({
			Title = c.Title or ("What's new in " .. version),
			Subtitle = c.Subtitle,
			Icon = c.Icon or "sparkles",
			Content = c.Note,
			List = c.Changes,
			Buttons = { { Name = c.Button or "Nice", Primary = true } },
		})
	end)
end

function Extra.BarRows(sec, so, flag, out)
	local win = sec.Window
	local words = { Bell = "Bell", Minimize = "Minimize", Close = "Close", Key = "Key button", Plan = "Plan", Tag = "Version tag" }
	local names, parts, tag = {}, {}, win._bars.Tag
	for _, k in ipairs({ "Bell", "Minimize", "Close", "Key", "Plan", "Tag" }) do
		local on = win._bars[k]
		if k == "Bell" then on = on and win._bell ~= nil elseif k == "Key" then on = on and win._keyButton == true elseif k == "Plan" then on = on and win._plans ~= nil end
		if on then
			names[#names + 1] = words[k]
			parts[words[k]] = k
		end
	end
	local function now()
		local list = {}
		for _, name in ipairs(names) do
			if win._bars[parts[name]] then list[#list + 1] = name end
		end
		return list
	end
	local function row(obj, read)
		win._barRows[#win._barRows + 1] = function() obj:Set(read(), true) end
		return obj
	end
	if #names > 0 then
		out.TopBar = row(sec:AddDropdown({
			Name = so.Fold == false and "Top bar" or "Buttons", Options = names, Multi = true, Default = now(), Flag = flag("TopBar"), _nyxOwn = true, Searchable = false,
			Callback = function(list)
				local on, change = {}, {}
				for _, name in ipairs(list) do on[name] = true end
				for name, k in pairs(parts) do
					local want = on[name] == true
					if want ~= (win._bars[k] and true or false) then
						if k == "Tag" then change[k] = want and tag else change[k] = want end
					end
				end
				if next(change) ~= nil then win:SetTopBar(change) end
			end,
		}), now)
	end
	local function pick(name, key, list, read, write)
		local options, back = {}, {}
		for i, e in ipairs(list) do
			options[i] = e[1]
			back[e[1]] = e[2]
		end
		local function word()
			local v = read()
			for _, e in ipairs(list) do
				if e[2] == v then return e[1] end
			end
			return options[1]
		end
		return row(sec:AddDropdown({
			Name = name, Options = options, Default = word(), Flag = flag(key), _nyxOwn = true, KeepOpen = so.KeepOpen ~= false,
			Callback = function(v)
				if back[v] ~= nil and back[v] ~= read() then write(back[v]) end
			end,
		}), word)
	end
	if win._bars.Executor ~= "off" then
		out.Executor = pick("Executor", "Executor", { { "Name if it fits", "auto" }, { "Always the name", "name" }, { "Only the dot", "dot" }, { "Hidden", "off" } },
			function() return win._bars.Executor end, function(v) win:SetTopBar({ Executor = v == "off" and "Off" or v }) end)
	end
	if win._timePill and win._bars.Time.Shown and win._canTime then
		out.KeyTime = pick("Key time", "KeyTime", { { "Soft", "soft" }, { "Outline", "outline" }, { "Solid", "solid" }, { "Glow", "glow" }, { "Plain", "plain" }, { "Hidden", "off" } },
			function() return win._bars.Time.Shown and win._bars.Time.Frame or "off" end, function(v) win:SetTopBar({ Time = v ~= "off" and { Frame = v } or false }) end)
	end
end

function Extra.Settings(tab, so)
	if type(so) ~= "table" then so = { Name = so } end
	local win = tab.Window
	local sec = tab:AddSection({ Name = so.Name or "Settings", Icon = so.Icon or "sliders-horizontal", Side = so.Side })
	local flags = so.Flags ~= false
	local function flag(k) return flags and ("Nyx" .. k) or nil end
	local out = { Section = sec, Folds = {} }
	local looks = false
	local function fold(name, icon, text)
		if so.Fold == false then return sec end
		local f = sec:AddFold({ Name = name, Icon = icon, Text = text })
		out.Folds[#out.Folds + 1] = f
		return f
	end

	if so.Theme ~= false then
		looks = true
		local names = {}
		for k in pairs(Library.Themes) do names[#names + 1] = tostring(k) end
		table.sort(names, function(a, b)
			if a == "Ember" or b == "Ember" then return a == "Ember" end
			return a < b
		end)
		names[#names + 1] = "Custom"
		local picker, pending
		local now = Settings.Theme
		local named = Library.Themes[now]
		for _, k in ipairs({ "Accent", "Accent2" }) do
			if not named or named[k] and named[k]:ToHex() ~= Theme[k]:ToHex() then now = "Custom" end
		end
		out.Theme = sec:AddDropdown({
			Name = "Theme", Options = names, Default = now, Flag = flag("Theme"), _nyxOwn = true, KeepOpen = so.KeepOpen ~= false, _swatch = function(name) return Library.Themes[name] end,
			Callback = function(name)
				if name == "Custom" or not Library.Themes[name] then return end
				pending = nil
				Library:SetTheme(name)
				if picker then picker:Set(Theme.Accent, true) end
			end,
		})
		if flags then
			local base = { Type = "ThemeBase" }
			function base:Get() return Settings.Theme end
			function base:Set(name)
				if type(name) == "string" and Library.Themes[name] and name ~= Settings.Theme then Library:SetTheme(name) end
			end
			register({ Flag = "NyxBase" }, base, Settings.Theme)
			win:_conn({ Disconnect = function() Extra.Retire("NyxBase", base, Library:_snapshot()) end })
		end
		if so.Accent ~= false then
			local queued = false
			picker = sec:AddColorPicker({
				Name = "Accent", Default = Theme.Accent, Flag = flag("Accent"), _nyxOwn = true,
				Callback = function(c)
					local was = Theme.Accent
					local off = math.max(math.abs(c.R - was.R), math.abs(c.G - was.G), math.abs(c.B - was.B))
					if not pending and off < 0.002 then return end
					pending = c
					if out.Theme.Set then out.Theme:Set("Custom", true) end
					if queued then return end
					queued = true
					Delay(0.12, function()
						queued = false
						local col = pending
						pending = nil
						if not col then return end
						local h, s, v = col:ToHSV()
						Library:SetTheme({ Accent = col, Accent2 = Color3.fromHSV((h - 0.09) % 1, math.min(1, s * 1.05), v * 0.94) })
					end)
				end,
			})
			picker._late = true
			out.Accent = picker
		end
	end

	if so.MenuKey ~= false and not IS_TOUCH then
		looks = true
		local kb
		kb = sec:AddKeybind({
			Track = false,
			Name = "Menu key", Default = win.ToggleKey, Flag = flag("MenuKey"),
			Changed = function(k)
				if k then
					win:SetToggleKey(k)
				elseif kb then
					kb:Set(win.ToggleKey, true)
				end
			end,
		})
		kb._menu = true
		if win._bindPing then win._bindPing() end
		out.MenuKey = kb
	end

	if so.Interface ~= false then
		if looks then sec:AddDivider() end
		looks = true
		local bar = so.TopBar ~= false and fold("Top bar", "layout") or sec
		out.Search = bar:AddSearchToggle({ Name = "Search bar", Flag = flag("Search") })
		if so.TopBar ~= false then Extra.BarRows(bar, so, flag, out) end
		if win.KeybindList then out.KeybindList = sec:AddKeybindListToggle({ Name = "Keybind list", Flag = flag("KeybindList") }) end
		if win.Watermark then out.Watermark = sec:AddWatermarkToggle({ Name = "Watermark", Flag = flag("Watermark") }) end
	end

	if so.Notifications ~= false then
		local function nice(p) return (tostring(p):gsub("(%l)(%u)", function(a, b) return a .. " " .. string.lower(b) end)) end
		local start = nice(Settings.Notifications.Position or "BottomRight")
		local folded = so.NotificationLook ~= false and so.Fold ~= false
		local box = folded and fold("Notifications", "bell") or sec
		out.Notifications = box:AddDropdown({
			Name = folded and "Where" or "Notifications", Options = { "Bottom right", "Bottom left", "Top right", "Top left" },
			Default = start, Flag = flag("Notifications"), _nyxOwn = true,
			Callback = function(v)
				local spot = (tostring(v):gsub(" (%l)", string.upper))
				if spot == Settings.Notifications.Position then return end
				Library:Configure({ Notifications = { Position = spot } })
				Library:Notify({ Title = "Notifications", Content = "They'll show up here now.", Icon = "bell", Duration = 2.5, Keep = false })
			end,
		})
		if so.NotificationLook ~= false then
			local function pick(name, key, list, words)
				local back, options = {}, {}
				for i, word in ipairs(list) do
					options[i] = words[word] or word
					back[options[i]] = word
				end
				local now = tostring(Settings.Notifications[key])
				return box:AddDropdown({
					Name = name, Options = options, Default = words[now] or now, Flag = flag("Notification" .. key), _nyxOwn = true, KeepOpen = so.KeepOpen ~= false,
					Callback = function(v)
						local word = back[v]
						if not word or word == Settings.Notifications[key] then return end
						Library:Configure({ Notifications = { [key] = word } })
						Library:Notify({ Title = "Notifications", Content = "They look like this now.", Icon = "bell", Duration = 4, Keep = false })
					end,
				})
			end
			out.NotificationLook = pick(folded and "Look" or "Notification look", "Look", { "Classic", "Card", "Compact" }, {})
			out.NotificationTimer = pick(folded and "Time left" or "Notification countdown", "Timer", { "Auto", "Bar", "Outline", "Seconds", "Ring", "None" }, { Auto = "Fits the look", Bar = "Line below", Outline = "Around the edge", Ring = "Around the icon" })
		end
	end

	local count = (so.Performance ~= false and 1 or 0) + (so.Motion ~= false and 1 or 0) + (so.Effects ~= false and 1 or 0)
	local tuning = so.Fold ~= false and count > 1
	local box = tuning and fold("Performance", "gauge", so.Performance ~= false and Settings.Performance or nil) or sec
	if so.Performance ~= false then
		out.Performance = box:AddPerformance({ Name = tuning and "Quality" or nil })
		if tuning then win._perf.Rows[#win._perf.Rows + 1] = { Set = function(_, v) box:SetText(v) end } end
	end

	if so.Motion ~= false then
		out.Motion = box:AddToggle({
			Name = "Reduce motion", Default = (Extra.Wish or Settings).ReduceMotion, Flag = flag("ReduceMotion"), _nyxOwn = true,
			Callback = function(on) Library:Configure({ ReduceMotion = on }) end,
		})
	end

	if so.Effects ~= false then
		local base, any = {}, false
		for k, v in pairs((Extra.Wish or Settings).Effects) do
			base[k] = v
			if v then any = true end
		end
		out.Effects = box:AddToggle({
			Name = "Visual effects", Default = any, Flag = flag("Effects"), _nyxOwn = true,
			Callback = function(on)
				if not on then
					Library:Configure({ Effects = false })
					return
				end
				local back = {}
				for k, v in pairs(base) do back[k] = v or not any end
				Library:Configure({ Effects = back })
			end,
		})
	end

	return out
end

function Extra.Tone(choice)
	local low = choice == "Low"
	if (Settings.Performance == "Low") == low then return false end
	if low then
		local effects = {}
		for k, v in pairs(Settings.Effects) do
			effects[k] = v
			Settings.Effects[k] = false
		end
		Extra.Wish = { ReduceMotion = Settings.ReduceMotion, Effects = effects }
		Settings.ReduceMotion, Settings.Performance = true, "Low"
		Extra.Repaint()
	else
		local wish = Extra.Wish or { ReduceMotion = false, Effects = {} }
		Extra.Wish = nil
		Settings.ReduceMotion, Settings.Performance = wish.ReduceMotion, "High"
		for k, v in pairs(wish.Effects) do Settings.Effects[k] = v end
	end
	return true
end

function Extra.PerfWord(v)
	local word = type(v) == "string" and string.lower(v) or nil
	return word == "low" and "Low" or word == "high" and "High" or nil
end

function Extra.PerfSetup(v)
	local o = type(v) == "table" and v or { Ask = v }
	local ask = o.Ask == nil and "never" or o.Ask == true and "both" or o.Ask == false and "never" or string.lower(tostring(o.Ask))
	if ask == "phone" then ask = "mobile" elseif ask == "always" then ask = "both" end
	if ask ~= "mobile" and ask ~= "pc" and ask ~= "both" and ask ~= "never" then
		Report("Performance", "Ask should be \"Mobile\", \"PC\", \"Both\" or \"Never\", not " .. tostring(o.Ask))
		ask = "never"
	end
	local path = Library.ConfigFolder .. "/performance.txt"
	local ok, raw = pcall(function() return isfile(path) and readfile(path) or "" end)
	local first = Library.Windows[1]
	local saved = Extra.PerfWord(ok and tostring(raw):match("%a+") or nil) or first and first._perf and first._perf.Saved or nil
	if o.Default ~= nil and not Extra.PerfWord(o.Default) then Report("Performance", "Default should be \"High\" or \"Low\"") end
	local out = {
		Path = path, Options = o, Saved = saved, Rows = {}, Tell = nil,
		Ask = saved == nil and (ask == "both" or ask == (Handheld() and "mobile" or "pc")),
	}
	Extra.Tone(saved or Extra.PerfWord(o.Default) or first and Settings.Performance or "High")
	return out
end

function Extra.PerfPick(gui, win, perf, done)
	local o = perf.Options
	local shell = PanelShell(gui, win, nil, true, 384)
	local card = shell.Card
	local function text(v, usual) return v ~= nil and tostring(v) or usual end
	New("TextLabel", {
		Text = text(o.Title, "Pick your performance"), FontFace = Fonts.Heavy, TextSize = 20, TextTruncate = Enum.TextTruncate.AtEnd,
		Size = UDim2.new(1, 0, 0, 24), LayoutOrder = 2, Parent = card,
	})
	local hint = New("TextLabel", {
		Text = "",
		TextSize = 13, TextWrapped = true, LineHeight = 1.15, Size = UDim2.new(1, 0, 0, 0), AutomaticSize = Enum.AutomaticSize.Y,
		Bind = { TextColor3 = "SubText" }, LayoutOrder = 3, Parent = card,
	})
	function perf.Tell()
		if hint.Parent then
			hint.Text = text(o.Text, "Not sure? Try High first, and take Low if it lags." .. (#perf.Rows > 0 and " You can change it in the menu later." or ""))
		end
	end
	perf.Tell()
	local row = New("Frame", { Size = UDim2.new(1, 0, 0, 124), BackgroundTransparency = 1, LayoutOrder = 4, Parent = card })
	local picked = false
	local function tile(choice, icon, about, side)
		local b = New("TextButton", {
			Name = choice, Text = "", AnchorPoint = Vector2.new(side, 1), Position = UDim2.fromScale(side, 1), Size = UDim2.new(0.5, -5, 1, -8),
			Bind = { BackgroundColor3 = "Element" }, Parent = row,
		})
		Corner(b, 14)
		local line = New("UIStroke", { Thickness = 1.25, Color = Theme.Stroke, ApplyStrokeMode = Enum.ApplyStrokeMode.Border, Parent = b })
		local box = New("Frame", { Position = UDim2.fromOffset(12, 12), Size = UDim2.fromOffset(34, 34), Bind = { BackgroundColor3 = "Raised" }, Parent = b })
		Corner(box, 10)
		local ic = DrawIcon(box, icon, 18, WHITE)
		ic.Holder.AnchorPoint = Vector2.new(0.5, 0.5)
		ic.Holder.Position = UDim2.fromScale(0.5, 0.5)
		local name = New("TextLabel", {
			Text = choice, FontFace = Fonts.Heavy, TextSize = 17, TextXAlignment = Enum.TextXAlignment.Left,
			Position = UDim2.fromOffset(56, 12), Size = UDim2.new(1, -66, 0, 34), Parent = b,
		})
		local words = New("TextLabel", {
			Text = about, TextSize = 12, TextWrapped = true, LineHeight = 1.12, TextXAlignment = Enum.TextXAlignment.Left,
			TextYAlignment = Enum.TextYAlignment.Top, Position = UDim2.fromOffset(12, 56), Size = UDim2.new(1, -24, 1, -64),
			Bind = { TextColor3 = "SubText" }, Parent = b,
		})
		for _, part in ipairs({ box, name, words }) do NonInteract(part) end
		react(ic.Holder, function() ic:Paint(choice == "High" and Theme.Accent:Lerp(WHITE, 0.25) or Theme.SubText) end)
		local function light(on)
			if picked then return end
			Spring(line, { Color = on and Theme.Accent or Theme.Stroke }, on and Presets.Smooth or Presets.Gentle)
			Spring(b, { BackgroundColor3 = on and Theme.Hover or Theme.Element }, on and Presets.Smooth or Presets.Gentle)
		end
		OnHover(b, function() light(true) end, function() light(false) end)
		b.MouseButton1Click:Connect(Tap(Guard(function()
			if picked then return end
			light(true)
			picked = true
			shell:Close(function() done(choice) end)
		end, "performance choice")))
	end
	tile("High", "wand-2", text(o.High, "The full look, with every glow and animation."), 0)
	tile("Low", "feather", text(o.Low, "A simple look with almost no effects. Runs smoother."), 1)
	shell:Open()
	shell.RefitSoon()
	return shell
end

function Extra.WholeScreen(gui, screen)
	local function probe(kind)
		local g = New("ScreenGui", { Name = HttpService:GenerateGUID(false), ResetOnSpawn = false, DisplayOrder = 0 })
		local ok = pcall(function() g.ScreenInsets = Enum.ScreenInsets[kind] end)
		Mount(g)
		return g, ok
	end
	local device, wide = probe("DeviceSafeInsets")
	local top, knows = probe("TopbarSafeInsets")
	local out = {}
	function out.Area()
		local g, z = gui.AbsolutePosition, screen()
		local a, s = device.AbsolutePosition, device.AbsoluteSize
		if wide and s.X > 10 and s.Y > 10 then
			local x, y = a.X - g.X, a.Y - g.Y
			return math.min(x, 0), math.min(y, 0), math.max(x + s.X, z.X), math.max(y + s.Y, z.Y)
		end
		local ok, bar = pcall(function() return (game:GetService("GuiService"):GetGuiInset()).Y end)
		return 0, ok and type(bar) == "number" and -math.max(bar, 0) or 0, z.X, z.Y
	end
	function out.Strip()
		local s = top.AbsoluteSize
		if not knows or s.X < 10 or s.Y < 10 or s.Y > 120 then return nil, nil end
		local x = top.AbsolutePosition.X - gui.AbsolutePosition.X
		return x, x + s.X
	end
	function out.Watch(win, fn)
		for _, g in ipairs({ device, top }) do
			for _, prop in ipairs({ "AbsoluteSize", "AbsolutePosition" }) do
				win:_conn(g:GetPropertyChangedSignal(prop):Connect(Guard(fn)))
			end
		end
	end
	function out.Destroy()
		device:Destroy()
		top:Destroy()
	end
	return out
end

function Extra.ButtonMoves(gui, fab, pad, holder, rim, style, twinkle)
	local kind = style == nil and "pulse" or style == false and "none" or string.lower(tostring(style))
	if kind ~= "pulse" and kind ~= "pop" and kind ~= "spin" and kind ~= "none" then
		Report("ButtonAnimation", "it should be \"Pulse\", \"Spin\", \"Pop\" or \"None\", not " .. tostring(style))
		kind = "pulse"
	end
	local out = { Kind = kind }
	local shape = Proxy({ S = 0 }, function(v)
		local n = math.floor(v.S + 0.5)
		fab.Size = UDim2.fromOffset(0, 46 + n * 2)
		pad.PaddingLeft, pad.PaddingRight = UDim.new(0, 8 + n), UDim.new(0, 18 + n)
	end)
	local zoom = Extra.EvenScale(holder, 30, 1)
	local ring = New("Frame", { AnchorPoint = Vector2.new(0.5, 0.5), BackgroundTransparency = 1, Visible = false, ZIndex = 19, Parent = gui })
	NonInteract(ring)
	Corner(ring, "full")
	local line = New("UIStroke", { Thickness = 2, Color = WHITE, Transparency = 1, Parent = ring })
	Palette.Paint(New("UIGradient", { Rotation = 20, Parent = line }), 0.3)
	local turn = 0
	local HIT = { 34, 1 }
	function out.Down(on)
		if kind == "none" then return end
		Spring(shape, { S = on and -3 or 0 }, on and Presets.Fast or Presets.Bouncy)
		Spring(zoom, { Scale = on and 0.86 or 1 }, on and Presets.Fast or Presets.Pop)
	end
	local function pulse(open, mine)
		local a, s, g = fab.AbsolutePosition, fab.AbsoluteSize, gui.AbsolutePosition
		local near, far = UDim2.fromOffset(s.X, s.Y), UDim2.fromOffset(s.X + 48, s.Y + 48)
		ring.Position = UDim2.fromOffset(a.X - g.X + s.X / 2, a.Y - g.Y + s.Y / 2)
		ring.Visible = true
		Snap(ring, { Size = open and near or far })
		Snap(line, { Transparency = open and 0.1 or 1 })
		Spring(ring, { Size = open and far or near }, Presets.Glide)
		local function leave()
			Spring(line, { Transparency = 1 }, open and Presets.Gentle or Presets.Smooth, function()
				if turn == mine then ring.Visible = false end
			end)
		end
		if open then
			leave()
		else
			Spring(line, { Transparency = 0.1 }, Presets.Snappy)
			Delay(0.16, function() if turn == mine then leave() end end)
		end
	end
	function out.Kick(open)
		if kind == "none" or Settings.ReduceMotion then return end
		turn = turn + 1
		local mine, way = turn, open and 1 or -1
		if kind == "pulse" then pulse(open, mine) end
		Spring(shape, { S = 3 }, HIT)
		Spring(zoom, { Scale = 1.14 }, HIT)
		Spring(rim, { Transparency = 0 }, Presets.Fast)
		if kind == "spin" then
			Snap(holder, { Rotation = -360 * way })
			Spring(holder, { Rotation = 0 }, Presets.Smooth)
		elseif kind == "pulse" then
			Spring(holder, { Rotation = 14 * way }, HIT)
		end
		Delay(0.09, function()
			if turn ~= mine or not fab.Parent then return end
			Spring(shape, { S = 0 }, Presets.Bouncy)
			Spring(zoom, { Scale = 1 }, Presets.Pop)
			Spring(rim, { Transparency = 0.25 }, Presets.Gentle)
			if kind == "pulse" then Spring(holder, { Rotation = 0 }, Presets.Bouncy) end
			twinkle()
		end)
	end
	return out
end

function Extra.StartRule(o)
	local pick = o.Credit
	local place = type(pick) == "string" and string.lower(pick) or nil
	local good = place == "below" or place == "card" or place == "both"
	local real = Extra.Tally(Extra.Maker .. Extra.Site) == 1558715
	if good and real and o.Intro ~= false then return place end
	local why, fix
	if not real then
		why, fix = "The Nyx credit was changed in this copy of the library.", "Get the real one at github.com/tazasa/nyx-ui."
	elseif good then
		why, fix = "The startup animation can't be skipped.", "Take `Intro = false` out of `CreateWindow`."
	else
		why = pick == nil and "`Credit` is missing." or "`Credit = " .. tostring(pick) .. "` isn't one of the choices."
		fix = "Add `Credit = \"Below\"`, `\"Card\"` or `\"Both\"` to `CreateWindow`"
			.. (o.Intro == false and ", and take out `Intro = false`." or ".")
	end
	Library:Notify({ Title = "This menu didn't open", Content = why .. " " .. fix, Type = "error", Duration = 20 })
	error("the menu didn't open. " .. (why .. " " .. fix):gsub("`", ""), 0)
end

local WindowAPI = {}
WindowAPI.__index = WindowAPI

function WindowAPI:GetPerformance() return Settings.Performance end

function WindowAPI:SetPerformance(choice, quiet)
	local word = Extra.PerfWord(choice)
	if not word then
		Report("SetPerformance", "it should be \"High\" or \"Low\", not " .. tostring(choice))
		return false
	end
	local perf = self._perf
	perf.Saved = word
	pcall(function()
		Extra.MakeFolder()
		writefile(perf.Path, word)
	end)
	local changed = Extra.Tone(word)
	for _, w in ipairs(Library.Windows) do
		w._perf.Saved = word
		for _, row in ipairs(w._perf.Rows) do row:Set(word, true) end
	end
	if type(perf.Options.OnChange) == "function" then Spawn(perf.Options.OnChange, word) end
	if changed and quiet ~= true then
		Library:Notify({
			Title = word .. " performance", Icon = word == "Low" and "feather" or "wand-2", Duration = 6,
			Content = word == "Low" and "The effects are off now. The simple look is complete the next time you start the script."
				or "The animations are back. The full look returns the next time you start the script.",
		})
	end
	return true
end

function WindowAPI:_conn(c)
	self._maid[#self._maid + 1] = c
	return c
end

function Library:CheckVersion(rule)
	while Extra.Stopped do coroutine.yield() end
	local o = type(rule) == "table" and rule or {}
	local gate = Extra.GateSetup(nil, o, nil, nil)
	if not gate then return false end
	gate.Alone = true
	Extra.GateFirst(gate, o.Title or "Nyx")
	return gate.Tell == nil
end

function Library:CreateWindow(o)
	while Extra.Stopped do coroutine.yield() end
	o = type(o) == "table" and o or {}
	local place = Extra.StartRule(o)
	Library:Configure(o)

	local title = o.Title or "Nyx"
	if Library.ConfigFolder == "NyxUI" then
		local id = o.SaveId
		if id ~= nil and (type(id) ~= "string" and type(id) ~= "number" or id == "") then
			Report("CreateWindow", "SaveId needs some text, like \"yourname-myhub\". Using the title instead")
			id = nil
		end
		Library.ConfigFolder = "NyxUI/" .. Extra.ScriptFolder(id or title)
	end
	local ks = type(o.KeySystem) == "table" and o.KeySystem or nil
	if ks then Extra.KeyEntries(ks) end
	local perf = Extra.PerfSetup(o.Performance)
	local log = Extra.LogSetup(o.PlayerLog, ks)
	if ks then Extra.TrialSetup(ks, log) end
	if ks then Extra.KeySyncSetup(ks, log) end
	local gate = Extra.GateSetup(o.Version, o.VersionGate, log, ks)
	if gate and (gate.File or gate.Down or not log or log.Server ~= gate.Server) then Extra.GateFirst(gate, title) end
	local gated = ks ~= nil and (ks.Required ~= false or ks.Prompt ~= false)
	local pre
	local function precheck()
		if pre then return pre end
		local p = { done = false, at = os.clock(), trial = false, say = nil, sure = false, saved = false }
		pre = p
		Spawn(function()
			local ok, key, good = pcall(function()
				if Extra.KeyAllowed(ks) then return nil, true end
				local saved = readSavedKey(ks)
				if saved ~= nil then
					p.saved = true
					local works, say, wrong = CheckKey(ks, saved)
					p.say, p.sure = say, wrong
					if Extra.KeyBans[ks] or works or wrong then Extra.KeyBanNote(ks, Extra.KeyBans[ks] ~= nil) end
					if works or Extra.KeyBans[ks] then return saved, works == true end
				end
				local open = Extra.KeyKeyless(ks)
				if open or Extra.KeyBans[ks] then Extra.KeyBanNote(ks, not open) end
				if Extra.Trials[ks] and not open and not Extra.KeyBans[ks] then
					p.trial = Extra.TrialAsk(ks)
					if Extra.KeyBans[ks] or Extra.Trials[ks].State ~= "down" then Extra.KeyBanNote(ks, Extra.KeyBans[ks] ~= nil) end
					if p.trial then return nil, true end
				end
				return not open and saved or nil, open
			end)
			p.key, p.good, p.done = ok and key or nil, ok and good or false, true
		end)
		return p
	end
	if log then
		Extra.LogFirst(log, ks ~= nil, ks and precheck)
	elseif ks and Extra.KeyBanNote(ks) and coroutine.isyieldable() then
		local p = precheck()
		Extra.Looking = true
		while not p.done and os.clock() - p.at < 6 do task.wait() end
		Extra.Looking = false
	end
	local ban = log and log.Blocked and log or ks and Extra.KeyBans[ks] or nil
	if ban then
		Extra.StopAll(ban, title, nil)
		while true do coroutine.yield() end
	end
	local subtitle = o.Subtitle
	local size = o.Size
	if typeof(size) == "UDim2" then size = Vector2.new(size.X.Offset, size.Y.Offset) end
	if typeof(size) ~= "Vector2" or size.X < 200 or size.Y < 200 then size = Vector2.new(720, 480) end
	local toggleKey = asKey(o.ToggleKey)
	if typeof(toggleKey) ~= "EnumItem" or toggleKey.Name == "MouseButton1" then toggleKey = Enum.KeyCode.RightShift end
	local fabMode = o.ToggleButton or "Auto"
	local fabAlways = fabMode == "Always" or (fabMode == "Auto" and Handheld())

	local win = setmetatable({
		Tabs = {}, Visible = false, Current = nil, _maid = {}, _spots = {}, _premium = {}, Title = title, ToggleKey = toggleKey,
		_index = {}, _binds = {}, _overlays = {}, _planHooks = {}, _starts = {}, _loading = false,
	}, WindowAPI)
	win.KeySystem = ks
	win.KeyValid, win.KeyFree, win.KeyInfo = false, false, nil
	if ks then
		if not log then Extra.AppealLink(ks.Appeal, "KeySystem") end
		if not (ks.Check or ks.Keys or ks.Key or ks.Service or ks.Services or ks.Allow) then
			Report("KeySystem", "there's nothing to check keys with. Add Service, Check or Keys")
		end
	end
	win._log = log
	win._perf, win._choosing = perf, perf.Ask
	win.Banned, win._asking, win._previewing, win._cover = false, false, false, nil
	win._trial, win._timePill = nil, nil
	win._keyTime, win._keyTimeLoop, win._keyOver = ks and Extra.KeyTimeSetup(ks.ShowTime) or nil, nil, nil
	win._sync, win._syncLoop, win._syncing, win._timeRow = ks and Extra.KeySyncs[ks] or nil, nil, false, false
	win._recheck, win._pollLoop, win._pollNow, win._pollTold, win._polling, win._keyFrom = ks and Extra.KeyPollSetup(ks.Recheck) or nil, nil, false, nil, false, nil
	win._skippable = ks ~= nil and ks.Required == false
	win._gated = gated
	local games = type(o.Games) == "table" and o.Games or nil
	local gameIds, gameNames = {}, {}
	if games then
		gameIds, gameNames = gameList(games)
		if #gameIds == 0 then Report("CreateWindow", "Games has no place ids in it, so every game is allowed") end
	elseif o.Games ~= nil then
		Report("CreateWindow", "Games needs a table of place ids")
	end
	win.GameSupported = #gameIds == 0 or inGame(gameIds)
	win._blocked = not win.GameSupported
	if win._blocked then Spawn(fetchPlaceName) end

	local gui = New("ScreenGui", {
		Name = HttpService:GenerateGUID(false), ResetOnSpawn = false, DisplayOrder = 100,
		ZIndexBehavior = Enum.ZIndexBehavior.Sibling,
	})
	Mount(gui)
	win.Gui = gui
	Extra.Signs[gui] = { Seen = 0, Hurt = false, Tag = nil, Fade = nil, Count = 0 }

	local camera = workspace.CurrentCamera
	local function screen()
		local s = gui.AbsoluteSize
		if s.X < 10 then s = camera and camera.ViewportSize or Vector2.new(1280, 720) end
		return s
	end
	local hand = Handheld()
	local fill = o.ScreenFill
	if type(fill) == "number" then fill = { fill, fill } end
	if type(fill) == "table" then
		fill = { math.clamp(tonumber(fill.X or fill[1]) or 0.9, 0.3, 1), math.clamp(tonumber(fill.Y or fill[2] or fill[1]) or 0.9, 0.3, 1) }
	else
		fill = hand and { 0.8, 0.82 } or { 0.9, 0.9 }
	end
	win._fill = fill
	local function room()
		local s = screen()
		return math.min(s.X * fill[1], s.X - 12), math.min(s.Y * fill[2], s.Y - 12)
	end
	local floor0 = hand and 0.75 or 0.85
	local bx, by = room()
	local W = math.floor(math.min(size.X, math.max(bx / floor0, 340)))
	local H = math.floor(math.min(size.Y, math.max(by / floor0, 260)))
	local mini = W < 540
	local RAIL_W = mini and 60 or ((IS_TOUCH or W < 680) and 144 or 172)
	local PAGE_W = W - (RAIL_W + 34)
	local single = (W - RAIL_W - 34) < 470
	local compactHeader = W < 600
	local function fit()
		local rx, ry = room()
		return math.min(1, rx / W, ry / H)
	end

	local root = New("Frame", {
		Name = "Window", AnchorPoint = Vector2.new(0.5, 0.5), Position = UDim2.fromScale(0.5, 0.5),
		Size = UDim2.fromOffset(W, H), BackgroundTransparency = 1, Visible = false, Parent = gui,
	})
	local scale = New("UIScale", { Scale = fit(), Parent = root })
	win._scale, win._fit = scale, fit

	local shadow = New("Frame", {
		AnchorPoint = Vector2.new(0.5, 0.5), Position = UDim2.new(0.5, 0, 0.5, 5), Size = UDim2.new(1, 28, 1, 28),
		BackgroundTransparency = 1, ZIndex = 0, Parent = root,
	})
	NonInteract(shadow)
	for i = 1, Settings.Performance == "Low" and 0 or 7 do
		local inset = i * 2
		local f = New("Frame", {
			AnchorPoint = Vector2.new(0.5, 0.5), Position = UDim2.fromScale(0.5, 0.5),
			Size = UDim2.new(1, -2 * inset, 1, -2 * inset), BackgroundColor3 = BLACK, BackgroundTransparency = 0.972, Parent = shadow,
		})
		NonInteract(f)
		Corner(f, 16 + (14 - inset))
	end
	local shadowFade = GroupFade({ shadow })
	shadowFade.A = 1

	local body = New("Frame", {
		Name = "Body", Size = UDim2.fromScale(1, 1), ZIndex = 1, Bind = { BackgroundColor3 = "Background" }, Parent = root,
	})
	local winFade = GroupFade({ body }, { Visible = true })
	Corner(body, 16)

	local backdrop = New("Frame", { Name = "Backdrop", Size = UDim2.fromScale(1, 1), BackgroundColor3 = WHITE, Parent = body })
	NonInteract(backdrop)
	Corner(backdrop, 16)
	local backdropG = New("UIGradient", { Parent = backdrop })
	local aurora = New("CanvasGroup", { Size = UDim2.fromScale(1, 1), BackgroundTransparency = 1, Parent = body })
	NonInteract(aurora)
	Corner(aurora, 16)
	local blobA, fadeA = Glow(aurora, 600, function() return Palette.Show.G1 end, 0.26, 20)
	local blobB, fadeB = Glow(aurora, 520, function() return Palette.Show.G2 end, 0.18, 18)
	local blobC, fadeC = Glow(aurora, 460, function() return Palette.Show.G3 end, 0.10, 16)
	local vignette = New("Frame", { Size = UDim2.fromScale(1, 1), BackgroundColor3 = BLACK, Parent = aurora })
	New("UIGradient", { Rotation = 90, Transparency = NumberSequence.new({ nkp(0, 1), nkp(0.55, 1), nkp(1, 0.55) }), Parent = vignette })
	Palette.Watch(backdropG, function(show)
		backdropG.Color = ColorSequence.new({ ckp(0, show.X), ckp(0.5, show.Y), ckp(1, show.Z) })
		backdropG.Rotation = show.R
		vignette.BackgroundTransparency = 1 - show.V
		for blob, tone in pairs({ [blobA] = show.G1, [blobB] = show.G2, [blobC] = show.G3 }) do
			for _, f in ipairs(blob:GetChildren()) do
				if f:IsA("Frame") then f.BackgroundColor3 = tone end
			end
		end
		for _, fade in ipairs({ fadeA, fadeB, fadeC }) do
			if fade.A ~= 1 - show.P then fade.A = 1 - show.P end
		end
	end)

	local rimFrame = New("Frame", { Size = UDim2.fromScale(1, 1), BackgroundTransparency = 1, ZIndex = 5, Parent = root })
	NonInteract(rimFrame)
	Corner(rimFrame, 16)
	local rimStroke = Rim(rimFrame, 0.72, 0.93, 1)

	local cometFrame = New("Frame", { Size = UDim2.fromScale(1, 1), BackgroundTransparency = 1, ZIndex = 6, Parent = root })
	NonInteract(cometFrame)
	Corner(cometFrame, 16)
	local cometStroke = New("UIStroke", { Thickness = 1.25, Color = WHITE, Transparency = 1, Parent = cometFrame })
	local cometG = New("UIGradient", {
		Transparency = NumberSequence.new({ nkp(0, 0.3), nkp(0.1, 0.7), nkp(0.25, 1), nkp(0.75, 1), nkp(0.9, 0.7), nkp(1, 0.3) }),
		Parent = cometStroke,
	})
	Palette.Paint(cometG, nil, nil, true)

	local header = New("Frame", { Size = UDim2.new(1, 0, 0, 58), BackgroundTransparency = 1, Parent = body })

	local logoHolder = New("Frame", {
		AnchorPoint = Vector2.new(0.5, 0.5), Size = UDim2.fromOffset(32, 32), Position = UDim2.fromOffset(34, 29), BackgroundTransparency = 1, Parent = header,
	})
	local logoScale = Extra.EvenScale(logoHolder, 32, 0.5)
	local headerLogo = Logo(logoHolder, 32, o.Icon)
	headerLogo:Set(0)

	local po = (type(o.Plan) == "table" and o.Plan) or (type(o.Plan) == "string" and { Current = o.Plan }) or nil
	if po then
		win._planOpts = po
		win._plans = PlanList(po)
		local i = findPlan(win._plans, po.Current)
		if po.Current ~= nil and not i then
			Report("Plan", "no plan named '" .. tostring(po.Current) .. "', showing " .. win._plans[1].Name)
		end
		win.Plan = win._plans[i or 1].Name
	end

	local exName = Library.Executor.Name
	local slideBadge = function() end
	local keyBtn = ks and ks.Button ~= false and Extra.KeyButton(win, header, ks, not compactHeader, function(wide, quick) slideBadge(wide, quick) end) or nil
	if keyBtn then keyBtn.Set(ks.Button) end
	win._bars, win._barRows, win._introDone, win._subOff, win._canTime, win._keyButton = Extra.TopBar(o.TopBar, nil, o.Version), {}, false, false, false, keyBtn ~= nil
	local top = {
		Options = o, Width = W, Height = H, Header = header, Body = body, KeyBtn = keyBtn, Keys = ks, Plan = po, Button = nil, CloseBtn = nil, MinBtn = nil, Badge = nil, BadgeName = nil, BadgePad = nil,
		TitleRow = nil, TitleLabel = nil, TitleCap = nil, Sub = nil, Tag = nil, TagText = nil, PlanPill = nil, PillFade = nil, Search = nil,
	}
	local fits
	fits, slideBadge = Extra.TopRun(win, top)

	local titleRow = New("Frame", {
		Size = UDim2.new(1, -(62 + fits.Reserve), 0, 20), Position = UDim2.fromOffset(62, 10), BackgroundTransparency = 1, Parent = header,
	})
	top.TitleRow = titleRow
	List(titleRow, 8, true).VerticalAlignment = Enum.VerticalAlignment.Center
	local titleLbl = New("TextLabel", {
		Text = title, FontFace = Fonts.Heavy, TextSize = compactHeader and 16 or 18, TextXAlignment = Enum.TextXAlignment.Left,
		TextTruncate = Enum.TextTruncate.AtEnd, AutomaticSize = Enum.AutomaticSize.X, Size = UDim2.fromOffset(0, 20),
		LayoutOrder = 1, Parent = titleRow,
	})
	top.TitleLabel, top.TitleCap = titleLbl, New("UISizeConstraint", { MaxSize = Vector2.new(fits.Room, 20), Parent = titleLbl })
	Clip(titleLbl, fits.Room)
	local titleReveal = Extra.Wipe(New("UIGradient", { Parent = titleLbl }), -0.6)
	Extra.Words(titleLbl, "Title", "Text")
	local subLbl = New("TextLabel", {
		Text = subtitle or "", TextSize = 12, TextXAlignment = Enum.TextXAlignment.Left, TextTruncate = Enum.TextTruncate.AtEnd,
		Size = UDim2.new(1, -(62 + fits.Reserve), 0, 14), Position = UDim2.fromOffset(62, 31), TextTransparency = 1,
		Bind = { TextColor3 = "SubText" }, Parent = header,
	})
	Extra.Words(subLbl, "Subtitle", "Text")

	local verPill = New("Frame", {
		AutomaticSize = Enum.AutomaticSize.X, Size = UDim2.fromOffset(0, 16), LayoutOrder = 2, Visible = fits.Tag,
		Bind = { BackgroundColor3 = "Element" }, Parent = titleRow,
	})
	Corner(verPill, "full")
	Pad(verPill, 6, 0, 6, 0)
	local verStroke = New("UIStroke", { Thickness = 1, Transparency = 0.55, Parent = verPill })
	local verText = New("TextLabel", {
		Text = win._bars.Tag or "", FontFace = Fonts.Mono, TextSize = 10, AutomaticSize = Enum.AutomaticSize.X,
		Size = UDim2.fromScale(0, 1), Parent = verPill,
	})
	react(verPill, function()
		verStroke.Color = Theme.Accent
		Snap(verText, { TextColor3 = Theme.Accent:Lerp(WHITE, 0.4) })
	end)
	Extra.Words(verText, "Badges", "Text").Flat = true

	local planPill, planIcon, planText, paintPlan
	if po then
		planPill = New("TextButton", {
			Text = "", AutomaticSize = Enum.AutomaticSize.X, Size = UDim2.fromOffset(0, 18), LayoutOrder = 3,
			BackgroundTransparency = 0.84, BackgroundColor3 = WHITE, Parent = titleRow,
		})
		Corner(planPill, "full")
		Pad(planPill, 6, 0, 8, 0)
		local planStroke = New("UIStroke", { Thickness = 1, Transparency = 0.45, ApplyStrokeMode = Enum.ApplyStrokeMode.Border, Parent = planPill })
		List(planPill, 4, true).VerticalAlignment = Enum.VerticalAlignment.Center
		local first = win._plans[findPlan(win._plans, win.Plan)]
		planIcon = DrawIcon(planPill, first.Icon, 11, WHITE)
		planIcon.Holder.LayoutOrder = 1
		planText = New("TextLabel", {
			Text = string.upper(first.Name), FontFace = Fonts.Bold, TextSize = 10, AutomaticSize = Enum.AutomaticSize.X,
			Size = UDim2.fromScale(0, 1), LayoutOrder = 2, Parent = planPill,
		})
		function paintPlan()
			local p = win._plans[findPlan(win._plans, win.Plan) or 1]
			local c = resolveColor(p.Color)
			planPill.BackgroundColor3 = c
			planStroke.Color = c
			planIcon:Paint(c:Lerp(WHITE, 0.3))
			planText.TextColor3 = c:Lerp(WHITE, 0.45)
		end
		react(planPill, paintPlan)
		OnHover(planPill, function()
			Spring(planPill, { BackgroundTransparency = 0.72 }, Presets.Smooth)
			Spring(planStroke, { Transparency = 0.1 }, Presets.Smooth)
		end, function()
			Spring(planPill, { BackgroundTransparency = 0.84 }, Presets.Gentle)
			Spring(planStroke, { Transparency = 0.45 }, Presets.Gentle)
		end)
		planPill.MouseButton1Click:Connect(Tap(Guard(function() win:OpenPlans() end)))
	end
	local pillFade = GroupFade({ verPill, planPill })
	pillFade.A = 1
	top.Sub, top.Tag, top.TagText, top.PlanPill, top.PillFade = subLbl, verPill, verText, planPill, pillFade
	if ks then win._timePill = Extra.TimePill(win, titleRow, header, subLbl) end

	if not subtitle then
		Spawn(function()
			local name = fetchPlaceName() or (RunService:IsStudio() and "Roblox Studio" or "Roblox")
			if not win.Destroyed and subLbl.Text == "" then subLbl.Text = name end
		end)
	end

	local function headerButton(xOff, hoverKey, iconName)
		local b = New("TextButton", {
			Text = "", Size = UDim2.fromOffset(30, 30), AnchorPoint = Vector2.new(1, 0), Position = UDim2.new(1, xOff, 0, 14),
			Bind = { BackgroundColor3 = "Element" }, Parent = header,
		})
		Corner(b, "full")
		Shade(b, 0.18)
		local r = Rim(b, 0.75, 0.94, RIM_IDLE)
		local sc = New("UIScale", { Parent = b })
		local ic = DrawIcon(b, iconName, 14, Theme.SubText)
		ic.Holder.AnchorPoint = Vector2.new(0.5, 0.5)
		ic.Holder.Position = UDim2.fromScale(0.5, 0.5)
		local icC = Proxy({ C = Theme.SubText }, function(v) ic:Paint(v.C) end)
		react(b, function() Snap(icC, { C = Theme.SubText }) end)
		OnHover(b, function()
			Spring(b, { BackgroundColor3 = Theme[hoverKey] }, Presets.Smooth)
			Spring(icC, { C = WHITE }, Presets.Smooth)
			Spring(r, { Transparency = 0 }, Presets.Smooth)
			Spring(sc, { Scale = 1.1 }, Presets.Bouncy)
		end, function()
			Spring(b, { BackgroundColor3 = Theme.Element }, Presets.Gentle)
			Spring(icC, { C = Theme.SubText }, Presets.Gentle)
			Spring(r, { Transparency = RIM_IDLE }, Presets.Gentle)
			Spring(sc, { Scale = 1 }, Presets.Bouncy)
		end)
		b.MouseButton1Down:Connect(Guard(function() Spring(sc, { Scale = 0.9 }, Presets.Fast) end))
		b.MouseButton1Up:Connect(Guard(function() Spring(sc, { Scale = 1 }, Presets.Bouncy) end))
		return b, ic
	end
	local closeBtn = headerButton(-16, "Danger", "x")
	local minBtn = headerButton(-54, "Hover", "minus")
	top.Button, top.CloseBtn, top.MinBtn = headerButton, closeBtn, minBtn

	win.ExecutorChecks, win._needs = ExecutorChecks(o.Requires)
	win.ExecutorSupport = ExecutorSupport(o.ExecutorSupport, win.ExecutorChecks, win._needs)
	win._barred = Extra.Barred(win, o.BlockUnsupported)
	win.Blocked = win._barred ~= nil
	win._blocked = win._blocked or win.Blocked
	win._typing = o.SliderTyping == true
	win._offOnClose = o.OffOnClose ~= false
	win._runDefaults = o.RunDefaults == true
	win._keepOpen = o.DropdownKeepOpen == true
	win._shared = o.SharedKeys ~= false
	win._dropSearch = o.DropdownSearch
	if keyBtn then keyBtn.Refresh(true) end
	local badge = New("TextButton", {
		Text = "", AutomaticSize = Enum.AutomaticSize.X, Size = UDim2.fromOffset(0, 26), AnchorPoint = Vector2.new(1, 0),
		Position = UDim2.new(1, -96, 0, 16), BackgroundTransparency = 0.2,
		Bind = { BackgroundColor3 = "Element" }, Parent = header,
	})
	Corner(badge, "full")
	Rim(badge, 0.8, 0.95, 0)
	top.Badge, top.BadgePad = badge, Pad(badge, 10, 0, 12, 0)
	local badgeLay = List(badge, 7, true)
	badgeLay.VerticalAlignment = Enum.VerticalAlignment.Center
	local badgeDot = New("Frame", { Size = UDim2.fromOffset(7, 7), LayoutOrder = 1, Parent = badge })
	Corner(badgeDot, "full")
	local dotRing = New("UIStroke", { Thickness = 2.5, Transparency = 0.75, Parent = badgeDot })
	top.BadgeName = New("TextLabel", {
		Text = exName, FontFace = Fonts.Medium, TextSize = 12, AutomaticSize = Enum.AutomaticSize.X,
		Size = UDim2.new(0, 0, 1, 0), LayoutOrder = 2, Parent = badge,
	})
	Extra.Words(top.BadgeName, "Badges", "Text")
	react(badge, function()
		local c = Theme[SUPPORT[win.ExecutorSupport].Color]
		badgeDot.BackgroundColor3 = c
		dotRing.Color = c
	end)
	OnHover(badge, function()
		Spring(badge, { BackgroundColor3 = Theme.Hover, BackgroundTransparency = 0 }, Presets.Smooth)
	end, function()
		Spring(badge, { BackgroundColor3 = Theme.Element, BackgroundTransparency = 0.2 }, Presets.Gentle)
	end)
	badge.MouseButton1Click:Connect(Tap(Guard(function() win:OpenExecutorInfo() end)))

	local TAB_H, TAB_GAP = 36, 4
	local TAB_TOP = mini and 12 or 34

	local rail = New("Frame", {
		Position = UDim2.fromOffset(12, 60), Size = UDim2.new(0, RAIL_W, 1, -72), BackgroundTransparency = 0.3,
		Bind = { BackgroundColor3 = "Surface" }, Parent = body,
	})
	Corner(rail, 14)
	Shade(rail, 0.25)
	Rim(rail, 0.8, 0.95, 0)
	Extra.Words(New("TextLabel", {
		Text = "NAVIGATION", FontFace = Fonts.Bold, TextSize = 10, Size = UDim2.new(1, -32, 0, 14), Position = UDim2.fromOffset(18, 12),
		TextXAlignment = Enum.TextXAlignment.Left, Visible = not mini, Bind = { TextColor3 = "Muted" }, Parent = rail,
	}), "Navigation", "Text")
	local tabArea = New("ScrollingFrame", {
		Size = UDim2.new(1, 0, 1, -70), BackgroundTransparency = 1, ScrollBarThickness = 0, CanvasSize = UDim2.new(),
		AutomaticCanvasSize = Enum.AutomaticSize.Y, ScrollingDirection = Enum.ScrollingDirection.Y, Parent = rail,
	})

	local pill = New("Frame", {
		Visible = false, Position = UDim2.fromOffset(8, TAB_TOP), Size = UDim2.new(1, -16, 0, TAB_H),
		BackgroundColor3 = WHITE, BackgroundTransparency = 0.86, Parent = tabArea,
	})
	Corner(pill, 10)
	AccentGradient(pill, 0)
	local pillGlow = Glow(pill, 150, "Accent", 0.14, 10)
	pillGlow.Position = UDim2.new(0, 10, 0.5, 0)
	local pillStroke = New("UIStroke", { Thickness = 1, Color = WHITE, Parent = pill })
	local pillStrokeG = New("UIGradient", { Transparency = NumberSequence.new({ nkp(0, 0.45), nkp(1, 0.9) }), Parent = pillStroke })
	Palette.Paint(pillStrokeG, 0.3)
	local notch = New("Frame", {
		Size = UDim2.new(0, 3, 0.48, 0), AnchorPoint = Vector2.new(0, 0.5), Position = UDim2.new(0, 0, 0.5, 0),
		BackgroundColor3 = WHITE, Parent = pill,
	})
	Corner(notch, "full")
	AccentGradient(notch, 90)

	local pillP = Proxy({ Top = TAB_TOP, Bottom = TAB_TOP + TAB_H }, function(v)
		pill.Position = UDim2.fromOffset(8, v.Top)
		pill.Size = UDim2.new(1, -16, 0, math.max(v.Bottom - v.Top, 8))
	end)

	local chip = New("Frame", {
		AnchorPoint = Vector2.new(0.5, 1), Position = UDim2.new(0.5, 0, 1, -8), Size = UDim2.new(1, -16, 0, 54),
		Bind = { BackgroundColor3 = "Element" }, Parent = rail,
	})
	Corner(chip, 12)
	Shade(chip, 0.18)
	Rim(chip, 0.8, 0.95, 0)
	local AV = mini and 36 or 40
	local avatarBack = New("Frame", {
		Size = UDim2.fromOffset(AV, AV), AnchorPoint = Vector2.new(mini and 0.5 or 0, 0.5),
		Position = mini and UDim2.fromScale(0.5, 0.5) or UDim2.new(0, 7, 0.5, 0), BackgroundColor3 = WHITE, Parent = chip,
	})
	Corner(avatarBack, 11)
	local backG = New("UIGradient", { Rotation = 90, Parent = avatarBack })
	react(backG, function()
		backG.Color = ColorSequence.new(Theme.Accent:Lerp(Theme.Hover, 0.25):Lerp(WHITE, 0.08), Theme.Hover)
	end)
	New("ImageLabel", {
		Size = UDim2.fromScale(1, 1), BackgroundTransparency = 1, ScaleType = Enum.ScaleType.Crop,
		Image = LocalPlayer and ("rbxthumb://type=AvatarHeadShot&id=" .. LocalPlayer.UserId .. "&w=150&h=150") or "",
		Parent = avatarBack,
	})
	local ring = New("UIStroke", { Thickness = 1.5, Color = WHITE, Parent = avatarBack })
	local ringG = New("UIGradient", { Rotation = 45, Parent = ring })
	Palette.Paint(ringG, 0.3)
	local online = New("Frame", {
		Size = UDim2.fromOffset(10, 10), AnchorPoint = Vector2.new(0.5, 0.5), Position = UDim2.new(1, -1, 1, -1),
		Bind = { BackgroundColor3 = "Success" }, Parent = avatarBack,
	})
	Corner(online, "full")
	New("UIStroke", { Thickness = 2, Bind = { Color = "Element" }, Parent = online })
	if not mini then
		Extra.Words(New("TextLabel", {
			Text = LocalPlayer and LocalPlayer.DisplayName or "Player", FontFace = Fonts.Bold, TextSize = 13,
			TextXAlignment = Enum.TextXAlignment.Left, TextTruncate = Enum.TextTruncate.AtEnd,
			Size = UDim2.new(1, -62, 0, 16), Position = UDim2.fromOffset(AV + 16, 10), Parent = chip,
		}), "Profile", "Text")
		Extra.Words(New("TextLabel", {
			Text = LocalPlayer and ("@" .. LocalPlayer.Name) or "", TextSize = 11, TextXAlignment = Enum.TextXAlignment.Left,
			TextTruncate = Enum.TextTruncate.AtEnd, Size = UDim2.new(1, -62, 0, 13), Position = UDim2.fromOffset(AV + 16, 28),
			Bind = { TextColor3 = "SubText" }, Parent = chip,
		}), "Profile", "Text", nil, "Text")
	end

	local content = New("Frame", {
		Position = UDim2.fromOffset(RAIL_W + 22, 60), Size = UDim2.new(1, -(RAIL_W + 34), 1, -72), BackgroundTransparency = 0.3,
		Bind = { BackgroundColor3 = "Surface" }, Parent = body,
	})
	Corner(content, 14)
	Shade(content, 0.25)
	Rim(content, 0.8, 0.95, 0)

	local pageTitle = New("TextLabel", {
		Text = "", FontFace = Fonts.Heavy, TextSize = 21, TextXAlignment = Enum.TextXAlignment.Left,
		TextTruncate = Enum.TextTruncate.AtEnd, Size = UDim2.new(1, -40, 0, 24), Position = UDim2.fromOffset(20, 13), Parent = content,
	})
	local pageReveal = Extra.Wipe(New("UIGradient", { Parent = pageTitle }), 1)
	local pageInk = Extra.Words(pageTitle, "Pages", "Text")
	local pageDesc = New("TextLabel", {
		Text = "", TextSize = 13, TextXAlignment = Enum.TextXAlignment.Left, TextTruncate = Enum.TextTruncate.AtEnd,
		Size = UDim2.new(1, -40, 0, 16), Position = UDim2.fromOffset(20, 38), Bind = { TextColor3 = "SubText" }, Parent = content,
	})
	local descInk = Extra.Words(pageDesc, "Descriptions", "Description")
	local ribbon = New("Frame", { Size = UDim2.new(1, -40, 0, 1), Position = UDim2.fromOffset(20, 64), BackgroundColor3 = WHITE, Parent = content })
	local ribbonG = New("UIGradient", { Transparency = NumberSequence.new({ nkp(0, 0.25), nkp(0.5, 0.8), nkp(1, 1) }), Parent = ribbon })
	Palette.Paint(ribbonG)

	local pages = New("Frame", {
		Position = UDim2.fromOffset(0, 72), Size = UDim2.new(1, 0, 1, -72), BackgroundTransparency = 1, ClipsDescendants = true,
		Parent = content,
	})
	top.Search = { content = content, pageTitle = pageTitle, pageDesc = pageDesc, top = fits.Seek }
	Extra.Search(win, top.Search)
	if o.Search == false then win._search.set(false, true) end
	win._layTop(true)

	local sheenBox = New("Frame", {
		Size = UDim2.fromScale(1, 1), BackgroundTransparency = 1, ClipsDescendants = true, Visible = false, ZIndex = 40, Parent = body,
	})
	NonInteract(sheenBox)
	local sheen = Glow(sheenBox, 620, function() return Theme.Accent:Lerp(WHITE, 0.3) end, 0.014, 12)
	local sheenFade = GroupFade({ sheen })
	sheenFade.A = 1

	local fabGlow = Glow(gui, 170, "Accent", 0.22, 12, true)
	fabGlow.ZIndex = 19
	fabGlow.GroupTransparency = 1
	fabGlow.Visible = false

	local whole = Extra.WholeScreen(gui, screen)
	local fabPos, fabAt = UDim2.new(0.5, 0, 0, 33), nil
	local fabShown = false
	local function fabHiddenPos() return UDim2.new(fabPos.X.Scale, fabPos.X.Offset, 0, -200) end

	local fab = New("TextButton", {
		Text = "", AutomaticSize = Enum.AutomaticSize.X, Size = UDim2.fromOffset(0, 46), AnchorPoint = Vector2.new(0.5, 0.5),
		Position = fabHiddenPos(), BackgroundTransparency = 0.04, ZIndex = 20, Bind = { BackgroundColor3 = "Background" }, Parent = gui,
	})
	Corner(fab, "full")
	Shade(fab, 0.3)
	local fabRim = New("UIStroke", { Thickness = 1.2, Color = WHITE, Transparency = 0.25, ApplyStrokeMode = Enum.ApplyStrokeMode.Border, Parent = fab })
	local fabRimG = New("UIGradient", {
		Rotation = 15, Transparency = NumberSequence.new({ nkp(0, 0.1), nkp(0.5, 0.75), nkp(1, 0.2) }), Parent = fabRim,
	})
	Palette.Paint(fabRimG, 0.25)
	local fabPad = Pad(fab, 8, 0, 18, 0)
	List(fab, 10, true).VerticalAlignment = Enum.VerticalAlignment.Center
	local fabLogoHolder = New("Frame", { Size = UDim2.fromOffset(30, 30), BackgroundTransparency = 1, LayoutOrder = 1, ZIndex = 21, Parent = fab })
	local fabLogo = Logo(fabLogoHolder, 30, o.Icon)
	local fabWord, fabLetters = Wordmark(fab, string.upper(o.ButtonText or title), 15, 3, Fonts.Heavy)
	for i, L in ipairs(fabLetters) do
		local function tone() return Extra.TitleTone(i, #fabLetters) end
		Extra.Marks[L.label] = tone
		react(L.label, function() Spring(L.label, { TextColor3 = tone() }, Presets.Gentle) end)
	end
	fabWord.LayoutOrder = 2
	fab.Visible = fabAlways

	local fabMoves = Extra.ButtonMoves(gui, fab, fabPad, fabLogoHolder, fabRim, o.ButtonAnimation, function()
		if #fabLogo.Beats > 1 then fabLogo:Twinkle() end
	end)
	local function fabFit(x, y, rest)
		local half = fab.AbsoluteSize.X / 2 + 6
		local left, top, right, bottom = whole.Area()
		y = math.clamp(y, top + 29, math.max(bottom - 29, top + 29))
		if rest and y < 23 then
			local from, to = whole.Strip()
			if from and to - from >= half * 2 then
				left, right = math.max(left, from), math.min(right, to)
			elseif from then
				y = 29
			end
		end
		x = right - left < half * 2 and (left + right) / 2 or math.clamp(x, left + half, right - half)
		return UDim2.new(0.5, x - screen().X / 2, 0, y)
	end
	local function fabBack()
		local left, top, right, bottom = whole.Area()
		if fabAt then
			fabPos = fabFit(left + (right - left) * fabAt.X, top + (bottom - top) * fabAt.Y, true)
		else
			fabPos = fabFit(screen().X / 2, 33, true)
		end
		if fabShown then Spring(fab, { Position = fabPos }, Presets.Smooth) end
	end
	local function dockSpot()
		local a, s, g = fab.AbsolutePosition, fab.AbsoluteSize, gui.AbsolutePosition
		return UDim2.fromOffset(a.X - g.X + s.X / 2, a.Y - g.Y + s.Y / 2)
	end

	function win._fabArea() return fabShown and fab.Visible and Extra.Area(gui, fab, fabPos) or nil end

	local function setFab(show)
		if show == fabShown then return end
		fabShown = show
		if show then
			fabBack()
			Snap(fab, { Position = UDim2.new(fabPos.X.Scale, fabPos.X.Offset, 0, select(2, whole.Area()) - 50) })
		end
		Spring(fab, { Position = show and fabPos or fabHiddenPos() }, show and Presets.Glide or Presets.Smooth)
		if show then fabLogo:Twinkle() end
	end

	OnHover(fab, function()
		Spring(fabRim, { Transparency = 0 }, Presets.Smooth)
	end, function()
		Spring(fabRim, { Transparency = 0.25 }, Presets.Smooth)
	end)

	local fabStart, fabFrom, fabMoved, fabFar
	Dragger(fab, function(pos, input)
		fabStart, fabFrom, fabMoved, fabFar = pos, fabPos, false, input.UserInputType == Enum.UserInputType.Touch and 24 or 8
		fabMoves.Down(true)
	end, function(pos)
		local d = pos - fabStart
		if not fabMoved then
			if d.Magnitude < fabFar then return end
			fabMoved = true
			fabMoves.Down(false)
		end
		fabPos = fabFit(screen().X / 2 + fabFrom.X.Offset + d.X, fabFrom.Y.Offset + d.Y)
		Spring(fab, { Position = fabPos }, Presets.Drag)
	end, function()
		if not fabMoved then
			fabMoves.Down(false)
			win:Toggle()
			return
		end
		local left, top, right, bottom = whole.Area()
		fabPos = fabFit(screen().X / 2 + fabPos.X.Offset, fabPos.Y.Offset, true)
		fabAt = {
			X = (screen().X / 2 + fabPos.X.Offset - left) / math.max(right - left, 1),
			Y = (fabPos.Y.Offset - top) / math.max(bottom - top, 1),
		}
		Spring(fab, { Position = fabPos }, Presets.Smooth)
	end)

	local clock, drift = 0, 0
	local dragTarget = root.Position
	local function ticker(dt)
		clock = clock + dt
		local c, fx, still = clock, Settings.Effects, Settings.ReduceMotion
		if root.Visible then
			if aurora.Visible ~= fx.Aurora then aurora.Visible = fx.Aurora end
			if cometFrame.Visible ~= fx.Comet then cometFrame.Visible = fx.Comet end
			drift = drift - dt
			if fx.Aurora and not still and drift <= 0 then
				drift = Lite() and 1 / 15 or 0
				blobA.Position = UDim2.new(0.12 + math.sin(c * 0.21) * 0.10, 0, 0.02 + math.cos(c * 0.17) * 0.10, 0)
				blobB.Position = UDim2.new(0.9 + math.sin(c * 0.19 + 2) * 0.08, 0, 0.16 + math.cos(c * 0.23 + 1) * 0.12, 0)
				blobC.Position = UDim2.new(0.5 + math.sin(c * 0.11 + 4) * 0.22, 0, 1.02 + math.cos(c * 0.15) * 0.06, 0)
			end
			if fx.Comet and not still then cometG.Rotation = (c * 28) % 360 end
		end
		local ap, as, ag = fab.AbsolutePosition, fab.AbsoluteSize, gui.AbsolutePosition
		local out = fab.Visible and Settings.Performance ~= "Low" and (fabShown or ap.Y - ag.Y + as.Y > -150)
		if fabGlow.Visible ~= out then fabGlow.Visible = out end
		if out then
			fabRimG.Rotation = (c * 40) % 360
			fabGlow.Position = UDim2.fromOffset(ap.X - ag.X + as.X / 2, ap.Y - ag.Y + as.Y / 2)
			fabGlow.GroupTransparency = 0.3 + 0.35 * (0.5 + 0.5 * math.sin(c * 2.2))
		end
	end
	Tickers[ticker] = true

	local wdrag
	local function inside(p, obj, trimRight)
		local a, z = obj.AbsolutePosition, obj.AbsoluteSize
		return p.X >= a.X and p.X <= a.X + z.X - (trimRight or 0) and p.Y >= a.Y and p.Y <= a.Y + z.Y
	end
	function win._covers(p) return win.Visible and root.Visible and not win.Destroyed and inside(p, body) end
	win:_conn(UserInputService.InputBegan:Connect(Guard(function(input)
		if wdrag or not win.Visible or not IsPointer(input) then return end
		local p = input.Position
		if not inside(p, body) then return end
		local touch = input.UserInputType == Enum.UserInputType.Touch
		if inside(p, pages) and (touch or not inside(p, pages, 14)) then return end
		wdrag = { input = input, start = Vector2.new(p.X, p.Y), from = dragTarget, moved = false }
	end)))
	win:_conn(UserInputService.InputChanged:Connect(Guard(function(i)
		local d0 = wdrag
		if not d0 then return end
		if d0.input.UserInputType == Enum.UserInputType.Touch then
			if i ~= d0.input then return end
		elseif i.UserInputType ~= Enum.UserInputType.MouseMovement then
			return
		end
		local d = Vector2.new(i.Position.X - d0.start.X, i.Position.Y - d0.start.Y)
		if not d0.moved then
			if d.Magnitude < 6 then return end
			if ElementDrag > 0 or UserInputService:GetFocusedTextBox() then
				wdrag = nil
				return
			end
			d0.moved = true
		end
		dragTarget = UDim2.new(d0.from.X.Scale, d0.from.X.Offset + d.X, d0.from.Y.Scale, d0.from.Y.Offset + d.Y)
		Spring(root, { Position = dragTarget }, Presets.Drag)
	end)))
	win:_conn(UserInputService.InputEnded:Connect(Guard(function(i)
		if not wdrag then return end
		local mouseUp = i.UserInputType == Enum.UserInputType.MouseButton1 and wdrag.input.UserInputType == Enum.UserInputType.MouseButton1
		if i == wdrag.input or mouseUp then wdrag = nil end
	end)))

	local sheenOn, hotSpot = false, nil
	win:_conn(UserInputService.InputChanged:Connect(Guard(function(input)
		if input.UserInputType ~= Enum.UserInputType.MouseMovement then return end
		local p = input.Position
		local ap, as = body.AbsolutePosition, body.AbsoluteSize
		local over = win.Visible and p.X >= ap.X and p.X <= ap.X + as.X and p.Y >= ap.Y and p.Y <= ap.Y + as.Y
		local lit = over and Settings.Effects.PointerLight
		if lit then
			local s = math.max(scale.Scale, 0.01)
			local goal = UDim2.fromOffset((p.X - ap.X) / s, (p.Y - ap.Y) / s)
			if sheenOn then Spring(sheen, { Position = goal }, Presets.Soft) else Snap(sheen, { Position = goal }) end
		end
		if lit ~= sheenOn then
			sheenOn = lit
			if lit then sheenBox.Visible = true end
			Spring(sheenFade, { A = lit and 0 or 1 }, Presets.Gentle, function()
				if not sheenOn then sheenBox.Visible = false end
			end)
		end

		local hit, rel
		if over and Settings.Effects.CardGlow then
			local spots, cur = win._spots, win.Current
			for i = #spots, 1, -1 do
				local sp = spots[i]
				if not sp.card.Parent then
					table.remove(spots, i)
				elseif sp.tab == cur then
					local a, z = sp.card.AbsolutePosition, sp.card.AbsoluteSize
					if p.X >= a.X and p.X <= a.X + z.X and p.Y >= a.Y and p.Y <= a.Y + z.Y then
						hit, rel = sp, math.clamp((p.X - a.X) / math.max(z.X, 1), 0, 1)
						break
					end
				end
			end
		end
		if hotSpot ~= hit then
			if hotSpot then
				hotSpot.hot = false
				Spring(hotSpot.heat, { H = 0 }, Presets.Gentle)
			end
			hotSpot = hit
			if hit then
				hit.hot = true
				Spring(hit.heat, { H = 1 }, Presets.Smooth)
			end
		end
		if hit then Spring(hit.heat, { X = rel }, Presets.Soft) end
	end)))

	local introDone = false
	function win:SetVisible(v)
		if v == self.Visible or self.Destroyed then return end
		if v and (self._gated or self._blocked or self._intro or self._choosing) then return end
		self.Visible = v
		if not v and self._tip then self._tip.hide() end
		if not v and self._bell then self._bell.Close() end
		if self._onVisible then self._onVisible(v) end
		if v and (Extra.Signs[gui].Hurt or Extra.Signs[gui].Seen < 0.4) then Extra.Owe(self, gui, root) end
		if v then
			local arrive = self._arrive and os.clock() - self._arrive < 2
			self._arrive = nil
			local undock = not arrive and fabShown and fab.Visible and not Settings.ReduceMotion
			if undock then fabMoves.Kick(true) end
			if not root.Visible then
				Snap(scale, { Scale = undock and fit() * 0.12 or fit() })
				Snap(winFade, { A = 1 })
				Snap(root, { Position = undock and dockSpot() or arrive and dragTarget or dragTarget + UDim2.fromOffset(0, 14) })
				root.Visible = true
			end
			if undock then
				Spring(root, { Position = dragTarget }, MORPH)
				Spring(scale, { Scale = fit() }, MORPH)
			else
				Spring(root, { Position = dragTarget }, Presets.Glide)
				Spring(scale, { Scale = fit() }, Presets.Glide)
			end
			Spring(shadowFade, { A = 0 }, Presets.Gentle)
			Spring(rimStroke, { Transparency = 0 }, Presets.Smooth)
			Spring(cometStroke, { Transparency = Settings.Effects.Comet and 0 or 1 }, Presets.Gentle)
			Spring(winFade, { A = 0 }, arrive and Presets.Fast or Presets.Smooth)
			if introDone and self.Current then self:_cascade(self.Current, 0.05) end
		else
			local dock = fabShown and fab.Visible and not Settings.ReduceMotion
			if dock then
				Spring(root, { Position = dockSpot() }, Presets.Smooth)
				Spring(scale, { Scale = fit() * 0.12 }, Presets.Smooth)
				Delay(0.2, function()
					if not self.Visible and not self.Destroyed then fabMoves.Kick(false) end
				end)
			else
				Spring(root, { Position = dragTarget + UDim2.fromOffset(0, 10) }, Presets.Smooth)
			end
			Spring(shadowFade, { A = 1 }, Presets.Snappy)
			Spring(rimStroke, { Transparency = 1 }, Presets.Snappy)
			Spring(cometStroke, { Transparency = 1 }, Presets.Snappy)
			Spring(winFade, { A = 1 }, dock and { 9, 1 } or Presets.Snappy, function()
				if not self.Visible then
					root.Visible = false
					Snap(winFade, { A = 0 })
				end
			end)
		end
	end
	function win:Toggle() self:SetVisible(not self.Visible) end

	if camera then
		win:_conn(camera:GetPropertyChangedSignal("ViewportSize"):Connect(Guard(function()
			if win.Visible then Spring(scale, { Scale = fit() }, Presets.Smooth) end
		end)))
	end

	win:_conn(gui:GetPropertyChangedSignal("AbsoluteSize"):Connect(Guard(function()
		local s = screen()
		local x, y = s.X * dragTarget.X.Scale + dragTarget.X.Offset, s.Y * dragTarget.Y.Scale + dragTarget.Y.Offset
		local nx, ny = math.clamp(x, math.min(60, s.X / 2), math.max(s.X - 60, s.X / 2)), math.clamp(y, math.min(40, s.Y / 2), math.max(s.Y - 40, s.Y / 2))
		if nx ~= x or ny ~= y then
			dragTarget = UDim2.new(0.5, nx - s.X / 2, 0.5, ny - s.Y / 2)
			if win.Visible then Spring(root, { Position = dragTarget }, Presets.Smooth) end
		end
		fabBack()
	end)))
	whole.Watch(win, fabBack)

	function win:Destroy(quick)
		if self.Destroyed then return end
		self.Destroyed = true
		Extra.KeyStop(ks)
		if o.OnClose then Spawn(o.OnClose) end
		if self._log and self._log.Stats and self._log.Still and not self.Banned then Spawn(Extra.LogSend, self._log, true) end
		Extra.LetGo(self, gui)
		local shown = self.Visible and root.Visible
		self.Visible = false
		if self._splash then pcall(self._splash.Cancel) end
		Halt(root)
		Halt(fab)
		for _, ov in ipairs(self._overlays) do pcall(ov._leave) end
		if fabShown then
			fabShown = false
			local fabFade = GroupFade({ fab })
			Spring(fabFade, { A = 1 }, Presets.Fast)
			fabMoves.Down(true)
		end
		local function teardown()
			Sealed[root], Sealed[fab] = nil, nil
			Tickers[ticker] = nil
			for _, c in ipairs(self._maid) do pcall(function() c:Disconnect() end) end
			if self._cover then self._cover:Destroy() end
			if self._previewing then Extra.HushToasts(false) end
			whole.Destroy()
			gui:Destroy()
			Extra.Signs[gui] = nil
		end
		local played = false
		if shown and quick ~= true and not Settings.ReduceMotion then
			local s, p, g = root.AbsoluteSize, root.AbsolutePosition, gui.AbsolutePosition
			local ok, err = pcall(Outro, gui, {
				Center = Vector2.new(p.X - g.X + s.X / 2, p.Y - g.Y + s.Y / 2), Size = s,
				Corner = math.floor(16 * Settings.Roundness + 0.5) * scale.Scale,
			}, self.Title, teardown, win._ownIcon())
			if not ok then Report("closing animation", err) end
			played = ok
		end
		local pace = played and Presets.Fast or Presets.Snappy
		if not played then Spring(root, { Position = dragTarget + UDim2.fromOffset(0, 10) }, Presets.Smooth) end
		Spring(shadowFade, { A = 1 }, pace)
		if Extra.Signs[gui].Fade then Spring(Extra.Signs[gui].Fade, { A = 1 }, pace) end
		Spring(rimStroke, { Transparency = 1 }, pace)
		Spring(cometStroke, { Transparency = 1 }, pace)
		Spring(winFade, { A = 1 }, pace, function() root.Visible = false end)
		Sealed[root], Sealed[fab] = true, true
		if not played then Delay(0.5, teardown) end
		for i, w in ipairs(Library.Windows) do
			if w == self then table.remove(Library.Windows, i); break end
		end
		if #Library.Windows == 0 then Extra.ClearOverlays() end
	end

	function win:SetTitle(t, s)
		if t then
			titleLbl.Text = t
			self.Title = t
			Clip(titleLbl, win._titleMax)
		end
		if s then subLbl.Text = s end
	end
	function win:OpenNotifications()
		if not self._bell then return false end
		if not self.Visible then self:SetVisible(true) end
		return self._bell.Open()
	end
	function win:CloseNotifications()
		if self._bell then self._bell.Close() end
	end

	minBtn.MouseButton1Click:Connect(Tap(Guard(function() win:SetVisible(false) end)))
	local function reopenHint(mark)
		mark = mark or tostring
		local key = not IS_TOUCH and mark(Extra.KeyName(win.ToggleKey))
		local tap = fabAlways and ("tap the " .. mark(string.upper(o.ButtonText or title)) .. " button")
		if key and tap then return "Press " .. key .. " or " .. tap .. " to bring it back." end
		if key then return "Press " .. key .. " to bring it back." end
		if tap then return "T" .. tap:sub(2) .. " to bring it back." end
		return nil
	end
	closeBtn.MouseButton1Click:Connect(Tap(Guard(function()
		if o.ConfirmClose == false then
			win:Destroy()
			return
		end
		local hint = reopenHint()
		win:_ask(hint, function()
			win:ClosePopup()
			win:SetVisible(false)
			local tint = Theme.Accent:Lerp(WHITE, 0.4):ToHex()
			Library:Notify({
				Title = "Minimized", Icon = "minus", Duration = 3.5, RichText = true,
				Content = reopenHint(function(s)
					s = s:gsub("&", "&amp;"):gsub("<", "&lt;"):gsub(">", "&gt;")
					return '<font color="#' .. tint .. '"><b>' .. s .. "</b></font>"
				end),
			})
		end, function()
			win:Destroy()
			win:ClosePopup()
		end)
	end)))
	win:_conn(UserInputService.InputBegan:Connect(Guard(function(input, processed)
		local key = Extra.KeyOf(input)
		if key == nil or key ~= win.ToggleKey or win._keySet then return end
		if not Extra.Taken(input, processed, win._shared) or Extra.Mouse[key.Name] and win._covers(input.Position) then win:Toggle() end
	end)))

	local function showPage(tab, dir, instant)
		local page, fade = tab.Plain, tab._fade
		if instant then
			Snap(fade, { A = 0 })
			Snap(page, { Position = UDim2.new() })
			page.Visible = true
			return
		end
		if not page.Visible then
			Snap(page, { Position = UDim2.fromOffset(0, 18 * dir) })
			Snap(fade, { A = 1 })
			page.Visible = true
		end
		Spring(page, { Position = UDim2.new() }, Presets.Glide)
		Spring(fade, { A = 0 }, Presets.Smooth)
	end

	local function hidePage(tab, dir)
		local page, fade = tab.Plain, tab._fade
		Spring(page, { Position = UDim2.fromOffset(0, -10 * dir) }, Presets.Smooth)
		Spring(fade, { A = 1 }, Presets.Snappy, function()
			if win.Current ~= tab then
				page.Visible = false
				Snap(fade, { A = 0 })
				Snap(page, { Position = UDim2.new() })
			end
		end)
	end

	function win:_cascade(tab, delay)
		for i, sec in ipairs(tab.Sections) do
			Delay((delay or 0) + (i - 1) * 0.055, function()
				if not sec.Card.Parent or not Settings.Effects.CardGlow then return end
				Snap(sec._heat, { X = 0 })
				Spring(sec._heat, { X = 1 }, Presets.Gentle)
				Spring(sec._heat, { H = 0.7 }, Presets.Smooth)
				Delay(0.35, function()
					if not sec._spot.hot then Spring(sec._heat, { H = 0 }, Presets.Gentle) end
				end)
			end)
		end
	end

	local LEAD, TRAIL = { 18, 0.66 }, { 10, 0.9 }

	function win:SelectTab(tab, instant)
		if self._search and self._search.on then self._search.close(true) end
		local old = self.Current
		if old == tab then return end
		local sign = Extra.Signs[gui]
		if old and root.Visible and not self.Destroyed and not (sign and (sign.Tag or sign.Seen >= 0.4 and not sign.Hurt)) then
			Extra.Unsigned(self)
			return
		end
		self.Current = tab
		if self._tip then self._tip.hide() end

		local top, bottom = tab.Y, tab.Y + TAB_H
		if instant or not old then
			pill.Visible = true
			Snap(pillP, { Top = top, Bottom = bottom })
		else
			local down = tab.Index > old.Index
			Spring(pillP, { Bottom = bottom }, down and LEAD or TRAIL)
			Spring(pillP, { Top = top }, down and TRAIL or LEAD)
		end

		for _, t in ipairs(self.Tabs) do t._paint(t == tab) end

		local dir = (old and tab.Index < old.Index) and -1 or 1
		if old then hidePage(old, dir) end
		showPage(tab, dir, instant)
		if not instant then self:_cascade(tab, 0.06) end

		pageTitle.Text = tab.Name
		pageDesc.Text = tab.Description or ""
		Extra.Recolor(pageInk, tab.TextColor, true)
		Extra.Recolor(descInk, tab.DescriptionColor, true)
		if instant then
			Snap(pageReveal, { At = 1 })
		else
			Snap(pageReveal, { At = -0.6 })
			Spring(pageReveal, { At = 1 }, Presets.Gentle)
			Snap(pageDesc, { TextTransparency = 1, Position = UDim2.fromOffset(28, 38) })
			Spring(pageDesc, { TextTransparency = 0, Position = UDim2.fromOffset(20, 38) }, Presets.Smooth)
		end
	end

	function win:AddTab(t)
		if type(t) == "string" then t = { Name = t } end
		local idx = #self.Tabs + 1
		local tab = {
			Name = t.Name or "Tab", Description = t.Description, Index = idx, Window = self, Sections = {},
			_lock = lockFrom(t, win), _noPreview = t.Preview == false, TextColor = t.TextColor, DescriptionColor = t.DescriptionColor,
		}
		tab.Y = TAB_TOP + (idx - 1) * (TAB_H + TAB_GAP)

		local btn = New("TextButton", {
			Text = "", Size = UDim2.new(1, -16, 0, TAB_H), Position = UDim2.fromOffset(-16, tab.Y),
			BackgroundTransparency = 1, ZIndex = 3, Parent = tabArea,
		})
		local iconSpec = t.Icon
		local iconHolder = New("Frame", {
			Size = UDim2.fromOffset(18, 18), AnchorPoint = Vector2.new(0.5, 0.5),
			Position = mini and UDim2.fromScale(0.5, 0.5) or UDim2.new(0, 21, 0.5, 0), BackgroundTransparency = 1, ZIndex = 3, Parent = btn,
		})
		NonInteract(iconHolder)
		local iconScale = New("UIScale", { Parent = iconHolder })
		local paintIcon
		if type(iconSpec) == "string" and iconSpec:find("rbxasset") then
			tab._icon = iconSpec
			local img = New("ImageLabel", { Image = iconSpec, BackgroundTransparency = 1, Size = UDim2.fromScale(1, 1), ZIndex = 3, Parent = iconHolder })
			paintIcon = function(c) img.ImageColor3 = c end
		elseif type(iconSpec) == "string" and iconSpec ~= "" and #iconSpec <= 2 and not IconData[iconSpec] then
			local g = New("TextLabel", { Text = iconSpec, FontFace = Fonts.Bold, TextSize = 15, Size = UDim2.fromScale(1, 1), ZIndex = 3, Parent = iconHolder })
			paintIcon = function(c) g.TextColor3 = c end
		else
			local name = iconSpec
			if type(name) ~= "string" or not IconData[name] then
				if type(name) == "string" and name ~= "" then
					Report("tab '" .. tab.Name .. "'", "unknown icon '" .. name .. "' (Nyx.Icons lists them all); using a guess instead")
				end
				name = GuessIcon(tab.Name)
			end
			tab._icon = name
			local ic = DrawIcon(iconHolder, name, 18, Theme.SubText)
			paintIcon = function(c) ic:Paint(c) end
		end
		local iconColor = Proxy({ C = Theme.SubText }, function(v) paintIcon(v.C) end)
		local lbl = New("TextLabel", {
			Text = tab.Name, Size = UDim2.new(1, -46, 1, 0), Position = UDim2.fromOffset(40, 0), ZIndex = 3, Visible = not mini,
			TextXAlignment = Enum.TextXAlignment.Left, TextTruncate = Enum.TextTruncate.AtEnd, TextColor3 = Theme.SubText,
			TextTransparency = 1, Parent = btn,
		})

		local nameInk = Extra.Words(lbl, "Tabs", "Text", t.TextColor, "Text")
		function tab:SetTextColor(color, part)
			if part == "Description" then
				self.DescriptionColor = color
				if win.Current == self then Extra.Recolor(descInk, color) end
				return self
			end
			self.TextColor = color
			Extra.Recolor(nameInk, color)
			if win.Current == self then Extra.Recolor(pageInk, color) end
			return self
		end

		local active, hover = false, false
		tab._paint = function(a)
			active = a
			local c = (a or hover) and Theme.Text or Theme.SubText
			Spring(lbl, { TextColor3 = c, Position = UDim2.fromOffset(a and 44 or 40, 0) }, Presets.Glide)
			Spring(iconColor, { C = a and Theme.Accent:Lerp(WHITE, 0.25) or (hover and Theme.Text or Theme.SubText) }, Presets.Smooth)
			lbl.FontFace = a and Fonts.Bold or Fonts.Medium
			if a then
				Snap(iconScale, { Scale = 0.78 })
				Spring(iconScale, { Scale = 1 }, Presets.Pop)
			end
		end
		react(btn, function()
			Snap(iconColor, { C = active and Theme.Accent:Lerp(WHITE, 0.25) or Theme.SubText })
			Snap(lbl, { TextColor3 = (active or hover) and Theme.Text or Theme.SubText })
		end)
		OnHover(btn, function()
			hover = true
			if not active then
				Spring(lbl, { TextColor3 = Theme.Text, Position = UDim2.fromOffset(43, 0) }, Presets.Glide)
				Spring(iconColor, { C = Theme.Text }, Presets.Smooth)
			end
		end, function()
			hover = false
			if not active then
				Spring(lbl, { TextColor3 = Theme.SubText, Position = UDim2.fromOffset(40, 0) }, Presets.Smooth)
				Spring(iconColor, { C = Theme.SubText }, Presets.Gentle)
			end
		end)
		local railLock = DrawIcon(btn, "lock", mini and 10 or 12, Theme.SubText)
		local railBase = mini and UDim2.new(1, -4, 0, 4) or UDim2.new(1, -12, 0.5, 0)
		railLock.Holder.AnchorPoint = mini and Vector2.new(1, 0) or Vector2.new(1, 0.5)
		railLock.Holder.Position = railBase
		local railFade = GroupFade({ railLock.Holder })
		railFade.A = 1
		react(railLock.Holder, function()
			railLock:Paint((tab._lock and tab._lock.premium) and Theme.Accent:Lerp(WHITE, 0.3) or Theme.SubText)
		end)

		btn.MouseButton1Click:Connect(Tap(Guard(function()
			if tab._lock and tab._noPreview and win.Current ~= tab then
				Snap(railLock.Holder, { Position = railBase + UDim2.fromOffset(5, 0) })
				Spring(railLock.Holder, { Position = railBase }, SHAKE)
				LockClicked(win, tab._lock)
				return
			end
			win:SelectTab(tab)
		end)))

		tab._enter = function(delay)
			Delay(delay or 0, function()
				if not btn.Parent then return end
				Spring(btn, { Position = UDim2.fromOffset(8, tab.Y) }, Presets.Glide)
				Spring(lbl, { TextTransparency = 0 }, Presets.Smooth)
			end)
		end
		if introDone or win._railIn then tab._enter(introDone and 0 or 0.08) end

		tab.Plain = New("Frame", { Size = UDim2.fromScale(1, 1), BackgroundTransparency = 1, Visible = false, Parent = pages })
		local scroller = New("ScrollingFrame", {
			Size = UDim2.fromScale(1, 1), BackgroundTransparency = 1, ScrollBarThickness = IS_TOUCH and 0 or 3,
			ScrollBarImageTransparency = 0.4, CanvasSize = UDim2.new(), AutomaticCanvasSize = Enum.AutomaticSize.None,
			ScrollingDirection = Enum.ScrollingDirection.Y, ElasticBehavior = Enum.ElasticBehavior.Always,
			Bind = { ScrollBarImageColor3 = "Accent" }, Parent = tab.Plain,
		})
		tab.Scroller = scroller
		local PAD_L, PAD_R, PAD_T, PAD_B = single and 12 or 16, single and 12 or 18, 4, 16
		local innerW = PAGE_W - PAD_L - PAD_R
		local inner = New("Frame", {
			Size = UDim2.fromOffset(innerW, 0), AutomaticSize = Enum.AutomaticSize.Y, Position = UDim2.fromOffset(PAD_L, PAD_T),
			BackgroundTransparency = 1, Parent = scroller,
		})
		local function syncCanvas()
			local ax = inner.AbsoluteSize.X
			if ax < 1 then return end
			scroller.CanvasSize = UDim2.fromOffset(0, math.ceil(inner.AbsoluteSize.Y * innerW / ax) + PAD_T + PAD_B)
		end
		inner:GetPropertyChangedSignal("AbsoluteSize"):Connect(Guard(syncCanvas))
		syncCanvas()
		local cols = New("Frame", {
			Size = UDim2.fromOffset(innerW, 0), AutomaticSize = Enum.AutomaticSize.Y, BackgroundTransparency = 1, Parent = inner,
		})
		List(cols, 12, true)
		local function column(order, width)
			local c = New("Frame", {
				Size = UDim2.fromOffset(width, 0), AutomaticSize = Enum.AutomaticSize.Y,
				BackgroundTransparency = 1, LayoutOrder = order, Parent = cols,
			})
			List(c, 12)
			return c
		end
		if single then
			tab.Columns = { Left = column(1, innerW) }
		else
			local colW = math.floor((innerW - 12) / 2)
			tab.Columns = { Left = column(1, colW), Right = column(2, innerW - 12 - colW) }
		end
		tab._flip = 0

		local banner = New("Frame", {
			Size = UDim2.new(1, 0, 0, 58), Visible = false, Bind = { BackgroundColor3 = "Raised" }, Parent = inner,
		})
		Corner(banner, 12)
		tab._fade = GroupFade(function()
			local roots = { banner }
			for _, sec in ipairs(tab.Sections) do roots[#roots + 1] = sec.Card end
			return roots
		end, { Visible = true, Stagger = 0.16 })
		Shade(banner, 0.2)
		local bStroke = New("UIStroke", { Thickness = 1, Transparency = 0.45, Parent = banner })
		local bTile = New("Frame", {
			Size = UDim2.fromOffset(34, 34), AnchorPoint = Vector2.new(0, 0.5), Position = UDim2.new(0, 12, 0.5, 0),
			Bind = { BackgroundColor3 = "Element" }, Parent = banner,
		})
		Corner(bTile, 10)
		local bIcon = DrawIcon(bTile, "lock", 16, WHITE)
		bIcon.Holder.AnchorPoint = Vector2.new(0.5, 0.5)
		bIcon.Holder.Position = UDim2.fromScale(0.5, 0.5)
		local bTitle = New("TextLabel", {
			Text = "", FontFace = Fonts.Bold, TextSize = 14, Size = UDim2.new(1, -184, 0, 18), Position = UDim2.fromOffset(58, 11),
			TextXAlignment = Enum.TextXAlignment.Left, TextTruncate = Enum.TextTruncate.AtEnd, Parent = banner,
		})
		local bSub = New("TextLabel", {
			Text = "", TextSize = 12, Size = UDim2.new(1, -184, 0, 16), Position = UDim2.fromOffset(58, 30),
			TextXAlignment = Enum.TextXAlignment.Left, TextTruncate = Enum.TextTruncate.AtEnd, Bind = { TextColor3 = "SubText" }, Parent = banner,
		})
		local bBtn = KeyButton(banner, "Enter key", true, UDim2.fromOffset(108, 32))
		bBtn.AnchorPoint = Vector2.new(1, 0.5)
		bBtn.Position = UDim2.new(1, -12, 0.5, 0)
		bBtn.MouseButton1Click:Connect(Tap(Guard(function()
			if tab._lock then LockClicked(win, tab._lock) end
		end)))
		local bannerFade = GroupFade({ banner })
		bannerFade.A = 1
		local bannerOn = false
		local function paintBanner(l)
			local c = l.premium and Theme.Accent or Theme.SubText
			bStroke.Color = c
			bIcon:Paint(c:Lerp(WHITE, 0.3))
			bTitle.Text = l.premium and "Premium tab" or "This tab is locked"
			bSub.Text = lockMessage(l)
			local canKey = l.premium and win.KeySystem ~= nil and not win.KeyValid
			bBtn.Visible = canKey
			bTitle.Size = UDim2.new(1, canKey and -184 or -70, 0, 18)
			bSub.Size = UDim2.new(1, canKey and -184 or -70, 0, 16)
		end

		function tab:_applyLock(instant)
			local l = self._lock
			if l then
				paintBanner(l)
				railLock:Paint(l.premium and Theme.Accent:Lerp(WHITE, 0.3) or Theme.SubText)
			end
			if instant then Snap(railFade, { A = l and 0 or 1 }) else Spring(railFade, { A = l and 0 or 1 }, Presets.Smooth) end
			lbl.Size = UDim2.new(1, l and -74 or -46, 1, 0)
			if l and not bannerOn then
				bannerOn = true
				banner.Visible = true
				if instant then
					Snap(bannerFade, { A = 0 })
					Snap(cols, { Position = UDim2.fromOffset(0, 70) })
				else
					Spring(bannerFade, { A = 0 }, Presets.Smooth)
					Spring(cols, { Position = UDim2.fromOffset(0, 70) }, Presets.Glide)
				end
			elseif not l and bannerOn then
				bannerOn = false
				if instant then
					Snap(bannerFade, { A = 1 })
					banner.Visible = false
					Snap(cols, { Position = UDim2.new() })
				else
					Spring(bannerFade, { A = 1 }, Presets.Snappy, function()
						if not bannerOn then banner.Visible = false end
					end)
					Spring(cols, { Position = UDim2.new() }, Presets.Glide)
				end
			end
			for _, sec in ipairs(self.Sections) do sec:_applyLock(instant) end
		end
		function tab:Lock(reason)
			self._lock = newLock(false, reason)
			self:_applyLock()
			return self
		end
		function tab:Unlock()
			self._lock = nil
			self:_applyLock()
			return self
		end
		function tab:IsLocked() return self._lock ~= nil end
		if t.Premium then
			tab._keyReason = t.LockReason
			table.insert(win._premium, tab)
		end

		function tab:AddSection(so)
			if type(so) == "string" then so = { Name = so } end
			local side = so.Side
			if single then
				side = "Left"
			elseif side ~= "Left" and side ~= "Right" then
				self._flip = self._flip + 1
				side = (self._flip % 2 == 1) and "Left" or "Right"
			end

			local card = New("Frame", {
				Size = UDim2.new(1, 0, 0, 0), AutomaticSize = Enum.AutomaticSize.Y, BackgroundTransparency = 0.12,
				LayoutOrder = #self.Sections + 1, Bind = { BackgroundColor3 = "Raised" }, Parent = self.Columns[side],
			})
			Corner(card, 12)
			Shade(card, 0.2)
			Pad(card, 10, 10, 10, 11)
			List(card, 7)

			local stroke = New("UIStroke", { Thickness = 1, Color = WHITE, ApplyStrokeMode = Enum.ApplyStrokeMode.Border, Parent = card })
			local grad = New("UIGradient", { Parent = stroke })
			local heat = Proxy({ H = 0, X = 0.5 }, function(v)
				local hotC = WHITE:Lerp(Theme.Accent, 0.55 * v.H)
				grad.Color = ColorSequence.new({ ckp(0, WHITE), ckp(0.5, hotC), ckp(1, WHITE) })
				grad.Transparency = NumberSequence.new({ nkp(0, 0.9), nkp(0.5, 0.9 - 0.45 * v.H), nkp(1, 0.9) })
				grad.Offset = Vector2.new(v.X - 0.5, 0)
			end)
			local spot = { card = card, tab = self, heat = heat, hot = false }
			win._spots[#win._spots + 1] = spot

			local head = New("Frame", { Size = UDim2.new(1, 0, 0, 22), BackgroundTransparency = 1, LayoutOrder = 0, Parent = card })
			local hasIcon = type(so.Icon) == "string" and (IconData[so.Icon] ~= nil or so.Icon:find("rbxasset") ~= nil)
			if hasIcon and so.Icon:find("rbxasset") then
				local img = New("ImageLabel", {
					Image = so.Icon, BackgroundTransparency = 1, Size = UDim2.fromOffset(14, 14),
					AnchorPoint = Vector2.new(0, 0.5), Position = UDim2.new(0, 1, 0.5, 0), Parent = head,
				})
				react(img, function() img.ImageColor3 = Theme.Accent:Lerp(WHITE, 0.3) end)
			elseif hasIcon then
				local ic = DrawIcon(head, so.Icon, 14, Theme.Accent:Lerp(WHITE, 0.3))
				ic.Holder.AnchorPoint = Vector2.new(0, 0.5)
				ic.Holder.Position = UDim2.new(0, 1, 0.5, 0)
				react(ic.Holder, function() ic:Paint(Theme.Accent:Lerp(WHITE, 0.3)) end)
			else
				if type(so.Icon) == "string" and so.Icon ~= "" then
					Report("section '" .. tostring(so.Name) .. "'", "unknown icon '" .. so.Icon .. "' (Nyx.Icons lists them all)")
				end
				local dot = New("Frame", {
					Size = UDim2.fromOffset(6, 6), AnchorPoint = Vector2.new(0, 0.5), Position = UDim2.new(0, 4, 0.5, 0),
					Rotation = 45, BackgroundColor3 = WHITE, Parent = head,
				})
				Corner(dot, 1)
				AccentGradient(dot, 45)
			end
			local sTitle = New("TextLabel", {
				Text = string.upper(so.Name or "Section"), FontFace = Fonts.Bold, TextSize = 11,
				Size = UDim2.new(1, -24, 1, 0), Position = UDim2.fromOffset(hasIcon and 22 or 18, 0), TextXAlignment = Enum.TextXAlignment.Left,
				TextTruncate = Enum.TextTruncate.AtEnd, Bind = { TextColor3 = "SubText" }, Parent = head,
			})

			local nameInk = Extra.Words(sTitle, "Sections", "Text", so.TextColor)

			local section = setmetatable({
				Name = so.Name or "Section", Card = card, Window = win, Tab = self, _order = 0, _items = {},
				_heat = heat, _spot = spot,
			}, SectionAPI)
			self.Sections[#self.Sections + 1] = section
			function section:SetTextColor(color)
				Extra.Recolor(nameInk, color)
				return self
			end

			local headHit = New("TextButton", {
				Text = "", Size = UDim2.fromScale(1, 1), BackgroundTransparency = 1, Visible = false, ZIndex = 5, Parent = head,
			})
			local schip = LockChip(head, true)
			schip:Place(UDim2.new(1, -4, 0.5, 0))
			local schipFade = GroupFade({ schip.Frame })
			schipFade.A = 1
			headHit.MouseButton1Click:Connect(Tap(Guard(function()
				if section._lock then
					schip:Shake()
					LockClicked(win, section._lock)
				end
			end)))
			function section:_applyLock(instant)
				local own = self._lock
				if own then schip:Set(own) end
				headHit.Visible = own ~= nil
				sTitle.Size = UDim2.new(1, own and -126 or -24, 1, 0)
				if instant then
					Snap(schipFade, { A = own and 0 or 1 })
				else
					Spring(schipFade, { A = own and 0 or 1 }, Presets.Smooth)
				end
				for _, item in ipairs(self._items) do item:_applyLock(instant) end
			end
			section._lock = lockFrom(so, win)
			if so.Premium then
				section._keyReason = so.LockReason
				table.insert(win._premium, section)
			end
			section:_applyLock(true)
			Extra.Bind(section, card, so.ShowIf)
			return section
		end

		function tab:AddConfigManager(co) return Extra.Configs(self, co) end
		function tab:AddSettings(so) return Extra.Settings(self, so) end
		function tab:AddDashboard(so) return Extra.Dashboard(self, so) end

		self.Tabs[idx] = tab
		tab:_applyLock(true)
		if idx == 1 then self:SelectTab(tab, true) end
		return tab
	end

	win.Icon = o.Icon
	function win:_watermark(wo)
		if not self.Watermark then
			self.Watermark = Extra.Watermark(self, gui, wo or { Visible = false }, self.Icon)
			if self._live then self.Watermark._arrive() end
		end
		return self.Watermark
	end
	function win:_keybinds(ko)
		if not self.KeybindList then
			self.KeybindList = Extra.Binds(self, gui, ko or { Visible = false })
			if self._live then self.KeybindList._arrive() end
		end
		return self.KeybindList
	end
	function win:SetSearch(on) self._search.set(on) end
	function win:SetToggleKey(key)
		key = asKey(key)
		if typeof(key) ~= "EnumItem" then
			Report("SetToggleKey", "'" .. tostring(key) .. "' isn't a key")
			return false
		end
		if key.Name == "MouseButton1" then
			Report("SetToggleKey", "The left mouse button can't open the menu, because every click would close it again")
			return false
		end
		self.ToggleKey = key
		self._keySet = true
		Delay(0, function() self._keySet = nil end)
		if self._bindPing then self._bindPing() end
		return true
	end
	function win:SetWatermark(on)
		if not on and not self.Watermark then return true end
		return self:_watermark():SetVisible(on)
	end
	function win:SetKeybindList(on)
		if not on and not self.KeybindList then return end
		self:_keybinds():SetVisible(on)
	end
	function win._ownIcon()
		return #headerLogo.Beats == 1 and win.Icon or nil
	end
	function win:SetIcon(icon)
		if icon == "" or icon == false then icon = nil end
		self.Icon = icon
		headerLogo.Tile:Destroy()
		headerLogo = Logo(logoHolder, 32, icon)
		if introDone then headerLogo:Draw(0) else headerLogo:Set(0) end
		fabLogo.Tile:Destroy()
		fabLogo = Logo(fabLogoHolder, 30, icon)
		if self.Watermark then self.Watermark._icon(icon) end
	end
	if o.Watermark then win:_watermark(type(o.Watermark) == "table" and o.Watermark or {}) end
	if o.KeybindList then win:_keybinds(type(o.KeybindList) == "table" and o.KeybindList or {}) end

	table.insert(Library.Windows, win)

	local introStarted = false
	local function attempt(name, fn)
		local ok, err = xpcall(fn, debug.traceback)
		if not ok then Report("intro: " .. name, err) end
	end
	local function runIntro()
		if introStarted or win.Destroyed or win.Banned then return end
		introStarted = true
		attempt("show window", function() win:SetVisible(true) end)
		attempt("tabs", function()
			win._railIn = true
			for i, t in ipairs(win.Tabs) do t._enter(0.2 + i * 0.06) end
		end)
		attempt("logo", function()
			Spring(logoScale, { Scale = 1 }, Presets.Bouncy)
			headerLogo:Draw(0.12)
		end)
		Delay(0.12, function() Spring(titleReveal, { At = 1 }, Presets.Gentle) end)
		Delay(0.3, function()
			introDone, win._introDone = true, true
			Spring(subLbl, { TextTransparency = 0 }, Presets.Gentle)
			Spring(pillFade, { A = 0 }, Presets.Gentle)
			if win.Current then win:_cascade(win.Current, 0.1) end
			Snap(pageReveal, { At = -0.6 })
			Spring(pageReveal, { At = 1 }, Presets.Gentle)
		end)
		if fabAlways then Delay(0.6, function() setFab(true) end) end
		win._live = true
		for i, ov in ipairs(win._overlays) do
			Delay(0.55 + i * 0.12, function()
				if not win.Destroyed then ov._arrive() end
			end)
		end
		if o.Hint ~= false then
			Delay(1.1, function()
				WelcomeToast(title, Extra.KeyName(win.ToggleKey), string.upper(o.ButtonText or title), o.Icon)
			end)
		end
		local missing = {}
		local broken = win._needs and win.ExecutorSupport == "Unsupported"
		for _, c in ipairs(win._needs and win.ExecutorChecks or {}) do
			if c.Required and not c.Ok and (c.Vital or not broken) then missing[#missing + 1] = "`" .. c.Key .. "`" end
		end
		if #missing > 0 then
			Delay(o.Hint ~= false and 2.6 or 1.1, function()
				if win.Destroyed then return end
				local list = #missing == 1 and missing[1]
					or #missing <= 3 and table.concat(missing, ", ", 1, #missing - 1) .. " and " .. missing[#missing]
					or table.concat(missing, ", ", 1, 2) .. " and " .. (#missing - 2) .. " more"
				local ex = Library.Executor.Name
				Library:Notify({
					Title = broken and "Executor not supported" or "Missing executor features", Type = broken and "error" or "warning", Duration = 9,
					Content = list .. (#missing == 1 and " isn't" or " aren't") .. " available in "
						.. (ex == "Unknown" and "your executor" or ex) .. ", " .. (broken and "and " or "so parts of ") .. tostring(win.Title or "this script")
						.. (broken and " can't work without " .. (#missing == 1 and "it. " or "them. ") or " may not work. ") .. (IS_TOUCH and "Tap" or "Click") .. " the executor badge for details.",
				})
			end)
		end
	end

	local function reveal()
		if win.Banned then return end
		if not introStarted then
			runIntro()
			return
		end
		win:SetVisible(true)
		if fabAlways then setFab(true) end
	end

	local gatePanel, modal
	local function openModal(kind, build, sticky)
		if win.Destroyed or gatePanel then return end
		if modal then
			if modal.kind == kind then return end
			modal.close()
		end
		if not win.Visible then win:SetVisible(true) end
		local back = New("TextButton", {
			Text = "", Size = UDim2.fromScale(1, 1), BackgroundTransparency = 1, ZIndex = 90,
			Bind = { BackgroundColor3 = "Background" }, Parent = body,
		})
		Corner(back, 16)
		Spring(back, { BackgroundTransparency = 0.22 }, Presets.Smooth)
		local m, panel = { kind = kind }, nil
		function m.close()
			if modal ~= m then return end
			modal = nil
			if panel then panel:Close() end
			Spring(back, { BackgroundTransparency = 1 }, win.Destroyed and Presets.Fast or Presets.Smooth, function() back:Destroy() end)
		end
		modal = m
		local ok, p = pcall(build, back, m.close)
		if ok then panel = p else Report("pop-up '" .. kind .. "'", p); m.close() end
		if not sticky then back.MouseButton1Click:Connect(Tap(Guard(m.close))) end
		return true
	end
	local function closeModal(kind)
		if modal and (kind == nil or modal.kind == kind) then modal.close() end
	end

	function win:SetPlan(name)
		if not self._plans then return false end
		local i = findPlan(self._plans, name)
		if not i then
			Report("SetPlan", "no plan named '" .. tostring(name) .. "'")
			return false
		end
		local p = self._plans[i]
		if p.Name ~= self.Plan then
			self.Plan = p.Name
			planIcon.Holder.Image = "rbxassetid://" .. IconData[p.Icon]
			planText.Text = string.upper(p.Name)
			paintPlan()
			for _, f in ipairs(self._planHooks) do pcall(f) end
			Snap(planPill, { BackgroundTransparency = 0.45 })
			Spring(planPill, { BackgroundTransparency = 0.84 }, Presets.Gentle)
			closeModal("plan")
		end
		return true
	end
	function win:SetUpgradeLink(link)
		if self._planOpts then self._planOpts.UpgradeLink = link end
	end
	function win:OpenPlans()
		if not self._plans then return end
		openModal("plan", function(back, close) return PlanPanel(back, self, close) end)
	end
	function win:OpenExecutorInfo()
		openModal("executor", function(back, close) return ExecutorPanel(back, self, close) end)
	end
	function win:ClosePopup() closeModal() end
	function win:_busy() return modal ~= nil or gatePanel ~= nil or self._choosing == true or self._gated == true or self._blocked == true end
	function win:Dialog(d)
		if type(d) ~= "table" then d = { Content = d } end
		self._dialogs = (self._dialogs or 0) + 1
		local kind = "dialog" .. self._dialogs
		local shown = openModal(kind, function(back, close) return Extra.Dialog(back, self, d, close) end, d.Dismiss == false) == true
		return { Shown = shown, Close = function() closeModal(kind) end }
	end
	if type(o.Changelog) == "table" then Extra.Changelog(win, o.Changelog) end
	function win:_ask(hint, onMinimize, onDestroy)
		openModal("close", function(back, close) return CloseAskPanel(back, self, close, hint, onMinimize, onDestroy) end)
	end

	function win:_planBack()
		if self._keyPlan and self._planBeforeKey and findPlan(self._plans, self.Plan) == findPlan(self._plans, self._keyPlan) then
			self:SetPlan(self._planBeforeKey)
		end
		self._planBeforeKey, self._keyPlan = nil, nil
	end
	function win:_acceptKey(key, quiet, trial)
		if not ks or self.Destroyed or self.KeyValid and not self._trial or trial and self._trial then return end
		local info, from = nil, nil
		if not trial then
			info = Extra.KeyFacts[ks] and Extra.KeyFacts[ks].Info or Extra.KeyFact()
			from = Extra.KeyFacts[ks] and Extra.KeyFacts[ks].From or nil
			if ks.Expires ~= nil or Extra.KeyTimes[ks] then
				Extra.KeyEnds(ks, key, info)
				if self.Destroyed or self.KeyValid and not self._trial then return end
			end
		end
		if self._trial then self:_planBack() end
		self._trial, self._keyOver, self._past, self._keyFrom = trial, nil, nil, from
		self.KeyValid = not trial or trial.Premium
		self.Key = key
		self.KeyFree = key == nil and not trial
		if trial then
			self.KeyInfo = Extra.KeyFact(trial.Name, { Expires = math.floor(Extra.Now()) + math.ceil(trial.Ends - os.clock()), Tier = trial.Tier }, false, true)
		else
			self.KeyInfo = info
		end
		if key and not quiet then saveKey(ks, key) end
		for _, item in ipairs(self._premium) do
			if self.KeyValid and item._lock and item._lock.premium then item:Unlock() end
		end
		local plan = po and Extra.KeyPlan(po.KeyPlan, self.KeyInfo, not self.KeyValid) or nil
		if plan then
			self._planBeforeKey, self._keyPlan = self.Plan, plan
			self:SetPlan(plan)
		end
		if keyBtn then keyBtn.Refresh() end
		self:_logRun()
		if type(ks.OnSuccess) == "function" then Spawn(ks.OnSuccess, key, self.KeyInfo) end
		if trial then
			Spawn(Extra.TrialRun, self, ks, trial)
			Spawn(Extra.KeySyncRun, self, ks)
		else
			if key then Extra.TrialKeyed(self, ks) end
			Spawn(Extra.KeySyncRun, self, ks)
			Spawn(Extra.KeyTimeRun, self, ks)
			Extra.KeyRun(ks, key)
		end
		Spawn(Extra.KeyPollRun, self, ks)
		if self._gated then
			self._gated = false
			local p = gatePanel
			gatePanel = nil
			Delay(p and 0.7 or 0, function()
				if p then p:Close() end
				Delay(p and 0.2 or 0, reveal)
			end)
		elseif not quiet then
			Delay(0.8, function() closeModal("key") end)
			if trial then return end
			Library:Notify({ Title = "Key accepted", Content = "Premium features are unlocked.", Type = "success", Icon = "key", Duration = 4 })
		end
	end

	function win:_keyNews(info)
		local old = self.KeyInfo or {}
		self.KeyInfo = info
		if old.Tier == info.Tier and old.Premium == info.Premium then return end
		local plan = po and Extra.KeyPlan(po.KeyPlan, info, false) or nil
		if plan ~= self._keyPlan then
			self:_planBack()
			if plan then
				self._planBeforeKey, self._keyPlan = self.Plan, plan
				self:SetPlan(plan)
			end
		end
		if keyBtn then keyBtn.Refresh() end
	end
	function win:RecheckKey()
		if not ks then
			Report("RecheckKey", "this window has no KeySystem")
			return "None"
		end
		local o = self._recheck or Extra.KeyPollSetup(true)
		if not Extra.KeyPollCan(self, ks, o) then return "None" end
		return Extra.KeyPollTurn(self, ks, o)
	end

	function win:_shut()
		local log = self._log
		if not log or not log.Blocked then log = ks and Extra.KeyBans[ks] or nil end
		if not log or self.Destroyed then return false end
		if self.Banned then return true end
		self.Banned, self._blocked = true, true
		Extra.StopAll(log, title, fill)
		return true
	end
	function win:Track(name, more)
		local log = self._log
		if type(name) ~= "string" or not name:find("%S") then
			Report("Track", "needs a name, like Window:Track(\"Opened the shop\")")
			return false
		end
		if not log or not log.Stats or self.Destroyed then return false end
		local m = type(more) == "table" and more or {}
		local times = math.clamp(math.floor(tonumber(m.Count) or 1), 1, 100)
		local detail = m.Detail ~= nil and Extra.Cut(tostring(m.Detail), 150) or nil
		name = Extra.Cut(name, 60)
		if m.Tell ~= true then
			for _, e in ipairs(log.Events) do
				if e.name == name and not e.tell then
					e.count = math.min(e.count + times, 100)
					return true
				end
			end
		end
		if #log.Events >= 40 then return false end
		table.insert(log.Events, { name = name, count = times, tell = m.Tell == true, detail = detail })
		if m.Tell == true and not log.Hurry and log.Still then
			log.Hurry = true
			Delay(10, function()
				log.Hurry = false
				if not self.Destroyed and not Extra.Stopped and #log.Events > 0 then Extra.LogSend(log) end
			end)
		end
		return true
	end
	function win:PreviewBlocked(v)
		if self:_busy() or self._previewing or self.Destroyed then return false end
		local p = type(v) == "table" and v or { Reason = v }
		local why = type(p.Reason) == "string" and p.Reason:find("%S") and p.Reason:sub(1, 200) or "No reason given."
		local appeal = Extra.AppealLink(p.Appeal) or self._log and self._log.Appeal or ks and Extra.AppealLink(ks.Appeal, "KeySystem") or nil
		local shown = self.Visible
		self._previewing, self._blocked = true, true
		setFab(false)
		self:SetVisible(false)
		Extra.HushToasts(true)
		local cover = Extra.BlockedGui()
		Delay(0.35, function()
			if win.Destroyed then
				cover:Destroy()
				return
			end
			Delay(0.3, function()
				if win._previewing then gui.Enabled = false end
			end)
			local ends = Extra.EndsAt(p.Time ~= nil and Extra.ReadTime(p.Time) or 0)
			Extra.ShowBlocked(cover, win, { Blocked = why, Id = Library:GetDeviceId(), Ends = ends, Appeal = appeal }, function()
				Delay(0.6, function() cover:Destroy() end)
				win._previewing = false
				Extra.HushToasts(false)
				if win.Banned or win.Destroyed then return end
				gui.Enabled = true
				win._blocked = false
				if fabAlways then setFab(true) end
				if shown then win:SetVisible(true) elseif not fabAlways then setFab(true) end
			end)
		end)
		win._cover = cover
		return true
	end
	function win:_logRun()
		local log = self._log
		if not log then return end
		Spawn(Extra.LogTell, self, log)
		if log.Online and not log.Still then
			log.Still, log.Since = true, os.clock()
			Spawn(Extra.LogStill, self, log)
		end
		if log.Done then return end
		Spawn(function()
			Extra.LogAsk(log, false, self)
			win:_shut()
		end)
	end

	function win:OpenKey()
		if not ks then return end
		openModal("key", function(back, close) return KeyPanel(back, self, ks, close) end)
	end
	function win:CloseKey() closeModal("key") end
	function win:SetKeyButton(v)
		if not keyBtn then
			Report("SetKeyButton", ks and "the button is turned off with Button = false" or "this window has no KeySystem")
			return false
		end
		if not keyBtn.Set(v) then return false end
		keyBtn.Refresh()
		return true
	end

	function win:SetKeyTime(v)
		if not ks then
			Report("SetKeyTime", "this window has no KeySystem")
			return false
		end
		local o = Extra.KeyTimeSetup(v)
		if v and not o then return false end
		self._keyTime = o
		self._layTop()
		if self.KeyValid and not self._trial then Spawn(Extra.KeyTimeRun, self, ks) end
		return true
	end
	function win:SyncKeyTime()
		if not self._sync then
			Report("SyncKeyTime", "there's nothing to ask. Put TimeSync in KeySystem")
		else
			Extra.KeySyncTurn(self, ks)
		end
		return self:GetKeyTime()
	end
	function win:GetKeyTime()
		local state, left = Extra.KeyClock(self)
		if state == "Lifetime" then return math.huge end
		return (state == "Left" or state == "Over" or state == "Trial") and left or nil
	end

	local function trySavedKey()
		local p = precheck()
		if p.saved and not p.done then win._past = { Say = "Still checking your saved key...", Key = nil, Wait = p } end
		while not p.done do task.wait() end
		if win._past and win._past.Wait == p then win._past = nil end
		if pre == p then pre = nil end
		if p.dead or win.Destroyed then return false end
		if win:_shut() then return true end
		local trial = Extra.Trials[ks]
		if p.good then
			win:_acceptKey(p.key, true, p.trial and trial or nil)
			return true
		end
		if p.key and p.say then win._past = { Say = p.say, Key = not p.sure and p.key or nil, Wait = nil } end
		if trial and trial.Auto and trial.State == "new" then
			while win._blocked and not win.Destroyed do task.wait(0.1) end
			if win.Destroyed or win.KeyValid then return true end
			if Extra.TrialAsk(ks, true) then
				win:_acceptKey(nil, true, trial)
				return true
			end
			return win:_shut()
		end
		return false
	end
	function win:GetTrial()
		return self._trial and math.max(self._trial.Ends - os.clock(), 0) or nil
	end
	if not win._gated then
		Spawn(function()
			if not (ks and trySavedKey()) then win:_logRun() end
		end)
	end

	local function skipGate()
		if not win._gated or win.KeyValid then return end
		win._gated = false
		win:_logRun()
		local p = gatePanel
		gatePanel = nil
		if p then p:Close() end
		Delay(0.2, reveal)
	end

	local function closeGate()
		local p = gatePanel
		gatePanel = nil
		if p then p:Close() end
		win:Destroy()
	end

	function win:ForgetKey()
		if not ks then return end
		if pre then pre.dead = true end
		pre, self._past = nil, nil
		forgetKey(ks)
		if self.KeyValid or self._trial then self:_lockAgain(nil) end
	end
	function win:ResetTrial()
		local t, why = ks and Extra.Trials[ks], nil
		if not t then
			why = "this script has no free trial"
		elseif t.Check then
			Extra.TrialMark(t, false)
			why = "your own Check keeps the time, so reset it there"
		elseif t.Server then
			why = "your server keeps the time. Open its page and press Give a new trial"
		else
			Extra.TrialMark(t, false)
			local ok, gone = pcall(function()
				if isfile(t.Path) then delfile(t.Path) end
				return not isfile(t.Path)
			end)
			if not ok or not gone then why = "this executor can't delete files" end
		end
		if why then
			Report("Window:ResetTrial", why)
			return false, why
		end
		t.State, t.Ends, t.Next, t.Note = "new", 0, nil, nil
		if self._trial then
			self:_lockAgain(nil)
		elseif gatePanel then
			local p = gatePanel
			gatePanel = nil
			p:Close()
			Delay(0.35, function()
				if win.Destroyed or not win._gated or gatePanel then return end
				gatePanel = KeyPanel(gui, win, ks, closeGate, win._skippable and skipGate or nil, true)
			end)
		else
			closeModal("key")
		end
		return true
	end
	function win:_lockAgain(over)
		local tried, trial = self._trial ~= nil, Extra.Trials[ks]
		if trial and not tried and trial.State ~= "used" then
			trial.Asking = true
			Spawn(function()
				Extra.TrialAsk(ks, false, true)
				trial.Asking = false
				win:_shut()
			end)
		end
		self.KeyValid, self.Key, self.KeyFree, self.KeyInfo, self._trial = false, nil, false, nil, nil
		Extra.KeyStop(ks)

		local seen, items = {}, {}
		local function take(e)
			if not seen[e] then
				seen[e] = true
				items[#items + 1] = e
			end
		end
		for _, item in ipairs(self._premium) do
			if item._lock == nil then
				if item.Sections then
					for _, sec in ipairs(item.Sections) do
						for _, e in ipairs(sec._items) do take(e) end
					end
				elseif item._items then
					for _, e in ipairs(item._items) do take(e) end
				else
					take(item)
				end
			end
		end
		for _, tab in ipairs(over and ks.Required ~= false and self.Tabs or {}) do
			for _, sec in ipairs(tab.Sections) do
				for _, e in ipairs(sec._items) do take(e) end
			end
		end
		if ks.ResetOnForget ~= false then
			for _, e in ipairs(items) do
				if e._off then e:_off() end
				if RESETS[e.Type] and not e:IsLocked() and not sameValue(e:Get(), e._default) then e:Set(e._default) end
			end
		end
		for _, item in ipairs(self._premium) do
			if item._lock == nil then
				item._lock = newLock(true, item._keyReason)
				item:_applyLock()
			end
		end

		local cur = self.Current
		if cur and cur._lock and cur._noPreview then
			for _, t in ipairs(self.Tabs) do
				if not (t._lock and t._noPreview) then
					self:SelectTab(t)
					break
				end
			end
		end
		self:_planBack()
		if keyBtn then keyBtn.Refresh() end
		if not over and type(ks.OnForget) == "function" then Spawn(ks.OnForget) end

		closeModal()
		if ks.Required ~= false then
			self._gated = true
			setFab(false)
			self:SetVisible(false)
			Delay(0.35, function()
				local from = os.clock()
				while trial and trial.Asking and os.clock() - from < 3 do task.wait() end
				if win.Destroyed or win.Banned or not win._gated or gatePanel then return end
				gatePanel = KeyPanel(gui, win, ks, closeGate, nil, true)
			end)
		elseif over then
			Library:Notify({ Title = over.Key and "Key ended" or "Free trial", Content = over.Ended .. " Premium features are locked again.", Icon = "timer", Duration = 8 })
		else
			Library:Notify({
				Title = tried and "Free trial stopped" or "Key removed", Content = "Premium features are locked again.",
				Icon = tried and "timer" or "key", Duration = 4,
			})
		end
	end

	local function startUp()
		if win.Destroyed or win.Banned then return end
		if win._choosing then
			if win._picker then return end
			win._picker = Extra.PerfPick(gui, win, perf, function(choice)
				if win.Destroyed or win.Banned then return end
				win._choosing, win._picker = false, nil
				win:SetPerformance(choice, true)
				startUp()
			end)
			return
		end
		if not win._gated then
			runIntro()
			return
		end
		Spawn(function()
			local p = precheck()
			while not p.done and os.clock() - p.at < 3 do task.wait() end
			if p.done then
				if trySavedKey() then return end
			else
				Spawn(trySavedKey)
			end
			if win.Destroyed or not win._gated or gatePanel or win.Banned then return end
			gatePanel = KeyPanel(gui, win, ks, closeGate, win._skippable and skipGate or nil, true)
		end)
	end

	local function checkGame()
		if win.Destroyed or win.Banned then return end
		if win.GameSupported then
			win._blocked = false
			startUp()
			return
		end
		if type(games.OnUnsupported) == "function" then Spawn(games.OnUnsupported, game.PlaceId, game.GameId) end
		local panel
		local function leave(load)
			local p = panel
			panel = nil
			if not p then return end
			p:Close()
			win._asking = false
			if load then
				win._blocked = win.Banned
				Delay(0.25, startUp)
			else
				win:Destroy()
			end
		end
		win._asking = true
		panel = GamePanel(gui, win, games, gameNames, function() leave(false) end, function() leave(true) end)
	end

	local function afterSplash(how)
		win._intro = nil
		if win.Destroyed then return end
		win._arrive = how == "morph" and os.clock() or nil
		win._burst = how == "implode" and os.clock() or nil
		local rule = win._barred
		if not rule then
			checkGame()
			return
		end
		if type(rule.OnBlocked) == "function" then
			local missing = {}
			for _, c in ipairs(win._needs and win.ExecutorChecks or {}) do
				if c.Required and not c.Ok then missing[#missing + 1] = c.Key end
			end
			Spawn(rule.OnBlocked, Library.Executor.Name, missing)
		end
		local panel
		local function leave(load)
			local p = panel
			panel = nil
			if not p then return end
			p:Close()
			if load then
				win._barred, win.Blocked = nil, false
				Delay(0.25, checkGame)
			else
				win:Destroy()
			end
		end
		panel = ExecutorPanel(gui, win, function() leave(false) end, rule, rule.LoadAnyway == true and function() leave(true) end or nil)
	end

	local function arrival()
		if win.Destroyed or win.Visible or win._blocked or win._choosing then return nil end
		if win._gated then
			if pre and not pre.done then return "wait" end
			if not (pre and pre.good) then return nil end
		end
		local f, s = fit(), screen()
		return {
			Size = Vector2.new(W * f, H * f),
			Corner = math.floor(16 * Settings.Roundness + 0.5) * f,
			Center = Vector2.new(s.X * dragTarget.X.Scale + dragTarget.X.Offset, s.Y * dragTarget.Y.Scale + dragTarget.Y.Offset),
		}
	end

	if ks and win._gated and not win._blocked then
		local p = precheck()
		Spawn(function()
			while not p.done and not win.Destroyed do task.wait() end
			if not p.dead then win:_shut() end
		end)
	end
	win._intro = true
	if log then
		log.Window = win
		if log.Blocked then
			win:_shut()
			while coroutine.isyieldable() do coroutine.yield() end
			return win
		end
	end
	local ok, res = xpcall(Splash, debug.traceback, gui, title, o.Tagline or subtitle, afterSplash, arrival, win.ExecutorSupport, win._ownIcon, place)
	if ok then
		win._splash = res
	else
		Report("startup splash", res)
		afterSplash()
	end

	if win._barred and win._barred.Stop ~= false and coroutine.isyieldable() then
		while win._barred and not win.Destroyed do task.wait() end
		while win.Destroyed do coroutine.yield() end
	end
	return win
end

local function serialize(v)
	local t = typeof(v)
	if t == "Color3" then return { __c = { v.R, v.G, v.B } } end
	if t == "EnumItem" then return { __k = v.Name } end
	return v
end

local function deserialize(v)
	if type(v) == "table" then
		if v.__n then return nil end
		if v.__c then return Color3.new(v.__c[1], v.__c[2], v.__c[3]) end
		if v.__k then return asKey(v.__k) end
	end
	return v
end

Library.ConfigFolder = "NyxUI"

function Library:_raw(v) return serialize(v) end

function Library:_snapshot()
	local out = {}
	for flag, value in pairs(self.Flags) do out[flag] = serialize(value) end
	if out.NyxBase then out.NyxBase = Settings.Theme end
	for flag, opt in pairs(self.Options) do
		if out[flag] == nil and (opt.Type == "Keybind" or opt.Type == "Dropdown") then out[flag] = { __n = true } end
		if opt._held ~= nil then out[flag] = opt._held.Raw end
	end
	for flag, raw in pairs(Extra.Kept) do out[flag] = raw end
	return out
end

function Library:GetConfig()
	return HttpService:JSONEncode(self:_snapshot())
end

function Library:SaveConfig(name)
	if not writefile then return false, "writefile unavailable" end
	name = Extra.Clean(name)
	if name == "" then return false, "no name given" end
	Extra.MakeFolder()
	local ok, err = pcall(writefile, self.ConfigFolder .. "/" .. name .. ".json", self:GetConfig())
	if not ok then return false, tostring(err) end
	return true
end

function Library:LoadConfig(name)
	if not (readfile and isfile) then return false, "readfile unavailable" end
	name = Extra.Clean(name)
	local path = self.ConfigFolder .. "/" .. name .. ".json"
	if not isfile(path) then return false, "no such config" end
	local ok, data = pcall(function() return HttpService:JSONDecode(readfile(path)) end)
	if not ok or type(data) ~= "table" then return false, "corrupt config" end
	for _, late in ipairs({ false, true }) do
		for flag, value in pairs(data) do
			local opt = self.Options[flag]
			if opt and opt.Set and (opt._late == true) == late then
				local v = deserialize(value)
				if type(opt.IsLocked) == "function" and opt._applyLock and opt:IsLocked() then
					opt._held = { Raw = value, Value = v, Run = nil }
				elseif opt.Type == "Toggle" and opt._told == v and opt:Get() == v then
					opt._held = nil
				elseif v ~= nil or opt:Get() ~= nil then
					Extra.Fill(Extra.Loaded(opt, value), function() opt:Set(v) end)
				end
			elseif not opt and Extra.Kept[flag] ~= nil then
				Extra.Kept[flag] = value
			end
		end
	end
	return true
end

function Library:ListConfigs()
	local out = {}
	if type(listfiles) ~= "function" then return out end
	local ok, files = pcall(function()
		if isfolder and not isfolder(self.ConfigFolder) then return {} end
		return listfiles(self.ConfigFolder)
	end)
	if not ok or type(files) ~= "table" then return out end
	for _, f in ipairs(files) do
		local n = tostring(f):match("([^/\\]+)%.json$")
		if n then out[#out + 1] = n end
	end
	table.sort(out, function(a, b) return string.lower(a) < string.lower(b) end)
	return out
end

function Library:DeleteConfig(name)
	if type(delfile) ~= "function" then return false, "delfile unavailable" end
	name = Extra.Clean(name)
	local path = self.ConfigFolder .. "/" .. name .. ".json"
	if isfile and not isfile(path) then return false, "no such config" end
	local ok, err = pcall(delfile, path)
	if not ok then return false, tostring(err) end
	if string.lower(self:GetAutoload() or "") == string.lower(name) then self:SetAutoload(nil) end
	return true
end

function Library:GetAutoload()
	if not (readfile and isfile) then return nil end
	local path = self.ConfigFolder .. "/autoload.txt"
	local ok, name = pcall(function() return isfile(path) and readfile(path) or nil end)
	name = ok and name and Extra.Clean(name) or nil
	return name ~= "" and name or nil
end

function Library:SetAutoload(name)
	local path = self.ConfigFolder .. "/autoload.txt"
	if name == nil or name == false or name == "" then
		if delfile and isfile and isfile(path) then pcall(delfile, path) end
		return true
	end
	if not writefile then return false, "writefile unavailable" end
	Extra.MakeFolder()
	local ok, err = pcall(writefile, path, Extra.Clean(name))
	return ok, not ok and tostring(err) or nil
end

function Extra.Overlays()
	local boards, groups = {}, {}
	local ticking, clock = false, 0
	local fps, frames, acc = 60, 0, 0
	local born, seenStats = os.time(), setmetatable({}, { __mode = "k" })
	local SIDES = {
		Top    = { 0.5, 1, 0, -1 },
		Bottom = { 0.5, 0, 0, 1 },
		Left   = { 1, 0.5, -1, 0 },
		Right  = { 0, 0.5, 1, 0 },
		Center = { 0.5, 0.5, 0, 0 },
	}

	local function sideOf(name)
		if name == nil then return "Top" end
		local n = tostring(name):lower()
		if n == "above" then n = "top" elseif n == "below" then n = "bottom" elseif n == "middle" then n = "center" end
		for k in pairs(SIDES) do
			if k:lower() == n then return k end
		end
		Report("Billboard", "Side \"" .. tostring(name) .. "\" isn't one of Top, Bottom, Left, Right or Center. Using Top")
		return "Top"
	end

	local function comma(v)
		local n = tonumber(v)
		if not n then return tostring(v) end
		if n ~= n or n == math.huge or n == -math.huge then return tostring(v) end
		local whole = string.format("%.0f", math.abs(n) >= 1000 and math.floor(math.abs(n) + 0.5) or math.floor(math.abs(n)))
		local rest = ""
		if math.abs(n) < 1000 and n % 1 ~= 0 then
			rest = string.format("%.2f", math.abs(n) % 1):gsub("^0", ""):gsub("0+$", "")
			if rest:sub(1, 1) ~= "." then
				whole = tostring(tonumber(whole) + 1)
				rest = ""
			elseif rest == "." then
				rest = ""
			end
		end
		local out = whole:reverse():gsub("(%d%d%d)", "%1,"):reverse():gsub("^,", "")
		return (n < 0 and "-" or "") .. out .. rest
	end

	local function box(cf, size)
		local r, u, l = cf.RightVector, cf.UpVector, cf.LookVector
		local function half(k) return (math.abs(r[k]) * size.X + math.abs(u[k]) * size.Y + math.abs(l[k]) * size.Z) / 2 end
		return math.max(half("X"), half("Z")), half("Y")
	end

	local function locate(target)
		if type(target) == "function" then target = target() end
		if type(target) == "string" then target = Players:FindFirstChild(target) end
		if typeof(target) ~= "Instance" then return nil end
		local at = { Target = target }
		local model = target
		if target:IsA("Player") then
			at.Player = target
			model = target.Character
			if not model then return at end
		end
		at.Model = model
		if model:IsA("Attachment") then
			at.Part, at.Shift, at.Wide, at.Up, at.Down = model, Vector3.new(), 0, 0, 0
			at.Spot = model.WorldPosition
			return at
		end
		if model:IsA("BasePart") then
			local w, h = box(model.CFrame, model.Size)
			at.Part, at.Shift, at.Wide, at.Up, at.Down = model, Vector3.new(), w, h, h
			at.Spot = model.Position
			return at
		end
		local hum = model:FindFirstChildOfClass("Humanoid")
		local root = hum and model:FindFirstChild("HumanoidRootPart")
		at.Humanoid = hum
		if root then
			local tall = math.min(root.Size.Y, 6)
			local head = model:FindFirstChild("Head")
			at.Part, at.Shift = root, Vector3.new()
			at.Wide = math.min(root.Size.X, 6) / 2 + 1
			at.Up = tall / 2 + math.min(head and head.Size.Y or 1, 4) + 0.4
			at.Down = hum.HipHeight > 0 and hum.HipHeight + tall / 2 or tall * 1.5
			at.Spot = root.Position
			return at
		end
		local part = model:IsA("Model") and model.PrimaryPart or model:FindFirstChildWhichIsA("BasePart", true)
		if not part then return at end
		local cf, size = part.CFrame, part.Size
		if model:IsA("Model") then cf, size = model:GetBoundingBox() end
		local w, h = box(cf, size)
		at.Part, at.Wide, at.Up, at.Down = part, w, h, h
		at.Shift = Vector3.new(cf.Position.X - part.Position.X, cf.Position.Y - part.Position.Y, cf.Position.Z - part.Position.Z)
		at.Spot = cf.Position
		return at
	end

	local function away(spot)
		local char = LocalPlayer.Character
		local root = char and char:FindFirstChild("HumanoidRootPart")
		local from = root and root.Position
		if not from then
			local cam = workspace.CurrentCamera
			from = cam and cam.CFrame.Position
		end
		if not (from and spot) then return 0 end
		local x, y, z = spot.X - from.X, spot.Y - from.Y, spot.Z - from.Z
		return math.sqrt(x * x + y * y + z * z)
	end

	local function reach(o, spot, high)
		local cam = workspace.CurrentCamera
		if not cam or not spot then return nil, 40, nil end
		local from = cam.CFrame.Position
		local x, y, z = spot.X - from.X, spot.Y - from.Y, spot.Z - from.Z
		local d = math.max(math.sqrt(x * x + y * y + z * z), 0.1)
		local full = tonumber(o.FullSizeDistance)
		if not full then full = 40 * (high > 0 and math.clamp(high / 5.6, 0.6, 4) or 1) end
		local zoom = math.tan(math.rad(math.clamp(cam.FieldOfView, 1, 120)) / 2) / 0.7002
		return d * zoom, math.max(full, 0.1), d
	end

	local function shrink(o, spot, high, target, small)
		local rule = o.ScaleWithDistance
		if rule == false then return 1 end
		local far, full, d = reach(o, spot, high)
		if not far then return 1 end
		if type(rule) == "function" then return math.clamp(tonumber(rule(d, target)) or 1, 0.05, 10) end
		local most = tonumber(o.MaxScale) or 1
		local least = tonumber(o.MinScale)
		local px = tonumber(o.MinTextSize) or (o.MinTextSize == nil and not least and 11) or 0
		least = math.max(least or (px > 0 and 0.05) or 0.3, 0.05)
		if px > 0 and small then least = math.max(least, math.min(px / small, most)) end
		local rate = math.clamp(tonumber(o.ShrinkRate) or 0.4, 0, 1)
		return math.clamp((full / far) ^ rate, least, math.max(most, least))
	end

	local function number(v, at)
		if v == nil then return "-" end
		local n = tonumber(v)
		if not (at and at.Short) or not n or math.abs(n) < 1000 or n ~= n or math.abs(n) == math.huge then return comma(v) end
		local marks = { "K", "M", "B", "T", "Qa", "Qi" }
		local i, size = 0, math.abs(n)
		while size >= 999.5 and i < #marks do
			size = size / 1000
			i = i + 1
		end
		local text = string.format(size < 10 and "%.2f" or size < 100 and "%.1f" or "%.0f", size)
		if text:find("%.") then text = text:gsub("0+$", ""):gsub("%.$", "") end
		return (n < 0 and "-" or "") .. text .. marks[i]
	end

	local function statOf(at, name)
		local ls = at.Target:FindFirstChild("leaderstats")
		local v = ls and ls:FindFirstChild(name)
		if not v then return nil end
		local now = v.Value
		local n = tonumber(now)
		if not n then return now end
		local mine = seenStats[at.Target]
		if not mine then
			mine = {}
			seenStats[at.Target] = mine
		end
		if not mine[name] then mine[name] = { n, os.time() } end
		return n, mine[name]
	end

	local TOKENS = {
		name = function(at) return at.Player and at.Player.DisplayName or at.Target.Name end,
		username = function(at) return at.Target.Name end,
		distance = function(at) return comma(math.floor(at.Distance + 0.5)) end,
		health = function(at) return at.Humanoid and number(math.ceil(at.Humanoid.Health), at) or "-" end,
		maxhealth = function(at) return at.Humanoid and number(math.ceil(at.Humanoid.MaxHealth), at) or "-" end,
		percent = function(at)
			local h = at.Humanoid
			if not h or h.MaxHealth <= 0 then return "-" end
			return tostring(math.ceil(math.clamp(h.Health / h.MaxHealth, 0, 1) * 100))
		end,
		tool = function(at)
			local t = at.Model and at.Model:FindFirstChildOfClass("Tool")
			return t and t.Name or "Nothing"
		end,
		team = function(at) return at.Player and at.Player.Team and at.Player.Team.Name or "No team" end,
		stat = function(at, name) return number(statOf(at, name), at) end,
		gained = function(at, name)
			local now, first = statOf(at, name)
			return first and number(now - first[1], at) or "-"
		end,
		rate = function(at, name)
			local now, first = statOf(at, name)
			if not first then return "-" end
			local hours = (os.time() - first[2]) / 3600
			return number(hours > 0.0025 and math.floor((now - first[1]) / hours + 0.5) or 0, at)
		end,
		fps = function() return tostring(fps) end,
		ping = function()
			local ok, v = pcall(function() return LocalPlayer:GetNetworkPing() * 1000 end)
			return ok and type(v) == "number" and tostring(math.floor(v + 0.5)) or "-"
		end,
		time = function(_, arg) return arg == "12" and (os.date("%I:%M %p"):gsub("^0", "")) or os.date("%H:%M") end,
		session = function()
			local s = math.max(os.time() - born, 0)
			local h, m = math.floor(s / 3600), math.floor(s / 60) % 60
			return h > 0 and string.format("%d:%02d:%02d", h, m, s % 60) or string.format("%d:%02d", m, s % 60)
		end,
		players = function() return tostring(#Players:GetPlayers()) end,
		attr = function(at, name)
			local v = at.Target:GetAttribute(name)
			if v == nil and at.Model then v = at.Model:GetAttribute(name) end
			return number(v, at)
		end,
	}

	local LOOSE = { fps = true, ping = true, time = true, session = true, players = true }

	local function textOf(v, at, own, short)
		at.Short = short == true
		if type(v) == "function" then v = v(at.Target, at.Model) end
		if v == nil or v == false then return "" end
		at.Short = short == true
		if type(v) == "number" then return number(v, at) end
		return (tostring(v):gsub("{([%a_]+):?([^{}]*)}", function(key, arg)
			local mine = own and own[key]
			if mine ~= nil then
				if type(mine) == "function" then mine = mine(at.Target, at.Model, arg) end
				return type(mine) == "number" and number(mine, at) or mine ~= nil and tostring(mine) or ""
			end
			local f = TOKENS[key:lower()]
			if not f then return nil end
			if at.Target == nil and not LOOSE[key:lower()] then return "-" end
			return f(at, arg)
		end))
	end

	local function share(at)
		local h = at.Humanoid
		return h and h.MaxHealth > 0 and math.clamp(h.Health / h.MaxHealth, 0, 1) or nil
	end

	local function colorOf(c, at, default, part)
		if type(c) == "function" then c = c(at.Target, at.Model) end
		if c == "Health" then
			local p = part or share(at) or 1
			if p > 0.5 then return Theme.Warning:Lerp(Theme.Success, (p - 0.5) * 2) end
			return Theme.Danger:Lerp(Theme.Warning, p * 2)
		end
		if c == "Team" then
			c = at.Player and at.Player.Team and at.Player.TeamColor.Color or nil
		end
		if type(c) == "string" then c = Theme[c] or Extra.Hex(c) or c end
		if typeof(c) == "Color3" then return c end
		local look = c ~= nil and Extra.TextLook(c) or nil
		if look then return Extra.StopAt(look.Read(), 0.5) end
		return Theme[default]
	end

	local FACES = {
		Regular = "BuilderSans", Medium = "BuilderSansMedium", Bold = "BuilderSansBold", Heavy = "BuilderSansExtraBold", Mono = "RobotoMono",
	}
	local gauges = {}
	local function fontOf(f, fallback)
		if type(f) == "string" and Fonts[f] then fallback, f = f, nil end
		if typeof(f) == "Font" then return f, Enum.Font.GothamBold end
		if typeof(f) == "EnumItem" then
			local ok, face = pcall(Font.fromEnum, f)
			if ok then return face, f end
		end
		if type(f) == "string" then
			local ok, item = pcall(function() return Enum.Font[f] end)
			if ok and item then
				local ok2, face = pcall(Font.fromEnum, item)
				if ok2 then return face, item end
			end
			Report("Billboard", "Font \"" .. f .. "\" isn't a Roblox font. Using the normal one")
		end
		local g = gauges[fallback]
		if not g then
			local ok, item = pcall(function() return Enum.Font[FACES[fallback]] end)
			g = ok and item or (fallback == "Bold" or fallback == "Heavy") and Enum.Font.GothamBold or Enum.Font.GothamMedium
			gauges[fallback] = g
		end
		return Fonts[fallback], g
	end

	local function value(v, at)
		if type(v) == "function" then return v(at.Target, at.Model) end
		return v
	end

	local function passes(rule, at)
		if type(rule) == "function" then return rule(Library.Flags, at.Target, at.Model) and true or false end
		return rule == nil or Extra.Test(rule)
	end

	local function pieces(v)
		if v == nil or v == false then return {} end
		if type(v) ~= "table" then return { { Text = v } } end
		if v.Text ~= nil or v.Icon ~= nil or v.Image ~= nil or v[1] == nil then return { v } end
		local out = {}
		for i, p in ipairs(v) do out[i] = type(p) == "table" and p or { Text = p } end
		return out
	end

	local function setup(spec, first)
		if type(spec) ~= "table" then spec = { spec } end
		if spec.Bar ~= nil then return { spec = spec, kind = "bar" } end
		if spec.Line then return { spec = spec, kind = "line" } end
		if type(spec.Buttons) == "table" then return { spec = spec, kind = "buttons" } end
		if type(spec.Build) == "function" then return { spec = spec, kind = "own" } end
		local left, center, right = spec.Left, spec.Center, spec.Right
		if spec.Text ~= nil or spec.Icon ~= nil or spec.Image ~= nil then
			left = spec
		elseif #spec >= 3 then
			left, center, right = left or spec[1], center or spec[2], right or spec[3]
		else
			left, right = left or spec[1], right or spec[2]
		end
		local r = { spec = spec, kind = "text", cells = {} }
		local function put(list, where, color, bold)
			for _, p in ipairs(pieces(list)) do
				local b = p.Bold
				if b == nil then b = spec.Bold end
				if b == nil then b = bold end
				r.cells[#r.cells + 1] = {
					spec = p, where = where, bold = b, default = color, dye = nil, ink = nil,
					color = p.Color or spec.Color,
					size = math.clamp(tonumber(p.Size) or tonumber(spec.Size) or (first and bold and 15) or 13, 4, 80),
				}
			end
		end
		put(left, "Left", first and "Text" or "SubText", first)
		put(center, "Center", first and "Text" or "SubText", first)
		put(right, "Right", first and "SubText" or "Accent", not first)
		return r
	end

	local function picture(v)
		if type(v) == "number" then return "rbxassetid://" .. string.format("%.0f", v) end
		if type(v) ~= "string" then return nil end
		if IconData[v] then return "rbxassetid://" .. IconData[v] end
		if v:match("^%d+$") then return "rbxassetid://" .. v end
		local emoji = Extra.EmojiOf(v)
		if emoji then return Extra.EmojiImage(emoji) end
		return v:find("://") and v or nil
	end

	local function portrait(v, at)
		v = value(v, at)
		if v == "Avatar" then
			return at.Player and "rbxthumb://type=AvatarHeadShot&id=" .. string.format("%.0f", at.Player.UserId) .. "&w=150&h=150" or nil
		end
		if v == "UserIcon" then
			local look = Extra.UserIcon(at.Player)
			return look and look.Image or nil
		end
		return picture(v)
	end

	local function copyOf(o)
		local out = {}
		for key, v in pairs(o) do out[key] = v end
		return out
	end

	local function rowset(body, o, live, grab)
		local e = { Rows = {}, side = "Right" }
		local rows, k, tall, space, near, mid = e.Rows, 1, 1, 2, 4, 16

		local function lineup(r)
			local how = r.spec.Align or o.Align
			if how == nil then return nil end
			how = tostring(how):lower()
			if how == "auto" then return e.side == "Left" and "Right" or e.side == "Right" and "Left" or "Center" end
			if how == "left" then return "Left" elseif how == "center" then return "Center" elseif how == "right" then return "Right" end
			if how ~= "spread" then Report("Billboard", "Align \"" .. how .. "\" isn't one of Spread, Auto, Left, Center or Right. Using Spread") end
			return nil
		end

		local function makeCell(r, c)
			if o.Background == false and c.default == "SubText" then c.default = "Text" end
			local color = colorOf(nil, {}, c.default)
			local spec = c.spec
			c.text = ""
			if spec.Text ~= nil then
				local f, gauge = fontOf(spec.Font or r.spec.Font or o.Font, c.bold and "Bold" or "Medium")
				c.gauge = gauge
				c.label = New("TextLabel", {
					Text = "", TextSize = math.max(math.floor(c.size * k + 0.5), 4), FontFace = f, TextColor3 = color,
					TextXAlignment = Enum.TextXAlignment[c.where], TextTruncate = Enum.TextTruncate.AtEnd,
					RichText = spec.RichText == true, Parent = r.root,
				})
				local edge = o.TextOutline
				if edge == nil then edge = o.Background == false end
				if edge then
					c.edge = New("UIStroke", { Color = typeof(edge) == "Color3" and edge or BLACK, Thickness = math.max(1.2 * k, 1), Transparency = 0.25, Parent = c.label })
				end
			end
			if spec.Icon ~= nil or spec.Image ~= nil then
				c.side = math.floor((tonumber(spec.IconSize) or c.size + 1) * tall + 0.5)
				c.pic = New("ImageLabel", {
					BackgroundTransparency = 1, AnchorPoint = Vector2.new(0, 0.5), Size = UDim2.fromOffset(c.side, c.side),
					ScaleType = Enum.ScaleType.Fit, ImageColor3 = spec.Image ~= nil and WHITE or color, Visible = false, Parent = r.root,
				})
				if tonumber(spec.ImageCorner) then New("UICorner", { CornerRadius = UDim.new(0, spec.ImageCorner * k), Parent = c.pic }) end
			end
			return math.floor(math.max((c.size + 5) * tall, c.side or 0) + 0.5)
		end

		local function makeButton(r, spec)
			local p = { spec = spec, text = "", over = false, base = nil, high = nil, dye = nil, ink = nil }
			local btn = New("TextButton", { Text = "", BackgroundTransparency = 0, ClipsDescendants = true, Visible = false, Parent = r.root })
			New("UICorner", { CornerRadius = UDim.new(0, math.floor((tonumber(spec.Corner) or 7 * Settings.Roundness) * k + 0.5)), Parent = btn })
			p.line = New("UIStroke", { Thickness = 1, Transparency = 0.45, Color = Theme.Stroke, ApplyStrokeMode = Enum.ApplyStrokeMode.Border, Parent = btn })
			local f, gauge = fontOf(spec.Font or o.Font, "Bold")
			p.gauge = gauge
			p.label = New("TextLabel", {
				Text = "", TextSize = math.max(math.floor((tonumber(spec.Size) or 12) * k + 0.5), 4), FontFace = f,
				TextXAlignment = Enum.TextXAlignment.Left, TextTruncate = Enum.TextTruncate.AtEnd, TextColor3 = Theme.Text, Parent = btn,
			})
			if spec.Icon ~= nil or spec.Image ~= nil then
				p.side = math.floor((tonumber(spec.IconSize) or 14) * tall + 0.5)
				p.pic = New("ImageLabel", {
					BackgroundTransparency = 1, AnchorPoint = Vector2.new(0, 0.5), Size = UDim2.fromOffset(p.side, p.side), ScaleType = Enum.ScaleType.Fit, Parent = btn,
				})
			end
			p.btn = btn
			btn.MouseEnter:Connect(Guard(function()
				p.over = true
				Spring(btn, { BackgroundColor3 = p.high or Theme.Hover }, Presets.Smooth)
			end))
			btn.MouseLeave:Connect(Guard(function()
				p.over = false
				Spring(btn, { BackgroundColor3 = p.base or Theme.Element }, Presets.Smooth)
			end))
			btn.InputBegan:Connect(Guard(function(input) if IsPointer(input) then Ripple(btn, input) end end))
			btn.MouseButton1Click:Connect(Extra.HudTap(Guard(function()
				if type(spec.Callback) == "function" and e.at then Spawn(spec.Callback, e.at.Target, e.at.Model) end
			end, "Button")))
			if grab then grab(btn) end
			return p
		end

		local function makeClick(r)
			local hit = New("TextButton", { Name = "Hit", Text = "", Size = UDim2.fromScale(1, 1), BackgroundColor3 = WHITE, BackgroundTransparency = 1, ZIndex = 5, Parent = r.root })
			New("UICorner", { CornerRadius = UDim.new(0, math.floor(6 * Settings.Roundness * k + 0.5)), Parent = hit })
			hit.MouseEnter:Connect(Guard(function() Spring(hit, { BackgroundTransparency = 0.92 }, Presets.Smooth) end))
			hit.MouseLeave:Connect(Guard(function() Spring(hit, { BackgroundTransparency = 1 }, Presets.Smooth) end))
			hit.MouseButton1Click:Connect(Extra.HudTap(Guard(function()
				if type(r.spec.OnClick) == "function" and e.at then Spawn(r.spec.OnClick, e.at.Target, e.at.Model) end
			end, "OnClick")))
			if grab then grab(hit) end
		end

		function e.build(list, scale, first)
			for _, r in ipairs(rows) do r.root:Destroy() end
			rows = {}
			e.Rows = rows
			k = scale
			tall = k * Settings.TextScale
			space = math.floor((tonumber(o.RowGap) or 2) * k + 0.5)
			near = math.floor(4 * k)
			mid = math.floor((tonumber(o.ColumnGap) or 16) * k)
			for i, spec in ipairs(type(list) == "table" and list or { list }) do
				local r = setup(spec, first ~= false and i == 1)
				r.root = New("Frame", { Name = "Row" .. i, BackgroundTransparency = 1, Visible = false, Parent = body })
				local high = 0
				if r.kind == "bar" then
					high = math.max((tonumber(r.spec.Height) or 4) * k, 2)
					r.track = New("Frame", { Name = "Track", Size = UDim2.fromScale(1, 1), BackgroundTransparency = 0.1, Parent = r.root })
					r.fill = New("Frame", { Name = "Fill", Size = UDim2.fromScale(0, 1), Parent = r.track })
					local round = r.spec.Corner and UDim.new(0, r.spec.Corner * k) or UDim.new(1, 0)
					New("UICorner", { CornerRadius = round, Parent = r.track })
					New("UICorner", { CornerRadius = round, Parent = r.fill })
					if r.spec.Color2 ~= nil then r.tone = New("UIGradient", { Parent = r.fill }) end
				elseif r.kind == "line" then
					high = math.max((tonumber(r.spec.Height) or 1) * k, 1)
					r.root.BackgroundTransparency = math.clamp(tonumber(r.spec.Transparency) or 0.3, 0, 1)
				elseif r.kind == "own" then
					high = (tonumber(r.spec.Height) or 20) * k
				elseif r.kind == "buttons" then
					high = (tonumber(r.spec.Height) or 28) * k
					r.buttons = {}
					for n, spec2 in ipairs(r.spec.Buttons) do r.buttons[n] = makeButton(r, type(spec2) == "table" and spec2 or { Text = spec2 }) end
				else
					for _, c in ipairs(r.cells) do high = math.max(high, makeCell(r, c)) end
					if tonumber(r.spec.Height) then high = r.spec.Height * k end
				end
				if type(r.spec.OnClick) == "function" then makeClick(r) end
				r.high = math.floor(high + 0.5)
				rows[i] = r
			end
		end

		local function fillBar(r, at)
			local v = r.spec.Bar
			local health = v == true or v == "Health"
			if health then v = share(at) else v = tonumber(value(v, at)) end
			local most = tonumber(value(r.spec.Max, at))
			if v and most then v = most > 0 and v / most or 0 end
			if v == nil or v ~= v then return false end
			v = math.clamp(v, 0, 1)
			local one = colorOf(r.spec.Color or health and "Health" or nil, at, "Accent", v)
			if r.tone then
				local two = colorOf(r.spec.Color2, at, "Accent2", v)
				if r.one ~= one or r.two ~= two then
					r.fill.BackgroundColor3 = WHITE
					r.tone.Color = ColorSequence.new(one, two)
				end
				r.two = two
			elseif r.one ~= one then
				r.fill.BackgroundColor3 = one
			end
			r.one = one
			local back = colorOf(r.spec.Track, at, "Hover", v)
			if r.track.BackgroundColor3 ~= back then r.track.BackgroundColor3 = back end
			if r.value ~= v then
				if r.value and live() and o.Fade ~= false then
					Spring(r.fill, { Size = UDim2.fromScale(v, 1) }, Presets.Smooth)
				else
					Snap(r.fill, { Size = UDim2.fromScale(v, 1) })
				end
				r.value = v
			end
			return true
		end

		local function fillText(r, at)
			local any = false
			for _, c in ipairs(r.cells) do
				local on = passes(c.spec.ShowIf, at)
				if c.label then
					c.text = on and textOf(c.spec.Text, at, o.Tokens, c.spec.Short) or ""
					if c.label.Text ~= c.text then c.label.Text = c.text end
				end
				local want = c.color
				if type(want) == "function" then want = want(at.Target, at.Model) end
				local color = colorOf(want, at, c.default)
				if c.label and not Extra.InkLabel(c, c.label, want, color) and c.label.TextColor3 ~= color then c.label.TextColor3 = color end
				if c.pic then
					local img
					if on then img = portrait(c.spec.Image ~= nil and c.spec.Image or c.spec.Icon, at) end
					c.showPic = img ~= nil
					if img and c.pic.Image ~= img then c.pic.Image = img end
					local paint = c.spec.IconColor and colorOf(c.spec.IconColor, at, c.default) or c.spec.Image == nil and color or WHITE
					if c.pic.ImageColor3 ~= paint then c.pic.ImageColor3 = paint end
				end
				c.on = on and (c.text ~= "" or c.label == nil and c.showPic == true)
				any = any or c.on
			end
			return any
		end

		local function fillButtons(r, at)
			local any = false
			for _, p in ipairs(r.buttons) do
				p.on = passes(p.spec.ShowIf, at)
				if p.on then
					any = true
					p.text = textOf(p.spec.Text or p.spec.Name, at, o.Tokens)
					if p.label.Text ~= p.text then p.label.Text = p.text end
					local base = p.spec.Color ~= nil and colorOf(p.spec.Color, at, "Element") or p.spec.Primary and Theme.Accent or p.spec.Danger and Theme.Danger or Theme.Element
					local want = p.spec.TextColor
					if type(want) == "function" then want = want(at.Target, at.Model) end
					local ink = want ~= nil and colorOf(want, at, "Text") or nil
					if not ink then
						local bright = base.R * 0.3 + base.G * 0.59 + base.B * 0.11
						ink = bright > 0.5 and Color3.fromRGB(16, 14, 20) or Theme.Text
					end
					if p.base ~= base then
						p.base, p.high = base, base == Theme.Element and Theme.Hover or base:Lerp(WHITE, 0.14)
						Snap(p.btn, { BackgroundColor3 = p.over and p.high or base })
						p.line.Enabled = base == Theme.Element
					end
					if p.line.Color ~= Theme.Stroke then p.line.Color = Theme.Stroke end
					if not Extra.InkLabel(p, p.label, want, ink) and p.label.TextColor3 ~= ink then p.label.TextColor3 = ink end
					if p.pic then
						local img = portrait(p.spec.Image ~= nil and p.spec.Image or p.spec.Icon, at)
						p.showPic = img ~= nil
						if img and p.pic.Image ~= img then p.pic.Image = img end
						local tint = p.spec.Image ~= nil and WHITE or ink
						if p.pic.ImageColor3 ~= tint then p.pic.ImageColor3 = tint end
						p.pic.Visible = p.showPic
					end
				end
				if p.btn.Visible ~= p.on then p.btn.Visible = p.on end
			end
			return any
		end

		function e.fill(at, card, limit, keep)
			local any, count = false, 0
			e.at = at
			for i, r in ipairs(rows) do
				local on = limit == nil or i <= limit
				if on and keep and r.spec.KeepFar ~= true then on = r.spec.KeepFar ~= false and count < keep end
				on = on and passes(r.spec.ShowIf, at)
				if on then
					if r.kind == "bar" then
						on = fillBar(r, at)
					elseif r.kind == "text" then
						on = fillText(r, at)
					elseif r.kind == "buttons" then
						on = fillButtons(r, at)
					elseif r.kind == "line" then
						local c = colorOf(r.spec.Line ~= true and r.spec.Line or r.spec.Color, at, "Stroke")
						if r.root.BackgroundColor3 ~= c then r.root.BackgroundColor3 = c end
					else
						if not r.built then
							r.built = true
							r.spec.Build(r.root, at.Target, card)
						end
						if type(r.spec.Update) == "function" then
							local back = r.spec.Update(r.root, at.Target, at.Model)
							on = back ~= false
							if type(back) == "number" then r.high = math.max(math.floor(back * k + 0.5), 0) end
						end
					end
				end
				r.on = on
				if r.root.Visible ~= on then r.root.Visible = on end
				if on and r.kind ~= "line" then any, count = true, count + 1 end
			end
			return any
		end

		function e.smallest()
			local least = nil
			for _, r in ipairs(rows) do
				if r.on and r.kind == "text" then
					for _, c in ipairs(r.cells) do
						if c.on and c.label then least = math.min(least or math.huge, c.label.TextSize) end
					end
				end
			end
			return least
		end

		local function long(item, label, rich)
			if item.sized ~= item.text then
				item.sized = item.text
				local plain = rich and item.text:gsub("<[^>]->", "") or item.text
				item.long = plain == "" and 0 or math.ceil(TextService:GetTextSize(plain, label.TextSize, item.gauge, Vector2.new(4000, 400)).X * 1.03) + 2
			end
			return item.long
		end

		function e.measure()
			local need, sig = 0, ""
			for i, r in ipairs(rows) do
				if r.on then
					sig = sig .. "|" .. i
					if r.kind == "text" then
						r.zone = { Left = 0, Center = 0, Right = 0 }
						for _, c in ipairs(r.cells) do
							c.wide = 0
							if c.on then
								local text = c.label and long(c, c.label, c.spec.RichText == true) or 0
								c.lead = c.showPic and c.side + (text > 0 and near or 0) or 0
								c.wide = c.lead + text
								local z = r.zone[c.where]
								r.zone[c.where] = z + (z > 0 and near or 0) + c.wide
							end
							sig = sig .. ":" .. c.wide
						end
						local z = r.zone
						r.how = lineup(r)
						if r.how then
							local sum, pace = 0, math.floor(6 * k)
							for _, w in pairs(z) do if w > 0 then sum = sum + (sum > 0 and pace or 0) + w end end
							sig = sig .. r.how
							need = math.max(need, sum)
						end
						local sides = math.max(z.Left, z.Right)
						local sum = r.how and 0 or z.Center > 0 and (sides > 0 and z.Center + 2 * (sides + mid) or z.Center) or z.Left + z.Right + (z.Left > 0 and z.Right > 0 and mid or 0)
						need = math.max(need, sum)
					elseif r.kind == "buttons" then
						local most, n = 0, 0
						for _, p in ipairs(r.buttons) do
							p.wide = 0
							if p.on then
								n = n + 1
								local text = long(p, p.label)
								p.lead = p.showPic and p.side + (text > 0 and near or 0) or 0
								p.wide = p.lead + text
								most = math.max(most, p.wide)
							end
							sig = sig .. ":" .. p.wide
						end
						need = math.max(need, n * (most + 16 * k) + math.max(n - 1, 0) * 6 * k)
					else
						if r.kind == "own" then sig = sig .. ":" .. r.high end
						if tonumber(r.spec.Width) then
							need = math.max(need, r.spec.Width * k)
						elseif r.kind == "bar" and lineup(r) then
							need = math.max(need, 60 * k)
						end
					end
				end
			end
			return need, sig
		end

		local function placeText(r, width)
			local z = r.zone
			local right = math.min(z.Right, z.Left > 0 and math.floor(width * 0.7) or width)
			local room = {
				Right = right,
				Left = math.min(z.Left, right > 0 and width - right - math.min(mid, 8) or width),
				Center = math.min(z.Center, width),
			}
			local x = { Left = 0, Right = width - right, Center = math.floor((width - room.Center) / 2) }
			local stop = { Left = room.Left, Right = width, Center = x.Center + room.Center }
			if r.how then
				local pace, sum = math.floor(6 * k), 0
				for _, w in pairs(z) do if w > 0 then sum = sum + (sum > 0 and pace or 0) + w end end
				local cut = math.max(sum - width, 0)
				local from = r.how == "Left" and 0 or math.floor((width - sum + cut) / (r.how == "Center" and 2 or 1))
				for _, where in ipairs({ "Left", "Center", "Right" }) do
					local w = z[where]
					if w > 0 then
						local less = math.min(cut, math.max(w - 12 * k, 0))
						cut = cut - less
						x[where], stop[where] = from, from + w - less
						from = from + w - less + pace
					end
				end
			end
			for _, c in ipairs(r.cells) do
				local from = x[c.where]
				local w = math.max(math.min(c.wide, stop[c.where] - from), 0)
				if c.pic then
					c.pic.Visible = c.on and c.showPic and w > 0
					c.pic.Position = UDim2.new(0, from, 0.5, 0)
				end
				if c.label then
					c.label.Visible = c.on and w > c.lead
					c.label.Position = UDim2.fromOffset(from + (c.lead or 0), 0)
					c.label.Size = UDim2.fromOffset(math.max(w - (c.lead or 0), 0), r.high)
				end
				if w > 0 then x[c.where] = from + w + near end
			end
		end

		local function placeButtons(r, width)
			local n = 0
			for _, p in ipairs(r.buttons) do if p.on then n = n + 1 end end
			local gap = math.floor(6 * k)
			local each = (width - gap * (n - 1)) / math.max(n, 1)
			local i = 0
			for _, p in ipairs(r.buttons) do
				if p.on then
					local from = math.floor(i * (each + gap) + 0.5)
					local w = math.floor((i + 1) * (each + gap) - gap + 0.5) - from
					i = i + 1
					p.btn.Position = UDim2.fromOffset(from, 0)
					p.btn.Size = UDim2.fromOffset(w, r.high)
					local use = math.min(p.wide, w - 8 * k)
					local x = math.floor((w - use) / 2)
					if p.pic then p.pic.Position = UDim2.new(0, x, 0.5, 0) end
					p.label.Position = UDim2.fromOffset(x + p.lead, 0)
					p.label.Size = UDim2.new(0, math.max(use - p.lead, 0), 1, 0)
				end
			end
		end

		function e.place(width)
			local y, last = 0, nil
			for _, r in ipairs(rows) do
				if r.on then
					local thin = r.kind ~= "text" and r.kind ~= "own"
					if last then y = y + space + ((thin or last.kind ~= r.kind and last.kind ~= "text" and last.kind ~= "own") and math.floor((r.kind == "buttons" and 6 or 3) * k) or 0) end
					last = r
					r.root.Position = UDim2.fromOffset(0, y)
					r.root.Size = UDim2.fromOffset(width, r.high)
					y = y + r.high
					if r.kind == "text" then placeText(r, width) elseif r.kind == "buttons" then placeButtons(r, width) end
				end
			end
			return y
		end

		return e
	end

	local function sheet(o, parent, d)
		local c = { W = 0, H = 0, closed = false, faced = false }
		local shape, width, k = nil, 0, 1
		local padX, padY = 11, 7
		local one, two, flat, edge, edge2

		local card = New("Frame", { Name = "Card", Parent = parent })
		local corner = New("UICorner", { Parent = card })
		local tone = New("UIGradient", { Parent = card })
		local line = New("UIStroke", { ApplyStrokeMode = Enum.ApplyStrokeMode.Border, Parent = card })
		local lineTone = New("UIGradient", { Enabled = false, Parent = line })
		local face = New("ImageLabel", { Name = "Image", BackgroundTransparency = 1, ScaleType = Enum.ScaleType.Crop, Visible = false, Parent = card })
		local faceCorner = New("UICorner", { Parent = face })
		local body = New("Frame", { Name = "Rows", BackgroundTransparency = 1, Parent = card })
		local fade = GroupFade({ card })
		local rows = rowset(body, o, d.live, d.grab)
		c.Card, c.Fade, c.Body, c.Rows = card, fade, body, rows

		function c.style()
			k = math.clamp(tonumber(o.Scale) or (Handheld() and 0.88 or 1), 0.3, 5)
			c.K = k
			local px, py = o.Padding, o.Padding
			if type(px) == "table" then px, py = px.X or px[1], px.Y or px[2] elseif typeof(px) == "Vector2" then px, py = px.X, px.Y end
			padX = math.floor((tonumber(px) or d.padX or 11) * k + 0.5)
			padY = math.floor((tonumber(py) or d.padY or 7) * k + 0.5)
			corner.CornerRadius = UDim.new(0, math.floor((tonumber(o.Corner) or 10 * Settings.Roundness) * k + 0.5))
			card.BackgroundTransparency = o.Background == false and 1 or math.clamp(tonumber(o.Transparency) or 0.08, 0, 1)
			tone.Rotation = tonumber(o.GradientRotation) or 90
			lineTone.Rotation = tonumber(o.GradientRotation) or 90
			line.Enabled = o.Outline ~= false and not (o.Background == false and o.Outline == nil)
			line.Thickness = math.max(tonumber(o.OutlineThickness) or 1, 0)
			line.Transparency = math.clamp(tonumber(o.OutlineTransparency) or 0.2, 0, 1)
			lineTone.Enabled = o.Outline2 ~= nil
			faceCorner.CornerRadius = UDim.new(0, math.floor((tonumber(o.ImageCorner) or 7 * Settings.Roundness) * k + 0.5))
		end

		function c.build(list)
			local a = fade.A
			fade.A = 0
			shape, width = nil, 0
			c.style()
			rows.build(list, k)
			fade.A = a
		end

		function c.paint(at)
			local a = colorOf(o.Background or nil, at, "Background")
			local b = o.Background2 ~= nil and colorOf(o.Background2, at, "Background") or nil
			if one ~= a or two ~= b or flat ~= o.Flat then
				one, two, flat = a, b, o.Flat
				card.BackgroundColor3 = b and WHITE or a
				tone.Color = b and ColorSequence.new(a, b) or ColorSequence.new(WHITE, flat and WHITE or Color3.new(0.82, 0.82, 0.82))
			end
			local e1 = colorOf(o.Outline or nil, at, "Stroke")
			local e2 = o.Outline2 ~= nil and colorOf(o.Outline2, at, "Accent2") or nil
			if edge ~= e1 or edge2 ~= e2 then
				edge, edge2 = e1, e2
				line.Color = e2 and WHITE or e1
				if e2 then lineTone.Color = ColorSequence.new(e1, e2) end
			end
			local img = o.Image ~= nil and not c.closed and portrait(o.Image, at) or nil
			if img and face.Image ~= img then face.Image = img end
			local tint = o.ImageColor ~= nil and colorOf(o.ImageColor, at, "Text") or WHITE
			if face.ImageColor3 ~= tint then face.ImageColor3 = tint end
			if face.Visible ~= (img ~= nil) then face.Visible = img ~= nil end
			c.faced = img ~= nil
		end

		function c.arrange()
			local need, sig = rows.measure()
			if tonumber(o.Width) then
				width = math.floor(math.max(o.Width, 10) * k)
			else
				local most = math.max(tonumber(o.MaxWidth) or d.most or 260, 10) * k
				local least = math.min(math.max(tonumber(o.MinWidth) or d.least or 90, 0) * k, most)
				need = math.floor(math.clamp(math.ceil(need / 4) * 4, least, most))
				if need > width or need < width - 12 then width = need end
			end
			sig = sig .. "=" .. width .. (c.faced and "+" or "")
			if sig == shape then return false end
			shape = sig
			local y = rows.place(width)
			local px = c.faced and math.floor((tonumber(o.ImageSize) and o.ImageSize * k or math.clamp(y, 24 * k, 64 * k)) + 0.5) or 0
			local inner = math.max(y, px)
			local take = px > 0 and px + math.floor(9 * k) or 0
			local flip = o.ImageSide == "Right"
			face.Size = UDim2.fromOffset(px, px)
			face.Position = UDim2.fromOffset(flip and padX + width + take - px or padX, padY + math.floor((inner - px) / 2))
			body.Position = UDim2.fromOffset(padX + (flip and 0 or take), padY + math.floor((inner - y) / 2))
			body.Size = UDim2.fromOffset(width, y)
			c.W, c.H = width + take + padX * 2, inner + padY * 2
			return true
		end
		return c
	end

	local function medal(o, parent, d)
		local c = { W = 0, H = 0, K = 1, Card = nil, Fade = nil, Body = nil, Rows = { side = "Top", fill = nil, smallest = nil } }
		local card = New("Frame", { Name = "Card", BackgroundTransparency = 1, Parent = parent })
		local core = New("Frame", {
			Name = "Badge", BackgroundTransparency = 1, AnchorPoint = Vector2.new(0.5, 0.5), Position = UDim2.fromScale(0.5, 0.5), Size = UDim2.fromScale(1, 1), Parent = card,
		})
		local pop = New("UIScale", { Parent = core })
		local fade = GroupFade({ card })
		local shown, made, moves, pace, dim, spin, beat = false, "", Extra.Moves(nil), 1, 0, 0, 0
		local halo, shade, rim, ring, face, line, lineTone, glyph, glyphTone, under, band, bandTone
		local tones = { Rim = nil, Turn = 60, Glow = nil, Icon = nil }
		c.Card, c.Fade, c.Body = card, fade, core

		local function who()
			local look = o.Badge.Look()
			return look, look and look.Key .. "=" .. look.Image or ""
		end
		local function first(v)
			if typeof(v) == "ColorSequence" then return v.Keypoints[1].Value end
			if type(v) == "table" and typeof(v) == "table" then
				v = v[1]
				if type(v) == "table" and typeof(v) == "table" then v = v[2] end
			end
			return v
		end
		local function layersOf(look)
			local all = { o.Badge.Style }
			if look and look.Style then all[#all + 1] = look.Style end
			if o.Badge.Own then all[#all + 1] = o.Badge.Own end
			return all
		end

		function c.build()
			local a = fade.A
			fade.A = 0
			local old = core:GetChildren()
			for i = #old, 1, -1 do
				if old[i] ~= pop then old[i]:Destroy() end
			end
			core.Position = UDim2.fromScale(0.5, 0.5)
			halo, shade, rim, ring, face, line, lineTone, glyph, glyphTone, under, band, bandTone = nil, nil, nil, nil, nil, nil, nil, nil, nil, nil, nil, nil
			local look, key = who()
			made = key
			local k = math.clamp(tonumber(o.Scale) or (Handheld() and 0.88 or 1), 0.3, 5)
			c.K = k
			local s = Extra.Style(layersOf(look), WHITE, "Medal")
			local round = tonumber(s.Corner)
			local shape = Extra.ShapeOf(s.Shape or round and "Rounded" or "Circle", "UserIcons Shape")
			local size = math.max(tonumber(s.Size) or 24, 6) * k
			local bare = s.Background == false
			local many = #shape.Parts > 1 or shape.Image ~= nil
			local clear = many and 0 or math.clamp(tonumber(s.Transparency) or 0, 0, 1)
			local thick = s.Outline ~= false and math.max(tonumber(s.OutlineThickness) or 2, 0) * k or 0
			local gap = s.Ring and math.max(tonumber(s.RingThickness) or 1, 0) * k or 0
			local pad = type(s.Padding) == "table" and s.Padding.X or typeof(s.Padding) == "Vector2" and s.Padding.X or tonumber(s.Padding) or 8
			local full = math.floor((size / 2 + pad * k + thick + gap) / shape.R / 2 + 0.5) * 2
			if bare and thick == 0 then full = math.floor(size / 2 + 0.5) * 2 end
			round = round and math.floor(math.max(round, 0) * k + 0.5) or nil
			c.W, c.H = full, full

			if s.Glow and not bare then
				local from = full * shape.R * 1.9
				halo = Extra.Halo(core, from, from + full * 0.75 * math.clamp(tonumber(s.GlowSize) or 1, 0.1, 4), math.clamp((tonumber(s.GlowStrength) or 0.35) * 1.5, 0, 0.95))
				halo.Holder.ZIndex = 1
				halo.Holder.Position = UDim2.fromScale(0.5, shape.Y)
			end
			local dark = math.clamp(tonumber(s.Shadow) or 0, 0, 1)
			if dark > 0 and not bare and clear < 0.02 then
				shade = Extra.ShapeLayer(core, shape, 2, round)
				shade.Size(full + 2)
				shade.Holder.Position = UDim2.new(0.5, 0, shape.Y, math.max(math.floor(1.6 * k + 0.5), 1))
				if #shape.Parts == 1 then
					shade.Paint({ { 0, BLACK } }, 0)
					shade.Fade(1 - dark)
				end
			end
			local hollow = bare or clear >= 0.02
			local lone = not many
			if thick > 0 and not hollow then
				rim = Extra.ShapeLayer(core, shape, 3, round)
				rim.Size(full)
				rim.Fade(many and 0 or math.clamp(tonumber(s.OutlineTransparency) or 0, 0, 1))
			end
			if gap > 0 and not hollow then
				ring = Extra.ShapeLayer(core, shape, 4, round and math.max(round - thick, 0))
				ring.Size(full, thick)
			end
			if not bare or thick > 0 and lone then
				face = Extra.ShapeLayer(core, shape, 5, round and math.max(round - thick - gap, 0))
				face.Size(full, thick + (hollow and 0 or gap))
				face.Fade(bare and 1 or clear)
				if thick > 0 and hollow and lone then
					line = New("UIStroke", {
						ApplyStrokeMode = Enum.ApplyStrokeMode.Border, Thickness = thick, Transparency = math.clamp(tonumber(s.OutlineTransparency) or 0, 0, 1), Color = WHITE, Parent = face.Parts[1],
					})
					lineTone = New("UIGradient", { Parent = line })
				end
			end

			local room = full - (thick + gap) / shape.R
			local fill = look and not look.Glyph and s.Fill ~= false and not bare
			local px = math.floor(size / 2 + 0.5) * 2
			if fill then px = math.floor((shape == Extra.Shapes.circle and room or lone and shape.Parts[1][5] == 0 and room * shape.Parts[1][3] or room * shape.R * 1.5) / 2 + 0.5) * 2 end
			local soft = math.clamp(tonumber(s.IconShadow) or 0, 0, 1)
			if look and look.Glyph and soft > 0 then
				under = New("ImageLabel", {
					Image = look.Image, BackgroundTransparency = 1, ScaleType = Enum.ScaleType.Fit, ImageColor3 = BLACK, ImageTransparency = 1 - soft,
					AnchorPoint = Vector2.new(0.5, 0.5), Position = UDim2.new(0.5, 0, shape.Y, math.max(math.floor(1.2 * k + 0.5), 1)), Size = UDim2.fromOffset(px, px), ZIndex = 6, Parent = core,
				})
				NonInteract(under)
			end
			glyph = New("ImageLabel", {
				Name = "Icon", Image = look and look.Image or "", BackgroundTransparency = 1, ScaleType = fill and Enum.ScaleType.Crop or Enum.ScaleType.Fit,
				AnchorPoint = Vector2.new(0.5, 0.5), Position = UDim2.fromScale(0.5, shape.Y), Size = UDim2.fromOffset(px, px), ZIndex = 7, Parent = core,
			})
			NonInteract(glyph)
			if fill then
				local bend = lone and shape.Parts[1][5] == 0 and shape.Parts[1][6] or 0.22
				New("UICorner", { CornerRadius = round and UDim.new(0, math.max(round - thick - gap, 0)) or UDim.new(bend, 0), Parent = glyph })
			end
			glyphTone = New("UIGradient", { Enabled = false, Rotation = 90, Parent = glyph })

			moves = Extra.Moves(s.Animate, "UserIcons Animate")
			pace = math.clamp(tonumber(s.Speed) or 1, 0.05, 10)
			if not moves.spin then spin = 0 end
			if moves.shimmer and not bare then
				local wide = lone and shape.Parts[1][5] == 0 and room * shape.Parts[1][3] or room * shape.R * 2
				local bend = lone and shape.Parts[1][5] == 0 and shape.Parts[1][6] or 0.5
				band = New("Frame", {
					BackgroundColor3 = WHITE, AnchorPoint = Vector2.new(0.5, 0.5), Position = UDim2.fromScale(0.5, shape.Y), Size = UDim2.fromOffset(wide, wide), ZIndex = 8, Parent = core,
				})
				NonInteract(band)
				New("UICorner", { CornerRadius = round and UDim.new(0, math.max(round - thick - gap, 0)) or UDim.new(bend, 0), Parent = band })
				bandTone = New("UIGradient", {
					Rotation = 25, Offset = Vector2.new(-1.2, 0), Transparency = NumberSequence.new({ nkp(0, 1), nkp(0.36, 1), nkp(0.5, 0.5), nkp(0.64, 1), nkp(1, 1) }), Parent = band,
				})
			end
			tones.Rim, tones.Glow, tones.Icon = nil, nil, nil
			fade.A = a
		end

		function c.paint(at)
			local look = who()
			if not look then return end
			local layers = layersOf(look)
			local tint, own = nil, nil
			for _, t in ipairs(layers) do
				if t.Look ~= nil then own = nil end
				if t.Color ~= nil then
					tint = first(t.Color)
					own = tint ~= t.Color and t.Color or nil
				end
				if t.IconColor ~= nil then own = t.IconColor end
			end
			local base = colorOf(tint or "Accent", at, "Accent")
			local s = Extra.Style(layers, base, "Medal")
			local function pick(v)
				if v == "Icon" then return base end
				return colorOf(v, at, "Accent")
			end
			local function both(a, b) return b ~= nil and { first(a), b } or a end
			if face and s.Background ~= false then
				face.Paint(Extra.Lit(Extra.Stops(both(s.Background, s.Background2), pick), s.Shine), tonumber(s.GradientRotation) or 90)
			end
			if shade and #shade.Parts > 1 then
				local stops = Extra.Stops(s.Outline or s.Background, pick)
				local deep = stops[1][2]
				for _, q in ipairs(stops) do
					if q[2].R + q[2].G + q[2].B < deep.R + deep.G + deep.B then deep = q[2] end
				end
				shade.Paint({ { 0, deep:Lerp(BLACK, 0.35 + 0.6 * math.clamp(tonumber(s.Shadow) or 0, 0, 1)) } }, 0)
			end
			if ring then ring.Paint(Extra.Stops(s.Ring, pick), tonumber(s.GradientRotation) or 90) end
			tones.Turn = tonumber(s.OutlineRotation) or 60
			if s.Outline then
				local stops = Extra.Stops(both(s.Outline, s.Outline2), pick)
				if moves.spin then stops = Extra.Loop(stops) end
				tones.Rim = stops
				if rim then rim.Paint(stops, tones.Turn + spin) end
				if line then
					line.Color = #stops > 1 and WHITE or stops[1][2]
					lineTone.Enabled = #stops > 1
					if #stops > 1 then lineTone.Color = Extra.Blend(stops, 0, 1) end
					lineTone.Rotation = tones.Turn + spin
				end
			end
			if halo and s.Glow then
				local g = s.Glow == true and base or pick(first(s.Glow))
				if tones.Glow ~= g then
					tones.Glow = g
					halo.Paint(g)
				end
			end
			if look.Glyph and glyph then
				local plain = s.Background == false and { base:Lerp(WHITE, 0.3), base } or s.IconColor
				local stops = Extra.Stops(own or plain, pick)
				local key = Extra.StopsKey(stops)
				if tones.Icon ~= key then
					tones.Icon = key
					glyph.ImageColor3 = #stops > 1 and WHITE or stops[1][2]
					glyphTone.Enabled = #stops > 1
					if #stops > 1 then glyphTone.Color = Extra.Blend(stops, 0, 1) end
				end
			end
		end

		function c.arrange() return false end
		function c.Rows.fill()
			local look, key = who()
			if look and key ~= made then
				c.build()
				if shown and not Settings.ReduceMotion then
					Snap(pop, { Scale = 0.7 })
					Spring(pop, { Scale = 1 }, Presets.Bouncy)
				end
			end
			return look ~= nil
		end
		function c.Rows.smallest() return nil end

		function c.live(dt)
			local on = d.live()
			if on ~= shown then
				shown = on
				if on and not Settings.ReduceMotion then
					Snap(pop, { Scale = 0.55 })
					Spring(pop, { Scale = 1 }, Presets.Bouncy)
				end
			end
			if not on or not dt then return end
			beat = beat + dt * pace
			if moves.spin and tones.Rim then
				spin = (spin + dt * 60 * pace) % 360
				if rim then rim.Turn(tones.Turn + spin) end
				if lineTone then lineTone.Rotation = (tones.Turn + spin) % 360 end
			end
			if moves.pulse and halo and fade.A < 0.001 then
				dim = dim + ((0.5 - 0.5 * math.cos(beat * 2.6)) * 0.55 - dim) * math.min(dt * 6, 1)
				halo.Dim(dim)
			end
			if moves.float then core.Position = UDim2.new(0.5, 0, 0.5, math.sin(beat * 2.2) * 2.5 * c.K) end
			if bandTone then bandTone.Offset = Vector2.new(math.clamp((beat % 3.4) / 0.9, 0, 1) * 2.4 - 1.2, 0) end
		end
		return c
	end

	local function waiting(o)
		if Extra.Stopped or Extra.Looking then return true end
		for _, w in ipairs(Library.Windows) do
			if w._previewing then return true end
		end
		if o.WaitForKey == false then return false end
		for _, w in ipairs(Library.Windows) do
			if w._gated or w._blocked or w._intro or w._choosing then return true end
		end
		return false
	end

	local function shower(b, o, fade, set)
		return function(on, at)
			if on == b.Shown then return end
			b.Shown = on
			if on then
				set(true)
				if o.Fade == false then Snap(fade, { A = 0 }) else Spring(fade, { A = 0 }, Presets.Smooth) end
				if type(o.OnShow) == "function" then Spawn(o.OnShow, at and at.Target or nil, b) end
				return
			end
			local function off()
				if not b.Shown and not b.Destroyed then set(false) end
			end
			if o.Fade == false then
				Snap(fade, { A = 1 })
				off()
			else
				Spring(fade, { A = 1 }, Presets.Snappy, off)
			end
			if type(o.OnHide) == "function" then Spawn(o.OnHide, at and at.Target or nil, b) end
		end
	end

	local function handle(b, o, h)
		local busy, watch = false, nil
		b.Options, b.Shown, b._next, b._wanted = o, false, 0, o.Visible ~= false

		function b._step(force)
			if b.Destroyed then return end
			if busy then
				if force then b._again = true end
				return
			end
			if not force and clock < b._next then return end
			b._next = clock + math.max(tonumber(o.Update) or h.every or 0.1, 0.03) * (force and 0.5 + math.random() * 0.5 or 1)
			busy = true
			Spawn(function()
				repeat
					b._again = false
					local ok, err = xpcall(h.update, debug.traceback)
					if not ok then Report(b.Type, err) end
				until not b._again or b.Destroyed
				busy = false
			end)
		end

		function b._follow()
			if watch then watch:Disconnect() end
			watch = nil
			local target = o.Target
			if typeof(target) == "Instance" and not target:IsA("Player") then
				pcall(function() watch = target.Destroying:Connect(function() b.Destroy(b) end) end)
			end
		end

		function b._set(changes)
			if b.Destroyed or type(changes) ~= "table" then return end
			local soft = true
			for key, v in pairs(changes) do
				o[key] = v
				if not (key == "Target" or key == "Side" or key == "Visible" or key == "Filter" or key == "ShowIf" or h.soft and h.soft[key]) then soft = false end
			end
			if changes.Visible ~= nil then b._wanted = changes.Visible and true or false end
			if changes.Target ~= nil then b._follow() end
			if h.changed then h.changed(changes) end
			if not soft then h.build() end
			b._step(true)
		end
		function b:Set(changes) b._set(changes) end
		function b:Clear(...)
			if b.Destroyed then return end
			local base = h.defaults and h.defaults() or {}
			local changes = {}
			for _, key in ipairs({ ... }) do
				if key ~= "Target" and key ~= "Rows" then
					o[key] = base[key]
					changes[key] = base[key]
				end
			end
			if h.changed then h.changed(changes) end
			h.build()
			b._step(true)
		end
		function b:Refresh() b._step(true) end
		function b:SetVisible(on) b._set({ Visible = on and true or false }) end
		function b:SetRows(list) b._set({ Rows = list }) end
		function b:SetRow(i, row)
			local copy = {}
			for n, r in ipairs(type(o.Rows) == "table" and o.Rows or { o.Rows }) do copy[n] = r end
			i = math.clamp(math.floor(tonumber(i) or 1), 1, #copy + 1)
			if row == nil then table.remove(copy, i) else copy[i] = row end
			b._set({ Rows = copy })
		end
		function b:Destroy()
			if b.Destroyed then return end
			b.Destroyed = true
			b.Shown = false
			boards[b] = nil
			if watch then watch:Disconnect() end
			h.destroy()
		end
		b._follow()
		boards[b] = true
	end

	local function blank(kind)
		local none = function() end
		return {
			Type = kind, Shown = false, Destroyed = false, Collapsed = nil, Target = nil, Options = nil, Gui = nil, Card = nil,
			_step = none, _set = none, _zoom = nil, _lay = nil, _late = nil, _sheet = nil, _seat = nil, _next = 0, _wanted = true, _again = false,
			Set = none, Clear = none, Refresh = none, SetVisible = none, SetRows = none, SetRow = none, SetTarget = none, Destroy = none,
		}
	end

	local LISTED = { Background = false, Side = "Right", Align = "Auto", MinWidth = 0, Padding = 0, RowGap = 1, Overlap = "Swap" }

	local function farLook(own, near)
		if own == false then return nil end
		local out = { Rows = 1, Background = false, Image = false }
		for key, v in pairs(type(own) == "table" and own or {}) do out[key] = v end
		for _, key in ipairs({ "Background", "Image" }) do
			if out[key] == true and near[key] then out[key] = nil end
		end
		if out.Background == false then
			for key, v in pairs({ Outline = false, Padding = 0, MinWidth = 0, Width = false, ColumnGap = 7 }) do
				if out[key] == nil then out[key] = v end
			end
		end
		return out
	end

	local born, solved = 0, 0
	local OPPOSITE = { Left = "Right", Right = "Left" }
	local KEEPS = { move = "Move", swap = "Swap", hide = "Hide" }

	local function touches(a, z, gap)
		return a.l < z.r + gap and a.r + gap > z.l and a.t < z.b + gap and a.b + gap > z.t
	end

	local function clear(list, me, box, gap, bodies)
		for _, x in ipairs(list) do
			if x ~= me and (touches(x.box, box, gap) or bodies and touches(x.body, box, 0)) then return false end
		end
		return true
	end

	local function push(beside, box, way, gap, most)
		local y, h = box.t, box.b - box.t
		for _ = 1, #beside + 1 do
			local moved = false
			for _, x in ipairs(beside) do
				if y + 0.01 < x.b + gap and y + h + gap > x.t + 0.01 then
					y = way < 0 and x.t - gap - h or x.b + gap
					moved = true
				end
			end
			if not moved or math.abs(y - box.t) > most then break end
		end
		return y - box.t
	end

	local function spread()
		local cam = workspace.CurrentCamera
		local list, half, floor = {}, 300, 720
		if cam then
			local view = cam.ViewportSize
			local lens = view.Y / 2 / math.tan(math.rad(math.clamp(cam.FieldOfView, 1, 120)) / 2)
			half, floor = math.min(300, view.Y / 2), view.Y
			for b in pairs(boards) do
				local me = b._lay
				if me then
					if me.look(cam, view, lens) then list[#list + 1] = me else me.rest() end
				end
			end
		end
		table.sort(list, function(a, z)
			if a.first ~= z.first then return a.first > z.first end
			if a.near ~= z.near then return a.near < z.near end
			return a.id < z.id
		end)

		for i = #list, 1, -1 do
			local me = list[i]
			if me.mode == "Swap" and me.out ~= 0 and clock - me.since > 0.6 then
				if me.turned then
					if clear(list, me, me.other, me.gap + 10, false) then me.turn(false) end
				else
					local hit = false
					for _, x in ipairs(list) do
						if x ~= me and (x.x - me.x) * me.out > -8 and touches(x.box, me.box, me.gap) then hit = true end
					end
					if hit and clear(list, me, me.other, me.gap, true) then me.turn(true) end
				end
			end
		end

		local placed = {}
		for _, me in ipairs(list) do
			local box, gap, goal, out = me.box, me.gap, 0, false
			if me.mode == "Hide" then
				for _, x in ipairs(placed) do out = out or touches(x, box, me.tucked and gap + 10 or gap) end
			else
				local beside, near = {}, me.goal ~= 0 and gap + 10 or gap
				for _, x in ipairs(placed) do
					if box.l < x.r + near and box.r + near > x.l then beside[#beside + 1] = x end
				end
				if #beside > 0 then
					local most = me.most or half
					local up, down = push(beside, box, -1, gap, most), push(beside, box, 1, gap, most)
					local function fits(v, room) return box.t + v >= room and box.b + v <= floor - room end
					if me.way ~= 0 then
						goal = me.way < 0 and up or down
					elseif me.goal ~= 0 then
						local old, new = me.goal < 0 and up or down, me.goal < 0 and down or up
						goal = math.abs(old) > math.abs(new) * 1.6 and new or old
					else
						goal = -up <= down and up or down
					end
					local back = goal == up and down or up
					if not fits(goal, me.goal * goal < 0 and 20 or 0) and fits(back, 0) then goal = back end
					out = math.abs(goal) > (me.tucked and most - 12 or most)
				end
			end
			me.tuck(out)
			if not out then
				me.goal = goal
				placed[#placed + 1] = { l = box.l, r = box.r, t = box.t + goal, b = box.b + goal }
			end
			if me.fresh then me.slide() end
		end
	end

	local function make(given)
		local b = blank("Billboard")
		local far, over, listed, keep = false, nil, false, nil
		local o = setmetatable({}, { __index = function(_, key)
			local v = over and over[key]
			if v == nil then v = given[key] end
			if v == nil and listed then return LISTED[key] end
			return v
		end })
		local side, seat = "Top", nil
		local spot, high, size, bad, small
		born = born + 1
		local none = function() end
		local lay = {
			id = born, mode = nil, near = 0, first = 0, gap = 4, most = nil, x = 0, out = 0, way = 0, goal = 0, shift = 0, since = -1,
			turned = false, tucked = false, fresh = false, reach = 0, ex = 0, ey = 0, wide = 0, tall = 0,
			box = { l = 0, r = 0, t = 0, b = 0 }, other = { l = 0, r = 0, t = 0, b = 0 }, body = { l = 0, r = 0, t = 0, b = 0 },
			look = none, rest = none, turn = none, tuck = none, slide = none,
		}
		b._lay = lay

		ensureNotifHolder()
		local gui = New("BillboardGui", {
			Name = HttpService:GenerateGUID(false), ResetOnSpawn = false, LightInfluence = 0, MaxDistance = math.huge,
			ClipsDescendants = false, Active = false, Enabled = false, ZIndexBehavior = Enum.ZIndexBehavior.Sibling,
			Size = UDim2.fromOffset(100, 40),
		})
		local c = (given.Badge and medal or sheet)(o, gui, { live = function() return b.Shown end })
		local card = c.Card
		local zoom = New("UIScale", { Parent = card })
		local show = shower(b, o, c.Fade, function(on) gui.Enabled = on end)
		b.Gui, b.Card = gui, card

		local function build()
			over = far and farLook(given.Far, given) or nil
			local style = o.Style
			listed = type(style) == "string" and style:lower() == "list"
			if style ~= nil and not listed and (type(style) ~= "string" or style:lower() ~= "card") then
				Report("Billboard", "Style \"" .. tostring(style) .. "\" isn't Card or List. Using Card")
			end
			local list = given.Rows
			keep = nil
			if over and type(over.Rows) == "table" then list = over.Rows elseif over then keep = tonumber(over.Rows) or math.huge end
			gui.AlwaysOnTop = o.AlwaysOnTop ~= false
			local mode = o.Overlap
			if mode == nil or mode == true then mode = "Move" end
			lay.mode = mode ~= false and KEEPS[tostring(mode):lower()] or nil
			if mode ~= false and not lay.mode then
				Report("Billboard", "Overlap \"" .. tostring(mode) .. "\" isn't Move, Swap, Hide or false. Using Move")
				lay.mode = "Move"
			end
			lay.gap = tonumber(o.OverlapGap) or 4
			lay.most = o.MaxMove == false and math.huge or tonumber(o.MaxMove)
			c.build(list)
			seat = nil
		end

		local function blink()
			if b.Shown and o.Fade ~= false and c.Fade.A < 0.05 then
				Snap(c.Fade, { A = 0.7 })
				Spring(c.Fade, { A = 0 }, Presets.Smooth)
			end
		end

		local function lookFar(at)
			local now = false
			if given.Far ~= false then
				local d, full = reach(given, spot, high)
				local from = tonumber(value(given.FarDistance, at)) or full * 3
				now = d ~= nil and d > from * (far and 0.92 or 1)
			end
			if now == far then return end
			far = now
			build()
			blink()
		end

		function b._zoom(dt)
			if b.Destroyed or not gui.Enabled then return end
			local ok, goal = pcall(shrink, o, spot, high or 0, b.Target, small)
			if not ok then
				if bad ~= goal then
					bad = goal
					Report("Billboard ScaleWithDistance", goal)
				end
				return
			end
			size = size and dt and size + (goal - size) * math.min(dt * 14, 1) or goal
			if math.abs(goal - size) < 0.004 then size = goal end
			local v = math.max(math.floor(size * 50 + 0.5) / 50, 0.05)
			if zoom.Scale ~= v then zoom.Scale = v end
			if c.live then c.live(dt) end
		end

		local function settle()
			local s = SIDES[side]
			local gap = tonumber(o.Gap) or 6
			local nx, ny = 0, 0
			if typeof(o.Nudge) == "Vector2" then nx, ny = o.Nudge.X, o.Nudge.Y end
			local px = math.floor(lay.shift + 0.5)
			card.Position = UDim2.new(0.5, s[3] * gap + nx, 0.5, s[4] * gap + ny + px)
			local tall = c.H + math.abs(gap) + math.abs(ny) + math.ceil(math.abs(px) / 60) * 60 + 4
			gui.Size = UDim2.fromOffset((c.W + math.abs(gap) + math.abs(nx) + 4) * 2, tall * 2)
		end

		local function sit()
			local now = side .. c.W .. "," .. c.H
			if now == seat then return end
			seat = now
			local s = SIDES[side]
			card.Size = UDim2.fromOffset(c.W, c.H)
			card.AnchorPoint = Vector2.new(s[1], s[2])
			settle()
		end

		local function place(at)
			local out, extra = 0, nil
			if typeof(o.Offset) == "Vector3" then extra = o.Offset else out = tonumber(o.Offset) or 0 end
			local s = SIDES[side]
			local y = (at.Up - at.Down) / 2
			if side == "Top" then y = at.Up + out elseif side == "Bottom" then y = -at.Down - out end
			local world = Vector3.new(at.Shift.X, at.Shift.Y + y, at.Shift.Z)
			local view = Vector3.new(s[3] * (at.Wide + out), 0, 0)
			if extra then view = Vector3.new(view.X + extra.X, extra.Y, extra.Z) end
			if gui.Adornee ~= at.Part then gui.Adornee = at.Part end
			if gui.StudsOffsetWorldSpace ~= world then gui.StudsOffsetWorldSpace = world end
			if gui.StudsOffset ~= view then gui.StudsOffset = view end
			lay.reach, lay.ex, lay.ey = at.Wide + out, extra and extra.X or 0, extra and extra.Y or 0
			lay.wide, lay.tall = at.Wide, at.Up + at.Down
			lay.way = side == "Top" and -1 or side == "Bottom" and 1 or 0
		end

		function lay.look(cam, view, lens)
			local part = gui.Adornee
			if not lay.mode or not b.Shown or b.Destroyed or not part then return false end
			local p = cam:WorldToViewportPoint(part.Position + gui.StudsOffsetWorldSpace)
			if p.Z < 0.5 then return false end
			local k = lens / p.Z
			local w, h = c.W * zoom.Scale, c.H * zoom.Scale
			local gap = tonumber(o.Gap) or 6
			local nx, ny = 0, 0
			if typeof(o.Nudge) == "Vector2" then nx, ny = o.Nudge.X, o.Nudge.Y end
			local function fill(box, name)
				local s = SIDES[name]
				box.l = p.X + (s[3] * lay.reach + lay.ex) * k + s[3] * gap + nx - s[1] * w
				box.t = p.Y - lay.ey * k + s[4] * gap + ny - s[2] * h
				box.r, box.b = box.l + w, box.t + h
			end
			fill(lay.box, side)
			fill(lay.other, OPPOSITE[side] or side)
			local box, body = lay.box, lay.body
			if box.r < 0 or box.l > view.X or box.b < 0 or box.t > view.Y then return false end
			local mid = p.Y - lay.way * lay.tall / 2 * k
			body.l, body.r = p.X - lay.wide * k, p.X + lay.wide * k
			body.t, body.b = mid - lay.tall / 2 * k, mid + lay.tall / 2 * k
			lay.x = p.X
			if lay.near == 0 or math.abs(p.Z - lay.near) > lay.near * 0.15 then lay.near = p.Z end
			return true
		end

		function lay.rest()
			lay.goal = 0
			lay.tuck(false)
			if lay.fresh then lay.slide() end
		end

		function lay.turn(on)
			lay.turned, lay.since = on, clock
			lay.box, lay.other = lay.other, lay.box
			b._step(true)
			blink()
		end

		function lay.tuck(on)
			if on == lay.tucked then return end
			lay.tucked = on
			if not b.Shown or b.Destroyed then return end
			local function off()
				if lay.tucked and not b.Destroyed then gui.Enabled = false end
			end
			if not on then
				gui.Enabled = true
				size = nil
				b._zoom()
				lay.fresh = true
			end
			if o.Fade == false then
				Snap(c.Fade, { A = on and 1 or 0 })
				if on then off() end
			else
				Spring(c.Fade, { A = on and 1 or 0 }, on and Presets.Snappy or Presets.Smooth, on and off or nil)
			end
		end

		function lay.slide(dt)
			local was = math.floor(lay.shift + 0.5)
			if dt and not lay.fresh then
				lay.shift = lay.shift + (lay.goal - lay.shift) * math.min(dt * 12, 1)
				if math.abs(lay.goal - lay.shift) < 0.4 then lay.shift = lay.goal end
			elseif not dt then
				lay.shift, lay.fresh = lay.goal, false
			end
			if math.floor(lay.shift + 0.5) ~= was then settle() end
		end

		local function update()
			local at = locate(o.Target)
			if at and at.Player and at.Player.Parent == nil then
				b.Destroy(b)
				return
			end
			local on = b._wanted and at ~= nil and at.Part ~= nil and at.Part:IsDescendantOf(workspace) and not waiting(o)
			if on then
				at.Distance = away(at.Spot)
				on = passes(o.ShowIf, at)
				if on then
					local far, near = tonumber(value(o.MaxDistance, at)), tonumber(value(o.MinDistance, at))
					if far and at.Distance > far or near and at.Distance < near then on = false end
				end
				if on and type(o.Filter) == "function" then on = o.Filter(at.Target, at.Model) and true or false end
				if on and not b.Destroyed then
					spot, high = at.Spot, at.Up + at.Down
					lookFar(at)
					on = c.Rows.fill(at, b, nil, keep)
				end
				if b.Destroyed then return end
				if on then
					side = sideOf(value(o.Side, at))
					lay.out = side == "Right" and 1 or side == "Left" and -1 or 0
					lay.turned = lay.turned and lay.out ~= 0 and lay.mode == "Swap"
					if lay.turned then side = OPPOSITE[side] end
					lay.first = tonumber(value(o.Priority, at)) or 0
					c.Rows.side = side
					small = c.Rows.smallest()
					c.paint(at)
					c.arrange()
					sit()
					place(at)
				end
			end
			b.Target = at and at.Target or nil
			local fresh = on and not b.Shown
			if fresh then lay.tucked, lay.fresh, lay.goal = false, true, 0 end
			show(on, at)
			if fresh then
				size = nil
				b._zoom()
			end
			if on and type(o.OnUpdate) == "function" then o.OnUpdate(at.Target, b, at.Model) end
		end

		if given.Rows == nil then given.Rows = { { "{name}", "{distance}m" } } end
		build()
		c.Fade.A = 1
		Mount(gui)
		handle(b, given, {
			update = update, build = build, defaults = function() return Library.BillboardDefaults end,
			destroy = function() gui:Destroy() end,
		})
		function b:SetTarget(t) b._set({ Target = t }) end
		function b:SetSide(s) b._set({ Side = s }) end
		b._step(true)
		return b
	end

	local SPOTS = {
		TopLeft = { 0, 0 }, Top = { 0.5, 0 }, TopRight = { 1, 0 },
		Left = { 0, 0.5 }, Center = { 0.5, 0.5 }, Right = { 1, 0.5 },
		BottomLeft = { 0, 1 }, Bottom = { 0.5, 1 }, BottomRight = { 1, 1 },
	}
	local hudGui, docked, held = nil, {}, nil

	local function hud()
		if hudGui and hudGui.Parent then return hudGui end
		hudGui = New("ScreenGui", {
			Name = HttpService:GenerateGUID(false), ResetOnSpawn = false, DisplayOrder = 90, ZIndexBehavior = Enum.ZIndexBehavior.Sibling,
		})
		Mount(hudGui)
		return hudGui
	end

	local taken, layout, looked = {}, nil, 0

	local function lookAround()
		local list, screen = {}, hudGui.AbsoluteSize
		local sig = screen.X .. "x" .. screen.Y
		local function add(area)
			local a = area and area()
			if not a then return end
			list[#list + 1] = a
			sig = sig .. "|" .. table.concat(a, ",")
		end
		for _, w in ipairs(Library.Windows) do
			add(w._fabArea)
			add(w.Watermark and w.Watermark._area)
			add(w.KeybindList and w.KeybindList._area)
		end
		taken = list
		return sig
	end

	local function clearSpot(x1, x2, high, want, least, most)
		local off, tries, busy = hudGui.AbsolutePosition, { want }, {}
		for _, a in ipairs(taken) do
			if a[1] - off.X < x2 + 4 and a[3] - off.X > x1 - 4 then
				local from, to = a[2] - off.Y - 8, a[4] - off.Y + 8
				busy[#busy + 1] = { from, to }
				tries[#tries + 1] = to
				tries[#tries + 1] = from - high
			end
		end
		local best = nil
		for _, y in ipairs(tries) do
			local ok = y >= least and y + high <= most
			for _, r in ipairs(busy) do
				if y < r[2] and y + high > r[1] then ok = false end
			end
			if ok and (best == nil or math.abs(y - want) < math.abs(best - want)) then best = y end
		end
		return best or want
	end

	local function restack(spot, instant)
		local s, list, total, wide = SPOTS[spot], {}, -8, 0
		for _, d in ipairs(docked) do
			if d.spot == spot and d.on and not d.free then
				list[#list + 1] = d
				total, wide = total + d.high + 8, math.max(wide, d.wide)
			end
		end
		if #list == 0 then return end
		local screen = hudGui.AbsoluteSize
		local function across(w)
			local x = s[1] == 0 and 14 or s[1] == 1 and screen.X - 14 - w or (screen.X - w) / 2
			return x, x + w
		end
		local y = 14
		if s[2] == 0.5 then
			local x1, x2 = across(wide)
			y = math.floor(clearSpot(x1, x2, total, (screen.Y - total) / 2, 6, screen.Y - 6) - screen.Y / 2)
		end
		for _, d in ipairs(list) do
			local x1, x2 = across(d.wide)
			if s[2] == 0 then
				y = clearSpot(x1, x2, d.high, y, y, screen.Y - 6)
			elseif s[2] == 1 then
				y = screen.Y - d.high - clearSpot(x1, x2, d.high, screen.Y - y - d.high, 6, screen.Y - y)
			end
			local pos = UDim2.new(s[1], s[1] == 0 and 14 or s[1] == 1 and -14 or 0, s[2], s[2] == 1 and -y or y)
			d.frame.AnchorPoint = Vector2.new(s[1], s[2] == 1 and 1 or 0)
			if instant or not d.placed then Snap(d.frame, { Position = pos }) else Spring(d.frame, { Position = pos }, Presets.Smooth) end
			d.placed = true
			y = y + d.high + 8
		end
	end

	local function makeRoom()
		if #docked == 0 or clock - looked < 0.2 then return end
		looked = clock
		local now = lookAround()
		if now == layout then return end
		layout = now
		for spot in pairs(SPOTS) do restack(spot) end
	end

	local function dock(frame, o, b, fallback)
		local d = { frame = frame, on = false, high = 0, wide = 0, spot = fallback }
		local gui = frame.Parent
		local rest

		local function remember()
			if o.Flag == nil then return end
			local a, g = frame.AnchorPoint, gui.AbsoluteSize
			Library.Flags[o.Flag] = d.free and {
				x = (rest.X.Scale * g.X + rest.X.Offset) / math.max(g.X, 1), y = (rest.Y.Scale * g.Y + rest.Y.Offset) / math.max(g.Y, 1), ax = a.X, ay = a.Y,
			} or { spot = d.spot }
			if b.Collapsed ~= nil then Library.Flags[o.Flag].closed = b.Collapsed end
		end
		d.remember = remember

		local function free(pos, anchor)
			local was = not d.free and d.spot
			d.free = true
			if anchor then frame.AnchorPoint = anchor end
			rest = Extra.Keep(gui, frame, pos)
			Spring(frame, { Position = rest }, held == d and Presets.Drag or Presets.Smooth)
			if was then restack(was) end
		end

		function d.put(v)
			if type(v) == "string" then
				for name in pairs(SPOTS) do
					if name:lower() == v:lower() then
						local was = d.spot
						d.free, d.spot = false, name
						if was ~= name then restack(was) end
						restack(name)
						remember()
						return
					end
				end
				Report(b.Type, "Position \"" .. v .. "\" isn't one of TopLeft, Top, TopRight, Left, Center, Right, BottomLeft, Bottom or BottomRight")
				return
			end
			if typeof(v) == "Vector2" then v = UDim2.fromOffset(v.X, v.Y) end
			if typeof(v) ~= "UDim2" then return end
			free(v, Vector2.new(0, 0))
			remember()
		end

		function d.size(w, h, instant)
			d.high, d.wide = h, w
			local size = UDim2.fromOffset(w, h)
			if instant or not d.on then Snap(frame, { Size = size }) else Spring(frame, { Size = size }, Presets.Smooth) end
			if not d.free then restack(d.spot) end
		end

		function d.show(on)
			d.on = on
			frame.Visible = on
			if not on then d.placed = false end
			restack(d.spot)
		end

		function d.grab(part)
			part.InputBegan:Connect(Guard(function(input)
				if o.Draggable == false or not IsPointer(input) or Extra.Covered(input.Position) then return end
				held = d
				local p, g, a = frame.AbsolutePosition, gui.AbsolutePosition, frame.AnchorPoint
				local far = part ~= frame and Extra.Slop(input) or input.UserInputType == Enum.UserInputType.Touch and 10 or 6
				if d.pull and d.pull.input == input then far = math.max(far, d.pull.far) end
				d.pull = {
					far = far, input = input, at = Vector2.new(input.Position.X, input.Position.Y),
					from = Vector2.new(p.X - g.X + frame.AbsoluteSize.X * a.X, p.Y - g.Y + frame.AbsoluteSize.Y * a.Y),
				}
			end))
		end

		function d.move(i)
			local pull = d.pull
			if not pull then return end
			local touch = pull.input.UserInputType == Enum.UserInputType.Touch
			if touch and i ~= pull.input then return end
			if not touch and i.UserInputType ~= Enum.UserInputType.MouseMovement then return end
			local dx, dy = i.Position.X - pull.at.X, i.Position.Y - pull.at.Y
			if not pull.moving and dx * dx + dy * dy < pull.far * pull.far then return end
			pull.moving = true
			free(UDim2.fromOffset(pull.from.X + dx, pull.from.Y + dy))
		end

		function d.drop(i)
			local pull = d.pull
			if not pull or not (i == pull.input or (IsPointer(i) and i.UserInputType == pull.input.UserInputType)) then return end
			d.pull, held = nil, nil
			if pull.moving then
				remember()
				if type(o.OnMove) == "function" then Spawn(o.OnMove, rest, b) end
			end
		end

		function d.leave()
			for i, x in ipairs(docked) do
				if x == d then
					table.remove(docked, i)
					break
				end
			end
			if held == d then held = nil end
			for _, c in ipairs(d.conns) do c:Disconnect() end
			if o.Flag ~= nil and Library.Options[o.Flag] == d.option then Library.Options[o.Flag] = nil end
			restack(d.spot)
		end

		local function keep()
			if not d.free then return end
			local p, moved = Extra.Keep(gui, frame, rest)
			if moved then
				rest = p
				Spring(frame, { Position = rest }, held == d and Presets.Drag or Presets.Smooth)
			end
		end
		d.conns = {
			frame:GetPropertyChangedSignal("AbsoluteSize"):Connect(Guard(keep)),
			gui:GetPropertyChangedSignal("AbsoluteSize"):Connect(Guard(keep)),
			UserInputService.InputChanged:Connect(Guard(function(i) d.move(i) end)),
			UserInputService.InputEnded:Connect(Guard(function(i) d.drop(i) end)),
		}
		docked[#docked + 1] = d
		d.grab(frame)

		if o.Flag ~= nil then
			d.option = { Type = "Position", Flag = o.Flag }
			function d.option:Get() return Library.Flags[o.Flag] end
			function d.option:Set(v)
				if type(v) ~= "table" then return end
				if v.closed ~= nil and b.SetCollapsed then b:SetCollapsed(v.closed) end
				if v.spot then
					d.put(v.spot)
				elseif tonumber(v.x) and tonumber(v.y) then
					free(UDim2.fromOffset(v.x * gui.AbsoluteSize.X, v.y * gui.AbsoluteSize.Y), Vector2.new(tonumber(v.ax) or 0, tonumber(v.ay) or 0))
					remember()
				end
			end
			Library.Options[o.Flag] = d.option
		end
		d.put(o.Position or fallback)
		remember()
		return d
	end

	Library.PanelDefaults = {}
	local function panel(o, kind, d)
		local p = blank(kind or "Panel")
		p.Collapsed = o.Collapsed == true
		d = d or {}
		local seat, show
		local c = sheet(o, hud(), {
			live = function() return p.Shown end,
			grab = function(part)
				if seat then
					seat.grab(part)
					return
				end
				p._late = p._late or {}
				p._late[#p._late + 1] = part
			end,
			least = d.least or 150, most = d.most or 320, padX = 12, padY = 10,
		})
		local card = c.Card
		card.Visible = false
		card.ClipsDescendants = true
		card.Active = IS_TOUCH and o.Draggable ~= false
		p.Card, p.Gui = card, hudGui

		local heads = 0
		local function list()
			local rows = type(d.rows) == "function" and d.rows() or o.Rows
			rows = type(rows) == "table" and rows or { rows }
			heads = 0
			if o.Title == nil then return rows end
			local out = {}
			local right = nil
			if o.TitleRight ~= nil then right = pieces(o.TitleRight) end
			if o.Collapsible ~= false then
				right = right and copyOf(right) or {}
				right[#right + 1] = { Icon = function() return p.Collapsed and "chevron-down" or "chevron-up" end, Color = "Muted", IconSize = 14 }
			end
			out[1] = {
				Left = { Text = o.Title, Icon = o.Icon, IconColor = "Accent", Size = o.TitleSize or 13, Bold = true, Color = o.TitleColor or "Text" },
				Right = right, OnClick = o.Collapsible ~= false and function() p:SetCollapsed(not p.Collapsed) end or nil,
			}
			out[2] = { Line = "Accent", Transparency = 0.55, ShowIf = function() return not p.Collapsed end }
			heads = 1
			for _, r in ipairs(rows) do out[#out + 1] = r end
			return out
		end
		local function build() c.build(list()) end

		local function update()
			local at
			if o.Target ~= nil then at = locate(o.Target) else at = locate(LocalPlayer) end
			if at and at.Player and at.Player ~= LocalPlayer and at.Player.Parent == nil then at = nil end
			if not at and d.empty then at = { Target = nil, Distance = 0, None = true } end
			local on = p._wanted and at ~= nil and not waiting(o)
			if on then
				at.Distance = at.Spot and away(at.Spot) or 0
				on = passes(o.ShowIf, at)
				if on and type(o.Filter) == "function" then on = o.Filter(at.Target, at.Model) and true or false end
				p.Target = at.Target
				if on and d.before then on = d.before(at) ~= false end
				c.closed = p.Collapsed and heads > 0
				if on and not p.Destroyed then on = c.Rows.fill(at, p, c.closed and heads or nil) end
				if p.Destroyed then return end
				if on then
					c.paint(at)
					if c.arrange() then seat.size(c.W, c.H, not p.Shown) end
				end
			end
			p.Target = at and at.Target or nil
			show(on, at)
			if on and type(o.OnUpdate) == "function" then o.OnUpdate(at.Target, p, at.Model) end
		end

		if o.Rows == nil and not d.rows then o.Rows = { { "{name}", "{health}" }, { "Playing for", "{session}" } } end
		build()
		c.Fade.A = 1
		seat = dock(card, o, p, d.spot or "Right")
		for _, part in ipairs(p._late or {}) do seat.grab(part) end
		p._late = nil
		show = shower(p, o, c.Fade, function(on) seat.show(on) end)
		p._sheet, p._seat = c, seat
		handle(p, o, {
			update = update, build = build, every = 0.2, soft = { Position = true, Collapsed = true, Draggable = true },
			defaults = function() return Library.PanelDefaults end,
			changed = function(changes)
				if changes.Position ~= nil then seat.put(changes.Position) end
				if changes.Collapsed ~= nil then p:SetCollapsed(changes.Collapsed) end
				if changes.Draggable ~= nil then card.Active = IS_TOUCH and changes.Draggable ~= false end
				if d.changed then d.changed(changes) end
			end,
			destroy = function()
				seat.leave()
				card:Destroy()
				if d.destroy then d.destroy() end
			end,
		})
		function p:SetTarget(t) p._set({ Target = t }) end
		function p:SetPosition(v) p._set({ Position = v }) end
		function p:SetCollapsed(on)
			on = on and true or false
			if on == p.Collapsed then return end
			p.Collapsed = on
			seat.remember()
			p._step(true)
			if type(o.OnCollapse) == "function" then Spawn(o.OnCollapse, on, p) end
		end
		p._step(true)
		return p
	end

	local jam
	local function start()
		if ticking then return end
		ticking = true
		Tickers[function(dt)
			clock = clock + dt
			frames, acc = frames + 1, acc + dt
			if acc >= 0.5 then
				fps = math.floor(frames / acc + 0.5)
				frames, acc = 0, 0
			end
			local list = {}
			for b in pairs(boards) do list[#list + 1] = b end
			for _, b in ipairs(list) do
				if Settings.Performance ~= "Low" or frames % 3 == 0 then b._step() end
				if b._zoom then b._zoom(dt) end
			end
			if clock - solved >= (Settings.Performance == "Low" and 0.15 or 0.05) then
				solved = clock
				local ok, err = xpcall(spread, debug.traceback)
				if not ok and err ~= jam then
					jam = err
					Report("Billboard Overlap", err)
				end
			end
			for _, b in ipairs(list) do
				if b._lay and not b.Destroyed then b._lay.slide(dt) end
			end
			makeRoom()
		end] = true
	end

	Library.BillboardDefaults = {}
	local function withDefaults(o)
		local out = {}
		if type(Library.BillboardDefaults) ~= "table" then Library.BillboardDefaults = {} end
		for key, v in pairs(Library.BillboardDefaults) do out[key] = v end
		for key, v in pairs(o) do out[key] = v end
		return out
	end

	function Library:AddBillboard(o)
		if type(o) ~= "table" or typeof(o) == "Instance" then o = { Target = o } end
		start()
		return make(withDefaults(o))
	end

	function Library:AddPlayerBillboards(o)
		o = withDefaults(type(o) == "table" and o or {})
		start()
		local g = { Type = "PlayerBillboards", Cards = {}, Options = o }
		local conns, gone = {}, false

		local function allowed(player, model)
			local team = type(o.Team) == "string" and o.Team:lower() or "all"
			if player ~= LocalPlayer and (team == "enemies" or team == "allies") then
				local same = player.Team ~= nil and player.Team == LocalPlayer.Team
				if same ~= (team == "allies") then return false end
			end
			if type(o.Filter) == "function" then return o.Filter(player, model) end
			return true
		end
		local function optionsFor(player, base)
			local each = copyOf(base)
			if type(o.Each) == "function" then
				local ok, own = pcall(o.Each, player)
				if not ok then Report("Billboard", own) end
				if ok and type(own) == "table" then
					for key, v in pairs(own) do each[key] = v end
				end
			end
			each.Target, each.Filter = player, allowed
			return each
		end
		local function add(player)
			if gone or g.Cards[player] or (player == LocalPlayer and o.IncludeSelf ~= true) then return end
			g.Cards[player] = make(optionsFor(player, o))
		end
		local function drop(player)
			local c = g.Cards[player]
			g.Cards[player] = nil
			if c then c:Destroy() end
		end
		function g:Get(player) return g.Cards[player] end
		function g:Refresh()
			for _, c in pairs(g.Cards) do c:Refresh() end
		end
		function g:Set(changes)
			if gone or type(changes) ~= "table" then return end
			for key, v in pairs(changes) do o[key] = v end
			if changes.IncludeSelf == false then drop(LocalPlayer) elseif changes.IncludeSelf then add(LocalPlayer) end
			for player, c in pairs(copyOf(g.Cards)) do c._set(optionsFor(player, changes)) end
		end
		function g:SetSide(s) g:Set({ Side = s }) end
		function g:SetRows(list) g:Set({ Rows = list }) end
		function g:SetVisible(on) g:Set({ Visible = on and true or false }) end
		function g:Destroy()
			if gone then return end
			gone = true
			g.Destroyed = true
			groups[g] = nil
			for _, c in ipairs(conns) do c:Disconnect() end
			for player in pairs(copyOf(g.Cards)) do drop(player) end
		end
		groups[g] = true
		conns[1] = Players.PlayerAdded:Connect(Guard(add))
		conns[2] = Players.PlayerRemoving:Connect(Guard(drop))
		for _, player in ipairs(Players:GetPlayers()) do add(player) end
		return g
	end

	local hubs = {}
	function Extra.UserIcon(player)
		for hub in pairs(hubs) do
			local look = hub._look(player)
			if look then return look end
		end
		return nil
	end

	local HUB_ONLY = {
		Id = true, Server = true, Send = true, Icon = true, Icons = true, Custom = true, Size = true, Color = true, Update = true, Each = true,
		ShowSelf = true, Show = true, Sharing = true, Filter = true, OnChange = true, OnStatus = true, Target = true, Look = true, Shape = true,
	}
	local BADGE = {
		Side = "Top", Offset = 1, Gap = 4, MinWidth = 0, Padding = 5, Corner = 99, Outline = "Accent", OutlineTransparency = 0.35,
		Far = false, MinScale = 0.45, Priority = -1,
	}

	function Library:AddUserIcons(o)
		o = type(o) == "table" and copyOf(o) or {}
		start()
		local hub = {
			Type = "UserIcons", Options = o, Icons = {}, Custom = o.Custom == true, Users = {}, Cards = {}, Status = "Local", Error = nil,
			Destroyed = false, _pickers = {}, _look = nil,
		}
		local mine, sharing, visible = false, o.Sharing ~= false, true
		local marks, room = {}, nil
		local busy, due, sent, fails, again, met, pace = false, 0, -10, 0, false, false, 0
		local env = getgenv and getgenv() or _G
		local secret = rawget(env, "__NYX_ICON_KEY")
		if type(secret) ~= "string" then
			secret = Extra.Hash(HttpService:GenerateGUID(false) .. tostring({}) .. os.clock() .. math.random()):sub(1, 32)
			env.__NYX_ICON_KEY = secret
		end

		local function relist()
			hub.Custom = o.Custom == true
			local raw = {}
			for key, v in pairs(type(o.Icons) == "table" and o.Icons or Extra.StarterIcons) do raw[key] = v end
			hub.Icons = Extra.IconList(raw)
			if o.Icon and not Extra.IconLook(o.Icon, hub.Icons, false) then
				local e = Extra.IconEntry(nil, o.Icon)
				if e.Image then hub.Icons[#hub.Icons + 1] = e else Report("UserIcons", "Icon '" .. e.Key .. "' isn't an icon name, an image id or a Discord emoji") end
			end
		end
		local function known(v)
			if type(v) == "number" and Extra.IconLook(string.format("%.0f", v), hub.Icons, false) then v = string.format("%.0f", v) end
			local look = Extra.IconLook(v, hub.Icons, hub.Custom)
			return look and (look.Emoji and look.Key or v) or false
		end
		relist()
		if type(o.Icon) == "table" then mine = known(Extra.IconEntry(nil, o.Icon).Key) else mine = known(o.Icon) end

		local function allowed(player)
			if not visible or not hub.Users[player] then return false end
			if type(o.Filter) == "function" then return o.Filter(player, hub.Users[player]) end
			return true
		end
		function hub._look(player)
			if not player or not hub.Users[player] then return nil end
			local ok, on = pcall(allowed, player)
			return ok and on and Extra.IconLook(hub.Users[player], hub.Icons, hub.Custom) or nil
		end

		local function dressing(player)
			local all = copyOf(BADGE)
			for key, v in pairs(o) do
				if not HUB_ONLY[key] then all[key] = v end
			end
			local mineOnly = nil
			if type(o.Each) == "function" then
				local ok, own = pcall(o.Each, player, hub.Users[player])
				if not ok then Report("UserIcons Each", own) end
				mineOnly = ok and type(own) == "table" and own or nil
				for key, v in pairs(mineOnly or {}) do all[key] = v end
			end
			if all.Rows == nil then
				all.Rows, all.Update = {}, 0.2
				all.Badge = { Style = o, Own = mineOnly, Look = function() return hub._look(player) end }
			end
			all.Target, all.Filter = player, allowed
			return withDefaults(all)
		end
		local function dress(player)
			local card = hub.Cards[player]
			local on = hub.Users[player] and o.Show ~= false and (player ~= LocalPlayer or o.ShowSelf ~= false)
			local all = on and dressing(player) or nil
			if card and (card.Destroyed or not on or (card.Options.Badge ~= nil) ~= (all.Badge ~= nil)) then
				card:Destroy()
				hub.Cards[player] = nil
				card = nil
			end
			if not on then return end
			if card then card._set(all) else hub.Cards[player] = make(all) end
		end
		local function wear(player, v)
			v = v or nil
			if hub.Users[player] == v then return end
			hub.Users[player] = v
			dress(player)
			if type(o.OnChange) == "function" then Spawn(o.OnChange, player, v) end
		end

		local function state(now, why)
			hub.Error = why
			if hub.Status == now then return end
			hub.Status = now
			if type(o.OnStatus) == "function" then Spawn(o.OnStatus, now, why) end
		end
		local function online()
			if type(o.Send) ~= "function" and type(o.Server) ~= "string" then return false end
			if room then return true end
			local job = tostring(game.JobId or "")
			if job == "" then return false end
			room = Extra.Hash(tostring(o.Id or "main") .. "|" .. job):sub(1, 32)
			return true
		end
		local function mark(player)
			if not marks[player] then
				marks[player] = Extra.Hash(tostring(o.Id or "main") .. "|" .. string.format("%.0f", player.UserId) .. "|" .. tostring(game.JobId)):sub(1, 32)
			end
			return marks[player]
		end
		local function packet(icon)
			return { v = 1, script = tostring(o.Id or "main"), room = room, me = mark(LocalPlayer), key = secret, icon = icon }
		end
		local function wire()
			if not mine or not sharing then return "" end
			return type(mine) == "number" and "#" .. string.format("%.0f", mine) or mine
		end
		local function ask(p)
			if type(o.Send) == "function" then return o.Send(p) end
			local address = o.Server:gsub("%s", "")
			if address:find("^[%w%-]+%.[%w%-%.]+") and not address:find("://") then address = "https://" .. address end
			if not address:find("^https?://") then error("Server has to be a web address that starts with https://", 0) end
			local web = Extra.Web()
			if not web then error("this executor has no request function, so icons can't be shared", 0) end
			local sent, res = pcall(web, { Url = address, Method = "POST", Headers = { ["Content-Type"] = "application/json" }, Body = HttpService:JSONEncode(p) })
			if not sent then error(Extra.Away(res), 0) end
			local code = type(res) == "table" and tonumber(res.StatusCode) or nil
			local read, back = pcall(function() return HttpService:JSONDecode(res.Body) end)
			if code ~= 200 then
				local why = read and type(back) == "table" and type(back.error) == "string" and ": " .. back.error:sub(1, 200) or ""
				local text = "the icon server answered " .. tostring(code or "nothing") .. why
				if code == nil or code == 0 or code == 408 or code == 429 or code >= 500 then Extra.Away(text) end
				error(text, 0)
			end
			if not read then error("the icon server's answer wasn't JSON. Is Server the right address?", 0) end
			return back
		end
		local function every() return math.clamp(tonumber(o.Update) or 30, 10, 120) end

		local function sync()
			if hub.Destroyed then return end
			busy, again, sent = true, false, clock
			if hub.Status == "Local" then state("Connecting") end
			local ok, back = pcall(ask, packet(wire()))
			busy = false
			if hub.Destroyed then return end
			if ok and (type(back) ~= "table" or type(back.users) ~= "table") then
				ok, back = false, "the icon server's answer had no users list"
			end
			if not ok then
				fails = fails + 1
				if fails < 3 and not tostring(back):find("answered 429", 1, true) then
					due = clock + 10 * fails * (0.8 + math.random() * 0.6)
				else
					due = clock + math.min(every() * 2 ^ math.min(fails, 4), 300)
				end
				state("Offline", tostring(back))
				if met then Extra.Away(back) end
				Report("UserIcons", back, true)
				return
			end
			fails, met = 0, true
			pace = type(back.wait) == "number" and math.clamp(back.wait, 0, 900) or 0
			local others = false
			for _, player in ipairs(Players:GetPlayers()) do
				if player ~= LocalPlayer then
					local v = back.users[mark(player)]
					if type(v) ~= "string" then v = false elseif v:find("^#%d+$") then v = tonumber(v:sub(2)) end
					v = known(v)
					others = others or v ~= false
					wear(player, v)
				end
			end
			local rest = math.max(others and every() or math.min(every() * 2, 120), pace)
			due = clock + (again and 3 or rest * (0.9 + math.random() * 0.2))
			state("Online")
		end
		local function soon(t)
			if busy then again = true end
			due = math.min(due, math.max(clock + t, sent + 3))
		end

		function hub:SetIcon(v)
			if hub.Destroyed then return end
			if type(v) == "table" then v = Extra.IconEntry(nil, v).Key end
			v = known(v)
			if v == mine then return end
			mine = v
			for p in pairs(hub._pickers) do
				if p.Value ~= v then p:Set(v, true) end
			end
			wear(LocalPlayer, v)
			soon(1)
		end
		function hub:GetIcon(player)
			if player == nil or player == LocalPlayer then return mine or nil end
			return hub.Users[player]
		end
		function hub:GetUsers()
			local out = {}
			for _, player in ipairs(Players:GetPlayers()) do
				if hub.Users[player] then out[#out + 1] = player end
			end
			return out
		end
		function hub:SetSharing(on)
			on = on and true or false
			if on == sharing then return end
			sharing = on
			soon(1)
		end
		function hub:SetVisible(on)
			visible = on and true or false
			for _, c in pairs(hub.Cards) do c:Refresh() end
		end
		function hub:Set(changes)
			if hub.Destroyed or type(changes) ~= "table" then return end
			for key, v in pairs(changes) do o[key] = v end
			if changes.Icons ~= nil or changes.Custom ~= nil or changes.Icon ~= nil then
				relist()
				for p in pairs(hub._pickers) do p:Refresh() end
				for player, v in pairs(copyOf(hub.Users)) do
					if not known(v) then wear(player, false) end
				end
				if mine and not known(mine) then hub:SetIcon(false) end
			end
			if changes.Icon ~= nil then hub:SetIcon(changes.Icon) end
			if changes.Sharing ~= nil then hub:SetSharing(changes.Sharing) end
			if changes.Id ~= nil or changes.Server ~= nil or changes.Send ~= nil then
				room, marks, fails = nil, {}, 0
				soon(0)
			end
			for player in pairs(copyOf(hub.Users)) do dress(player) end
		end
		function hub:Clear(...)
			if hub.Destroyed then return end
			for _, key in ipairs({ ... }) do
				if not HUB_ONLY[key] or key == "Look" or key == "Shape" or key == "Color" or key == "Size" then
					o[key] = nil
					for _, card in pairs(hub.Cards) do card:Clear(key) end
				end
			end
			for player in pairs(copyOf(hub.Users)) do dress(player) end
		end
		function hub:Sync() soon(0) end
		function hub:Destroy()
			if hub.Destroyed then return end
			hub.Destroyed = true
			groups[hub], hubs[hub] = nil, nil
			Tickers[hub._tick] = nil
			hub._joined:Disconnect()
			hub._left:Disconnect()
			for _, c in pairs(hub.Cards) do c:Destroy() end
			hub.Cards, hub.Users = {}, {}
			if met and room then Spawn(function() pcall(ask, packet("")) end) end
		end

		function hub._tick()
			if busy or clock < due or hub.Destroyed or waiting(o) or not online() then return end
			busy = true
			Spawn(sync)
		end
		hub._joined = Players.PlayerAdded:Connect(Guard(function() soon(math.max(12, pace)) end))
		hub._left = Players.PlayerRemoving:Connect(Guard(function(player)
			marks[player] = nil
			wear(player, false)
		end))
		groups[hub], hubs[hub] = true, true
		wear(LocalPlayer, mine)
		Tickers[hub._tick] = true
		return hub
	end

	function Library:AddPanel(o)
		o = type(o) == "table" and o or { Title = o }
		local all = type(Library.PanelDefaults) == "table" and copyOf(Library.PanelDefaults) or {}
		for key, v in pairs(o) do all[key] = v end
		start()
		return panel(all)
	end

	do
		local PARTS = { avatar = true, name = true, distance = true, username = true, team = true, health = true, tool = true }

		local function defaults()
			if type(Library.TargetDefaults) ~= "table" then Library.TargetDefaults = {} end
			return Library.TargetDefaults
		end
		Library.TargetDefaults = {}

		function Library:AddTargetCard(options)
			if type(options) ~= "table" or typeof(options) == "Instance" then options = { Target = options } end
			local AIM = { Target = true, From = true, Pick = true, Among = true, Team = true, Range = true, Radius = true, Filter = true, IncludeSelf = true, IncludeDead = true }
			local o = type(Library.PanelDefaults) == "table" and copyOf(Library.PanelDefaults) or {}
			for key, v in pairs(defaults()) do o[key] = v end
			for key, v in pairs(options) do o[key] = v end
			start()

			local own = { Target = o.Target, Filter = o.Filter, Image = o.Image }
			local st = { Now = nil, Next = nil, Since = 0, Last = nil, Looked = -1, Drawn = nil, Head = nil, At = nil }
			local hooks = { empty = false }
			local p
			o.Filter = nil

			local function reset()
				st.Now, st.Next, st.Looked = nil, nil, -1
			end

			local function child(name)
				local found = Players:FindFirstChild(name)
				if found then return found end
				local among = value(o.Among, {})
				if typeof(among) == "Instance" then return among:FindFirstChild(name) end
				for _, t in ipairs(type(among) == "table" and among or {}) do
					if typeof(t) == "Instance" and t.Name == name then return t end
				end
				return nil
			end

			local function single(v)
				if type(v) == "function" then v = v() end
				if type(v) == "string" then v = v ~= "" and child(v) or nil end
				return typeof(v) == "Instance" and v or nil
			end

			local function chosen()
				local from = o.From
				local v
				if type(from) == "string" then
					v = Library.Flags[from]
				elseif type(from) == "table" and type(from.Get) == "function" then
					v = from:Get()
				else
					Report("TargetCard", "From needs a flag name, like From = \"Target\"")
					return {}
				end
				if type(v) ~= "table" or typeof(v) == "Instance" then return { single(v) } end
				local list = {}
				for _, one in ipairs(v) do
					local t = single(one)
					if t then list[#list + 1] = t end
				end
				if #list == 0 then
					for name, on in pairs(v) do
						local t = on == true and type(name) == "string" and single(name) or nil
						if t then list[#list + 1] = t end
					end
				end
				return list
			end

			local function pool()
				if o.From ~= nil then return chosen() end
				if o.Among == nil then return Players:GetPlayers() end
				local among = value(o.Among, {})
				if typeof(among) == "Instance" then return among:GetChildren() end
				if type(among) == "table" then return among end
				if among ~= nil then Report("TargetCard", "Among needs a folder, a list of objects, or a function that returns one of those") end
				return {}
			end

			local function allowed(at)
				local team = type(o.Team) == "string" and o.Team:lower() or "all"
				if team ~= "all" and team ~= "enemies" and team ~= "allies" then
					Report("TargetCard", "Team is \"All\", \"Enemies\" or \"Allies\". Allowing everyone")
					team = "all"
				end
				if team ~= "all" and at.Player and at.Player ~= LocalPlayer then
					local same = at.Player.Team ~= nil and at.Player.Team == LocalPlayer.Team
					if same ~= (team == "allies") then return false end
				end
				local range = tonumber(value(o.Range, at))
				if range and at.Spot and away(at.Spot) > range then return false end
				if type(own.Filter) == "function" then return own.Filter(at.Target, at.Model) and true or false end
				return true
			end

			local function present(target)
				if target.Parent == nil then return nil end
				return locate(target)
			end

			local function pickable(target)
				if typeof(target) ~= "Instance" then return nil end
				local at = present(target)
				if not (at and at.Part and at.Part:IsDescendantOf(workspace)) then return nil end
				if o.IncludeSelf ~= true and (target == LocalPlayer or at.Model == LocalPlayer.Character) then return nil end
				if o.IncludeDead ~= true and at.Humanoid and at.Humanoid.Health <= 0 then return nil end
				return allowed(at) and at or nil
			end

			local function pointer(mode)
				local cam = workspace.CurrentCamera
				if not cam then return nil end
				if mode == "crosshair" then return cam, cam.ViewportSize.X / 2, cam.ViewportSize.Y / 2 end
				local ok, m = pcall(function() return UserInputService:GetMouseLocation() end)
				if ok and m then return cam, m.X, m.Y end
				return nil
			end

			local function scan(mode)
				local list = {}
				for _, target in ipairs(pool()) do
					local at = pickable(target)
					if at then list[#list + 1] = { target = target, spot = at.Spot, far = away(at.Spot) } end
				end
				if type(mode) == "function" then
					table.sort(list, function(a, b) return a.far < b.far end)
					local plain = {}
					for i, x in ipairs(list) do plain[i] = x.target end
					return single(mode(plain))
				end
				local best, least = nil, math.huge
				if mode == "nearest" then
					for _, x in ipairs(list) do
						if x.far < least then best, least = x.target, x.far end
					end
					return best
				end
				local cam, px, py = pointer(mode)
				if not cam then return nil end
				local radius = tonumber(value(o.Radius, {})) or 200
				for _, x in ipairs(list) do
					local ok, where, seen = pcall(function() return cam:WorldToViewportPoint(x.spot) end)
					if ok and seen and where.Z > 0 then
						local d = math.sqrt((where.X - px) ^ 2 + (where.Y - py) ^ 2)
						if d <= radius and d < least then best, least = x.target, d end
					end
				end
				return best
			end

			local function modeOf()
				local pick = o.Pick
				if type(pick) == "function" then return pick end
				if pick == false then return nil end
				if pick == nil then return o.From == nil and "nearest" or nil end
				local name = tostring(pick):lower()
				if name == "nearest" or name == "mouse" or name == "crosshair" then return name end
				Report("TargetCard", "Pick \"" .. tostring(pick) .. "\" isn't one of Nearest, Mouse or Crosshair. Using Nearest")
				return "nearest"
			end

			local function pick(mode)
				if clock - st.Looked < 0.09 and st.Mode == mode then return st.Now and st.Now.Parent and st.Now or nil end
				st.Looked, st.Mode = clock, mode
				local now = st.Now
				if now and not pickable(now) then
					now, st.Next = nil, nil
				end
				local best = scan(mode)
				if best == nil and now and o.KeepLast == true then best = now end
				if best == now or now == nil then
					st.Now, st.Next = best, nil
					return best
				end
				local marker = best or false
				if st.Next ~= marker then st.Next, st.Since = marker, clock end
				if clock - st.Since >= (tonumber(o.Hold) or 0.3) then st.Now, st.Next = best, nil end
				return st.Now
			end

			local function aim()
				if p.Locked then
					if p.Locked.Parent ~= nil then return p.Locked end
					p.Locked = nil
					reset()
				end
				if own.Target ~= nil then
					local t = single(own.Target)
					local at = t and present(t)
					return at and allowed(at) and t or nil
				end
				local mode = modeOf()
				if mode then return pick(mode) end
				if o.From == nil then return nil end
				for _, t in ipairs(pool()) do
					local at = present(t)
					if at and allowed(at) then return t end
				end
				return nil
			end

			local function resolve()
				if not p then return nil end
				hooks.empty = o.Empty ~= nil and o.Empty ~= false
				local now = nil
				if not waiting(o) then now = aim() end
				if now ~= st.Last then
					local old = st.Last
					st.Last = now
					if type(o.OnTarget) == "function" then Spawn(o.OnTarget, now, old, p) end
				end
				return now
			end
			o.Target = resolve

			local function hidden()
				local out = {}
				local list = o.Hide
				if type(list) == "string" then list = { list } end
				for _, name in ipairs(type(list) == "table" and list or {}) do
					local key = tostring(name):lower()
					if PARTS[key] then
						out[key] = true
					else
						Report("TargetCard", "Hide doesn't know \"" .. tostring(name) .. "\". It takes Avatar, Name, Distance, Username, Team, Health and Tool")
					end
				end
				return out
			end

			local function headRows(hide)
				local function alive(_, _, model) return model ~= nil and model:FindFirstChildOfClass("Humanoid") ~= nil end
				local rows = {}
				rows[1] = {
					Left = not hide.name and { Text = "{name}", Size = 17, Bold = true } or nil,
					Right = not hide.distance and { Text = function(t, model) return t:IsA("Player") and not model and "Respawning" or "{distance}m" end, Size = 13 } or nil,
				}
				rows[2] = {
					Left = not hide.username and { Text = function(t) return t:IsA("Player") and "@{username}" or nil end, Size = 12 } or nil,
					Right = not hide.team and { Text = function(t) return t:IsA("Player") and t.Team and "{team}" or nil end, Size = 12, Color = "Team" } or nil,
				}
				if not hide.health then
					rows[3] = { Left = { Icon = "heart", Text = "{health}/{maxhealth}" }, Right = { Text = "{percent}%", Color = "Health" }, ShowIf = alive }
					rows[4] = { Bar = "Health", Height = 6 }
				end
				return rows
			end

			local function header(hide)
				local spec = { Height = 40, Width = 0 }
				local face, inner, body, shape, take, px, tall
				local under = (not hide.tool or o.More ~= nil or o.Stats ~= nil) and 5 or 0
				local function lay(frame)
					local w = frame.Size.X.Offset
					local room = math.max(w - take, 0)
					local high = body.place(room)
					local all = math.max(high, take > 0 and px or 0)
					local right = o.ImageSide == "Right"
					face.Position = UDim2.fromOffset(right and w - px or 0, math.floor((all - px) / 2))
					inner.Position = UDim2.fromOffset(right and 0 or take, math.floor((all - high) / 2))
					inner.Size = UDim2.fromOffset(room, high)
					tall = all
				end
				function spec.Build(frame)
					local k = p._sheet.K
					px = math.floor((tonumber(o.ImageSize) or 58) * k + 0.5)
					take, tall = 0, 0
					face = New("ImageLabel", {
						Name = "Avatar", Size = UDim2.fromOffset(px, px), ScaleType = Enum.ScaleType.Crop, BackgroundTransparency = 0.35, Visible = false,
						Bind = { BackgroundColor3 = "Element" }, Parent = frame,
					})
					New("UICorner", { CornerRadius = UDim.new(0, math.floor((tonumber(o.ImageCorner) or 9 * Settings.Roundness) * k + 0.5)), Parent = face })
					inner = New("Frame", { Name = "Head", BackgroundTransparency = 1, Parent = frame })
					body = rowset(inner, o, function() return p.Shown end)
					body.build(headRows(hide), k)
					st.Head = { Face = face, Body = body }
					frame:GetPropertyChangedSignal("Size"):Connect(Guard(function() lay(frame) end))
				end
				function spec.Update(frame)
					local at, k = st.At, p._sheet.K
					local any = body.fill(at, p)
					local img = nil
					if not hide.avatar and own.Image ~= false then img = portrait(own.Image == nil and "Avatar" or own.Image, at) end
					if img and face.Image ~= img then face.Image = img end
					local tint = o.ImageColor ~= nil and colorOf(o.ImageColor, at, "Text") or WHITE
					if face.ImageColor3 ~= tint then face.ImageColor3 = tint end
					if face.Visible ~= (img ~= nil) then face.Visible = img ~= nil end
					take = img and px + math.floor(11 * k) or 0
					local need, sig = body.measure()
					spec.Width = (need + take) / k
					sig = sig .. "=" .. take .. "," .. frame.Size.X.Offset
					if sig ~= shape then
						shape = sig
						lay(frame)
					end
					return (any or img ~= nil) and tall / k + under or false
				end
				return spec
			end

			local function statRow(s)
				if type(s) ~= "table" then s = { Stat = s } end
				local name = tostring(s.Stat or s.Name or s[1] or "")
				if name == "" then
					Report("TargetCard", "Stats needs names, like Stats = { \"Cash\", \"Kills\" }")
					return nil
				end
				local shown = tostring(s.Before or "") .. "{stat:" .. name .. "}" .. tostring(s.After or "")
				return {
					Left = { Text = s.Text or name, Icon = s.Icon, IconColor = s.IconColor },
					Right = { Text = shown, Color = s.Color, Short = s.Short, Bold = true },
					ShowIf = function(flags, t, model) return t:IsA("Player") and passes(s.ShowIf, { Target = t, Model = model }) end,
				}
			end

			function hooks.rows()
				local out = {}
				local function add(row, fresh)
					if row == nil then return end
					if hooks.guard then
						local mine = fresh and row or type(row) == "table" and copyOf(row) or { row }
						local rule = mine.ShowIf
						mine.ShowIf = function(_, t, model) return t ~= nil and passes(rule, { Target = t, Model = model }) end
						row = mine
					end
					out[#out + 1] = row
				end
				hooks.guard = o.Empty ~= nil and o.Empty ~= false
				st.Head, st.Drawn = nil, nil
				if o.Rows ~= nil then
					o.Image = own.Image
					for _, row in ipairs(type(o.Rows) == "table" and o.Rows or { o.Rows }) do add(row) end
				else
					o.Image = nil
					local hide = hidden()
					add(header(hide), true)
					if not hide.tool then
						add({
							Left = { Icon = "backpack", Text = "Holding" }, Right = "{tool}",
							ShowIf = function(_, _, model) return model ~= nil and model:FindFirstChildOfClass("Humanoid") ~= nil end,
						})
					end
				end
				if o.More ~= nil then
					for _, row in ipairs(type(o.More) == "table" and o.More or { o.More }) do add(row) end
				end
				local stats = o.Stats
				if type(stats) == "string" then stats = { stats } end
				if type(stats) == "table" and #stats > 0 then
					if #out > 0 then add({ Line = true, ShowIf = function(_, t) return t:IsA("Player") end }) end
					for _, s in ipairs(stats) do add(statRow(s)) end
				end
				if type(o.Buttons) == "table" then
					local each = math.clamp(math.floor(tonumber(o.ButtonsPerRow) or 3), 1, 8)
					for i = 1, #o.Buttons, each do
						local some = {}
						for n = i, math.min(i + each - 1, #o.Buttons) do some[#some + 1] = o.Buttons[n] end
						add({ Buttons = some, Height = o.ButtonHeight })
					end
				end
				if hooks.guard then
					local row = type(o.Empty) == "table" and copyOf(o.Empty) or { Center = { Text = o.Empty, Color = "SubText", Bold = false } }
					row.ShowIf = function(_, t) return t == nil end
					out[#out + 1] = row
				end
				return out
			end

			local function blend(rows)
				for _, r in ipairs(rows) do
					for _, c in ipairs(r.cells or {}) do
						if c.label then
							Snap(c.label, { TextTransparency = 0.75 })
							Spring(c.label, { TextTransparency = 0 }, Presets.Smooth)
						end
						if c.pic then
							Snap(c.pic, { ImageTransparency = 0.75 })
							Spring(c.pic, { ImageTransparency = 0 }, Presets.Smooth)
						end
					end
				end
			end

			function hooks.before(at)
				st.At = at
				local mark = at.Target or false
				if st.Drawn == mark then return end
				local first = st.Drawn == nil
				st.Drawn = mark
				if first or not p or not p.Shown or o.Transition == false or o.Fade == false then return end
				if p._sheet.Fade.A > 0.01 then return end
				blend(p._sheet.Rows.Rows)
				if st.Head then
					blend(st.Head.Body.Rows)
					Snap(st.Head.Face, { ImageTransparency = 0.75 })
					Spring(st.Head.Face, { ImageTransparency = 0 }, Presets.Smooth)
				end
			end

			function hooks.changed(changes)
				if changes.Target ~= nil then
					own.Target = changes.Target ~= false and changes.Target or nil
					o.Target = resolve
					p._follow()
				end
				if changes.Filter ~= nil then
					own.Filter = changes.Filter
					o.Filter = nil
				end
				if changes.Image ~= nil then own.Image = changes.Image end
				for key in pairs(changes) do
					if AIM[key] then reset() end
				end
			end

			hooks.least, hooks.most, hooks.spot = 240, 360, "Top"
			p = panel(o, "TargetCard", hooks)
			p.Locked = nil

			local clear = p.Clear
			function p:Clear(...)
				if p.Destroyed then return end
				local base, back = defaults(), {}
				for _, key in ipairs({ ... }) do
					if key == "Rows" then
						o.Rows = base.Rows
					elseif key == "Target" or key == "Filter" or key == "Image" then
						own[key] = base[key]
					elseif base[key] ~= nil then
						back[key] = base[key]
					end
				end
				reset()
				clear(p, ...)
				if next(back) ~= nil then p._set(back) end
			end
			function p:SetTarget(t)
				own.Target = t
				reset()
				p._step(true)
			end
			function p:Lock(t)
				if t == nil then t = p.Target else t = single(t) end
				if t == nil or t.Parent == nil then
					Report("TargetCard", "Lock needs a player or object that's in the game, or someone on the card already")
					return false
				end
				p.Locked = t
				p._step(true)
				return true
			end
			function p:Unlock()
				p.Locked = nil
				reset()
				p._step(true)
			end
			p._step(true)
			return p
		end
	end

	do
		local MINE = {
			Items = true, Sort = true, Order = true, Max = true, Range = true, Team = true, IncludeSelf = true, Key = true, Highlight = true,
			Selected = true, SelectedColor = true, Selectable = true, Empty = true, More = true, OnClick = true, OnSelect = true, Done = true,
			Row = true, ItemRows = true, Gap = true,
		}
		local UPWARD = { distance = true, countdown = true, name = true, username = true, team = true, tool = true }
		local SIZES = { k = 1e3, m = 1e6, b = 1e9, t = 1e12, qa = 1e15, qi = 1e18 }

		local function plain(item) return type(item) == "table" and typeof(item) ~= "Instance" end

		local function field(item, key)
			local v = item[key]
			if v ~= nil then return v end
			local want = key:lower()
			for name, x in pairs(item) do
				if type(name) == "string" and name:lower() == want then return x end
			end
			return nil
		end

		local function look(item)
			local at = { Target = item, Player = nil, Model = nil, Humanoid = nil, Spot = nil, Distance = 0, Short = false, Inner = nil }
			if typeof(item) ~= "Instance" then
				local real = plain(item) and item.Target or nil
				if type(real) == "function" then real = real(item) end
				if type(real) == "string" then real = Players:FindFirstChild(real) end
				if typeof(real) == "Instance" then
					local inner = look(real)
					at.Inner, at.Player, at.Model, at.Humanoid, at.Spot, at.Distance = inner, inner.Player, inner.Model, inner.Humanoid, inner.Spot, inner.Distance
				elseif typeof(real) == "Vector3" or typeof(real) == "CFrame" then
					at.Spot = typeof(real) == "CFrame" and real.Position or real
					at.Distance = away(at.Spot)
				end
				return at
			end
			at.Model = item
			if item:IsA("Player") then
				at.Player = item
				at.Model = item.Character
			end
			local m = at.Model
			if not m then return at end
			if m:IsA("Attachment") then
				at.Spot = m.WorldPosition
			elseif m:IsA("BasePart") then
				at.Spot = m.Position
			else
				at.Humanoid = m:FindFirstChildOfClass("Humanoid")
				local part = at.Humanoid and m:FindFirstChild("HumanoidRootPart") or m:IsA("Model") and m.PrimaryPart or m:FindFirstChildWhichIsA("BasePart", true)
				at.Spot = part and part.Position or nil
			end
			if at.Spot then at.Distance = away(at.Spot) end
			return at
		end

		local function nameOf(item)
			if typeof(item) == "Instance" then return item.Name end
			if plain(item) then return field(item, "Name") end
			return tostring(item)
		end

		local function timeLeft(at, name)
			local item, v = at.Target, nil
			if plain(item) then
				v = field(item, name)
				if v == nil and at.Inner then return timeLeft(at.Inner, name) end
			elseif typeof(item) == "Instance" then
				v = item:GetAttribute(name)
				if v == nil and at.Model and at.Model ~= item then v = at.Model:GetAttribute(name) end
			end
			if type(v) == "function" then v = v(item, at.Model) end
			v = tonumber(v)
			if not v or v ~= v then return nil end
			return v < 1e6 and v or v - os.time()
		end

		local function clockText(left)
			local s = math.ceil(left)
			local h, m = math.floor(s / 3600), math.floor(s / 60) % 60
			return h > 0 and string.format("%d:%02d:%02d", h, m, s % 60) or string.format("%d:%02d", m, s % 60)
		end

		local function weigh(v)
			if type(v) == "boolean" then return v and 1 or 0 end
			if type(v) == "number" then return v == v and v or nil end
			if v == nil then return nil end
			local s = tostring(v)
			local bare = (s:gsub("[%$,%s]", ""))
			local n = tonumber(bare)
			if n and n == n then return n end
			local num, mark = bare:match("^(%-?[%d%.]+)(%a+)%+?$")
			if num and tonumber(num) and SIZES[mark:lower()] then return tonumber(num) * SIZES[mark:lower()] end
			return s:lower()
		end

		local function scoreOf(sort, at, own)
			if type(sort) == "function" then return weigh(sort(at.Target, at.Model)) end
			local item = at.Target
			local key, arg = sort:match("^([%a_]+):?(.*)$")
			local mine = own and own[key]
			if mine ~= nil then
				if type(mine) == "function" then mine = mine(item, at.Model, arg) end
				return weigh(mine)
			end
			if plain(item) then
				local v = field(item, sort)
				if type(v) == "function" then v = v(item, at.Model) end
				if v ~= nil then return weigh(v) end
			end
			key = key and key:lower() or ""
			if key == "countdown" then
				local left = timeLeft(at, arg)
				return left and math.max(left, 0) or nil
			end
			if key == "name" or key == "username" then
				local n = key == "name" and at.Player and at.Player.DisplayName or nameOf(item)
				return n and tostring(n):lower() or nil
			end
			if key == "distance" then return at.Spot and math.floor(at.Distance + 0.5) or nil end
			local real = at.Inner or typeof(item) == "Instance" and at or nil
			if not real then return nil end
			local hum = real.Humanoid
			if key == "health" then return hum and hum.Health or nil end
			if key == "maxhealth" then return hum and hum.MaxHealth or nil end
			if key == "percent" then return share(real) end
			if key == "team" or key == "tool" then return TOKENS[key](real):lower() end
			if key == "attr" then
				local v = real.Target:GetAttribute(arg)
				if v == nil and real.Model then v = real.Model:GetAttribute(arg) end
				return weigh(v)
			end
			if key == "stat" or key == "gained" or key == "rate" then
				local now, first = statOf(real, arg)
				if key == "stat" then return weigh(now) end
				if not first then return nil end
				if key == "gained" then return now - first[1] end
				return (now - first[1]) / math.max(os.time() - first[2], 1)
			end
			local v = statOf(real, sort)
			if v == nil then v = real.Target:GetAttribute(sort) end
			return weigh(v)
		end

		local function band(v) return type(v) == "number" and 1 or type(v) == "string" and 2 or 3 end

		local function arrangeBy(list, down)
			table.sort(list, function(a, b)
				local x, y = a.score, b.score
				local i, j = band(x), band(y)
				if i ~= j then return i < j end
				if i < 3 and x ~= y then
					if down then return x > y end
					return x < y
				end
				return a.index < b.index
			end)
		end

		local function attempt(where, fn, ...)
			local res = table.pack(xpcall(fn, debug.traceback, ...))
			if not res[1] then Report("List " .. where, res[2]) end
			return table.unpack(res, 1, res.n)
		end

		Library.ListDefaults = {}
		local function base()
			local out = {}
			for _, from in ipairs({ Library.PanelDefaults, Library.ListDefaults }) do
				if type(from) == "table" then
					for key, v in pairs(from) do out[key] = v end
				end
			end
			return out
		end

		local function build(o)
			local p, body, keep
			local entries, count, shown, players = {}, 0, 0, true
			local due, last, wide, version = 0, -1, 0, 1
			local slots, spare, notes = {}, {}, {}
			local quiet, clickable, pooled, about, given = false, false, true, nil, nil

			local function tokensFor(own)
				given = type(own) == "table" and own or {}
				local out = { count = function() return count end, shown = function() return shown end, more = function() return count - shown end }
				for key, v in pairs(given) do out[key] = v end
				return out
			end

			local function gather()
				local src = o.Items
				if type(src) == "function" then
					local ok, got = attempt("Items", src)
					if not ok then return nil end
					src = got
				end
				local made = type(o.Items) == "function"
				if src == nil and made then return {}, made end
				if src == nil or type(src) == "string" and src:lower() == "players" then
					players = true
					return Players:GetPlayers(), made
				end
				players = false
				if typeof(src) == "Instance" then return src:GetChildren(), made end
				if type(src) ~= "table" then
					Report("List", "Items is \"Players\", a table, a function that returns one, or an Instance")
					return {}, made
				end
				if #src > 0 or next(src) == nil then return src, made end
				local names, out = {}, {}
				for name in pairs(src) do names[#names + 1] = name end
				table.sort(names, function(a, b) return tostring(a) < tostring(b) end)
				for i, name in ipairs(names) do out[i] = src[name] end
				return out, made
			end

			local function keyOf(item, made, used)
				local key = item
				if plain(item) then
					local rule = o.Key
					if type(rule) == "function" then
						local ok, got = attempt("Key", rule, item)
						key = ok and got or nil
					elseif type(rule) == "string" then
						key = field(item, rule)
					elseif made then
						key = field(item, "Id")
						if key == nil then key = field(item, "Name") end
					end
					if key == nil then key = item end
				end
				if not used[key] then
					used[key] = true
					return key
				end
				if type(key) == "table" or typeof(key) == "Instance" then return nil end
				local n = 2
				while used[tostring(key) .. "#" .. n] do n = n + 1 end
				key = tostring(key) .. "#" .. n
				used[key] = true
				return key
			end

			local function picked(item, key)
				local v = o.Selected
				if v == nil then return false end
				return item == v or key == v or type(v) == "string" and nameOf(item) == v
			end

			local function amount(v)
				if type(v) == "function" then
					local ok, got = attempt("option", v)
					v = ok and got or nil
				end
				return tonumber(v)
			end

			local function refresh(quietly)
				local src, made = gather()
				if not src then return end
				local out, used, chosen = {}, {}, nil
				local reach = amount(o.Range)
				local team = type(o.Team) == "string" and o.Team:lower() or "all"
				local first
				for i, item in ipairs(src) do
					local live = typeof(item) == "Instance"
					local key = nil
					if not live or item.Parent ~= nil then key = keyOf(item, made, used) end
					if key ~= nil then
						if chosen == nil and picked(item, key) then chosen = item end
						local on = true
						if live and item:IsA("Player") then
							if item == LocalPlayer then
								on = o.IncludeSelf ~= false
							elseif team == "enemies" or team == "allies" then
								on = (item.Team ~= nil and item.Team == LocalPlayer.Team) == (team == "allies")
							end
						end
						if on then
							local at = look(item)
							if reach and not (at.Spot and at.Distance <= reach) then on = false end
							if on and type(keep) == "function" then
								local ok, yes = attempt("Filter", keep, item, at.Model)
								on = not ok or yes and true or false
							end
							if on then
								first = first or item
								out[#out + 1] = { item = item, key = key, at = at, index = i, score = nil }
							end
						end
					end
				end

				local sort = o.Sort
				if sort == nil and typeof(first) == "Instance" then sort = "distance" end
				if type(sort) == "string" or type(sort) == "function" then
					local words = false
					for _, e in ipairs(out) do
						local ok, got = attempt("Sort", scoreOf, sort, e.at, given)
						if ok then e.score = got end
						words = words or type(e.score) == "string"
					end
					local order = type(o.Order) == "string" and o.Order:lower() or nil
					local down = order == "down"
					if order ~= "down" and order ~= "up" then
						down = not words and not (type(sort) == "string" and UPWARD[(sort:match("^[%a_]+") or ""):lower()])
					end
					arrangeBy(out, down)
				end

				entries, count = out, #out
				p.Count = count
				if chosen ~= p.Selected then
					local had = p.Selected
					p.Selected = chosen
					if chosen == nil and had ~= nil and not quietly then
						o.Selected = nil
						if type(o.OnSelect) == "function" then Spawn(o.OnSelect, nil) end
					end
				end
			end

			local function before(at)
				about = at
				if clock >= due then
					due = clock + math.clamp(#entries / 1000, 0.18, 1)
					refresh()
				else
					for i = 1, math.min(shown, #entries) do entries[i].at = look(entries[i].item) end
				end
				local most = o.Max == false and math.huge or amount(o.Max) or 8
				shown = math.min(count, math.max(math.floor(most), 0))
				return count > 0 or o.Empty ~= false
			end

			local function builtin(e, key, low)
				local at = e.at
				if low == "rank" then return tostring(e.rank or 0) end
				if low == "score" then return e.score == nil and "-" or e.score end
				if low == "countdown" then
					return function(_, _, arg)
						local left = timeLeft(at, arg)
						if not left then return "-" end
						if left > 0 then return clockText(left) end
						local done = o.Done
						if type(done) == "function" then done = done(e.item, at.Model) end
						return done == nil and "Ready" or tostring(done)
					end
				end
				if o.Tokens[key] ~= nil then return o.Tokens[key] end
				if LOOSE[low] then return nil end
				if low == "distance" and not at.Spot then return "-" end
				if typeof(e.item) == "Instance" then return nil end
				if low == "distance" then return math.floor(at.Distance + 0.5) end
				if low == "name" and not plain(e.item) then return tostring(e.item) end
				if not TOKENS[low] then return "-" end
				return function(_, _, arg)
					local inner = at.Inner
					if not inner then return "-" end
					inner.Short = at.Short
					return TOKENS[low](inner, arg)
				end
			end

			local function lookup(slot)
				return setmetatable({}, { __index = function(_, key)
					local e = slot.entry
					if not e then return nil end
					if given[key] ~= nil then return given[key] end
					if plain(e.item) then
						local v = field(e.item, key)
						if v ~= nil then return v end
					end
					return builtin(e, key, key:lower())
				end })
			end

			local function usual(item)
				local sort = o.Sort
				local left = { { Text = "{name}" } }
				local right
				local low = type(sort) == "string" and sort:lower() or nil
				if sort ~= nil and sort ~= false and not (low and UPWARD[low:match("^[%a_]+") or ""]) then
					table.insert(left, 1, { Text = "{rank}", Color = "Muted", Font = "Mono", Size = 11 })
				end
				local known = low and (low:match("^[%a_]+") or "")
				if type(sort) == "function" or known and typeof(item) == "Instance" and not TOKENS[known] and known ~= "countdown" and given[known] == nil and given[sort] == nil then
					right = "{score}"
				elseif low == "percent" then
					right = "{percent}%"
				elseif low and low ~= "distance" and low ~= "name" and low ~= "username" then
					right = "{" .. sort .. "}"
				elseif typeof(item) == "Instance" then
					right = { Text = function(x) return look(x).Spot and "{distance}m" or nil end }
				elseif plain(item) then
					right = {
						Text = function(x)
							if field(x, "Value") ~= nil then return "{Value}" end
							if field(x, "Ends") ~= nil then return "{countdown:Ends}" end
							return x.Target ~= nil and look(x).Spot and "{distance}m" or nil
						end,
					}
				end
				return { { Left = left, Right = right } }
			end

			local function template(item)
				local rows = o.ItemRows
				if rows == nil and o.Row ~= nil then rows = o.Row end
				pooled = type(rows) ~= "function"
				if type(rows) == "function" then
					local ok, got = attempt("Row", rows, item)
					rows = ok and got or nil
					if rows == nil then return usual(item) end
					if type(rows) ~= "table" or o.ItemRows == nil then rows = { rows } end
				elseif rows == nil then
					return usual(item)
				elseif o.ItemRows == nil or type(rows) ~= "table" then
					rows = { rows }
				end
				for _, r in ipairs(rows) do
					if type(r) == "table" and type(r.Build) == "function" then pooled = false end
				end
				return rows
			end

			local function grab(part)
				if p._seat then
					p._seat.grab(part)
				else
					p._late = p._late or {}
					p._late[#p._late + 1] = part
				end
			end

			local function scale() return p._sheet.K or 1 end

			local function newSlot(entry)
				local k = scale()
				local out = math.floor(6 * k)
				local round = UDim.new(0, math.floor(6 * Settings.Roundness * k + 0.5))
				local s = { entry = entry, key = entry.key, version = version, gone = false, fresh = true, high = 0, y = nil, sig = nil, wide = 0, pad = math.floor(3 * k) }
				local spread = { Position = UDim2.fromOffset(-out, 0), Size = UDim2.new(1, out * 2, 1, 0) }
				s.root = New(clickable and "TextButton" or "Frame", { Name = "Item", BackgroundTransparency = 1, Parent = body })
				s.glow = New("Frame", { Name = "Glow", Position = spread.Position, Size = spread.Size, BackgroundTransparency = 0.86, Visible = false, Parent = s.root })
				New("UICorner", { CornerRadius = round, Parent = s.glow })
				s.line = New("UIStroke", { Thickness = 1, Transparency = 0.35, Enabled = false, ApplyStrokeMode = Enum.ApplyStrokeMode.Border, Parent = s.glow })
				if clickable then
					local root, hover = s.root, New("Frame", { Name = "Hover", Position = spread.Position, Size = spread.Size, BackgroundColor3 = WHITE, BackgroundTransparency = 1, Parent = s.root })
					New("UICorner", { CornerRadius = round, Parent = hover })
					root.Text = ""
					root.MouseEnter:Connect(Guard(function() Spring(hover, { BackgroundTransparency = 0.93 }, Presets.Smooth) end))
					root.MouseLeave:Connect(Guard(function() Spring(hover, { BackgroundTransparency = 1 }, Presets.Smooth) end))
					root.MouseButton1Click:Connect(Extra.HudTap(Guard(function()
						local e = s.entry
						if s.gone or not e then return end
						if o.Selectable == true then p:Select(p.Selected ~= e.item and e.key or nil) end
						if type(o.OnClick) == "function" then Spawn(o.OnClick, e.item, e.at.Model) end
					end, "OnClick")))
					grab(root)
				end
				s.body = New("Frame", { Name = "Rows", BackgroundTransparency = 1, Position = UDim2.fromOffset(0, s.pad), Size = UDim2.new(1, 0, 1, -s.pad * 2), Parent = s.root })
				s.rows = rowset(s.body, setmetatable({ Tokens = lookup(s) }, { __index = o }), function() return p.Shown and not s.fresh end, grab)
				s.rows.build(template(entry.item), k, false)
				local top = s.rows.Rows[1]
				if top and top.cells then
					for _, c in ipairs(top.cells) do
						if c.where ~= "Right" then c.default = "Text" end
					end
				end
				s.fade = GroupFade({ s.root })
				return s
			end

			local function trash(s)
				if slots[s.key] == s then slots[s.key] = nil end
				s.gone = true
				s.root:Destroy()
			end

			local function retire(s)
				if s.root.Parent == nil then return end
				if not pooled or s.version ~= version or #spare >= math.max(12, shown) or p._sheet.Fade.A > 0.001 then
					trash(s)
					return
				end
				if slots[s.key] == s then slots[s.key] = nil end
				s.root.Visible = false
				spare[#spare + 1] = s
			end

			local function wipe()
				for _, s in pairs(copyOf(slots)) do trash(s) end
				for _, s in ipairs(spare) do s.root:Destroy() end
				spare = {}
			end

			local function leave(s, now)
				if s.gone then return end
				s.gone = true
				s.root.ZIndex = 0
				if now or o.Fade == false then
					trash(s)
					return
				end
				Spring(s.fade, { A = 1 }, Presets.Snappy, function()
					if s.gone then retire(s) end
				end)
			end

			local function lay(s, width)
				s.wide = width
				s.high = s.rows.place(width) + s.pad * 2
				s.root.Size = UDim2.fromOffset(width, s.high)
			end

			local function mark(s)
				local e = s.entry
				local at, h = e.at, o.Highlight
				if type(h) == "function" then
					local ok, got = attempt("Highlight", h, e.item, at.Model)
					h = ok and got or false
				elseif at.Player ~= LocalPlayer then
					h = false
				elseif h == nil then
					h = "Accent"
				end
				if h == true then h = "Accent" end
				local chosen = p.Selected ~= nil and p.Selected == e.item
				local color = chosen and colorOf(o.SelectedColor, at, "Accent") or h and colorOf(h, at, "Accent") or nil
				if color and s.glow.BackgroundColor3 ~= color then
					s.glow.BackgroundColor3 = color
					s.line.Color = color
				end
				if s.glow.Visible ~= (color ~= nil) then s.glow.Visible = color ~= nil end
				if s.line.Enabled ~= chosen then s.line.Enabled = chosen end
			end

			local function glide(s, y, jump)
				if s.y == y then return end
				s.y = y
				local goal = { Position = UDim2.fromOffset(0, y) }
				if jump then Snap(s.root, goal) else Spring(s.root, goal, Presets.Smooth) end
			end

			local function note(name, spec, y, gap, on)
				local n = notes[name]
				if not on then
					if n then n.root.Visible = false end
					return y, 0
				end
				if not n or n.spec ~= spec then
					if n then n.root:Destroy() end
					n = { spec = spec, y = nil, root = New("Frame", { Name = name, BackgroundTransparency = 1, Parent = body }) }
					n.rows = rowset(n.root, o, function() return false end, grab)
					n.rows.build({ type(spec) == "table" and spec or { Text = spec, Color = "Muted", Size = 12 } }, scale(), false)
					notes[name] = n
				end
				local ok = attempt(name, n.rows.fill, about, p)
				if not ok then return y, 0 end
				local need = n.rows.measure()
				local width = wide > 0 and wide or need
				local high = n.rows.place(width)
				local jump = not n.root.Visible or n.y == nil
				n.root.Visible = true
				n.root.Size = UDim2.fromOffset(width, high)
				if y > 0 then y = y + gap end
				if n.y ~= y or jump then
					n.y = y
					if jump then Snap(n.root, { Position = UDim2.fromOffset(0, y) }) else Spring(n.root, { Position = UDim2.fromOffset(0, y) }, Presets.Smooth) end
				end
				return y + high, need
			end

			local spec
			local function draw(frame)
				if frame ~= body then return false end
				local k = scale()
				if not p.Shown then wipe() end
				local press = o.Selectable == true or type(o.OnClick) == "function"
				if press ~= clickable then
					clickable = press
					version = version + 1
				end
				local still = quiet or not p.Shown or clock - last > math.max(0.6, (tonumber(o.Update) or 0.2) * 2.5)
				local gap = math.floor((tonumber(o.Gap) or 0) * k + 0.5)
				local y, need, kept = 0, 0, {}

				for i = 1, shown do
					local e = entries[i]
					e.rank = i
					local s = slots[e.key]
					if s and s.version ~= version then
						trash(s)
						s = nil
					end
					local new = s == nil
					if not s then
						s = table.remove(spare)
						if s and s.version ~= version then
							s.root:Destroy()
							s = nil
						end
						if s then
							s.key, s.entry, s.y, s.sig, s.gone, s.fresh = e.key, e, nil, nil, false, true
							s.root.Visible = true
							for _, r in ipairs(s.rows.Rows) do r.value = nil end
						else
							s = newSlot(e)
						end
						slots[e.key] = s
					end
					kept[e.key] = true
					s.entry = e
					attempt("Row", s.rows.fill, e.at, p)
					if frame ~= body or p.Destroyed then return false end
					mark(s)
					local wants, sig = s.rows.measure()
					need = math.max(need, wants)
					local width = wide > 0 and wide or wants
					if s.sig ~= sig or s.wide ~= width then
						s.sig = sig
						lay(s, width)
					end
					if i > 1 then y = y + gap end
					if new then
						s.root.ZIndex = 1
						if still then glide(s, y, true) else
							glide(s, y + math.floor(8 * k), true)
							glide(s, y)
						end
						if quiet or o.Fade == false then
							Snap(s.fade, { A = 0 })
						else
							Snap(s.fade, { A = 1 })
							Spring(s.fade, { A = 0 }, Presets.Smooth)
						end
						s.fresh = false
					else
						if s.gone then
							s.gone = false
							s.root.ZIndex = 1
							Spring(s.fade, { A = 0 }, Presets.Smooth)
						end
						glide(s, y, still)
					end
					y = y + s.high
				end
				for key, s in pairs(copyOf(slots)) do
					if not kept[key] then leave(s, still) end
				end

				local wants
				local none = o.Empty
				if none == nil then none = players and "Nobody here" or "Nothing here yet" end
				y, wants = note("Empty", none, y, 0, count == 0 and none ~= false)
				need = math.max(need, wants)
				local more = o.More
				if more == nil then more = "+{more} more" end
				y, wants = note("More", more, y, math.floor(3 * k), count > shown and more ~= false)
				need = math.max(need, wants)

				quiet, last = false, clock
				spec.Width = need / k
				if y == 0 then return false end
				return y / k
			end

			local function rows()
				spec = {
					Height = 0, Width = 0, Update = draw,
					Build = function(frame, _, card)
						if card ~= p then
							card.Count, card.Selected = p.Count, p.Selected
							p = card
						end
						body, wide, slots, spare, notes = frame, 0, {}, {}, {}
						quiet = card.Shown
						frame:GetPropertyChangedSignal("Size"):Connect(Guard(function()
							local w = frame.Size.X.Offset
							if frame ~= body or w == wide then return end
							wide = w
							for _, s in pairs(slots) do lay(s, w) end
							for _, n in pairs(notes) do
								if n.root.Visible then n.root.Size = UDim2.fromOffset(w, n.rows.place(w)) end
							end
						end))
					end,
				}
				local out = {}
				local function join(list)
					if list == nil then return end
					for _, r in ipairs(type(list) == "table" and list or { list }) do out[#out + 1] = r end
				end
				join(o.Rows)
				out[#out + 1] = spec
				join(o.Footer)
				return out
			end

			keep = o.Filter
			o.Filter = nil
			o.Tokens = tokensFor(o.Tokens)
			p = { Count = 0, Selected = nil, Shown = false, Destroyed = false }
			local list = panel(o, "List", { rows = rows, before = before, least = 190, most = 340 })
			if p ~= list then
				list.Count, list.Selected = p.Count, p.Selected
				p = list
			end

			local set = list._set
			function list._set(changes)
				if list.Destroyed or type(changes) ~= "table" then return end
				local rest, more = {}, false
				for key, v in pairs(changes) do
					if key == "Filter" then
						keep = v
					elseif MINE[key] then
						o[key] = v
						if key == "Row" then o.ItemRows = nil elseif key == "ItemRows" then o.Row = nil end
						if key == "Row" or key == "ItemRows" or key == "Sort" and o.Row == nil and o.ItemRows == nil then version = version + 1 end
					else
						rest[key] = key == "Tokens" and tokensFor(v) or v
						more = true
					end
				end
				due = 0
				if more then set(rest) else list._step(true) end
			end
			function list:Clear(...)
				if list.Destroyed then return end
				local from, rest, more = base(), {}, false
				for _, key in ipairs({ ... }) do
					if key == "Filter" then
						keep = from.Filter
					elseif MINE[key] then
						o[key] = from[key]
						version = version + 1
					elseif key ~= "Target" then
						o[key] = nil
						rest[key] = from[key]
						more = true
					end
				end
				due = 0
				if more then
					rest.Tokens = rest.Tokens or given
					set(rest)
				else
					list._step(true)
				end
			end
			function list._zoom()
				if list.Destroyed or list.Shown or next(slots) == nil then return end
				for _, s in pairs(copyOf(slots)) do
					if s.gone then trash(s) elseif s.fade.A > 0 and list._sheet.Fade.A < 0.001 then Snap(s.fade, { A = 0 }) end
				end
			end

			local function own(what)
				if type(o.Items) == "table" and typeof(o.Items) ~= "Instance" then return o.Items end
				Report("List", what .. " only works when Items is a table. Start the list with Items = {}")
				return nil
			end
			function list:Refresh()
				due = 0
				list._step(true)
			end
			function list:SetItems(items) list._set({ Items = items }) end
			function list:Add(item, index)
				local items = own("Add")
				if not items or item == nil then return end
				local n = tonumber(index)
				if n then table.insert(items, math.clamp(math.floor(n), 1, #items + 1), item) else items[#items + 1] = item end
				list:Refresh()
				return item
			end
			function list:Remove(which)
				local items = own("Remove")
				if not items or which == nil then return false end
				for key, item in pairs(items) do
					local id = nil
					if plain(item) then
						if type(o.Key) == "function" then id = o.Key(item) elseif type(o.Key) == "string" then id = field(item, o.Key) else id = field(item, "Id") end
					end
					if item == which or id == which or type(which) == "string" and nameOf(item) == which then
						if type(key) == "number" and #items > 0 then table.remove(items, key) else items[key] = nil end
						list:Refresh()
						return true
					end
				end
				return false
			end
			function list:RemoveAll()
				local items = own("RemoveAll")
				if not items then return end
				for key in pairs(copyOf(items)) do items[key] = nil end
				list:Refresh()
			end
			function list:Select(which)
				if list.Destroyed then return end
				local had = list.Selected
				o.Selected = which
				if which == nil then list.Selected = nil end
				due = 0
				if which ~= nil then attempt("Select", refresh, true) end
				if list.Selected ~= had and type(o.OnSelect) == "function" then Spawn(o.OnSelect, list.Selected) end
				list._step(true)
			end
			function list:GetItems()
				local out = {}
				for i = 1, math.min(shown, #entries) do out[i] = entries[i].item end
				return out
			end
			list:Refresh()
			return list
		end

		function Library:AddList(o)
			local all = base()
			if type(o) ~= "table" or typeof(o) == "Instance" then o = { Items = o } end
			for key, v in pairs(o) do all[key] = v end
			start()
			return build(all)
		end
	end

	do
		local function lower(v, fallback)
			return type(v) == "string" and v:lower() or fallback
		end

		local function keyOf(k)
			if k == nil or k == false then return nil end
			local code = asKey(k)
			if typeof(code) == "EnumItem" then return code end
			Report("ActionBar", "Key \"" .. tostring(k) .. "\" isn't a key name. Use one from Enum.KeyCode, like \"F\", or \"RightClick\"")
			return nil
		end

		local function lockOf(opt)
			if type(opt.IsLocked) ~= "function" or opt:IsLocked() ~= true then return nil, nil end
			for _, w in ipairs(Library.Windows) do
				for _, tab in ipairs(w.Tabs) do
					for _, sec in ipairs(tab.Sections) do
						for _, item in ipairs(sec._items) do
							if item == opt then return opt._lock or sec._lock or tab._lock or newLock(false), w end
						end
					end
				end
			end
			return opt._lock or newLock(false), nil
		end

		local function inkOn(c)
			return c.R * 0.3 + c.G * 0.59 + c.B * 0.11 > 0.5 and Color3.fromRGB(16, 14, 20) or Theme.Text
		end

		local function countdown(left)
			local s = math.max(math.ceil(left), 1)
			return s >= 60 and string.format("%d:%02d", math.floor(s / 60), s % 60) or tostring(s)
		end

		local DIGITS = { Zero = "0", One = "1", Two = "2", Three = "3", Four = "4", Five = "5", Six = "6", Seven = "7", Eight = "8", Nine = "9" }
		local HARD = { Toggle = true, Hold = true, Line = true, Key = true, KeyLabel = true, Font = true, TextSize = true, IconSize = true, ImageCorner = true }

		local function clear(parent)
			local list = {}
			for _, c in ipairs(parent:GetChildren()) do list[#list + 1] = c end
			for _, c in ipairs(list) do c:Destroy() end
		end

		local function actionBar(o)
			local b = blank("ActionBar")
			local touch = Handheld()
			local items, touches, conns = {}, {}, {}
			local known, keeping, placed, shape = nil, false, o.Position, nil
			local seat, show
			local k, S, radius, padX, padY, gap, fit, room = 1, 44, 12, 8, 8, 8, 1, nil
			local mode = "below"

			o.Image = nil
			local c = sheet(o, hud(), { live = function() return b.Shown end })
			local card = c.Card
			local cardCorner = card:FindFirstChildOfClass("UICorner")
			local holder = New("Frame", { Name = "Buttons", BackgroundTransparency = 1, Size = UDim2.fromScale(1, 1), Parent = card })
			card.Visible = false
			card.Active = touch and o.Draggable ~= false
			b.Card, b.Gui = card, hudGui

			local function here()
				local at = locate(LocalPlayer) or { Target = LocalPlayer }
				at.Distance = 0
				return at
			end

			local function linkOf(item)
				local flag = item.spec.Toggle
				if type(flag) ~= "string" then return nil end
				local opt = Library.Options[flag]
				return type(opt) == "table" and opt.Type == "Toggle" and opt or nil
			end

			local function isOn(item, at)
				local spec = item.spec
				if type(spec.Toggle) == "string" then
					local opt = linkOf(item)
					return opt ~= nil and opt:Get() == true
				end
				if spec.Toggle then return item.on end
				if spec.On ~= nil then return value(spec.On, at) and true or false end
				return item.on
			end

			local function squeeze(item, instant)
				local v = item.view
				if not v or v.wide == 0 or item.gone then return end
				local down = item.held
				for _, t in ipairs(touches) do if t.item == item and not t.moved then down = true end end
				if down and not item.down then item.dipped = Press.time end
				if item.down and not down and not instant and Press.time - item.dipped < 0.09 then
					if not item.later then
						item.later = true
						Delay(0.09 - (Press.time - item.dipped), function()
							item.later = false
							item.dipped = -1
							squeeze(item)
						end)
					end
					return
				end
				item.down = down
				local cut = down and math.floor(5 * k + 0.5) or 0
				local size = UDim2.fromOffset(v.wide - cut, S - cut)
				if instant then
					Snap(v.plate, { Size = size })
				else
					Spring(v.plate, { Size = size }, down and Presets.Fast or Presets.Bouncy)
				end
				if v.pic and v.side > 0 then
					local side = math.floor(v.side * (down and 0.9 or 1) + 0.5)
					if instant then Snap(v.pic, { Size = UDim2.fromOffset(side, side) }) else Spring(v.pic, { Size = UDim2.fromOffset(side, side) }, down and Presets.Fast or Presets.Bouncy) end
				end
			end

			local function flash(item)
				local v = item.view
				if not v then return end
				Snap(v.flash, { BackgroundTransparency = Settings.ReduceMotion and 0.82 or 0.72 })
				Spring(v.flash, { BackgroundTransparency = 1 }, Presets.Gentle)
			end

			local function refuse(item)
				local v = item.view
				if not v or not v.at or Settings.ReduceMotion then return end
				Snap(v.cell, { Position = v.at + UDim2.fromOffset(4, 0) })
				Spring(v.cell, { Position = v.at }, SHAKE)
			end

			local function sweep(item)
				local v = item.view
				if not v then return end
				local left = item.ends - clock
				local busy = left > 0 and item.total > 0
				if v.dim.Visible ~= busy then
					v.dim.Visible, v.count.Visible = busy, busy
					local swap = v.inside and v.pic ~= nil
					if v.pic then v.pic.ImageTransparency = busy and (swap and 1 or 0.8) or 0 end
					if v.inside and v.label then v.label.TextTransparency = busy and (swap and 0.45 or 0.85) or 0 end
				end
				if not busy then
					if item.ends > 0 then
						item.ends = 0
						flash(item)
						if type(item.spec.OnReady) == "function" then Spawn(item.spec.OnReady, item.handle) end
					end
					return
				end
				local f = math.clamp(math.floor(left / item.total * 200 + 0.5) / 200, 0.005, 0.99)
				if v.filled ~= f then
					v.filled = f
					v.tone.Transparency = NumberSequence.new({ nkp(0, 0.38), nkp(f, 0.38), nkp(f + 0.004, 1), nkp(1, 1) })
				end
				local text = countdown(left)
				if v.count.Text ~= text then v.count.Text = text end
			end

			local function cool(item, seconds)
				seconds = tonumber(seconds)
				if not seconds or seconds ~= seconds then return end
				item.total = math.max(seconds, 0)
				item.ends = seconds > 0 and clock + seconds or 0
				sweep(item)
			end

			local function setOn(item, on, silent, asked)
				local spec = item.spec
				if type(spec.Toggle) == "string" then
					local opt = linkOf(item)
					if not opt then
						Report("ActionBar", "there's no toggle with the flag \"" .. spec.Toggle .. "\" yet")
						return false
					end
					local lock, win = lockOf(opt)
					if lock and (on or asked) then
						if asked then
							LockClicked(win, lock)
							local v = item.view
							if v then
								Snap(v.lock, { Position = v.lockAt + UDim2.fromOffset(5, 0) })
								Spring(v.lock, { Position = v.lockAt }, SHAKE)
							end
						end
						return false
					end
					if (opt:Get() == true) == on then return true end
					opt:Set(on, silent)
					if lock then return true end
				else
					if item.on == on then return true end
					item.on = on
					if item.option then
						item.option.Value = on
						Library.Flags[spec.Flag] = on
						if Library._flagged then Library._flagged() end
					end
					if not spec.Toggle then return true end
				end
				if not silent and spec.Toggle == true then Extra.Used(spec, on) end
				if not silent and type(spec.Callback) == "function" then Spawn(spec.Callback, on, item.handle) end
				return true
			end

			local function ready(item)
				return not item.gone and not item.line and item.ends <= clock and not value(item.spec.Disabled, here())
			end

			local function release(item, id)
				if id ~= nil then
					item.holders[id] = nil
					if next(item.holders) ~= nil then return end
				else
					item.holders = {}
				end
				if not item.held then return end
				item.held = false
				local spec = item.spec
				if item.toggled then
					setOn(item, false)
				elseif type(item.call) == "function" then
					Spawn(item.call, false, item.handle)
				end
				item.toggled, item.call = false, nil
				if spec.Cooldown ~= nil then cool(item, value(spec.Cooldown, here())) end
				squeeze(item)
				b._step(true)
			end

			local function hold(item, id)
				if not item.held then
					if not ready(item) then return false end
					if item.spec.Toggle then
						if not setOn(item, true, false, true) then return false end
						item.toggled = true
					else
						item.call = item.spec.Callback
						if type(item.call) == "function" then Spawn(item.call, true, item.handle) end
					end
					item.held = true
					flash(item)
				end
				item.holders[id] = true
				squeeze(item)
				b._step(true)
				return true
			end

			local function press(item, tapped)
				if not ready(item) then
					if tapped and not item.gone then refuse(item) end
					return
				end
				local spec = item.spec
				if spec.Hold then
					if hold(item, "press") then release(item, "press") end
					return
				end
				if spec.Toggle then
					if not setOn(item, not isOn(item, here()), false, true) then return end
				elseif type(spec.Callback) == "function" then
					Extra.Used(spec)
					Spawn(spec.Callback, true, item.handle)
				end
				flash(item)
				if spec.Cooldown ~= nil then cool(item, value(spec.Cooldown, here())) end
				b._step(true)
			end

			local function letGo()
				for i = #touches, 1, -1 do
					local item = touches[i].item
					table.remove(touches, i)
					squeeze(item)
				end
				for _, item in ipairs(items) do if item.held then release(item) end end
			end

			local function forget(item)
				for i = #touches, 1, -1 do if touches[i].item == item then table.remove(touches, i) end end
				if item.held then release(item) end
				item.gone = true
				if item.option and Library.Options[item.flag] == item.option then Library.Options[item.flag] = nil end
				item.option = nil
			end

			local function saveSwitch(item)
				local spec = item.spec
				if item.option and (item.flag ~= spec.Flag or spec.Toggle ~= true) then
					if Library.Options[item.flag] == item.option then Library.Options[item.flag] = nil end
					item.option = nil
				end
				if item.option or spec.Toggle ~= true or spec.Flag == nil or Library.Options[spec.Flag] ~= nil then return end
				local opt = { Type = "Toggle", Value = item.on }
				function opt:Get() return item.on end
				function opt:Set(v, silent)
					setOn(item, v and true or false, silent)
					b._step(true)
				end
				item.option, item.flag = opt, spec.Flag
				Library.Options[spec.Flag] = opt
				Library.Flags[spec.Flag] = item.on
				if Library._flagged then Library._flagged() end
			end

			local function parts(spec)
				return (spec.Text ~= nil and "t" or "") .. (spec.Icon ~= nil and "i" or "") .. (spec.Image ~= nil and "m" or "")
			end

			local function settle(item, rebuild)
				item.key = keyOf(item.spec.Key)
				if item.held and not item.spec.Hold then release(item) end
				saveSwitch(item)
				if rebuild then b._rebuild() else b._step(true) end
			end

			local function makeItem(raw)
				local spec = type(raw) == "table" and copyOf(raw) or { Text = raw }
				if spec.Text == nil then spec.Text = spec.Name end
				local item = {
					raw = raw, spec = spec, line = spec.Line ~= nil and spec.Line ~= false, on = spec.Toggle == true and spec.Default == true, held = false, holders = {},
					toggled = false, call = nil, ends = 0, total = 0, view = nil, over = false, seen = false, gone = false, option = nil, flag = nil, key = keyOf(spec.Key),
					text = "", lit = false, wide = 0, handle = nil, down = false, dipped = -1, later = false,
				}
				local h = { Type = "ActionButton", Options = spec }
				function h:Set(changes)
					if item.gone or type(changes) ~= "table" then return end
					local was, hard = parts(spec), false
					for key, v in pairs(changes) do
						spec[key] = v
						if HARD[key] then hard = true end
					end
					settle(item, hard or was ~= parts(spec))
				end
				function h:Clear(...)
					if item.gone then return end
					for _, key in ipairs({ ... }) do spec[key] = nil end
					settle(item, true)
				end
				function h:SetOn(on, silent)
					if item.gone then return end
					setOn(item, on and true or false, silent == true)
					b._step(true)
				end
				function h:IsOn() return isOn(item, here()) end
				function h:Press() press(item) end
				function h:StartCooldown(seconds)
					if item.gone then return end
					if seconds == nil then seconds = value(spec.Cooldown, here()) end
					cool(item, seconds)
				end
				item.handle = h
				saveSwitch(item)
				return item
			end

			local function sameName(item, raw)
				local spec = item.spec
				if type(raw) ~= "table" then return raw == spec.Text and spec.Text ~= nil end
				if raw.Id ~= nil or spec.Id ~= nil then return raw.Id == spec.Id end
				local name = raw.Text ~= nil and raw.Text or raw.Name
				return type(name) == "string" and name == spec.Text and raw.Toggle == spec.Toggle
			end

			local function adopt(item, raw)
				local fresh = type(raw) == "table" and copyOf(raw) or { Text = raw }
				if fresh.Text == nil then fresh.Text = fresh.Name end
				for key in pairs(copyOf(item.spec)) do item.spec[key] = nil end
				for key, v in pairs(fresh) do item.spec[key] = v end
				item.raw, item.key = raw, keyOf(fresh.Key)
				item.line = fresh.Line ~= nil and fresh.Line ~= false
				if item.held and not fresh.Hold then release(item) end
				saveSwitch(item)
			end

			local function sync()
				known = o.Buttons
				local list = type(known) == "table" and known or {}
				local old, new, used = items, {}, {}
				local function pair(i, raw, same)
					for _, item in ipairs(old) do
						if not used[item] and same(item, raw) then
							new[i], used[item] = item, true
							return
						end
					end
				end
				for i, raw in ipairs(list) do pair(i, raw, function(item) return type(raw) == "table" and item.raw == raw end) end
				for i, raw in ipairs(list) do
					if not new[i] then pair(i, raw, function(item) return not item.line and sameName(item, raw) end) end
				end
				for _, item in ipairs(old) do if not used[item] then forget(item) end end
				for i, raw in ipairs(list) do
					if not new[i] then new[i] = makeItem(raw) elseif not keeping or new[i].raw ~= raw then adopt(new[i], raw) end
				end
				items, keeping = new, false
			end

			local function begin(item, input)
				if not b.Shown or item.gone then return end
				for i = #touches, 1, -1 do
					local t = touches[i]
					if t and (t.input == input or t.input.UserInputType == Enum.UserInputType.MouseButton1 and input.UserInputType == Enum.UserInputType.MouseButton1) then
						table.remove(touches, i)
						if t.hold then release(t.item, t.input) else squeeze(t.item) end
					end
				end
				local spec = item.spec
				local t = { item = item, input = input, x = input.Position.X, y = input.Position.Y, dx = 0, dy = 0, moved = false, hold = spec.Hold == true, gone = nil }
				local v = item.view
				if v then
					local p, z = v.cell.AbsolutePosition, v.cell.AbsoluteSize
					t.dx, t.dy = math.clamp(t.x, p.X, p.X + z.X) - t.x, math.clamp(t.y, p.Y, p.Y + z.Y) - t.y
				end
				if t.hold then
					if not hold(item, input) then
						refuse(item)
						return
					end
					Delay(0, function()
						if seat.pull and seat.pull.input == input then seat.pull = nil end
					end)
				end
				touches[#touches + 1] = t
				squeeze(item)
			end

			local function makeView(item)
				local spec = item.spec
				item.over = false
				local v = { words = { dye = nil, ink = nil }, wide = 0, side = 0, inside = false, lockAt = UDim2.new(), filled = -1, base = nil, ink = nil, tint = nil, edge = nil, mark = nil, placed = false, at = nil, pic = nil, label = nil, pill = nil, cap = nil }
				item.view = v
				v.cell = New("Frame", { Name = "Button", BackgroundTransparency = 1, Visible = false, Parent = holder })
				if item.line then
					v.bar = New("Frame", { BackgroundTransparency = 0.35, AnchorPoint = Vector2.new(0.5, 0.5), Position = UDim2.fromScale(0.5, 0.5), Size = UDim2.fromScale(1, 1), Parent = v.cell })
					return
				end
				local plateColor = Theme.Element
				v.plate = New("Frame", {
					Name = "Plate", AnchorPoint = Vector2.new(0.5, 0.5), BackgroundColor3 = plateColor,
					BackgroundTransparency = math.clamp(tonumber(o.ButtonTransparency) or 0, 0, 1), Parent = v.cell,
				})
				local function round(parent) New("UICorner", { CornerRadius = UDim.new(0, radius), Parent = parent }) end
				round(v.plate)
				Shade(v.plate, 0.12)
				v.line = New("UIStroke", { Thickness = 1, Transparency = 0.4, Color = Theme.Stroke, ApplyStrokeMode = Enum.ApplyStrokeMode.Border, Parent = v.plate })
				v.flash = New("Frame", { Size = UDim2.fromScale(1, 1), BackgroundColor3 = WHITE, BackgroundTransparency = 1, ZIndex = 2, Parent = v.plate })
				round(v.flash)

				local hasPic = spec.Icon ~= nil or spec.Image ~= nil
				local hasText = spec.Text ~= nil
				v.inside = hasText and (not hasPic or mode == "beside")
				if hasPic then
					v.side = math.floor((tonumber(spec.IconSize) or tonumber(o.IconSize) or S / k * (v.inside and 0.4 or 0.46)) * k + 0.5)
					v.pic = New("ImageLabel", {
						BackgroundTransparency = 1, AnchorPoint = Vector2.new(0.5, 0.5), Size = UDim2.fromOffset(v.side, v.side), ScaleType = Enum.ScaleType.Fit, ZIndex = 3, Parent = v.cell,
					})
					if tonumber(spec.ImageCorner) then New("UICorner", { CornerRadius = UDim.new(0, spec.ImageCorner * k), Parent = v.pic }) end
				end
				if v.inside or hasText and mode == "below" then
					local f, gauge = fontOf(spec.Font or o.Font, v.inside and "Bold" or "Medium")
					v.gauge = gauge
					v.label = New("TextLabel", {
						Text = "", FontFace = f, TextSize = math.max(math.floor((tonumber(spec.TextSize) or tonumber(o.TextSize) or (v.inside and 13 or touch and 12 or 11)) * k + 0.5), 4),
						TextXAlignment = v.inside and v.pic and Enum.TextXAlignment.Left or Enum.TextXAlignment.Center, TextTruncate = Enum.TextTruncate.AtEnd, ZIndex = 3, Parent = v.cell,
					})
					local rim = o.TextOutline
					if rim == nil then rim = o.Background == false and not v.inside end
					if rim then New("UIStroke", { Color = typeof(rim) == "Color3" and rim or BLACK, Thickness = math.max(1.2 * k, 1), Transparency = 0.25, Parent = v.label }) end
				end
				if spec.Toggle and o.Marks ~= false then
					v.pip = New("Frame", { Name = "Mark", AnchorPoint = Vector2.new(0.5, 0.5), Size = UDim2.fromOffset(math.floor(8 * k), 2), ZIndex = 3, Parent = v.cell })
					New("UICorner", { CornerRadius = UDim.new(1, 0), Parent = v.pip })
				end

				v.dim = New("Frame", { Name = "Cooldown", Size = UDim2.fromScale(1, 1), BackgroundColor3 = BLACK, Visible = false, ZIndex = 4, Parent = v.plate })
				round(v.dim)
				v.tone = New("UIGradient", { Rotation = 90, Parent = v.dim })
				v.count = New("TextLabel", {
					Text = "", FontFace = Fonts.Bold, TextSize = math.max(math.floor(15 * k + 0.5), 4), AnchorPoint = Vector2.new(0.5, 0.5),
					TextColor3 = WHITE, Visible = false, ZIndex = 5, Parent = v.cell,
				})
				New("UIStroke", { Color = BLACK, Thickness = 1, Transparency = 0.5, Parent = v.count })

				local function tag(name, size, font)
					local f = New("Frame", { Name = name, AnchorPoint = Vector2.new(0.5, 0.5), Visible = false, ZIndex = 6, Parent = v.cell })
					New("UICorner", { CornerRadius = UDim.new(1, 0), Parent = f })
					local text = New("TextLabel", { Text = "", FontFace = font, TextSize = math.max(math.floor(size * k + 0.5), 4), Size = UDim2.fromScale(1, 1), Parent = f })
					return f, text
				end
				v.badge, v.badgeText = tag("Badge", 10, Fonts.Bold)
				v.badgeLine = New("UIStroke", { Thickness = math.max(1.5 * k, 1), Parent = v.badge })
				v.lock = New("Frame", { Name = "Lock", AnchorPoint = Vector2.new(0.5, 0.5), Size = UDim2.fromOffset(math.floor(16 * k), math.floor(16 * k)), Visible = false, ZIndex = 6, Parent = v.cell })
				New("UICorner", { CornerRadius = UDim.new(1, 0), Parent = v.lock })
				New("UIStroke", { Thickness = 1, Transparency = 0.3, Bind = { Color = "Stroke" }, Parent = v.lock })
				v.lockIcon = DrawIcon(v.lock, "lock", 10 * k, Theme.SubText)
				v.lockIcon.Holder.AnchorPoint = Vector2.new(0.5, 0.5)
				v.lockIcon.Holder.Position = UDim2.fromScale(0.5, 0.5)
				if item.key and not touch and spec.KeyLabel ~= false and o.KeyLabels ~= false then
					v.cap = New("TextLabel", {
						Name = "Key", Text = DIGITS[item.key.Name] or Extra.Short(item.key), FontFace = Fonts.Bold, TextSize = math.max(math.floor(9 * k + 0.5), 4), ZIndex = 6,
						TextXAlignment = radius >= math.floor(S / 2) and Enum.TextXAlignment.Center or Enum.TextXAlignment.Left, TextTruncate = Enum.TextTruncate.AtEnd, Parent = v.cell,
					})
				end

				v.hit = New("TextButton", {
					Name = "Hit", Text = "", AnchorPoint = Vector2.new(0.5, 0.5), Position = UDim2.fromScale(0.5, 0.5), Size = UDim2.new(1, touch and gap or 0, 1, touch and gap or 0),
					BackgroundTransparency = 1, ZIndex = 10, Parent = v.cell,
				})
				v.hit.MouseEnter:Connect(Guard(function()
					item.over = not touch
					b._step(true)
				end))
				v.hit.MouseLeave:Connect(Guard(function()
					item.over = false
					b._step(true)
				end))
				v.hit.InputBegan:Connect(Guard(function(input)
					if IsPointer(input) and not Extra.Covered(input.Position) then Extra.Began(input, function() begin(item, input) end) end
				end))
				if not spec.Hold then seat.grab(v.hit) end
			end

			local function build()
				if o.Buttons ~= known then sync() end
				o.Image = nil
				local a = c.Fade.A
				c.Fade.A = 0
				c.build({})
				k = c.K * fit
				S = math.max(math.floor((tonumber(o.ButtonSize) or (touch and 52 or 44)) * k + 0.5), 12)
				gap = math.floor((tonumber(o.Gap) or 8) * k + 0.5)
				local px, py = o.Padding, o.Padding
				if type(px) == "table" then px, py = px.X or px[1], px.Y or px[2] elseif typeof(px) == "Vector2" then px, py = px.X, px.Y end
				padX, padY = math.floor((tonumber(px) or 8) * k + 0.5), math.floor((tonumber(py) or 8) * k + 0.5)
				mode = lower(o.Labels, "below")
				if mode ~= "below" and mode ~= "beside" and mode ~= "none" then
					Report("ActionBar", "Labels \"" .. tostring(o.Labels) .. "\" isn't one of Below, Beside or None")
					mode = "below"
				end
				local form = lower(o.Shape, "round")
				if form ~= "round" and form ~= "square" and form ~= "circle" then
					Report("ActionBar", "Shape \"" .. tostring(o.Shape) .. "\" isn't one of Round, Square or Circle")
					form = "round"
				end
				radius = form == "circle" and math.floor(S / 2) or math.floor((form == "square" and 4 or 12) * Settings.Roundness * k + 0.5)
				if tonumber(o.ButtonCorner) then radius = math.floor(o.ButtonCorner * k + 0.5) end
				if cardCorner and o.Corner == nil then cardCorner.CornerRadius = UDim.new(0, math.min(radius, math.floor(18 * k)) + math.min(padX, padY)) end
				card.ClipsDescendants = o.Background ~= false
				clear(holder)
				for _, item in ipairs(items) do makeView(item) end
				shape = nil
				c.Fade.A = a
				if o.Position == nil and placed ~= nil then seat.put("Bottom") end
				placed = o.Position
			end
			function b._rebuild()
				if b.Destroyed then return end
				build()
				b._step(true)
			end

			local function change(obj, props, instant)
				if instant then Snap(obj, props) else Spring(obj, props, Presets.Smooth) end
			end

			local function draw(item, at)
				local spec, v = item.spec, item.view
				item.seen = passes(spec.ShowIf, at)
				if not v then return end
				if item.line then
					local color = colorOf(spec.Line ~= true and spec.Line or spec.Color, at, "Stroke")
					if v.bar.BackgroundColor3 ~= color then v.bar.BackgroundColor3 = color end
					return
				end
				local instant = not b.Shown or v.base == nil
				local linked = type(spec.Toggle) == "string"
				local opt = linkOf(item)
				local lock = opt and lockOf(opt)
				local off = value(spec.Disabled, at) and true or false
				if item.held and (off or not item.seen) then release(item) end
				local dim = off or lock ~= nil or linked and opt == nil
				local lit = item.held or isOn(item, at)
				item.lit = lit

				local text = spec.Text ~= nil and textOf(spec.Text, at, o.Tokens, spec.Short) or ""
				item.text = text
				if v.label and v.label.Text ~= text then v.label.Text = text end
				if v.pic then
					local img = portrait(spec.Image ~= nil and spec.Image or spec.Icon, at)
					if img and v.pic.Image ~= img then v.pic.Image = img end
					if v.pic.Visible ~= (img ~= nil) then v.pic.Visible = img ~= nil end
				end

				local idle = colorOf(spec.Color or o.ButtonColor, at, "Element")
				local bright = colorOf(spec.ActiveColor or o.ActiveColor, at, "Accent")
				local base = lit and bright or idle
				if dim then base = base:Lerp(Theme.Background, 0.55) elseif item.over then base = base == Theme.Element and Theme.Hover or base:Lerp(WHITE, 0.12) end
				local ink = lit and inkOn(bright) or inkOn(idle)
				local tint = spec.IconColor ~= nil and colorOf(spec.IconColor, at, "Text") or spec.Image ~= nil and WHITE or ink
				local under = lit and Theme.Text or Theme.SubText
				local back = o.Background == false and BLACK or colorOf(o.Background, at, "Background")
				if o.Background == false then
					under = Theme.Text
				elseif o.Background ~= nil and o.Background ~= true then
					under = inkOn(back):Lerp(back, lit and 0 or 0.3)
				end
				local want = spec.TextColor
				if type(want) == "function" then want = want(at.Target, at.Model) end
				local words = want ~= nil and colorOf(want, at, "Text") or v.inside and ink or under
				if dim then
					ink, words = Theme.Muted, Theme.Muted
					tint = tint:Lerp(Theme.Background, 0.55)
				end
				local edge = lit and not dim and bright:Lerp(WHITE, 0.35) or Theme.Stroke
				if v.base ~= base then
					v.base = base
					change(v.plate, { BackgroundColor3 = base }, instant)
				end
				if v.edge ~= edge then
					v.edge = edge
					change(v.line, { Color = edge }, instant)
				end
				if v.pic and v.tint ~= tint then
					v.tint = tint
					change(v.pic, { ImageColor3 = tint }, instant)
				end
				if v.label then
					if Extra.InkLabel(v.words, v.label, not dim and want or nil, words) then
						v.ink = nil
					elseif v.ink ~= words then
						v.ink = words
						change(v.label, { TextColor3 = words }, instant)
					end
				end
				if v.pip then
					local mark = lit and ink or Theme.Muted
					if v.mark ~= mark or v.long ~= lit then
						v.mark, v.long = mark, lit
						change(v.pip, { BackgroundColor3 = mark, Size = UDim2.fromOffset(math.floor((lit and 16 or 6) * k), math.max(math.floor(2 * k + 0.5), 2)) }, instant)
					end
				end
				if v.cap then
					local small = dim and Theme.Muted or lit and ink or Theme.SubText
					if v.cap.TextColor3 ~= small then v.cap.TextColor3 = small end
				end

				if v.lock.Visible ~= (lock ~= nil) then v.lock.Visible = lock ~= nil end
				if lock then
					v.lock.BackgroundColor3 = Theme.Raised
					v.lockIcon:Paint(lock.premium and Theme.Accent:Lerp(WHITE, 0.3) or Theme.SubText)
				end
				local badge = value(spec.Badge, at)
				local pill = ""
				if badge ~= nil and badge ~= false and badge ~= true then pill = textOf(badge, at, o.Tokens, true) end
				local has = lock == nil and (badge == true or pill ~= "")
				if has then
					local color = colorOf(spec.BadgeColor or o.BadgeColor, at, "Danger")
					v.badge.BackgroundColor3 = color
					v.badgeText.TextColor3 = inkOn(color)
					v.badgeLine.Color = back
					if v.pill ~= pill then
						v.pill = pill
						v.badgeText.Text = pill
						local high = pill == "" and math.floor(9 * k + 0.5) or v.badgeText.TextSize + math.floor(5 * k + 0.5)
						local wide = pill == "" and high or math.max(math.ceil(TextService:GetTextSize(pill, v.badgeText.TextSize, Enum.Font.GothamBold, Vector2.new(400, 100)).X) + math.floor(7 * k), high)
						v.badge.Size = UDim2.fromOffset(wide, high)
						v.badgeWide = wide
						shape = nil
					end
				end
				if v.badge.Visible ~= has then v.badge.Visible = has end
				sweep(item)
			end

			local function sizes(list)
				local widest, any, high = 0, false, 0
				local limit = tonumber(o.LabelWidth)
				for _, item in ipairs(list) do
					local v = item.view
					if not item.line then
						local long = 0
						if v.label and item.text ~= "" then
							if v.sized ~= item.text then
								v.sized = item.text
								v.long2 = math.ceil(TextService:GetTextSize(item.text, v.label.TextSize, v.gauge, Vector2.new(4000, 400)).X * 1.03) + 2
							end
							long = v.long2
						end
						v.text = long
						if v.inside then
							v.text = math.min(long, (limit or 130) * k)
							local content = v.text + (v.pic and v.side + (v.text > 0 and math.floor(7 * k) or 0) or 0)
							v.wide = math.max(S, content + math.floor((v.pic and 22 or 20) * k))
							v.content = content
							item.wide = v.wide
						else
							v.wide = S
							v.text = math.min(long, limit and limit * k or S * 1.45)
							item.wide = math.max(S, v.text)
							widest = math.max(widest, item.wide)
							if long > 0 then
								any = true
								high = math.max(high, v.label.TextSize + math.floor(5 * k))
							end
						end
					end
				end
				for _, item in ipairs(list) do
					if not item.line and not item.view.inside then item.wide = widest end
				end
				return any and high or 0
			end

			local function gather()
				local list = {}
				for _, item in ipairs(items) do
					if item.seen and item.view then
						if not item.line or #list > 0 and not list[#list].line then list[#list + 1] = item end
					end
				end
				if #list > 0 and list[#list].line then list[#list] = nil end
				return list
			end

			local function flow(list, most)
				local rows, row, x = {}, { items = {}, wide = 0, rule = nil }, 0
				for i, item in ipairs(list) do
					local w = item.line and 1 or item.wide
					local lead = #row.items > 0 and gap or 0
					local after = list[i + 1]
					local need = x + lead + w + (item.line and after and gap + after.wide or 0)
					if #row.items > 0 and need > most then
						rows[#rows + 1] = row
						row, x, lead = { items = {}, wide = 0, rule = nil }, 0, 0
					end
					if not (item.line and #row.items == 0) then
						row.items[#row.items + 1] = item
						x = x + lead + w
						row.wide = x
					end
				end
				if #row.items > 0 then rows[#rows + 1] = row end
				return rows
			end

			local function grid(list, cols, each)
				local rows, row = {}, { items = {}, wide = 0, rule = nil }
				for _, item in ipairs(list) do
					if item.line or #row.items >= cols then
						if #row.items > 0 then rows[#rows + 1] = row end
						row = { items = {}, wide = 0, rule = item.line and item or nil }
					end
					if not item.line then
						row.items[#row.items + 1] = item
						row.wide = #row.items * each + (#row.items - 1) * gap
					end
				end
				if #row.items > 0 then rows[#rows + 1] = row end
				return rows
			end

			local function arrange()
				local screen = hudGui.AbsoluteSize
				if room ~= screen then
					room = screen
					if fit < 1 then
						fit = 1
						b._rebuild()
						return
					end
				end
				local list = gather()
				local labels = sizes(list)
				local sig = math.floor(screen.X) .. "x" .. math.floor(screen.Y)
				for _, item in ipairs(list) do sig = sig .. "|" .. item.wide .. "," .. (item.line and "l" or item.view.wide .. "," .. item.view.text .. "," .. tostring(item.view.badgeWide)) end
				for i, item in ipairs(items) do sig = sig .. (item.seen and "1" or "0") .. (i % 8 == 0 and " " or "") end
				if sig == shape then return end
				shape = sig

				local wideMost = screen.X >= 1 and math.max(screen.X - 24 - padX * 2, S) or math.huge
				local highMost = screen.Y >= 1 and math.max(screen.Y - 24 - padY * 2, S) or math.huge
				local each = 0
				for _, item in ipairs(list) do if not item.line then each = math.max(each, item.wide) end end
				local cols = tonumber(o.Columns) and math.max(math.floor(o.Columns), 1) or o.Vertical and 1 or nil
				local rowHigh = S + labels
				local rows
				local function height(set)
					local y = 0
					for i, row in ipairs(set) do y = y + (i > 1 and gap or 0) + (row.rule and i > 1 and gap + 1 or 0) + rowHigh end
					return y
				end
				if cols then
					while cols > 1 and cols * each + (cols - 1) * gap > wideMost do cols = cols - 1 end
					rows = grid(list, cols, each)
					while not tonumber(o.Columns) and height(rows) > highMost and cols < #list and (cols + 1) * each + cols * gap <= wideMost do
						cols = cols + 1
						rows = grid(list, cols, each)
					end
				else
					rows = flow(list, wideMost)
				end

				local W = 0
				for _, row in ipairs(rows) do W = math.max(W, row.wide) end
				local over = screen.Y >= 1 and math.max((W + padX * 2) / math.max(screen.X - 24, 1), (height(rows) + padY * 2) / math.max(screen.Y - 28, 1)) or 0
				if over > 1.001 and fit > 0.5 then
					fit = math.max(fit / over * 0.98, 0.5)
					b._rebuild()
					return
				end
				local used = {}
				local function put(item, x, y, w, h)
					used[item] = true
					local v = item.view
					local pos = UDim2.fromOffset(padX + x, padY + y)
					v.cell.Size = UDim2.fromOffset(w, h)
					v.at = pos
					if v.placed and b.Shown and v.cell.Visible then Spring(v.cell, { Position = pos }, Presets.Smooth) else Snap(v.cell, { Position = pos }) end
					v.placed = true
				end
				local y = 0
				for i, row in ipairs(rows) do
					if i > 1 then
						y = y + gap
						if row.rule then
							put(row.rule, 0, y, W, 1)
							y = y + 1 + gap
						end
					end
					local x = cols and 0 or math.floor((W - row.wide) / 2)
					for _, item in ipairs(row.items) do
						local w = item.line and 1 or cols and each or item.wide
						local v = item.view
						if item.line then
							put(item, x, y + math.floor(S * 0.18), 1, math.floor(S * 0.64))
						else
							put(item, x, y, w, rowHigh)
							if v.inside and cols then v.wide = w end
							local mid = math.floor(w / 2)
							v.plate.Position = UDim2.fromOffset(w / 2, S / 2)
							v.count.Position = UDim2.fromOffset(mid, math.floor(S / 2))
							v.count.Size = UDim2.fromOffset(v.wide, S)
							if v.inside then
								local from = cols and v.pic and math.floor(11 * k) or math.floor((w - v.content) / 2)
								if v.pic then
									v.pic.Position = UDim2.fromOffset(from + v.side / 2, S / 2)
									v.count.Position = UDim2.fromOffset(math.floor(from + v.side / 2), math.floor(S / 2))
									from = from + v.side + math.floor(7 * k)
								end
								v.label.Position = UDim2.fromOffset(from, 0)
								v.label.Size = UDim2.fromOffset(v.text, S)
							else
								if v.pic then v.pic.Position = UDim2.fromOffset(w / 2, S / 2) end
								if v.label then
									v.label.Position = UDim2.fromOffset(math.floor((w - v.text) / 2), S + math.floor(3 * k))
									v.label.Size = UDim2.fromOffset(v.text, math.max(rowHigh - S - math.floor(3 * k), 0))
								end
							end
							if v.pip then v.pip.Position = UDim2.fromOffset(w / 2, S - math.floor(5 * k)) end
							local left, right = (w - v.wide) / 2, (w + v.wide) / 2
							local inset = o.Shape and lower(o.Shape) == "circle" and math.floor(S * 0.1) or math.floor(3 * k)
							v.badge.Position = UDim2.fromOffset(math.floor(right - inset - math.max((v.badgeWide or 0) / 2 - 6 * k, 0)), inset)
							v.lockAt = UDim2.fromOffset(math.floor(right - inset), inset)
							Snap(v.lock, { Position = v.lockAt })
							if v.cap then
								local round = radius >= math.floor(S / 2)
								local side = math.floor((round and S * 0.2 or math.min(radius * 0.3, 6 * k) + 3 * k) + 0.5)
								v.cap.Position = UDim2.fromOffset(math.floor(left) + side, math.floor((round and 3 or 4) * k + 0.5))
								v.cap.Size = UDim2.fromOffset(math.max(v.wide - side * 2, 0), v.cap.TextSize + 2)
							end
							squeeze(item, true)
						end
						x = x + w + gap
					end
					y = y + rowHigh
				end
				for _, item in ipairs(items) do
					if item.view and item.view.cell.Visible ~= (used[item] == true) then item.view.cell.Visible = used[item] == true end
				end
				b._count = #list
				seat.size(W + padX * 2, y + padY * 2, not b.Shown)
			end

			local function fits()
				local v = lower(o.ShowOn, "all")
				if v == "touch" then return touch end
				if v == "pc" then return not touch end
				if v ~= "all" then Report("ActionBar", "ShowOn \"" .. tostring(o.ShowOn) .. "\" isn't one of All, Touch or PC") end
				return true
			end

			local function sweepStuck()
				for i = #touches, 1, -1 do
					local t = touches[i]
					if t then
						local lost, good = Extra.Lost(t)
						if lost then
							table.remove(touches, i)
							if t.hold then
								release(t.item, t.input)
							else
								squeeze(t.item)
								if good and not t.moved then press(t.item, true) end
							end
						end
					end
				end
				for _, item in ipairs(items) do
					if item.held then
						for id in pairs(copyOf(item.holders)) do
							if typeof(id) == "EnumItem" then
								local ok, down = pcall(function()
									if Extra.Mouse[id.Name] then return UserInputService:IsMouseButtonPressed(id) end
									return UserInputService:IsKeyDown(id)
								end)
								if ok and down == false then release(item, id) end
							end
						end
					end
				end
			end

			local function update()
				local at = here()
				local on = b._wanted and fits() and not waiting(o) and passes(o.ShowIf, at)
				if b.Destroyed then return end
				if on then
					sweepStuck()
					local any = false
					for _, item in ipairs(copyOf(items)) do
						if not item.gone then
							draw(item, at)
							any = any or item.seen and not item.line
						end
						if b.Destroyed then return end
					end
					on = any
				end
				if on then
					c.paint(at)
					arrange()
				else
					letGo()
				end
				show(on, at)
				if on and type(o.OnUpdate) == "function" then o.OnUpdate(LocalPlayer, b, at.Model) end
			end

			function b._zoom()
				if b.Destroyed then return end
				for _, item in ipairs(items) do
					if item.ends > 0 then sweep(item) end
				end
			end

			seat = dock(card, o, b, "Bottom")
			show = shower(b, o, c.Fade, function(on) seat.show(on) end)
			b._sheet, b._seat = c, seat
			build()
			c.Fade.A = 1

			local function inside(t, i)
				local v = t.item.view
				if not v or not v.cell.Visible then return false end
				local p, z = v.cell.AbsolutePosition, v.cell.AbsoluteSize
				local x, y, slop = i.Position.X + t.dx, i.Position.Y + t.dy, Extra.Slop(t.input) + 6
				return x >= p.X - slop and x <= p.X + z.X + slop and y >= p.Y - slop and y <= p.Y + z.Y + slop
			end

			conns[1] = UserInputService.InputBegan:Connect(Guard(function(input, processed)
				local key = b.Shown and Extra.KeyDown(input) or nil
				if not key or UserInputService:GetFocusedTextBox() or Extra.Taken(input, processed, o.Shared) then return end
				for _, item in ipairs(copyOf(items)) do
					if item.key == key and item.seen and not item.gone then
						if item.spec.Hold then hold(item, key) else press(item) end
					end
				end
			end))
			conns[2] = UserInputService.InputChanged:Connect(Guard(function(i)
				for n = #touches, 1, -1 do
					local t = touches[n]
					if t then
						local finger = t.input.UserInputType == Enum.UserInputType.Touch
						if finger and i == t.input or not finger and i.UserInputType == Enum.UserInputType.MouseMovement then
							if t.hold then
								if not inside(t, i) then
									table.remove(touches, n)
									release(t.item, t.input)
								end
							elseif not t.moved then
								local dx, dy, far = i.Position.X - t.x, i.Position.Y - t.y, Extra.Slop(t.input)
								if o.Draggable ~= false and dx * dx + dy * dy >= far * far or not inside(t, i) then
									t.moved = true
									squeeze(t.item)
								end
							end
						end
					end
				end
			end))
			conns[3] = UserInputService.InputEnded:Connect(Guard(function(i)
				local up = Extra.KeyOf(i)
				if up then
					for _, item in ipairs(copyOf(items)) do
						if item.held and item.holders[up] then release(item, up) end
					end
				end
				for n = #touches, 1, -1 do
					local t = touches[n]
					if t and (i == t.input or t.input.UserInputType == Enum.UserInputType.MouseButton1 and i.UserInputType == Enum.UserInputType.MouseButton1) then
						table.remove(touches, n)
						squeeze(t.item)
						if t.hold then
							release(t.item, t.input)
						elseif not t.moved and b.Shown and not (i.UserInputState ~= nil and i.UserInputState == Enum.UserInputState.Cancel) then
							press(t.item, true)
						end
					end
				end
			end))
			pcall(function() conns[4] = UserInputService.WindowFocusReleased:Connect(Guard(letGo)) end)

			b._see = function()
				for _, item in ipairs(items) do
					if item.on and not item.gone and item.spec.Toggle == true then Extra.Mark(item.spec, "On") end
				end
			end
			handle(b, o, {
				update = update, every = 0.1,
				build = function()
					fit = 1
					build()
				end, soft = { Position = true, Draggable = true, ShowOn = true },
				defaults = function() return type(Library.ActionBarDefaults) == "table" and Library.ActionBarDefaults or {} end,
				changed = function(changes)
					if changes.Buttons ~= nil then known = nil end
					if changes.Position ~= nil then
						seat.put(changes.Position)
						placed = changes.Position
					end
					if changes.Draggable ~= nil then card.Active = touch and changes.Draggable ~= false end
				end,
				destroy = function()
					letGo()
					for i = #items, 1, -1 do
						local item = items[i]
						if Extra.Clearing and item.on and item.spec.Toggle == true then
							Extra.Retire(item.flag, item.option, Extra.Clearing)
							item.on = false
							if item.spec.OffOnClose ~= false then Extra.TurnOff(item.spec, false, item.handle) end
						end
						forget(item)
					end
					for _, conn in pairs(conns) do conn:Disconnect() end
					seat.leave()
					card:Destroy()
				end,
			})
			b.SetRows, b.SetRow, b.SetTarget = nil, nil, nil

			local function find(which)
				if type(which) == "number" then return items[which], which end
				for i, item in ipairs(items) do
					if which ~= nil and item.spec.Id == which then return item, i end
				end
				for i, item in ipairs(items) do
					if which ~= nil and (item.spec.Text == which or item.handle == which) then return item, i end
				end
				return nil, nil
			end
			function b:SetPosition(v) b._set({ Position = v }) end
			function b:SetButtons(list) b._set({ Buttons = type(list) == "table" and list or {} }) end
			function b:AddButton(button, at)
				if b.Destroyed or button == nil then return nil end
				local list = {}
				for i, item in ipairs(items) do list[i] = item.raw end
				at = math.clamp(math.floor(tonumber(at) or #list + 1), 1, #list + 1)
				table.insert(list, at, button)
				keeping = true
				b._set({ Buttons = list })
				return items[at] and items[at].handle
			end
			function b:RemoveButton(which)
				local _, i = find(which)
				if not i then return false end
				local list = {}
				for n, item in ipairs(items) do if n ~= i then list[#list + 1] = item.raw end end
				keeping = true
				b._set({ Buttons = list })
				return true
			end
			function b:GetButton(which)
				local item = find(which)
				return item and not item.line and item.handle or nil
			end
			b._step(true)
			return b
		end

		Library.ActionBarDefaults = {}
		function Library:AddActionBar(o)
			local all = type(Library.ActionBarDefaults) == "table" and copyOf(Library.ActionBarDefaults) or {}
			o = type(o) == "table" and o or {}
			if o.Buttons == nil and o[1] ~= nil then o = { Buttons = o } end
			for key, v in pairs(o) do all[key] = v end
			start()
			return actionBar(all)
		end
	end

	function Extra.SeeBars()
		for b in pairs(boards) do
			if b._see then b._see() end
		end
	end
	function Extra.ClearOverlays()
		Extra.Clearing = Library:_snapshot()
		for g in pairs(copyOf(groups)) do g:Destroy() end
		for b in pairs(copyOf(boards)) do b:Destroy() end
		Extra.Clearing = nil
		if hudGui then hudGui:Destroy() end
		hudGui = nil
	end
end
Extra.Overlays()

function Library:Unload()
	for i = #self.Windows, 1, -1 do
		local w = self.Windows[i]
		pcall(function() w:Destroy(true) end)
	end
	Extra.ClearOverlays()
	if Extra.StopGui then Extra.StopGui:Destroy() end
	for f in pairs(Closing) do pcall(f) end
	Extra.DropToasts()
	for _, c in ipairs(pressConns) do pcall(function() c:Disconnect() end) end
	Delay(0.7, function() heartbeat:Disconnect() end)
	local env = (getgenv and getgenv()) or _G
	if env.__NYX_UI == self then env.__NYX_UI = nil end
end

local SHORT = {
	AddButton = {}, AddToggle = { "Default" }, AddSlider = { "Min", "Max", "Default" },
	AddDropdown = { "Options", "Default" }, AddTextbox = { "Default" }, AddKeybind = { "Default" },
	AddColorPicker = { "Default" }, AddIconPicker = { "Icons", "Default" }, AddParagraph = { "Content" },
}
for name, keys in pairs(SHORT) do
	local full = SectionAPI[name]
	SectionAPI[name] = function(self, o, ...)
		if type(o) ~= "table" then
			local label = o ~= nil and tostring(o) or nil
			local args = table.pack(...)
			o = { Name = label, Title = label }
			for k = 1, args.n do
				local v = args[k]
				if type(v) == "function" then
					o.Callback = v
				elseif keys[k] and v ~= nil then
					o[keys[k]] = v
				end
			end
		end
		return full(self, o)
	end
end

Shield(SectionAPI, "Section")
Shield(Library, "Nyx")

do
	local env = (getgenv and getgenv()) or _G
	env.__NYX_UI = Library

	local module = typeof(script) == "Instance" and script:IsA("ModuleScript")
	if not module and type(debug.info) == "function" and select("#", debug.info(2, "s")) == 0 then
		Delay(1.5, function()
			if env.__NYX_UI ~= Library or #Library.Windows > 0 then return end
			warn("[Nyx] Nyx_Library.lua was run on its own, so there's no menu. Run Nyx_Demo.lua to see the demo, or load the library from your script and call Nyx:CreateWindow.")
			Library:Notify({
				Title = "This is only the library",
				Content = "`Nyx_Library.lua` makes no menu by itself. Run `Nyx_Demo.lua` to see the demo, or load this file from your script and call `CreateWindow`.",
				Type = "warning",
				Duration = 12,
			})
		end)
	end
end

return Library
]=====]

local Nyx
do
	local compile = loadstring
	if not compile then
		Boot.fail("starting", "loadstring is not available here (Roblox Studio LocalScripts do not have it; in Studio use Nyx_Library.lua as a ModuleScript and require it)")
		return
	end
	local chunk, compileError = compile(NYX_SOURCE, "=Nyx")
	if not chunk then
		Boot.fail("compiling the library", compileError)
		return
	end
	Boot.status("loading...")
	local ok, result = xpcall(chunk, debug.traceback)
	if not ok then
		Boot.fail("loading the library", result)
		return
	end
	Nyx = result
end
Nyx.OnError = Boot.error
Boot.status("building menu...")

--// YOUR SCRIPT ------------------------------------------------------------------
local __scriptOk, __scriptError = xpcall(function()


local KeyEnds = os.time() + 29 * 86400 + 18000

local Window = Nyx:CreateWindow({
	Title = "NYX",
	Credit = "Both",
	Size = Vector2.new(760, 500),
	Tagline = "crafted in motion",
	ToggleKey = Enum.KeyCode.RightShift,
	ToggleButton = "Auto",
	Performance = "Both",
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
		Version = "2.51",
		FirstRun = true,
		Note = "New in this update:",
		Changes = {
			"Keybinds work while you hold other keys",
			"Turn anything in the top bar on or off",
			"A frame around your key's time left",
			"Shorter settings: rows that fold open",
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

end, debug.traceback)
if not __scriptOk then Nyx.Report("your script", __scriptError) end
Boot.finish(Nyx)
return setmetatable({}, {
	__index = function()
		error("[Nyx] You loaded Nyx_Demo.lua, which is the demo. Change your loadstring line to Nyx_Library.lua.", 2)
	end,
})
