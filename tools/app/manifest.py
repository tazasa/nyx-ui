import hashlib, json, os, re, sys

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SERVER = os.path.join(ROOT, "server")
SKIP = {"setup/app.json", "setup/exe.json", "setup/Open Nyx Setup.command"}


def files():
    names = ["emojis.zip", "index.js", "package.json", "server.js"]
    for folder, _, found in os.walk(os.path.join(SERVER, "setup")):
        names += [os.path.relpath(os.path.join(folder, name), SERVER).replace("\\", "/") for name in found]
    names = sorted(name for name in names if name not in SKIP)
    for name in names:
        if not re.fullmatch(r"[\w-][\w.-]*(/[\w-][\w.-]*)*", name):
            sys.exit(f"The app can't get a file with this name: {name}")
    return names


def read(name):
    with open(os.path.join(SERVER, name), "rb") as file:
        return file.read()


def write():
    version = json.loads(read("package.json"))["version"]
    now = {name: [len(read(name)), hashlib.sha256(read(name)).hexdigest()] for name in files()}
    path = os.path.join(SERVER, "setup/app.json")
    last = json.load(open(path, encoding="utf8")) if os.path.exists(path) else {"build": 0, "files": {}}
    if last["files"] != now or last["version"] != version:
        last = {"version": version, "build": last["build"] + 1, "node": "22.13.0", "files": now}
        rows = ",\n".join(f'    {json.dumps(name)}: {json.dumps(about)}' for name, about in now.items())
        with open(path, "w", encoding="utf8", newline="\n") as file:
            file.write(f'{{\n  "version": "{version}",\n  "build": {last["build"]},\n  "node": "{last["node"]}",\n  "files": {{\n{rows}\n  }}\n}}\n')
    return last


if __name__ == "__main__":
    made = write()
    print("app.json: version", made["version"], "build", made["build"], "with", len(made["files"]), "files")
