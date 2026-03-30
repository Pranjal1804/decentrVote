import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
    plugins: [react()],
    resolve: {
        alias: {
            "@": "/src",
        },
    },
    define: {
        // Required for some Web3 libraries
        global: "globalThis",
    },
    optimizeDeps: {
        exclude: ["snarkjs"],
    },
    server: {
        port: 5173,
        open: true,
    },
});
