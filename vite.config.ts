import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import tsconfigPaths from "vite-tsconfig-paths";
import { ViteImageOptimizer } from "vite-plugin-image-optimizer";
import { setupPlugins } from "@responsive-image/vite-plugin";
import { inspect } from "node:util";

export default defineConfig({
  plugins: [
    react(),
    tsconfigPaths(),
    setupPlugins({
      cache: true,
      lqip: { type: "thumbhash" },
      include: /^[^?]+\.(jpg|jpeg|png)\?.*responsive.*$/,
      w: [320, 640, 768, 1024, 1280, 1920],
      format: ["original", "avif", "webp"],
    }),
    ViteImageOptimizer({
      cache: true,
      cacheLocation: ".build/image-cache",
      png: { quality: 80 },
      jpeg: { quality: 75 },
      jpg: { quality: 75 },
      webp: { quality: 80, lossless: false },
      avif: { quality: 70, lossless: false },
      svg: {
        plugins: [{ name: "removeViewBox" }, { name: "sortAttrs" }],
      },
    }),
  ],
  build: {
    outDir: "dist",
    sourcemap: true,
    rollupOptions: {
      onwarn(warning, warn) {
        //console.log(inspect(warning, { depth: 5, colors: true }))
        // Suppress ResponsiveImage sourcemap warnings
        if (
          warning.code === "SOURCEMAP_BROKEN" &&
          warning.plugin !== undefined &&
          warning.plugin.startsWith("responsive-image/")
        ) {
          return;
        }
        warn(warning);
      },
      output: {
        hashCharacters: "base36",
        chunkFileNames: "lib/[hash].js",
        entryFileNames: "lib/[hash].js",
        assetFileNames(chunkInfo) {
          if (chunkInfo.names.some((x) => x.endsWith(".css"))) {
            return "lib/[hash].[ext]";
          }
          if (
            chunkInfo.names.some(
              (x) => x.endsWith(".jpg") || x.endsWith(".jpeg"),
            )
          ) {
            // rename jpeg files
            return "lib/[hash].jpeg";
          }
          return "lib/[hash].[ext]";
        },

        manualChunks: {
          "react-vendor": ["react", "react-dom"],
          "router-vendor": ["@tanstack/react-router"],
          "ui-vendor": [
            "@radix-ui/react-dialog",
            "@radix-ui/react-dropdown-menu",
            "@radix-ui/react-select",
            "@radix-ui/react-tabs",
            "@radix-ui/react-avatar",
            "@radix-ui/react-label",
            "@radix-ui/react-slot",
          ],
          "form-vendor": ["react-hook-form", "@hookform/resolvers", "zod"],
          "chart-vendor": ["recharts"],
          "utils-vendor": [
            "date-fns",
            "clsx",
            "tailwind-merge",
            "class-variance-authority",
          ],
        },
      },
    },
  },
  server: {
    port: 3000,
    proxy: {
      "/api": {
        target: "http://localhost:8787",
        changeOrigin: true,
      },
      "/graphql": {
        target: "https://app.maleebeach.com",
        changeOrigin: true,
        secure: true,
        ws: true, // Enable WebSocket proxying for subscriptions
      },
    },
  },
  preview: {
    port: 3000,
  },
});
