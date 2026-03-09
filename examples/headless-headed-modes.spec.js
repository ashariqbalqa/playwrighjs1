/**
 * Headless vs Headed Mode Examples
 * Demonstrates how to run tests in both headless and headed modes
 */

const { test, expect } = require('@playwright/test');
const { BrowserUtility } = require('../utilities/browserUtility');

// ============================================================================
// AUTOMATIC MODE - Uses environment variable or config default
// ============================================================================

test.describe('Automatic Mode (from config/env)', () => {
  test('Test runs in mode specified by HEADLESS env variable', async ({ page }) => {
    // This test will run in whatever mode is set in:
    // 1. HEADLESS environment variable, OR
    // 2. playwright.config.js default
    
    await page.goto('https://example.com');
    
    console.log('✅ Running in automatic mode');
    console.log('   Check your terminal/browser to see if headed/headless');
    
    expect(await page.title()).toBeTruthy();
  });
});

// ============================================================================
// HEADLESS MODE - Forced headless (no browser UI)
// ============================================================================

test.describe('Headless Mode (no UI)', () => {
  test('Force headless mode - faster, for CI/CD', async () => {
    const { browser, context, page } = await BrowserUtility.setupHeadless();
    
    try {
      await page.goto('https://example.com');
      
      console.log('✅ Running in HEADLESS mode');
      console.log('   - No browser UI visible');
      console.log('   - Faster execution');
      console.log('   - Perfect for CI/CD pipelines');
      
      const title = await page.title();
      expect(title).toBeTruthy();
      
      console.log(`   Page title: ${title}`);
      
    } finally {
      await BrowserUtility.closeBrowser(browser);
    }
  });

  test('Multiple headless browsers in parallel', async () => {
    const setup1 = BrowserUtility.setupHeadless();
    const setup2 = BrowserUtility.setupHeadless();
    
    const [session1, session2] = await Promise.all([setup1, setup2]);
    
    try {
      await Promise.all([
        session1.page.goto('https://example.com'),
        session2.page.goto('https://www.iana.org/domains/reserved')
      ]);
      
      console.log('✅ Multiple headless browsers running in parallel');
      console.log(`   Browser 1: ${session1.page.url()}`);
      console.log(`   Browser 2: ${session2.page.url()}`);
      
      expect(session1.page.url()).toContain('example.com');
      expect(session2.page.url()).toContain('iana.org');
      
    } finally {
      await Promise.all([
        BrowserUtility.closeBrowser(session1.browser),
        BrowserUtility.closeBrowser(session2.browser)
      ]);
    }
  });
});

// ============================================================================
// HEADED MODE - Forced headed (browser UI visible)
// ============================================================================

test.describe('Headed Mode (with UI)', () => {
  test('Force headed mode - see browser in action', async () => {
    const { browser, context, page } = await BrowserUtility.setupHeaded();
    
    try {
      await page.goto('https://example.com');
      
      console.log('✅ Running in HEADED mode');
      console.log('   - Browser UI is visible');
      console.log('   - Watch the test execute');
      console.log('   - Great for debugging');
      
      await page.waitForTimeout(2000); // Pause to see the browser
      
      const title = await page.title();
      expect(title).toBeTruthy();
      
      console.log(`   Page title: ${title}`);
      
    } finally {
      await BrowserUtility.closeBrowser(browser);
    }
  });

  test('Headed mode with slow motion', async () => {
    // Set slow motion via environment or directly
    process.env.SLOW_MO = '500'; // 500ms delay between actions
    
    const { browser, context, page } = await BrowserUtility.setupHeaded();
    
    try {
      await page.goto('https://example.com');
      
      console.log('✅ Running in HEADED mode with SLOW MOTION');
      console.log('   - 500ms delay between actions');
      console.log('   - Watch each step carefully');
      
      await page.waitForTimeout(1000);
      
      // Slow motion makes these actions visible
      const heading = page.locator('h1').first();
      await heading.scrollIntoViewIfNeeded();
      await page.waitForTimeout(1000);
      
      console.log('   - Scrolled to heading');
      
    } finally {
      delete process.env.SLOW_MO;
      await BrowserUtility.closeBrowser(browser);
    }
  });
});

// ============================================================================
// COMPARISON - Switch between modes dynamically
// ============================================================================

test.describe('Dynamic Mode Switching', () => {
  test('Run same test in both modes', async () => {
    console.log('\n' + '='.repeat(60));
    console.log('COMPARING HEADLESS vs HEADED MODES');
    console.log('='.repeat(60));
    
    // Test in headless
    console.log('\n📦 Running in HEADLESS mode...');
    const headlessStart = Date.now();
    const { browser: hlessBrowser, page: hlessPage } = await BrowserUtility.setupHeadless();
    await hlessPage.goto('https://example.com');
    const headlessTitle = await hlessPage.title();
    const headlessTime = Date.now() - headlessStart;
    await BrowserUtility.closeBrowser(hlessBrowser);
    
    // Test in headed
    console.log('\n🖥️  Running in HEADED mode...');
    const headedStart = Date.now();
    const { browser: headBrowser, page: headPage } = await BrowserUtility.setupHeaded();
    await headPage.goto('https://example.com');
    const headedTitle = await headPage.title();
    const headedTime = Date.now() - headedStart;
    await BrowserUtility.closeBrowser(headBrowser);
    
    // Results
    console.log('\n📊 RESULTS:');
    console.log(`   Headless: ${headlessTime}ms - ${headlessTitle}`);
    console.log(`   Headed:   ${headedTime}ms - ${headedTitle}`);
    console.log(`   Speed difference: ${Math.abs(headlessTime - headedTime)}ms`);
    console.log(`   Headless is ${headlessTime < headedTime ? 'FASTER ⚡' : 'slower'}`);
    console.log('='.repeat(60) + '\n');
    
    expect(headlessTitle).toBe(headedTitle);
  });
});

// ============================================================================
// USING PLAYWRIGHT CONFIG MODE
// ============================================================================

test.describe('Using Config Mode', () => {
  test('This respects playwright.config.js headless setting', async ({ page }) => {
    // This uses whatever is configured in playwright.config.js
    // Which reads from HEADLESS environment variable
    
    await page.goto('https://example.com');
    
    const isHeadlessFromEnv = process.env.HEADLESS === 'true';
    
    console.log('✅ Using Playwright config mode');
    console.log(`   HEADLESS env variable: ${process.env.HEADLESS || 'not set (defaults to headed)'}`);
    console.log(`   Running in: ${isHeadlessFromEnv ? 'HEADLESS 📦' : 'HEADED 🖥️'} mode`);
    
    expect(await page.title()).toBeTruthy();
  });
});

// ============================================================================
// PRACTICAL EXAMPLES
// ============================================================================

test.describe('Practical Use Cases', () => {
  test('Debugging - Use headed mode to watch', async () => {
    // When debugging, you want to SEE what's happening
    const { browser, page } = await BrowserUtility.setupHeaded();
    
    try {
      console.log('🔍 DEBUGGING MODE - Watch the browser!');
      
      await page.goto('https://example.com');
      await page.waitForTimeout(1000);
      
      // Check if an element exists
      const h1 = page.locator('h1').first();
      const isVisible = await h1.isVisible();
      
      console.log(`   H1 element visible: ${isVisible ? '✅' : '❌'}`);
      
      if (isVisible) {
        const text = await h1.textContent();
        console.log(`   H1 text: "${text}"`);
      }
      
      await page.waitForTimeout(2000); // Pause to observe
      
    } finally {
      await BrowserUtility.closeBrowser(browser);
    }
  });

  test('CI/CD - Use headless for speed', async () => {
    // In CI/CD, you want SPEED and no GUI
    const { browser, page } = await BrowserUtility.setupHeadless();
    
    try {
      console.log('⚡ CI/CD MODE - Fast execution, no GUI');
      
      const startTime = Date.now();
      await page.goto('https://example.com');
      await page.waitForLoadState('domcontentloaded');
      const loadTime = Date.now() - startTime;
      
      console.log(`   Page loaded in ${loadTime}ms`);
      expect(loadTime).toBeLessThan(5000);
      
      // Take screenshot even in headless mode
      await BrowserUtility.takeScreenshot(page, 'ci-cd-test.png');
      console.log('   Screenshot saved for CI/CD artifact');
      
    } finally {
      await BrowserUtility.closeBrowser(browser);
    }
  });

  test('Development - Quick feedback with headed mode', async () => {
    // During development, seeing the browser helps
    const { browser, page } = await BrowserUtility.setupHeaded();
    
    try {
      console.log('👨‍💻 DEVELOPMENT MODE - Visual feedback');
      
      await page.goto('https://example.com');
      
      // You can pause and inspect
      console.log('   Browser is open - you can inspect elements');
      
      const viewport = page.viewportSize();
      console.log(`   Viewport: ${viewport.width}x${viewport.height}`);
      
      await page.waitForTimeout(1500);
      
    } finally {
      await BrowserUtility.closeBrowser(browser);
    }
  });
});

// ============================================================================
// ENVIRONMENT VARIABLE EXAMPLES
// ============================================================================

test.describe('Environment Variable Control', () => {
  test('Show how environment variables work', async () => {
    console.log('\n' + '='.repeat(60));
    console.log('ENVIRONMENT VARIABLE CONFIGURATION');
    console.log('='.repeat(60));
    
    console.log('\n📋 Current Settings:');
    console.log(`   HEADLESS: ${process.env.HEADLESS || 'not set (defaults to headed)'}`);
    console.log(`   SLOW_MO: ${process.env.SLOW_MO || 'not set (defaults to 0)'}`);
    console.log(`   DEVTOOLS: ${process.env.DEVTOOLS || 'not set (defaults to false)'}`);
    
    console.log('\n💡 To change mode, run:');
    console.log('   Headless: HEADLESS=true npm test');
    console.log('   Headed:   HEADLESS=false npm test');
    console.log('   Slow:     SLOW_MO=500 npm test');
    console.log('   DevTools: DEVTOOLS=true npm test');
    
    console.log('\n🔗 Combined:');
    console.log('   HEADLESS=false SLOW_MO=1000 npm test');
    console.log('='.repeat(60) + '\n');
  });
});
