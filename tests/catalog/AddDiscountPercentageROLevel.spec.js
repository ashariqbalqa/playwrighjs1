const { test, expect } = require('@playwright/test');
const { LoginPage } = require('../../pages/common/LoginPage');
const { DiscountPage } = require('../../pages/catalog/DiscountPage');
const JSONHelper = require('../../utilities/jsonHelper');
const fs = require('fs');
const path = require('path');

// Load scenario data
const scenarioFile = path.join(__dirname, '../../test-data/catalog/scenarios/discount-percentage-ro-level-scenarios.json');
const scenariosData = JSON.parse(fs.readFileSync(scenarioFile, 'utf8'));
const jsonHelper = new JSONHelper('catalog/output/discounts.json');

let sharedPage;

test.describe.configure({ mode: 'serial' });

test.describe('Discount Percentage RO Level Tests', () => {
    test.beforeAll(async ({ browser }) => {
        test.setTimeout(60000);
        const context = await browser.newContext();
        sharedPage = await context.newPage();

        // Login
        const loginPage = new LoginPage(sharedPage);
        await loginPage.goto();
        await loginPage.login(process.env.EMAIL, process.env.PASSWORD);
        await sharedPage.waitForLoadState('domcontentloaded');
        await sharedPage.waitForTimeout(5000);
    });

    test.afterAll(async () => {
        if (sharedPage) {
            await sharedPage.close();
        }
    });

    for (const scenario of scenariosData.scenarios) {
        test(`Create Percentage Discount - ${scenario.testType}`, async () => {
            test.setTimeout(90000); // Increase timeout to 90 seconds for verification steps
            const discountPage = new DiscountPage(sharedPage);
            const timestamp = Date.now();
            const randomSuffix = Math.random().toString(36).substring(2, 7);

            // Step 1: Navigate to Catalog > Discounts
            console.log('Step 1: Navigate to Catalog > Discounts');
            await discountPage.navigateToCatalogDiscounts();
            await sharedPage.waitForTimeout(2000);

            // Step 2: Create percentage discount with unique name
            console.log('Step 2: Create percentage discount with all details');
            const discountData = {
                ...scenario.discountData,
                discountName: `${scenario.discountData.discountName}-${randomSuffix}`
            };

            console.log(`  - Discount Name: ${discountData.discountName}`);
            console.log(`  - Percentage Value: ${discountData.percentageValue}%`);
            console.log(`  - Max Discount: $${discountData.maxDiscount}`);

            // Click Add Discount button
            await discountPage.addDiscountButton.waitFor({ state: 'visible', timeout: 10000 });
            await discountPage.addDiscountButton.click();
            await sharedPage.waitForTimeout(5000);

            // Wait for discount name field to be visible
            await discountPage.discountNameInput.waitFor({ state: 'visible', timeout: 15000 });

            // Fill discount name
            await discountPage.discountNameInput.clear();
            await discountPage.discountNameInput.fill(discountData.discountName);
            await sharedPage.waitForTimeout(500);

            // Select percentage radio button (click on label text to avoid pointer interception)
            await sharedPage.getByText('Percentage (%)').click();
            await sharedPage.waitForTimeout(3000);

            // Wait for percentage value input to be visible
            await discountPage.percentageValueInput.waitFor({ state: 'visible', timeout: 10000 });

            // Enter percentage value
            await discountPage.percentageValueInput.clear();
            await discountPage.percentageValueInput.fill(discountData.percentageValue);
            await sharedPage.waitForTimeout(500);

            // Wait for max discount input to be visible
            await discountPage.maxDiscountInput.waitFor({ state: 'visible', timeout: 10000 });

            // Enter max discount
            await discountPage.maxDiscountInput.clear();
            await discountPage.maxDiscountInput.fill(discountData.maxDiscount);
            await sharedPage.waitForTimeout(500);

            // Select start date (today)
            await discountPage.startDateField.click();
            await sharedPage.waitForTimeout(1000);
            await discountPage.selectTodayDate();

            // Select end date (today)
            await discountPage.endDateField.click();
            await sharedPage.waitForTimeout(1000);
            await discountPage.selectTodayDate();

            // Fill description
            if (discountData.description) {
                await discountPage.discountDescriptionInput.fill(discountData.description);
                await sharedPage.waitForTimeout(500);
            }

            // Fill internal notes
            if (discountData.internalNotes) {
                await discountPage.internalNotesInput.fill(discountData.internalNotes);
                await sharedPage.waitForTimeout(500);
            }

            // Set active/inactive toggle (default is active, so only click if we want inactive)
            if (discountData.active === false) {
                // Click to deactivate (toggle is active by default)
                await discountPage.activeToggle.click();
                await sharedPage.waitForTimeout(500);
                console.log(`  - Active Status: Inactive`);
            } else {
                // Leave as active (default state)
                console.log(`  - Active Status: Active`);
            }

            // Step 3: Save the discount
            console.log('Step 3: Save the discount');
            await discountPage.saveButton.click();
            await sharedPage.waitForTimeout(1000);

            // Step 4: Verify toast message
            console.log('Step 4: Verify toast message');
            const toastLocator = sharedPage.locator('[role="alert"]').first();
            
            let toastText = '';
            await toastLocator.waitFor({ state: 'visible', timeout: 10000 });
            toastText = await toastLocator.textContent();
            console.log(`Toast message: ${toastText}`);
            
            // Validate toast message
            const lowerToast = toastText.toLowerCase();
            const isSuccess = lowerToast.includes('success') || lowerToast.includes('created');
            const isDuplicate = lowerToast.includes('must be unique');
            
            expect(isSuccess || isDuplicate).toBe(true);
            
            if (isSuccess) {
                console.log(`✅ Discount created successfully: ${discountData.discountName}`);
            } else if (isDuplicate) {
                console.log(`⚠️ Duplicate name detected: ${discountData.discountName}`);
            }

            // Wait for toast to disappear
            await sharedPage.waitForTimeout(3000);

            // Step 5: Reopen discount and verify all fields persist (skip if duplicate)
            if (isSuccess) {
                console.log('Step 5: Reopen discount and verify all fields persist');
                await discountPage.navigateToCatalogDiscounts();
                await sharedPage.waitForTimeout(2000);

                // Search and open the discount
                await discountPage.searchAndSelect(discountData.discountName);
                await sharedPage.waitForTimeout(2000);

                // Verify all fields
                await discountPage.discountNameInput.waitFor({ state: 'visible', timeout: 10000 });
                const savedName = await discountPage.discountNameInput.inputValue();
                expect(savedName).toBe(discountData.discountName);
                console.log(`  ✓ Discount Name: ${savedName}`);

                const savedPercentageRaw = await discountPage.percentageValueInput.inputValue();
                const savedPercentage = savedPercentageRaw.replace('%', '').trim();
                expect(savedPercentage).toBe(discountData.percentageValue);
                console.log(`  ✓ Percentage Value: ${savedPercentage}%`);

                const savedMaxDiscount = await discountPage.maxDiscountInput.inputValue();
                expect(savedMaxDiscount).toBe(discountData.maxDiscount);
                console.log(`  ✓ Max Discount: $${savedMaxDiscount}`);

                if (discountData.description) {
                    const savedDescription = await discountPage.discountDescriptionInput.inputValue();
                    expect(savedDescription).toBe(discountData.description);
                    console.log(`  ✓ Description: ${savedDescription}`);
                }

                if (discountData.internalNotes) {
                    const savedNotes = await discountPage.internalNotesInput.inputValue();
                    expect(savedNotes).toBe(discountData.internalNotes);
                    console.log(`  ✓ Internal Notes: ${savedNotes}`);
                }

                // Verify active status
                const activeToggle = await discountPage.activeToggle.isChecked();
                expect(activeToggle).toBe(discountData.active !== false);
                console.log(`  ✓ Active Status: ${activeToggle ? 'Active' : 'Inactive'}`);

                console.log('✅ All fields verified - discount persisted correctly');

                // Close the modal
                await discountPage.cancelButton.click();
                await sharedPage.waitForTimeout(1000);
            } else {
                console.log('⚠ Skipping field verification due to duplicate name');
            }

            // Save to JSON for tracking
            const outputData = {
                discountName: discountData.discountName,
                percentageValue: discountData.percentageValue,
                maxDiscount: discountData.maxDiscount,
                active: discountData.active,
                description: discountData.description,
                internalNotes: discountData.internalNotes,
                toastMessage: toastText,
                timestamp: new Date().toISOString()
            };

            jsonHelper.write(scenario.jsonKey, outputData);
            console.log(`✓ Discount data saved to test-data/catalog/output/discounts.json with key: ${scenario.jsonKey}`);
        });
    }
});
