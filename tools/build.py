import os, re, sys

root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
lib_path = sys.argv[1] if len(sys.argv) > 1 else os.path.join(root, "Nyx_Library.lua")
ex_path = sys.argv[2] if len(sys.argv) > 2 else os.path.join(root, "examples", "demo.lua")
out_path = sys.argv[3] if len(sys.argv) > 3 else os.path.join(root, "Nyx_Demo.lua")
lib = open(lib_path, encoding="utf-8").read()
ex = open(ex_path, encoding="utf-8").read()
DELIM_OPEN, DELIM_CLOSE = "[=====[", "]=====]"
assert DELIM_CLOSE not in lib
user = "\n".join(l for l in ex.splitlines() if not l.startswith("local Nyx = loadstring("))
version = re.search(r'Version = "([^"]+)"', lib).group(1)
boot = r'''-- Nyx UI v''' + version + r''' DEMO: the library and the demo menu in one paste-and-run file.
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

local NYX_SOURCE = ''' + DELIM_OPEN + "\n"

mid = DELIM_CLOSE + r'''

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

'''

tail = r'''

end, debug.traceback)
if not __scriptOk then Nyx.Report("your script", __scriptError) end
Boot.finish(Nyx)
return setmetatable({}, {
	__index = function()
		error("[Nyx] You loaded Nyx_Demo.lua, which is the demo. Change your loadstring line to Nyx_Library.lua.", 2)
	end,
})
'''
out = boot + lib + mid + user + tail
open(out_path, "w", encoding="utf-8", newline="").write(out)
bad = sorted({c for c in out if ord(c) > 127})
print("built", len(out), "bytes; non-ascii:", bad)
