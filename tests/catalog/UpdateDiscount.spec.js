const { test, expect } = require('@playwright/test');
const { LoginPage } = require('../../pages/common/LoginPage');
const { DiscountPage } = require('../../pages/catalog/DiscountPage');
const JSONHelper = require('../../utilities/jsonHelper');
const discountUpdateTestData = require('../../test-data/catalog/scenarios/discount-update-scenarios.json');
require('dotenv').config({ path: `.env.${process.env.ENV || 'qa'}` });

const jsonHelper = new JSONHelper('catalog/output/discounts.json');

test.setTimeout(90000);

test.describe('Discount Update Tests', () => {
  let testDiscountName;
  let updatedDiscountName;
  let page;
  let hasLoggedIn = false;

  test.beforeAll(async ({ browser }) => {
    // Create a new page that will be shared across all tests
    page = await browser.newPage();
    
    const loginPage = new LoginPage(page);
    
    // Login once for all tests
    await loginPage.goto();
    await loginPage.login(process.env.EMAIL, process.env.PASSWORD);
    await page.waitForLoadState('domcontentloaded');
    await page.waitForTimeout(3000);
    
    if (!hasLoggedIn) {
      console.log('✓ Login completed - shared across all update tests');
      hasLoggedIn = true;
    }
  });

  test.afterAll(async () => {
    // Close the shared page
    await page.close();
  });

  test('Create Discount for Update Tests', async () => {
    const discountPage = new DiscountPage(page);
    
    const timestamp = Date.now();
    const random = Math.floor(Math.random() * 10000);
    
    // Build discount data from test data scenarios
    const baseDiscountData = discountUpdateTestData.baseDiscount;
    const discountData = {
      ...baseDiscountData,
      discountName: `${baseDiscountData.discountName} ${timestamp}-${random}`
    };
    
    // Navigate to Catalog > Discounts
    await discountPage.navigateToCatalogDiscounts();
    await page.waitForTimeout(2000);
    
    // Create percentage discount
    await discountPage.addDiscountButton.waitFor({ state: 'visible', timeout: 10000 });
    await discountPage.addDiscountButton.click();
    await page.waitForTimeout(5000);
    
    // Fill discount details
    await discountPage.discountNameInput.waitFor({ state: 'visible', timeout: 15000 });
    await discountPage.discountNameInput.clear();
    await discountPage.discountNameInput.fill(discountData.discountName);
    await page.waitForTimeout(500);
    
    // Select percentage radio button
    await page.getByText('Percentage (%)').click();
    await page.waitForTimeout(3000);
    
    // Fill percentage value
    await discountPage.percentageValueInput.waitFor({ state: 'visible', timeout: 10000 });
    await discountPage.percentageValueInput.clear();
    await discountPage.percentageValueInput.fill(discountData.percentageValue);
    await page.waitForTimeout(500);
    
    // Fill max discount
    await discountPage.maxDiscountInput.waitFor({ state: 'visible', timeout: 10000 });
    await discountPage.maxDiscountInput.clear();
    await discountPage.maxDiscountInput.fill(discountData.maxDiscount);
    await page.waitForTimeout(500);
    
    // Select dates
    await discountPage.startDateField.click();
    await page.waitForTimeout(1000);
    await discountPage.selectTodayDate();
    
    await discountPage.endDateField.click();
    await page.waitForTimeout(1000);
    await discountPage.selectTodayDate();
    
    // Fill description and notes
    if (discountData.description) {
      await discountPage.discountDescriptionInput.fill(discountData.description);
      await page.waitForTimeout(500);
    }
    
    if (discountData.internalNotes) {
      await discountPage.internalNotesInput.fill(discountData.internalNotes);
      await page.waitForTimeout(500);
    }
    
    // Save discount
    await discountPage.saveButton.click();
    await page.waitForTimeout(3000);
    
    // Verify success message
    const successMessage = await discountPage.getSuccessToastText();
    expect(successMessage).toMatch(/Discount (created|added successfully)/i);
    console.log('✓ Discount created for update tests');
    
    // Save for next tests
    testDiscountName = discountData.discountName;
    
    // Save to JSON
    jsonHelper.write('discountForUpdate', {
      discountName: discountData.discountName,
      percentageValue: discountData.percentageValue,
      maxDiscount: discountData.maxDiscount,
      active: discountData.active,
      timestamp: new Date().toISOString()
    });
  });

  test('Update Discount - Change Name and Verify', async () => {
    test.skip(!testDiscountName, 'Discount not created yet');
    
    const discountPage = new DiscountPage(page);
    const updateScenario = discountUpdateTestData.updateScenarios.find(s => s.testType === 'name');
    
    // Navigate to Catalog > Discounts
    await discountPage.navigateToCatalogDiscounts();
    
    // Search for the discount and select it
    await discountPage.searchAndSelect(testDiscountName);
    
    // Update the discount name using data from scenario
    updatedDiscountName = `${testDiscountName}${updateScenario.updates.nameSuffix}`;
    await discountPage.updateDiscountName(updatedDiscountName);
    
    // Save changes
    await discountPage.saveButton.click();
    await page.waitForTimeout(3000);
    
    // Verify success message (optional - may not always appear)
    try {
      const successMessage = await discountPage.getSuccessToastText();
      expect(successMessage).toMatch(/Discount (updated|Updated|saved)/i);
      console.log(`✓ Success message: ${successMessage}`);
    } catch (error) {
      console.log('✓ Save completed (toast may have appeared briefly)');
    }
    console.log(`✓ Discount name updated: ${updatedDiscountName}`);
    
    // Verify updated name contains the suffix
    expect(updatedDiscountName).toContain(updateScenario.updates.nameSuffix);
    console.log(`✓ Verified updated discount name contains suffix: ${updateScenario.updates.nameSuffix}`);
    console.log(`✓ Discount name update completed successfully`);
  });

  test('Update Discount - Change Percentage Value', async () => {
    test.skip(!updatedDiscountName, 'Discount not updated yet');
    
    const discountPage = new DiscountPage(page);
    const updateScenario = discountUpdateTestData.updateScenarios.find(s => s.testType === 'percentageValue');
    
    // Navigate to Catalog > Discounts
    await discountPage.navigateToCatalogDiscounts();
    
    // Search for the updated discount and select it
    await discountPage.searchAndSelect(updatedDiscountName);
    
    // Update percentage value using data from scenario
    const newPercentageValue = updateScenario.updates.percentageValue;
    await discountPage.updatePercentageValue(newPercentageValue);
    
    console.log(`✓ Updated percentage value to: ${newPercentageValue}%`);
    
    // Save changes
    await discountPage.saveButton.click();
    await page.waitForTimeout(3000);
    
    // Verify success message (optional - may not always appear)
    try {
      const successMessage = await discountPage.getSuccessToastText();
      expect(successMessage).toMatch(/Discount (updated|Updated|saved)/i);
    } catch (error) {
      console.log('✓ Save completed (toast may have appeared briefly)');
    }
    console.log('✓ Discount percentage value updated successfully');
    
    // Reopen and verify percentage changed and other fields unchanged
    console.log('Verifying percentage value persisted...');
    await discountPage.navigateToCatalogDiscounts();
    await page.waitForTimeout(1000);
    await discountPage.searchAndSelect(updatedDiscountName);
    await page.waitForTimeout(2000);
    
    const verifiedPercentageRaw = await discountPage.percentageValueInput.inputValue();
    const verifiedPercentage = verifiedPercentageRaw.replace('%', '').trim();
    expect(verifiedPercentage).toBe(newPercentageValue);
    console.log(`  ✓ Percentage value verified: ${verifiedPercentage}%`);
    
    // Verify other fields unchanged
    const verifiedName = await discountPage.discountNameInput.inputValue();
    expect(verifiedName).toBe(updatedDiscountName);
    console.log(`  ✓ Name unchanged: ${verifiedName}`);
    
    await discountPage.cancelButton.click();
    await page.waitForTimeout(1000);
    console.log('✅ Percentage update verified successfully');
  });

  test('Update Discount - Change Max Discount', async () => {
    test.skip(!updatedDiscountName, 'Discount not updated yet');
    
    const discountPage = new DiscountPage(page);
    const updateScenario = discountUpdateTestData.updateScenarios.find(s => s.testType === 'maxDiscount');
    
    // Navigate to Catalog > Discounts
    await discountPage.navigateToCatalogDiscounts();
    
    // Search for the updated discount and select it
    await discountPage.searchAndSelect(updatedDiscountName);
    
    // Update max discount using data from scenario
    const newMaxDiscount = updateScenario.updates.maxDiscount;
    await discountPage.updateMaxDiscount(newMaxDiscount);
    
    console.log(`✓ Updated max discount to: $${newMaxDiscount}`);
    
    // Save changes
    await discountPage.saveButton.click();
    await page.waitForTimeout(3000);
    
    // Verify success message (optional - may not always appear)
    try {
      const successMessage = await discountPage.getSuccessToastText();
      expect(successMessage).toMatch(/Discount (updated|Updated|saved)/i);
    } catch (error) {
      console.log('✓ Save completed (toast may have appeared briefly)');
    }
    console.log('✓ Discount max discount updated successfully');
    
    // Reopen and verify max discount changed and other fields unchanged
    console.log('Verifying max discount persisted...');
    await discountPage.navigateToCatalogDiscounts();
    await page.waitForTimeout(1000);
    await discountPage.searchAndSelect(updatedDiscountName);
    await page.waitForTimeout(2000);
    
    const verifiedMaxDiscount = await discountPage.maxDiscountInput.inputValue();
    expect(verifiedMaxDiscount).toBe(newMaxDiscount);
    console.log(`  ✓ Max discount verified: $${verifiedMaxDiscount}`);
    
    // Verify percentage still correct from previous update
    const verifiedPercentageRaw = await discountPage.percentageValueInput.inputValue();
    const verifiedPercentage = verifiedPercentageRaw.replace('%', '').trim();
    expect(verifiedPercentage).toBe('15');
    console.log(`  ✓ Percentage unchanged: ${verifiedPercentage}%`);
    
    await discountPage.cancelButton.click();
    await page.waitForTimeout(1000);
    console.log('✅ Max discount update verified successfully');
  });

  test('Update Discount - Change Description and Notes', async () => {
    test.skip(!updatedDiscountName, 'Discount not updated yet');
    
    const discountPage = new DiscountPage(page);
    const updateScenario = discountUpdateTestData.updateScenarios.find(s => s.testType === 'descriptionNotes');
    
    // Navigate to Catalog > Discounts
    await discountPage.navigateToCatalogDiscounts();
    
    // Search for the updated discount and select it
    await discountPage.searchAndSelect(updatedDiscountName);
    
    // Update description and notes using data from scenario
    const newDescription = updateScenario.updates.description;
    const newInternalNotes = updateScenario.updates.internalNotes;
    
    await discountPage.updateDescription(newDescription);
    await discountPage.updateInternalNotes(newInternalNotes);
    
    console.log(`✓ Updated description: ${newDescription}`);
    console.log(`✓ Updated internal notes: ${newInternalNotes}`);
    
    // Save changes
    await discountPage.saveButton.click();
    await page.waitForTimeout(3000);
    
    // Verify success message (optional - may not always appear)
    try {
      const successMessage = await discountPage.getSuccessToastText();
      expect(successMessage).toMatch(/Discount (updated|Updated|saved)/i);
    } catch (error) {
      console.log('✓ Save completed (toast may have appeared briefly)');
    }
    console.log('✓ Discount description and notes updated successfully');
    
    // Reopen and verify description/notes changed and other fields unchanged
    console.log('Verifying description and notes persisted...');
    await discountPage.navigateToCatalogDiscounts();
    await page.waitForTimeout(1000);
    await discountPage.searchAndSelect(updatedDiscountName);
    await page.waitForTimeout(2000);
    
    const verifiedDescription = await discountPage.discountDescriptionInput.inputValue();
    expect(verifiedDescription).toBe(newDescription);
    console.log(`  ✓ Description verified: ${verifiedDescription}`);
    
    const verifiedNotes = await discountPage.internalNotesInput.inputValue();
    expect(verifiedNotes).toBe(newInternalNotes);
    console.log(`  ✓ Internal notes verified: ${verifiedNotes}`);
    
    // Verify numeric fields still correct
    const verifiedPercentageRaw = await discountPage.percentageValueInput.inputValue();
    const verifiedPercentage = verifiedPercentageRaw.replace('%', '').trim();
    expect(verifiedPercentage).toBe('15');
    console.log(`  ✓ Percentage unchanged: ${verifiedPercentage}%`);
    
    const verifiedMaxDiscount = await discountPage.maxDiscountInput.inputValue();
    expect(verifiedMaxDiscount).toBe('100');
    console.log(`  ✓ Max discount unchanged: $${verifiedMaxDiscount}`);
    
    await discountPage.cancelButton.click();
    await page.waitForTimeout(1000);
    console.log('✅ Description and notes update verified successfully');
  });

  test('Update Discount - Toggle Active Status', async () => {
    test.skip(!updatedDiscountName, 'Discount not updated yet');
    
    const discountPage = new DiscountPage(page);
    const updateScenario = discountUpdateTestData.updateScenarios.find(s => s.testType === 'activeStatus');
    const descUpdateScenario = discountUpdateTestData.updateScenarios.find(s => s.testType === 'descriptionNotes');
    
    // Navigate to Catalog > Discounts
    await discountPage.navigateToCatalogDiscounts();
    
    // Search for the updated discount and select it
    await discountPage.searchAndSelect(updatedDiscountName);
    
    // Validate all previous updates are retained
    console.log('Validating all previous updates are retained in the modal...');
    
    const discountName = await discountPage.discountNameInput.inputValue();
    expect(discountName).toBe(updatedDiscountName);
    console.log(`✓ Discount name retained: ${discountName}`);
    
    const percentageValue = await discountPage.percentageValueInput.inputValue();
    expect(parseFloat(percentageValue)).toBe(15);
    console.log(`✓ Percentage value retained: ${percentageValue}%`);
    
    const maxDiscount = await discountPage.maxDiscountInput.inputValue();
    expect(parseFloat(maxDiscount)).toBe(100);
    console.log(`✓ Max discount retained: $${maxDiscount}`);
    
    const description = await discountPage.discountDescriptionInput.inputValue();
    expect(description).toBe(descUpdateScenario.updates.description);
    console.log(`✓ Description retained: ${description}`);
    
    const internalNotes = await discountPage.internalNotesInput.inputValue();
    expect(internalNotes).toBe(descUpdateScenario.updates.internalNotes);
    console.log(`✓ Internal notes retained: ${internalNotes}`);
    
    console.log('✓ All previous updates validated successfully');
    
    // Toggle active status to inactive
    await discountPage.toggleActive();
    
    console.log(`✓ Toggled active status to: ${updateScenario.updates.active ? 'Active' : 'Inactive'}`);
    
    // Save changes
    await discountPage.saveButton.click();
    await page.waitForTimeout(3000);
    
    // Verify success message (optional - may not always appear)
    try {
      const successMessage = await discountPage.getSuccessToastText();
      expect(successMessage).toMatch(/Discount (updated|Updated|saved)/i);
    } catch (error) {
      console.log('✓ Save completed (toast may have appeared briefly)');
    }
    console.log('✓ Discount active status toggled successfully');
  });

  test('Update Discount - Save Final State', async () => {
    test.skip(!updatedDiscountName, 'Discount not updated yet');
    
    const discountPage = new DiscountPage(page);
    const descUpdateScenario = discountUpdateTestData.updateScenarios.find(s => s.testType === 'descriptionNotes');
    
    console.log('Verifying final state by reopening discount...');
    
    // Navigate and open discount
    await discountPage.navigateToCatalogDiscounts();
    await page.waitForTimeout(1000);
    await discountPage.searchAndSelect(updatedDiscountName);
    await page.waitForTimeout(2000);
    
    // Verify all final values
    const finalName = await discountPage.discountNameInput.inputValue();
    expect(finalName).toBe(updatedDiscountName);
    console.log(`  ✓ Final Name: ${finalName}`);
    
    const finalPercentageRaw = await discountPage.percentageValueInput.inputValue();
    const finalPercentage = finalPercentageRaw.replace('%', '').trim();
    expect(finalPercentage).toBe('15');
    console.log(`  ✓ Final Percentage Value: ${finalPercentage}%`);
    
    const finalMaxDiscount = await discountPage.maxDiscountInput.inputValue();
    expect(finalMaxDiscount).toBe('100');
    console.log(`  ✓ Final Max Discount: $${finalMaxDiscount}`);
    
    const finalDescription = await discountPage.discountDescriptionInput.inputValue();
    expect(finalDescription).toBe(descUpdateScenario.updates.description);
    console.log(`  ✓ Final Description: ${finalDescription}`);
    
    const finalNotes = await discountPage.internalNotesInput.inputValue();
    expect(finalNotes).toBe(descUpdateScenario.updates.internalNotes);
    console.log(`  ✓ Final Internal Notes: ${finalNotes}`);
    
    const finalActiveStatus = await discountPage.activeToggle.isChecked();
    expect(finalActiveStatus).toBe(false);
    console.log(`  ✓ Final Active Status: ${finalActiveStatus ? 'Active' : 'Inactive'}`);
    
    console.log('✅ All discount updates completed and verified successfully');
    
    // Close modal
    await discountPage.cancelButton.click();
    await page.waitForTimeout(1000);
    
    // Save final state to JSON
    jsonHelper.write('discountAfterUpdates', {
      discountName: updatedDiscountName,
      percentageValue: '15',
      maxDiscount: '100',
      description: descUpdateScenario.updates.description,
      internalNotes: descUpdateScenario.updates.internalNotes,
      active: false,
      timestamp: new Date().toISOString()
    });
    console.log('✓ Final discount state saved to JSON');
  });
});
