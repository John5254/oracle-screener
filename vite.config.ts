
import { defineConfig } from "@lovable.dev/vite-tanstack-config";

export default defineConfig({
  tanstackStart: {
    server: { entry: "server" },
  },

  nitro: {
    preset: process.env.VERCEL ? "vercel" : undefined,

    traceDeps: [
      "firebase-admin*",
      "@google-cloud/firestore*",
      "google-gax*",
      "@opentelemetry/api*",
    ],
  },
});

