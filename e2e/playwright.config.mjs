import { defineConfig } from "@playwright/test";

const ENV_ON = {
    DEFAULT_PORT: "3456",
    GAMES_ENABLED: "true",
    CUSTOMIZE_ENABLED: "true",
    RETRO_ENABLED: "true",
};
const ENV_OFF = {
    DEFAULT_PORT: "3457",
    GAMES_ENABLED: "false",
    CUSTOMIZE_ENABLED: "false",
    RETRO_ENABLED: "false",
};

export default defineConfig({
    testDir: "./spec",
    reporter: "line",
    fullyParallel: true,
    timeout: 30000,
    expect: { timeout: 5000 },
    use: {
        baseURL: "http://127.0.0.1:3456",
        viewport: { width: 1280, height: 860 },
        reducedMotion: "no-preference",
        channel: "chrome",
        trace: "retain-on-failure",
        screenshot: "only-on-failure",
    },
    webServer: [
        {
            command: "node src/server.js",
            url: "http://127.0.0.1:3456/",
            cwd: "..",
            env: ENV_ON,
            reuseExistingServer: true,
        },
        {
            command: "node src/server.js",
            url: "http://127.0.0.1:3457/",
            cwd: "..",
            env: ENV_OFF,
            reuseExistingServer: true,
        },
    ],
});
