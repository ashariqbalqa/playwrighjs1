const { test, expect } = require('@playwright/test');
const { LoginPage } = require('../../pages/common/LoginPage');
const { CustomerPage } = require('../../pages/customers/CustomerPage');
const { VehicleRevampPage } = require('../../pages/vehicles/VehicleRevampPage');
const VehicleDataGenerator = require('../../utilities/vehicleDataGenerator');
const { ToastUtils } = require('../../utilities/toastUtils');
require('dotenv').config({ path: `.env.${process.env.ENV || 'qa'}` });

test.setTimeout(90000);

// Run order: 3. Fields pre-filled with existing vehicle info; SA can update vehicle details via modal
test.describe.serial("Vehicle Revamp [3] Edit modal prefill and update details", () => {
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

  test("Verify SA can update vehicle details via modal (make/model/year/VIN, mileage) and success toast", async () => {
    const vehicleRevampPage = new VehicleRevampPage(sharedPage);

    // Open Edit Vehicle modal
    await vehicleRevampPage.clickEditVehicleButton();
    await vehicleRevampPage.waitForEditModalVisible(5000);

    // Edit Make: open dropdown and select a random option
    await vehicleRevampPage.selectEditMakeRandom();

    // Edit Year, Model, VIN from generated data
    const year = VehicleDataGenerator.generateVehicleYear();
    const model = VehicleDataGenerator.generateVehicleModel();
    const vin = VehicleDataGenerator.generateVehicleVin();
    await vehicleRevampPage.fillEditYear(year);
    await vehicleRevampPage.fillEditModel(model);
    await vehicleRevampPage.fillEditVin(vin);

    // Edit Mileage with random value
    const randomMileage = VehicleDataGenerator.generateRandomMileage1To5Digits();
    await vehicleRevampPage.fillEditMileage(randomMileage);

    // Save via Update Vehicle button
    await vehicleRevampPage.clickUpdateVehicle();

    // Verify success toast
    await ToastUtils.verifyToast(sharedPage, expect, "Success", "Vehicle updated successfully", 10);
  });

  test("Verify Edit modal fields are pre-filled with existing vehicle information", async () => {
    const vehicleRevampPage = new VehicleRevampPage(sharedPage);

    // Open Edit Vehicle modal
    await vehicleRevampPage.clickEditVehicleButton();
    await vehicleRevampPage.waitForEditModalVisible(5000);

    // Validate Year (#year-dropdown), Make (#make-dropdown), Model (#model-dropdown),
    // Registration State/Province, Mileage, and VIN (17 vin-boxes) are pre-filled
    await vehicleRevampPage.expectEditModalPrefilledFields(expect, 5000);
  });

  test.afterAll(async () => {
    if (sharedPage) await sharedPage.close();
  });
});
