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
- **Colored code**: keywords, strings, comments and numbers are highlighted in both boxes, even while the AI is writing
- **Missed-step hints**: if you click *Convert code* without picking a language or adding code, the box you skipped gets a glowing green outline until you fill it in
- **Example code**: one-click examples under *Your code* (FizzBuzz, a grade calculator, a shopping list, a Pygame game and a Java class) so you can try Code Swap right away
- **Recent conversions**: click *Recent* (the number shows how many are saved) to bring back any of your last 10 conversions, even after a refresh. They're saved only in your own browser
- **Feedback button**: at the bottom of the page, visitors can rate Code Swap and send ideas or bug reports (no account needed). Feedback is saved privately for the site owner
- **Import and export files**: click *Import file* or drag a code file onto *Your code* (the language is picked from the file ending), and click *Export file* to download the converted code with the right ending, like `.py` or `.java`
- **Explain each line**: when a conversion finishes, Code Swap asks if you want the AI to explain the new code. Click *Explain each line* to see why every line is there, which line of your code it came from, and what's different in the new language
- **Light and dark mode**: pick Auto (matches your device), Light or Dark at the top of the page; your choice is remembered
- **Improve with AI**: describe what you want changed, or use one-click buttons like *Fix any bugs* and *Add comments*
- **Explanations**: a short note after each result says what changed
- **Run it in your browser**: press *▶ Run my code* under your code, or *Run it* when Code Swap asks "Want to see how your code runs?" after a conversion. The output opens in a pop-up window you can close. Works for Python, JavaScript and HTML, and **Pygame games** too: they play right in the window with your keyboard and mouse, no changes to your code needed
- **Keep going**: send the result back to "Your code" to convert or improve it again
- **Works on phones**: the layout stacks neatly on small screens

## How to use it

1. Open **[Code Swap](https://ad101101.github.io/Code-Swap/)**.
2. Paste your code into **Your code**.
3. Pick the **From** language (or leave it on *Detect automatically*) and the **To** language.
4. Click **Convert code**. The new code appears on the right as the AI writes it.
5. Optional: type how you want the code improved in **Ask AI to make it better** and click **Make it better**.
6. Click **Copy converted code**, or **Run it** to see Python, JavaScript or HTML code run in a pop-up window.

## How the AI works

Visitors don't need an API key. The AI runs on **Google Gemini** through a small proxy (a Cloudflare Worker, in the [`worker/`](worker) folder):

```
Code Swap page  →  Cloudflare Worker (holds the secret key + rate limits)  →  Gemini
```

- The Gemini API key lives only as a secret on Cloudflare, never in the website's code.
- The proxy only answers requests coming from the Code Swap website.
- **Rate limits:** each visitor gets **5 AI requests per minute**, and the whole site is capped at **15 per minute**, so the free Gemini quota can't be used up by one person. If someone hits a limit, the site tells them to wait a minute.
- Code longer than about 30,000 characters is turned away.
- If Google says Gemini is busy, the proxy waits a moment and tries again, then switches to a lighter Gemini model.
- **Security checks** run on every change and every day: a scan for leaked keys, GitHub's CodeQL code scan, and checks that the proxy's site lock, rate limits and sandboxed previews are still in place.

## Built with

- HTML, CSS and JavaScript in a single page, hosted on GitHub Pages
- [Google Gemini](https://ai.google.dev) for converting and improving code
- [Cloudflare Workers](https://workers.cloudflare.com) for the AI proxy and rate limiting
- [Cloudflare Web Analytics](https://www.cloudflare.com/web-analytics/) for private, cookie-free visitor counts
- [Pyodide](https://pyodide.org) for running Python in the browser
- [highlight.js](https://highlightjs.org) for syntax highlighting

## Author

Made by **Aditya Srivastava**. Released under the [MIT License](LICENSE).
