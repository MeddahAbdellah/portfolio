import fs from "node:fs";
import path from "node:path";
import { defineConfig } from "astro/config";
import react from "@astrojs/react";
import tailwind from "@astrojs/tailwind";

import vercel from "@astrojs/vercel/static";

/**
 * Vercel deploys api/*.js as serverless functions, which `astro dev` does not serve.
 * This dev-only middleware runs those handlers locally with the request helpers
 * Vercel adds (parsed JSON body, status(), json()), so the chat works with
 * `npm run dev`. Variables come from the shell, then .env.local and .env.
 */
function localVercelApi() {
  return {
    name: "local-vercel-api",
    apply: "serve",
    configureServer(server) {
      for (const file of [".env.local", ".env"]) {
        if (fs.existsSync(file)) process.loadEnvFile?.(file);
      }
      server.middlewares.use(async (request, response, next) => {
        const name = request.url?.match(/^\/api\/([\w-]+)\/?(?:\?|$)/)?.[1];
        if (!name || !fs.existsSync(path.join(server.config.root, "api", `${name}.js`))) return next();
        try {
          const { default: handler } = await server.ssrLoadModule(`/api/${name}.js`);
          request.body = await readJsonBody(request);
          response.status = (code) => {
            response.statusCode = code;
            return response;
          };
          response.json = (value) => {
            if (!response.getHeader("Content-Type")) response.setHeader("Content-Type", "application/json; charset=utf-8");
            response.end(JSON.stringify(value));
            return response;
          };
          await handler(request, response);
        } catch (error) {
          server.config.logger.error(`[local api] /api/${name} failed: ${error instanceof Error ? error.stack : error}`);
          if (!response.headersSent) {
            response.statusCode = 500;
            response.end("Local API error");
          } else if (!response.writableEnded) {
            response.end();
          }
        }
      });
    },
  };
}

function readJsonBody(request) {
  if (!/application\/json/.test(request.headers["content-type"] || "")) return Promise.resolve(undefined);
  return new Promise((resolve) => {
    let raw = "";
    request.setEncoding("utf8");
    request.on("data", (chunk) => (raw += chunk));
    request.on("end", () => {
      try {
        resolve(raw ? JSON.parse(raw) : undefined);
      } catch {
        resolve(undefined);
      }
    });
    request.on("error", () => resolve(undefined));
  });
}

// https://astro.build/config
export default defineConfig({
  integrations: [
    react(),
    tailwind({
      applyBaseStyles: false,
    }),
  ],
  output: "static",
  // The dev toolbar docks at the bottom centre, on top of the chat's composer.
  devToolbar: { enabled: false },
  adapter: vercel({
    webAnalytics: {
      enabled: true,
    },
  }),
  vite: {
    plugins: [localVercelApi()],
  },
});
