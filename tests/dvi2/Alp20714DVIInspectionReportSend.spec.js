const { test, expect } = require('@playwright/test');
const { LoginPage } = require('../../pages/common/LoginPage');
const { DashboardPage } = require('../../pages/DashboardPage');
const { CatalogPage } = require('../../pages/CatalogPage');
const { InspectionPage } = require('../../pages/ro/InspectionPage');
const { ReportPage } = require('../../pages/ReportPage');
const { ROPage } = require('../../pages/ro/ROPage');
const { VehiclePage } = require('../../pages/vehicles/VehiclePage');
const { GmailHelper } = require('../../utilities/gmailHelper');
const JSONHelper = require('../../utilities/jsonHelper');
const { uploadMultipleImagesSilentByIndex } = require('../../utilities/uploadMultipleImagesByIndex');
const { ToastUtils } = require('../../utilities/toastUtils');
const path = require('path');
// Load env with override so EMAIL/PASSWORD come from .env, not system (e.g. Windows USERNAME=HP)
require('dotenv').config({ path: `.env.${process.env.ENV || 'qa'}`, override: true });

const jsonHelper = new JSONHelper('dvi/dvi2.json');

test.setTimeout(180000); // 3 minutes timeout for all tests

// Common setup for all tests - login and navigate to Inspection Checklists
test.beforeEach(async ({ page }) => {
    // Login (waitForURL is now handled inside login method)
    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await loginPage.login(process.env.EMAIL, process.env.PASSWORD);
});

test('RDP_12 - DVI Inspection Report Send @RDTP', async ({ page, context }) => {
    test.setTimeout(180000); // 3 minutes timeout

    const technicalNotes = "Automation-Notes Adding For AC Inspection Report Send Test";

    // Step 1: Create new RO
    const newPage = await ROPage.createNewROAndGetPage(page, context, expect);
    const roPageNew = new ROPage(newPage);
    const vehiclePage = new VehiclePage(newPage);
    const inspectionPageNew = new InspectionPage(newPage);
    const reportPageNew = new ReportPage(newPage);

    // Step 2: Add New Customer with unique details
    await roPageNew.clickAddNewCustomer();
    const customerData = await roPageNew.addNewCustomerWithUniqueDetails();

    // Step 3: Add New Vehicle with unique details
    await vehiclePage.addNewVehicleWithUniqueDetails();

    // Step 4: Click Inspections Tab
    await inspectionPageNew.clickInspectionsTab();

    // Step 5: Click Add Inspection
    await inspectionPageNew.clickAddInspection();

    // Step 6: Click A/C Inspection chevron to expand
    await inspectionPageNew.clickACInspectionChevron();

    // Step 7: Assert 0w20 Oil & Filter Service present and click it
    const serviceLocator = newPage.locator("(//p[normalize-space()='0w20 Oil & Filter Service'])[last()]");
    await expect(serviceLocator).toBeVisible({ timeout: 10000 });
    await inspectionPageNew.clickServiceByNameLast('0w20 Oil & Filter Service');

    // Step 8: Click inspection checklist Done button
    await inspectionPageNew.clickInspectionServiceSubmitDone();

    // Step 9: Click Services tab
    await roPageNew.clickServicesTab();

    // Step 10: Click A/C Inspection (inspection name span)
    await inspectionPageNew.clickInspectionByName('A/C Inspection');

    // Step 11: Upload images
    const basePath = path.join(process.cwd(), 'test-data', 'dvi');
    await uploadMultipleImagesSilentByIndex(
        newPage,
        inspectionPageNew.uploadTileBaseXpath,
        inspectionPageNew.galleryInputXpath,
        1,
        4,
        basePath,
        "jpg"
    );

    // Validate that Remove button appears for each uploaded image (indices 1-4)
    const removeButton = newPage.getByText('Remove');
    await expect(removeButton).toHaveCount(4);

    // Step 12: Add technical notes
    await inspectionPageNew.setTechnicalNotes(technicalNotes);

    // Step 13: Click all ticks to mark inspection as OK
    await inspectionPageNew.clickAllTicks(1);

    await inspectionPageNew.closeModal();

    // Step 17: Send report via email
    const reportEmail = customerData.customerEmail;
    const emailSubject = `A/C Inspection Report - ${customerData.customerName}`;
    const emailBody = `Dear ${customerData.customerName},\\n\\nPlease find attached your A/C Inspection report.\\n\\nThank you for your business!`;

    // Send inspection report using InspectionPage methods
    await inspectionPageNew.sendInspectionReport(10);



    // const sendReportBtn = reportPage.locator("//button[contains(., 'Send Report') or contains(., 'Send') or contains(., 'Email')]").first();
    // await sendReportBtn.waitFor({ state: 'visible', timeout: 10000 });
    // await sendReportBtn.click();
    // await newPage.waitForTimeout(2000);

    // // Fill email details
    // const emailInputField = reportPage.locator("//input[@type='email' or @name='email' or contains(@placeholder, 'email')]").first();
    // await emailInputField.waitFor({ state: 'visible', timeout: 10000 });
    // await emailInputField.fill(reportEmail);
    // await newPage.waitForTimeout(1000);

    // // Click Send/Submit button in email modal
    // const sendEmailBtn = reportPage.locator("//button[contains(., 'Send') or contains(., 'Submit')]").last();
    // await sendEmailBtn.click();
    // await newPage.waitForTimeout(2000);

    // Step 18: Verify success toast or confirmation
    await ToastUtils.verifyToast(newPage, expect, "Success", "Inspection Sent", 10);

    // Save test data to JSON
    const timestamp = Date.now();
    const testDataToSave = {
        roNumber: customerData.roNumber,
        customerName: customerData.customerName,
        customerEmail: customerData.customerEmail,
        customerPhone: customerData.customerPhone,
        inspectionType: 'A/C Inspection',
        serviceName: '0w20 Oil & Filter Service',
        technicalNotes: technicalNotes,
        reportStatus: 'Checked & OK',
        emailSentTo: reportEmail,
        emailSubject: emailSubject,
        imagesUploaded: 4,
        reportSent: true,
        timestamp
    };
    jsonHelper.write('rdp_12_inspection_report_send', testDataToSave);

    console.log(`Test RDP_12 completed for RO: ${customerData.roNumber}`);
    console.log(`Report sent to: ${reportEmail}`);

    // Step 19: Verify email received in Gmail inbox (similar to Katalon GmailVerficationBySearchQueryLink)
    console.log('\n' + '='.repeat(80));
    console.log('📧 VERIFYING EMAIL RECEIVED IN GMAIL');
    console.log('='.repeat(80));

    const gmail = new GmailHelper();
    // Updated query to search by customer name and inspection
    const gmailQuery = `from:no-reply@myautoleap.com subject:(${customerData.roNumber} ${customerData.customerName} Inspection)`;

    try {
        console.log(`\n🔍 Searching Gmail for: "${gmailQuery}"`);
        console.log(`   Max attempts: 6 (180 seconds wait time)`);

        // Wait for email to arrive (similar to Katalon's maxAttempts with 30 second delays)
        const emailFound = await gmail.waitForEmail(gmailQuery, 6, 30);

        if (emailFound) {
            console.log('\n✅ EMAIL VERIFICATION SUCCESSFUL');

            // Get email details with full HTML body to extract 'View Inspection' link
            const emailData = await gmail.getGmailDataWithFullBody(gmailQuery);

            console.log('\n📧 Email Details:');
            console.log(`   From: ${emailData.from}`);
            console.log(`   Subject: ${emailData.subject}`);
            console.log(`   Date: ${emailData.emailDate}`);
            console.log(`   Message ID: ${emailData.messageId}`);

            // Validate email subject format: "RO Number - Customer Name: Inspection"
            // Expected format: "49911 - Automation 1e183: Inspection"
            const expectedSubjectPattern = new RegExp(`${customerData.roNumber}.*${customerData.customerName}.*Inspection`, 'i');
            const subjectValid = expectedSubjectPattern.test(emailData.subject);

            // Verify email sender
            const fromValid = emailData.from.includes('no-reply@myautoleap.com');

            // Verify subject contains RO number and customer name
            const subjectContainsRO = emailData.subject.includes(customerData.roNumber);
            const subjectContainsCustomer = emailData.subject.includes(customerData.customerName);
            const subjectContainsInspection = emailData.subject.toLowerCase().includes('inspection');

            console.log('\n📋 Email Subject Verification:');
            console.log(`   Expected Format: "${customerData.roNumber} - ${customerData.customerName}: Inspection"`);
            console.log(`   Actual Subject: "${emailData.subject}"`);
            console.log(`   From (no-reply@myautoleap.com): ${fromValid ? '✅' : '❌'}`);
            console.log(`   Contains RO Number (${customerData.roNumber}): ${subjectContainsRO ? '✅' : '❌'}`);
            console.log(`   Contains Customer Name (${customerData.customerName}): ${subjectContainsCustomer ? '✅' : '❌'}`);
            console.log(`   Contains "Inspection": ${subjectContainsInspection ? '✅' : '❌'}`);
            console.log(`   Subject Format Valid: ${subjectValid ? '✅' : '❌'}`);

            // Extract 'View Inspection' button link from HTML body
            let viewInspectionLink = null;
            if (emailData.links && emailData.links.length > 0) {
                // Filter out non-inspection links (fonts, images, stylesheets, etc.)
                const filteredLinks = emailData.links.filter(link => {
                    const lowerLink = link.toLowerCase();
                    // Exclude common non-inspection URLs
                    const excludePatterns = [
                        'fonts.googleapis.com',
                        'fonts.gstatic.com',
                        '.css',
                        '.jpg',
                        '.png',
                        '.gif',
                        '.svg',
                        'unsubscribe',
                        'privacy',
                        'terms'
                    ];
                    return !excludePatterns.some(pattern => lowerLink.includes(pattern));
                });
                
                // Find the inspection report link (usually contains myalp.io or inspection/report)
                viewInspectionLink = filteredLinks.find(link =>
                    link.includes('myalp.io') || link.includes('inspection') || link.includes('report')
                ) || filteredLinks[0]; // Fallback to first filtered link
            }

            console.log('\n🔗 Links Extracted from Email:');
            if (emailData.links && emailData.links.length > 0) {
                emailData.links.forEach((link, index) => {
                    console.log(`   Link ${index + 1}: ${link}`);
                });
                console.log(`\n   View Inspection Link: ${viewInspectionLink}`);
            } else {
                console.log('   ⚠️  No links found in email');
            }

            // Assert email validations
            expect(fromValid).toBeTruthy();
            expect(subjectContainsRO).toBeTruthy();
            expect(subjectContainsCustomer).toBeTruthy();
            expect(subjectContainsInspection).toBeTruthy();
            expect(subjectValid).toBeTruthy();
            expect(viewInspectionLink).toBeTruthy();

            // Navigate to the inspection report link in a new page
            let reportValidation = {};
            if (viewInspectionLink) {
                console.log('\n🌐 Opening Inspection Report Link...');
                const reportPage = await context.newPage();
                await reportPage.goto(viewInspectionLink, { waitUntil: 'networkidle', timeout: 30000 });
                console.log(`✅ Inspection report opened successfully`);
                console.log(`   URL: ${reportPage.url()}`);

                // Wait for page to fully load
                await reportPage.waitForLoadState('load');

                console.log('\n📋 VALIDATING INSPECTION REPORT CONTENT');
                console.log('='.repeat(80));

                // Create InspectionPage instance for the report page
                const inspectionPageReport = new InspectionPage(reportPage);

                // ============================================================
                // HEADER VALIDATION
                // ============================================================
                console.log('\n🔍 Validating Report Header...');
                
                // Validate report header text is 'Checked & OK'
                const headerText = await inspectionPageReport.getReportHeaderText();
                const headerValid = headerText === 'Checked & OK';
                console.log(`   Report Header: ${headerText} ${headerValid ? '✅' : '❌'}`);
                expect(headerText).toBe('Checked & OK');

                // ============================================================
                // INSPECTION ITEMS VALIDATION
                // ============================================================
                console.log('\n✓ Validating Inspection Items...');
                
                // Expected inspection titles for A/C Inspection
                const expectedTitles = [
                    "A/C System Operation",
                    "Pressure and Performance Test",
                    "Fan Operation",
                    "A/C Caps and Schrader Valves",
                    "Compressor",
                    "Evaporator",
                    "Condenser",
                    "A/C Hoses",
                    "Misc Hoses",
                    "Expansion Valve / Orifice Tube",
                    "Receiver / Drier – Accumulator",
                    "Cabin Air Filter",
                    "Blower Motor",
                    "Drive Belts",
                    "Hot Water Valve",
                    "Dash A/C Controls",
                    "Electrical Connections",
                    "A/C Refrigerant"
                ];
                
                // Get all inspection items from the report
                const inspectionItems = await reportPage.locator('.checked-container .inspection-item-container .inspection-header .inspection-title').allTextContents();
                const inspectionCount = inspectionItems.length;
                console.log(`   Total Inspection Items: ${inspectionCount} ✅`);
                
                // Validate count matches expected
                expect(inspectionCount).toBe(expectedTitles.length);
                
                // List and validate all inspection items
                console.log('\n   Inspection Items List:');
                const trimmedItems = inspectionItems.map(item => item.trim());
                let allTitlesMatch = true;
                
                expectedTitles.forEach((expectedTitle, index) => {
                    const actualTitle = trimmedItems[index] || '';
                    const matches = actualTitle === expectedTitle;
                    allTitlesMatch = allTitlesMatch && matches;
                    console.log(`   ${index + 1}. ${actualTitle} ${matches ? '✅' : '❌'}`);
                    
                    if (!matches) {
                        console.log(`      Expected: ${expectedTitle}`);
                    }
                });
                
                // Validate all items have 'Checked & OK' tag
                const inspectionTags = await reportPage.locator('.checked-container .inspection-item-container .checked-tag.inspection-result-tag span').allTextContents();
                const allTagsValid = inspectionTags.every(tag => tag.trim() === 'Checked & OK');
                console.log(`\n   All Items Tagged 'Checked & OK': ${allTagsValid ? '✅' : '❌'}`);

                // ============================================================
                // VALIDATION SUMMARY
                // ============================================================
                console.log('\n' + '='.repeat(80));
                console.log('📊 REPORT VALIDATION SUMMARY');
                console.log('='.repeat(80));
                console.log(`✅ Report Header: ${headerValid ? 'PASS' : 'FAIL'}`);
                console.log(`✅ Inspection Items Count: ${inspectionCount === expectedTitles.length ? 'PASS' : 'FAIL'}`);
                console.log(`✅ Inspection Titles Match: ${allTitlesMatch ? 'PASS' : 'FAIL'}`);
                console.log(`✅ All Items Tagged Correctly: ${allTagsValid ? 'PASS' : 'FAIL'}`);
                console.log(`✅ Total Inspection Items: ${inspectionCount}`);
                console.log('='.repeat(80));

                // Store validation results
                reportValidation = {
                    reportOpened: true,
                    reportUrl: reportPage.url(),
                    header: {
                        text: headerText,
                        valid: headerValid
                    },
                    inspectionItems: {
                        totalItems: inspectionCount,
                        expectedCount: expectedTitles.length,
                        countMatches: inspectionCount === expectedTitles.length,
                        items: trimmedItems,
                        expectedItems: expectedTitles,
                        allTitlesMatch: allTitlesMatch,
                        allTagsValid: allTagsValid
                    },
                    validationPassed: headerValid && allTitlesMatch && allTagsValid && inspectionCount === expectedTitles.length
                };

                // Assert all validations passed
                expect(headerValid).toBeTruthy();
                expect(allTitlesMatch).toBeTruthy();
                expect(allTagsValid).toBeTruthy();
                expect(inspectionCount).toBe(expectedTitles.length);

                // Close the report page
                await reportPage.close();
                console.log('\n✅ Report page closed');
            }

            const reportLink = viewInspectionLink;

            // Update test data with email verification and report validation
            const updatedTestData = {
                roNumber: customerData.roNumber,
                customerName: customerData.customerName,
                customerEmail: customerData.customerEmail,
                customerPhone: customerData.customerPhone,
                inspectionType: 'A/C Inspection',
                serviceName: '0w20 Oil & Filter Service',
                technicalNotes: technicalNotes,
                reportStatus: 'Checked & OK',
                emailSentTo: reportEmail,
                emailSubject: emailSubject,
                imagesUploaded: 4,
                reportSent: true,
                emailVerification: {
                    found: true,
                    from: emailData.from,
                    fromValid: fromValid,
                    subject: emailData.subject,
                    subjectValid: subjectValid,
                    subjectContainsRO: subjectContainsRO,
                    subjectContainsCustomer: subjectContainsCustomer,
                    subjectContainsInspection: subjectContainsInspection,
                    date: emailData.emailDate,
                    viewInspectionLink: viewInspectionLink,
                    allLinks: emailData.links,
                    messageId: emailData.messageId,
                    reportOpened: viewInspectionLink ? true : false
                },
                reportValidation: reportValidation,
                timestamp
            };
            jsonHelper.write('rdp_12_inspection_report_send_with_email', updatedTestData);

            console.log('\n' + '='.repeat(80));
            console.log('✅ TEST RDP_12 COMPLETED SUCCESSFULLY');
            console.log('='.repeat(80));
            console.log(`RO Number: RO-${customerData.roNumber}`);
            console.log(`Report sent to: ${reportEmail}`);
            console.log(`Email verified: ✅ YES`);
            console.log(`Report validated: ${reportValidation.validationPassed ? '✅ YES' : '❌ NO'}`);
            console.log('='.repeat(80));

            // Assert email was found
            expect(emailFound).toBeTruthy();
            expect(emailData.subject).toBeTruthy();
        } else {
            console.log('\n⚠️  EMAIL NOT RECEIVED YET');
            console.log('   Possible reasons:');
            console.log('   • Email delivery delay');
            console.log('   • Email in spam folder');
            console.log('   • Email sending failed');

            // Update test data even if email not found
            const updatedTestData = {
                roNumber: customerData.roNumber,
                customerName: customerData.customerName,
                customerEmail: customerData.customerEmail,
                customerPhone: customerData.customerPhone,
                inspectionType: 'A/C Inspection',
                serviceName: '0w20 Oil & Filter Service',
                technicalNotes: technicalNotes,
                reportStatus: 'Checked & OK',
                emailSentTo: reportEmail,
                emailSubject: emailSubject,
                imagesUploaded: 4,
                reportSent: true,
                emailVerification: {
                    found: false,
                    message: 'Email not found within timeout period (180 seconds)'
                },
                timestamp
            };
            jsonHelper.write('rdp_12_inspection_report_send_with_email', updatedTestData);

            console.log(`\nTest RDP_12 completed for RO: ${customerData.roNumber}`);
            console.log(`Report sent to: ${reportEmail}`);
            console.log(`Email verified: ⏳ PENDING`);

            // Fail the test if email not found
            throw new Error('Email not received within timeout period');
        }
    } catch (error) {
        console.error(`\n❌ Gmail verification error: ${error.message}`);

        // Save test data with error
        const updatedTestData = {
            roNumber: customerData.roNumber,
            customerName: customerData.customerName,
            customerEmail: customerData.customerEmail,
            customerPhone: customerData.customerPhone,
            inspectionType: 'A/C Inspection',
            serviceName: '0w20 Oil & Filter Service',
            technicalNotes: technicalNotes,
            reportStatus: 'Checked & OK',
            emailSentTo: reportEmail,
            emailSubject: emailSubject,
            imagesUploaded: 4,
            reportSent: true,
            emailVerification: {
                found: false,
                error: error.message
            },
            timestamp
        };
        jsonHelper.write('rdp_12_inspection_report_send_with_email', updatedTestData);

        console.log(`\nTest RDP_12 completed for RO: ${customerData.roNumber}`);
        console.log(`Report sent to: ${reportEmail}`);
        console.log(`Email verified: ❌ ERROR`);

        // Re-throw error to fail the test
        throw error;
    }
});
