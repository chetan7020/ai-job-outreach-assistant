# AI Job Outreach Assistant

A local-first TypeScript dashboard for targeted job outreach. Import a list of prospective hiring contacts, prioritize relevant profiles, prepare editable connection notes and messages, and track replies and follow-ups. No LinkedIn credentials, scraping or automated sending.

## Quick start

Requires Node.js 20+ and npm. From this folder:

```sh
npm install
npm run build
npm start
```

Open http://127.0.0.1:4173 in a browser on the same computer. The ZIP also contains the precompiled browser JavaScript so you can run `node server.mjs` directly if Node.js is already installed.

1. Expand **My profile & skills** and enter your accurate experience, target role and relevant skills.
2. Import a CSV (e.g. your 200-contact leads file). The dashboard accepts the original column names and exported tracker format. Sample headers: `Name,Company,Role,Relevance,Evidence,URL,Priority,Email`.
3. Filter by status or sort by priority, keyword overlap or follow-up date. Keyword overlap is a simple relevance heuristic, not a hiring probability. The imported hiring evidence is unverified until you check it yourself.
4. Select a lead. Review the source and profile. For search-only links, identify and verify the person before contacting them.
5. Choose a draft, edit it, copy it and send it manually on LinkedIn. For a verified professional email address, **Open Gmail draft** opens a compose window; it does not send email.
6. Mark the actual outreach status and follow-up date after acting. Export the tracker periodically.

## Optional AI generation

Templates work offline without any API key or subscription. To enable the optional AI button, configure an OpenAI-compatible chat-completions endpoint (including `/v1` if required by your provider), model and optional API key. For example, with a compatible local model already running, in Windows PowerShell:

```powershell
$env:AI_BASE_URL="http://127.0.0.1:11434/v1"
$env:AI_MODEL="your-installed-model"
npm start
```

For a hosted provider, use its documented base URL and model identifier and set `AI_API_KEY` in your terminal environment. Provider fees and data-handling policies may apply. Never commit keys. The API key remains on the Node server. AI requests happen only after clicking Generate with AI and confirming the profile and lead information can be sent to the configured provider. The optional provider integration has not been tested against a live model. Treat generated text as an editable draft, not verified information.

## Architecture

```text
CSV or manual lead -> browser import/dedup -> localStorage
                                     |-> priority / skill overlap
                                     |-> editable message templates
                                     |-> optional Node AI endpoint -> configured provider
                                     |-> manual LinkedIn / Gmail compose
                                     |-> manual status and follow-up -> CSV export
```

- `src/core.ts`: CSV import/export, URL validation, matching, templates, Gmail compose URLs.
- `src/app.ts`: dashboard, persistence, filtering, editing and outreach workflow.
- `server.mjs`: loopback-only static server and optional AI draft API.
- `tests/core.test.mjs`: automated core tests.

Run `npm test` to compile TypeScript and execute tests.

## Privacy and limitations

Data is stored in the current browser's localStorage. There is no cloud sync or encrypted contact database; avoid shared browser profiles. Export before clearing browser data. The server listens on loopback only, not the public internet. The app does not discover new profiles automatically, verify hiring, send invitations or messages, read replies, schedule notifications, or attach CVs. Status and follow-up tracking are manual. Do not upload real contact lists or personal CVs to a public repository. No live API key is included. Use verified, relevant contacts and respect each platform's rules and recipient preferences.

## Publish to GitHub

Create an empty repository named `ai-job-outreach-assistant` in your GitHub account (without initializing a README if using the following commands). In this project folder run:

```sh
git init -b main
git add .
git commit -m "Initial AI job outreach assistant"
git remote add origin https://github.com/YOUR_USERNAME/ai-job-outreach-assistant.git
git push -u origin main
```

The `.gitignore` excludes real CSV, spreadsheet and PDF files, local settings, and compiled JS. Rebuild using `npm run build` after cloning. This project is a standalone MVP; it does not yet integrate with a job-search MCP server.
