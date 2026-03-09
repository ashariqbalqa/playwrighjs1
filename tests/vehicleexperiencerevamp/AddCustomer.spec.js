const { test, expect } = require('@playwright/test');
const { LoginPage } = require('../../pages/common/LoginPage');
const { CustomerPage } = require('../../pages/customers/CustomerPage');
const JSONHelper = require('../../utilities/jsonHelper');
const customerTestData = require('../../test-data/customers/scenarios/customer-scenarios.json');
require('dotenv').config({ path: `.env.${process.env.ENV || 'qa'}` });

const jsonHelper = new JSONHelper('customers/output/customers.json');

test.setTimeout(60000);

// Load test scenarios from JSON file
const customerTestScenarios = customerTestData.scenarios;

// Data-driven tests - iterate through scenarios
customerTestScenarios.forEach((scenario) => {
  test(`Create Customer - ${scenario.scenario}`, async ({ page }) => {
    const loginPage = new LoginPage(page);
    const customerPage = new CustomerPage(page);

    // Login
    await loginPage.goto();
    await loginPage.login(process.env.EMAIL, process.env.PASSWORD);
    await page.waitForLoadState('domcontentloaded');
    await page.waitForTimeout(3000);

    let displayName;

    // Create customer based on creation type
    if (scenario.creationType === 'customerPage') {
      // Navigate to Customers page
      await customerPage.navigateToCustomers();
      await customerPage.clickAddCustomer();
      
      // Fill customer details and get the unique display name
      displayName = await customerPage.fillCustomerDetails(
        scenario.firstName,
        scenario.lastName,
        scenario.phone,
        process.env.CUSTOMER_EMAIL
      );
      
      // Click Save button
      await customerPage.clickSave();
    } else if (scenario.creationType === 'topNav') {
      // Create customer from top navigation
      displayName = await customerPage.createCustomerFromTopNav(
        scenario.firstName,
        scenario.lastName,
        scenario.phone,
        process.env.CUSTOMER_EMAIL
      );
    }

    // Verify success message is displayed
    const isSuccessVisible = await customerPage.verifySuccessMessage();
    expect(isSuccessVisible).toBeTruthy();

    // Verify the success message text
    const successMessageText = await customerPage.getSuccessMessageText();
    expect(successMessageText.replace(/\s+/g, ' ')).toContain('Customer added successfully!');
    console.log(`✓ Success Message Validation: "${successMessageText}"`);

    // Close the success dialog
    await customerPage.closeSuccessDialog();

    // Save customer data to customers.json
    const customerData = {
      firstName: scenario.firstName,
      lastName: scenario.lastName,
      phone: scenario.phone,
      email: process.env.CUSTOMER_EMAIL,
      displayName,
      timestamp: Date.now()
    };
    jsonHelper.write(scenario.jsonKey, customerData);

    console.log(`Customer created successfully: ${displayName}`);
  });
});
