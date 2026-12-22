# Nyx icon server

This small server lets people who use the same script see [each other's icons](../DOCS.md#user-icons) over their heads. Every script maker runs their own. It's free to start, and you don't have to write any code.

## Set it up

You need a free [Cloudflare](https://dash.cloudflare.com/sign-up) account and a GitHub or GitLab account.

**1. Press this button:**

[![Deploy to Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/tazasa/nyx-ui/tree/main/server)

**2. Sign in and follow the page.** Connect your GitHub account when it asks. You can keep every name it fills in. Cloudflare then copies this folder to your GitHub, makes the database and starts the server.

**3. Open your server's address.** It ends in `.workers.dev`. The page says **Your icon server works** and shows the lines to copy into your script.

That's all. Run your script together with a friend in the same game server, and you'll see each other's icons within about a minute.

## If something is wrong

| What you see | What to do |
|---|---|
| The page says **Almost done** | The database isn't connected. The page lists the steps. |
| The button doesn't work | Set it up [by hand](../DOCS.md#setting-it-up-by-hand). It takes about five minutes. |
| Nobody sees each other | Print `Icons.Status` and `Icons.Error` in your script. Both people need the same `Server` and `Id`, and have to be in the same game server. |
| It says `Offline` and `answered 429` or `1027` | The free plan's 100,000 requests for today are used up. It starts again at midnight UTC. |

## Before you share your script

- **Your address is public.** Anyone who can read your script can read it, and it contains your account's `workers.dev` name. If that's your own name, change it first: in Cloudflare, open **Workers & Pages** and choose **Change** next to **Your subdomain**.
- **Keep others from using your server.** Put your script's `Id` in `ONLY_THESE_IDS` at the top of `icons.js`, like `["my-script"]`. Change it in the copy on your GitHub, and Cloudflare updates your server by itself.
- **Tell your users.** An icon shows others that they use your script. [What gets sent](../DOCS.md#what-gets-sent) explains the rest.

## Files

| File | What it is |
|---|---|
| `icons.js` | The whole server. |
| `wrangler.jsonc`, `package.json` | Settings the button needs. You don't have to touch them. |
