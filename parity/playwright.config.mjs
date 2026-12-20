import { defineConfig } from "@playwright/test";

export default defineConfig({
    testDir: "./spec",
    reporter: "list",
    use: {
        viewport: { width: 1280, height: 800 },
        deviceScaleFactor: 1,
        colorScheme: "light",
        reducedMotion: "reduce",
        channel: "chrome",
        launchOptions: {
            args: ["--force-device-scale-factor=1", "--disable-lcd-text"],
        },
    },
});
