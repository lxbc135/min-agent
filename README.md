# Minimal ReAct Coding Agent (TypeScript + Vite + Yarn)

This project is a minimal coding agent with a ReAct loop.

- Default LLM: `anthropic/claude-sonnet-4.5` on OpenRouter
- Optional provider: OpenAI API
- Built-in skill: creates a Vue + TypeScript + Vite + Yarn app with a button that reveals `Hello, World!`

## Install

```bash
yarn install
```

## Configure

Copy `.env.example` to `.env` and set one provider.

## Run (REPL/TUI)

```bash
yarn dev
```

Then type prompts in the REPL.

Example prompt to run scaffolding explicitly:

```text
Create a Vue app in ./generated/hello-vue with a button that reveals Hello, World!
```

You can still run one-shot mode with CLI args:

```bash
yarn dev "Create a Vue app in ./generated/hello-vue"
```

The skill action creates:

- `generated/hello-vue/package.json`
- `generated/hello-vue/vite.config.ts`
- `generated/hello-vue/tsconfig.json`
- `generated/hello-vue/index.html`
- `generated/hello-vue/src/main.ts`
- `generated/hello-vue/src/App.vue`

Then run the generated app:

```bash
cd generated/hello-vue
yarn install
yarn dev
```
