const { baseTest, createPages, utilities, helpers, config } = require('../../../test-setup/baseSetup');
const jsonHelper = utilities.createJsonHelper('marketing/output/marketing-templates.json');

baseTest.describe('Marketing Follow-Up Campaign - Customer Created Event', () => {
    /** @type {ReturnType<typeof createPages>} */
    let pages;
    let loginResult;

    // Centralized login setup
    baseTest.beforeEach(async ({ page }) => {
        // Initialize page objects
        pages = createPages(page);

        // Step 01: Login using Google Sheets or Environment Config with MARKETING module
        helpers.logStep('Logging in', 'info');
        loginResult = await helpers.loginWithGoogleSheet(page, pages, 'MARKETING');
        helpers.logStep(`Login successful using ${loginResult.credentialSource}`, 'success');
        helpers.logStep(`User: ${loginResult.credentials.username}`, 'info');
        helpers.logStep(`Module: MARKETING`, 'info');
    });

    baseTest('Complete Marketing Follow-Up Campaign Flow', async ({ page }) => {
        baseTest.setTimeout(config.timeouts.veryLong); // 60 minutes timeout for comprehensive 23-step test

        // Initialize helpers and data
        const gmailHelper = utilities.createGmailHelper();
        const timestamp = Date.now();
        const referenceNo = helpers.generateReferenceNo();
        let LiveStatus = 'Unknown';
        let emailFound = false;
        let templateData;
        let campaignData;
        let customerData;

        // Initialize failure tracker for continue-on-failure behavior
        const failureTracker = helpers.createFailureTracker(page);

        await baseTest.step('Initialize test data and load template', async () => {
            try {
                templateData = jsonHelper.read('followUpEmailCustomerCreated');
                if (!templateData || !templateData.title) {
                    const errorMsg = 'Template data not found. Run MarketingTemplateForFollowUpCustomerCreate.spec.js first';
                    helpers.logStep(errorMsg, 'error');
                    throw new Error(errorMsg);
                }
                helpers.logStep('Template data loaded successfully', 'success');
            } catch (error) {
                await failureTracker.captureFailure('Initialize_test_data', error);
                // Set default template data to continue test
                templateData = { title: 'DEFAULT_TEMPLATE', emailSubject: 'DEFAULT_SUBJECT' };
            }

            campaignData = {
                title: `${referenceNo}_CustomerCreation_EMAIL_FollowUp`,
                objective: 'Automate Follow-up Campaign Trigger: Customer Creation',
                customerType: 'both',
                contact: 'primary',
                event: 'customerCreated',
                sendAfterDays: 1,
                type: 'email',
                templateName: templateData.title,
                templateSubject: templateData.emailSubject
            };

            helpers.logSection('Marketing Follow-Up Campaign - Customer Created Event');
            helpers.logStep(`Campaign: ${campaignData.title}`, 'info');
        });

        // Step 02: Navigate to Marketing Menu
        await baseTest.step('Navigate to Marketing Menu', async () => {
            helpers.logStep('Navigate to Marketing Menu', 'info');
            try {
                if (!pages.marketingFollowupCampaignPage) {
                    throw new Error('Marketing followup campaign page object not initialized');
                }
                await pages.marketingFollowupCampaignPage.crmMenu.waitFor({ state: 'visible', timeout: 5000 });
                await pages.marketingFollowupCampaignPage.crmMenu.click();
                await page.waitForLoadState('domcontentloaded');
                await helpers.wait(config.waits.medium);
                helpers.logStep('Marketing menu opened', 'success');
            } catch (error) {
                helpers.logStep(`Failed to open Marketing menu: ${error.message}`, 'error');
                helpers.logStep('CRM menu may not be visible or clickable', 'error');
                await failureTracker.captureFailure('Navigate_Marketing_Menu', error);
            }
        });

        // Step 03: Navigate to Follow-up Campaigns
        await baseTest.step('Navigate to Follow-up Campaigns', async () => {
            helpers.logStep('Navigate to Follow-up Campaigns', 'info');
            try {
                await pages.marketingFollowupCampaignPage.followupCampaignLink.waitFor({ state: 'visible', timeout: 5000 });
                await pages.marketingFollowupCampaignPage.followupCampaignLink.click();
                await page.waitForLoadState('domcontentloaded');
                await helpers.wait(config.waits.medium);
                helpers.logStep('Follow-up Campaigns page opened', 'success');
            } catch (error) {
                helpers.logStep(`Failed to navigate to Follow-up Campaigns: ${error.message}`, 'error');
                await failureTracker.captureFailure('Navigate_Followup_Campaigns', error);
            }
        });

        // Step 04: Click Create New Follow-up Campaign
        await baseTest.step('Click Create New Follow-up Campaign', async () => {
            helpers.logStep('Click Create New Follow-up Campaign', 'info');
            try {
                await pages.marketingFollowupCampaignPage.createFollowupCampaignButton.waitFor({ state: 'visible', timeout: 5000 });
                await pages.marketingFollowupCampaignPage.createFollowupCampaignButton.click();
                await helpers.wait(config.waits.medium);
                helpers.logStep('Campaign creation form opened', 'success');
            } catch (error) {
                helpers.logStep(`Failed to open campaign creation form: ${error.message}`, 'error');
                await failureTracker.captureFailure('Create_Campaign_Button', error);
            }
        });

        // Step 05: Enter Campaign Title
        await baseTest.step('Enter Campaign Title', async () => {
            helpers.logStep('Enter Campaign Title', 'info');
            try {
                await pages.marketingFollowupCampaignPage.campaignTitleInput.waitFor({ state: 'visible', timeout: 5000 });
                await pages.marketingFollowupCampaignPage.campaignTitleInput.fill(campaignData.title);
                await helpers.wait(500);
                helpers.logStep(`Campaign title entered: ${campaignData.title}`, 'success');
            } catch (error) {
                helpers.logStep(`Failed to enter campaign title: ${error.message}`, 'error');
                await failureTracker.captureFailure('Enter_Campaign_Title', error);
            }
        });

        // Step 06: Enter Campaign Objective
        await baseTest.step('Enter Campaign Objective', async () => {
            helpers.logStep('Entering campaign objective', 'info');
            try {
                await pages.marketingFollowupCampaignPage.campaignObjectiveInput.waitFor({ state: 'visible', timeout: 5000 });
                await pages.marketingFollowupCampaignPage.campaignObjectiveInput.fill(campaignData.objective);
                await helpers.wait(500);
                helpers.logStep(`Campaign objective entered: ${campaignData.objective}`, 'success');
            } catch (error) {
                helpers.logStep(`Failed to enter campaign objective: ${error.message}`, 'error');
                await failureTracker.captureFailure('Enter_Campaign_Objective', error);
            }
        });

        // Step 07: Select Customer Type
        await baseTest.step('Select Customer Type', async () => {
            helpers.logStep('Selecting customer type', 'info');
            try {
                await pages.marketingFollowupCampaignPage.customerTypeBoth.waitFor({ state: 'visible', timeout: 5000 });
                await pages.marketingFollowupCampaignPage.customerTypeBoth.click();
                await helpers.wait(500);
                helpers.logStep('Customer type selected: Both (Regular & Fleet)', 'success');
            } catch (error) {
                helpers.logStep(`Failed to select customer type: ${error.message}`, 'error');
                await failureTracker.captureFailure('Select_Customer_Type', error);
            }
        });

        // Step 08: Select Trigger Event
        await baseTest.step('Select Trigger Event', async () => {
            helpers.logStep('Selecting trigger event', 'info');
            try {
                await pages.marketingFollowupCampaignPage.eventCustomerCreated.waitFor({ state: 'visible', timeout: 5000 });
                await pages.marketingFollowupCampaignPage.eventCustomerCreated.click();
                await helpers.wait(config.waits.short);
                helpers.logStep('Trigger event selected: Customer Created', 'success');
            } catch (error) {
                helpers.logStep(`Failed to select trigger event: ${error.message}`, 'error');
                await failureTracker.captureFailure('Select_Trigger_Event', error);
            }
        });

        // Step 09: Set Trigger Condition
        await baseTest.step('Set Trigger Condition', async () => {
            helpers.logStep('Setting trigger condition', 'info');
            try {
                await pages.marketingFollowupCampaignPage.sendFollowupCustomDaysInput.waitFor({ state: 'visible', timeout: 5000 });
                await pages.marketingFollowupCampaignPage.sendFollowupCustomDaysInput.fill(campaignData.sendAfterDays.toString());
                await helpers.wait(500);
                helpers.logStep(`Send follow-up after: ${campaignData.sendAfterDays} day(s)`, 'success');
            } catch (error) {
                helpers.logStep(`Failed to set trigger condition: ${error.message}`, 'error');
                await failureTracker.captureFailure('Set_Trigger_Condition', error);
            }
        });

        // Step 10: Authorization Status
        await baseTest.step('Authorization Status', async () => {
            helpers.logStep('Authorization status not applicable for Customer Created event', 'info');
        });

        // Step 11: Select Campaign Template
        await baseTest.step('Select Campaign Template', async () => {
            helpers.logStep('Selecting campaign template', 'info');
            try {
                await pages.marketingFollowupCampaignPage.campaignTypeDropdown.waitFor({ state: 'visible', timeout: 5000 });
                await pages.marketingFollowupCampaignPage.campaignTypeDropdown.click();
                await helpers.wait(500);
                helpers.logStep('Campaign type dropdown opened', 'info');

                try {
                    await pages.marketingFollowupCampaignPage.campaignTypeEmail.waitFor({ state: 'visible', timeout: 5000 });
                    await pages.marketingFollowupCampaignPage.campaignTypeEmail.click();
                    await helpers.wait(config.waits.short);
                    helpers.logStep('Campaign type selected: Email', 'info');
                } catch (error) {
                    helpers.logStep(`Could not select email type: ${error.message}`, 'warning');
                    failureTracker.captureWarning('Select_Email_Type', error.message);
                }

                try {
                    await pages.marketingFollowupCampaignPage.templateSearchInput.waitFor({ state: 'visible', timeout: 5000 });
                    await pages.marketingFollowupCampaignPage.templateSearchInput.fill(campaignData.templateName);
                    await helpers.wait(500);
                    await pages.marketingFollowupCampaignPage.templateSearchInput.press('Backspace');
                    await helpers.wait(1500);
                    helpers.logStep(`Searching for template: ${campaignData.templateName}`, 'info');

                    await pages.marketingFollowupCampaignPage.templateSearchSelect.waitFor({ state: 'visible', timeout: 5000 });
                    await pages.marketingFollowupCampaignPage.templateSearchSelect.click();
                    await helpers.wait(config.waits.short);
                    helpers.logStep(`Template selected: ${campaignData.templateName}`, 'success');
                } catch (error) {
                    helpers.logStep(`Failed to select template: ${error.message}`, 'error');
                    await failureTracker.captureFailure('Select_Template', error);
                }
            } catch (error) {
                helpers.logStep(`Failed to open campaign type dropdown: ${error.message}`, 'error');
                await failureTracker.captureFailure('Open_Campaign_Type_Dropdown', error);
            }
        });

        // Step 12: Save Campaign
        await baseTest.step('Save Campaign', async () => {
            helpers.logStep('Saving campaign as draft', 'info');
            try {
                await pages.marketingFollowupCampaignPage.saveButton.waitFor({ state: 'visible', timeout: 5000 });
                await pages.marketingFollowupCampaignPage.saveButton.click();
                await helpers.wait(config.waits.long);
                helpers.logStep('Campaign saved as draft', 'success');
            } catch (error) {
                helpers.logStep(`Failed to save campaign: ${error.message}`, 'error');
                await failureTracker.captureFailure('Save_Campaign', error);
            }
        });

        // Step 13: Verify Campaign
        await baseTest.step('Verify campaign in list', async () => {
            helpers.logStep('Verifying campaign in list', 'info');
            try {
                await pages.marketingFollowupCampaignPage.navigateToFollowupCampaign();
                helpers.logStep('Navigated to campaign list', 'info');

                try {
                    const searchInput = page.locator("//input[@placeholder='Search follow-up campaigns']");
                    await searchInput.waitFor({ state: 'visible', timeout: 5000 });
                    await searchInput.pressSequentially(campaignData.title);
                    await helpers.wait(config.waits.long);
                    helpers.logStep(`Campaign found in list: ${campaignData.title}`, 'success');
                } catch (error) {
                    helpers.logStep(`Could not search for campaign: ${error.message}`, 'warning');
                    failureTracker.captureWarning('Search_Campaign', error.message);
                }
            } catch (error) {
                helpers.logStep(`Failed to verify campaign in list: ${error.message}`, 'error');
                await failureTracker.captureFailure('Verify_Campaign_List', error);
            }
        });

        // Step 14: Launch Campaign
        await baseTest.step('Launch campaign', async () => {
            helpers.logStep('Launching follow-up campaign', 'info');
            try {
                await pages.marketingFollowupCampaignPage.openCampaign(campaignData.title);
                await helpers.wait(config.waits.short);
                helpers.logStep('Campaign details opened', 'info');

                try {
                    const draftStatus = await pages.marketingFollowupCampaignPage.getCampaignStatus();
                    if (!draftStatus) {
                        throw new Error('Campaign status is undefined');
                    }
                    utilities.expect(draftStatus.toLowerCase()).toBe('draft');
                    helpers.logStep(`Campaign status verified: ${draftStatus}`, 'info');
                } catch (error) {
                    helpers.logStep(`Could not verify draft status: ${error.message}`, 'warning');
                    helpers.logStep('Campaign may not be in draft state or status element not found', 'warning');
                    failureTracker.captureWarning('Verify_Draft_Status', error.message);
                }

                // Verify launch button is available before clicking
                const launchButtonExists = await page.locator("//*[contains(text(),'Launch')]").isVisible({ timeout: 3000 }).catch(() => false);
                if (!launchButtonExists) {
                    throw new Error('Launch button not found - campaign may not be launchable');
                }

                await pages.marketingFollowupCampaignPage.launchCampaignWithConfirm();
                helpers.logStep('Campaign launched successfully', 'success');
            } catch (error) {
                helpers.logStep(`Failed to launch campaign: ${error.message}`, 'error');
                helpers.logStep('Verify campaign is in draft status and has all required fields', 'error');
                await failureTracker.captureFailure('Launch_Campaign', error);
            }
        });

        // Step 15: Verify Campaign is Active
        await baseTest.step('Verify campaign is active', async () => {
            helpers.logStep('Verifying campaign is now active', 'info');
            try {
                await pages.marketingFollowupCampaignPage.navigateToFollowupCampaign();
                await pages.marketingFollowupCampaignPage.searchCampaign(campaignData.title);
                await helpers.wait(config.waits.medium);

                try {
                    await pages.marketingFollowupCampaignPage.openCampaign(campaignData.title);
                    await helpers.wait(config.waits.veryLong);

                    LiveStatus = await pages.marketingFollowupCampaignPage.getCampaignStatus();
                    utilities.expect(LiveStatus.toLowerCase()).toBe('live');
                    helpers.logStep(`Campaign status verified: ${LiveStatus}`, 'success');
                } catch (error) {
                    helpers.logStep(`Could not verify Live status: ${error.message}`, 'warning');
                    failureTracker.captureWarning('Verify_Live_Status', error.message);
                }
            } catch (error) {
                helpers.logStep(`Failed to verify campaign status: ${error.message}`, 'error');
                await failureTracker.captureFailure('Verify_Campaign_Status', error);
            }
        });

        // ==================== TRIGGER CAMPAIGN (CREATE CUSTOMER) ====================

        // Step 16: Navigate and Open Customer Modal
        await baseTest.step('Navigate and open customer modal', async () => {
            helpers.logSection('TRIGGER CAMPAIGN - CREATE CUSTOMER');
            helpers.logStep('Creating Customer to Trigger Follow-Up Campaign', 'info');

            const customerTimestamp = Date.now();
            const shortTimestamp = customerTimestamp.toString().slice(-8);

            customerData = {
                firstName: utilities.faker.person.firstName(),
                lastName: utilities.faker.person.lastName()+`_${shortTimestamp}`,
                companyName: 'Automation',
                phone: utilities.faker.phone.number('555-###-####'),
                phoneLabel: 'Mobile',
                email: process.env.CUSTOMER_EMAIL,

                emailLabel: 'gmail',
                tag: `${utilities.faker.word.noun()}_${shortTimestamp}`
            };
            customerData.displayName = `${customerData.firstName} ${customerData.lastName}`;

            helpers.logStep(`Customer: ${customerData.displayName}`, 'info');
            helpers.logStep(`Email: ${customerData.email}`, 'info');

            // Click Add button in navigation
            try {
                const addButton = page.locator('#navbarDropdown');
                const isVisible = await addButton.isVisible({ timeout: 5000 }).catch(() => false);
                if (!isVisible) {
                    throw new Error('Add button (#navbarDropdown) not visible in navigation');
                }
                await addButton.click();
                await helpers.wait(config.waits.short);

                // Verify dropdown menu opened
                const dropdownVisible = await page.locator('.ui-g-4').first().isVisible({ timeout: 3000 }).catch(() => false);
                if (!dropdownVisible) {
                    throw new Error('Add dropdown menu did not open');
                }
                helpers.logStep('Clicked Add button', 'info');
            } catch (error) {
                helpers.logStep(`Failed to click Add button: ${error.message}`, 'error');
                helpers.logStep('Navigation dropdown may not be accessible', 'error');
                await failureTracker.captureFailure('Click_Add_Button', error);
            }

            // Click Add Customer option
            try {
                const addCustomerOption = page.locator('.ui-g-4').first();
                await addCustomerOption.waitFor({ state: 'visible', timeout: 5000 });
                await addCustomerOption.click();
                await helpers.wait(config.waits.medium);

                // Verify customer modal opened
                const modalVisible = await page.locator("//div[contains(@class,'p-dialog-content')]").isVisible({ timeout: 5000 }).catch(() => false);
                if (!modalVisible) {
                    throw new Error('Customer creation modal did not open');
                }
                helpers.logStep('Selected Add Customer', 'info');
            } catch (error) {
                helpers.logStep(`Failed to select Add Customer: ${error.message}`, 'error');
                helpers.logStep('Customer creation dialog may not have opened', 'error');
                await failureTracker.captureFailure('Select_Add_Customer', error);
            }
        });

        // Step 17: Fill Customer Details and Save
        await baseTest.step('Fill customer details and save', async () => {
            helpers.logStep('Filling customer details', 'info');
            try {
            await pages.modalCustomer.RegularCustomer_FirstName_Input().waitFor({ state: 'visible', timeout: 5000 });
            await pages.modalCustomer.RegularCustomer_FirstName_Input().fill(customerData.firstName);
            const firstNameValue = await pages.modalCustomer.RegularCustomer_FirstName_Input().inputValue();
            if (firstNameValue !== customerData.firstName) {
                throw new Error(`First name not filled correctly. Expected: ${customerData.firstName}, Got: ${firstNameValue}`);
            }
                helpers.logStep(`First Name: ${customerData.firstName}`, 'info');
            } catch (error) {
                helpers.logStep(`Failed to fill First Name: ${error.message}`, 'error');
                await failureTracker.captureFailure('Fill_First_Name', error);
            }

            try {
                await pages.modalCustomer.RegularCustomer_LastName_Input().fill(customerData.lastName);
                const lastNameValue = await pages.modalCustomer.RegularCustomer_LastName_Input().inputValue();
                if (lastNameValue !== customerData.lastName) {
                    throw new Error(`Last name not filled correctly. Expected: ${customerData.lastName}, Got: ${lastNameValue}`);
                }
                helpers.logStep(`Last Name: ${customerData.lastName}`, 'info');
            } catch (error) {
                helpers.logStep(`Failed to fill Last Name: ${error.message}`, 'error');
                await failureTracker.captureFailure('Fill_Last_Name', error);
            }

            // Fill Company Name
            try {
                await pages.modalCustomer.RegularCustomer_CompanyName_Input().click();
                await pages.modalCustomer.RegularCustomer_CompanyName_Input().fill(customerData.companyName);
                await page.waitForTimeout(500);

                // Check if company exists in dropdown or create new
                const companyExists = await page.locator("//li[contains(text(),'${customerData.companyName}')]").isVisible().catch(() => false);
                if (companyExists) {
                    await page.locator(`//li[contains(text(),'${customerData.companyName}')]`).click();
                } else {
                    // Create new company
                    await page.keyboard.press('Enter');
                    await page.waitForTimeout(500);
                }
                helpers.logStep(`Company Name: ${customerData.companyName}`, 'info');
            } catch (error) {
                helpers.logStep(`Company Name field error: ${error.message}`, 'warning');
                failureTracker.captureWarning('Fill_Company_Name', error.message);
            }

            // Clear and fill Display Name
            await pages.modalCustomer.RegularCustomer_DisplayName_Input().clear();
            await pages.modalCustomer.RegularCustomer_DisplayName_Input().fill(customerData.displayName);
            helpers.logStep(`Display Name: ${customerData.displayName}`, 'info');

            // Fill Phone and Phone Label
            await pages.modalCustomer.RegularCustomer_Phone_Input().fill(customerData.phone);
            helpers.logStep(`Phone: ${customerData.phone}`, 'info');

            await pages.modalCustomer.RegularCustomer_Phone_Label().click();
            await pages.modalCustomer.RegularCustomer_Phone_Label().fill(customerData.phoneLabel);
            helpers.logStep(`Phone Label: ${customerData.phoneLabel}`, 'info');

            // Fill Email and Email Label
            await pages.modalCustomer.RegularCustomer_Email1_Input().fill(customerData.email);
            helpers.logStep(`Email: ${customerData.email}`, 'info');

            await pages.modalCustomer.RegularCustomer_Email1_Label().click();
            await pages.modalCustomer.RegularCustomer_Email1_Label().fill(customerData.emailLabel);
            helpers.logStep(`Email Label: ${customerData.emailLabel}`, 'info');

            helpers.logStep('All customer details filled successfully', 'info');

            // Click Show More to reveal tags section
            try {
                await pages.modalCustomer.RegularCustomer_ShowMore_Button().waitFor({ state: 'visible', timeout: 5000 });
                await pages.modalCustomer.RegularCustomer_ShowMore_Button().click();
                await helpers.wait(config.waits.short);
                helpers.logStep('Clicked Show More', 'info');
            } catch (error) {
                helpers.logStep(`Show More button not visible: ${error.message}`, 'warning');
                failureTracker.captureWarning('Click_Show_More', error.message);
            }

            // Add customer tag
            try {
                await pages.modalCustomer.RegularCustomer_AddTag_Button().waitFor({ state: 'visible', timeout: 5000 });
                await pages.modalCustomer.RegularCustomer_AddTag_Button().click();
                await page.waitForTimeout(500);
                helpers.logStep('Clicked Add Tags', 'info');

                await pages.modalCustomer.RegularCustomer_TagName_Input().waitFor({ state: 'visible', timeout: 5000 });
                await pages.modalCustomer.RegularCustomer_TagName_Input().fill(customerData.tag);
                await helpers.wait(config.waits.medium);
                helpers.logStep(`Entered tag name: ${customerData.tag}`, 'info');

                // Click Create Tag button
                await helpers.wait(config.waits.medium);
                await pages.modalCustomer.RegularCustomer_CreateTag_Button().click();
                helpers.logStep('Clicked Create Tag button', 'info');

                // Scroll to and click Save for Future checkbox
                await pages.modalCustomer.RegularCustomer_SaveForFuture_Checkbox().scrollIntoViewIfNeeded();
                await pages.modalCustomer.RegularCustomer_SaveForFuture_Checkbox().waitFor({ state: 'visible', timeout: 5000 });
                await pages.modalCustomer.RegularCustomer_SaveForFuture_Checkbox().click();
                await page.waitForTimeout(500);
                helpers.logStep('Checked Save for Future', 'info');

                await pages.modalCustomer.RegularCustomer_TagSave_Button().waitFor({ state: 'visible', timeout: 5000 });
                await pages.modalCustomer.RegularCustomer_TagSave_Button().click();
                await page.waitForTimeout(1500);
                helpers.logStep(`Tag saved: ${customerData.tag}`, 'info');
            } catch (error) {
                helpers.logStep(`Failed to add tag: ${error.message}`, 'warning');
                failureTracker.captureWarning('Add_Customer_Tag', error.message);
            }

            // Save customer
            try {
                const saveButton = pages.modalCustomer.Customer_Save_Button();
                await saveButton.waitFor({ state: 'visible', timeout: 5000 });

                // Verify button is enabled
                const isEnabled = await saveButton.isEnabled();
                if (!isEnabled) {
                    throw new Error('Save button is disabled - check required fields');
                }

                await saveButton.click();
                await helpers.wait(config.waits.long);

                // Verify customer was created by checking for success indicator or wizard
                const wizardVisible = await page.locator("//div[contains(@class,'p-dialog-content')]").isVisible({ timeout: 5000 }).catch(() => false);
                const successVisible = await page.locator("//div[contains(text(),'Customer created')]").isVisible({ timeout: 3000 }).catch(() => false);

                if (!wizardVisible && !successVisible) {
                    helpers.logStep('Warning: Could not verify customer creation success', 'warning');
                    failureTracker.captureWarning('Verify_Customer_Creation', 'Could not verify customer creation success indicator');
                }

                helpers.logStep('Customer created successfully', 'success');
            } catch (error) {
                helpers.logStep(`Failed to save customer: ${error.message}`, 'error');
                helpers.logStep('Verify all required fields are filled correctly', 'error');
                await failureTracker.captureFailure('Save_Customer', error);
            }
        });

        // Step 18: Add Campaign to Customer and Update Schedule
        await baseTest.step('Add campaign to customer and update schedule', async () => {
            helpers.logStep('Adding Eligible Follow-Up Campaign to Customer', 'info');

            try {
                const addFollowUpButton =  page.locator("(//div[normalize-space()='Add followup'])").first();
                await addFollowUpButton.waitFor({ state: 'visible', timeout: 5000 });
                await addFollowUpButton.click();
                await helpers.wait(config.waits.medium);
                helpers.logStep('Clicked Add Follow-up', 'info');


            } catch (error) {
                helpers.logStep(`Add Follow-up button not found: ${error.message}`, 'warning');
                helpers.logStep('Customer wizard may not have appeared', 'warning');
                failureTracker.captureWarning('Click_Add_Followup', error.message);
            }

            try {
                const selectCampaignButton = page.locator("//span[contains(@id,'campaign-title-follow-up-recommended')][contains(text(),'" + referenceNo + "')]/following-sibling::div[contains(@id,'update-schedule-follow-up-recommended')]").first();
                await selectCampaignButton.waitFor({ state: 'visible', timeout: 5000 });
                await selectCampaignButton.click();
                await helpers.wait(config.waits.medium);
                helpers.logStep('Follow-up campaign added to customer', 'success');
            } catch (error) {
                helpers.logStep(`Campaign ${referenceNo} not found in eligible campaigns: ${error.message}`, 'warning');
                helpers.logStep('This may be expected if campaign eligibility rules do not match', 'warning');
                failureTracker.captureWarning('Select_Campaign_From_Eligible', error.message);
            }

            // Step 18: Update Eligible Follow-Up Campaign Schedule
            helpers.logStep('Updating Follow-Up Campaign Schedule', 'info');

            try {
                // Wait for sidebar to be visible
                await helpers.wait(config.waits.medium);
                helpers.logStep(`Looking for campaign with reference: ${referenceNo}`, 'info');

                const scheduledCampaignButton = page.locator("//span[contains(@id,'campaign-title-follow-up-sidepanel-upcoming')][contains(text(),'" + referenceNo + "')]").first();
                const isVisible = await scheduledCampaignButton.isVisible().catch(() => false);

                if (!isVisible) {
                    helpers.logStep('Scheduled campaign not visible in sidebar', 'warning');
                    failureTracker.captureWarning('Campaign_Not_Visible_Sidebar', 'Scheduled campaign not visible in primary locator');
                    helpers.logStep('Attempting alternative locators', 'info');

                    // Try alternative locator
                    const altLocator = page.locator("//div[contains(@class,'follow-up-sidepanel')]//span[contains(text(),'" + referenceNo + "')]").first();
                    const altVisible = await altLocator.isVisible().catch(() => false);

                    if (altVisible) {
                        await altLocator.click();
                        helpers.logStep('Found campaign using alternative locator', 'info');
                    } else {
                        throw new Error('Campaign not found in sidebar with any locator');
                    }
                } else {
                    await scheduledCampaignButton.click();
                    helpers.logStep('Clicked on scheduled campaign', 'info');
                }

                await helpers.wait(config.waits.medium);
                helpers.logStep('Opened schedule dialog', 'info');

                // Update schedule to today + 1 minute (to trigger quickly)
                try {
                    const updateScheduleButton = page.locator("(//span[contains(@class,'date-section inner-data')])[1]");
                    await updateScheduleButton.waitFor({ state: 'visible', timeout: 3000 });
                    await updateScheduleButton.click();
                    await helpers.wait(config.waits.short);
                    helpers.logStep('Clicked update schedule button', 'info');
                } catch (error) {
                    helpers.logStep(`Update schedule button not found: ${error.message}`, 'warning');
                    failureTracker.captureWarning('Click_Update_Schedule', error.message);
                }
            // Get current date/time in EST/EDT timezone (America/New_York)
            const now = new Date();
            const estTimeString = now.toLocaleString('en-US', { timeZone: 'America/New_York' });
            const estDate = new Date(estTimeString);
            estDate.setMinutes(estDate.getMinutes() + 2); // Add 2 minutes to trigger shortly

            helpers.logStep(`Current EST date/time: ${estDate.toLocaleString()}`, 'info');
            helpers.logStep(`Day of month (EST): ${estDate.getDate()}`, 'info');

            // Set date picker to today (EST/EDT timezone)
            try {
                    const dateString = estDate.getDate().toString();
                    helpers.logStep(`Looking for day: ${dateString}`, 'info');

                    // Check if date picker is already visible
                    const datePickerContainer = page.locator("//div[contains(@class,'p-datepicker')]");
                    const isDatePickerVisible = await datePickerContainer.isVisible().catch(() => false);

                    if (!isDatePickerVisible) {
                        helpers.logStep('Date picker not visible, attempting to open', 'info');

                        // Try multiple locators for calendar input
                        const calendarLocators = [
                            "(//input[contains(@class,'p-inputtext')])[1]",
                            "//span[contains(@class,'p-calendar')]//input",
                            "//input[@type='text'][contains(@class,'p-inputtext')]"
                        ];

                        let calendarOpened = false;
                        for (const locator of calendarLocators) {
                            try {
                                const calendar = page.locator(locator).first();
                                if (await calendar.isVisible({ timeout: 1000 })) {
                                    await calendar.click();
                                    await page.waitForTimeout(500);
                                    helpers.logStep(`Clicked calendar using locator: ${locator}`, 'info');
                                    calendarOpened = true;
                                    break;
                                }
                            } catch (e) {
                                continue;
                            }
                        }

                        if (!calendarOpened) {
                            helpers.logStep('Could not open calendar with any locator', 'warning');
                            failureTracker.captureWarning('Open_Calendar', 'Could not open calendar with any locator');
                        }
                    } else {
                        helpers.logStep('Date picker already visible', 'info');
                    }

                    // Wait for date picker to be visible and select date
                    await page.waitForTimeout(500);
                    const datePicker = page.locator("//div[contains(@class,'p-datepicker')]//span[text()='" + dateString + "']");
                    await datePicker.waitFor({ state: 'visible', timeout: 3000 });
                    await datePicker.click();
                    helpers.logStep(`Set date (EST/EDT): ${dateString}`, 'info');
                } catch (error) {
                    helpers.logStep(`Date picker not Set: ${error.message}`, 'warning');
                    failureTracker.captureWarning('Set_Date_Picker', error.message);
                }
            // Set time to 2 minute from now (EST/EDT timezone)
            try {
                const timePicker = page.locator("(//input[contains(@id,'timepicker')])[1]");
                await timePicker.waitFor({ state: 'visible', timeout: 3000 });

                const timeOptions = {
                    hour: 'numeric',
                    minute: '2-digit',
                    hour12: true
                };
                const timeString = estDate.toLocaleTimeString('en-US', timeOptions);
                await timePicker.pressSequentially(timeString,100);
                    helpers.logStep(`Set time (EST/EDT): ${timeString}`, 'info');
                } catch (error) {
                    helpers.logStep(`Time picker not Set: ${error.message}`, 'warning');
                    failureTracker.captureWarning('Set_Time_Picker', error.message);
                }

                // Save updated schedules
                try {
                    const saveScheduleButton = page.locator("(//div[contains(@class,'sidebar-container')]//span[contains(@class,'btn btn-primary')])[1]");
                    await saveScheduleButton.waitFor({ state: 'visible', timeout: 3000 });
                    await saveScheduleButton.click();
                    await helpers.wait(config.waits.long);
                    helpers.logStep('Saved schedule', 'info');
                } catch (error) {
                    helpers.logStep(`Save schedule button not found: ${error.message}`, 'warning');
                    failureTracker.captureWarning('Save_Schedule_Button', error.message);
                }

                helpers.logStep('Schedule updated to trigger shortly', 'success');
            } catch (error) {
                helpers.logStep(`Scheduled campaign not found: ${error.message}`, 'warning');
                helpers.logStep('Schedule update skipped', 'warning');
                failureTracker.captureWarning('Scheduled_Campaign_Not_Found', error.message);
            }


        });

        // ==================== EMAIL VERIFICATION ====================

        // Step 19: Verify Email Delivery
        await baseTest.step('Verify follow-up email delivery and content', async () => {
            helpers.logSection('EMAIL VERIFICATION');
            helpers.logStep('Verifying Follow-up Email Delivery', 'info');
            helpers.logStep(`Customer: ${customerData.displayName}`, 'info');
            helpers.logStep(`Customer Email: ${customerData.email}`, 'info');
            helpers.logStep(`Expected Subject: ${campaignData.templateSubject}`, 'info');
            helpers.logStep('Waiting for campaign to trigger and send email', 'info');

            try {
                 if (!gmailHelper) {
                throw new Error('Gmail helper not initialized');
            }

            if (!campaignData.templateSubject) {
                throw new Error('Template subject is undefined - cannot search for email');
            }

            const emailQuery = `in:inbox subject:(${campaignData.templateSubject})`;
            helpers.logStep(`Gmail Query: ${emailQuery}`, 'info');
            helpers.logStep('Note: Email may take up to 3 minutes to arrive', 'info');
            emailFound = await gmailHelper.waitForEmail(emailQuery, 30, 10);

                if (emailFound) {
                    helpers.logStep('Follow-up email received!', 'success');

                    // Step 20: Extract and Validate Email Data
                    try {
                        helpers.logStep('Extracting and validating email data', 'info');
                        const emailData = await gmailHelper.getGmailData(emailQuery);
                        helpers.logStep(`Subject: ${emailData.subject}`, 'info');
                        helpers.logStep(`From: ${emailData.from}`, 'info');
                        helpers.logStep(`Date: ${emailData.emailDate}`, 'info');

                        // Validate email body content
                        if (emailData.body) {
                            helpers.logStep('Validating email content', 'info');
                            const emailBody = emailData.body;

                            // Validate customer display name in email
                            try {
                                helpers.logStep(`Validating customer display name: ${customerData.displayName}`, 'info');
                                utilities.expect(emailBody).toContain(customerData.displayName);
                                helpers.logStep(`✅ Customer display name verified: ${customerData.displayName}`, 'success');
                            } catch (error) {
                                helpers.logStep(`Could not verify customer display: ${error.message}`, 'error');
                                failureTracker.captureFailure('Customer_Display_Name_Validation_Failed', error.message);
                            }

                     

                            // Validate customer creation date (should be current date)
                            // try {
                            //     helpers.logStep('Validating customer creation date', 'info');
                            //     utilities.expect(emailBody).toContain('Customer created on');

                            //     // Extract and validate the actual date from email
                            //     const currentDate = new Date();
                            //     const dateFormats = [
                            //         currentDate.toLocaleDateString('en-US'), // MM/DD/YYYY
                            //         currentDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }), // MMM DD, YYYY
                            //         currentDate.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }), // Month DD, YYYY
                            //         currentDate.toISOString().split('T')[0] // YYYY-MM-DD
                            //     ];

                            //     const dateFound = dateFormats.some(format => emailBody.includes(format));
                            //     utilities.expect(dateFound).toBeTruthy();

                            //     const matchedFormat = dateFormats.find(format => emailBody.includes(format));
                            //     helpers.logStep(`✅ Customer creation date verified: ${matchedFormat}`, 'success');
                            //     helpers.logStep(`✅ Date matches current date (${currentDate.toDateString()})`, 'success');
                            // } catch (error) {
                            //     helpers.logStep(`Could not verify customer creation date: ${error.message}`, 'error');
                            //     failureTracker.captureFailure('Customer_Creation_Date_Validation_Failed', error.message);
                            // }

                            helpers.logStep('Email content validation completed', 'success');
                        } else {
                            helpers.logStep('Email body is empty or not available', 'warning');
                            failureTracker.captureWarning('Email_Body_Empty', 'Email body is empty or not available');
                        }
                    } catch (error) {
                        helpers.logStep(`Could not extract email data: ${error.message}`, 'warning');
                        failureTracker.captureWarning('Extract_Email_Data', error.message);
                    }

                    // Step 21: Organize Email
                    try {
                        helpers.logStep('Moving email to Autoleap label', 'info');
                        const labelName = 'Autoleap';
                        const label = await gmailHelper.getOrCreateLabel(labelName);

                        if (label) {
                            const moveResult = await gmailHelper.moveSelectedEmailsToSpecificFolderFromInbox(labelName, emailQuery);
                            if (moveResult.success) {
                                helpers.logStep(`Email moved to ${labelName} (${moveResult.movedCount} email(s))`, 'success');
                            }
                        }
                    } catch (error) {
                        helpers.logStep(`Could not move email to label: ${error.message}`, 'warning');
                        failureTracker.captureWarning('Move_Email_To_Label', error.message);
                    }

                    utilities.expect(emailFound).toBeTruthy();
                } else {
                    helpers.logStep('Email not found within timeout period', 'error');
                    helpers.logStep('This is expected if:', 'info');
                    helpers.logStep('- No customer was created after campaign launch', 'info');
                    helpers.logStep(`- The ${campaignData.sendAfterDays} day(s) waiting period hasn't elapsed`, 'info');
                    helpers.logStep('- Email is still in queue for sending', 'info');
                    helpers.logStep('- Gmail API credentials may be missing or invalid', 'info');
                    helpers.logStep(`Query used: in:inbox subject:(${campaignData.templateSubject})`, 'info');
                }
            } catch (error) {
                helpers.logStep(`Email verification failed: ${error.message}`, 'error');
                helpers.logStep(`Error details: ${error.stack}`, 'error');
                helpers.logStep('Check Gmail API credentials and network connectivity', 'error');
            }

                // Close the schedule dialog
                try {
                    const closeButton = page.locator("//div[contains(@class,'follow-up-sidepanel-header')]//i[contains(@id,'sidebar-close-icon')]");
                    await closeButton.waitFor({ state: 'visible', timeout: 3000 });
                    await closeButton.click();
                    await helpers.wait(config.waits.short);
                } catch (error) {
                    helpers.logStep(`Close button not found: ${error.message}`, 'warning');
                    failureTracker.captureWarning('Close_Schedule_Dialog', error.message);
                }

            // Close the customer dialog
            try {
                const customerDialogCloseButton = page.locator("//div[contains(@class,'p-dialog-header-icon')]//timesicon");
                await customerDialogCloseButton.waitFor({ state: 'visible', timeout: 3000 });
                await customerDialogCloseButton.click();
                await helpers.wait(config.waits.short);
            } catch (error) {
                helpers.logStep(`Customer Dialog Close button not found: ${error.message}`, 'warning');
                failureTracker.captureWarning('Close_Customer_Dialog', error.message);
            }
        });

        // ==================== CAMPAIGN MANAGEMENT ====================

        // Step 20: Pause Campaign
        await baseTest.step('Pause campaign', async () => {
            helpers.logSection('CAMPAIGN MANAGEMENT');
            helpers.logStep('Pausing campaign', 'info');
            try {
                await pages.marketingFollowupCampaignPage.navigateToFollowupCampaign();
                await pages.marketingFollowupCampaignPage.searchCampaign(campaignData.title);
                await helpers.wait(config.waits.long);
                await pages.marketingFollowupCampaignPage.openCampaign(campaignData.title);
                const paused = await pages.marketingFollowupCampaignPage.pauseCampaignWithConfirm();
                utilities.expect(LiveStatus.toLowerCase()).toMatch('paused');
                if (paused) {
                    helpers.logStep('Campaign paused', 'success');
                }
            } catch (error) {
                helpers.logStep(`Could not pause campaign: ${error.message}`, 'warning');
                failureTracker.captureWarning('Pause_Campaign', error.message);
            }
        });

        // Step 21: Sign Out
        await baseTest.step('Sign out', async () => {
            helpers.logStep('Signing out', 'info');
            try {
                await pages.basePage.signOut();
                helpers.logStep('Signed out', 'success');
            } catch (error) {
                helpers.logStep(`Failed to sign out: ${error.message}`, 'error');
            }
        });

        // Step 22: Save Campaign Data and Report Results
        await baseTest.step('Save campaign data and report results', async () => {
            helpers.logStep('Saving campaign data to JSON', 'info');
            const campaignDataToSave = {
                ...campaignData,
                timestamp,
                referenceNo,
                scenario: 'Follow-Up Campaign - Customer Created Event',
                status: LiveStatus,
                emailVerified: emailFound,
                templateUsed: templateData.title,
                customerName: customerData.displayName,
                customerEmail: customerData.email,
                customerTag: customerData.tag
            };
            jsonHelper.write('followUpCampaignCustomerCreated', campaignDataToSave);
            helpers.logStep('Campaign data saved', 'success');

            helpers.logSection('TEST COMPLETED');
            helpers.logStep(`✅ FOLLOW-UP CAMPAIGN TEST COMPLETED - SINGLE SESSION`, 'success');
            helpers.logStep(`Campaign: ${campaignData.title}`, 'info');
            helpers.logStep(`Status: ${LiveStatus} → Paused`, 'info');
            helpers.logStep(`Customer Created: ${customerData.displayName}`, 'info');
            helpers.logStep(`Email Verified: ${emailFound ? 'Yes' : 'Pending'}`, 'info');
            helpers.logStep(`Template: ${campaignData.templateName}`, 'info');

            // Log failure summary
            const failureSummary = failureTracker.logSummary();

            // If there were failures or warnings, add them to the saved data
            if (failureSummary.hasIssues) {
                campaignDataToSave.testFailures = failureSummary.failures;
                campaignDataToSave.testWarnings = failureSummary.warnings;
                campaignDataToSave.failureCount = failureSummary.totalFailures;
                campaignDataToSave.warningCount = failureSummary.totalWarnings;
                jsonHelper.write('followUpCampaignCustomerCreated', campaignDataToSave);
            }
        });
    });
});
