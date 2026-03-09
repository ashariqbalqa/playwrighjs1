class InspectionPage {
  constructor(page) {
    this.page = page;

    // Modal/Dialog elements
    this.modal = page.locator('.modal, [role="dialog"], .modal-content');
    this.modalTitle = page.locator('.modal-title, .modal-header h1, .modal-header h2');
    this.modalCloseButton = page.getByRole('button', { name: 'Close' });

    // Inspection item elements
    this.inspectionItems = page.locator('[data-test="inspection-item"], .inspection-item');

    // Form elements in modal
    this.modalInputs = page.locator('.modal input, [role="dialog"] input');
    this.modalTextareas = page.locator('.modal textarea, [role="dialog"] textarea');
    this.modalSelects = page.locator('.modal select, [role="dialog"] select');
    this.modalCheckboxes = page.locator('.modal input[type="checkbox"], [role="dialog"] input[type="checkbox"]');
    this.modalRadioButtons = page.locator('.modal input[type="radio"], [role="dialog"] input[type="radio"]');

    // Inspection status elements
    this.passButton = page.locator('button:has-text("Pass"), [data-status="pass"]');
    this.failButton = page.locator('button:has-text("Fail"), [data-status="fail"]');
    this.monitoringButton = page.locator('button:has-text("Monitoring"), [data-status="monitoring"]');
    this.warningButton = page.locator('button:has-text("Warning"), [data-status="warning"]');

    // Mark All button
    this.markAllOkButton = page.locator('button:has-text("Mark All OK"), button:has-text("All OK")');

    // Mark All OK checkbox for specific inspection (e.g., A/C Inspection)
    // Dynamic locator that works with any inspection name
    this.markAllOKCheckbox = page.locator("//input[starts-with(@id,'mark-all-')]");

    // Image/Video upload elements
    this.imageUploadInput = page.locator('input[type="file"][accept*="image"]');
    this.videoUploadInput = page.locator('input[type="file"][accept*="video"]');
    this.uploadedImages = page.locator('.uploaded-image, [data-test="uploaded-image"]');
    this.uploadedVideos = page.locator('.uploaded-video, [data-test="uploaded-video"]');

    // Notes elements
    this.notesTextarea = page.locator('textarea[placeholder*="note"], textarea[name*="note"]');
    // Technical Notes textarea - matches Katalon Object Repository locator
    this.technicalNotesTextarea = page.locator("//textarea[contains(@class,'app-input') and @placeholder='Type here']");

    // Technician assignment
    this.assignTechnicianButton = page.locator('button:has-text("Assign Technician")');
    this.technicianDropdown = page.locator('select[name*="technician"], #technician-select');

    // Blocking dialogue
    this.blockingDialogue = page.locator('.blocking-dialog, [role="alertdialog"]');
    this.confirmButton = page.locator('button:has-text("Confirm"), button:has-text("Yes")');
    this.cancelButton = page.locator('button:has-text("Cancel"), button:has-text("No")');

    // Inspection headers/sections
    this.inspectionHeaders = page.locator('.inspection-header, [data-test="inspection-header"]');
    this.inspectionSections = page.locator('.inspection-section, [data-test="inspection-section"]');

    // Color validation elements
    this.passColorElement = page.locator('[data-status="pass"], .status-pass');
    this.failColorElement = page.locator('[data-status="fail"], .status-fail');
    this.monitoringColorElement = page.locator('[data-status="monitoring"], .status-monitoring');
    this.warningColorElement = page.locator('[data-status="warning"], .status-warning');

    // Back button in modal
    this.backButton = page.locator("//div[contains(@class,'p-dialog-header')]//button[.//span[normalize-space(.)='Back'] or contains(@class,'back') or .//i[contains(@class,'fa-chevron-left')]]");

    // Finish Inspection button in modal
    this.finishInspectionButton = page.locator("(//div[contains(@class,'p-dialog-content')])[last()]//*[self::button or (self::a and @role='button')][normalize-space()='Finish Inspection' or .//span[normalize-space()='Finish Inspection']]");

    // Inspections Tab
    this.inspectionsTab = page.locator('a:has-text("Inspections"), button:has-text("Inspections"), [data-tab="inspections"]');

    // Add Inspection button
    this.addInspectionButton = page.locator('button:has-text("Add Inspection"), a:has-text("Add Inspection")');

    // Add Inspection button
    this.addInspectionFromInspectionTabButton = page.locator('button.btn.btn-concern:has-text("Add Inspection")');

    // A/C Inspection chevron/expand button
    this.acInspectionChevron = page.locator(
      "(//div[@class='flex-start-center inspection-acc-header pl-0 ng-star-inserted'])[1]"
    );
    // Done button in inspection checklist
    this.inspectionChecklistDoneButton = page.locator('button:has-text("Done")');

    // Inspection dropdown menu (8th dropdown with id starting btn- and class icon-dropdown)
    this.inspectionDropdown = page.locator("(//div[starts-with(@id,'btn-') and contains(@class,'icon-dropdown')])[8]");

    // Delete button in inspection dropdown
    this.inspectionDropdownDeleteButton = page.locator("(//li[contains(@class,'dropdown-list-item')]//span[normalize-space()='Delete'])[last()]");

    // Delete confirmation popup delete button (dialog success/confirm)
    this.deletePopupDeleteButton = page.locator("//button[@id='dialog-btn-success']");

    // Inspection checklist Done / Submit button (RO inspection service submit)
    this.roInspectionServiceSubmitButton = page.locator("//button[@id='ro-inspection-service-submit-btn']");

    // Preview Report button
    this.previewReportButton = page.locator("//button[@class='btn preview-btn']");

    // Report Header Verification (Checked & OK)
    this.reportHeaderVerification = page.locator("//span[@class='inspection-category-title']");

    // Download Report button
    this.downloadReportButton = page.locator("//div[@class='print-btn']");

    // Failed Inspection elements
    this.lowRefrigerantLevel = page.locator("(//div[contains(@class,'block') and normalize-space()='Low Refrigerant Level'])[2]");
    this.refrigerantLeakDetected = page.locator("(//div[contains(@class,'block') and normalize-space()='Refrigerant Leak Detected'])[2]");
    // Psi inputs inside inp-btn-wrapper — scope to overlay-sidebar so we get only the two refrigerant inputs
    this.refrigerantPsiInputs = page.locator('div.overlay-sidebar div.inp-btn-wrapper input[maxlength="10"]');
    this.refrigerantPsiInputFirst = this.refrigerantPsiInputs.first();
    this.refrigerantPsiInputSecond = this.refrigerantPsiInputs.nth(1);
    this.doneButton = page.locator("//span[normalize-space()='Done']");
    this.techInspectionCloseButton = page.locator("//button[normalize-space()='Close']");

    // Report validation elements
    this.reportFailHeader = page.locator("(//span[normalize-space()='Requires Immediate Attention'])[1]");
    this.reportFailRequireImmediateAction = page.locator("//div[contains(@class,'inspection-result-tag')]//span[normalize-space()='Requires Immediate Attention']");

    // Warning dialog elements
    this.warningOtherText = page.locator("(//div[contains(@class,'block') and normalize-space()='Other'])[1]");
    this.warningCorrosionText = page.locator("(//div[contains(@class,'block') and normalize-space()='Corrosion on Terminals'])[1]");
    this.addCannedNotesBtn = page.locator("//span[@class='add-btn ng-star-inserted']");
    this.backBtn = page.locator("//span[normalize-space()='Back']");
    this.notesTextareaPlaceholder = page.locator("(//textarea[@placeholder='Type here'])[1]");

    // Technician assignment elements
    this.addTechnicianPlusBtn = page.locator("(//i[@class='fal fa-plus add-tech flex-center-center font-gray p-2'])[last()]");
    this.primaryTechDropdown = page.locator("(//div[normalize-space()='Primary tech']//div[@id='placeholder-'])[1]");
    this.addTechSaveBtn = page.locator("//button[@class='btn btn-primary btn-submit']");

    // Tech App elements
    this.inspectionEllipsisDropdown = page.locator("(//i[@class='fas fa-ellipsis-v font-gray-35 p-2 ng-star-inserted'])");
    this.inspectionEllipsisDropdownFirst = page.locator("(//i[@class='fas fa-ellipsis-v font-gray-35 p-2 ng-star-inserted'])[1]");
    this.inspectionEllipsisDropdownWithhoutTech = page.locator("(//i[@class='fas fa-ellipsis-v font-gray-35 p-2 ng-star-inserted'])[2]");
    // Delete option in ellipsis dropdown (span.font-icon-red with text Delete)
    this.ellipsisMenuDeleteOption = page.locator("(//span[@class='font-icon-red' and normalize-space()='Delete'])[1]");
    // Delete Inspection dialog title (confirmation modal heading)
    this.deleteInspectionDialogTitle = page.locator("//span[contains(@class,'font-18') and contains(@class,'font-700') and normalize-space()='Delete Inspection']");
    this.viewAsTechnicianOption = page.locator("(//span[normalize-space()='View as Technician'])[1]");
    this.viewAsTechnicianOptionTechNotAssigned = page.locator("(//span[normalize-space()='View as Technician'])[3]")
    this.techAppDismissButton = page.locator("//*[@class='tech-dismiss-dialog']//button[contains(text(),'Dismiss')]");
    this.serviceDetailHeader = page.locator("//h3[normalize-space()='Service Detail']");
    this.acInspectionText = page.locator("//strong[normalize-space()='A/C Inspection']");

    // Technician Inspection elements
    this.startInspectionButton = page.locator("//button[contains(@class,'start-inspection-btn')][normalize-space()='Start Inspection']");
    this.startUnauthorizedServiceConfirm = page.locator("//button[@id='dialog-btn-success']");
    this.inspectionStartButton = page.locator("#dialog-btn-success");
    this.technicianNotesTextarea = page.locator("//textarea[@id='V']");
    // Technician Notes textarea inside inspection detail modal only (avoids multiple id="V" on page)
    this.technicianNotesInModalTextarea = page.locator("//div[.//span[normalize-space()='Technician Notes']]//textarea[contains(@placeholder,'Type here')]");
    this.technicianCannedNotes = page.locator("//span[@class='add-btn ng-star-inserted']").nth(1);
    // Tech Start Button when Inspection Already Complete
    this.startButton = page.locator("//button[contains(@class,'update-status-btn')][normalize-space()='Start']")
    // Image upload XPath properties for uploadMultipleImagesSilentByIndex utility
    // uploadTileBaseXpath: matches empty upload tiles (Katalon: //div[@class='file-input'])
    this.uploadTileBaseXpath = "//div[@class='file-input']";
    // galleryInputXpath: matches <input type="file"> under Gallery span (same pattern as Katalon)
    this.galleryInputXpath = "(//span[normalize-space()='Gallery']/ancestor::div[contains(@class,'image-item')]//input[@type='file' and contains(@class,'file-input')])[1]";

    // Attachment input for failed inspection image upload
    this.attachmentInput = page.locator("(//input[@class='attachment-input ng-star-inserted'])[1]");

    // Tech Image Upload Done button
    this.techImageUploadDoneBtn = page.locator("//button[.//span[normalize-space()='Done']]");

    // Tech Video Upload Visible Locator
    this.techuploadedVideoVisible = page.locator(
      'div.thumbnail:has(video):has(span.attachment-count:text("1"))');

    // Brakes Inspection elements
    this.brakesInspectionChevron = page.locator(
      "//span[normalize-space()='Brakes Inspection']/ancestor::div[contains(@class,'inspection-acc-header')]"
    );
    this.brakesAutomatedCheckbox = page.locator(
      "(//i[@class='checkbox-icon pointer font-15 fal fa-stop checkbox-icon-empty'])[4]"
    );
    this.brakesInspectionName = page.locator(
      "(//span[normalize-space()='Brakes Inspection'])[2]"
    );
    this.viewInspectionBtn = page.locator(
      "//span[contains(@class,'font-14') and normalize-space(text())='View Inspection']"
    );
    // View Inspection button (button.btn.btn-view-inspection) - for use after delete
    this.viewInspectionButton = page.locator("//button[contains(@class,'btn-view-inspection')]//span[normalize-space()='View Inspection']");

    this.editInspectionButton = page.getByRole('button', { name: 'Edit' });
    // Tyre/Tire elements
    this.passengerTyreCross = page.locator("(//img[@class='icon-size'])[42]");
    this.tyrePressureLowBtn = page.locator("//div[contains(text(),'Tire Pressure Low')]");
    this.tyreConditions332Btn = page.locator("//div[contains(text(),'3 / 32\"')]");
    this.tyrePressureTextBox = page.locator(
      "//div[@class='overlay-sidebar overlay-bg ng-star-inserted']//div[6]//div[1]//input[1]"
    );
    this.vehicleOverviewBackBtn = page.locator("//span[normalize-space()='Back']");

    // Inspection conditions wrapper and tags
    this.inspectionConditionsWrapper = "//div[contains(@class,'inspection-conditions-wrapper')]";
    this.tenPsiTag = page.locator(
      this.inspectionConditionsWrapper + "//div[contains(@class,'concern-drag-pills')][contains(normalize-space(),'10 psi')]"
    );
    this.tread332Tag = page.locator(
      this.inspectionConditionsWrapper + "//div[contains(@class,'condition-tag')]//span[contains(normalize-space(),'3 / 32')]"
    );
    this.tirePressureLowTag = page.locator(
      this.inspectionConditionsWrapper + "//div[contains(@class,'condition-tag')]//span[normalize-space()='Tire Pressure Low']"
    );

    // Mark As Complete button
    this.markAsCompleteBtn = page.locator(
      "//button[contains(@class,'complete-btn') or .//span[normalize-space()='Mark As Complete']]"
    );

    // Completed status tag
    this.completedStatusTag = page.locator(
      "(//span[contains(@class,'completed-tag') and normalize-space()='Completed'])[2]"
    );

    // Status tags for multiple inspections validation
    this.inspectionCompletedStatusTag = page.locator("//div[contains(@class,'status-tag') and contains(@class,'completed-tag') and normalize-space()='Completed']");
    this.inspectionToDoStatusTag = page.locator("//div[contains(@class,'status-tag') and contains(@class,'todo-tag') and normalize-space()='To Do']");

    // SA_61 specific locators
    this.techStartInspectionBtn = page.locator("//button[contains(., 'Start Inspection')]");
    this.confirmDialogBtn = page.locator("//button[contains(., 'Confirm')]");
    this.viewAsAdminBtn = page.locator("//button[normalize-space()='View as Admin']");
    this.servicesTabBtn = page.locator("//span[normalize-space()='AA']");
    this.serviceCompleteBtn = page.locator("(//span/span/button[2])");
    this.completedStatusText = page.locator("(//span[normalize-space()='Completed'])[1]");

    // Inspection Report Send locators
    this.sendBtnDropDownBtn = page.locator("//div[contains(@class,'btn-divider-bar')]//i[contains(@class,'fa-chevron-down')]");
    this.inspectionReportDropDownBtn = page.locator("//div[@id='item-inspection']//span[normalize-space()='Inspection Report']");
    this.inspectionReportSendBtn = page.locator("//button[@class='btn btn-primary btn-submit']");

    // Refresh validation locators (ValidateInspectionChangesAreNotLostAfterRefresh)
    // Completed tag in list view: <span class="status-tag completed-tag ng-star-inserted"> Completed </span>
    this.statusTagCompletedList = page.locator("//span[contains(@class,'status-tag') and contains(@class,'completed-tag') and normalize-space()='Completed']");
    // Completed tag in detail view: <span class="value completed-tag"> Completed </span>
    this.valueCompletedTag = page.locator("//span[contains(@class,'value') and contains(@class,'completed-tag') and normalize-space()='Completed']");
    // Completed tag as div (e.g. after tech inspection close): <div class="status-tag completed-tag"> Completed </div>
    this.statusTagCompletedDiv = page.locator("//div[contains(@class,'status-tag') and contains(@class,'completed-tag') and normalize-space()='Completed']");
    // AA tab/button: <span class="initial font-bold">AA</span>
    this.servicesTabAAInitial = page.locator("//span[contains(@class,'initial') and contains(@class,'font-bold') and normalize-space()='AA']");
    // Ashar Autoleap text: <div class="pl-2 font-16 font-600">Ashar Autoleap</div>
    this.asharAutoleapText = page.locator("//div[contains(@class,'pl-2') and contains(@class,'font-16') and contains(@class,'font-600') and normalize-space()='Ashar Autoleap']");

    // Locators for test-level assertions (no verify methods; assertions live in tests)
    this.removeButtonLocator = page.getByText('Remove');
    this.tickImagesInModalLocator = page.locator("//div[@class='tick pointer']/img[@class='icon-size']");
  }

  // Clicks on a specific inspection by name
  async clickInspection(inspectionName) {
    await this.page.getByText(inspectionName).first().click();
  }

  // Verifies modal is displayed
  async verifyModalDisplayed(expect) {
    await expect(this.modal.first()).toBeVisible();
  }

  // Verifies modal is not displayed
  async verifyModalNotDisplayed(expect) {
    await expect(this.modal.first()).not.toBeVisible();
  }

  // Verifies modal title
  async verifyModalTitle(expect, expectedTitle) {
    await expect(this.modalTitle).toHaveText(expectedTitle);
  }

  // Verifies all form elements in modal are not editable
  async verifyModalElementsNotEditable(expect) {
    // Check all inputs
    const inputCount = await this.modalInputs.count();
    for (let i = 0; i < inputCount; i++) {
      const input = this.modalInputs.nth(i);
      const isDisabled = await input.isDisabled().catch(() => false);
      const isReadonly = await input.getAttribute('readonly').then(val => val !== null).catch(() => false);
      expect(isDisabled || isReadonly).toBeTruthy();
    }

    // Check all textareas
    const textareaCount = await this.modalTextareas.count();
    for (let i = 0; i < textareaCount; i++) {
      const textarea = this.modalTextareas.nth(i);
      const isDisabled = await textarea.isDisabled().catch(() => false);
      const isReadonly = await textarea.getAttribute('readonly').then(val => val !== null).catch(() => false);
      expect(isDisabled || isReadonly).toBeTruthy();
    }

    // Check all selects
    const selectCount = await this.modalSelects.count();
    for (let i = 0; i < selectCount; i++) {
      const select = this.modalSelects.nth(i);
      const isDisabled = await select.isDisabled().catch(() => false);
      expect(isDisabled).toBeTruthy();
    }
  }

  // Clicks Pass button
  async clickPass() {
    await this.passButton.click();
  }

  // Clicks Fail button
  async clickFail() {
    await this.failButton.click();
  }

  // Clicks Monitoring button
  async clickMonitoring() {
    await this.monitoringButton.click();
  }

  // Clicks Warning button
  async clickWarning() {
    await this.warningButton.click();
  }

  // Clicks Mark All OK button
  async clickMarkAllOk() {
    await this.markAllOkButton.click();
  }

  /**
   * Clicks the Mark All OK checkbox for a specific inspection.
   * @param {string} inspectionName - The name of the inspection (e.g., 'A/C Inspection')
   * @param {number} timeoutSeconds - Timeout in seconds (default: 10)
   */
  async clickMarkAllOKCheckbox(inspectionName = 'A/C Inspection', timeoutSeconds = 10) {
    const markAllCheckbox = this.page.locator(`//input[@id='mark-all-${inspectionName}']`);
    await markAllCheckbox.waitFor({ state: 'visible', timeout: timeoutSeconds * 1000 });
    await markAllCheckbox.click();
    console.log(`✅ Clicked Mark All OK checkbox for ${inspectionName}`);
  }

  // Verifies Pass button is visible
  async verifyPassButtonVisible(expect) {
    await expect(this.passButton).toBeVisible();
  }

  // Verifies Fail button is visible
  async verifyFailButtonVisible(expect) {
    await expect(this.failButton).toBeVisible();
  }

  // Verifies color for Pass status
  async verifyPassColor(expect, expectedColor) {
    const color = await this.passColorElement.evaluate(el => window.getComputedStyle(el).backgroundColor);
    expect(color).toBe(expectedColor);
  }

  // Verifies color for Fail status
  async verifyFailColor(expect, expectedColor) {
    const color = await this.failColorElement.evaluate(el => window.getComputedStyle(el).backgroundColor);
    expect(color).toBe(expectedColor);
  }

  // Verifies color for Monitoring status
  async verifyMonitoringColor(expect, expectedColor) {
    const color = await this.monitoringColorElement.evaluate(el => window.getComputedStyle(el).backgroundColor);
    expect(color).toBe(expectedColor);
  }

  // Uploads an image
  async uploadImage(filePath) {
    await this.imageUploadInput.setInputFiles(filePath);
  }

  // Uploads a video
  async uploadVideo(filePath) {
    await this.videoUploadInput.setInputFiles(filePath);
  }

  // Verifies image is uploaded
  async verifyImageUploaded(expect) {
    await expect(this.uploadedImages.first()).toBeVisible();
  }

  // Verifies video is uploaded
  async verifyVideoUploaded(expect) {
    await expect(this.uploadedVideos.first()).toBeVisible();
  }

  // Adds a note
  async addNote(noteText) {
    await this.notesTextarea.fill(noteText);
  }

  // Adds a technical note
  async addTechnicalNote(noteText) {
    await this.technicalNotesTextarea.fill(noteText);
  }

  // Sets technical notes (Katalon equivalent: WebUI.setText)
  async setTechnicalNotes(noteText) {
    await this.technicalNotesTextarea.fill(noteText);
  }

  // Verifies note is added
  async verifyNoteAdded(expect, noteText) {
    await expect(this.notesTextarea).toHaveValue(noteText);
  }

  // Clicks Assign Technician button
  async clickAssignTechnician() {
    await this.assignTechnicianButton.click();
  }

  // Selects a technician from dropdown
  async selectTechnician(technicianName) {
    await this.technicianDropdown.selectOption({ label: technicianName });
  }

  // Verifies blocking dialogue is displayed
  async verifyBlockingDialogueDisplayed(expect) {
    await expect(this.blockingDialogue).toBeVisible();
  }

  // Clicks Confirm button in blocking dialogue
  async clickConfirmInDialogue() {
    await this.confirmButton.click();
  }

  // Clicks Cancel button in blocking dialogue
  async clickCancelInDialogue() {
    await this.cancelButton.click();
  }

  // Verifies inspection header is visible
  async verifyInspectionHeaderVisible(expect, headerText) {
    await expect(this.page.getByText(headerText)).toBeVisible();
  }

  // Ticks all inspection headers
  async tickAllInspectionHeaders() {
    const headerCount = await this.inspectionHeaders.count();
    for (let i = 0; i < headerCount; i++) {
      const checkbox = this.inspectionHeaders.nth(i).locator('input[type="checkbox"]');
      if (await checkbox.isVisible()) {
        await checkbox.check();
      }
    }
  }

  // Verifies all inspection headers are ticked
  async verifyAllInspectionHeadersTicked(expect) {
    const headerCount = await this.inspectionHeaders.count();
    for (let i = 0; i < headerCount; i++) {
      const checkbox = this.inspectionHeaders.nth(i).locator('input[type="checkbox"]');
      if (await checkbox.isVisible()) {
        await expect(checkbox).toBeChecked();
      }
    }
  }

  // Closes the modal
  async closeModal() {
    await this.modalCloseButton.click();
  }

  // Waits for modal to load
  async waitForModalToLoad() {
    await this.modal.first().waitFor({ state: 'visible', timeout: 15000 });
  }

  // Verifies Back button is NOT present
  async verifyBackButtonNotPresent(expect) {
    await expect(this.backButton).not.toBeVisible({ timeout: 3000 });
  }

  // Verifies Finish Inspection button is NOT present
  async verifyFinishInspectionButtonNotPresent(expect) {
    await expect(this.finishInspectionButton).not.toBeVisible({ timeout: 2000 });
  }

  // Clicks Inspections Tab
  async clickInspectionsTab() {
    await this.inspectionsTab.click();
  }

  // Clicks Add Inspection button
  async clickAddInspection() {
    await this.addInspectionButton.click();
  }

  async clickAddInspectionFromInspectionTabButton() {
    await this.addInspectionFromInspectionTabButton.click();
  }

  // Clicks A/C Inspection chevron to expand
  async clickACInspectionChevron() {
    await this.acInspectionChevron.click();
  }

  // Selects a service by name (first match)
  async selectServiceByName(serviceName) {
    const serviceLocator = this.page.locator(`//p[normalize-space(.)='${serviceName}']`);
    await serviceLocator.click();
  }

  // Verifies service by name is present (last match, e.g. 0w20 Oil & Filter Service), timeout 10s.
  async verifyServicePresent(expect, serviceName) {
    const serviceLocator = this.page.locator(`(//p[normalize-space()='${serviceName}'])[last()]`);
    await expect(serviceLocator).toBeVisible({ timeout: 10000 });
  }

  // Clicks service by name using last matching element (e.g. 0w20 Oil & Filter Service).
  async clickServiceByNameLast(serviceName) {
    const serviceLocator = this.page.locator(`(//p[normalize-space()='${serviceName}'])[last()]`);
    await serviceLocator.click();
  }

  // Clicks inspection checklist Done / Submit button (ro-inspection-service-submit-btn).
  async clickInspectionServiceSubmitDone() {
    await this.roInspectionServiceSubmitButton.click();
  }

  // Clicks inspection by name (span with class inspection-name, e.g. A/C Inspection); uses first match.
  async clickInspectionByName(inspectionName) {
    const inspectionLocator = this.page.locator(`(//span[contains(@class,'inspection-name') and normalize-space()='${inspectionName}'])[1]`);
    await inspectionLocator.click();
  }

  // Clicks Done button in inspection checklist
  async clickInspectionChecklistDone() {
    await this.inspectionChecklistDoneButton.click();
  }

  async clicktechInspectionCloseButton() {
    await this.techInspectionCloseButton.click();
  }

  // Clicks inspection dropdown menu
  async clickInspectionDropdown() {
    await this.inspectionDropdown.click();
  }

  // Clicks Delete button in inspection dropdown
  async clickInspectionDropdownDelete() {
    await this.inspectionDropdownDeleteButton.click();
  }

  // Clicks Delete button in confirmation popup
  async clickDeletePopupDelete() {
    await this.deletePopupDeleteButton.click();
  }

  // Returns locator for inspection in checklist (for assertion: expect(locator).not.toBeVisible())
  getInspectionInChecklistLocator(inspectionName) {
    return this.page.locator(`//div[contains(@class,'inspection-checklist')]//span[contains(@class,'inspection-name') and normalize-space()='${inspectionName}']`);
  }

  // Waits for inspection to be deleted
  async waitForInspectionDeleted(inspectionName) {
    const inspectionLocator = this.page.locator(`//div[contains(@class,'inspection-checklist')]//span[contains(@class,'inspection-name') and normalize-space()='${inspectionName}']`);
    await inspectionLocator.waitFor({ state: 'hidden', timeout: 10000 });
  }

  /**
   * Clicks all tick elements one by one (optimized for speed).
   * This function finds all ticks at the start, then clicks each one using nth-locator
   * to avoid stale element references after DOM changes.
   * 
   * @param {number} timeoutSeconds - Timeout in seconds (default: 3)
   */
  async clickAllTicks(timeoutSeconds = 3) {
    // 1) Base locator for all ticks
    const allTicksLocator = this.page.locator("//div[@class='tick pointer']");

    // 2) Snapshot how many there are at the start
    const total = await allTicksLocator.count();
    console.log(`Found ${total} tick(s).`);

    if (total === 0) return; // nothing to do

    // 3) Click one by one using nth() each time (avoids stale refs after DOM changes)
    for (let i = 0; i < total; i++) {
      // Get the nth tick element (0-indexed in Playwright)
      const nthTickLocator = this.page.locator(`(//div[@class='tick pointer'])[${i + 1}]`);

      try {
        // Optimized: reduced timeout and removed unnecessary delay
        await nthTickLocator.scrollIntoViewIfNeeded({ timeout: timeoutSeconds * 1000 });
        await nthTickLocator.click({ timeout: timeoutSeconds * 1000 });
        console.log(`✅ Clicked tick ${i + 1}/${total}`);
      } catch (error) {
        // JS fallback if normal click fails
        try {
          await nthTickLocator.evaluate(el => el.click());
          console.log(`✅ Clicked tick ${i + 1}/${total} (using JS fallback)`);
        } catch (fallbackError) {
          console.log(`⚠️ Could not click tick at index ${i + 1}; skipping.`);
        }
      }
    }
  }

  /**
   * Clicks the Preview Report button.
   * This will open a new tab with the inspection report.
   */
  async clickPreviewReport() {
    await this.previewReportButton.click();
  }

  /**
   * Gets the text from the report header verification element.
   * @returns {Promise<string>} The trimmed text content
   */
  async getReportHeaderText() {
    const text = await this.reportHeaderVerification.textContent();
    return text.trim();
  }

  /**
   * Gets all inspection title texts from the report (in document order).
   * @param {number} timeoutSeconds - Timeout in seconds for visibility (default: 10)
   * @returns {Promise<string[]>} Array of trimmed title strings
   */
  async getInspectionTitleTexts(timeoutSeconds = 10) {
    const titleLocator = this.page.locator("//span[contains(@class,'inspection-title')]");
    await titleLocator.first().waitFor({ state: 'visible', timeout: timeoutSeconds * 1000 }).catch(() => { });
    const count = await titleLocator.count();
    const texts = [];
    for (let i = 0; i < count; i++) {
      const t = await titleLocator.nth(i).textContent();
      texts.push(t ? t.trim() : '');
    }
    return texts;
  }

  /**
   * Gets all inspection status badge texts from the report (in document order).
   * @param {number} timeoutSeconds - Timeout in seconds for visibility (default: 10)
   * @returns {Promise<string[]>} Array of trimmed status strings
   */
  async getAllInspectionStatusTexts(timeoutSeconds = 10) {
    const statusLocator = this.page.locator(
      "//div[contains(@class,'inspection-header')]//div[contains(@class,'inspection-result-tag')]//span"
    );
    await statusLocator.first().waitFor({ state: 'visible', timeout: timeoutSeconds * 1000 }).catch(() => { });
    const count = await statusLocator.count();
    const texts = [];
    for (let i = 0; i < count; i++) {
      const t = await statusLocator.nth(i).textContent();
      texts.push(t ? t.trim() : '');
    }
    return texts;
  }

  /**
   * Verifies that the report header text is 'Checked & OK'.
   * @param {object} expect - Playwright expect object
   */
  async verifyReportHeaderIsCheckedOK(expect) {
    const text = await this.getReportHeaderText();
    expect(text).toBe('Checked & OK');
  }

  /**
   * Verifies a specific inspection title is visible and has the correct text.
   * @param {object} expect - Playwright expect object
   * @param {string} title - Expected title text
   * @param {number} timeoutSeconds - Timeout in seconds (default: 10)
   */
  async verifyInspectionTitle(expect, title, timeoutSeconds = 10) {
    const titleLocator = this.page.locator(
      `//span[contains(@class,'inspection-title') and normalize-space()='${title}']`
    );
    await titleLocator.waitFor({ state: 'visible', timeout: timeoutSeconds * 1000 });
    await expect(titleLocator).toHaveText(title);
  }

  /**
   * Verifies the status badge for a specific inspection title.
   * @param {object} expect - Playwright expect object
   * @param {string} title - The inspection title
   * @param {string} expectedStatus - Expected status text (default: "Checked & OK")
   * @param {number} timeoutSeconds - Timeout in seconds (default: 10)
   */
  async verifyInspectionStatus(expect, title, expectedStatus = "Checked & OK", timeoutSeconds = 10) {
    const statusLocator = this.page.locator(
      `//span[contains(@class,'inspection-title') and normalize-space()='${title}']` +
      `/ancestor::div[contains(@class,'inspection-header')]` +
      `//div[contains(@class,'inspection-result-tag')]//span`
    );
    await statusLocator.waitFor({ state: 'visible', timeout: timeoutSeconds * 1000 });
    await expect(statusLocator).toHaveText(expectedStatus);
  }

  /**
   * Verifies all inspection titles and their corresponding status badges.
   * @param {object} expect - Playwright expect object
   * @param {Array<string>} expectedTitles - Array of expected title strings
   * @param {string} expectedStatus - Expected status for all titles (default: "Checked & OK")
   * @param {number} timeoutSeconds - Timeout in seconds (default: 10)
   */
  async verifyAllInspectionTitlesAndStatuses(expect, expectedTitles, expectedStatus = "Checked & OK", timeoutSeconds = 10) {
    console.log(`Verifying ${expectedTitles.length} inspection titles and their statuses...`);

    for (let i = 0; i < expectedTitles.length; i++) {
      const title = expectedTitles[i];
      console.log(`[${i + 1}/${expectedTitles.length}] Verifying: ${title}`);

      // Verify title
      await this.verifyInspectionTitle(expect, title, timeoutSeconds);

      // Verify status
      await this.verifyInspectionStatus(expect, title, expectedStatus, timeoutSeconds);

      console.log(`✅ Verified: ${title} - ${expectedStatus}`);
    }

    console.log(`✅ All ${expectedTitles.length} inspection titles and statuses verified successfully!`);
  }

  /**
   * Clicks the Download Report button.
   */
  async clickDownloadReport() {
    await this.downloadReportButton.click();
  }

  /**
   * Clicks the Low Refrigerant Level element.
   */
  async clickLowRefrigerantLevel() {
    await this.lowRefrigerantLevel.click();
  }

  /**
   * Clicks the Refrigerant Leak Detected element.
   */
  async clickRefrigerantLeakDetected() {
    await this.refrigerantLeakDetected.click();
  }

  /**
   * Fills the two psi inputs (inp-btn-wrapper) with the given values.
   * Used after Low Refrigerant Level / Refrigerant Leak Detected flow.
   * @param {string} firstValue - Value for the first psi input (e.g. '10')
   * @param {string} secondValue - Value for the second psi input (e.g. '15')
   */
  async setRefrigerantPsiValues(firstValue, secondValue) {
    await this.refrigerantPsiInputFirst.waitFor({ state: 'visible', timeout: 5000 });
    await this.refrigerantPsiInputFirst.fill(firstValue);
    // Brief wait for UI to update (second input may appear or become available after first value)
    await this.page.waitForTimeout(500);
    await this.refrigerantPsiInputSecond.waitFor({ state: 'visible', timeout: 5000 });
    await this.refrigerantPsiInputSecond.scrollIntoViewIfNeeded();
    await this.refrigerantPsiInputSecond.click();
    await this.refrigerantPsiInputSecond.fill(secondValue);
    console.log(`✅ Set refrigerant psi inputs to ${firstValue} and ${secondValue}`);
  }

  /**
   * Clicks the Done button.
   */
  async clickDone() {
    await this.doneButton.click();
  }

  /**
   * Clicks the Warning Other Text element.
   */
  async clickWarningOtherText() {
    await this.warningOtherText.click();
    console.log('✅ Clicked Warning Other Text');
  }

  /**
   * Clicks the Warning Corrosion on Terminals element.
   */
  async clickWarningCorrosionText() {
    await this.warningCorrosionText.click();
    console.log('✅ Clicked Warning Corrosion on Terminals');
  }

  /**
   * Clicks the Add Canned Notes button.
   */
  async clickAddCannedNotesBtn() {
    await this.addCannedNotesBtn.click();
    console.log('✅ Clicked Add Canned Notes button');
  }

  /**
   * Clicks the Back button.
   */
  async clickBackBtn() {
    await this.backBtn.click();
    console.log('✅ Clicked Back button');
  }

  /**
   * Sets text in the notes textarea with placeholder 'Type here'.
   * @param {string} noteText - The text to set in the notes field
   */
  async setNotesTextarea(noteText) {
    await this.notesTextareaPlaceholder.fill(noteText);
    console.log(`✅ Set notes: ${noteText}`);
  }

  /**
   * Verifies the report fail header is visible.
   * @param {object} expect - Playwright expect object
   */
  async verifyReportFailHeaderVisible(expect) {
    await expect(this.reportFailHeader).toBeVisible();
  }

  /**
   * Verifies the report fail 'Requires Immediate Attention' tag is visible.
   * @param {object} expect - Playwright expect object
   */
  async verifyReportFailRequireImmediateActionVisible(expect) {
    await expect(this.reportFailRequireImmediateAction).toBeVisible();
  }

  /**
   * Click every element that matches //div[@class='tick pointer'].
   * OPTIMIZED: Reduced unnecessary waits and improved performance
   * - Dynamically handles any count (0..N)
   * - Clicks directly without excessive scrolling checks
   * - Falls back to JS click if normal click fails
   * - Clicks all ticks except the last one
   * - Then clicks the last cross element
   * 
   * @param {number} timeoutSeconds - Timeout in seconds (default: 5)
   */
  async clickAllTicksButFailLast(timeoutSeconds = 5) {
    const allTicksLocator = this.page.locator("//div[@class='tick pointer']");

    const total = await allTicksLocator.count();
    console.log(`Found ${total} tick(s).`);

    if (total === 0) return;

    // Click ticks except last - OPTIMIZED with reduced timeout
    for (let i = 1; i < total; i++) {
      const nthTickLocator = this.page.locator(`(//div[@class='tick pointer'])[${i}]`);

      try {
        // Direct click without unnecessary scrollIntoView (element is usually visible)
        await nthTickLocator.click({ timeout: timeoutSeconds * 1000 });
        console.log(`✅ Clicked tick ${i}/${total - 1}`);
      } catch (error) {
        // Fallback to JS click immediately
        try {
          await nthTickLocator.evaluate(el => el.click());
          console.log(`✅ Clicked tick ${i}/${total - 1} (JS fallback)`);
        } catch (fallbackError) {
          console.log(`⚠️ Could not click tick at index ${i}`);
          throw fallbackError;
        }
      }
    }

    // Click the last cross - OPTIMIZED version
    await this.clickLastCrossOptimized(timeoutSeconds);
  }

  /**
   * Scroll + click last cross with retries to avoid stale element on Jenkins.
   * 
   * @param {number} timeoutSeconds - Timeout in seconds (default: 10)
   */
  async clickLastCrossWithRetry(timeoutSeconds = 10) {
    const lastCrossLocator = this.page.locator("(//div[@class='cross pointer'])[last()]");

    const maxRetry = 3;

    for (let attempt = 1; attempt <= maxRetry; attempt++) {
      try {
        console.log(`Attempt ${attempt}: scrolling to lastCross`);
        await lastCrossLocator.scrollIntoViewIfNeeded({ timeout: timeoutSeconds * 1000 });
        await lastCrossLocator.click({ timeout: timeoutSeconds * 1000 });

        console.log("❌ Clicked FAIL (cross) for last inspection.");
        return;

      } catch (error) {
        // Check if it's a stale element or detached error
        const isStaleOrDetached = error.message.includes('stale') ||
          error.message.includes('detached') ||
          error.message.includes('not attached');

        if (isStaleOrDetached && attempt < maxRetry) {
          console.log(`Got stale/detached element on lastCross, retrying... (attempt ${attempt})`);
          await this.page.waitForTimeout(1000);
          continue;
        }

        // Try JS click as last resort on final attempt
        if (attempt === maxRetry) {
          try {
            await lastCrossLocator.evaluate(el => el.click());
            console.log("❌ Clicked FAIL (cross) for last inspection (JS fallback).");
            return;
          } catch (jsError) {
            console.log(`⚠️ Failed to click lastCross after ${maxRetry} attempts`);
            throw error;
          }
        }

        throw error;
      }
    }
  }

  /**
   * OPTIMIZED: Click last cross with reduced waits and retries.
   * 
   * @param {number} timeoutSeconds - Timeout in seconds (default: 5)
   */
  async clickLastCrossOptimized(timeoutSeconds = 5) {
    const lastCrossLocator = this.page.locator("(//div[@class='cross pointer'])[last()]");

    const maxRetry = 2; // Reduced from 3 to 2

    for (let attempt = 1; attempt <= maxRetry; attempt++) {
      try {
        // Direct click without scrollIntoView first
        await lastCrossLocator.click({ timeout: timeoutSeconds * 1000 });
        console.log("❌ Clicked FAIL (cross) for last inspection.");
        return;

      } catch (error) {
        // Try JS click immediately on failure
        if (attempt === maxRetry) {
          try {
            await lastCrossLocator.evaluate(el => el.click());
            console.log("❌ Clicked FAIL (cross) for last inspection (JS fallback).");
            return;
          } catch (jsError) {
            console.log(`⚠️ Failed to click lastCross after ${maxRetry} attempts`);
            throw error;
          }
        }

        // Short wait before retry (reduced from 1000ms to 500ms)
        await this.page.waitForTimeout(500);
      }
    }
  }

  /**
   * Click Tick icon at given index.
   * 
   * @param {number} index - The index of the tick element (1-based)
   * @param {number} timeoutSeconds - Timeout in seconds (default: 10)
   */
  async clickTickAt(index, timeoutSeconds = 10) {
    const tickLocator = this.page.locator(`(//div[@class='tick pointer'])[${index}]`);
    await this.safeClick(tickLocator, timeoutSeconds);
    console.log(`✅ Clicked TICK at index ${index}`);
  }

  /**
   * Click Warning (view) icon at given index.
   * 
   * @param {number} index - The index of the view element (1-based)
   * @param {number} timeoutSeconds - Timeout in seconds (default: 10)
   */
  async clickViewAt(index, timeoutSeconds = 10) {
    const viewLocator = this.page.locator(`(//div[@class='view pointer'])[${index}]`);
    await this.safeClick(viewLocator, timeoutSeconds);
    console.log(`⚠️ Clicked VIEW (warning/info) at index ${index}`);
  }

  /**
   * Click Cross icon at given index.
   * 
   * @param {number} index - The index of the cross element (1-based)
   * @param {number} timeoutSeconds - Timeout in seconds (default: 10)
   */
  async clickCrossAt(index, timeoutSeconds = 10) {
    const crossLocator = this.page.locator(`(//div[@class='cross pointer'])[${index}]`);
    await this.safeClick(crossLocator, timeoutSeconds);
    console.log(`❌ Clicked CROSS at index ${index}`);
  }

  /**
   * Safe Click Helper - scrolls to element and clicks with fallback to JS click.
   * 
   * @param {Locator} locator - Playwright locator object
   * @param {number} timeoutSeconds - Timeout in seconds (default: 10)
   */
  async safeClick(locator, timeoutSeconds = 10) {
    try {
      await locator.scrollIntoViewIfNeeded({ timeout: timeoutSeconds * 1000 });
      await locator.waitFor({ state: 'visible', timeout: timeoutSeconds * 1000 });
      await locator.click({ timeout: timeoutSeconds * 1000 });
    } catch (error) {
      // Fallback to JavaScript click
      try {
        const element = await locator.elementHandle({ timeout: timeoutSeconds * 1000 });
        if (element) {
          await element.evaluate(el => el.click());
        } else {
          console.log(`⚠️ Could not click element: ${locator}`);
          throw error;
        }
      } catch (fallbackError) {
        console.log(`⚠️ Could not click element: ${locator}`);
        throw fallbackError;
      }
    }
  }

  /**
   * Verify Icon State (Tick, Warning, Cross) with polling on img src.
   * 
   * @param {string} cssClass - The CSS class of the icon container ('tick', 'view', 'cross')
   * @param {string} baseName - The base name of the icon file (e.g., 'tick', 'view', 'cross')
   * @param {number} index - The index of the icon (1-based)
   * @param {boolean} expectedSelected - Whether the icon should be in selected state (white version)
   * @param {number} timeoutSeconds - Timeout in seconds (default: 10)
   */
  async verifyIconState(cssClass, baseName, index, expectedSelected, timeoutSeconds = 10) {
    const expectedFragment = expectedSelected ? `/${baseName}-white.svg` : `/${baseName}.svg`;
    const matched = await this.waitForIconSrc(cssClass, index, expectedFragment, timeoutSeconds);

    if (!matched) {
      let finalSrc = null;
      try {
        finalSrc = await this.getIconSrc(cssClass, index, 2);
      } catch (ignored) {
        // Ignore error
      }

      throw new Error(
        `Expected ${cssClass} #${index} src to contain '${expectedFragment}', but got '${finalSrc}'`
      );
    }
    console.log(`✅ ${cssClass} #${index} ${expectedSelected ? 'selected' : 'unselected'} — contains '${expectedFragment}'`);
  }

  /**
   * Poll img src until it contains expectedFragment or times out.
   * 
   * @param {string} cssClass - The CSS class of the icon container
   * @param {number} index - The index of the icon (1-based)
   * @param {string} expectedFragment - The expected fragment in the src attribute
   * @param {number} timeoutSeconds - Timeout in seconds
   * @returns {Promise<boolean>} - True if the expected fragment is found, false otherwise
   */
  async waitForIconSrc(cssClass, index, expectedFragment, timeoutSeconds) {
    let elapsed = 0;
    const stepMs = 250;

    while (elapsed < timeoutSeconds * 1000) {
      let src = null;

      try {
        src = await this.getIconSrc(cssClass, index, 2); // short timeout per attempt
      } catch (error) {
        console.log(`⚠️ waitForIconSrc: error while getting src for ${cssClass} #${index}: ${error.constructor.name} – will retry`);
      }

      if (src && src.includes(expectedFragment)) {
        return true;
      }

      await this.page.waitForTimeout(stepMs);
      elapsed += stepMs;
    }

    return false;
  }

  /**
   * Get Icon SRC for verification.
   * 
   * @param {string} cssClass - The CSS class of the icon container
   * @param {number} index - The index of the icon (1-based)
   * @param {number} timeoutSeconds - Timeout in seconds (default: 10)
   * @returns {Promise<string|null>} - The src attribute value or null if not found
   */
  async getIconSrc(cssClass, index, timeoutSeconds = 10) {
    const imgLocator = this.page.locator(`(//div[@class='${cssClass} pointer']/img)[${index}]`);

    try {
      // Scroll so it's actually in view on headless Jenkins
      await imgLocator.scrollIntoViewIfNeeded({ timeout: timeoutSeconds * 1000 });

      // Wait for element to be visible (don't fail the test here)
      const isVisible = await imgLocator.isVisible({ timeout: timeoutSeconds * 1000 }).catch(() => false);

      if (!isVisible) {
        console.log(`${cssClass} #${index} not visible yet`);
        return null;
      }

      const src = await imgLocator.getAttribute('src');
      console.log(`${cssClass} #${index} src => ${src}`);
      return src;

    } catch (error) {
      if (error.name === 'StaleElementReferenceException' || error.message.includes('stale')) {
        console.log(`⚠️ getIconSrc: stale element for ${cssClass} #${index}, will retry in next poll`);
        return null;
      }
      console.log(`⚠️ getIconSrc: unexpected error for ${cssClass} #${index}: ${error.constructor.name} – ${error.message}`);
      return null;
    }
  }

  /**
   * Clicks the Add Technician Plus button.
   */
  async clickAddTechnicianPlusBtn() {
    await this.addTechnicianPlusBtn.click();
    console.log('✅ Clicked Add Technician Plus button');
  }

  /**
   * Clicks the Primary Tech dropdown.
   */
  async clickPrimaryTechDropdown() {
    await this.primaryTechDropdown.click();
    console.log('✅ Clicked Primary Tech dropdown');
  }

  /**
   * Selects a technician by name from the dropdown list.
   * @param {string} techName - The name of the technician to select
   */
  async selectTechnicianByName(techName) {
    const techOptionLocator = this.page.locator(
      `(//li[contains(@class,'dropdown-list-item')]//span[contains(@class,'text-truncate') and normalize-space()='${techName}'])[1]`
    );
    await techOptionLocator.waitFor({ state: 'visible', timeout: 10000 });
    await techOptionLocator.click();
    console.log(`✅ Selected technician: ${techName}`);
  }

  /**
   * Clicks the Add Tech Save button.
   */
  async clickAddTechSaveBtn() {
    await this.addTechSaveBtn.click();
    console.log('✅ Clicked Add Tech Save button');
    // Add 2 second delay after clicking Add Tech Save button
    await this.page.waitForTimeout(2000);
    console.log('✅ Waited 2 seconds after Add Tech Save button click');
  }

  /**
   * Clicks the Inspection Ellipsis Dropdown (3 vertical dots).
   */
  async clickInspectionEllipsisDropdown() {
    await this.inspectionEllipsisDropdown.click();
    console.log('✅ Clicked Inspection Ellipsis Dropdown');
  }

  /**
   * Clicks the FIRST Inspection Ellipsis Dropdown (3 vertical dots).
   * Use this method when there are multiple inspection ellipsis dropdowns on the page.
   */
  async clickInspectionEllipsisDropdownFirst() {
    await this.inspectionEllipsisDropdownFirst.click();
    console.log('✅ Clicked First Inspection Ellipsis Dropdown');
  }

  /**
   * Clicks the Delete option in the ellipsis dropdown menu (opens Delete Inspection dialog).
   */
  async clickEllipsisMenuDelete() {
    await this.ellipsisMenuDeleteOption.waitFor({ state: 'visible', timeout: 10000 });
    await this.ellipsisMenuDeleteOption.click();
    console.log('✅ Clicked Delete option in ellipsis dropdown');
  }

  async clickinspectionEllipsisDropdownWithhoutTech() {
    await this.inspectionEllipsisDropdownWithhoutTech.click();
    console.log('✅ Clicked Inspection Ellipsis Dropdown');
  }

  /**
   * Clicks the View as Technician option from dropdown.
   */
  async clickViewAsTechnician() {
    await this.viewAsTechnicianOption.click();
    console.log('✅ Clicked View as Technician');
  }

  async clickviewAsTechnicianOptionTechNotAssigned() {
    await this.viewAsTechnicianOptionTechNotAssigned.click();
    console.log('✅ Clicked View as Technician');
  }

  /**
   * Clicks the Dismiss button in Tech App dialog.
   */
  async clickTechAppDismiss() {
    await this.techAppDismissButton.click();
    console.log('✅ Clicked Tech App Dismiss button');
  }

  /**
   * Verifies Service Detail header is present.
   * @param {object} expect - Playwright expect object
   * @param {number} timeoutSeconds - Timeout in seconds (default: 10)
   */
  async verifyServiceDetailHeaderPresent(expect, timeoutSeconds = 10) {
    await this.serviceDetailHeader.waitFor({ state: 'visible', timeout: timeoutSeconds * 1000 });
    await expect(this.serviceDetailHeader).toBeVisible();
    console.log('✅ Verified Service Detail header is present');
  }

  /**
   * Verifies A/C Inspection text is present.
   * @param {object} expect - Playwright expect object
   * @param {number} timeoutSeconds - Timeout in seconds (default: 10)
   */
  async verifyACInspectionTextPresent(expect, timeoutSeconds = 10) {
    await this.acInspectionText.waitFor({ state: 'visible', timeout: timeoutSeconds * 1000 });
    await expect(this.acInspectionText).toBeVisible();
    console.log('✅ Verified A/C Inspection text is present');
  }

  async addTechnicianCannedNotes(expect, timeoutSeconds = 10) {
    await this.technicianCannedNotes.waitFor({ state: 'visible', timeout: timeoutSeconds * 1000 });
    await this.technicianCannedNotes.click();
    console.log('Verified Canned Notes Added');
  }

  /**
   * Waits for Start Inspection button to be visible and clicks it.
   * @param {number} timeoutSeconds - Timeout in seconds (default: 30)
   */
  async waitForAndClickStartInspection(timeoutSeconds = 30) {
    await this.startInspectionButton.waitFor({ state: 'visible', timeout: timeoutSeconds * 1000 });
    await this.safeClick(this.startInspectionButton, timeoutSeconds);
    console.log('✅ Clicked Start Inspection button');
  }

  async clickStartButton(timeoutSeconds = 30) {
    await this.startButton.waitFor({ state: 'visible', timeout: timeoutSeconds * 1000 });
    await this.startButton.click();
    console.log('✅ Clicked Start Inspection button');
  }

  /**
   * Clicks the Start Unauthorized Service Confirm button (with retry).
   * Includes a 2-second delay before clicking and retries once.
   */
  async clickStartUnauthorizedServiceConfirm() {
    // First attempt with delay
    await this.page.waitForTimeout(2000);
    await this.startUnauthorizedServiceConfirm.click();
    console.log('✅ Clicked Start Unauthorized Service Confirm button (first click)');

    // Second attempt with delay (as per Katalon script)
    await this.page.waitForTimeout(2000);
    await this.startUnauthorizedServiceConfirm.click();
    console.log('✅ Clicked Start Unauthorized Service Confirm button (second click)');
  }

  /**
   * Sets text in the technician notes textarea (id='V').
   * @param {string} noteText - The text to set in the notes field
   */
  async setTechnicianNotesTextarea(noteText) {
    await this.technicianNotesTextarea.fill(noteText);
    console.log(`✅ Set technician notes: ${noteText}`);
  }

  /**
   * Clicks the Inspection Start button (dialog-btn-success).
   */
  async clickInspectionStart() {
    await this.inspectionStartButton.click();
    console.log('✅ Clicked Inspection Start button');
  }

  /**
   * Verifies Preview Report button is present.
   * @param {object} expect - Playwright expect object
   * @param {number} timeoutSeconds - Timeout in seconds (default: 5)
   */
  async verifyPreviewReportButtonPresent(expect, timeoutSeconds = 5) {
    await this.page.waitForTimeout(2000); // Wait 2 seconds as per Katalon script
    await this.previewReportButton.waitFor({ state: 'visible', timeout: timeoutSeconds * 1000 });
    await expect(this.previewReportButton).toBeVisible();
    console.log('✅ Verified Preview Report button is present');
  }

  /**
   * Uploads multiple images to failed inspection attachment input.
   * @param {number} startIndex - Starting index for images (e.g. 1)
   * @param {number} endIndex - Ending index for images (e.g. 1)
   * @param {string} basePath - Base path to the images folder
   * @param {string} extension - File extension (default: 'jpg')
   */
  async uploadFailedInspectionImages(startIndex, endIndex, basePath, extension = 'jpg') {
    const path = require('path');

    for (let i = startIndex; i <= endIndex; i++) {
      try {
        const filePath = path.join(basePath, `images-0${i}.${extension}`);
        console.log(`Uploading failed inspection image index ${i}: ${filePath}`);

        await this.attachmentInput.setInputFiles(filePath);
        await this.page.waitForTimeout(1000);

        console.log(`✅ Uploaded failed inspection image ${i}`);
      } catch (error) {
        console.error(`Error uploading failed inspection image at index ${i}:`, error.message);
        throw error;
      }
    }
  }

  /**
   * Uploads a video to failed inspection using the video input element.
   * This function uses the video file input that accepts video files (accept="video/*").
   * Targets the first input that accepts ONLY video (not video and image combined).
   * @param {string} videoName - Name of the video file (e.g. 'video-01')
   * @param {string} basePath - Base path to the video folder (e.g. 'D:\\AL\\Automation-Code\\alplaywright\\test-data\\dvi')
   * @param {string} extension - File extension (default: 'mp4')
   */
  async uploadFailedInspectionVideo(videoName, basePath, extension = 'mp4') {
    const path = require('path');

    try {
      const filePath = path.join(basePath, `${videoName}.${extension}`);
      console.log(`Uploading failed inspection video: ${filePath}`);

      // Use the video input locator that accepts ONLY video files (not video and image)
      // Based on the HTML: <input type="file" class="attachment-input ng-star-inserted" accept="video/*">
      // Using exact match for accept attribute to avoid matching accept="video/*,image/*"
      const videoInput = this.page.locator("input[type='file'][accept='video/*']").first();
      await videoInput.setInputFiles(filePath);

      // Wait for the uploaded video to be visible
      await this.techuploadedVideoVisible.waitFor({ state: 'visible', timeout: 10000 });
      console.log(`✅ Uploaded failed inspection video: ${videoName}`);
    } catch (error) {
      console.error(`Error uploading failed inspection video ${videoName}:`, error.message);
      throw error;
    }
  }

  /**
   * Clicks the Tech Image Upload Done button.
   */
  async clickTechImageUploadDoneBtn() {
    await this.techImageUploadDoneBtn.click();
    console.log('✅ Clicked Tech Image Upload Done button');
  }

  // ========== Brakes Inspection Methods ==========

  /**
   * Clicks the Brakes Inspection chevron to expand.
   */
  async clickBrakesInspectionChevron() {
    await this.brakesInspectionChevron.click();
    console.log('✅ Clicked Brakes Inspection chevron');
  }

  /**
   * Clicks the Brakes Automated Brakes Checkbox.
   */
  async clickBrakesAutomatedCheckbox() {
    await this.brakesAutomatedCheckbox.click();
    console.log('✅ Clicked Brakes Automated Brakes Checkbox');
  }

  /**
   * Verifies Brakes Inspection name is visible.
   * @param {object} expect - Playwright expect object
   * @param {number} timeoutSeconds - Timeout in seconds (default: 10)
   */
  async verifyBrakesInspectionVisible(expect, timeoutSeconds = 10) {
    await this.brakesInspectionName.waitFor({ state: 'visible', timeout: timeoutSeconds * 1000 });
    await expect(this.brakesInspectionName).toBeVisible();
    console.log('✅ Verified Brakes Inspection is visible');
  }

  /**
   * Clicks the View Inspection button.
   */
  async clickViewInspectionBtn() {
    await this.viewInspectionBtn.click();
    console.log('✅ Clicked View Inspection button');
  }

  /**
   * Clicks the View Inspection button (button.btn.btn-view-inspection).
   * Use after deleting an inspection to open the inspection view.
   * @param {number} timeoutSeconds - Timeout in seconds (default: 10)
   */
  async clickViewInspectionButton(timeoutSeconds = 10) {
    await this.viewInspectionButton.waitFor({ state: 'visible', timeout: timeoutSeconds * 1000 });
    await this.viewInspectionButton.click();
    console.log('✅ Clicked View Inspection button (btn-view-inspection)');
  }

  async clickEditInspectionButton(timeoutSeconds = 10) {
    await this.editInspectionButton.waitFor({ state: 'visible', timeout: timeoutSeconds * 1000 });
    await this.editInspectionButton.click();
    console.log('✅ Clicked View Inspection button (btn-view-inspection)');
  }

  /**
   * Clicks the Passenger Tyre Cross button with scroll and retry logic.
   * Handles cases where the element might be intercepted by footer.
   */
  async clickPassengerTyreCross() {
    await this.passengerTyreCross.waitFor({ state: 'visible', timeout: 15000 });
    await this.passengerTyreCross.scrollIntoViewIfNeeded({ timeout: 10000 });

    try {
      await this.passengerTyreCross.click();
      console.log('✅ Clicked Passenger Tyre Cross button');
    } catch (e) {
      // If intercepted by footer, force-click with JS
      await this.passengerTyreCross.evaluate(el => {
        el.scrollIntoView(true);
      });
      await this.page.waitForTimeout(500);
      await this.passengerTyreCross.evaluate(el => el.click());
      console.log('✅ Clicked Passenger Tyre Cross button (JS fallback)');
    }
  }

  /**
   * Clicks the Tyre Pressure Low button.
   */
  async clickTyrePressureLowBtn() {
    await this.tyrePressureLowBtn.click();
    console.log('✅ Clicked Tyre Pressure Low button');
  }

  /**
   * Clicks the Tyre Conditions 3/32" button.
   */
  async clickTyreConditions332Btn() {
    await this.tyreConditions332Btn.click();
    console.log('✅ Clicked Tyre Conditions 3/32" button');
  }

  /**
   * Sets the Tyre Pressure text box value.
   * @param {string} value - The pressure value to set (e.g., "10")
   */
  async setTyrePressure(value) {
    await this.tyrePressureTextBox.fill(value);
    console.log(`✅ Set Tyre Pressure to: ${value}`);
  }

  /**
   * Clicks the Vehicle Overview Back button.
   */
  async clickVehicleOverviewBackBtn() {
    await this.vehicleOverviewBackBtn.click();
    console.log('✅ Clicked Vehicle Overview Back button');
  }

  /**
   * Verifies the 10 psi tag is visible.
   * @param {object} expect - Playwright expect object
   * @param {number} timeoutSeconds - Timeout in seconds (default: 10)
   */
  async verifyTenPsiTag(expect, timeoutSeconds = 10) {
    await expect(this.tenPsiTag).toBeVisible({ timeout: timeoutSeconds * 1000 });
    console.log('✅ Verified 10 psi tag is visible');
  }

  /**
   * Verifies the 3/32" tread tag is visible.
   * @param {object} expect - Playwright expect object
   * @param {number} timeoutSeconds - Timeout in seconds (default: 10)
   */
  async verifyTread332Tag(expect, timeoutSeconds = 10) {
    await expect(this.tread332Tag).toBeVisible({ timeout: timeoutSeconds * 1000 });
    console.log('✅ Verified 3/32" tread tag is visible');
  }

  /**
   * Verifies the Tire Pressure Low tag is visible.
   * @param {object} expect - Playwright expect object
   * @param {number} timeoutSeconds - Timeout in seconds (default: 10)
   */
  async verifyTirePressureLowTag(expect, timeoutSeconds = 10) {
    await expect(this.tirePressureLowTag).toBeVisible({ timeout: timeoutSeconds * 1000 });
    console.log('✅ Verified Tire Pressure Low tag is visible');
  }

  /**
   * Clicks the Mark As Complete button.
   */
  async clickMarkAsCompleteBtn() {
    await this.markAsCompleteBtn.click();
    console.log('✅ Clicked Mark As Complete button');
  }

  /**
   * Verifies Brakes Inspection name text.
   * @param {object} expect - Playwright expect object
   * @param {string} expectedText - Expected text (default: "Brakes Inspection")
   */
  async verifyBrakesInspectionText(expect, expectedText = "Brakes Inspection") {
    await expect(this.brakesInspectionName).toHaveText(expectedText);
    console.log(`✅ Verified Brakes Inspection text: ${expectedText}`);
  }

  // ========== SA_61 Specific Methods ==========

  /**
   * Waits for and clicks the Tech Start Inspection button.
   * @param {number} timeoutSeconds - Timeout in seconds (default: 30)
   */
  async clickTechStartInspectionBtn(timeoutSeconds = 30) {
    await this.techStartInspectionBtn.waitFor({ state: 'visible', timeout: timeoutSeconds * 1000 });
    await this.techStartInspectionBtn.click();
    console.log('✅ Clicked Tech Start Inspection button');
  }

  /**
   * Clicks the Confirm Dialog button.
   */
  async clickConfirmDialogBtn() {
    await this.confirmDialogBtn.click();
    console.log('✅ Clicked Confirm Dialog button');
  }

  /**
   * Clicks the View as Admin button.
   */
  async clickViewAsAdminBtn() {
    await this.viewAsAdminBtn.click();
    console.log('✅ Clicked View as Admin button');
  }

  /**
   * Clicks the Services Tab button (AL button).
   */
  async clickServicesTabBtn() {
    await this.servicesTabBtn.waitFor({ state: 'visible', timeout: 5000 });
    await this.servicesTabBtn.click();
    console.log('✅ Clicked Services Tab button');
  }

  /**
   * Clicks the Service Complete button.
   */
  async clickServiceCompleteBtn() {
    await this.serviceCompleteBtn.click();
    console.log('✅ Clicked Service Complete button');
  }

  /**
   * Verifies the Completed status text is visible.
   * @param {object} expect - Playwright expect object
   * @param {number} timeoutSeconds - Timeout in seconds (default: 10)
   */
  async verifyCompletedStatusTextVisible(expect, timeoutSeconds = 10) {
    await expect(this.completedStatusText).toBeVisible({ timeout: timeoutSeconds * 1000 });
    console.log('✅ Verified Completed status text is visible');
  }

  /**
   * Selects a service by name using dynamic locator (for SA_61).
   * @param {string} serviceName - The name of the service to select
   * @param {number} timeoutSeconds - Timeout in seconds (default: 10)
   */
  async selectServiceByNameDynamic(serviceName, timeoutSeconds = 10) {
    const serviceLocator = this.page.locator(`//p[normalize-space()='${serviceName}']`);
    await serviceLocator.waitFor({ state: 'visible', timeout: timeoutSeconds * 1000 });
    await serviceLocator.click();
    console.log(`✅ Selected service: ${serviceName}`);
  }

  // ========== Inspection Report Send Methods (RDP-12) ==========

  /**
   * Clicks the Send button dropdown (chevron down icon).
   * @param {number} timeoutSeconds - Timeout in seconds (default: 10)
   */
  async clickSendBtnDropDown(timeoutSeconds = 10) {
    await this.sendBtnDropDownBtn.waitFor({ state: 'visible', timeout: timeoutSeconds * 1000 });
    await this.sendBtnDropDownBtn.click();
    console.log('✅ Clicked Send button dropdown');
  }

  /**
   * Clicks the Inspection Report option from dropdown.
   * @param {number} timeoutSeconds - Timeout in seconds (default: 10)
   */
  async clickInspectionReportDropDown(timeoutSeconds = 10) {
    await this.inspectionReportDropDownBtn.waitFor({ state: 'visible', timeout: timeoutSeconds * 1000 });
    await this.inspectionReportDropDownBtn.click();
    console.log('✅ Clicked Inspection Report dropdown option');
  }

  /**
   * Clicks the Inspection Report Send button.
   * @param {number} timeoutSeconds - Timeout in seconds (default: 10)
   */
  async clickInspectionReportSend(timeoutSeconds = 10) {
    await this.inspectionReportSendBtn.waitFor({ state: 'visible', timeout: timeoutSeconds * 1000 });
    await this.inspectionReportSendBtn.click();
    console.log('✅ Clicked Inspection Report Send button');
  }

  /**
   * Sends the inspection report via email (combines all three actions).
   * This is a convenience method that:
   * 1. Clicks the send button dropdown
   * 2. Clicks the inspection report option
   * 3. Clicks the send button
   * @param {number} timeoutSeconds - Timeout in seconds (default: 10)
   */
  async sendInspectionReport(timeoutSeconds = 10) {
    await this.clickSendBtnDropDown(timeoutSeconds);
    await this.page.waitForTimeout(1000);
    await this.clickInspectionReportDropDown(timeoutSeconds);
    await this.page.waitForTimeout(1000);
    await this.clickInspectionReportSend(timeoutSeconds);
    console.log('✅ Inspection report sent successfully');
  }

  // ========== Update Vehicle for Order Methods ==========

  /**
   * Verifies 'Update vehicle for this Order' text is visible.
   * Locator: <span _ngcontent-ng-c2460960223=""> Update vehicle for this Order </span>
   * @param {object} expect - Playwright expect object
   * @param {number} timeoutSeconds - Timeout in seconds (default: 10)
   */
  async verifyUpdateVehicleForOrderText(expect, timeoutSeconds = 10) {
    const updateVehicleText = this.page.locator("//span[normalize-space()='Update vehicle for this Order']");
    await updateVehicleText.waitFor({ state: 'visible', timeout: timeoutSeconds * 1000 });
    await expect(updateVehicleText).toBeVisible();
    console.log('✅ Verified "Update vehicle for this Order" text is visible');
  }

  /**
   * Clicks the Confirm button (dialog-btn-success).
   * @param {number} timeoutSeconds - Timeout in seconds (default: 10)
   */
  async clickConfirmButton(timeoutSeconds = 10) {
    const confirmButton = this.page.locator("//button[@id='dialog-btn-success']");
    await confirmButton.waitFor({ state: 'visible', timeout: timeoutSeconds * 1000 });
    await confirmButton.click();
    console.log('✅ Clicked Confirm button');
  }

  // ========== Refresh Validation Methods (ValidateInspectionChangesAreNotLostAfterRefresh) ==========

  /**
   * Verifies the Completed status tag is visible in the list view (status-tag completed-tag).
   * @param {object} expect - Playwright expect object
   * @param {number} timeoutSeconds - Timeout in seconds (default: 10)
   */
  async verifyStatusTagCompletedListVisible(expect, timeoutSeconds = 10) {
    await this.statusTagCompletedList.first().waitFor({ state: 'visible', timeout: timeoutSeconds * 1000 });
    await expect(this.statusTagCompletedList.first()).toBeVisible();
    await expect(this.statusTagCompletedList.first()).toHaveText('Completed');
    console.log('✅ Verified Completed tag is shown in list view');
  }

  /**
   * Verifies the Completed value tag is visible in the inspection detail view (value completed-tag).
   * @param {object} expect - Playwright expect object
   * @param {number} timeoutSeconds - Timeout in seconds (default: 10)
   */
  async verifyValueCompletedTagVisible(expect, timeoutSeconds = 10) {
    await this.valueCompletedTag.waitFor({ state: 'visible', timeout: timeoutSeconds * 1000 });
    await expect(this.valueCompletedTag).toBeVisible();
    await expect(this.valueCompletedTag).toHaveText('Completed');
    console.log('✅ Verified Completed is shown in detail view');
  }

  /**
   * Clicks the AA tab (span with class initial font-bold).
   */
  async clickServicesTabAAInitial() {
    await this.servicesTabAAInitial.waitFor({ state: 'visible', timeout: 10000 });
    await this.servicesTabAAInitial.click();
    console.log('✅ Clicked AA tab (initial font-bold)');
  }

  /**
   * Verifies "Ashar Autoleap" text is visible (div.pl-2.font-16.font-600).
   * @param {object} expect - Playwright expect object
   * @param {number} timeoutSeconds - Timeout in seconds (default: 10)
   */
  async verifyAsharAutoleapVisible(expect, timeoutSeconds = 10) {
    await this.asharAutoleapText.waitFor({ state: 'visible', timeout: timeoutSeconds * 1000 });
    await expect(this.asharAutoleapText).toBeVisible();
    await expect(this.asharAutoleapText).toHaveText('Ashar Autoleap');
    console.log('✅ Verified Ashar Autoleap is displayed');
  }

  /**
   * Verifies that the Delete option is NOT available in the technician card.
   * This validates that once an inspection is started, the delete option should not be present.
   * @param {object} expect - Playwright expect object
   * @param {number} timeoutSeconds - Timeout in seconds (default: 5)
   */
  async verifyDeleteOptionNotAvailable(expect, timeoutSeconds = 5) {
    // Locator for Delete button/text in the technician card footer or action area
    // Based on common patterns, Delete option could be in button or span with text 'Delete'
    const deleteOption = this.page.locator("//div[contains(@class,'tech-info-body')]//span[normalize-space()='Delete'] | //div[contains(@class,'tech-info-body')]//button[normalize-space()='Delete']");
    
    // Verify Delete option is NOT visible
    await expect(deleteOption).not.toBeVisible({ timeout: timeoutSeconds * 1000 });
    console.log('✅ Verified Delete option is NOT available (inspection started)');
  }

  /**
   * Verifies uploaded images (Remove button count), notes and tick selections are intact after refresh.
   * Uses Technician Notes textarea (id="V") in the inspection modal for notes check.
   * Validates that all tick icons are in selected state (tick-white.svg) from clickAllTicks earlier.
   * @param {object} expect - Playwright expect object
   * @param {number} expectedImageCount - Expected number of uploaded images (Remove buttons), e.g. 4
   * @param {string} expectedNotesText - Expected notes text (e.g. "Automation-Notes Adding")
   * @param {number} timeoutSeconds - Timeout in seconds (default: 10)
   */
  async verifyUploadedImagesAndActionsIntact(expect, expectedImageCount = 4, expectedNotesText, timeoutSeconds = 10) {
    // Validate Remove buttons count (one per uploaded image)
    const removeButton = this.page.getByText('Remove');
    await expect(removeButton).toHaveCount(expectedImageCount, { timeout: timeoutSeconds * 1000 });
    console.log(`✅ Verified ${expectedImageCount} uploaded images (Remove buttons) are present`);

    // Validate notes are intact — use Technician Notes in inspection modal only (not generic id="V")
    if (expectedNotesText) {
      await this.technicianNotesInModalTextarea.waitFor({ state: 'visible', timeout: timeoutSeconds * 1000 }).catch(() => { });
      await expect(this.technicianNotesInModalTextarea).toHaveValue(expectedNotesText, { timeout: timeoutSeconds * 1000 });
      console.log('✅ Verified notes are intact (Technician Notes in modal)');
    }

    // Validate tick selections from clickAllTicks are intact — all tick icons should be selected (tick-white.svg)
    const tickImages = this.page.locator("//div[@class='tick pointer']/img[@class='icon-size']");
    const tickCount = await tickImages.count();
    expect(tickCount).toBeGreaterThan(0);
    for (let i = 0; i < tickCount; i++) {
      const src = await tickImages.nth(i).getAttribute('src');
      expect(src).toContain('tick-white.svg');
    }
    console.log(`✅ Verified inspection tick actions are intact (${tickCount} ticks in selected state)`);
  }

  // ========== Multiple Inspections Status Validation Methods ==========

  /**
   * Verifies that a specific inspection has 'Completed' status.
   * @param {object} expect - Playwright expect object
   * @param {string} inspectionName - The name of the inspection (e.g., 'A/C Inspection')
   * @param {number} timeoutSeconds - Timeout in seconds (default: 10)
   */
  async verifyInspectionStatusCompleted(expect, inspectionName, timeoutSeconds = 10) {
    const completedStatusLocator = this.page.locator(
      `//div[contains(@class,'inspection-header')]//span[contains(@class,'inspection-title')]//strong[normalize-space()='${inspectionName}']/ancestor::div[contains(@class,'inspection-header')]//div[contains(@class,'status-tag') and contains(@class,'completed-tag') and normalize-space()='Completed']`
    );
    await completedStatusLocator.waitFor({ state: 'visible', timeout: timeoutSeconds * 1000 });
    await expect(completedStatusLocator).toBeVisible();
    await expect(completedStatusLocator).toHaveText('Completed');
    console.log(`✅ Verified '${inspectionName}' status is 'Completed'`);
  }

  /**
   * Verifies that a specific inspection has 'To Do' status.
   * @param {object} expect - Playwright expect object
   * @param {string} inspectionName - The name of the inspection (e.g., 'A/C Inspection')
   * @param {number} timeoutSeconds - Timeout in seconds (default: 10)
   */
  async verifyInspectionStatusToDo(expect, inspectionName, timeoutSeconds = 10) {
    const toDoStatusLocator = this.page.locator(
      `//div[contains(@class,'inspection-header')]//span[contains(@class,'inspection-title')]//strong[normalize-space()='${inspectionName}']/ancestor::div[contains(@class,'inspection-header')]//div[contains(@class,'status-tag') and contains(@class,'todo-tag') and normalize-space()='To Do']`
    );
    await toDoStatusLocator.waitFor({ state: 'visible', timeout: timeoutSeconds * 1000 });
    await expect(toDoStatusLocator).toBeVisible();
    await expect(toDoStatusLocator).toHaveText('To Do');
    console.log(`✅ Verified '${inspectionName}' status is 'To Do'`);
  }

  /**
   * Verifies multiple inspection statuses at once.
   * @param {object} expect - Playwright expect object
   * @param {Array<{name: string, status: string}>} inspections - Array of inspection objects with name and expected status
   * @param {number} timeoutSeconds - Timeout in seconds (default: 10)
   * @example
   * await inspectionPage.verifyMultipleInspectionStatuses(expect, [
   *   { name: 'A/C Inspection', status: 'Completed' },
   *   { name: 'Brakes Inspection', status: 'To Do' }
   * ]);
   */
  async verifyMultipleInspectionStatuses(expect, inspections, timeoutSeconds = 10) {
    console.log(`Verifying ${inspections.length} inspection status(es)...`);
    
    for (let i = 0; i < inspections.length; i++) {
      const { name, status } = inspections[i];
      
      if (status === 'Completed') {
        await this.verifyInspectionStatusCompleted(expect, name, timeoutSeconds);
      } else if (status === 'To Do') {
        await this.verifyInspectionStatusToDo(expect, name, timeoutSeconds);
      } else {
        console.log(`⚠️ Unknown status '${status}' for inspection '${name}'`);
      }
    }
    
    console.log(`✅ All ${inspections.length} inspection statuses verified successfully!`);
  }

  // ========== Video Upload Validation Methods (ALP-18783 RDTP-13) ==========

  /**
   * Clicks on the gallery icon with count badge.
   * HTML: <div class="action"><img src="assets/img/icon/gallery.svg"><div class="count-badge">1</div></div>
   * @param {number} timeoutSeconds - Timeout in seconds (default: 10)
   */
  async clickGalleryIconWithBadge(timeoutSeconds = 10) {
    const galleryIcon = this.page.locator("//div[@class='action'][.//img[contains(@src,'gallery.svg')]][.//div[@class='count-badge']]");
    await galleryIcon.waitFor({ state: 'visible', timeout: timeoutSeconds * 1000 });
    await galleryIcon.click();
    console.log('✅ Clicked gallery icon with count badge');
  }

  /**
   * Clicks on the attachment count (video thumbnail).
   * HTML: <span class="attachment-count ng-star-inserted">1</span>
   * @param {number} timeoutSeconds - Timeout in seconds (default: 10)
   */
  async clickAttachmentCount(timeoutSeconds = 10) {
    const attachmentCount = this.page.locator("//span[contains(@class,'attachment-count') and normalize-space()='1']");
    await attachmentCount.waitFor({ state: 'visible', timeout: timeoutSeconds * 1000 });
    await attachmentCount.click();
    console.log('✅ Clicked attachment count (video thumbnail)');
  }

  /**
   * Verifies that a video element is present and its source contains 'mp4'.
   * HTML: <video controls><source type="video/mp4" src="https://..."></video>
   * @param {object} expect - Playwright expect object
   * @param {number} timeoutSeconds - Timeout in seconds (default: 10)
   */
  async verifyVideoSourceContainsMp4(expect, timeoutSeconds = 10) {
    const videoSource = this.page.locator("//video//source[@type='video/mp4']");
    await videoSource.waitFor({ state: 'visible', timeout: timeoutSeconds * 1000 });
    await expect(videoSource).toBeVisible();
    
    const src = await videoSource.getAttribute('src');
    expect(src).toContain('.mp4');
    console.log(`✅ Verified video source contains mp4: ${src}`);
  }

  // ========== Customer Preview Methods (ALP-16442) ==========

  /**
   * Clicks the 'Customer Preview' button.
   * HTML: <span>Customer Preview</span>
   * @param {number} timeoutSeconds - Timeout in seconds (default: 10)
   */
  async clickCustomerPreview(timeoutSeconds = 10) {
    const customerPreviewButton = this.page.locator("//span[normalize-space()='Customer Preview']");
    await customerPreviewButton.waitFor({ state: 'visible', timeout: timeoutSeconds * 1000 });
    await customerPreviewButton.click();
    console.log('✅ Clicked Customer Preview button');
  }
}
module.exports = { InspectionPage };
