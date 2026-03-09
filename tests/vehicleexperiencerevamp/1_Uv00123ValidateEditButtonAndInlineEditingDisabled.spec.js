const { test, expect } = require('@playwright/test');
const { LoginPage } = require('../../pages/common/LoginPage');
const { CustomerPage } = require('../../pages/customers/CustomerPage');
const { VehicleRevampPage } = require('../../pages/vehicles/VehicleRevampPage');
const { ToastUtils } = require('../../utilities/toastUtils');
require('dotenv').config({ path: `.env.${process.env.ENV || 'qa'}` });

test.setTimeout(90000);

// Run order: 1. Serial group – Edit button visibility, vehicle name update, inline editing disabled
test.describe.serial("Vehicle Revamp [1] UV001-UV003 – Edit button visibility, vehicle name update, inline editing disabled", () => {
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

  test("UV001 – Edit Vehicle Details button is visible on vehicle list sidebar", async () => {
    const vehicleRevampPage = new VehicleRevampPage(sharedPage);
    await vehicleRevampPage.expectEditVehicleButtonVisible(expect);
  });

  test("UV002-UV003 – Update vehicle name from sidebar and validate Year/Make/Model/VIN are read-only (inline editing disabled)", async () => {
    const vehicleRevampPage = new VehicleRevampPage(sharedPage);

    await vehicleRevampPage.clickSideVehicleNameDropdown();
    await sharedPage.waitForTimeout(500);

    await vehicleRevampPage.waitForVehicleDetailsVisible();

    await vehicleRevampPage.expectVehicleVinDisabled(expect);
    await vehicleRevampPage.expectVehicleYearMakeModelWrappersVisible(expect);

    const currentName = await vehicleRevampPage.getVehicleNameInputValue();
    const updatedName = (currentName || "").trim() + "updated";
    await vehicleRevampPage.fillVehicleName(updatedName);

    await vehicleRevampPage.clickVehicleSaveButton();

    await ToastUtils.verifyToast(sharedPage, expect, "Success", "Vehicle updated successfully", 10);
    await vehicleRevampPage.expectSideVehicleNameText(expect, updatedName);

    await vehicleRevampPage.clickSidebarClose();

    await vehicleRevampPage.expectVehicleNameInTable(expect, updatedName);
  });

  test.afterAll(async () => {
    if (sharedPage) await sharedPage.close();
  });
});
