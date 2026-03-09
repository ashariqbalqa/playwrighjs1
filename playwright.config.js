const path = require('path');
import * as dotenv from 'dotenv';

const { defineConfig, devices } = require('@playwright/test');
const { BrowserUtility } = require('./utilities/browserUtility');

// Load .env from project root with override to prevent system env conflicts
const projectRoot = path.resolve(__dirname);
require('dotenv').config({
    path: path.join(projectRoot, '.env'),
    override: true
});

// Pick environment (default: qa2) and tester-specific config
const tester = process.env.TESTER;
const envName = process.env.ENV || 'prod2';
const envPath = tester
    ? path.join(projectRoot, `Environment/${tester}/.env.${envName}`)
    : path.join(projectRoot, `.env.${envName}`);

require('dotenv').config({
    path: envPath,
    override: true
});

// Determine headless mode (default: false for better debugging)
const isHeadless = process.env.HEADLESS === 'true';

// Workers configuration (1 = sequential, undefined = parallel based on CPU cores)
const workers = process.env.WORKERS ? parseInt(process.env.WORKERS) : 1;

// Print configuration only once (in main process, not in worker processes)
if (process.env.TEST_WORKER_INDEX === undefined) {
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('🎭 Playwright Test Configuration');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log(`🌍 Environment: ${envName}`);
    console.log(`👤 Tester: ${tester || 'default'}`);
    console.log(`🌐 Base URL: ${process.env.BASE_URL || 'NOT SET'}`);
    console.log(`🖥️  Browser Mode: ${isHeadless ? '🔲 HEADLESS' : '🖥️  HEADED (Maximized)'}`);
    console.log(`⚙️  Workers: ${workers} (${workers === 1 ? 'Sequential' : 'Parallel'})`);
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
}

// Get browser configurations from utility
const launchOptions = BrowserUtility.getChromeLaunchOptions(isHeadless);

module.exports = defineConfig({
  testDir: './tests',

  // Timeout configuration
  timeout: 120 * 1000, //  3 minutes per test
  expect: {
    timeout: 10 * 1000 // 10 seconds for assertions
  },

  // Retry configuration
  retries: process.env.CI ? 2 : 0, // Retry on CI, no retry locally

  // Workers (parallel execution)
  workers: workers,

  // Fully parallel execution within file
  fullyParallel: false,
  // Keep test artifacts
   preserveOutput: 'always',

  // ✅ Reporters: HTML + Allure + List
  reporter: [
    ['html', {
      open: 'never',
      outputFolder: 'playwright-report'
    }],
    ['allure-playwright', {
      outputFolder: 'allure-results'
    }],
    ['list'] // Console output during test run
  ],

  // Global test configuration
  use: {
    // Base URL
    baseURL: process.env.BASE_URL,

    // Capture options for debugging
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    trace: 'on-first-retry',

    // Timeouts
    navigationTimeout: 30 * 1000,
    actionTimeout: 10 * 1000,

    // Ignore HTTPS errors (useful for local/dev environments)
    ignoreHTTPSErrors: true,
  },


  projects: [
    {
      name: 'chromium',
      use: {
        // Use Chrome browser (not Chromium)
        channel: 'chrome',

        // No fixed viewport - browser maximizes
        viewport: null,

        // Custom user agent (mimics real Chrome, not Chromium)
        userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',

        // Browser launch options from BrowserUtility
        launchOptions: {
          ...launchOptions,

          // Signal handlers (prevent premature browser closure)
          handleSIGINT: false,
          handleSIGTERM: false,
          handleSIGHUP: false,

          // Headless mode
          headless: isHeadless,
        },
      }
    },

    // Uncomment for multi-browser testing
    // {
    //   name: 'firefox',
    //   use: {
    //     ...devices['Desktop Firefox'],
    //     launchOptions: {
    //       headless: isHeadless
    //     }
    //   }
    // },
    // {
    //   name: 'webkit',
    //   use: {
    //     ...devices['Desktop Safari'],
    //     launchOptions: {
    //       headless: isHeadless
    //     }
    //   }
    // }
  ]
});
