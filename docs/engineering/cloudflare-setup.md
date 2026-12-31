# Cloudflare setup tutorial

This tutorial is for the project owner. It explains the work outside the code: what Cloudflare and Durable Objects are, how to create the account and the token, how to connect GitHub, and how to do the first deployment. You need no Cloudflare knowledge to follow it.

- Decision: [ADR 0009](../architecture/decisions/0009-host-on-cloudflare-workers-with-durable-objects.md)
- Code plan: [server adapter plan](../architecture/server-adapter-plan.md)
- Cost: nothing. The Workers Free plan needs no payment card and never sends a bill.

The Cloudflare dashboard changes its menus often. If a menu name in this tutorial is different, use the search box at the top of the dashboard. The links in [references](#references) point to the current official pages.

## Part 1: The concepts

### Cloudflare and Workers

Cloudflare runs a large network of data centers around the world. **Cloudflare Workers** is its product for running your code on that network. You do not rent or manage a server. You upload code, and Cloudflare runs it in the data center near each visitor.

A **Worker** is a small program that answers HTTP requests. A normal Worker keeps no memory between requests: each request can run on a different machine. That is good for simple APIs. It is not enough for a planning poker room, where many people must see one shared state at the same time.

### Durable Objects

A **Durable Object** solves this. Think of it as a very small private server for one thing, for example one room:

- **It has a name.** Our code asks for the object named after the room ID, for example `sunny-otter-k7m2q9`. Every request for that name, from anywhere in the world, reaches the same object.
- **It has its own database.** Each object has a private SQLite database. Only that object can read or write it.
- **It does one thing at a time.** The object handles events one after another. Two votes that arrive at the same time cannot overwrite each other.
- **It holds the WebSocket connections.** All participants of a room connect to the room's object. When one person votes, the object sends the new room to all the others at once.
- **It sleeps when idle.** When nothing happens, the object "hibernates". The connections stay open, but the object uses no compute time and costs nothing. A new message wakes it in milliseconds.
- **It can wake itself.** An "alarm" wakes the object at a set time. We use this to delete rooms after 30 days with no change.

Cloudflare starts an object the first time someone asks for it. You never create objects by hand in the dashboard. The code creates them.

```mermaid
flowchart LR
  A["Alex's browser"] -- WebSocket --> W["Worker<br/>(routes requests)"]
  B["Sam's browser"] -- WebSocket --> W
  C["Kim's browser"] -- WebSocket --> W
  W -- "room sunny-otter-k7m2q9" --> O1["Durable Object<br/>sunny-otter-k7m2q9<br/>+ its SQLite database"]
  D["Other team"] -- WebSocket --> W
  W -- "room brave-panda-113" --> O2["Durable Object<br/>brave-panda-113<br/>+ its SQLite database"]
```

### Words you will see

| Word                    | Meaning                                                                                                                   |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| Account                 | Your Cloudflare login. It holds all Workers, objects, tokens and settings.                                                |
| Worker                  | One deployed program. This app is one Worker named `planning-poker`. It serves the SPA and the API.                       |
| `workers.dev` subdomain | Your free address on Cloudflare, for example `emtom.workers.dev`. The app URL becomes `planning-poker.emtom.workers.dev`. |
| Wrangler                | Cloudflare's command-line tool. It runs the Worker locally and deploys it. The project installs it with pnpm.             |
| `wrangler.jsonc`        | The Worker configuration file in the repository: name, files, Durable Object classes.                                     |
| Durable Object class    | The code of an object type. This app has one class: `RoomObject`.                                                         |
| Namespace               | All objects of one class. Cloudflare creates it on the first deployment.                                                  |
| Binding                 | The name the code uses to reach the namespace, here `ROOMS`.                                                              |
| Migration               | A line in `wrangler.jsonc` that tells Cloudflare about a new or changed class. The code plan already has it.              |
| Static assets           | The built SPA files (HTML, JS, CSS, fonts). The Worker serves them.                                                       |
| API token               | A secret key that lets a program, here GitHub Actions, deploy to your account without your password.                      |
| Account ID              | The public ID of your account. Tools need it with the token.                                                              |

### What runs where

| Thing                         | Where                                    | Who does it        |
| ----------------------------- | ---------------------------------------- | ------------------ |
| Source code                   | GitHub, `emtom/r-planning-poker`         | You and the agents |
| Checks on each pull request   | GitHub Actions                           | Automatic          |
| Deployment on push to `main`  | GitHub Actions, with the API token       | Automatic          |
| The running app and the rooms | Cloudflare, Worker `planning-poker`      | Automatic          |
| Account, token and secrets    | Cloudflare dashboard and GitHub settings | **You, once**      |

## Part 2: The steps

Do Parts 2.1 to 2.4 at any time, also before the code exists. Do Part 2.5 when step 5 of the [server adapter plan](../architecture/server-adapter-plan.md#implementation-steps) is ready.

### 2.1 Create the Cloudflare account

1. Go to <https://dash.cloudflare.com/sign-up>.
2. Enter your email address and a strong password. Confirm the email address with the link that Cloudflare sends you.
3. Cloudflare may ask you to "add a domain" or to pick a plan. **Skip this.** You do not need a domain. The Workers Free plan is the default, and you do not have to select it.
4. **Do not add a payment card.** Without a card, nothing can cost money.
5. Turn on two-factor authentication: your profile (top right) → **My Profile** → **Authentication**. The account can deploy code to a public URL, so protect it.

### 2.2 Get the `workers.dev` subdomain

1. In the dashboard, open **Workers & Pages** (in some menus: **Compute** → **Workers**).
2. On the first visit, Cloudflare gives your account a `workers.dev` subdomain. You see it on that page as **Your subdomain**.
3. To change it, select **Change** next to the subdomain. Pick a short name, for example your user name. Every Worker in your account uses this subdomain, so pick one you can keep.

If you skip this step, Wrangler asks you to pick a subdomain at the first deployment.

You do not create the Worker or the Durable Objects in the dashboard. The first deployment creates them.

### 2.3 Copy the account ID

1. Open **Workers & Pages**, or the account home page.
2. Find **Account ID** (on the right side, or under the account details). Select the copy icon.
3. Keep the value for Part 2.4. The account ID is not a secret, but keep it with the token.

### 2.4 Create the API token and give it to GitHub

The token lets GitHub Actions deploy without your password.

1. In the dashboard, open your profile (top right) → **My Profile** → **API Tokens**.
2. Select **Create Token**.
3. Find the template **Edit Cloudflare Workers** and select **Use template**.
4. Set the resources:
   - **Account Resources:** Include → your account.
   - **Zone Resources:** Include → All zones from an account → your account. You have no zones (domains), so this gives no extra access.
5. Optional: give the token a clear name, for example `github-actions-r-planning-poker`.
6. Select **Continue to summary**, then **Create Token**.
7. **Copy the token now.** Cloudflare shows it only once. If you lose it, delete it and make a new one.

Add both values to GitHub:

1. Open <https://github.com/emtom/r-planning-poker> → **Settings** → **Secrets and variables** → **Actions**.
2. Select **New repository secret**. Name: `CLOUDFLARE_API_TOKEN`. Value: the token. Save.
3. Select **New repository secret** again. Name: `CLOUDFLARE_ACCOUNT_ID`. Value: the account ID. Save.

The names must be exactly the same, because the deploy workflow uses them. GitHub never shows a secret again after you save it.

### 2.5 Do the first deployment

Do this part when the code of plan steps 1 to 4 is on `main` and the deploy workflow exists. The first deployment from your machine shows you that everything works. After that, GitHub Actions deploys each push.

1. Open a terminal in the project folder and connect Wrangler to your account:

   ```powershell
   pnpm exec wrangler login
   ```

   A browser window opens. Sign in to Cloudflare and select **Allow**. This gives Wrangler access on this machine only. It is separate from the API token.

2. Check the connection:

   ```powershell
   pnpm exec wrangler whoami
   ```

   It shows your email address and your account ID.

3. Deploy:

   ```powershell
   pnpm run deploy
   ```

   Wrangler builds the app, uploads it, creates the `planning-poker` Worker and creates the `RoomObject` namespace. At the end it prints the URL, for example `https://planning-poker.<subdomain>.workers.dev`.

4. Open the URL. If you see an error 523 on the very first visit, wait one or two minutes. A new `workers.dev` address needs a short time to become active.

5. Do the [manual checks](../architecture/server-adapter-plan.md#manual-checks): create a room, open the link on a second device, vote, reveal.

6. Push a small change to `main`. Open the **Actions** tab on GitHub and check that the deploy workflow passes.

You can stay logged in with Wrangler, or log out with `pnpm exec wrangler logout`.

## Part 3: Day-to-day use

### See what the app does

Open **Workers & Pages** → **planning-poker**:

| Tab or page | What it shows                                                         |
| ----------- | --------------------------------------------------------------------- |
| Metrics     | Requests, errors and CPU time                                         |
| Logs        | Messages and errors from the Worker (the plan turns on observability) |
| Deployments | Each deployed version. You can roll back to an older one here.        |
| Settings    | Domains, variables, and **Delete** at the bottom                      |

For live logs in the terminal, run `pnpm exec wrangler tail`.

The Durable Object namespace is in the dashboard under **Durable Objects** (in some menus: **Storage & Databases**). It shows how many objects exist and how much storage they use.

### Check the free limits

The account home page and the Worker metrics show the use of today. The Free plan allows 100,000 requests a day, and the count resets at 00:00 UTC. One planning session of one hour with 10 people uses far less than 100 requests.

If the app passes a limit, requests fail with an error until the next reset. Nothing costs money.

### Stay free

- Do not select **Upgrade** or **Workers Paid**. The paid plan costs money every month.
- Do not add a payment card.
- Do not buy a domain through Cloudflare unless you want one. The `workers.dev` address is free.

### Roll back a bad deployment

Use **Workers & Pages** → **planning-poker** → **Deployments** → choose an older version → **Rollback**. Or run `pnpm exec wrangler rollback`. Then fix the code and push again.

A rollback changes only the code. Rooms in the Durable Objects stay as they are.

### Remove everything

**Workers & Pages** → **planning-poker** → **Settings** → **Delete**, or `pnpm exec wrangler delete`. This deletes the Worker, its Durable Objects and all rooms. You cannot undo it. After that, delete the API token (**My Profile** → **API Tokens**) and the two GitHub secrets.

### Replace the API token

Replace it if it leaks, and once a year as good practice:

1. Create a new token (Part 2.4).
2. Update the `CLOUDFLARE_API_TOKEN` secret on GitHub.
3. Delete the old token in **My Profile** → **API Tokens**.

## Troubleshooting

| Problem                                                       | Cause and fix                                                                                  |
| ------------------------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| The deploy workflow fails with "Authentication error" (10000) | The token is wrong, deleted or has the wrong template. Make a new token and update the secret. |
| The deploy workflow cannot find the account                   | `CLOUDFLARE_ACCOUNT_ID` is missing or wrong. Copy it again from the dashboard.                 |
| Wrangler asks for a subdomain                                 | You skipped Part 2.2. Enter a name, or set it in the dashboard first.                          |
| Error 523 on a new `workers.dev` URL                          | The address is not active yet. Wait one or two minutes.                                        |
| The app loads, but rooms do not sync                          | Open **Logs** or run `wrangler tail`. Check the browser console for WebSocket errors.          |
| Errors after many requests in one day                         | You reached a Free plan limit. Wait for the reset at 00:00 UTC.                                |
| `wrangler login` opens no browser                             | Copy the URL that Wrangler prints into a browser yourself.                                     |

## References

- [Cloudflare sign-up](https://dash.cloudflare.com/sign-up)
- [Workers: get started](https://developers.cloudflare.com/workers/get-started/guide/)
- [`workers.dev` subdomain](https://developers.cloudflare.com/workers/configuration/routing/workers-dev/)
- [Create an API token](https://developers.cloudflare.com/fundamentals/api/get-started/create-token/)
- [Deploy with GitHub Actions](https://developers.cloudflare.com/workers/ci-cd/external-cicd/github-actions/)
- [What are Durable Objects?](https://developers.cloudflare.com/durable-objects/)
- [Durable Objects with WebSockets](https://developers.cloudflare.com/durable-objects/best-practices/websockets/)
- [Durable Objects pricing (Free plan)](https://developers.cloudflare.com/durable-objects/platform/pricing/)
