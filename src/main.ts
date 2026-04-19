#!/usr/bin/env node

import path from "node:path";
import process from "node:process";
import readline from "node:readline/promises";

import { runAgent } from "./agent.js";

function printBanner(workspaceRoot: string): void {
  process.stdout.write("\n");
  process.stdout.write("========================================\n");
  process.stdout.write(" Minimal ReAct Coding Agent (REPL)\n");
  process.stdout.write("========================================\n");
  process.stdout.write(` Workspace: ${path.resolve(workspaceRoot)}\n`);
  process.stdout.write("\n");
  process.stdout.write("Commands:\n");
  process.stdout.write("  /help  Show help\n");
  process.stdout.write("  /exit  Quit\n");
  process.stdout.write("\n");
  process.stdout.write("Type a prompt to run the agent.\n");
  process.stdout.write("\n");
}

async function runOnce(goal: string, workspaceRoot: string): Promise<void> {
  const result = await runAgent(goal, workspaceRoot);
  process.stdout.write(`agent> ${result}\n\n`);
}

async function runRepl(workspaceRoot: string): Promise<void> {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  printBanner(workspaceRoot);
  rl.setPrompt("you> ");

  try {
    rl.prompt();

    for await (const line of rl) {
      const input = line.trim();

      if (!input) {
        rl.prompt();
        continue;
      }

      if (input === "/exit" || input === "exit" || input === "quit") {
        process.stdout.write("Bye.\n");
        return;
      }

      if (input === "/help") {
        process.stdout.write("\n");
        process.stdout.write("Ask anything in natural language.\n");
        process.stdout.write("Example:\n");
        process.stdout.write(
          '  Create a Vue app in ./generated/hello-vue with a button that shows Hello, World!\n',
        );
        process.stdout.write("\n");
        rl.prompt();
        continue;
      }

      process.stdout.write("agent> working...\n");

      try {
        await runOnce(input, workspaceRoot);
      } catch (error) {
        process.stderr.write(
          `agent> error: ${error instanceof Error ? error.message : String(error)}\n\n`,
        );
      }

      rl.prompt();
    }
  } finally {
    rl.close();
  }
}

async function main(): Promise<void> {
  const workspaceRoot = process.cwd();
  const cliGoal = process.argv.slice(2).join(" ").trim();

  try {
    if (cliGoal) {
      await runOnce(cliGoal, workspaceRoot);
      return;
    }

    await runRepl(workspaceRoot);
  } catch (error) {
    process.stderr.write(
      `Agent failed: ${error instanceof Error ? error.message : String(error)}\n`,
    );
    process.exitCode = 1;
  }
}

void main();
