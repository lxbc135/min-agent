import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

async function writeText(filePath: string, content: string): Promise<void> {
  await mkdir(path.dirname(filePath), { recursive: true });
  await writeFile(filePath, content, "utf8");
}

/**
 * Built-in tool to create a minimal Vue 3 + Vite app with a button that shows "Hello, World!" when clicked.
 * It is faster than letting LLM figure it out from scratch.
 *
 * @param baseDir where to create app
 * @returns a message indicating the location of the created app
 */
export async function createVueHelloWorldApp(baseDir: string): Promise<string> {
  const appDir = path.resolve(baseDir);

  const packageJson = {
    name: "hello-vue-app",
    private: true,
    version: "0.0.0",
    type: "module",
    packageManager: "yarn@1.22.22",
    scripts: {
      dev: "vite",
      build: "vue-tsc -b && vite build",
      preview: "vite preview",
      typecheck: "vue-tsc --noEmit",
    },
    dependencies: {
      vue: "^3.5.13",
    },
    devDependencies: {
      "@vitejs/plugin-vue": "^5.2.1",
      typescript: "^5.8.0",
      vite: "^6.3.0",
      "vue-tsc": "^2.2.0",
    },
  };

  await writeText(
    path.join(appDir, "package.json"),
    `${JSON.stringify(packageJson, null, 2)}\n`,
  );

  await writeText(
    path.join(appDir, "tsconfig.json"),
    JSON.stringify(
      {
        compilerOptions: {
          target: "ES2020",
          useDefineForClassFields: true,
          module: "ESNext",
          moduleResolution: "Bundler",
          strict: true,
          jsx: "preserve",
          resolveJsonModule: true,
          isolatedModules: true,
          esModuleInterop: true,
          lib: ["ES2020", "DOM", "DOM.Iterable"],
          types: ["vite/client"],
        },
        include: ["src/**/*.ts", "src/**/*.d.ts", "src/**/*.tsx", "src/**/*.vue"],
      },
      null,
      2,
    ) + "\n",
  );

  await writeText(
    path.join(appDir, "vite.config.ts"),
    `import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";

export default defineConfig({
  plugins: [vue()],
});
`,
  );

  await writeText(
    path.join(appDir, "index.html"),
    `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Hello Vue</title>
  </head>
  <body>
    <div id="app"></div>
    <script type="module" src="/src/main.ts"></script>
  </body>
</html>
`,
  );

  await writeText(
    path.join(appDir, "src", "main.ts"),
    `import { createApp } from "vue";
import App from "./App.vue";

createApp(App).mount("#app");
`,
  );

  await writeText(
    path.join(appDir, "src", "App.vue"),
    `<script setup lang="ts">
import { ref } from "vue";

const message = ref("");

function showMessage(): void {
  message.value = "Hello, World!";
}
</script>

<template>
  <main class="container">
    <button class="hello-btn" @click="showMessage">Show Greeting</button>
    <p v-if="message" class="message">{{ message }}</p>
  </main>
</template>

<style scoped>
.container {
  min-height: 100vh;
  display: grid;
  place-items: center;
  align-content: center;
  gap: 12px;
  font-family: "Segoe UI", Tahoma, Geneva, Verdana, sans-serif;
}

.hello-btn {
  padding: 0.65rem 1rem;
  font-size: 1rem;
  border-radius: 8px;
  border: 1px solid #1f2937;
  background: #111827;
  color: #ffffff;
  cursor: pointer;
}

.message {
  margin: 0;
  font-size: 1.1rem;
}
</style>
`,
  );

  return `Created Vue app at ${appDir}`;
}
