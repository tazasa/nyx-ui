# Nyx key server

This small server checks the keys for your script's [key system](../DOCS.md#key-system). Every script maker runs their own. It's free to start, and you don't have to write any code.

- You make keys on a web page, and turn them off again whenever you like.
- Each key works for one Roblox account: the first one that uses it.
- Keys can run out after a number of days, or last forever.
- Your script never contains the list of keys, and the server only keeps them scrambled.

## Set it up

You need a free [Cloudflare](https://dash.cloudflare.com/sign-up) account and a GitHub or GitLab account.

**1. Press this button:**

[![Deploy to Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/tazasa/nyx-ui/tree/main/key-server)

**2. Sign in and follow the page.** You can keep every name it fills in. For `ADMIN_PASSWORD`, make up a password of at least 12 characters that you don't use anywhere else. You need it to make keys.

**3. Open your server's address.** It ends in `.workers.dev`. The page says **Your key server works**. Type your password, and make your first key.

**4. Copy the code from that page into your script.** [`examples/keys.lua`](../examples/keys.lua) is a full script that uses it.

Setting it up without the button is explained [in the documentation](../DOCS.md#setting-up-the-key-server-by-hand).

## Making and managing keys

| On the page | What it does |
|---|---|
| **Make** | Makes 1 to 100 keys. **Days** starts counting when a key is first used, and `0` is forever. Copy the keys right away: the page can't show them again. |
| **Find** | Looks for a whole key, a note or a Roblox user ID. |
| **Turn off** | The key stops working the next time someone starts your script. **Turn on** brings it back. |
| **Free from account** | Lets another Roblox account use the key. The days that are left stay the same. |
| **Delete** | Removes the key for good. |

## Good to know

- **It keeps out people without a key. It can't stop someone who edits your script.** Your script runs on their computer, so they can take the check out. Keep it obfuscated, and don't leave anything really secret in it.
- **The account is what the script says it is.** Someone who edits it can pretend to be another account, but still needs a working key and the account it belongs to.
- **Your address is public.** Anyone who can read your script can read it, and it contains your account's `workers.dev` name. If that's your own name, change it first: in Cloudflare, open **Workers & Pages** and choose **Change** next to **Your subdomain**. Your password never goes in your script.
- **The free plan** allows 100,000 requests a day, for your whole Cloudflare account. Every start of your script is one. If they run out, keys can't be checked until midnight UTC.
- **Too many tries** from one internet connection, 20 in a minute, have to wait.
- **One server is for one script.** For a second script with its own keys, press the button again and give it another name.
- **What it stores:** the scrambled key, its first letters, your note, its dates, and the Roblox user ID that uses it.

## If something is wrong

| What you see | What to do |
|---|---|
| The page says **Almost done** | The database isn't connected. The page lists the steps. |
| The page says **One step left** | `ADMIN_PASSWORD` is missing or shorter than 12 characters. The page lists the steps. |
| You forgot your password | Give `ADMIN_PASSWORD` a new value: in Cloudflare, open the Worker, then **Settings**, then **Variables and Secrets**. Your keys stay. |
| People see "Couldn't check the key right now" | Check the address in your script, and open it in a browser to see if it works. |

## Files

| File | What it is |
|---|---|
| `keys.js` | The whole server. |
| `wrangler.jsonc`, `package.json`, `.dev.vars.example` | Settings the button needs. You don't have to touch them. |
