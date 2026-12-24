# Nyx server

One small server for your script that does five things:

- **Icons:** people who use your script see [each other's icons](../DOCS.md#user-icons) over their heads.
- **Players:** you see [who runs your script](../DOCS.md#player-log), on which device and when, and you can block people.
- **Keys:** it can check the keys for your [key system](../DOCS.md#key-system). You make them on a web page, and each key works for one Roblox account.
- **Ad links:** people finish your [Linkvertise or LootLabs link](../DOCS.md#linkvertise-and-lootlabs) and get a key by themselves.
- **Trials:** it remembers who had a [free trial](../DOCS.md#free-trial), so nobody gets a second one by deleting a file or logging out of a key.

**Already use Luarmor, Junkie, KeyAuth or another [key service](../DOCS.md#key-services)?** Keep it for your keys and bans. It's always asked first, and this server is only the fallback.

Use what you need. What you don't use does nothing. Every script maker runs their own server. It's free to start, and you don't have to write any code.

## Set it up

You need a free [Cloudflare](https://dash.cloudflare.com/sign-up) account and a GitHub or GitLab account.

**1. Press this button:**

[![Deploy to Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/tazasa/nyx-ui/tree/main/server)

**2. Sign in and follow the page.** You can keep every name it fills in. For `ADMIN_PASSWORD`, make up a password of at least 12 characters that you don't use anywhere else. You need it to make keys.

**3. Open your server's address.** It ends in `.workers.dev`. The page says **Your server works**.

**4. Copy the code from that page into your script.** There's one piece each for keys, trials, players and icons. [`examples/keys.lua`](../examples/keys.lua) and [`examples/icons.lua`](../examples/icons.lua) are full scripts.

Setting it up without the button is explained [in the documentation](../DOCS.md#setting-it-up-by-hand).

**Did you already make a separate key server or icon server?** They keep working, and you don't have to change anything. To move your icons here, put the new address in your script. Keys can't be moved: the new server doesn't know the old ones.

## Making and managing keys

Open your server's address and type your password.

| On the page | What it does |
|---|---|
| **Make** | Makes 1 to 100 keys. **How long they last** takes [times](../DOCS.md#times) like `20m`, `3h`, `10d`, `20mo` or `lifetime`, and starts counting when a key is first used. Copy the keys right away: the page can't show them again. |
| **Find** | Looks for a whole key, a note or a Roblox user ID. |
| **Show** | The keys you made, the ones from ad links, or all. **Find** always looks through all of them. |
| **Sort by** | Newest, oldest, least or most time left, shortest or longest. |
| **Turn off** | The key stops working the next time someone starts your script. **Turn on** brings it back. |
| **Free from account** | Lets another Roblox account use the key. The time that's left stays the same. |
| **Delete** | Removes the key for good. |
| **Copy backup list** | Copies every key that's in use, scrambled, for your [backup](../DOCS.md#a-backup-for-your-keys). |

## Ad links

People finish your Linkvertise or LootLabs link and get a key, without you doing anything. Junkie, Panda, Platoboost, Luarmor and Work.ink do this too, with less to set up, so look at those first.

Under **Ad links**, pick the service, paste your link and its token, choose how long a key lasts and press **Save**. The page asks the service if the token is right. [The documentation](../DOCS.md#linkvertise-and-lootlabs) has every step, also for what to set on Linkvertise and LootLabs.

- **What it stores:** your link, your token and the scrambled keys. The page never shows the token again.
- Keys from ad links are deleted about a week after they end, or a week after they were made if nobody used them.
- **Remove** stops giving out new keys. Keys people already have keep working.

## Free trials

Copy the `Trial` line from the page into your `KeySystem`, and change the time. It works next to any key service. The **Free trials** part of the page shows every device that started one, when, and with `Count = "Playing"` how long they played.

| On the page | What it does |
|---|---|
| **Find** | Looks for a device ID or a name. Names need the player log. |
| **Give a new trial** | Lets that device start again from zero. Tell them to start your script again. |

Only you can do this, because it takes your password. Players never see a reset button, and your script can't reset a trial that's kept here. To find people by name, the [player log](../DOCS.md#player-log) has to be on. [Giving someone a new trial](../DOCS.md#giving-someone-a-new-trial) has every step.

How long a trial lasts is in your script, not here. The documentation explains [every option](../DOCS.md#free-trial).

## Seeing and blocking players

Copy the `PlayerLog` code from the page into your menu, and change the Discord link to yours. Then the **Players** part of the page fills up.

| On the page | What it does |
|---|---|
| **Find** | Looks for a name, user ID, device ID or key start. |
| **Block account** | Stops that Roblox account. |
| **Block device** | Stops every account on that device. |
| **Block someone** | Blocks a user ID or device ID you type in. **Reason** is what they see. **How long** takes [times](../DOCS.md#times) like `20m`, `10d` or `permanent`. Both also count for the two buttons above. |
| **Sort blocks by** | Newest, oldest, least or most time left. |
| **Unblock** | Lets them back in. |
| **Forget** | Deletes what's saved about someone. |

The documentation explains [what it saves, what players are told and what it can't do](../DOCS.md#player-log).

## Good to know

- **Your address is public.** Anyone who can read your script can read it, and it contains your account's `workers.dev` name. If that's your own name, change it first: in Cloudflare, open **Workers & Pages** and choose **Change** next to **Your subdomain**. Your password never goes in your script.
- **The free plan** allows 100,000 requests a day, for your whole Cloudflare account. A key is one request each time your script starts, or two without a saved key when the player log is on. Icons use far more, so the server [slows them down](../DOCS.md#when-your-script-gets-busy) when many people are on, and keeps the rest for keys.
- **Make a [backup for your keys](../DOCS.md#a-backup-for-your-keys).** Then people with a key still get in when your server can't be reached.
- **Limits.** One internet connection can try 20 keys, start your script 20 times and send 60 icon updates a minute. After that it has to wait. Free trials get 20 a minute too.

**About keys**

- **They keep out people without a key. They can't stop someone who edits your script.** Your script runs on their computer, so they can take the check out. Keep it obfuscated, and don't leave anything really secret in it.
- **The account is what the script says it is.** Someone who edits it can pretend to be another account, but still needs a working key and the account it belongs to.
- **One server holds the keys of one script.** For a second script with its own keys, press the button again and give it another name.
- **What it stores:** the scrambled key, its first letters, your note, its dates, and the Roblox user ID that uses it.

**About players**

- **It's for statistics and stopping abuse, not for ads.** Many Roblox players are children, and the law is strict about their data. Don't sell, share or post the list.
- **What it stores:** the Roblox name and user ID, a scrambled device ID, the first and last run, the number of runs, refused keys and the start of their key. It's deleted after 30 days without a run.
- **It can be faked** by someone who edits your script.

**About free trials**

- **What it stores:** a scrambled device ID, when the trial started, how long they played and whether they used a real key. It keeps them until you press **Give a new trial**, because otherwise people could start again later.
- **It can be faked** by someone who edits your script.

**About icons**

- **Tell your users.** An icon shows others that they use your script. [What gets sent](../DOCS.md#what-gets-sent) explains the rest.
- **One server can share the icons of all your scripts.** Give each script its own `Id`.

## If something is wrong

| What you see | What to do |
|---|---|
| The page says **Almost done** | The database isn't connected. The page lists the steps. |
| The page says **One step left** | `ADMIN_PASSWORD` is missing or shorter than 12 characters. The page lists the steps. Icons already work. |
| The button doesn't work | Set it up [by hand](../DOCS.md#setting-it-up-by-hand). |
| You forgot your password | Give `ADMIN_PASSWORD` a new value: in Cloudflare, open the Worker, then **Settings**, then **Variables and Secrets**. Your keys stay. |
| People see "Couldn't check the key right now" | Check the address in your script, and open it in a browser to see if it works. |
| The free trial says "Couldn't start the free trial right now" | Check the address. If it's right, your server is older than 2.23: [update it](../DOCS.md#making-your-server). |
| "Something is missing" after a Linkvertise link | Turn on **Anti-Bypassing** in your Linkvertise settings, and check that your link's target ends in `/done/linkvertise`. |
| "This link doesn't work right now" | Linkvertise or LootLabs doesn't accept your token anymore. Copy it again and save it under **Ad links**. |
| **Get key** opens a page that says "Nothing here" | Your server is older than 2.34, so [update it](../DOCS.md#making-your-server). If it says the owner doesn't use this link, save it under **Ad links** first. |
| Nobody sees each other's icons | Print `Icons.Status` and `Icons.Error` in your script. Both people need the same `Server` and `Id`, and have to be in the same game server. |
| `Icons.Error` says `429` or `1027` | Too many requests. With "Too many tries" it's one connection, and it works again within a minute or so. Otherwise the free plan's requests for today are used up: see [when your script gets busy](../DOCS.md#when-your-script-gets-busy). |

## Files

| File | What it is |
|---|---|
| `server.js` | The whole server. A few [settings](../DOCS.md#server-settings) are at the top. |
| `wrangler.jsonc`, `package.json`, `.dev.vars.example` | Settings the button needs. You don't have to touch them. |
