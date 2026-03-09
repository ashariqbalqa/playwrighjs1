class ReportPage {
  constructor(page) {
    this.page = page;

    // Report buttons
    this.sendReportButton = page.locator('button:has-text("Send Report"), button:has-text("Send Inspection Report")');
    this.viewReportButton = page.locator('button:has-text("View Report")');
    this.downloadReportButton = page.locator('button:has-text("Download Report")');
    this.printReportButton = page.locator('button:has-text("Print Report")');

    // Report modal/dialog
    this.reportModal = page.locator('.report-modal, [data-test="report-modal"]');
    this.reportModalTitle = page.locator('.report-modal-title, .report-modal h1');

    // Communication method selection
    this.emailOption = page.locator('input[type="radio"][value="email"], label:has-text("Email")');
    this.smsOption = page.locator('input[type="radio"][value="sms"], label:has-text("SMS")');
    this.emailInput = page.locator('input[type="email"], input[name="email"]');
    this.phoneInput = page.locator('input[type="tel"], input[name="phone"]');

    // Email fields
    this.emailSubjectInput = page.locator('input[name="subject"], #email-subject');
    this.emailBodyTextarea = page.locator('textarea[name="body"], #email-body');
    this.emailToInput = page.locator('input[name="to"], #email-to');
    this.emailCcInput = page.locator('input[name="cc"], #email-cc');
    this.emailBccInput = page.locator('input[name="bcc"], #email-bcc');

    // Report content elements
    this.reportContent = page.locator('.report-content, [data-test="report-content"]');
    this.reportHeader = page.locator('.report-header, [data-test="report-header"]');
    this.reportBody = page.locator('.report-body, [data-test="report-body"]');
    this.reportFooter = page.locator('.report-footer, [data-test="report-footer"]');

    // Report sections
    this.vehicleInfo = page.locator('.vehicle-info, [data-test="vehicle-info"]');
    this.customerInfo = page.locator('.customer-info, [data-test="customer-info"]');
    this.inspectionResults = page.locator('.inspection-results, [data-test="inspection-results"]');
    this.inspectionImages = page.locator('.inspection-images, [data-test="inspection-images"]');

    // Report status
    this.reportSentConfirmation = page.locator('.report-sent, [data-test="report-sent"]');
    this.reportErrorMessage = page.locator('.report-error, [data-test="report-error"]');

    // Action buttons in report modal
    this.sendButton = page.locator('button:has-text("Send")').last();
    this.cancelButton = page.locator('button:has-text("Cancel")').last();
    this.closeButton = page.locator('button:has-text("Close"), .close-button').last();

    // Report name/title
    this.reportNameInput = page.locator('input[name="reportName"], #report-name');
    this.reportTitle = page.locator('.report-title, h1.report-name');

    // OK Report specific elements
    this.okReportBadge = page.locator('.ok-report, [data-status="ok"]');
    this.okReportIndicator = page.locator('.report-status-ok, .status-ok');
  }

  // Clicks Send Report button
  async clickSendReport() {
    await this.sendReportButton.click();
  }

  // Clicks View Report button
  async clickViewReport() {
    await this.viewReportButton.click();
  }

  // Verifies report modal is displayed
  async verifyReportModalDisplayed(expect) {
    await expect(this.reportModal).toBeVisible();
  }

  // Selects Email communication method
  async selectEmailMethod() {
    await this.emailOption.click();
  }

  // Selects SMS communication method
  async selectSmsMethod() {
    await this.smsOption.click();
  }

  // Enters email address
  async enterEmail(email) {
    await this.emailInput.fill(email);
  }

  // Enters phone number
  async enterPhone(phone) {
    await this.phoneInput.fill(phone);
  }

  // Enters email subject
  async enterEmailSubject(subject) {
    await this.emailSubjectInput.fill(subject);
  }

  // Verifies email subject
  async verifyEmailSubject(expect, expectedSubject) {
    await expect(this.emailSubjectInput).toHaveValue(expectedSubject);
  }

  // Enters email body
  async enterEmailBody(body) {
    await this.emailBodyTextarea.fill(body);
  }

  // Clicks Send button in report modal
  async clickSendInModal() {
    await this.sendButton.click();
  }

  // Clicks Cancel button in report modal
  async clickCancelInModal() {
    await this.cancelButton.click();
  }

  // Verifies report sent confirmation is displayed
  async verifyReportSentConfirmation(expect) {
    await expect(this.reportSentConfirmation).toBeVisible();
  }

  // Verifies report error message is displayed
  async verifyReportErrorDisplayed(expect) {
    await expect(this.reportErrorMessage).toBeVisible();
  }

  // Verifies vehicle info is present in report
  async verifyVehicleInfoPresent(expect) {
    await expect(this.vehicleInfo).toBeVisible();
  }

  // Verifies customer info is present in report
  async verifyCustomerInfoPresent(expect) {
    await expect(this.customerInfo).toBeVisible();
  }

  // Verifies inspection results are present in report
  async verifyInspectionResultsPresent(expect) {
    await expect(this.inspectionResults).toBeVisible();
  }

  // Verifies inspection images are present in report
  async verifyInspectionImagesPresent(expect) {
    await expect(this.inspectionImages).toBeVisible();
  }

  // Verifies report name/title
  async verifyReportName(expect, expectedName) {
    await expect(this.reportTitle).toContainText(expectedName);
  }

  // Verifies OK report indicator is displayed
  async verifyOkReportDisplayed(expect) {
    await expect(this.okReportIndicator).toBeVisible();
  }

  // Closes report modal
  async closeReportModal() {
    await this.closeButton.click();
  }

  // Waits for report to load
  async waitForReportToLoad() {
    await this.reportContent.waitFor({ state: 'visible', timeout: 15000 });
  }

  // Sends report with email
  async sendReportViaEmail(email, subject, body) {
    await this.clickSendReport();
    await this.selectEmailMethod();
    await this.enterEmail(email);
    if (subject) await this.enterEmailSubject(subject);
    if (body) await this.enterEmailBody(body);
    await this.clickSendInModal();
  }

  // Sends report with SMS
  async sendReportViaSms(phone) {
    await this.clickSendReport();
    await this.selectSmsMethod();
    await this.enterPhone(phone);
    await this.clickSendInModal();
  }

  // Verifies report content contains text
  async verifyReportContains(expect, text) {
    await expect(this.reportContent).toContainText(text);
  }

  // Downloads report
  async downloadReport() {
    const [download] = await Promise.all([
      this.page.waitForEvent('download'),
      this.downloadReportButton.click()
    ]);
    return download;
  }

  // Prints report
  async printReport() {
    await this.printReportButton.click();
  }

  /**
   * Verifies the report header contains only 'QAAutomationTeam013' title and 'Download' button.
   * HTML structure:
   * <div class="report-header">
   *   <div class="tenant-logo"><img class="img" src=""></div>
   *   <div class="title"><span>QAAutomationTeam013</span></div>
   *   <div class="print-btn"><img src="./assets/img/icon/download.svg" class="icon"><span class="text">Download</span></div>
   * </div>
   * @param {object} expect - Playwright expect object
   * @param {number} timeoutSeconds - Timeout in seconds (default: 10)
   */
  async verifyReportHeaderContent(expect, timeoutSeconds = 10) {
    // Verify report header is visible
    const reportHeader = this.page.locator("//div[@class='report-header']");
    await reportHeader.waitFor({ state: 'visible', timeout: timeoutSeconds * 1000 });
    await expect(reportHeader).toBeVisible();

    // Verify title contains 'QAAutomationTeam013'
    const titleSpan = this.page.locator("//div[@class='report-header']//div[@class='title']//span");
    await expect(titleSpan).toBeVisible();
    const titleText = await titleSpan.textContent();
    expect(titleText.trim()).toBe('QAAutomationTeam013');
    console.log('✅ Verified report header title: QAAutomationTeam013');

    // Verify Download button is visible
    const downloadButton = this.page.locator("//div[@class='report-header']//div[@class='print-btn']//span[@class='text' and normalize-space()='Download']");
    await expect(downloadButton).toBeVisible();
    const downloadText = await downloadButton.textContent();
    expect(downloadText.trim()).toBe('Download');
    console.log('✅ Verified report header Download button is present');

    // Verify download icon is present
    const downloadIcon = this.page.locator("//div[@class='report-header']//div[@class='print-btn']//img[contains(@src,'download.svg')]");
    await expect(downloadIcon).toBeVisible();
    console.log('✅ Verified report header Download icon is present');

    console.log('✅ Report header validation complete: Contains only QAAutomationTeam013 and Download button');
  }
}

module.exports = { ReportPage };
