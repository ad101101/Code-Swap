<h1 align="center">Code Swap</h1>

<p align="center">
  <a href="https://ad101101.github.io/Code-Swap/">
    <img src="https://img.shields.io/badge/%E2%96%B6%20Open%20Code%20Swap-ffd43b?style=for-the-badge&labelColor=3776ab" alt="Open Code Swap" height="48">
  </a>
</p>

<p align="center">
  <a href="https://ad101101.github.io/Code-Swap/">
    <img src="CodeSwap%20screenshot.png" alt="Code Swap website: click to open" width="100%">
  </a>
</p>

<p align="center"><b>Click the picture or the button to open the website.</b></p>

---

## What is Code Swap?

**Code Swap** is a free website that translates code from one programming language to another using AI. Paste in your code, choose the language you want, and Code Swap rewrites it so it does the same thing in the new language. For example, it can turn a Python program into JavaScript, Java, C++, and more.

It's built for students and beginners. You can learn a new language by comparing your own code side by side with its translation, or move a project to the language your class or team uses.

Besides converting, you can ask the AI to **make your code better**: add comments, fix bugs, make it faster or easier to read, or anything else you type in.

## Features

- **Convert between languages**: Python, JavaScript, TypeScript, Java, C, C++, C#, Go, Rust, Swift, Kotlin, Ruby, PHP, Lua, Dart, R, full HTML web pages, and any other language you type in
- **Automatic language detection**: no need to say what language your code is in
- **Side-by-side view**: your code on the left, the converted code on the right
- **Improve with AI**: describe what you want changed, or use one-click buttons like *Fix any bugs* and *Add comments*
- **Explanations**: a short note after each result says what changed
- **Run it in your browser**: Python, JavaScript and HTML results can run right on the page
- **Keep going**: send the result back to "Your code" to convert or improve it again
- **Works on phones**: the layout stacks neatly on small screens

## How to use it

1. Open **[Code Swap](https://ad101101.github.io/Code-Swap/)**.
2. Paste your code into **Your code**.
3. Pick the **From** language (or leave it on *Detect automatically*) and the **To** language.
4. Click **Convert code**. The new code appears on the right as the AI writes it.
5. Optional: type how you want the code improved in **Ask AI to make it better** and click **Make it better**.
6. Click **Copy converted code**, or **Run it** for Python, JavaScript or HTML.

## How the AI works

Visitors don't need an API key. The AI runs on **Google Gemini** through a small proxy (a Cloudflare Worker, in the [`worker/`](worker) folder):

```
Code Swap page  →  Cloudflare Worker (holds the secret key + rate limits)  →  Gemini
```

- The Gemini API key lives only as a secret on Cloudflare, never in the website's code.
- The proxy only answers requests coming from the Code Swap website.
- **Rate limits:** each visitor gets **5 AI requests per minute**, and the whole site is capped at **15 per minute**, so the free Gemini quota can't be used up by one person. If someone hits a limit, the site tells them to wait a minute.
- Code longer than about 30,000 characters is turned away.

You can change the limits in [`worker/wrangler.toml`](worker/wrangler.toml) (the period can only be 10 or 60 seconds). The same file sets `THINKING_LEVEL`, which controls how long Gemini thinks before it starts writing: `minimal` is fastest, `high` is slowest but smartest. It's set to `low` because code conversion is quick work.

### Setting up the proxy (one time, for the site owner)

1. **Gemini key:** create one at [Google AI Studio](https://aistudio.google.com/apikey). Leave billing off on that Google project so a leaked key can't cost money.
2. **Cloudflare:** sign up for a free account at [cloudflare.com](https://dash.cloudflare.com/sign-up). Copy your **Account ID** (shown on the Workers & Pages page), then create an **API token** with the *Edit Cloudflare Workers* template. Also open **Workers & Pages** once and pick your free `workers.dev` subdomain (the deploy fails until you have one).
3. **GitHub secrets:** in this repo go to **Settings → Secrets and variables → Actions → New repository secret** and add:
   - `GEMINI_API_KEY`
   - `CLOUDFLARE_API_TOKEN`
   - `CLOUDFLARE_ACCOUNT_ID`
4. **Deploy:** go to **Actions → Deploy AI proxy → Run workflow**. After that it redeploys automatically whenever anything in `worker/` changes.
5. **Connect the site:** the workflow log shows the Worker's address. Put it in `AI_PROXY_URL` near the top of the script in `index.html` and commit.

Code Swap's proxy is live at `https://code-swap-ai.codeswap.workers.dev`.

Never paste the Gemini key into `index.html` or any file in the repo. If a key ever gets committed, delete it in AI Studio and make a new one.

Running code in the browser works without the AI.

## Built with

- HTML, CSS and JavaScript in a single page, hosted on GitHub Pages
- [Google Gemini](https://ai.google.dev) for converting and improving code
- [Cloudflare Workers](https://workers.cloudflare.com) for the AI proxy and rate limiting
- [Pyodide](https://pyodide.org) for running Python in the browser

## Author

Made by **Aditya Srivastava**. Released under the [MIT License](LICENSE).
