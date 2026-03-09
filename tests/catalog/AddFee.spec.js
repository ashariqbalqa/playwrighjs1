const { test, expect } = require('@playwright/test');
const { LoginPage } = require('../../pages/common/LoginPage');
const { FeePage } = require('../../pages/catalog/FeePage');
const JSONHelper = require('../../utilities/jsonHelper');
const feeTestData = require('../../test-data/catalog/scenarios/fee-scenarios.json');
const fs = require('fs');
const path = require('path');
require('dotenv').config({ path: `.env.${process.env.ENV || 'qa'}` });

const jsonHelper = new JSONHelper('catalog/output/fees.json');

// Load catalog data for item association
const laborDataPath = path.join(__dirname, '../../test-data/catalog/output/labor.json');
const tiresDataPath = path.join(__dirname, '../../test-data/catalog/output/tires.json');
const partsDataPath = path.join(__dirname, '../../test-data/catalog/output/parts.json');

let laborData = {};
let tiresData = {};
let partsData = {};

if (fs.existsSync(laborDataPath)) {
    laborData = JSON.parse(fs.readFileSync(laborDataPath, 'utf-8'));
}
if (fs.existsSync(tiresDataPath)) {
    tiresData = JSON.parse(fs.readFileSync(tiresDataPath, 'utf-8'));
}
if (fs.existsSync(partsDataPath)) {
    partsData = JSON.parse(fs.readFileSync(partsDataPath, 'utf-8'));
}

test.setTimeout(60000);

// Load test scenarios from JSON file
const feeTestScenarios = feeTestData.scenarios;

test.describe('Add Fee Tests', () => {
  let page;
  let hasLoggedIn = false;

  test.beforeAll(async ({ browser }) => {
    test.setTimeout(90000); // Increase timeout for beforeAll hook
    
    // Create a new page that will be shared across all tests
    page = await browser.newPage();
    
    const loginPage = new LoginPage(page);
    
    // Login once for all tests
    await loginPage.goto();
    await loginPage.login(process.env.EMAIL, process.env.PASSWORD);
    await page.waitForLoadState('domcontentloaded');
    await page.waitForTimeout(3000);
    
    if (!hasLoggedIn) {
      console.log('✓ Login completed - shared across all fee creation tests');
      hasLoggedIn = true;
    }
  });

  test.afterAll(async () => {
    // Close the shared page
    await page.close();
  });

  // Data-driven tests - iterate through scenarios
  feeTestScenarios.forEach((scenario) => {
    test(`Create Fee - ${scenario.scenario}`, async () => {
        const feePage = new FeePage(page);
        
        // Generate unique fee name with timestamp
        const timestamp = Date.now();
        
        // Build fee data from scenario
        const feeData = {
            feeName: `${scenario.feeName} ${timestamp}`,
            feeType: scenario.feeType,
            cost: scenario.cost,
            price: scenario.price,
            defaultQuantity: scenario.defaultQuantity,
            taxable: scenario.taxable,
            passthrough: scenario.passthrough,
            active: scenario.active,
            description: scenario.description,
            internalNotes: scenario.internalNotes
        };
        
        // Handle item association if specified in scenario
        if (scenario.associateItem) {
            const { itemType, itemKey } = scenario.associateItem;
            let itemName = null;
            let itemQuantity = null;
            
            if (itemType === 'labor' && laborData[itemKey]) {
                itemName = laborData[itemKey].laborName;
                // Labor might not have defaultQuantity in the same format
            } else if (itemType === 'tire' && tiresData[itemKey]) {
                itemName = tiresData[itemKey].tireName;
                itemQuantity = tiresData[itemKey].defaultQuantity;
            } else if (itemType === 'part' && partsData[itemKey]) {
                itemName = partsData[itemKey].partName;
                itemQuantity = partsData[itemKey].defaultQuantity;
            }
            
            if (itemName) {
                feeData.associateItem = { itemName };
                console.log(`  Item to associate: ${itemName}`);
                
                // Update expected quantity to match associated item's quantity
                if (itemQuantity) {
                    feeData.defaultQuantity = itemQuantity;
                    console.log(`  Expected quantity updated to match associated item: ${itemQuantity}`);
                }
            } else {
                console.log(`  ⚠️ Item not found for association: ${itemType}.${itemKey}`);
            }
        }
        
        console.log(`Creating fee: ${feeData.feeName}`);
        console.log(`  Cost: $${feeData.cost} | Price: $${feeData.price} | Qty: ${feeData.defaultQuantity}`);
        console.log(`  Taxable: ${feeData.taxable} | Passthrough: ${feeData.passthrough} | Active: ${feeData.active}`);
        
        // Create fee
        const successMessage = await feePage.createFee(feeData);
        
        // Verify success message
        expect(successMessage).toMatch(/Fees? (created|saved|added)/i);
        console.log(`✓ Success Toast Validation: "${successMessage.trim()}"`);
        
        // For inactive fees, skip verification as they don't appear in search results
        if (feeData.active === false) {
            console.log('  (Inactive fee - skipping verification as it won\'t appear in search)');
        } else {
            // Active fee - modal closes, search and reopen to verify values persist
            console.log('Verifying fee persisted with correct values...');
            await page.waitForTimeout(2000);
            
            // Search and open the fee (already on fees page after modal closed)
            await feePage.searchAndSelectFee(feeData.feeName);
            await page.waitForTimeout(2000);
            
            // Verify fee name
            await feePage.feeNameInput.waitFor({ state: 'visible', timeout: 10000 });
            const savedName = await feePage.feeNameInput.inputValue();
            expect(savedName).toBe(feeData.feeName);
            console.log(`  ✓ Fee Name verified: ${savedName}`);
            
            if (feeData.feeType === 'percentage') {
                // Verify percentage-based fee cost and price
                const savedCostRaw = await feePage.percentageCostInput.inputValue();
                const savedCost = savedCostRaw.replace('%', '').trim();
                expect(parseFloat(savedCost)).toBe(parseFloat(feeData.cost));
                console.log(`  ✓ Cost verified: ${savedCost}%`);
                
                const savedPriceRaw = await feePage.percentagePriceInput.inputValue();
                const savedPrice = savedPriceRaw.replace('%', '').trim();
                expect(parseFloat(savedPrice)).toBe(parseFloat(feeData.price));
                console.log(`  ✓ Price verified: ${savedPrice}%`);
                
                // Percentage fees don't have defaultQuantity field
            } else {
                // Verify fixed dollar fee cost, price, and quantity
                const savedCostRaw = await feePage.costInput.inputValue();
                const savedCost = savedCostRaw.replace('$', '').trim();
                expect(parseFloat(savedCost)).toBe(parseFloat(feeData.cost));
                console.log(`  ✓ Cost verified: $${savedCost}`);
                
                const savedPriceRaw = await feePage.priceInput.inputValue();
                const savedPrice = savedPriceRaw.replace('$', '').trim();
                expect(parseFloat(savedPrice)).toBe(parseFloat(feeData.price));
                console.log(`  ✓ Price verified: $${savedPrice}`);
                
                const savedQty = await feePage.defaultQuantityInput.inputValue();
                expect(parseFloat(savedQty)).toBe(parseFloat(feeData.defaultQuantity));
                console.log(`  ✓ Default Quantity verified: ${savedQty}`);
            }
            
            // Verify description if provided
            if (feeData.description) {
                const savedDescription = await feePage.feeDescriptionInput.inputValue();
                expect(savedDescription).toBe(feeData.description);
                console.log(`  ✓ Description verified: ${savedDescription}`);
            }
            
            // Verify internal notes if provided
            if (feeData.internalNotes) {
                const savedNotes = await feePage.internalNotesInput.inputValue();
                expect(savedNotes).toBe(feeData.internalNotes);
                console.log(`  ✓ Internal Notes verified: ${savedNotes}`);
            }
            
            // Verify associated item if provided
            if (feeData.associateItem) {
                await page.waitForTimeout(500);
                const pageContent = await page.textContent('body');
                // For long item names (like tires), check for core part of name (first 20 chars)
                const searchName = feeData.associateItem.itemName.length > 30 
                    ? feeData.associateItem.itemName.substring(0, 20)
                    : feeData.associateItem.itemName;
                expect(pageContent).toContain(searchName);
                console.log(`  ✓ Associated Item verified: ${feeData.associateItem.itemName}`);
            }
            
            // Close modal with Escape key
            await page.keyboard.press('Escape');
            await page.waitForTimeout(1000);
        }
        
        // Save fee data to fees.json
        const feeDataToSave = {
            ...feeData,
            timestamp
        };
        jsonHelper.write(scenario.jsonKey, feeDataToSave);
        
        console.log(`✓ Fee created successfully: ${feeData.feeName}`);
    });
  });
});
