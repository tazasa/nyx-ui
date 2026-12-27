using System;
using System.Collections.Generic;
using System.ComponentModel;
using System.Diagnostics;
using System.Drawing;
using System.Drawing.Drawing2D;
using System.Drawing.Imaging;
using System.Drawing.Text;
using System.IO;
using System.Linq;
using System.Reflection;
using System.Runtime.CompilerServices;
using System.Runtime.InteropServices;
using System.Security.Cryptography;
using System.Text;
using System.Text.RegularExpressions;
using System.Threading;
using System.Threading.Tasks;
using System.Windows.Forms;
using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.WinForms;

[assembly: AssemblyTitle("Nyx App")]
[assembly: AssemblyDescription("Sets up and looks after a Nyx server and its Discord bot. The source code is at github.com/tazasa/nyx-ui")]
[assembly: AssemblyProduct("Nyx App")]
[assembly: AssemblyCompany("Nyx UI")]
[assembly: AssemblyCopyright("MIT licence, github.com/tazasa/nyx-ui")]
[assembly: ComVisible(false)]

static class Program
{
    public static readonly string Home = Environment.GetEnvironmentVariable("NYX_HOME") ?? Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "Nyx Setup");
    public static int Wake;
    public static Mutex One;

    [STAThread]
    static void Main()
    {
        var windows = Environment.OSVersion.Version;
        if (windows.Major < 10 || windows.Build < 14393)
        {
            MessageBox.Show("The Nyx app needs Windows 10 or 11 with its updates.", "Nyx App", MessageBoxButtons.OK, MessageBoxIcon.Information);
            return;
        }
        try
        {
            Parts.Lay();
        }
        catch (Exception problem)
        {
            MessageBox.Show("The Nyx app couldn't start.\n\n" + problem.Message, "Nyx App", MessageBoxButtons.OK, MessageBoxIcon.Warning);
            return;
        }
        AppDomain.CurrentDomain.AssemblyResolve += Parts.Resolve;
        Start();
    }

    [MethodImpl(MethodImplOptions.NoInlining)]
    static void Start()
    {
        bool first;
        Wake = Native.RegisterWindowMessage("Nyx.Setup.Wake");
        One = new Mutex(true, "Local\\Nyx.Setup" + (Environment.GetEnvironmentVariable("NYX_HOME") == null ? "" : ".Test"), out first);
        if (!first)
        {
            Native.AllowSetForegroundWindow(-1);
            Native.PostMessage((IntPtr)0xffff, Wake, IntPtr.Zero, IntPtr.Zero);
            return;
        }
        Native.SetCurrentProcessExplicitAppUserModelID("Nyx.Setup");
        Application.EnableVisualStyles();
        Application.SetCompatibleTextRenderingDefault(false);
        Application.Run(new Window());
    }
}

static class Parts
{
    static readonly Assembly Me = Assembly.GetExecutingAssembly();
    static readonly string Shelf = Path.Combine(Program.Home, "webview2-" + Me.GetReferencedAssemblies().First(a => a.Name == "Microsoft.Web.WebView2.Core").Version);

    public static void Lay()
    {
        Directory.CreateDirectory(Shelf);
        foreach (var name in Me.GetManifestResourceNames().Where(n => n.EndsWith(".dll")))
        {
            var file = Path.Combine(Shelf, name);
            var body = Read(name);
            if (Same(file, body)) continue;
            var fresh = file + "." + Process.GetCurrentProcess().Id;
            File.WriteAllBytes(fresh, body);
            try
            {
                if (File.Exists(file)) File.Delete(file);
                File.Move(fresh, file);
            }
            catch (Exception)
            {
                File.Delete(fresh);
                if (!Same(file, body)) throw;
            }
        }
    }

    static bool Same(string file, byte[] body)
    {
        return File.Exists(file) && File.ReadAllBytes(file).SequenceEqual(body);
    }

    public static Assembly Resolve(object sender, ResolveEventArgs ask)
    {
        var file = Path.Combine(Shelf, new AssemblyName(ask.Name).Name + ".dll");
        return File.Exists(file) ? Assembly.LoadFrom(file) : null;
    }

    public static byte[] Read(string name)
    {
        using (var from = Me.GetManifestResourceStream(name))
        {
            var all = new byte[from.Length];
            for (int at = 0, got; at < all.Length; at += got) if ((got = from.Read(all, at, all.Length - at)) < 1) throw new EndOfStreamException();
            return all;
        }
    }

    static byte[] Unpack(string name)
    {
        var data = Read(name);
        var all = new byte[BitConverter.ToInt64(data, 0)];
        var small = new byte[data.Length - 8];
        Buffer.BlockCopy(data, 8, small, 0, small.Length);
        IntPtr tool;
        if (!Native.CreateDecompressor(5, IntPtr.Zero, out tool)) throw new Win32Exception();
        try
        {
            UIntPtr got;
            if (!Native.Decompress(tool, small, (UIntPtr)small.Length, all, (UIntPtr)all.Length, out got)) throw new Win32Exception();
            return all;
        }
        finally
        {
            Native.CloseDecompressor(tool);
        }
    }

    public static string Folder(string kind)
    {
        return Path.Combine(Program.Home, Me.GetManifestResourceNames().First(n => n.StartsWith(kind + "-")));
    }

    public static bool Has(string kind)
    {
        return File.Exists(Path.Combine(Folder(kind), "ready"));
    }

    public static string Place(string kind)
    {
        var folder = Folder(kind);
        if (Has(kind)) return folder;
        var all = Unpack(Path.GetFileName(folder));
        var fresh = folder + "." + Process.GetCurrentProcess().Id;
        for (var at = 0; at < all.Length;)
        {
            var name = Encoding.UTF8.GetString(all, at + 4, BitConverter.ToInt32(all, at));
            at += 4 + BitConverter.ToInt32(all, at);
            var size = BitConverter.ToInt32(all, at);
            var file = Path.Combine(fresh, name.Replace('/', '\\'));
            Directory.CreateDirectory(Path.GetDirectoryName(file));
            using (var to = File.Create(file)) to.Write(all, at + 4, size);
            at += 4 + size;
        }
        File.WriteAllText(Path.Combine(fresh, "ready"), "");
        for (var turn = 0; ; turn++)
        {
            try
            {
                if (Has(kind)) Directory.Delete(fresh, true);
                else
                {
                    if (Directory.Exists(folder)) Directory.Delete(folder, true);
                    Directory.Move(fresh, folder);
                }
                return folder;
            }
            catch (Exception)
            {
                if (turn > 24) throw;
                Thread.Sleep(120);
            }
        }
    }

    public static void Tidy()
    {
        var keep = new[] { Folder("engine"), Folder("base"), Shelf };
        foreach (var folder in Directory.GetDirectories(Program.Home))
        {
            var name = Path.GetFileName(folder);
            if ((name.StartsWith("engine-") || name.StartsWith("base-") || name.StartsWith("webview2-")) && !keep.Contains(folder))
            {
                try
                {
                    Directory.Delete(folder, true);
                }
                catch (Exception)
                {
                }
            }
        }
    }
}

sealed class Engine
{
    public event Action<string, string> Said;
    public event Action<string> Gone;
    readonly Queue<string> last = new Queue<string>();
    readonly IntPtr job = Native.CreateJobObject(IntPtr.Zero, null);
    Process process;

    public void Start(string node, string app, bool window)
    {
        var limits = new Native.Limits { Flags = 0x2000 };
        Native.SetInformationJobObject(job, 9, ref limits, Marshal.SizeOf(typeof(Native.Limits)));
        var how = new ProcessStartInfo(Path.Combine(node, "node.exe"), "--no-warnings index.js setup")
        {
            WorkingDirectory = app,
            UseShellExecute = false,
            CreateNoWindow = true,
            RedirectStandardOutput = true,
            RedirectStandardError = true,
            StandardOutputEncoding = Encoding.UTF8,
            StandardErrorEncoding = Encoding.UTF8
        };
        foreach (var name in new[] { "NODE_OPTIONS", "NODE_PATH", "NODE_CHANNEL_FD" }) how.EnvironmentVariables.Remove(name);
        how.EnvironmentVariables["NYX_SHELL"] = Assembly.GetExecutingAssembly().GetName().Version.Major.ToString();
        how.EnvironmentVariables["NYX_WINDOW"] = window ? "own" : "browser";
        how.EnvironmentVariables["NYX_HOME"] = Program.Home;
        how.EnvironmentVariables["NYX_OUT"] = Environment.GetEnvironmentVariable("NYX_OUT") ?? Native.Downloads();
        process = new Process { StartInfo = how, EnableRaisingEvents = true };
        process.OutputDataReceived += (s, e) =>
        {
            var line = Regex.Match(e.Data ?? "", "^NYX ([A-Z]+) (.+)$");
            if (line.Success && Said != null) Said(line.Groups[1].Value, line.Groups[2].Value);
        };
        process.ErrorDataReceived += (s, e) =>
        {
            if (string.IsNullOrWhiteSpace(e.Data)) return;
            lock (last)
            {
                last.Enqueue(e.Data);
                if (last.Count > 6) last.Dequeue();
            }
        };
        process.Exited += (s, e) =>
        {
            string why;
            lock (last) why = string.Join("\n", last.ToArray());
            if (Gone != null) Gone(why);
        };
        process.Start();
        Native.AssignProcessToJobObject(job, process.Handle);
        process.BeginOutputReadLine();
        process.BeginErrorReadLine();
    }

    public bool Alive
    {
        get { return process != null && !process.HasExited; }
    }
}

sealed class Window : Form
{
    static readonly Color Dark = Color.FromArgb(16, 11, 14);
    readonly Engine engine = new Engine();
    readonly System.Windows.Forms.Timer clock = new System.Windows.Forms.Timer { Interval = 15 };
    readonly Stopwatch time = Stopwatch.StartNew();
    readonly bool first;
    WebView2 view;
    Bitmap logo;
    string link, newer;
    bool leaving, unsaved, shown, placed;
    float glow, wordy;
    DateTime asked = DateTime.MinValue;

    public Window()
    {
        Text = "Nyx App";
        BackColor = Dark;
        Icon = Icon.ExtractAssociatedIcon(Application.ExecutablePath);
        AutoScaleMode = AutoScaleMode.None;
        StartPosition = FormStartPosition.Manual;
        SetStyle(ControlStyles.AllPaintingInWmPaint | ControlStyles.OptimizedDoubleBuffer | ControlStyles.UserPaint | ControlStyles.ResizeRedraw, true);
        first = !Parts.Has("engine");
        using (var stream = new MemoryStream(Parts.Read("logo.png"))) logo = new Bitmap(stream);
        using (var big = Icon) Icon = Icon.FromHandle(big.Handle).Clone() as Icon;
        var room = Screen.FromPoint(Cursor.Position).WorkingArea;
        var scale = Native.Scale(new Point(room.X + room.Width / 2, room.Y + room.Height / 2));
        var size = new Size(Math.Min((int)(1240 * scale), room.Width * 95 / 100), Math.Min((int)(820 * scale), room.Height * 95 / 100));
        MinimumSize = new Size(Math.Min((int)(760 * scale), size.Width), Math.Min((int)(560 * scale), size.Height));
        Bounds = new Rectangle(new Point(room.X + (room.Width - size.Width) / 2, room.Y + (room.Height - size.Height) / 2), size);
        clock.Tick += (s, e) => Fade();
        clock.Start();
        engine.Said += (what, words) => Later(() => Hear(what, words));
        engine.Gone += why => Later(() => Ended(why));
    }

    float Zoom
    {
        get { return Native.WindowScale(Handle); }
    }

    void Later(Action work)
    {
        try
        {
            if (IsHandleCreated && !IsDisposed) BeginInvoke(work);
        }
        catch (InvalidOperationException)
        {
        }
    }

    protected override CreateParams CreateParams
    {
        get
        {
            var how = base.CreateParams;
            how.Style |= 0x00CF0000;
            return how;
        }
    }

    protected override void SetBoundsCore(int x, int y, int width, int height, BoundsSpecified specified)
    {
        if (!placed) base.SetBoundsCore(x, y, width, height, specified);
    }

    protected override void OnHandleCreated(EventArgs e)
    {
        base.OnHandleCreated(e);
        Native.Set(Handle, 20, 1);
        Native.Set(Handle, 34, Shade(Color.FromArgb(58, 40, 52)));
        Native.SetWindowPos(Handle, IntPtr.Zero, 0, 0, 0, 0, 0x37);
        Native.ChangeWindowMessageFilterEx(Handle, Program.Wake, 1, IntPtr.Zero);
    }

    static int Shade(Color c)
    {
        return c.R | c.G << 8 | c.B << 16;
    }

    protected override async void OnShown(EventArgs e)
    {
        base.OnShown(e);
        Activate();
        try
        {
            Directory.CreateDirectory(Program.Home);
            var app = await Task.Run(() => Parts.Place("base"));
            var node = Task.Run(() => Parts.Place("engine"));
            var own = Page.Works(app);
            var page = own ? Prepare(app) : Task.FromResult(0);
            engine.Start(await node, app, own);
            await page;
            Go();
            await Task.Run(() => Clean());
        }
        catch (Exception problem)
        {
            Stop("The Nyx app couldn't start.\n\n" + problem.Message);
        }
    }

    static void Clean()
    {
        try
        {
            Swap.Forget();
            Parts.Tidy();
        }
        catch (Exception)
        {
        }
    }

    async Task Prepare(string app)
    {
        view = await Page.Open(this, app, Dark);
        view.CoreWebView2.WebMessageReceived += (s, e) =>
        {
            if (e.Source.StartsWith("http://127.0.0.1:")) Asked(e.TryGetWebMessageAsString());
        };
        view.CoreWebView2.ProcessFailed += (s, e) =>
        {
            if (e.ProcessFailedKind == CoreWebView2ProcessFailedKind.RenderProcessExited) Later(() => view.Reload());
            else if (e.ProcessFailedKind == CoreWebView2ProcessFailedKind.BrowserProcessExited) Later(() => Stop("The window stopped working. Open the Nyx app again."));
        };
    }

    void Go()
    {
        if (view == null || view.CoreWebView2 == null || link == null || leaving) return;
        view.CoreWebView2.Navigate(link);
        link = null;
    }

    void Hear(string what, string words)
    {
        if (what == "OPEN" && words.StartsWith("http://127.0.0.1:"))
        {
            link = words;
            Go();
        }
        else if (what == "BROWSER") Rest();
        else if (what == "LINK" && words.StartsWith("https://")) Run(new ProcessStartInfo(words) { UseShellExecute = true });
        else if (what == "SHOW" && File.Exists(words)) Run(new ProcessStartInfo("explorer.exe", "/select,\"" + words + "\"") { UseShellExecute = false });
        else if (what == "EXE") newer = words;
    }

    static void Run(ProcessStartInfo how)
    {
        try
        {
            using (Process.Start(how))
            {
            }
        }
        catch (Exception)
        {
        }
    }

    void Asked(string what)
    {
        if (what == "ready") Wake();
        else if (what == "painted") Reveal();
        else if (what == "min") WindowState = FormWindowState.Minimized;
        else if (what == "max") WindowState = WindowState == FormWindowState.Maximized ? FormWindowState.Normal : FormWindowState.Maximized;
        else if (what == "close") Close();
        else if (what == "leave")
        {
            unsaved = false;
            Close();
        }
        else if (what == "unsaved") unsaved = true;
        else if (what == "saved") unsaved = false;
        else if (what == "top" && WindowState == FormWindowState.Normal)
        {
            Native.ReleaseCapture();
            Native.PostMessage(Handle, 0xA1, (IntPtr)12, IntPtr.Zero);
        }
        else if (Regex.IsMatch(what, "^tint [0-9a-f]{6} [0-9a-f]{6}$"))
        {
            Native.Set(Handle, 34, Shade(ColorTranslator.FromHtml("#" + what.Substring(5, 6))));
            BackColor = ColorTranslator.FromHtml("#" + what.Substring(12, 6));
            Page.Paint(view, BackColor);
        }
    }

    void Wake()
    {
        if (shown || view.Visible) return;
        view.Dock = DockStyle.None;
        view.Bounds = new Rectangle(ClientSize.Width + 40, 0, ClientSize.Width, ClientSize.Height);
        view.Visible = true;
    }

    void Reveal()
    {
        if (shown) return;
        shown = true;
        Tell();
    }

    void Tell()
    {
        if (view != null && view.CoreWebView2 != null) view.CoreWebView2.PostWebMessageAsString(WindowState == FormWindowState.Maximized ? "big" : "normal");
    }

    void Fade()
    {
        var goal = shown || time.ElapsedMilliseconds < 250 ? 0f : 1f;
        glow = goal > glow ? Math.Min(goal, glow + .08f) : Math.Max(goal, glow - .14f);
        if (first || time.ElapsedMilliseconds > 1800) wordy = Math.Min(1f, wordy + .08f);
        if (glow > 0 || goal > 0) Invalidate();
        if (!shown || glow > 0 || view == null) return;
        clock.Stop();
        view.Visible = true;
        view.Dock = DockStyle.Fill;
        view.Focus();
        view.CoreWebView2.PostWebMessageAsString("show");
        Invalidate();
    }

    protected override void OnPaint(PaintEventArgs e)
    {
        base.OnPaint(e);
        if (glow <= 0 || logo == null) return;
        var g = e.Graphics;
        var k = Zoom;
        float x = ClientSize.Width / 2f, y = ClientSize.Height / 2f - 26 * k, side = 84 * k, ease = glow * glow * (3 - 2 * glow);
        g.SmoothingMode = SmoothingMode.AntiAlias;
        g.InterpolationMode = InterpolationMode.HighQualityBicubic;
        g.TextRenderingHint = TextRenderingHint.AntiAliasGridFit;
        using (var shape = new GraphicsPath())
        {
            shape.AddEllipse(x - 260 * k, y - 260 * k, 520 * k, 520 * k);
            using (var light = new PathGradientBrush(shape) { CenterColor = Color.FromArgb((int)(46 * ease), 255, 96, 111), SurroundColors = new[] { Color.FromArgb(0, 255, 96, 111) } }) g.FillPath(light, shape);
        }
        using (var how = new ImageAttributes())
        {
            how.SetColorMatrix(new ColorMatrix { Matrix33 = ease });
            g.DrawImage(logo, new[] { new PointF(x - side / 2, y - side / 2), new PointF(x + side / 2, y - side / 2), new PointF(x - side / 2, y + side / 2) }, new RectangleF(0, 0, logo.Width, logo.Height), GraphicsUnit.Pixel, how);
        }
        float wide = 168 * k, left = x - wide / 2, line = y + 122 * k, thick = Math.Max(2f, 2.5f * k), words = ease * wordy, part = (float)(time.Elapsed.TotalSeconds / 1.5 % 1), from = left - wide * .4f + wide * 1.4f * part;
        using (var font = new Font("Segoe UI", 15 * k, FontStyle.Bold, GraphicsUnit.Pixel))
        using (var ink = new SolidBrush(Color.FromArgb((int)(235 * words), 240, 240, 248)))
        using (var middle = new StringFormat { Alignment = StringAlignment.Center })
            g.DrawString(first ? "Getting ready for the first time" : "Getting ready", font, ink, x, y + 74 * k, middle);
        using (var rail = new SolidBrush(Color.FromArgb((int)(26 * words), 255, 255, 255))) g.FillRectangle(rail, left, line, wide, thick);
        g.SetClip(new RectangleF(left, line - 1, wide, thick + 2));
        using (var run = new LinearGradientBrush(new RectangleF(from - 1, line, wide * .4f + 2, thick), Color.FromArgb((int)(255 * words), 255, 122, 82), Color.FromArgb((int)(255 * words), 255, 70, 140), 0f)) g.FillRectangle(run, from, line, wide * .4f, thick);
        g.ResetClip();
    }

    void Rest()
    {
        if (leaving) return;
        shown = true;
        clock.Stop();
        Hide();
    }

    void Ended(string why)
    {
        if (leaving || (view == null && shown))
        {
            Finish();
            return;
        }
        Stop("The Nyx app stopped. Open it again." + (why == "" ? "" : "\n\n" + why));
    }

    void Stop(string words)
    {
        if (leaving) return;
        leaving = true;
        MessageBox.Show(this, words, "Nyx App", MessageBoxButtons.OK, MessageBoxIcon.Warning);
        Finish();
    }

    protected override void OnFormClosing(FormClosingEventArgs e)
    {
        base.OnFormClosing(e);
        if (e.CloseReason == CloseReason.WindowsShutDown || e.CloseReason == CloseReason.ApplicationExitCall || (!leaving && !engine.Alive)) return;
        e.Cancel = true;
        if (leaving) return;
        if (unsaved && view != null && DateTime.Now - asked > TimeSpan.FromSeconds(4))
        {
            asked = DateTime.Now;
            if (WindowState == FormWindowState.Minimized) WindowState = FormWindowState.Normal;
            view.CoreWebView2.PostWebMessageAsString("closing");
            return;
        }
        leaving = true;
        clock.Stop();
        Hide();
        Program.One.ReleaseMutex();
        Program.One.Dispose();
        if (view != null) view.Dispose();
        view = null;
        if (!engine.Alive) Finish();
    }

    void Finish()
    {
        leaving = true;
        if (newer != null) Swap.Now(newer);
        Application.Exit();
    }

    protected override void OnResize(EventArgs e)
    {
        base.OnResize(e);
        if (shown) Tell();
    }

    protected override void WndProc(ref Message m)
    {
        if (m.Msg == Program.Wake && Program.Wake != 0)
        {
            if (Visible)
            {
                if (WindowState == FormWindowState.Minimized) Native.ShowWindow(Handle, 9);
                Activate();
                Native.SetForegroundWindow(Handle);
            }
            return;
        }
        if (m.Msg == 0x83 && m.WParam != IntPtr.Zero)
        {
            var top = Marshal.ReadInt32(m.LParam, 4);
            base.WndProc(ref m);
            Marshal.WriteInt32(m.LParam, 4, Native.IsZoomed(Handle) ? top + Native.Frame(Handle) : top);
            m.Result = IntPtr.Zero;
            return;
        }
        if (m.Msg == 0x47)
        {
            placed = true;
            base.WndProc(ref m);
            placed = false;
            return;
        }
        if (m.Msg == 0x2E0)
        {
            var scale = (m.WParam.ToInt64() & 0xffff) / 96f;
            MinimumSize = new Size((int)(760 * scale), (int)(560 * scale));
            int x = Marshal.ReadInt32(m.LParam), y = Marshal.ReadInt32(m.LParam, 4);
            Native.SetWindowPos(Handle, IntPtr.Zero, x, y, Marshal.ReadInt32(m.LParam, 8) - x, Marshal.ReadInt32(m.LParam, 12) - y, 0x14);
            m.Result = IntPtr.Zero;
            return;
        }
        base.WndProc(ref m);
    }
}

static class Page
{
    public static bool Works(string app)
    {
        try
        {
            CoreWebView2Environment.SetLoaderDllFolderPath(Path.Combine(app, "window"));
            return Environment.GetEnvironmentVariable("NYX_NO_VIEW") == null && !string.IsNullOrEmpty(CoreWebView2Environment.GetAvailableBrowserVersionString());
        }
        catch (Exception)
        {
            return false;
        }
    }

    public static async Task<WebView2> Open(Form window, string app, Color back)
    {
        var world = await CoreWebView2Environment.CreateAsync(null, Path.Combine(Program.Home, "window"));
        var how = world.CreateCoreWebView2ControllerOptions();
        how.IsInPrivateModeEnabled = true;
        var view = new WebView2 { Dock = DockStyle.Fill, Visible = false, DefaultBackgroundColor = back, AllowExternalDrop = false };
        window.Controls.Add(view);
        await view.EnsureCoreWebView2Async(world, how);
        var page = view.CoreWebView2;
        var tools = Environment.GetEnvironmentVariable("WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS") != null;
        page.Settings.AreDevToolsEnabled = tools;
        page.Settings.AreBrowserAcceleratorKeysEnabled = tools;
        page.Settings.AreHostObjectsAllowed = false;
        page.Settings.IsGeneralAutofillEnabled = false;
        page.Settings.IsPasswordAutosaveEnabled = false;
        page.Settings.IsStatusBarEnabled = false;
        page.Settings.IsPinchZoomEnabled = false;
        page.Settings.IsSwipeNavigationEnabled = false;
        page.Settings.IsNonClientRegionSupportEnabled = true;
        page.NewWindowRequested += (s, e) => e.Handled = true;
        page.PermissionRequested += (s, e) => e.State = e.PermissionKind == CoreWebView2PermissionKind.ClipboardRead ? CoreWebView2PermissionState.Deny : e.State;
        page.NavigationStarting += (s, e) =>
        {
            if (!e.Uri.StartsWith("http://127.0.0.1:")) e.Cancel = true;
        };
        page.ContextMenuRequested += (s, e) =>
        {
            var keep = new[] { "undo", "redo", "cut", "copy", "paste", "selectAll" };
            for (var i = e.MenuItems.Count - 1; i >= 0; i--) if (!keep.Contains(e.MenuItems[i].Name)) e.MenuItems.RemoveAt(i);
            if (e.MenuItems.Count == 0 || (!e.ContextMenuTarget.IsEditable && !e.ContextMenuTarget.HasSelection)) e.Handled = true;
        };
        return view;
    }

    public static void Paint(WebView2 view, Color back)
    {
        view.DefaultBackgroundColor = back;
    }
}

static class Swap
{
    static readonly string Me = Application.ExecutablePath;

    static string Old
    {
        get { return Path.GetPathRoot(Me).Equals(Path.GetPathRoot(Program.Home), StringComparison.OrdinalIgnoreCase) ? Path.Combine(Program.Home, "old.exe") : Me + ".old"; }
    }

    public static void Forget()
    {
        if (File.Exists(Old)) File.Delete(Old);
    }

    public static void Now(string words)
    {
        try
        {
            var about = Regex.Match(words, "^([0-9a-f]{64}) (.+)$");
            var fresh = about.Groups[2].Value;
            if (!about.Success || !File.Exists(fresh)) return;
            using (var tool = SHA256.Create())
            using (var file = File.OpenRead(fresh))
                if (BitConverter.ToString(tool.ComputeHash(file)).Replace("-", "").ToLowerInvariant() != about.Groups[1].Value) return;
            Forget();
            File.Copy(fresh, Me + ".new", true);
            File.Move(Me, Old);
            try
            {
                File.Move(Me + ".new", Me);
            }
            catch (Exception)
            {
                File.Move(Old, Me);
                throw;
            }
            File.Delete(fresh);
        }
        catch (Exception)
        {
            try
            {
                File.Delete(Me + ".new");
            }
            catch (Exception)
            {
            }
        }
    }
}

static class Native
{
    [StructLayout(LayoutKind.Sequential)]
    public struct Limits
    {
        public long PerProcess, PerJob;
        public int Flags;
        public UIntPtr Least, Most;
        public int Count;
        public UIntPtr Affinity;
        public int Priority, Scheduling;
        public ulong A, B, C, D, E, F;
        public UIntPtr ProcessMemory, JobMemory, PeakProcess, PeakJob;
    }

    [DllImport("cabinet.dll", SetLastError = true)] public static extern bool CreateDecompressor(int kind, IntPtr memory, out IntPtr tool);
    [DllImport("cabinet.dll", SetLastError = true)] public static extern bool Decompress(IntPtr tool, byte[] data, UIntPtr size, byte[] to, UIntPtr room, out UIntPtr got);
    [DllImport("cabinet.dll")] public static extern bool CloseDecompressor(IntPtr tool);
    [DllImport("kernel32.dll", CharSet = CharSet.Unicode)] public static extern IntPtr CreateJobObject(IntPtr rights, string name);
    [DllImport("kernel32.dll")] public static extern bool SetInformationJobObject(IntPtr job, int kind, ref Limits limits, int size);
    [DllImport("kernel32.dll")] public static extern bool AssignProcessToJobObject(IntPtr job, IntPtr process);
    [DllImport("shell32.dll", CharSet = CharSet.Unicode)] public static extern int SetCurrentProcessExplicitAppUserModelID(string id);
    [DllImport("shell32.dll", CharSet = CharSet.Unicode)] static extern int SHGetKnownFolderPath([MarshalAs(UnmanagedType.LPStruct)] Guid id, int flags, IntPtr who, out IntPtr path);
    [DllImport("user32.dll", CharSet = CharSet.Unicode)] public static extern int RegisterWindowMessage(string name);
    [DllImport("user32.dll")] public static extern bool PostMessage(IntPtr window, int message, IntPtr a, IntPtr b);
    [DllImport("user32.dll")] public static extern bool ChangeWindowMessageFilterEx(IntPtr window, int message, int what, IntPtr more);
    [DllImport("user32.dll")] public static extern bool AllowSetForegroundWindow(int process);
    [DllImport("user32.dll")] public static extern bool SetForegroundWindow(IntPtr window);
    [DllImport("user32.dll")] public static extern bool ShowWindow(IntPtr window, int how);
    [DllImport("user32.dll")] public static extern bool ReleaseCapture();
    [DllImport("user32.dll")] public static extern bool IsZoomed(IntPtr window);
    [DllImport("user32.dll")] public static extern bool SetWindowPos(IntPtr window, IntPtr after, int x, int y, int width, int height, int flags);
    [DllImport("user32.dll")] static extern int GetDpiForWindow(IntPtr window);
    [DllImport("user32.dll")] static extern int GetSystemMetricsForDpi(int what, int dpi);
    [DllImport("user32.dll")] static extern IntPtr MonitorFromPoint(Point at, int how);
    [DllImport("shcore.dll")] static extern int GetDpiForMonitor(IntPtr monitor, int kind, out int x, out int y);
    [DllImport("dwmapi.dll")] static extern int DwmSetWindowAttribute(IntPtr window, int what, ref int value, int size);

    public static void Set(IntPtr window, int what, int value)
    {
        DwmSetWindowAttribute(window, what, ref value, 4);
    }

    public static float WindowScale(IntPtr window)
    {
        return Math.Max(96, GetDpiForWindow(window)) / 96f;
    }

    public static float Scale(Point at)
    {
        int x, y;
        return GetDpiForMonitor(MonitorFromPoint(at, 2), 0, out x, out y) == 0 ? x / 96f : 1;
    }

    public static int Frame(IntPtr window)
    {
        var dpi = Math.Max(96, GetDpiForWindow(window));
        return GetSystemMetricsForDpi(33, dpi) + GetSystemMetricsForDpi(92, dpi);
    }

    public static string Downloads()
    {
        IntPtr path;
        if (SHGetKnownFolderPath(new Guid("374DE290-123F-4565-9164-39C4925E467B"), 0, IntPtr.Zero, out path) != 0) return Environment.GetFolderPath(Environment.SpecialFolder.DesktopDirectory);
        var name = Marshal.PtrToStringUni(path);
        Marshal.FreeCoTaskMem(path);
        return name;
    }
}
