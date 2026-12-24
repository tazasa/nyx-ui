import ctypes, hashlib, json, os, struct, subprocess, sys, tempfile, urllib.request, zipfile

import manifest

SHELL = 1
HERE = os.path.dirname(os.path.abspath(__file__))
NODE = ("https://nodejs.org/dist/v24.24.0/win-x64/node.exe", "48d1892809ac34d21aed7b21b3fbf6d6a4273b34a6637215e02f2d8fcefcb38e")
VIEW = ("https://api.nuget.org/v3-flatcontainer/microsoft.web.webview2/1.0.4443.33/microsoft.web.webview2.1.0.4443.33.nupkg", "a570cb0767db31c525040c4f889aa32cedbd71ff92d5fc2e0e98b85f9530d44b")
CSC = os.path.join(os.environ["SystemRoot"], "Microsoft.NET/Framework64/v4.0.30319/csc.exe")
RELEASES = "https://github.com/tazasa/nyx-ui/releases/download/"

digest = lambda body: hashlib.sha256(body).hexdigest()


def fetch(path, address, want):
    if not os.path.exists(path):
        os.makedirs(os.path.dirname(path), exist_ok=True)
        print("getting", address)
        urllib.request.urlretrieve(address, path)
    with open(path, "rb") as file:
        body = file.read()
    if want and digest(body) != want:
        sys.exit(f"{path} isn't the right file")
    return body


def squeeze(body, keep):
    path = os.path.join(keep, "squeezed", digest(body)[:24])
    if not os.path.exists(path):
        tool, size = ctypes.c_void_p(), ctypes.c_size_t()
        cab = ctypes.WinDLL("cabinet")
        out = ctypes.create_string_buffer(len(body) + 1000)
        if not cab.CreateCompressor(5, None, ctypes.byref(tool)) or not cab.Compress(tool, body, ctypes.c_size_t(len(body)), out, ctypes.c_size_t(len(out)), ctypes.byref(size)):
            sys.exit("Windows couldn't squeeze the files")
        cab.CloseCompressor(tool)
        os.makedirs(os.path.dirname(path), exist_ok=True)
        with open(path, "wb") as file:
            file.write(struct.pack("<q", len(body)) + out.raw[:size.value])
    with open(path, "rb") as file:
        return file.read()


def bundle(files):
    out = b""
    for name, body in files:
        out += struct.pack("<i", len(name.encode())) + name.encode() + struct.pack("<i", len(body)) + body
    return out


def main(parts, to, shell):
    node = fetch(os.path.join(parts, "node/node.exe"), *NODE)
    licence = fetch(os.path.join(parts, "node/LICENSE"), "https://raw.githubusercontent.com/nodejs/node/v24.24.0/LICENSE", "")
    sdk = os.path.join(parts, "webview2/sdk.nupkg")
    fetch(sdk, *VIEW)
    with zipfile.ZipFile(sdk) as z:
        core, forms, loader, terms = (z.read(name) for name in ("lib/net462/Microsoft.Web.WebView2.Core.dll", "lib/net462/Microsoft.Web.WebView2.WinForms.dll", "runtimes/win-x64/native/WebView2Loader.dll", "LICENSE.txt"))
    about = manifest.write()
    words = b"Nyx Setup comes with these programs, unchanged.\r\n\r\n=== Node.js ===\r\n\r\n" + licence + b"\r\n\r\n=== Microsoft Edge WebView2 ===\r\n\r\n" + terms
    base = bundle([(name, manifest.read(name)) for name in [*about["files"], "setup/app.json"]] + [("window/WebView2Loader.dll", loader), ("licenses.txt", words)])
    engine = bundle([("node.exe", node)])
    with tempfile.TemporaryDirectory() as folder:
        put = lambda name, body: open(os.path.join(folder, name), "wb").write(body) and os.path.join(folder, name)
        with open(os.path.join(HERE, "nyx.png"), "rb") as file:
            logo = file.read()
        inside = [("Microsoft.Web.WebView2.Core.dll", core), ("Microsoft.Web.WebView2.WinForms.dll", forms), ("logo.png", logo), ("base-" + digest(base)[:12], squeeze(base, parts)), ("engine-" + digest(engine)[:12], squeeze(engine, parts))]
        info = put("Version.cs", f'[assembly: System.Reflection.AssemblyVersion("{shell}.0.0.0")]\n[assembly: System.Reflection.AssemblyFileVersion("{about["version"]}.0")]\n[assembly: System.Reflection.AssemblyInformationalVersion("{about["version"]}")]\n[assembly: System.Runtime.Versioning.TargetFramework(".NETFramework,Version=v4.6.2", FrameworkDisplayName = ".NET Framework 4.6.2")]\n'.encode())
        call = [CSC, "/nologo", "/target:winexe", "/platform:x64", "/optimize+", "/warn:4", "/out:" + os.path.join(folder, "NyxSetup.exe"), "/win32icon:" + os.path.join(HERE, "nyx.ico"), "/win32manifest:" + os.path.join(HERE, "app.manifest")]
        call += ["/resource:" + put(name, body) + "," + name for name, body in inside]
        call += ["/reference:" + os.path.join(folder, name) for name in ("Microsoft.Web.WebView2.Core.dll", "Microsoft.Web.WebView2.WinForms.dll")]
        done = subprocess.run([*call, os.path.join(HERE, "NyxSetup.cs"), info], capture_output=True, text=True)
        if done.stdout.strip():
            print(done.stdout.strip())
        if done.returncode:
            sys.exit("The exe couldn't be made")
        with open(os.path.join(folder, "NyxSetup.exe"), "rb") as file:
            exe = file.read()
    os.makedirs(os.path.dirname(os.path.abspath(to)), exist_ok=True)
    with open(to, "wb") as file:
        file.write(exe)
    print(f"{to}: {len(exe) / 1e6:.1f} MB, version {about['version']}, build {about['build']}, shell {shell}")
    return exe, about


if __name__ == "__main__":
    given = [a for a in sys.argv[1:] if not a.startswith("--")]
    options = dict(a[2:].split("=", 1) for a in sys.argv[1:] if a.startswith("--") and "=" in a)
    exe, about = main(given[0] if given else os.path.join(HERE, "parts"), given[1] if len(given) > 1 else "NyxSetup.exe", int(options.get("shell", SHELL)))
    if "--release" in sys.argv:
        with open(os.path.join(manifest.SERVER, "setup/exe.json"), "w", encoding="utf8", newline="\n") as file:
            json.dump({"shell": SHELL, "version": about["version"], "url": f"{RELEASES}v{about['version']}/NyxSetup.exe", "size": len(exe), "sha256": digest(exe)}, file, indent=2)
            file.write("\n")
        print("exe.json is up to date")
