const { test, expect } = require('@playwright/test');
const { LoginPage } = require('../../pages/common/LoginPage');
const { CustomerPage } = require('../../pages/customers/CustomerPage');
const { VehicleRevampPage } = require('../../pages/vehicles/VehicleRevampPage');
require('dotenv').config({ path: `.env.${process.env.ENV || 'qa'}` });

test.setTimeout(90000);

// Run order: 2. Edit icon launches Update Vehicle modal; Update Vehicle modal layout matches Add Vehicle modal
test.describe.serial("Vehicle Revamp [2] Edit modal launch and Add modal layout match", () => {
  let sharedPage;

  test.beforeAll(async ({ browser }) => {
    const context = await browser.newContext();
    sharedPage = await context.newPage();
    const loginPage = new LoginPage(sharedPage);
    const customerPage = new CustomerPage(sharedPage);
    const vehicleRevampPage = new VehicleRevampPage(sharedPage);

    await loginPage.goto();
    await loginPage.login(process.env.EMAIL, process.env.PASSWORD);
    await sharedPage.waitForLoadState("domcontentloaded");

    await customerPage.navigateToCustomers();
    await vehicleRevampPage.waitForCustomersTable();
    await vehicleRevampPage.searchCustomerAndPressEnter("Vehicle Revamp");
    await vehicleRevampPage.waitForCustomerRowByName("Vehicle Revamp");
    await vehicleRevampPage.clickCustomerRowByName("Vehicle Revamp");
    await vehicleRevampPage.clickVehiclesTab();
  });

  test("Verify Edit icon launches Update Vehicle modal and Update Vehicle modal layout matches Add Vehicle modal", async () => {
    const vehicleRevampPage = new VehicleRevampPage(sharedPage);

    // Verify clicking Edit icon launches Update Vehicle modal
    await vehicleRevampPage.clickEditVehicleButton();
    await vehicleRevampPage.waitForEditModalVisible(5000);

    // Capture all Edit (Update Vehicle) modal fields
    const editFieldValues = await vehicleRevampPage.getEditModalFieldValues();
    expect(editFieldValues).toHaveProperty("year");
    expect(editFieldValues).toHaveProperty("make");
    expect(editFieldValues).toHaveProperty("model");
    expect(editFieldValues).toHaveProperty("trim");
    expect(editFieldValues).toHaveProperty("vin");
    expect(editFieldValues).toHaveProperty("licensePlate");
    expect(editFieldValues).toHaveProperty("registrationState");
    expect(editFieldValues).toHaveProperty("engine");
    expect(editFieldValues).toHaveProperty("mileage");
    expect(editFieldValues).toHaveProperty("units");
    expect(editFieldValues).toHaveProperty("transmission");
    expect(editFieldValues).toHaveProperty("driveType");
    expect(editFieldValues).toHaveProperty("color");
    expect(editFieldValues).toHaveProperty("notes");
    expect(editFieldValues.addTagsPresent).toBe(true);

    await vehicleRevampPage.clickEditModalCloseButton();

    // Verify Add Vehicle modal has same layout (same labels as Update Vehicle modal)
    await vehicleRevampPage.clickAddVehicleButton(5000);
    await vehicleRevampPage.waitForNewVehicleModalVisible(5000);
    await vehicleRevampPage.expectNewModalHasAllLabels(5000);
  });

  test.afterAll(async () => {
    if (sharedPage) await sharedPage.close();
  });
});
