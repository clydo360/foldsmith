# Foldsmith

[Try Hueform](https://clydo360.github.io/foldsmith/hueform/) · [Live examples](https://clydo360.github.io/foldsmith/#example)
A web design skill for coding agents. Foldsmith starts from a visitor's decision and turns the detail that matters into the page's main visual or interaction. It covers responsive marketing sites, portfolios, editorial layouts and product launches.

## Install

From your project with Node.js and npm available, run

```sh
npx skills add clydo360/foldsmith
```

Choose your agent and scope when prompted. For a specific project target use one of these commands.

```sh
npx skills add clydo360/foldsmith -a codex
npx skills add clydo360/foldsmith -a claude-code
npx skills add clydo360/foldsmith -a cursor
```

See [Skills CLI](https://github.com/vercel-labs/skills) for other targets including Gemini CLI, GitHub Copilot and Windsurf. For a downloaded or unpublished copy, run `npx skills add "/absolute/path/to/foldsmith"` from your destination project. For manual installation copy the entire [foldsmith directory](skills/foldsmith) into your agent's skills directory.

## Use it

Start a new session. In Codex mention `$foldsmith`, in Claude Code try `/foldsmith`, or name Foldsmith in your brief.

> Use Foldsmith to redesign our audio plugin page. Let musicians hear the same passage before and after processing using our supplied clips. Keep the checkout flow and verify the controls on a phone.

> Use Foldsmith to critique our architecture portfolio. Which project detail should lead the homepage? Explain the tradeoffs between two layouts before editing anything.

## What to expect

The agent considers two arrangements, chooses one based on the visitor's question, builds within the existing stack and checks the result when browser tools are available. The [design studies](skills/foldsmith/references/studies.md) illustrate how the same method leads to different layouts. No runtime, external service or Webflow account is required by the skill.

## Preview and maintain

Open [docs/index.html](docs/index.html) directly or serve the docs folder with `python3 -m http.server 8041 --directory docs`. The static site can be hosted from main at /docs on GitHub Pages. Update the GitHub slug in the page and README if publishing under another name.

Run `npx skills add . --list` from the repository to check discovery. For an installation test, run the local-path command in a disposable project with `-a codex claude-code --copy -y`. Check that both the skill and references arrive. Test the prompts above with real project assets before comparing agent output.
