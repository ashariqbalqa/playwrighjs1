const { baseTest, createPages, utilities, helpers, config } = require('../../test-setup/baseSetup');
const vehicleTestData = require('../../test-data/vehicles/scenarios/vehicle-scenarios.json');

const jsonHelper = utilities.createJsonHelper('vehicles/output/vehicles.json');

baseTest.setTimeout(60000);

// Load test scenarios from JSON file
const vehicleTestScenarios = vehicleTestData.scenarios;

// Data-driven tests - iterate through scenarios
vehicleTestScenarios.forEach((scenario) => {
  baseTest(`${scenario.scenario}`, async ({ page }) => {
    const pages = createPages(page);

    // Login
    await pages.loginPage.goto();
    await pages.loginPage.login(config.credentials.email, config.credentials.password);
    await page.waitForLoadState('domcontentloaded');
    await helpers.wait(config.waits.long, 'Waiting for page load');

    // Create customer first
    const displayName = await pages.customerPage.createCustomer(
      scenario.customerFirstName,
      scenario.customerLastName,
      scenario.customerPhone,
      scenario.customerEmail
    );
    
    // Verify customer was created
    const isSuccessVisible = await pages.customerPage.verifySuccessMessage();
    utilities.expect(isSuccessVisible).toBeTruthy();
    helpers.logStep(null, `Customer created: ${displayName}`, 'success');

    // Handle vehicle creation based on type
    if (scenario.creationType === 'customerPage') {
      // Add Vehicle to the customer
      await pages.vehiclePage.clickAddVehicles();
      await pages.vehiclePage.searchVehicle(scenario.vehicleSearchQuery);
      await pages.vehiclePage.selectVehicleFromResults(scenario.vehicleSelection);
      await pages.vehiclePage.clickSave();

      // Verify vehicle success message
      const isVehicleSuccessVisible = await pages.vehiclePage.verifyVehicleSuccessMessage();
      utilities.expect(isVehicleSuccessVisible).toBeTruthy();

      // Verify the vehicle success message text
      const vehicleSuccessMessageText = await pages.vehiclePage.getVehicleSuccessMessageText();
      utilities.expect(vehicleSuccessMessageText.replace(/\s+/g, ' ')).toContain('Vehicle added successfully!');
      helpers.logStep(null, `Vehicle Success Message: "${vehicleSuccessMessageText}"`, 'success');
    } else if (scenario.creationType === 'topNav') {
      // Close the customer dialog using XPath
      const closeIcon = page.locator("//*[name()='svg' and contains(@class,'p-dialog-header-close-icon')]");
      
      // Check if close icon is visible and click it
      const isCloseIconVisible = await closeIcon.isVisible({ timeout: 5000 }).catch(() => false);
      if (isCloseIconVisible) {
        await closeIcon.click();
        await page.waitForTimeout(2000);
      } else {
        // Fallback: try Escape key if icon not found
        await page.keyboard.press('Escape');
        await page.waitForTimeout(2000);
      }

      // Add Vehicle from top navigation
      await pages.vehiclePage.clickPlusButtonForVehicle();
      await pages.vehiclePage.clickVehicleQuickAdd();
      await pages.vehiclePage.searchAndSelectCustomer(displayName);
      await pages.vehiclePage.searchVehicle(scenario.vehicleSearchQuery);
      await pages.vehiclePage.selectVehicleFromResults(scenario.vehicleSelection);
      await pages.vehiclePage.clickSave();

      // Verify toaster message appears
      const isToasterVisible = await pages.vehiclePage.verifyToasterMessage();
      utilities.expect(isToasterVisible).toBeTruthy();

      // Verify the toaster message text
      const toasterMessageText = await pages.vehiclePage.getToasterMessageText();
      utilities.expect(toasterMessageText.replace(/\s+/g, ' ')).toContain('Vehicle created');
      helpers.logStep(null, `Vehicle Toaster Message: "${toasterMessageText}"`, 'success');
    }

    // Save vehicle data to vehicles.json
    const vehicleData = {
      customerFirstName: scenario.customerFirstName,
      customerLastName: scenario.customerLastName,
      customerDisplayName: displayName,
      vehicleYear: scenario.vehicleYear,
      vehicleMake: scenario.vehicleMake,
      vehicleModel: scenario.vehicleModel,
      vehicleTrim: scenario.vehicleTrim,
      timestamp: Date.now()
    };
    jsonHelper.write(scenario.jsonKey, vehicleData);

    helpers.logStep(null, `Vehicle added successfully: ${scenario.vehicleYear} ${scenario.vehicleMake} ${scenario.vehicleModel}`, 'success');
  });
});
