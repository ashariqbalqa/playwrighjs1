class Modal_Merge_Vehicles {
  constructor(page) {
    this.page = page;
    
    // Side Panel Elements
    this.OpenCustomerSidePanel = page.locator("//*[@class=\"far fa-edit pointer p-2\"]");
    this.OpenCustomerSidePanelVehicleTab = page.locator("//*[contains(@class,'customer-add')]//*[contains(@class,'row vehicle')]//i[contains(@class,'fa-edit')]");
    this.SidePanelVehicleAddButton = page.locator("//*[contains(@class,'sidebar')]//button[@id='vehicle-update-btn-add']");
    
    // Merge Vehicle Dialog Elements
    this.MergeVehicleSidePanel = page.locator("//*[contains(text(),'Merge')]");
    this.MergeVehicleDialogue = page.locator("//*[@class=\"merge-vehicle\"]");
    this.MergeVehicleDialogueRightBox = page.locator("//*[@class=\"merge-vehicle\"]//*[contains(@class,'right-box')]//*[contains(@class,'vehicle-info-wrapper')]");
    this.MergeVehicleDialogueLeftBox = page.locator("//*[@class=\"merge-vehicle\"]//*[@class=\"ui-g-6 p-zero left-box\"]");
    
    // Vehicle List Side Panel
    this.VehicleListSidePanel = page.locator("//*[@class=\"vehicle-side-list\"]//*[contains(@class,'vechicle-item')]");
    this.FirstVehicleListSidePanel = page.locator("(//*[@class=\"vehicle-side-list\"]//*[contains(@class,'vechicle-item')])[1]");
    this.VehicleSidePanel = page.locator("//*[@class=\"vehicle-side-list\"]//*[contains(text(),'2008 MAZDA') or contains(text(),'2008 Mazda 3 S')]");
    this.FirstVehicleNameSidePanel = page.locator("((//*[@class=\"vehicle-side-list\"]//*[contains(@class,'vechicle-item')])[1]//p)[1]");
    
    // Merge Vehicle Dialog Buttons
    this.MergeVehicleShowMoreButton = page.locator("//*[@class='merge-vehicle']//*[contains(text(),'Show more')]");
    this.SideBarVehicleShowMoreButton = page.locator("//*[@id='sidebar-tab-vehicle']//*[contains(text(),'Show More')]");
    this.MergeButton = page.locator("//*[@id=\"merge-vehicle-btn-save\"]");
    this.MotorIconMergeDialogue = page.locator("//*[contains(@class,'motor-position')]");
    this.CloseMergeVehicleDialog = page.locator("//*[@class=\"merge-vehicle\"]//*[contains(@class,'dialog-close')]");
    
    // RO (Repair Order) Elements
    this.EstimateButtonSidePanel = page.locator("//*[@class=\"vehicle-side-list\"]//button//span[contains(text(),'Estimate')]");
    this.SelectVehicleRO = page.locator("//input[@id=\"estimate-vehicle\"]");
    this.VehicleListItem1RO = page.locator("//*[@id='estimate-vehicle-list']//li[contains(@id,'item-0')]");
    this.AddAppointmentRO = page.locator("//*[@id=\"btn-estimate-add-appointment\"]");
    this.AppointmentVehicle = page.locator("//input[@id=\"d-appt-vehicle\"]");
    this.SaveAppointmentButton = page.locator("//*[@class=\"add-dialog\"]//button[@id=\"btn-save\"]");
    this.ConfirmAppointmentNonWorkingHours = page.locator("//button[@id='dialog-btn-success']");
    this.AppointmentCreatedToaster = page.locator("//*[@id='toast-container']//div[contains(text(),'Appointment created')]");
    this.ROAppointmentList = page.locator("//*[@class=\"estimate-appointments\"]//*[contains(@class,'estimate-appointment')]");
    this.AppointmentCloseButton = page.locator("//*[@id=\"btn-cancel\"]");
    this.SaveButtonRO = page.locator("//button[@id=\"create-estimate\"]");
    this.CustomerNameRO = page.locator("//input[@id='estimate-customer']/../../i[1]");
    
    // Customer Center Elements
    this.CustomerCenterLinkSidePanel = page.locator("(//*[contains(@class,\"sidebar-customer-name\")]//*[@class=\"fal fa-external-link font-bold\"])[2]");
    this.VehicleListInCustomerCenter = page.locator("//*[@class=\"vehicle-list-container\"]//*[contains(@class,'vehicle-card')]");
    this.VehicleList1InCustomerCenter = page.locator("(//*[@class=\"vehicle-list-container\"]//*[contains(@class,'vehicle-card')])[1]");
    this.VehicleVINsListInCustomerCenter = page.locator("//*[contains(@class,'vehicle-card')]//*[contains(@class,'customer-VIN text')]");
    this.MergeTooltipCC = page.locator("//*[contains(@tooltipstyleclass,'merge-vehicle-link-tooltip')]");
    
    // Vehicle Selection in Merge Dialog
    this.SelectVehicleLeftMergeDialog = page.locator("//*[@class=\"merge-vehicle\"]//*[contains(@class,'left-box')]//input[@id='estimate-vehicle']");
    this.SelectVehicleRightMergeDialog = page.locator("//*[@class=\"merge-vehicle\"]//*[contains(@class,'right-box')]//input[@id='estimate-vehicle']");
    this.VehicleListItem1 = page.locator("//*[@class=\"merge-vehicle\"]//*[@class=\"ui-g-6 p-zero left-box\"]//*[@id=\"item-estimate-vehicle0\"]");
    this.VehicleListItem2 = page.locator("//*[@class=\"merge-vehicle\"]//*[@class=\"ui-g-6 p-zero left-box\"]//*[@id=\"item-estimate-vehicle1\"]");
    this.VehicleListItem3 = page.locator("//*[@class=\"merge-vehicle\"]//*[@class=\"ui-g-6 p-zero left-box\"]//*[@id=\"item-estimate-vehicle2\"]");
    this.VehicleListItems = page.locator("//*[@class=\"merge-vehicle\"]//*[@class=\"ui-g-6 p-zero left-box\"]//*[contains(@id,'item-estimate-vehicle')]");
    this.VehicleListItem2RightBox = page.locator("//*[@class=\"merge-vehicle\"]//*[contains(@class,'right-box')]//*[@id=\"item-estimate-vehicle1\"]");
    
    // Sidebar Controls
    this.CloseSideBarButton = page.locator("//*[@id=\"customer-sidebar\"]//*[@id=\"sidebar-close-icon\"]");
    
    // Invoice Tab Elements
    this.InvoiceTabCC = page.locator("//*[@class=\"flex-start-center customer-tabs\"]//*[contains(text(),'Invoices')]");
    this.InvoicesListVehicleNameCC = page.locator("//*[contains(@class,'estimates-list')]//*[contains(@class,'vehicle')]//*[contains(@class,'text')]");
    
    // Follow-up Elements
    this.AddFollowUpButtonRO = page.locator("//*[contains(@class,'estimate-detail')]//*[contains(text(),'Add follow-up')]");
    this.FollowUpTestData = page.locator("//*[@class='follow-up-accordion']//*[contains(@class,'text')][contains(text(),'Test')]");
    this.SelectFollowUpPlusButton = page.locator("(//*[@class=\"follow-up-accordion\"]//*[contains(text(),'')]//..//*[contains(@class,'fa-plus')])[1]");
    this.FollowUpAddedSuccessToaster = page.locator("//*[@id=\"toast-container\"]//*[contains(text(),'Follow-up scheduled')]");
    this.FollowUpUpsellDialogClose = page.locator("//*[contains(@class,'upsell-campaign dial')]//*[@id=\"close-dialog-icon\"]");
    this.RODetailViewAllFollowupsBtn = page.locator("//*[contains(@class,'estimate-detail')]//*[contains(text(),'View all')]");
    this.AddedFollowUpToggle = page.locator("//*[@class=\"inner-accordion\"]//*[contains(@class,'ui-accordion-toggle-icon')]");
    this.AddedFollowupVehicleName = page.locator("//*[@class=\"inner-accordion\"]//*[@class=\"inner-data pointer\"]");
    this.CloseFollowUpSideBar = page.locator("//*[@class=\"follow-up-sidepanel-wrapper\"]//*[@id=\"sidebar-close-icon\"]");
    
    // Deferred Service Tab
    this.DeferredServiceTabCC = page.locator("//*[@class=\"flex-start-center customer-tabs\"]//*[contains(text(),'Deferred service')]");
    this.VehicleDeferredListCC = page.locator("//*[contains(@class,'deferred-list')]//div[contains(@class,'vehicle')]");
    
    // Activity Log Elements
    this.AppointmentActivityLogVehicleMerged = page.locator("//*[contains(@class,'activity-log-container')]//p[contains(text(),'Vehicle') and contains(text(),'merged')]");
    this.UserprofileButton = page.locator("//*[contains(@class,'user-profile')]");
    this.LoggedInAdminName = page.locator("//*[contains(@class,'personal-card-preview')]//p[1]");
    this.ActivityTabRO = page.locator("//*[contains(@class,'tabview')]//*[contains(text(),'Activity')]");
    this.ActivityVehicleReplaceRO = page.locator("//*[@class=\"activity-list-wrapper\"]//*[contains(text(),'Vehicle replaced on RO')]");
    this.ActivityDetailsVehicleMerged = page.locator("//*[@class=\"activity-list-wrapper\"]//*[contains(text(),'Vehicle') and contains(text(),'merged')]");
    this.ActivityVehicleReplacedBy = page.locator("//*[@class=\"activity-list-wrapper\"]//*[contains(text(),'Vehicle replaced on RO')]//../p[2]");
    
    // Order Number
    this.OrderNumberRO = page.locator("//*[contains(text(),'Order No')]//../div[2]");
    
    // Workboard Elements
    this.WorkBoardLink = page.locator("//*[@href=\"#/workboard\"]");
    this.ROSearchWB = page.locator("(//input[@id='estimate-list-search'])[3]");
    this.VehicleNameTicketWB1 = page.locator("//*[@class=\"wb-card-wrapper\"][@index=0]//span[contains(text(),'2008 Mazda')]");
    this.VehicleNameTicketWB2 = page.locator("//*[@class=\"wb-card-wrapper\"]//*[@class='workboard-ticket']//*[contains(text(),'2008 MAZDA')]");
  }

  // Method to get vehicle list items count
  async getVehicleListCount() {
    return await this.VehicleListSidePanel.count();
  }

  // Method to get vehicle VINs count in Customer Center
  async getVehicleVINsCount() {
    return await this.VehicleVINsListInCustomerCenter.count();
  }

  // Method to get all vehicle list items in merge dialog
  async getMergeDialogVehicleCount() {
    return await this.VehicleListItems.count();
  }

  // Method to click merge button
  async clickMergeButton() {
    await this.MergeButton.waitFor({ state: 'visible', timeout: 10000 });
    await this.MergeButton.click();
  }

  // Method to close merge vehicle dialog
  async closeMergeVehicleDialog() {
    await this.CloseMergeVehicleDialog.waitFor({ state: 'visible', timeout: 10000 });
    await this.CloseMergeVehicleDialog.click();
  }

  // Method to open vehicle merge from side panel
  async openVehicleMergeFromSidePanel() {
    await this.MergeVehicleSidePanel.waitFor({ state: 'visible', timeout: 10000 });
    await this.MergeVehicleSidePanel.click();
  }

  // Method to select vehicle in left box of merge dialog
  async selectVehicleInLeftBox(vehicleIndex) {
    await this.SelectVehicleLeftMergeDialog.click();
    
    switch(vehicleIndex) {
      case 1:
        await this.VehicleListItem1.click();
        break;
      case 2:
        await this.VehicleListItem2.click();
        break;
      case 3:
        await this.VehicleListItem3.click();
        break;
      default:
        throw new Error(`Invalid vehicle index: ${vehicleIndex}. Use 1, 2, or 3.`);
    }
  }

  // Method to select vehicle in right box of merge dialog
  async selectVehicleInRightBox(vehicleIndex) {
    await this.SelectVehicleRightMergeDialog.click();
    
    if (vehicleIndex === 2) {
      await this.VehicleListItem2RightBox.click();
    } else {
      throw new Error(`Invalid vehicle index for right box: ${vehicleIndex}. Currently only index 2 is supported.`);
    }
  }

  // Method to get first vehicle name from side panel
  async getFirstVehicleName() {
    await this.FirstVehicleNameSidePanel.waitFor({ state: 'visible', timeout: 10000 });
    return await this.FirstVehicleNameSidePanel.textContent();
  }

  // Method to get order number from RO
  async getOrderNumber() {
    await this.OrderNumberRO.waitFor({ state: 'visible', timeout: 10000 });
    return await this.OrderNumberRO.textContent();
  }

  // Method to verify merge vehicle dialog is visible
  async verifyMergeVehicleDialogVisible() {
    await this.MergeVehicleDialogue.waitFor({ state: 'visible', timeout: 10000 });
    return await this.MergeVehicleDialogue.isVisible();
  }

  // Method to get vehicle VIN by index in Customer Center
  async getVehicleVINByIndex(index) {
    const vins = await this.VehicleVINsListInCustomerCenter.all();
    if (index >= 0 && index < vins.length) {
      return await vins[index].textContent();
    }
    throw new Error(`Invalid VIN index: ${index}. Available VINs: ${vins.length}`);
  }

  // Method to click customer center link from side panel
  async clickCustomerCenterLink() {
    await this.CustomerCenterLinkSidePanel.waitFor({ state: 'visible', timeout: 10000 });
    await this.CustomerCenterLinkSidePanel.click();
  }

  // Method to click invoice tab in Customer Center
  async clickInvoiceTab() {
    await this.InvoiceTabCC.waitFor({ state: 'visible', timeout: 10000 });
    await this.InvoiceTabCC.click();
  }

  // Method to click deferred service tab in Customer Center
  async clickDeferredServiceTab() {
    await this.DeferredServiceTabCC.waitFor({ state: 'visible', timeout: 10000 });
    await this.DeferredServiceTabCC.click();
  }

  // Method to click activity tab in RO
  async clickActivityTab() {
    await this.ActivityTabRO.waitFor({ state: 'visible', timeout: 10000 });
    await this.ActivityTabRO.click();
  }

  // Method to get vehicle count in Customer Center
  async getVehicleCountInCustomerCenter() {
    return await this.VehicleListInCustomerCenter.count();
  }
}

module.exports = Modal_Merge_Vehicles;
