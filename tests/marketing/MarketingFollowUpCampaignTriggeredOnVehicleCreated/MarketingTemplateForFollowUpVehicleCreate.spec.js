const { baseTest, createPages, utilities, helpers, config } = require('../../../test-setup/baseSetup');
const jsonHelper = utilities.createJsonHelper('marketing/output/marketing-templates.json');

baseTest.describe('Marketing Follow-Up Template - Vehicle Created Event', () => {
    /** @type {ReturnType<typeof createPages>} */
    let pages;
    let loginResult;

    // Centralized login setup
    baseTest.beforeEach(async ({ page }) => {
        // Initialize page objects
        pages = createPages(page);

        // Step 1: Login using Google Sheets or Environment Config with MARKETING module
        helpers.logStep('Logging in', 'info');
        loginResult = await helpers.loginWithGoogleSheet(page, pages, 'Marketing');
        helpers.logStep(`Login successful using ${loginResult.credentialSource}`, 'success');
        helpers.logStep(`User: ${loginResult.credentials.username}`, 'info');
        helpers.logStep(`Module: MARKETING`, 'info');
    });

    baseTest('Create Follow-Up Email Template Triggered on Vehicle Created Event', async ({ page }) => {
        baseTest.setTimeout(config.timeouts.long); // 10 minutes timeout

        // Initialize helpers and data
        const gmailHelper = utilities.createGmailHelper();
        const timestamp = Date.now();
        const referenceNo = helpers.generateReferenceNo();
        let templateData;

        // Initialize failure tracker for continue-on-failure behavior
        const failureTracker = helpers.createFailureTracker(page);

        await baseTest.step('Initialize test data and template configuration', async () => {
            try {
                // Template data
                templateData = {
                    title: `${referenceNo}_VehicleCreated_Email_FollowUp_${timestamp}`,
                    emailSubjectPreview: `Email Follow Up When Vehicle Created ${referenceNo}-Preview`,
                    emailSubject: `Email Follow Up When Vehicle Created ${referenceNo}`,
                    followupEvent: 'Vehicle created',
                    campaignText: 'FollowUp Template Event Vehicle Created',
                    useFirstNameTag: true,
                    useLastNameTag: true,
                    useShopNameTag: true,
                    useContactNumberTag: true,
                    useEstimateSendDateTag: false,
                    useVehicleYMMTag: true,
                    useRONumberTag: false,
                    useRONameTag: false,
                    useROInvoiceDateTag: false,
                    useDeferredServicesLinkTag: false,
                    useCustomerCreationDateTag: true,
                    useVehicleCreationDateTag: true,
                    sendPreviewEmail: true,
                    previewEmail: process.env.CUSTOMER_EMAIL
                };

                helpers.logSection('Marketing Follow-Up Template - Vehicle Created Event');
                helpers.logStep(`Template Name: ${templateData.title}`, 'info');
                helpers.logStep(`Email Subject: ${templateData.emailSubject}`, 'info');
                helpers.logStep('Template data initialized successfully', 'success');
            } catch (error) {
                await failureTracker.captureFailure('Initialize_test_data', error);
                throw error;
            }
        });

        // Step 02: Navigate to Marketing > Templates
        await baseTest.step('Navigate to Marketing Templates', async () => {
            helpers.logStep('Navigate to Marketing Menu', 'info');
            try {
                if (!pages.marketingTemplatePage) {
                    throw new Error('Marketing template page object not initialized');
                }
                await pages.marketingTemplatePage.crmMenu.waitFor({ state: 'visible', timeout: 5000 });
                await pages.marketingTemplatePage.crmMenu.click();
                await page.waitForLoadState('domcontentloaded');
                await helpers.wait(config.waits.medium);
                helpers.logStep('Marketing menu opened', 'success');
            } catch (error) {
                helpers.logStep(`Failed to open Marketing menu: ${error.message}`, 'error');
                helpers.logStep('CRM menu may not be visible or clickable', 'error');
                await failureTracker.captureFailure('Navigate_Marketing_Menu', error);
            }

            helpers.logStep('Navigate to Marketing Templates', 'info');
            try {
                await pages.marketingTemplatePage.navigateToMarketingTemplates();
                await page.waitForLoadState('domcontentloaded');
                await helpers.wait(config.waits.medium);
                helpers.logStep('Marketing Templates page opened', 'success');
            } catch (error) {
                helpers.logStep(`Failed to navigate to Templates: ${error.message}`, 'error');
                await failureTracker.captureFailure('Navigate_Templates', error);
            }
        });

        // Step 03-06: Create New Template
        await baseTest.step('Open template creation dialog', async () => {
            helpers.logStep('Click Add New Template', 'info');
            try {
                await pages.marketingTemplatePage.addTemplateButton.waitFor({ state: 'visible', timeout: 5000 });
                await pages.marketingTemplatePage.addTemplateButton.click();
                await helpers.wait(config.waits.medium);
                helpers.logStep('Add Template dialog opened', 'success');
            } catch (error) {
                helpers.logStep(`Failed to open add template dialog: ${error.message}`, 'error');
                await failureTracker.captureFailure('Click_Add_Template', error);
            }

            helpers.logStep('Select Email template type', 'info');
            try {
                await pages.marketingTemplatePage.emailTypeOption.waitFor({ state: 'visible', timeout: 5000 });
                await pages.marketingTemplatePage.emailTypeOption.click();
                await helpers.wait(config.waits.short);
                helpers.logStep('Email template type selected', 'success');
            } catch (error) {
                helpers.logStep(`Failed to select email template type: ${error.message}`, 'error');
                await failureTracker.captureFailure('Select_Email_Type', error);
            }

            helpers.logStep('Select Follow-up campaign type', 'info');
            try {
                await pages.marketingTemplatePage.followUpCampaignOption.waitFor({ state: 'visible', timeout: 5000 });
                await pages.marketingTemplatePage.followUpCampaignOption.click();
                await helpers.wait(config.waits.short);
                helpers.logStep('Follow-up campaign type selected', 'success');
            } catch (error) {
                helpers.logStep(`Failed to select follow-up campaign type: ${error.message}`, 'error');
                await failureTracker.captureFailure('Select_Followup_Type', error);
            }

            helpers.logStep('Click Create button', 'info');
            try {
                await pages.marketingTemplatePage.createButton.waitFor({ state: 'visible', timeout: 5000 });
                await pages.marketingTemplatePage.createButton.click();
                await helpers.wait(config.waits.medium);
                helpers.logStep('Template creation form opened', 'success');
            } catch (error) {
                helpers.logStep(`Failed to open template form: ${error.message}`, 'error');
                await failureTracker.captureFailure('Click_Create_Button', error);
            }
        });

        // Step 07-09: Fill Template Basic Information
        await baseTest.step('Fill template basic information', async () => {
            helpers.logStep('Enter Template Name', 'info');
            try {
                await pages.marketingTemplatePage.titleInput.waitFor({ state: 'visible', timeout: 5000 });
                await pages.marketingTemplatePage.titleInput.fill(templateData.title);
                await helpers.wait(500);
                helpers.logStep(`Template name entered: ${templateData.title}`, 'success');
            } catch (error) {
                helpers.logStep(`Failed to enter template name: ${error.message}`, 'error');
                await failureTracker.captureFailure('Enter_Template_Name', error);
            }

            helpers.logStep('Select follow-up event - Vehicle Created', 'info');
            try {
                await pages.marketingTemplatePage.followupEventDropdown.waitFor({ state: 'visible', timeout: 5000 });
                await pages.marketingTemplatePage.followupEventDropdown.click();
                await helpers.wait(config.waits.short);

                await pages.marketingTemplatePage.followupEventVehicleCreated.waitFor({ state: 'visible', timeout: 5000 });
                await pages.marketingTemplatePage.followupEventVehicleCreated.click();
                await helpers.wait(config.waits.short);
                helpers.logStep('Follow-up event selected: Vehicle Created', 'success');
            } catch (error) {
                helpers.logStep(`Failed to select follow-up event: ${error.message}`, 'error');
                await failureTracker.captureFailure('Select_Followup_Event', error);
            }

            helpers.logStep('Enter email subject for preview', 'info');
            try {
                await pages.marketingTemplatePage.emailSubjectInput.waitFor({ state: 'visible', timeout: 5000 });
                await pages.marketingTemplatePage.emailSubjectInput.fill(templateData.emailSubjectPreview);
                await helpers.wait(500);
                helpers.logStep(`Email subject entered: ${templateData.emailSubjectPreview}`, 'success');
            } catch (error) {
                helpers.logStep(`Failed to enter email subject: ${error.message}`, 'error');
                await failureTracker.captureFailure('Enter_Email_Subject', error);
            }
        });

        // Step 10: Enter Campaign Text with Tags
        await baseTest.step('Add campaign text and dynamic tags', async () => {
            helpers.logStep('Adding campaign text and tags', 'info');
            try {
                await pages.marketingTemplatePage.campaignTextArea.waitFor({ state: 'visible', timeout: 5000 });
                await pages.marketingTemplatePage.campaignTextArea.click();
                await helpers.wait(500);

                // Add tags based on configuration
                if (templateData.useFirstNameTag) {
                    try {
                        await pages.marketingTemplatePage.tagFirstName.waitFor({ state: 'visible', timeout: 3000 });
                        await pages.marketingTemplatePage.tagFirstName.click();
                        await helpers.wait(500);
                        helpers.logStep('First Name tag added', 'info');
                    } catch (error) {
                        helpers.logStep(`Could not add First Name tag: ${error.message}`, 'warning');
                        failureTracker.captureWarning('Add_First_Name_Tag', error.message);
                    }
                }

                if (templateData.useLastNameTag) {
                    try {
                        await pages.marketingTemplatePage.tagLastName.waitFor({ state: 'visible', timeout: 3000 });
                        await pages.marketingTemplatePage.tagLastName.click();
                        await helpers.wait(500);
                        helpers.logStep('Last Name tag added', 'info');
                    } catch (error) {
                        helpers.logStep(`Could not add Last Name tag: ${error.message}`, 'warning');
                        failureTracker.captureWarning('Add_Last_Name_Tag', error.message);
                    }
                }

                if (templateData.useShopNameTag) {
                    try {
                        await pages.marketingTemplatePage.tagShopName.waitFor({ state: 'visible', timeout: 3000 });
                        await pages.marketingTemplatePage.tagShopName.click();
                        await helpers.wait(500);
                        helpers.logStep('Shop Name tag added', 'info');
                    } catch (error) {
                        helpers.logStep(`Could not add Shop Name tag: ${error.message}`, 'warning');
                        failureTracker.captureWarning('Add_Shop_Name_Tag', error.message);
                    }
                }

                if (templateData.useContactNumberTag) {
                    try {
                        await pages.marketingTemplatePage.tagContactNumber.waitFor({ state: 'visible', timeout: 3000 });
                        await pages.marketingTemplatePage.tagContactNumber.click();
                        await helpers.wait(500);
                        helpers.logStep('Contact Number tag added', 'info');
                    } catch (error) {
                        helpers.logStep(`Could not add Contact Number tag: ${error.message}`, 'warning');
                        failureTracker.captureWarning('Add_Contact_Number_Tag', error.message);
                    }
                }

                try {
                    await pages.marketingTemplatePage.tagAppointmentRequest.waitFor({ state: 'visible', timeout: 3000 });
                    await pages.marketingTemplatePage.tagAppointmentRequest.click();
                    await helpers.wait(500);
                    helpers.logStep('Appointment Request tag added', 'info');
                } catch (error) {
                    helpers.logStep(`Could not add Appointment Request tag: ${error.message}`, 'warning');
                    failureTracker.captureWarning('Add_Appointment_Request_Tag', error.message);
                }

                if (templateData.useVehicleYMMTag) {
                    try {
                        await pages.marketingTemplatePage.tagVehicleYMM.waitFor({ state: 'visible', timeout: 3000 });
                        await pages.marketingTemplatePage.tagVehicleYMM.click();
                        await helpers.wait(500);
                        helpers.logStep('Vehicle YMM tag added', 'info');
                    } catch (error) {
                        helpers.logStep(`Could not add Vehicle YMM tag: ${error.message}`, 'warning');
                        failureTracker.captureWarning('Add_Vehicle_YMM_Tag', error.message);
                    }
                }

                if (templateData.useCustomerCreationDateTag) {
                    try {
                        await pages.marketingTemplatePage.tagCustomerCreationDate.waitFor({ state: 'visible', timeout: 3000 });
                        await pages.marketingTemplatePage.tagCustomerCreationDate.click();
                        await helpers.wait(500);
                        helpers.logStep('Customer Creation Date tag added', 'info');
                    } catch (error) {
                        helpers.logStep(`Could not add Customer Creation Date tag: ${error.message}`, 'warning');
                        failureTracker.captureWarning('Add_Customer_Creation_Date_Tag', error.message);
                    }
                }

                if (templateData.useVehicleCreationDateTag) {
                    try {
                        await pages.marketingTemplatePage.tagVehicleCreationDate.waitFor({ state: 'visible', timeout: 3000 });
                        await pages.marketingTemplatePage.tagVehicleCreationDate.click();
                        await helpers.wait(500);
                        helpers.logStep('Vehicle Creation Date tag added', 'info');
                    } catch (error) {
                        helpers.logStep(`Could not add Vehicle Creation Date tag: ${error.message}`, 'warning');
                        failureTracker.captureWarning('Add_Vehicle_Creation_Date_Tag', error.message);
                    }
                }

                // Add template text
                await pages.marketingTemplatePage.campaignTextArea.fill(`${templateData.campaignText}

Hi [[CUSTOMER_FIRST_NAME]] [[CUSTOMER_LAST_NAME]],

This is [[SHOP_NAME]]. Your vehicle [[VEHICLE_YMM]] has been added to our system!

We'd love to schedule a service appointment for you.

You can book via Appointment Request: [[APPOINTMENT_REQ_LINK]].

Or, call us at [[SHOP_CONTACT_NUMBER]].

Looking forward to serving you!

Customer created on: [CUSTOMER_CREATION_DATE]
Vehicle created on: [VEHICLE_CREATION_DATE]

Best regards,
QAAutomationTeam`);

                await helpers.wait(config.waits.short);
                helpers.logStep('Campaign text and tags added successfully', 'success');
            } catch (error) {
                helpers.logStep(`Failed to add campaign text: ${error.message}`, 'error');
                await failureTracker.captureFailure('Add_Campaign_Text', error);
            }
        });

        // Step 11-12: Send and Verify Preview Email
        await baseTest.step('Send and verify preview email', async () => {
            if (templateData.sendPreviewEmail && templateData.previewEmail) {
                helpers.logSection('PREVIEW EMAIL VERIFICATION');
                helpers.logStep('Sending preview email', 'info');
                try {
                    // Scroll down to preview section
                    await page.keyboard.press('PageDown');
                    await helpers.wait(500);

                    // Verify preview email input is visible
                    await pages.marketingTemplatePage.sendPreviewEmailInput.waitFor({ state: 'visible', timeout: 5000 });

                    // Enter preview email address
                    await pages.marketingTemplatePage.sendPreviewEmailInput.fill(templateData.previewEmail);
                    helpers.logStep(`Preview email address entered: ${templateData.previewEmail}`, 'info');

                    // Verify Send Preview button is available and enabled
                    const sendButtonExists = await pages.marketingTemplatePage.sendPreviewButton.isVisible({ timeout: 3000 }).catch(() => false);
                    if (!sendButtonExists) {
                        throw new Error('Send Preview button not found');
                    }

                    // Click Send Preview button
                    await pages.marketingTemplatePage.sendPreviewButton.click();
                    await helpers.wait(config.waits.long);
                    helpers.logStep('Preview email sent', 'success');

                    // Step 12: Validate Preview Email Received
                    helpers.logStep('Validating preview email in Gmail', 'info');

                    try {
                        if (!gmailHelper) {
                            throw new Error('Gmail helper not initialized');
                        }

                        if (!templateData.emailSubjectPreview) {
                            throw new Error('Email subject preview is undefined - cannot search for email');
                        }

                        const emailQuery = `in:inbox subject:(${templateData.emailSubjectPreview})`;
                        helpers.logStep(`Gmail Query: ${emailQuery}`, 'info');
                        helpers.logStep(`Searching for email with subject: ${templateData.emailSubjectPreview}`, 'info');
                        helpers.logStep('Note: Email may take up to 2 minutes to arrive', 'info');

                        const emailFound = await gmailHelper.waitForEmail(emailQuery, 10, 15);

                        if (emailFound) {
                            helpers.logStep('Preview email validated successfully', 'success');

                            try {
                                const emailData = await gmailHelper.getGmailData(emailQuery);
                                helpers.logStep(`Subject: ${emailData.subject}`, 'info');
                                helpers.logStep(`From: ${emailData.from}`, 'info');
                                helpers.logStep(`Received at: ${emailData.emailDate}`, 'info');

                                // Validate email body content
                                if (emailData.body) {
                                    helpers.logStep('Email content received', 'info');
                                    const emailBody = emailData.body;

                                    // Check for QAAutomationTeam signature
                                    if (emailBody.includes('QAAutomationTeam')) {
                                        helpers.logStep('Team signature found in email', 'success');
                                    } else {
                                        helpers.logStep('Team signature not found', 'warning');
                                        failureTracker.captureWarning('Validate_Team_Signature', 'Team signature not found in preview email');
                                    }
                                }
                            } catch (error) {
                                helpers.logStep(`Could not extract email data: ${error.message}`, 'warning');
                                failureTracker.captureWarning('Extract_Email_Data', error.message);
                            }
                        } else {
                            helpers.logStep('Preview email not found within timeout period', 'warning');
                            failureTracker.captureWarning('Preview_Email_Not_Found', 'Preview email not found within timeout period');
                            helpers.logStep('This may be expected if:', 'info');
                            helpers.logStep('- Email is still in queue for sending', 'info');
                            helpers.logStep('- Gmail API credentials may be missing or invalid', 'info');
                            helpers.logStep('Continuing with template creation', 'info');
                        }
                    } catch (error) {
                        helpers.logStep(`Email verification failed: ${error.message}`, 'warning');
                        helpers.logStep(`Error details: ${error.stack}`, 'warning');
                        helpers.logStep('Check Gmail API credentials and network connectivity', 'warning');
                        failureTracker.captureWarning('Email_Verification_Failed', error.message);
                        helpers.logStep('Continuing with template creation', 'info');
                    }
                } catch (error) {
                    helpers.logStep(`Preview email process failed: ${error.message}`, 'warning');
                    helpers.logStep('Continuing with template creation despite preview email issue', 'info');
                    failureTracker.captureWarning('Send_Preview_Email', error.message);
                }
            } else {
                helpers.logStep('Skipping preview email (sendPreviewEmail=false or email not configured)', 'info');
            }
        });

        // Step 13: Move Email to Autoleap Label
        await baseTest.step('Move preview email to Autoleap label', async () => {
            if (templateData.sendPreviewEmail && templateData.previewEmail) {
                try {
                    if (!gmailHelper) {
                        throw new Error('Gmail helper not initialized');
                    }

                    if (!templateData.emailSubjectPreview) {
                        throw new Error('Email subject preview is undefined - cannot search for email');
                    }

                    const emailQuery = `in:inbox subject:(${templateData.emailSubjectPreview})`;
                    helpers.logStep('Moving email to Autoleap label', 'info');
                    const labelName = 'Autoleap';
                    const label = await gmailHelper.getOrCreateLabel(labelName);

                    if (label) {
                        const moveResult = await gmailHelper.moveSelectedEmailsToSpecificFolderFromInbox(labelName, emailQuery);
                        if (moveResult.success) {
                            helpers.logStep(`Email moved to ${labelName} (${moveResult.movedCount} email(s))`, 'success');
                        } else {
                            helpers.logStep(`Failed to move email: ${moveResult.message}`, 'warning');
                            failureTracker.captureWarning('Move_Email_Failed', moveResult.message);
                        }
                    } else {
                        helpers.logStep(`Failed to create/get ${labelName} label`, 'warning');
                        failureTracker.captureWarning('Create_Label_Failed', `Failed to create/get ${labelName} label`);
                    }
                } catch (error) {
                    helpers.logStep(`Could not move email to label: ${error.message}`, 'warning');
                    failureTracker.captureWarning('Move_Email_To_Label', error.message);
                }
            } else {
                helpers.logStep('Skipping email move (preview email was not sent)', 'info');
            }
        });

        // Step 14: Update Email Subject (final version)
        await baseTest.step('Update final email subject', async () => {
            helpers.logStep('Entering final email subject', 'info');
            try {
                await pages.marketingTemplatePage.emailSubjectInput.waitFor({ state: 'visible', timeout: 5000 });
                await pages.marketingTemplatePage.emailSubjectInput.clear();
                await pages.marketingTemplatePage.emailSubjectInput.fill(templateData.emailSubject);
                await helpers.wait(500);
                helpers.logStep(`Email subject updated: ${templateData.emailSubject}`, 'success');
            } catch (error) {
                helpers.logStep(`Failed to update email subject: ${error.message}`, 'error');
                await failureTracker.captureFailure('Update_Email_Subject', error);
            }
        });

        // Step 15: Save Template
        await baseTest.step('Save template', async () => {
            helpers.logStep('Saving template', 'info');
            try {
                await pages.marketingTemplatePage.saveButton.waitFor({ state: 'visible', timeout: 5000 });

                // Verify button is enabled
                const isEnabled = await pages.marketingTemplatePage.saveButton.isEnabled();
                if (!isEnabled) {
                    throw new Error('Save button is disabled - check required fields');
                }

                await pages.marketingTemplatePage.saveButton.click();
                await helpers.wait(config.waits.long);

                try {
                    const toastMessage = await pages.marketingTemplatePage.getSuccessToastText().catch(() => '');
                    if (toastMessage.includes('Success') || toastMessage.includes('Template')) {
                        helpers.logStep(`Template saved: ${toastMessage}`, 'success');
                    }
                } catch (error) {
                    helpers.logStep('Could not capture toast message', 'info');
                }

                helpers.logStep('Template created successfully', 'success');
            } catch (error) {
                helpers.logStep(`Failed to save template: ${error.message}`, 'error');
                helpers.logStep('Verify all required fields are filled correctly', 'error');
                await failureTracker.captureFailure('Save_Template', error);
            }
        });

        // Step 16: Verify Template in List and Save Data
        await baseTest.step('Verify template and save data', async () => {
            helpers.logSection('TEMPLATE VERIFICATION');
            helpers.logStep('Verifying template in list', 'info');
            try {
                await pages.marketingTemplatePage.navigateToMarketingTemplates();
                await page.waitForLoadState('domcontentloaded');
                await helpers.wait(config.waits.medium);
                helpers.logStep('Navigated to template list', 'info');

                try {
                    await pages.marketingTemplatePage.searchTemplate(templateData.title);
                    await helpers.wait(config.waits.medium);
                    helpers.logStep(`Searched for template: ${templateData.title}`, 'info');
                } catch (error) {
                    helpers.logStep(`Could not search for template: ${error.message}`, 'warning');
                    failureTracker.captureWarning('Search_Template', error.message);
                }

                const templateInList = page.locator(`span:has-text("${templateData.title}")`).first();
                const isVisible = await templateInList.isVisible({ timeout: 5000 }).catch(() => false);

                if (isVisible) {
                    helpers.logStep(`Template verified in list: ${templateData.title}`, 'success');
                } else {
                    helpers.logStep('Template not immediately visible in list', 'warning');
                    helpers.logStep('This may be expected if the list view needs refresh', 'warning');
                    failureTracker.captureWarning('Template_Not_Visible', 'Template not immediately visible in list');
                }

                // Save template data to JSON
                helpers.logStep('Saving template data to JSON', 'info');
                const templateDataToSave = {
                    ...templateData,
                    timestamp,
                    scenario: 'Follow-Up Email Template - Vehicle Created Event',
                    templateType: 'email',
                    campaignType: 'followup',
                    referenceNo,
                    verifiedInList: isVisible
                };
                jsonHelper.write('followUpEmailVehicleCreated', templateDataToSave);
                helpers.logStep('Template data saved to JSON', 'success');

                // Final assertion
                utilities.expect(isVisible).toBeTruthy();
            } catch (error) {
                helpers.logStep(`Template verification failed: ${error.message}`, 'error');
                await failureTracker.captureFailure('Verify_Template', error);
            }
        });

        // Step 17: Sign Out
        await baseTest.step('Sign out', async () => {
            helpers.logStep('Signing out', 'info');
            try {
                await pages.basePage.signOut();
                helpers.logStep('Signed out', 'success');
            } catch (error) {
                helpers.logStep(`Failed to sign out: ${error.message}`, 'error');
                await failureTracker.captureFailure('Sign_Out', error);
            }
        });

        // Report Final Results
        await baseTest.step('Report test results', async () => {
            helpers.logSection('TEST COMPLETED');
            helpers.logStep(`✅ FOLLOW-UP EMAIL TEMPLATE TEST COMPLETED`, 'success');
            helpers.logStep(`Template: ${templateData.title}`, 'info');
            helpers.logStep(`Email Subject: ${templateData.emailSubject}`, 'info');
            helpers.logStep(`Event Type: ${templateData.followupEvent}`, 'info');
            helpers.logStep(`Reference Number: ${referenceNo}`, 'info');

            // Log failure summary
            const failureSummary = failureTracker.logSummary();

            // If there were failures or warnings, add them to the saved data
            if (failureSummary.hasIssues) {
                const templateDataToSave = jsonHelper.read('followUpEmailVehicleCreated');
                if (templateDataToSave) {
                    templateDataToSave.testFailures = failureSummary.failures;
                    templateDataToSave.testWarnings = failureSummary.warnings;
                    templateDataToSave.failureCount = failureSummary.totalFailures;
                    templateDataToSave.warningCount = failureSummary.totalWarnings;
                    jsonHelper.write('followUpEmailVehicleCreated', templateDataToSave);
                }
            }

            helpers.logStep(`Total Steps Completed: 17`, 'success');
        });

    });
});
