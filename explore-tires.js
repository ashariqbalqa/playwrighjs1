const { chromium } = require('playwright');
require('dotenv').config({ path: '.env.prod' });

async function exploreTires() {
    console.log('🚀 Starting Tires exploration in PROD environment...\n');
    
    // Get credentials from .env.prod
    const email = process.env.EMAIL;
    const password = process.env.PASSWORD;
    
    console.log(`Email: ${email}\n`);
    
    const browser = await chromium.launch({ headless: false, slowMo: 500 });
    const context = await browser.newContext();
    const page = await context.newPage();
    
    try {
        // Navigate to prod
        console.log('📍 Navigating to PROD...');
        await page.goto('https://app.myautoleap.com');
        await page.waitForTimeout(2000);
        
        // Login
        console.log('🔐 Logging in...');
        await page.fill('input[formcontrolname="emailOrPhone"]', email);
        await page.fill('input[formcontrolname="password"]', password);
        await page.click('button:has-text("Sign In")');
        await page.waitForTimeout(3000);
        
        // Click Catalog
        console.log('📂 Opening Catalog...');
        await page.click('//a[contains(@class, "nav-link") and .//span[text()="Catalog"]]');
        await page.waitForTimeout(2000);
        
        // Click Tires
        console.log('🛞 Opening Tires...');
        await page.click('//a[contains(@href, "tires")]');
        await page.waitForTimeout(2000);
        
        // Click Add Tire button
        console.log('➕ Clicking Add Tire...');
        await page.click('button:has-text("Tire"), button:has-text("Add")');
        await page.waitForTimeout(2000);
        
        console.log('\n✅ Tires form opened! Analyzing fields...\n');
        
        // Get all form fields
        const fields = await page.$$eval('input, select, textarea', elements => {
            return elements.map(el => ({
                tag: el.tagName.toLowerCase(),
                type: el.type || 'select',
                id: el.id,
                name: el.name,
                placeholder: el.placeholder,
                formControlName: el.getAttribute('formcontrolname'),
                label: el.labels?.[0]?.textContent?.trim() || '',
                required: el.required
            })).filter(f => f.formControlName || f.id || f.name);
        });
        
        console.log('📝 Form Fields Found:');
        console.log('='.repeat(60));
        fields.forEach((field, index) => {
            console.log(`${index + 1}. ${field.tag.toUpperCase()}`);
            console.log(`   FormControl: ${field.formControlName || 'N/A'}`);
            console.log(`   ID: ${field.id || 'N/A'}`);
            console.log(`   Type: ${field.type}`);
            console.log(`   Placeholder: ${field.placeholder || 'N/A'}`);
            console.log(`   Required: ${field.required}`);
            console.log('');
        });
        
        console.log('\n⏸️  Browser will stay open. Press Enter to close...');
        await new Promise(resolve => process.stdin.once('data', resolve));
        
    } catch (error) {
        console.error('❌ Error:', error.message);
    } finally {
        await browser.close();
    }
}

exploreTires();
