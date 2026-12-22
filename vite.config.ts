import { defineConfig, loadEnv } from "vite";
import run from "./api/run";
export default defineConfig(({ mode }) => {
  Object.assign(process.env, loadEnv(mode, process.cwd(), "GEMINI_"));
  return {
    plugins: [
      {
        name: "run",
        configureServer(server) {
          server.middlewares.use("/api/run", run);
        },
        configurePreviewServer(server) {
          server.middlewares.use("/api/run", run);
        },
      },
    ],
  };
});
