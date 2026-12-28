# Nyx server

One small server for your script. Use what you need, the rest does nothing:

- **Icons:** people who use your script see [each other's icons](../DOCS.md#user-icons) over their heads.
- **Players:** you see [who runs your script](../DOCS.md#player-log), on which device and when, and you can block people.
- **Keys:** it can check the keys for your [key system](../DOCS.md#key-system). You make them on a web page, and each key works for one Roblox account.
- **Ad links:** people finish your [Linkvertise or LootLabs link](../DOCS.md#linkvertise-and-lootlabs) and get a key by themselves.
- **Errors, switches and messages:** you see [what breaks](../DOCS.md#error-reports) for your players, [turn a broken feature off](../DOCS.md#switching-features-off) for everyone, and [write to everybody who's playing](../DOCS.md#messages-in-the-menu).
- **Configs:** players send each other their settings with a [short code](../DOCS.md#sharing-configs).
- **Trials:** it remembers who had a [free trial](../DOCS.md#free-trial), so nobody gets a second one by deleting a file or logging out of a key.
- **Discord bot:** your own [Discord bot](../DOCS.md#discord-bot) makes keys, blocks people and posts [analytics](../DOCS.md#analytics) in your channels, so you don't need webhooks. It can [build your whole Discord server](../DOCS.md#the-server-builder) too, with channels, roles, tickets and banners, run [giveaways](../DOCS.md#giveaways) and give [people with a key a role](../DOCS.md#customers).

**Already use Luarmor, Junkie, KeyAuth or another [key service](../DOCS.md#key-services)?** Keep it for your keys and bans. It's always asked first, and this server is only the fallback.

Every script maker runs their own server. It's free to start, and you don't have to write any code.

## Set it up

| You want to... | Use |
|---|---|
| Be led through it step by step, with a Discord bot if you like | **[The Nyx app](https://tazasa.github.io/nyx-ui/bot.html#start).** The easiest way. It asks for what it needs, checks it and sets everything up. Afterwards it shows your players, keys and stats. For Windows, and [for Mac and Linux too](../DOCS.md#the-nyx-app). |
| Do it in the browser, for free, with a safe `https://` address | **The Cloudflare button** below |
| Run it on a bot host or your own machine | [nyx-server.zip](https://tazasa.github.io/nyx-ui/nyx-server.zip), and [these steps](../DOCS.md#on-another-host) |

### With the Cloudflare button

You need a free [Cloudflare](https://dash.cloudflare.com/sign-up) account and a GitHub or GitLab account.

**1. Press this button:**

[![Deploy to Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/tazasa/nyx-ui/tree/main/server)

**2. Sign in and follow the page.** You can keep every name it fills in. For `ADMIN_PASSWORD`, make up a password of at least 12 characters that you don't use anywhere else. You need it to make keys.

**3. Open your server's address.** It ends in `.workers.dev`. The page says **Your server works**.

**4. Type your password and copy the code from that page into your script.** **Keys**, **Players**, **Free trials** and **Icons** in its menu each have their own piece. [`examples/keys.lua`](../examples/keys.lua) and [`examples/icons.lua`](../examples/icons.lua) are full scripts.

Setting it up without the button is explained [in the documentation](../DOCS.md#setting-it-up-by-hand).

To get a new version later, see [Updating your server](../DOCS.md#updating-your-server).

**Did you already make a separate key server or icon server?** They keep working, and you don't have to change anything. To move your icons here, put the new address in your script. To move keys, update the old server first, then use [**Move to another server**](../DOCS.md#moving-to-another-server) on its page.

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

## Discord bot

Paste a bot token on the page, and your server runs your own Discord bot. There's nothing else to host. [The documentation](../DOCS.md#discord-bot) has every step and command.

1. Make an application on the [Discord Developer Portal](https://discord.com/developers/applications), open **Bot** and copy its token.
2. Paste it under **Discord bot** and press **Connect**. Use a new bot: one that already runs somewhere else would stop answering there.
3. Add it to your Discord server, press **Refresh**, pick who may use it and press **Save**.
4. Type `/panel` in Discord. With `/settings` you change [how the bot looks and what it says](../DOCS.md#changing-how-the-bot-looks), and `/server build` makes [channels, roles and tickets](../DOCS.md#the-server-builder) for you.

| On the page | What it does |
|---|---|
| **Staff who can use it, besides admins** | These roles can make and delete keys and block people, so don't pick one your customers have. |
| **Staff log** | Gets a line for everything someone does with the bot. |
| **Stats channel** | One message with your numbers that keeps itself up to date, and a daily or weekly report. |
| **Activity channel** | New players, used keys, blocked people, free trials and your own events, a few seconds after they happen. You choose which. |
| **Add the Nyx emojis** | Gives the bot 28 animated emojis. You can also upload [your own](../DOCS.md#bot-emojis). |
| **Key services for the bot** | Lets it manage keys from [nine other services](../DOCS.md#other-key-services-in-the-bot), like Junkie, KeyAuth and Keygen, or from [your own API](../DOCS.md#your-own-api-for-the-bot). |

- **What it stores:** the bot's token and the tokens you plug in, encrypted with your admin password. The page never shows them again. After you change the password, paste them again.
- On Cloudflare the bot looks offline in the member list. That's normal, it still answers. On any other host it shows as online.

The stats need `Analytics = true` in `PlayerLog` for the time played, features, executors and games. Use channels only your staff can see: in a channel everyone can see, the bot leaves out player names.

## Free trials

Copy the `Trial` line from the page into your `KeySystem`, and change the time. It works next to any key service. The **Free trials** part of the page shows every device that started one, when, and with `Count = "Playing"` how long they played.

| On the page | What it does |
|---|---|
| **Find** | Looks for a [Nyx ID](../DOCS.md#nyx-id-or-hwid) or a name. Names need the player log. |
| **Give a new trial** | Lets that device start again from zero. Tell them to start your script again. |

Only you can do this, because it takes your password. Players never see a reset button, and your script can't reset a trial that's kept here. To find people by name, the [player log](../DOCS.md#player-log) has to be on. [Giving someone a new trial](../DOCS.md#giving-someone-a-new-trial) has every step.

How long a trial lasts is in your script, not here. The documentation explains [every option](../DOCS.md#free-trial).

## Seeing and blocking players

Copy the `PlayerLog` code from the page into your menu, and change the Discord link to yours. Then the **Players** part of the page fills up.

| On the page | What it does |
|---|---|
| **Find** | Looks for a name, user ID, [Nyx ID](../DOCS.md#nyx-id-or-hwid) or key start. |
| **Block account** | Stops that Roblox account. |
| **Block device** | Stops every account on that device. |
| **Block someone** | Blocks a name, user ID, [Nyx ID or HWID](../DOCS.md#nyx-id-or-hwid) you type in. **Reason** is what they see. **How long** takes [times](../DOCS.md#times) like `20m`, `10d` or `permanent`. Both also count for the two buttons above. |
| **Sort blocks by** | Newest, oldest, least or most time left. |
| **Unblock** | Lets them back in. |
| **Forget** | Deletes what's saved about someone. |

The documentation explains [what it saves, what players are told and what it can't do](../DOCS.md#player-log).

## Good to know

- **Your address is public.** Anyone who can read your script can read it, and it contains your account's `workers.dev` name. If that's your own name, change it first: in Cloudflare, open **Workers & Pages** and choose **Change** next to **Your subdomain**. Your password never goes in your script.
- **The free plan** allows 100,000 requests a day, for your whole Cloudflare account. A key is one request each time your script starts, or two without a saved key when the player log is on. Icons use far more, so the server [slows them down](../DOCS.md#when-your-script-gets-busy) when many people are on, and keeps the rest for keys.
- **If your server can't be reached,** your scripts still open, and people whose key worked within the last day [still get in](../DOCS.md#when-keys-cant-be-checked). A [backup for your keys](../DOCS.md#a-backup-for-your-keys) helps everyone else who has used theirs before. [What else happens](../DOCS.md#when-something-goes-down) is in the documentation.
- **On [another host](../DOCS.md#on-another-host)** it starts again by itself after a crash and [keeps copies of your data](../DOCS.md#when-it-crashes).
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
| "The server stopped. It starts again in ..." | Nothing, it does that by itself. If you see it all the time, your host may not have enough memory. |
| "data/nyx.db was damaged" | The newest copy of your data is in place already. Keys you made after that copy are gone, so make those again. |
| The free trial says "Couldn't start the free trial right now" | Check the address. If it's right, your server is older than 2.23: [update it](../DOCS.md#updating-your-server). |
| "Something is missing" after a Linkvertise link | Turn on **Anti-Bypassing** in your Linkvertise settings, and check that your link's target ends in `/done/linkvertise`. |
| "This link doesn't work right now" | Linkvertise or LootLabs doesn't accept your token anymore. Copy it again and save it under **Ad links**. |
| **Get key** opens a page that says "Nothing here" | Your server is older than 2.34, so [update it](../DOCS.md#updating-your-server). If it says the owner doesn't use this link, save it under **Ad links** first. |
| The bot says "The application did not respond" | Open your server's address and see if it works. If you changed `ADMIN_PASSWORD`, connect the bot again. |
| The bot's commands don't show up | Press **Save** under **Discord bot** again, and restart Discord. |
| `/online` shows nobody, or the stats miss features and executors | Put `Analytics = true` in [`PlayerLog`](../DOCS.md#analytics). |
| The stats only change while people play | Add [the timer](../DOCS.md#good-to-know-about-analytics). |
| "The bot can't write in the stats channel" | Open the channel's settings in Discord, then **Permissions**, and let the bot see it and send messages. |
| Nobody sees each other's icons | Print `Icons.Status` and `Icons.Error` in your script. Both people need the same `Server` and `Id`, and have to be in the same game server. |
| `Icons.Error` says `429` or `1027` | Too many requests. With "Too many tries" it's one connection, and it works again within a minute or so. Otherwise the free plan's requests for today are used up: see [when your script gets busy](../DOCS.md#when-your-script-gets-busy). |

## Files

| File | What it is |
|---|---|
| `server.js` | The whole server. A few [settings](../DOCS.md#server-settings) are at the top. |
| `index.js` | Runs `server.js` [on another host](../DOCS.md#on-another-host), starts it again after a crash and copies your data. Cloudflare doesn't use it. |
| `emojis.zip` | The animated emojis for the Discord bot. |
| `setup/` | [The Nyx app](../DOCS.md#the-nyx-app), with the dashboard and the steps that set everything up. It's also in [the download for Windows](https://tazasa.github.io/nyx-ui/bot.html#start). |
| `wrangler.jsonc`, `package.json`, `.dev.vars.example` | Settings the button needs. You don't have to touch them. |
