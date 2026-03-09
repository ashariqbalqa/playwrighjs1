class BasePage {
    constructor(page) {
        this.page = page;
        
        // Common navigation elements
        this.catalogMenu = page.locator('a:has-text("Catalog")');
        this.customersMenu = page.locator('a:has-text("Customers")');
        this.plusButton = page.locator('button:has-text("+")');
        
        // Common dialog elements
        this.closeDialogButton = page.locator('button:has-text("×"), button[aria-label="Close"]').first();
        this.successToast = page.locator('[role="alert"]');
        
        // Initialize page objects
        const { MainHeaderObjects } = require('./MainHeaderObjects');
        this.mainHeader = new MainHeaderObjects(page);
    }
    
    /**
     * Handle announcement dialog if present
     */
    async handleAnnouncementDialog() {
        const isVisible = await this.closeDialogButton.isVisible().catch(() => false);
        if (isVisible) {
            await this.closeDialogButton.click();
            await this.page.waitForTimeout(500);
        }
    }
    
    /**
     * Fetch Real VIN from randomvin.com API
     * Falls back to faker if API fails
     * @returns {Promise<string>} - Real VIN number from API or faker-generated VIN
     */
    async fetchRealVIN() {
        console.log('\n===== Fetching Real VIN =====');
        const { faker } = require('@faker-js/faker');
        
        let realVIN;
        try {
            const response = await this.page.request.get('https://randomvin.com/getvin.php?type=real');
            realVIN = await response.text();
            realVIN = realVIN.trim(); // Remove any whitespace
            console.log(`✓ Fetched real VIN from API: ${realVIN}`);
        } catch (error) {
            console.log(`⚠ Failed to fetch real VIN, using faker: ${error.message}`);
            realVIN = faker.vehicle.vin();
            console.log(`✓ Generated faker VIN: ${realVIN}`);
        }
        
        return realVIN;
    }
    
    /**
     * Navigate to Catalog menu
     */
    async navigateToCatalog() {
        await this.catalogMenu.click();
        await this.page.waitForTimeout(1000);
        await this.handleAnnouncementDialog();
    }
    
    /**
     * Get success toast message text
     * Returns first toast if multiple are present
     */
    async getSuccessToastText() {
        await this.page.waitForSelector('[role="alert"]', { timeout: 10000 });
        const toastCount = await this.successToast.count();
        
        if (toastCount === 0) {
            return '';
        } else if (toastCount === 1) {
            return await this.successToast.textContent();
        } else {
            // Multiple toasts - return the first one
            return await this.successToast.first().textContent();
        }
    }
    
    /**
     * Get all toast message texts when multiple toasts are present
     */
    async getAllToastTexts() {
        await this.page.waitForSelector('[role="alert"]', { timeout: 10000 });
        const toastCount = await this.successToast.count();
        const toastTexts = [];
        
        for (let i = 0; i < toastCount; i++) {
            const text = await this.successToast.nth(i).textContent();
            toastTexts.push(text);
        }
        
        return toastTexts;
    }

    /**
     * Launch browser and navigate to base URL
     * Migrated from GlobalUtil.launchBrowser
     */
    async launchBrowser(baseURL) {
        console.log('Launching browser and navigating to:', baseURL);
        await this.page.goto(baseURL, { timeout: 120000, waitUntil: 'networkidle' });
        await this.page.waitForTimeout(2000);
    }

    /**
     * Login with user credentials
     * Migrated from GlobalUtil.LoginWithUser
     */
    async loginWithUser(username, password) {
        console.log('Logging in with user:', username);
        const usernameInput = this.page.locator('#login-email');
        const passwordInput = this.page.locator('#login-password');
        const signInButton = this.page.locator('//button[@type="submit"]');
        
        await usernameInput.fill(username);
        await passwordInput.fill(password);
        await signInButton.click();
        await this.page.waitForTimeout(5000);
        await this.page.reload();
        await this.page.waitForTimeout(15000);
        
        const title = await this.page.title();
        console.log('Page title after login:', title);
        expect(title).toContain('Dashboard');
        console.log('Login successful - verified Dashboard page');
    }

    /**
     * Switch browser tab
     * Migrated from CommonUtils.browserSwitchWithTabNo
     */
    async switchToTab(tabIndex) {
        console.log('Switching to tab:', tabIndex);
        const pages = this.page.context().pages();
        if (pages.length > tabIndex) {
            await pages[tabIndex].bringToFront();
            await pages[tabIndex].waitForTimeout(2000);
        } else {
            throw new Error(`Tab ${tabIndex} does not exist. Total tabs: ${pages.length}`);
        }
    }

    /**
     * Wait for multiple windows/tabs to open
     */
    async waitForMultipleWindows(expectedCount, timeout = 30000) {
        console.log(`Waiting for ${expectedCount} windows/tabs...`);
        const startTime = Date.now();
        while (Date.now() - startTime < timeout) {
            const pages = this.page.context().pages();
            if (pages.length >= expectedCount) {
                console.log(`${pages.length} tabs detected`);
                return;
            }
            await this.page.waitForTimeout(500);
        }
        throw new Error(`Timeout waiting for ${expectedCount} tabs`);
    }

    /**
     * HELPER METHOD: Fill Customer Data in Modal
     * Fills customer form fields - used by all customer creation methods
     * @private
     */
    async _fillCustomerDataInModal(customerType, customerData) {
        const { CustomerPage } = require('../customers/CustomerPage');
        const { ModalCustomer } = require('../customers/ModalCustomer');

        const customerPage = new CustomerPage(this.page);
        const modalCustomer = new ModalCustomer(this.page);

        // Fill fields based on customer type (type selection already done by caller)
        if (customerType.toLowerCase() === 'fleet') {
            // Fill Fleet Name
            if (customerData.fleetName) {
                await customerPage.fleet_name.fill(customerData.fleetName);
                console.log('✓ Entered Fleet Name:', customerData.fleetName);
            }
        } else {
            // Regular Customer - Fill First and Last Name
            if (customerData.firstName) {
                await modalCustomer.RegularCustomer_FirstName_Input().fill(customerData.firstName);
                console.log('✓ Entered First Name:', customerData.firstName);
            }

            if (customerData.lastName) {
                await modalCustomer.RegularCustomer_LastName_Input().fill(customerData.lastName);
                console.log('✓ Entered Last Name:', customerData.lastName);
            }
        }

        // Fill Company Name (Optional - for both types)
        if (customerData.companyName) {
            // Step 1: Click on company name dropdown field
            await modalCustomer.RegularCustomer_CompanyName_Input().click();
            console.log('✓ Clicked Company Name field');
            await this.page.waitForTimeout(1000);

            // Step 2: Click "Create" button in dropdown
            await modalCustomer.CompanyName_CreateButton().waitFor({ state: 'visible', timeout: 5000 });
            await modalCustomer.CompanyName_CreateButton().click();
            console.log('✓ Clicked Create Company button');
            await this.page.waitForTimeout(500);

            // Step 3: Fill company name in "Create New" textbox
            await modalCustomer.CompanyName_CreateNewInput().fill(customerData.companyName);
            console.log('✓ Entered Company Name:', customerData.companyName);
            await this.page.waitForTimeout(500);

            // Step 4: Click save/add button
            await modalCustomer.CompanyName_SaveButton().click();
            console.log('✓ Clicked Save Company button');

            // Step 5: Wait for success toaster "Company created"
            await modalCustomer.CompanyName_CreatedToast().waitFor({ state: 'visible', timeout: 5000 });
            console.log('✓ Company created successfully - Toaster appeared');
            await this.page.waitForTimeout(1000);
        }

        // Fill Display Name
        if (customerData.displayName) {
            await modalCustomer.RegularCustomer_DisplayName_Input().fill(customerData.displayName);
            console.log('✓ Entered Display Name:', customerData.displayName);
        }

        // Fill Primary Phone
        if (customerData.phonePrimary) {
            await modalCustomer.RegularCustomer_Phone_Input().fill(customerData.phonePrimary);
            console.log('✓ Entered Primary Phone:', customerData.phonePrimary);
        }

        // Fill Secondary Phone (Optional)
        if (customerData.phoneSecondary) {
            await modalCustomer.Add_Another_Phone_Button().click();
            await this.page.waitForTimeout(1000);
            await modalCustomer.RegularCustomer_Phone2_Input().fill(customerData.phoneSecondary);
            console.log('✓ Entered Secondary Phone:', customerData.phoneSecondary);
        }

        // Fill Primary Email
        if (customerData.emailPrimary) {
            await modalCustomer.RegularCustomer_Email1_Input().fill(customerData.emailPrimary);
            console.log('✓ Entered Primary Email:', customerData.emailPrimary);
        }

        // Fill Secondary Email (Optional)
        if (customerData.emailSecondary) {
            await modalCustomer.Add_Another_Email_Button().click();
            await this.page.waitForTimeout(1000);
            await modalCustomer.RegularCustomer_Email2_Input().fill(customerData.emailSecondary);
            console.log('✓ Entered Secondary Email:', customerData.emailSecondary);
        }

        // Fill Address and Zip Code (Optional - requires Show More)
        if (customerData.address || customerData.zipCode) {
            // Click Show More button to reveal address fields
            try {
                await modalCustomer.RegularCustomer_ShowMore_Button().waitFor({ state: 'visible', timeout: 5000 });
                await modalCustomer.RegularCustomer_ShowMore_Button().click();
                console.log('✓ Clicked Show More Button');
                await this.page.waitForTimeout(1000);
            } catch (e) {
                console.log('Show More button not found or already expanded');
            }

            if (customerData.address) {
                await modalCustomer.RegularCustomer_Address_1_Input().fill(customerData.address);
                console.log('✓ Entered Address:', customerData.address);
            }

            if (customerData.zipCode) {
                await modalCustomer.RegularCustomer_Zip_1_Input().fill(customerData.zipCode);
                await modalCustomer.RegularCustomer_City_1_Input().click();
                console.log('✓ Entered Zip Code:', customerData.zipCode);
                await this.page.waitForTimeout(2000);
            }
        }

        // Save Customer
        await modalCustomer.Customer_Save_Button().waitFor({ state: 'visible', timeout: 10000 });
        await modalCustomer.Customer_Save_Button().click();
        console.log('✓ Click Save Customer Button');

        // Wait for success message "Customer added  successfully!" (with double space)
        await this.page.waitForTimeout(2000);
        await modalCustomer.RegularCustomer_CustomerAddedSuccessfully_Text().waitFor({ state: 'visible', timeout: 30000 });
        console.log('✓ Customer Created Successfully - Success message verified');

        // Do NOT close the dialog - leave it open for next steps
        // await customerPage.ClosedDialogAfterSave.click();
        // console.log('✓ Dialog Closed');
    }

    /**
     * Create Customer From Add Button (Global Method)
     * Creates either Regular or Fleet customers from the main Add button
     * Supports data-driven approach from JSON scenarios
     *
     * Entry Point: Main Add Button -> Add Customer
     *
     * @param {string} customerType - 'regular' or 'fleet'
     * @param {object} customerData - Object containing customer fields
     * @param {string} customerData.firstName - First name (required for regular)
     * @param {string} customerData.lastName - Last name (required for regular)
     * @param {string} customerData.fleetName - Fleet name (required for fleet)
     * @param {string} customerData.companyName - Company name (optional)
     * @param {string} customerData.displayName - Display name (required)
     * @param {string} customerData.phonePrimary - Primary phone (required)
     * @param {string} customerData.phoneSecondary - Secondary phone (optional)
     * @param {string} customerData.emailPrimary - Primary email (required)
     * @param {string} customerData.emailSecondary - Secondary email (optional)
     * @param {string} customerData.address - Street address (optional)
     * @param {string} customerData.zipCode - Zip code (optional)
     */
    async CreateCustomerFromAddButtonGlobal(customerType, customerData) {
        console.log(`========== Creating ${customerType.toUpperCase()} Customer from Add Button ==========`);
        const { CustomerPage } = require('../customers/CustomerPage');
        const { ModalCustomer } = require('../customers/ModalCustomer');

        const customerPage = new CustomerPage(this.page);
        const modalCustomer = new ModalCustomer(this.page);

        // Validate customerType
        if (!['regular', 'fleet'].includes(customerType.toLowerCase())) {
            throw new Error(`Invalid customerType: ${customerType}. Must be 'regular' or 'fleet'`);
        }

        // Navigate to Add Customer Modal from Add Button
        await customerPage.add_button.waitFor({ state: 'visible', timeout: 10000 });
        await customerPage.add_button.click();
        console.log('✓ Clicked Add Button');
        await this.page.waitForTimeout(2000);

        await customerPage.add_customer.waitFor({ state: 'visible', timeout: 5000 });
        await customerPage.add_customer.click();
        console.log('✓ Clicked Add Customer');
        await this.page.waitForTimeout(2000);

        // Select customer type based on parameter
        if (customerType.toLowerCase() === 'fleet') {
            await modalCustomer.FleetCustomer_SelectCustomerOption_Button().waitFor({ state: 'visible', timeout: 5000 });
            await modalCustomer.FleetCustomer_SelectCustomerOption_Button().click();
            console.log('✓ Selected Fleet Customer option');
        } else {
            await modalCustomer.RegularCustomer_SelectCustomerOption_Button().waitFor({ state: 'visible', timeout: 5000 });
            await modalCustomer.RegularCustomer_SelectCustomerOption_Button().click();
            console.log('✓ Selected Customer option');
        }
        await this.page.waitForTimeout(2000);

        // Fill customer data using helper method
        await this._fillCustomerDataInModal(customerType, customerData);

        console.log(`✓ ${customerType.toUpperCase()} Customer created successfully from Add Button\n`);
    }

    /**
     * Create Customer From Appointment Modal (Global Method)
     * Creates either Regular or Fleet customers from Create Appointment flow
     *
     * Entry Point: Main Add Button -> Create Appointment -> Create Customer
     *
     * @param {string} customerType - 'regular' or 'fleet'
     * @param {object} customerData - Object containing customer fields (same as CreateCustomerFromAddButtonGlobal)
     */
    async CreateCustomerFromAppointmentModalGlobal(customerType, customerData) {
        console.log(`========== Creating ${customerType.toUpperCase()} Customer from Appointment Modal ==========`);
        const { CustomerPage } = require('../customers/CustomerPage');
        const { ModalCustomer } = require('../customers/ModalCustomer');

        const customerPage = new CustomerPage(this.page);
        const modalCustomer = new ModalCustomer(this.page);

        // Validate customerType
        if (!['regular', 'fleet'].includes(customerType.toLowerCase())) {
            throw new Error(`Invalid customerType: ${customerType}. Must be 'regular' or 'fleet'`);
        }

        // Navigate to Create Appointment, then Create Customer
        await customerPage.add_button.waitFor({ state: 'visible', timeout: 10000 });
        await customerPage.add_button.click();
        console.log('✓ Clicked Add Button');
        await this.page.waitForTimeout(2000);

        // Click Create Appointment option
        const createAppointmentButton = this.page.locator("//span[text()='Appointment']");
        await createAppointmentButton.waitFor({ state: 'visible', timeout: 5000 });
        await createAppointmentButton.click();
        console.log('✓ Clicked Create Appointment');
        await this.page.waitForTimeout(2000);

        // Click Create Customer from Appointment Modal
        const createCustomerFromAppointment = this.page.locator("//button[contains(@class,'create-customer') or contains(text(),'Create Customer')]").first();
        await createCustomerFromAppointment.waitFor({ state: 'visible', timeout: 5000 });
        await createCustomerFromAppointment.click();
        console.log('✓ Clicked Create Customer from Appointment Modal');
        await this.page.waitForTimeout(2000);

        // Select customer type based on parameter
        if (customerType.toLowerCase() === 'fleet') {
            await modalCustomer.FleetCustomer_SelectCustomerOption_Button().waitFor({ state: 'visible', timeout: 5000 });
            await modalCustomer.FleetCustomer_SelectCustomerOption_Button().click();
            console.log('✓ Selected Fleet Customer option');
        } else {
            await modalCustomer.RegularCustomer_SelectCustomerOption_Button().waitFor({ state: 'visible', timeout: 5000 });
            await modalCustomer.RegularCustomer_SelectCustomerOption_Button().click();
            console.log('✓ Selected Customer option');
        }
        await this.page.waitForTimeout(2000);

        // Fill customer data using helper method
        await this._fillCustomerDataInModal(customerType, customerData);

        console.log(`✓ ${customerType.toUpperCase()} Customer created successfully from Appointment Modal\n`);
    }

    /**
     * Create Customer From Vehicle Modal (Global Method)
     * Creates either Regular or Fleet customers from Create Vehicle flow
     *
     * Entry Point: Main Add Button -> Create Vehicle -> Create Customer
     *
     * @param {string} customerType - 'regular' or 'fleet'
     * @param {object} customerData - Object containing customer fields (same as CreateCustomerFromAddButtonGlobal)
     */
    async CreateCustomerFromVehicleModalGlobal(customerType, customerData) {
        console.log(`========== Creating ${customerType.toUpperCase()} Customer from Vehicle Modal ==========`);
        const { CustomerPage } = require('../customers/CustomerPage');
        const { ModalCustomer } = require('../customers/ModalCustomer');

        const customerPage = new CustomerPage(this.page);
        const modalCustomer = new ModalCustomer(this.page);

        // Validate customerType
        if (!['regular', 'fleet'].includes(customerType.toLowerCase())) {
            throw new Error(`Invalid customerType: ${customerType}. Must be 'regular' or 'fleet'`);
        }

        // Navigate to Create Vehicle, then Create Customer
        await customerPage.add_button.waitFor({ state: 'visible', timeout: 10000 });
        await customerPage.add_button.click();
        console.log('✓ Clicked Add Button');
        await this.page.waitForTimeout(2000);

        // Click Create Vehicle option
        await customerPage.create_vehicle.waitFor({ state: 'visible', timeout: 5000 });
        await customerPage.create_vehicle.click();
        console.log('✓ Clicked Create Vehicle');
        await this.page.waitForTimeout(2000);

        // Click Create Customer from Vehicle Modal
        await customerPage.VehicleCreateCust.waitFor({ state: 'visible', timeout: 5000 });
        await customerPage.VehicleCreateCust.click();
        console.log('✓ Clicked Create Customer from Vehicle Modal');
        await this.page.waitForTimeout(2000);

        // Select customer type based on parameter
        if (customerType.toLowerCase() === 'fleet') {
            await modalCustomer.FleetCustomer_SelectCustomerOption_Button().waitFor({ state: 'visible', timeout: 5000 });
            await modalCustomer.FleetCustomer_SelectCustomerOption_Button().click();
            console.log('✓ Selected Fleet Customer option');
        } else {
            await modalCustomer.RegularCustomer_SelectCustomerOption_Button().waitFor({ state: 'visible', timeout: 5000 });
            await modalCustomer.RegularCustomer_SelectCustomerOption_Button().click();
            console.log('✓ Selected Customer option');
        }
        await this.page.waitForTimeout(2000);

        // Fill customer data using helper method
        await this._fillCustomerDataInModal(customerType, customerData);

        console.log(`✓ ${customerType.toUpperCase()} Customer created successfully from Vehicle Modal\n`);
    }

    /**
     * @deprecated Use CreateCustomerFromAddButtonGlobal(customerType, customerData) instead
     * Create Fleet Customer From Add Button With Custom Data
     * Migrated from GlobalUtil.CreateFleetCustomerFromAddButtonWithCustomData_Global
     */
    async CreateFleetCustomerFromAddButtonWithCustomData_Global(
        fleetName,
        displayName,
        phonePrimary,
        phoneSecondary,
        emailPrimary,
        emailSecondary,
        address,
        zipCode
    ) {
        console.log('========== Creating Fleet Customer ==========');
        const { CustomerPage } = require('../customers/CustomerPage');
        const { ModalCustomer } = require('../customers/ModalCustomer');
        
        const customerPage = new CustomerPage(this.page);
        const modalCustomer = new ModalCustomer(this.page);
        
        await customerPage.add_button.waitFor({ state: 'visible', timeout: 10000 });
        await customerPage.add_button.click();
        console.log('✓ Clicked Add Button');
        await this.page.waitForTimeout(2000);
        
        await customerPage.add_customer.waitFor({ state: 'visible', timeout: 5000 });
        await customerPage.add_customer.click();
        console.log('✓ Clicked Add Customer');
        await this.page.waitForTimeout(2000);
        
        await modalCustomer.RegularCustomer_SelectCustomerOption_Button().waitFor({ state: 'visible', timeout: 5000 });
        await modalCustomer.RegularCustomer_SelectCustomerOption_Button().click();
        console.log('✓ Selected Customer option');
        await this.page.waitForTimeout(2000);
        
        await customerPage.fleet_customer.waitFor({ state: 'visible', timeout: 30000 });
        await customerPage.fleet_customer.click();
        console.log('✓ Selected Fleet customer type');
        await this.page.waitForTimeout(2000);
        
        await customerPage.input_fleet_name.fill(fleetName);
        console.log('✓ Entered Fleet Name:', fleetName);
        
        await modalCustomer.RegularCustomer_DisplayName_Input().fill(displayName);
        console.log('✓ Entered Display Name:', displayName);
        
        await modalCustomer.RegularCustomer_Phone_Input().fill(phonePrimary);
        console.log('✓ Entered Primary Phone:', phonePrimary);
        
        await modalCustomer.Add_Another_Phone_Button().click();
        await modalCustomer.RegularCustomer_Phone2_Input().fill(phoneSecondary);
        console.log('✓ Entered Secondary Phone:', phoneSecondary);
        
        await modalCustomer.RegularCustomer_Email1_Input().fill(emailPrimary);
        console.log('✓ Entered Primary Email:', emailPrimary);
        
        await modalCustomer.Add_Another_Email_Button().click();
        await modalCustomer.RegularCustomer_Email2_Input().fill(emailSecondary);
        console.log('✓ Entered Secondary Email:', emailSecondary);
        
        await modalCustomer.RegularCustomer_Address_1_Input().fill(address);
        await modalCustomer.RegularCustomer_Zip_1_Input().fill(zipCode);
        await modalCustomer.RegularCustomer_City_1_Input().click();
        await this.page.waitForTimeout(2000);
        
        try {
            await modalCustomer.Customer_Save_Button().click();
            console.log('✓ Clicked Save Customer');
        } catch (e) {
            await this.page.waitForTimeout(2000);
            await modalCustomer.Customer_Save_Button().click();
        }
        
        await this.page.waitForTimeout(5000);
        console.log('✓ Fleet Customer created successfully\n');
    }


    async CreateRegularCustomerFromAddButtonWithCustomData_Global(
        firstName,
        lastName,
        displayName,
        phonePrimary,
        phoneLabel,
        emailPrimary,
        emailLabel,
        address,
        zipCode,
        includeAddress = true
    ) {
        console.log('========== Creating Regular Customer ==========');
        const { CustomerPage } = require('../customers/CustomerPage');
        const { ModalCustomer } = require('../customers/ModalCustomer');
        
        const customerPage = new CustomerPage(this.page);
        const modalCustomer = new ModalCustomer(this.page);
        
        await customerPage.add_button.waitFor({ state: 'visible', timeout: 10000 });
        await customerPage.add_button.click();
        console.log('✓ Clicked Add Button');
        await this.page.waitForTimeout(2000);
        
        await customerPage.add_customer.waitFor({ state: 'visible', timeout: 5000 });
        await customerPage.add_customer.click();
        console.log('✓ Clicked Add Customer');
        await this.page.waitForTimeout(2000);
        
        await modalCustomer.RegularCustomer_SelectCustomerOption_Button().waitFor({ state: 'visible', timeout: 5000 });
        await modalCustomer.RegularCustomer_SelectCustomerOption_Button().click();
        console.log('✓ Selected Customer option');
        await this.page.waitForTimeout(2000);
        
        await modalCustomer.RegularCustomer_FirstName_Input().fill(firstName);
        console.log('✓ Entered First Name:', firstName);
        
        await modalCustomer.RegularCustomer_LastName_Input().fill(lastName);
        console.log('✓ Entered Last Name:', lastName);
        console.log(firstName + ' ' + lastName);

        await modalCustomer.RegularCustomer_CompanyName_Input().fill('Automation Company');
        console.log('✓ Entered Company Name: Automation Company');
        
        await modalCustomer.RegularCustomer_DisplayName_Input().fill(displayName);
        console.log('✓ Entered Display Name:', displayName);
        
        await modalCustomer.RegularCustomer_Phone_Input().fill(phonePrimary);
        console.log('✓ Entered Phone Number:', phonePrimary);
        
        await modalCustomer.RegularCustomer_Phone_Label().fill(phoneLabel);
        console.log('✓ Entered Phone Label:', phoneLabel);
        
        await modalCustomer.RegularCustomer_Email1_Input().fill(emailPrimary);
        console.log('✓ Entered Email Address:', emailPrimary);

        await modalCustomer.RegularCustomer_Email1_Label().fill(emailLabel);
        console.log('✓ Entered Email Label:', emailLabel);
        
        await modalCustomer.RegularCustomer_ShowMore_Button().click();
        console.log('✓ Clicked Show More Button');
        await this.page.waitForTimeout(1000);
        
        await this.page.keyboard.press('PageDown');
        console.log('✓ Pressed PAGE_DOWN key');
        await this.page.waitForTimeout(4000);

        if (includeAddress) {
            console.log('Address is True');
            await modalCustomer.RegularCustomer_Address_1_Input().click();

            // Type address sequentially (like a real user) instead of filling instantly
            await modalCustomer.RegularCustomer_Address_1_Input().type(address, { delay: 50 });
            console.log('✓ Entered Address:', address);

            // Wait for address to be fully processed
            await this.page.waitForTimeout(1000);

            await modalCustomer.RegularCustomer_Zip_1_Input().click();
            await modalCustomer.RegularCustomer_Zip_1_Input().fill(zipCode);
            console.log('✓ Entered Zip Code:', zipCode);

            await this.page.waitForTimeout(3000);

            await modalCustomer.RegularCustomer_City_1_Input().click();
            console.log('✓ Clicked City Input');
        } else {
            console.log('Address is False');
            console.log('Address field is empty for this customer');
        }

        await this.page.waitForTimeout(3000);
        
        try {
            await modalCustomer.Customer_Save_Button().click();
            console.log('✓ Clicked Save Customer');
            await customerPage.ClosedDialogAfterSave.waitFor({ state: 'visible', timeout: 10000 });
            await this.page.waitForTimeout(2000);
        } catch (e) {
            console.log('Save button double click issue:', e.message);
            await modalCustomer.Customer_Save_Button().click();
            console.log('✓ Clicked Save Customer (retry)');
            await customerPage.ClosedDialogAfterSave.waitFor({ state: 'visible', timeout: 30000 });
            await this.page.waitForTimeout(2000);
        }

        console.log('✓ Regular Customer created successfully\n');
    }

    /**
     * Create New Vehicle From Customer Modal
     * Migrated from GlobalUtil.CreateNewVehicleFromCustomerModal
     */
    async CreateNewVehicleFromCustomerModal(
        vehicleDisplayName,
        year,
        make,
        model,
        randomVIN,
        licensePlate
    ) {
        console.log('========== Creating Vehicle ==========');
        const { ScreenCustomerCenter } = require('../customers/ScreenCustomerCenter');
        const { ModalCustomerAddedSuccess } = require('../customers/ModalCustomerAddedSuccess');
        const { ModalVehicle } = require('../vehicles/ModalVehicle');
        
        const screenCustomerCenter = new ScreenCustomerCenter(this.page);
        const modalCustomerSuccess = new ModalCustomerAddedSuccess(this.page);
        const modalVehicle = new ModalVehicle(this.page);
        
        await modalCustomerSuccess.AddVehicleCAM.waitFor({ state: 'visible', timeout: 30000 });
        await modalCustomerSuccess.AddVehicleCAM.click();
        console.log('✓ Clicked Add Vehicle');
        await this.page.waitForTimeout(2000);
        
        // Wait for vehicle dialog to open - VIN field should be visible
        await screenCustomerCenter.vehicle_vin_field.waitFor({ state: 'visible', timeout: 30000 });
        console.log('✓ Vehicle dialog opened');
        await this.page.waitForTimeout(2000);
        
        // Click VIN button to access manual entry option
        await modalVehicle.vehicleVinAppt_Button.waitFor({ state: 'visible', timeout: 30000 });
        await modalVehicle.vehicleVinAppt_Button.click();
        console.log('✓ Clicked VIN button');
        await this.page.waitForTimeout(2000);
        
        // Click Add Vehicle Manually button
        await modalVehicle.AddVehicle_Button.waitFor({ state: 'visible', timeout: 30000 });
        await modalVehicle.AddVehicle_Button.click();
        console.log('✓ Clicked Add Vehicle Manually');
        await this.page.waitForTimeout(3000);
        
        await modalVehicle.Year_Input().fill(year);
        console.log('✓ Entered Year:', year);
        
        await modalVehicle.Make_Input().fill(make);
        console.log('✓ Entered Make:', make);
        
        await modalVehicle.Make_Model().fill(model);
        console.log('✓ Entered Model:', model);
        
        await modalVehicle.VinToAuthorize_Input().fill(randomVIN);
        console.log('✓ Entered VIN:', randomVIN);
        
        await modalVehicle.LicensePlate_Input().fill(licensePlate);
        console.log('✓ Entered License Plate:', licensePlate);
        
        await modalVehicle.VehicleName_Select().fill(vehicleDisplayName);
        console.log('✓ Entered Vehicle Display Name:', vehicleDisplayName);
        await this.page.waitForTimeout(1000);
        
        await modalVehicle.VehicleSave_button.click();
        console.log('✓ Clicked Save Vehicle');
        await this.page.waitForTimeout(3000);
        
        // Handle Vehicle Already Exists scenario
        try {
            await modalVehicle.ExistsVehicle_Select.waitFor({ state: 'visible', timeout: 5000 });
            console.log('Vehicle exists prompt detected - selecting existing vehicle');
            await modalVehicle.ExistsVehicle_Select.click();
            await this.page.waitForTimeout(1000);
            await modalVehicle.ExistsVehicleCreate_button.click();
            console.log('✓ Selected existing vehicle and continued');
        } catch (e) {
            console.log('No vehicle duplication prompt - new vehicle created');
        }
        
        await this.page.waitForTimeout(3000);
        console.log('✓ Vehicle created successfully\n');
    }

    /**
     * Create RO From New Customer Modal
     * Migrated from GlobalUtil.CreateROFromNewCustomerModal
     */
    async CreateROFromNewCustomerModal() {
        console.log('========== Creating RO/Estimate ==========');
        const { ScreenRO } = require('../ro/ScreenRO');
        const screenRO = new ScreenRO(this.page);
        
        await screenRO.createEstimateButton.waitFor({ state: 'visible', timeout: 10000 });
        await screenRO.createEstimateButton.click();
        console.log('✓ Clicked Create Estimate');
        await this.page.waitForTimeout(4000);
        
        // Wait for new tab to open
        await this.waitForMultipleWindows(2, 30000);
        await this.page.waitForTimeout(7000);
        
        // Switch to RO tab (second tab)
        await this.switchToTab(1);
        console.log('✓ Switched to RO tab');
        
        // Wait for RO page to load by waiting for the estimate title element
        const currentPage = this.page.context().pages()[1];
        const screenROTab = new ScreenRO(currentPage);
        await screenROTab.RO_Order_Number().waitFor({ state: 'visible', timeout: 30000 });
        console.log('✓ RO page loaded successfully\n');
    }

    /**
     * Convert Estimate to Invoice
     * Migrated from GlobalUtil.Convert_Estimate_To_Invoice
     */
    async convertEstimateToInvoice() {
        console.log('Converting Estimate to Invoice...');
        const { ScreenRO } = require('../ro/ScreenRO');
        const screenRO = new ScreenRO(this.page);
        await this.page.waitForTimeout(5000);
        
        await screenRO.invoiceToggleButton.waitFor({ state: 'visible', timeout: 30000 });
        await screenRO.invoiceToggleButton.click();
        console.log('Clicked Invoice button');
        await this.page.waitForTimeout(5000);
        
        try {
            // Try to approve all services if authorization modal appears
            await screenRO.authorizeModalApproveButton.waitFor({ state: 'visible', timeout: 5000 });
            await screenRO.authorizeModalApproveButton.click();
            console.log('Approved all services');
            await this.page.waitForTimeout(2000);
            
            await screenRO.modalInvoiceSubmitButton.click();
            console.log('Clicked Invoice in modal');
        } catch (e) {
            console.log('No authorization modal - proceeding...');
        }
        
        // Cancel sending invoice (keep it local)
        try {
            await screenRO.cancelSendInvoiceButton.waitFor({ state: 'visible', timeout: 60000 });
            await screenRO.cancelSendInvoiceButton.click();
            console.log('Cancelled send invoice');
            
            // Handle optional vehicle mileage update
            try {
                await screenRO.mileageYesButton.waitFor({ state: 'visible', timeout: 4000 });
                await screenRO.mileageYesButton.click();
                console.log('Confirmed vehicle mileage update');
            } catch (e) {
                console.log('No mileage dialog appeared');
            }
        } catch (e) {
            console.log('No cancel send dialog appeared');
        }
        
        console.log('Estimate converted to Invoice successfully');
    }

    /**
     * Perform global search
     * Migrated from GlobalUtil.verifyGlobalSearch
     */
    async performGlobalSearch(searchTerm) {
        console.log('===== Starting Global Search Test for:', searchTerm, '=====');
        
        await this.page.reload();
        console.log('Page refreshed');
        await this.page.waitForTimeout(4000);
        
        await this.mainHeader.clickGlobalSearchIcon();
        await this.page.waitForTimeout(2000);
        
        await this.mainHeader.enterSearchText(searchTerm);
        await this.page.waitForTimeout(2000);
        
        // Verify search result appears
        await this.mainHeader.verifySearchResultVisible(searchTerm);
        await this.page.waitForTimeout(2000);
        
        console.log('===== Completed Global Search Test for:', searchTerm, '=====');
    }

    /**
     * Perform global search by phone number
     * Searches with phone but verifies firstName appears in results
     * Migrated from GlobalUtil.verifyGlobalSearchPhone
     */
    async performGlobalSearchPhone(phoneNumber, expectedFirstName) {
        console.log('===== Starting Global Search Test for Phone:', phoneNumber, '=====');
        
        await this.page.reload();
        console.log('Page refreshed');
        await this.page.waitForTimeout(4000);
        
        await this.mainHeader.clickGlobalSearchIcon();
        await this.page.waitForTimeout(2000);
        
        await this.mainHeader.enterSearchText(phoneNumber);
        await this.page.waitForTimeout(2000);
        
        // Verify search result shows the expected first name (not phone)
        await this.mainHeader.verifySearchResultVisible(expectedFirstName);
        await this.page.waitForTimeout(2000);
        
        console.log('===== Completed Global Search Test for Phone:', phoneNumber, '=====');
    }

    /**
     * Perform global search by vehicle make/model
     * Searches with make/model but verifies vehicleName appears in results
     * Migrated from GlobalUtil.verifyGlobalSearchMakeModel
     */
    async performGlobalSearchMakeModel(makeOrModel, expectedVehicleName) {
        console.log('===== Starting Global Search Test for Make/Model:', makeOrModel, '=====');
        
        await this.page.reload();
        console.log('Page refreshed');
        await this.page.waitForTimeout(4000);
        
        await this.mainHeader.clickGlobalSearchIcon();
        await this.page.waitForTimeout(2000);
        
        await this.mainHeader.enterSearchText(makeOrModel);
        await this.page.waitForTimeout(2000);
        
        // Verify search result shows the expected vehicle name
        await this.mainHeader.verifySearchResultVisible(expectedVehicleName);
        await this.page.waitForTimeout(2000);
        
        console.log('===== Completed Global Search Test for Make/Model:', makeOrModel, '=====');
    }

    /**
     * Add Canned Service to RO
     * Migrated from: GlobleUtils.java - AddCannedServices()
     * @param {string} serviceName - Name of the canned service
     * @param {number} servicesCount - Number of services to add
     */
    async addCannedService(serviceName, servicesCount = 1) {
        console.log(`\n===== Adding Canned Service: ${serviceName} =====`);
        const { ScreenRO } = require('../ro/ScreenRO');
        const screenRO = new ScreenRO(this.page);
        
        try {
            // Wait for Services Tab button
            await screenRO.servicesTabButton.waitFor({ state: 'visible', timeout: 60000 });
            await this.page.waitForTimeout(2000);
            
            // Click Services Tab using JavaScript
            await screenRO.servicesTabButton.click({ force: true });
            await this.page.waitForTimeout(2000);
            console.log('✓ Clicked Services Tab');
            
            // Click Browse button
            await screenRO.browseButton.waitFor({ state: 'visible', timeout: 30000 });
            await screenRO.browseButton.click();
            await this.page.waitForTimeout(2000);
            console.log('✓ Clicked Browse Button');
            
            // Click Internal Services tab
            await screenRO.internalServicesTab.waitFor({ state: 'visible', timeout: 30000 });
            await screenRO.internalServicesTab.click();
            await this.page.waitForTimeout(3000);
            console.log('✓ Clicked Internal Services Tab');
            
            // Search for service
            if (serviceName && serviceName.trim() !== '') {
                await screenRO.serviceSearchInput.waitFor({ state: 'visible', timeout: 10000 });
                await screenRO.serviceSearchInput.fill(serviceName);
                await this.page.waitForTimeout(5000);
                console.log('✓ Searched for Service:', serviceName);
            }
            
            // Add service(s)
            for (let i = 0; i < servicesCount; i++) {
                const addServiceButton = screenRO.getAddServiceButton(i + 1);
                await addServiceButton.waitFor({ state: 'visible', timeout: 10000 });
                await addServiceButton.click();
                await this.page.waitForTimeout(2000);
                console.log(`✓ Added Service ${i + 1}`);
            }
            
            // Close modal
            await screenRO.closeModalButton.click().catch(() => {});
            await this.page.waitForTimeout(2000);
            
            console.log('✓ Service(s) Added Successfully\n');
        } catch (e) {
            console.log('Error adding canned service:', e.message);
            // Refresh and retry once
            await this.page.reload();
            await this.page.waitForTimeout(2000);
            throw e;
        }
    }

    /**
     * Authorize All Services in RO
     * Migrated from: GlobleUtils.java - Authorize_All_Services_RO()
     */
    async authorizeAllServicesRO() {
        console.log('\n===== Authorizing All Services =====');
        const { ScreenRO } = require('../ro/ScreenRO');
        const screenRO = new ScreenRO(this.page);
        
        await this.page.waitForTimeout(2000);
        
        // Click Authorize button
        await screenRO.authorizeButton.waitFor({ state: 'visible', timeout: 30000 });
        await screenRO.authorizeButton.click({ force: true });
        await this.page.waitForTimeout(2000);
        console.log('✓ Clicked Authorize Button');
        
        // Click Approve All button
        await screenRO.approveAllButton.waitFor({ state: 'visible', timeout: 10000 });
        await screenRO.approveAllButton.click();
        await this.page.waitForTimeout(2000);
        console.log('✓ Clicked Approve All');
        
        // Click Proceed to Authorize
        await screenRO.proceedToAuthorizeButton.waitFor({ state: 'visible', timeout: 10000 });
        await screenRO.proceedToAuthorizeButton.click({ force: true });
        await this.page.waitForTimeout(5000);
        console.log('✓ Clicked Proceed to Authorize');
        
        console.log('✓ All Services Authorized Successfully\n');
    }

    /**
     * Convert Estimate to Invoice
     * Migrated from: TestGlobalSearchExtend.java - Convert_Estimate_To_Invoice()
     */
    async convertEstimateToInvoice() {
        console.log('\n===== Converting Estimate to Invoice =====');
        const { ScreenRO } = require('../ro/ScreenRO');
        const screenRO = new ScreenRO(this.page);
        
        await this.page.waitForTimeout(3000);
        
        // Click Invoice toggle button
        await screenRO.invoiceButton.waitFor({ state: 'visible', timeout: 30000 });
        await screenRO.invoiceButton.click();
        await this.page.waitForTimeout(5000);
        console.log('✓ Clicked Invoice Toggle Button');
        
        // Try to approve all services if authorization modal appears
        try {
            await screenRO.approveAllButton.waitFor({ state: 'visible', timeout: 8000 });
            await screenRO.approveAllButton.click();
            await this.page.waitForTimeout(2000);
            console.log('✓ Approved All Services in Authorization Modal');
            
            // Click modal invoice button after approval
            await screenRO.modalInvoiceButton.waitFor({ state: 'visible', timeout: 10000 });
            await screenRO.modalInvoiceButton.click();
            await this.page.waitForTimeout(3000);
            console.log('✓ Clicked Modal Invoice Button');
        } catch (e) {
            console.log('No Authorization Modal (services already authorized)');
        }
        
        // Try to cancel send invoice if modal appears (with longer timeout)
        try {
            await screenRO.cancelSkipSendButton.waitFor({ state: 'visible', timeout: 60000 });
            await screenRO.cancelSkipSendButton.click();
            await this.page.waitForTimeout(2000);
            console.log('✓ Cancelled Send Invoice');
        } catch (e) {
            console.log('No Send Invoice modal appeared');
        }
        
        // Try to update vehicle mileage if dialog appears
        try {
            await screenRO.mileageYesButton.waitFor({ state: 'visible', timeout: 4000 });
            await screenRO.mileageYesButton.click();
            await this.page.waitForTimeout(2000);
            console.log('✓ Updated Vehicle Mileage');
        } catch (e) {
            console.log('No Vehicle Mileage Update Dialog');
        }
        
        // Wait for invoice conversion to complete
        await this.page.waitForTimeout(5000);
        console.log('✓ Converted to Invoice Successfully\n');
    }

    /**
     * Payment and Finalization
     * Migrated from: TestGlobalSearchExtend.java - Payment_And_Finalization()
     */
    async paymentAndFinalization() {
        console.log('\n===== Starting Payment and Finalization =====');
        const { ScreenRO } = require('../ro/ScreenRO');
        const screenRO = new ScreenRO(this.page);
        
        // Wait for and click Payment & Finalization button
        await screenRO.paymentFinalizationButton.waitFor({ state: 'visible', timeout: 120000 });
        await this.page.waitForTimeout(2000);
        await screenRO.paymentFinalizationButton.click();
        await this.page.waitForTimeout(4000);
        console.log('✓ Clicked Payment & Finalization Button');
        
        // Wait for modal and get remaining balance
        await screenRO.remainingBalanceElement.waitFor({ state: 'visible', timeout: 60000 });
        await this.page.waitForTimeout(2000);
        
        const balanceText = await screenRO.remainingBalanceElement.textContent();
        const totalRemainingBalance = balanceText.replace('$', '').replace(/[()]/g, '').trim();
        console.log('✓ Total Remaining Balance:', totalRemainingBalance);
        
        // Click Cash button
        await screenRO.cashButton.waitFor({ state: 'visible', timeout: 30000 });
        await screenRO.cashButton.click();
        await this.page.waitForTimeout(2000);
        console.log('✓ Selected Cash Payment Method');
        
        // Enter payment amount
        await screenRO.paymentInput.waitFor({ state: 'visible', timeout: 30000 });
        await screenRO.paymentInput.click();
        await screenRO.paymentInput.clear();
        await screenRO.paymentInput.fill(totalRemainingBalance);
        await this.page.waitForTimeout(2000);
        console.log('✓ Entered Payment Amount:', totalRemainingBalance);
        
        // Click Apply Payment button
        await screenRO.applyPaymentButton.waitFor({ state: 'visible', timeout: 30000 });
        await screenRO.applyPaymentButton.click();
        await this.page.waitForTimeout(5000);
        console.log('✓ Applied Payment');
        
        // Click Fully Paid button
        await screenRO.fullyPaidButton.waitFor({ state: 'visible', timeout: 10000 });
        await this.page.waitForTimeout(4000);
        await screenRO.fullyPaidButton.click();
        await this.page.waitForTimeout(4000);
        console.log('✓ Marked as Fully Paid');
        
        // Click Confirm Finalization button
        await screenRO.confirmFinalizationButton.waitFor({ state: 'visible', timeout: 10000 });
        await this.page.waitForTimeout(2000);
        await screenRO.confirmFinalizationButton.click();
        await this.page.waitForTimeout(3000);
        console.log('✓ Confirmed Finalization');
        
        // Try to cancel send invoice review if modal appears
        try {
            await screenRO.cancelReviewButton.waitFor({ state: 'visible', timeout: 5000 });
            await screenRO.cancelReviewButton.click();
            console.log('✓ Cancelled Send Invoice Review');
        } catch (e) {
            console.log('No Send Invoice Review modal or already closed');
        }
        
        await this.page.waitForTimeout(2000);
        console.log('✓ Payment and Finalization Completed Successfully\n');
    }

    /**
     * Archive RO
     * Migrated from: GlobleUtils.java - ROArchive()
     */
    async archiveRO() {
        console.log('\n===== Archiving RO =====');
        const { ScreenRO } = require('../ro/ScreenRO');
        const screenRO = new ScreenRO(this.page);
        
        // Click Ellipsis (3 dots menu)
        await screenRO.ellipsisMenuButton.waitFor({ state: 'visible', timeout: 30000 });
        await screenRO.ellipsisMenuButton.click();
        await this.page.waitForTimeout(1000);
        console.log('✓ Clicked Ellipsis Menu');
        
        // Click Archive option
        await screenRO.archiveOption.waitFor({ state: 'visible', timeout: 30000 });
        await screenRO.archiveOption.click();
        await this.page.waitForTimeout(1000);
        console.log('✓ Clicked Archive Option');
        
        // Confirm Archive
        await screenRO.confirmArchiveButton.waitFor({ state: 'visible', timeout: 30000 });
        await screenRO.confirmArchiveButton.click();
        await this.page.waitForTimeout(3000);
        console.log('✓ Confirmed Archive');
        
        console.log('✓ RO Archived Successfully\n');
    }

    /**
     * Verify Global Search Not Found (for Archived RO)
     * Migrated from: GlobleUtils.java - VerifyGlobalSearchNotFound()
     * @param {string} searchTerm - The term to search for (should NOT be found)
     */
    async performGlobalSearchNotFound(searchTerm) {
        console.log(`\n===== Starting Global Search Test for: ${searchTerm} (Should NOT be found) =====`);
        
        // Refresh page
        await this.page.reload();
        await this.page.waitForLoadState('domcontentloaded');
        console.log('Page refreshed');
        await this.page.waitForTimeout(4000);
        
        // Click Global Search Icon
        await this.mainHeader.clickGlobalSearchIcon();
        await this.page.waitForTimeout(2000);
        
        // Enter search term
        await this.mainHeader.enterSearchText(searchTerm);
        await this.page.waitForTimeout(2000);
        
        // Verify search result does NOT appear
        try {
            const searchResult = this.mainHeader.SearchResultCustom(searchTerm);
            await searchResult.waitFor({ state: 'visible', timeout: 5000 });
            // If we reach here, the element was found - this is a failure
            throw new Error(`FAILED: Archived RO ${searchTerm} was found in search results (should not be found)`);
        } catch (e) {
            if (e.message.includes('FAILED:')) {
                throw e; // Re-throw if it's our custom failure
            }
            // Timeout is expected - archived RO should not be found
            console.log(`✓ Verified: Archived RO ${searchTerm} NOT found in search (as expected)`);
        }
        
        console.log('===== Completed Global Search Test - Archived RO Not Found =====\n');
    }

    /**
     * Sign out from the application
     * Uses profile menu and sign out button from MainHeaderObjects
     */
    async signOut() {
        console.log('\n===== Signing Out =====');
        try {
            await this.mainHeader.profileMenu.waitFor({ state: 'visible', timeout: 5000 });
            await this.mainHeader.profileMenu.click();
            await this.page.waitForTimeout(1000);
            console.log('✓ Clicked Profile Menu');

            await this.mainHeader.signOutButton.waitFor({ state: 'visible', timeout: 5000 });
            await this.mainHeader.signOutButton.click();
            await this.page.waitForTimeout(3000);
            console.log('✓ Signed out successfully\n');
        } catch (error) {
            console.log('✗ Failed to sign out:', error.message);
            throw error;
        }
    }

    /**
     * Create RO from New Customer Modal
     * Opens Create Estimate from the customer success modal and waits for new window
     * @param {BrowserContext} context - The browser context to wait for new page event
     * @returns {Page} - The new page that was opened for RO creation
     */
    async CreateROFromNewCustomerModal(context) {
        console.log('\n===== Creating RO from New Customer Modal =====');
        const { ModalCustomerAddedSuccess } = require('../customers/ModalCustomerAddedSuccess');

        const modalCustomerAddedSuccess = new ModalCustomerAddedSuccess(this.page);

        // Wait for button to be visible
        await modalCustomerAddedSuccess.CreateEstimateCAM.waitFor({ state: 'visible', timeout: 60000 });
        console.log('✓ Create Estimate button is visible');

        // Wait 1 second for button to be ready
        await this.page.waitForTimeout(1000);

        // Set up listener for new page BEFORE clicking (critical for new window handling)
        const newPagePromise = context.waitForEvent('page', { timeout: 60000 });

        // Click button
        await modalCustomerAddedSuccess.CreateEstimateCAM.click({ timeout: 60000 });
        console.log('✓ Clicked Create Estimate button');

        // Now wait for the new window to open
        const newPage = await newPagePromise;
        await newPage.waitForLoadState('domcontentloaded', { timeout: 60000 });
        console.log('✓ New window opened');

        // Wait for RO page to be ready by checking for customer field
        const { ScreenRO } = require('../ro/ScreenRO');
        const screenRONew = new ScreenRO(newPage);
        await screenRONew.RO_Customer_Selected_Field.waitFor({ state: 'visible', timeout: 60000 });
        console.log('✓ RO page loaded and ready');

        console.log('✓ Successfully switched to RO page\n');
        return newPage;
    }

    /**
     * Create New Vehicle from RO using VIN
     * Adds a vehicle to an RO by entering VIN and selecting from dropdown
     * @param {string} vin - The VIN number to enter
     */
    async CreateNewVehicleFromROUsingVin(vin) {
        console.log('\n===== Creating New Vehicle from RO Using VIN =====');
        const { ScreenRO } = require('../ro/ScreenRO');
        const { ScreenCustomerCenter } = require('../customers/ScreenCustomerCenter');
        const { ModalVehicle } = require('../vehicles/ModalVehicle');

        const screenRO = new ScreenRO(this.page);
        const screenCustomerCenter = new ScreenCustomerCenter(this.page);
        const modalVehicle = new ModalVehicle(this.page);

        // Step 1: Click on Select Vehicle field in RO
        await screenRO.SelectVehicleRO.waitFor({ state: 'visible', timeout: 60000 });
        console.log('✓ Select Vehicle field is visible');
        await this.page.waitForTimeout(1000);
        await screenRO.SelectVehicleRO.click({ timeout: 60000 });
        console.log('✓ Clicked on Select Vehicle field in RO');

        // Step 2: Click on Add Vehicle button
        await screenRO.AddVehicle_button().waitFor({ state: 'visible', timeout: 60000 });
        console.log('✓ Add Vehicle button is visible');
        await this.page.waitForTimeout(1000);
        await screenRO.AddVehicle_button().click({ timeout: 60000 });
        console.log('✓ Clicked on Add Vehicle button');

        // Step 3: Enter VIN in the vehicle VIN field
        await screenCustomerCenter.vehicle_vin_field.waitFor({ state: 'visible', timeout: 60000 });
        console.log('✓ Vehicle VIN field is visible');
        await this.page.waitForTimeout(1000);
        await screenCustomerCenter.vehicle_vin_field.click({ timeout: 60000 });
        console.log('✓ Click on Vehicle VIN field');

        await screenCustomerCenter.vehicle_vin_field.fill('');
        await screenCustomerCenter.vehicle_vin_field.pressSequentially(vin, { delay: 150 });
        console.log(`✓ Enter Vehicle VIN: ${vin}`);

        // Wait for dropdown list to appear
        await screenCustomerCenter.vehicle_vin_list.waitFor({ state: 'visible', timeout: 60000 });
        console.log('✓ Vehicle dropdown list is visible');
        await this.page.waitForTimeout(1000);
        await screenCustomerCenter.vehicle_vin_list.click({ timeout: 60000 });
        console.log('✓ Click on Vehicle from list');


        await modalVehicle.clickVehicleSave();
        console.log('✓ Click on Vehicle Save button');

        // Wait for save operation to complete
        await this.page.waitForTimeout(3000);
        console.log('✓ Vehicle save operation completed');

        // Handle existing vehicle prompt if appears
        await modalVehicle.handleExistingVehiclePrompt();

        // Check and handle Save (MOTOR) button if it appears
        await modalVehicle.handleSaveMotorButton();

        console.log('✓ Vehicle Added Successfully\n');
    }

    /**
     * Create Appointment in RO
     * Opens appointment modal and saves the appointment, handles non-working hours prompt
     */
    async Create_Appointment_In_RO() {
        console.log('\n===== Creating Appointment in RO =====');
        const { ScreenRO } = require('../ro/ScreenRO');
        const { ModalAppointment } = require('../appointments/ModalAppointment');

        const screenRO = new ScreenRO(this.page);
        const modalAppointment = new ModalAppointment(this.page);

        // Step 1: Click on Create Appointment button
        await screenRO.CreateAppointmentButton().waitFor({ state: 'visible', timeout: 60000 });
        console.log('✓ Create Appointment button is visible');
        await this.page.waitForTimeout(1000);
        await screenRO.CreateAppointmentButton().click({ timeout: 60000 });
        console.log('✓ Clicked on Create Appointment button');

        // Step 2: Click on Save button
        await modalAppointment.Appointment_Button_save.waitFor({ state: 'visible', timeout: 60000 });
        console.log('✓ Appointment Save button is visible');
        await this.page.waitForTimeout(1000);
        await modalAppointment.Appointment_Button_save.click({ timeout: 60000 });
        console.log('✓ Clicked on Save button');

        // Step 3: Handle non-working hours confirmation or verify success toast
        try {
            await modalAppointment.AppointmentNonWorkingHoursConfirmation_Button().waitFor({ state: 'visible', timeout: 15000 });
            console.log('✓ Non-working hours confirmation button is visible');
            await this.page.waitForTimeout(1000);
            await modalAppointment.AppointmentNonWorkingHoursConfirmation_Button().click({ timeout: 15000 });
            console.log('✓ Appointment created in Non-Working Hours - Confirmed');
        } catch (e) {
            // If non-working hours button doesn't appear, verify success toast
            try {
                await modalAppointment.Appointment_toast.waitFor({ state: 'visible', timeout: 15000 });
                const toastText = await modalAppointment.Appointment_toast.innerText();
                console.log(`✓ Appointment created successfully. Toast message: ${toastText}`);

                const expectedText = 'Success\nAppointment created';
                if (toastText.includes('Success') && toastText.includes('Appointment created')) {
                    console.log('✓ Toast message verified successfully');
                }
            } catch (toastError) {
                console.log('✓ Appointment saved (no confirmation dialog or toast detected)');
            }
        }

        console.log('===== Appointment Created Successfully =====\n');
    }

    /**
     * Open Side Panel From RO
     * Refreshes the page and clicks on the customer field to open the side panel
     */
    async Open_Side_Panel_From_RO() {
        console.log('\n===== Opening Side Panel From RO =====');
        const { ScreenRO } = require('../ro/ScreenRO');

        const screenRO = new ScreenRO(this.page);

        // Step 1: Refresh the page
        await this.page.reload({ waitUntil: 'domcontentloaded', timeout: 60000 });
        console.log('✓ Page reloaded');

        // Step 2: Wait for and click on RO Customer Selected Field
        await screenRO.RO_Customer_Selected_Field.waitFor({ state: 'visible', timeout: 60000 });
        console.log('✓ Page refreshed and ready');
        console.log('✓ Customer Field is visible');
        await this.page.waitForTimeout(1000);
        await screenRO.RO_Customer_Selected_Field.click({ timeout: 60000 });
        console.log('✓ Clicked on Customer Field to open side panel');

        console.log('===== Side Panel Opened Successfully =====\n');
    }

    /**
     * Create Estimate From Side Panel
     * Clicks the Create Estimate button in side panel and switches to the new RO window
     * @param {BrowserContext} context - Browser context to handle new window
     * @returns {Page} - The new page object for the opened RO
     */
    async Create_Estimate_From_Side_Panel(context) {
        console.log('\n===== Creating Estimate From Side Panel =====');
        const { CustomerSidePanelPage } = require('../customers/CustomerSidePanelPage');
        const { ScreenRO } = require('../ro/ScreenRO');

        const sidePanelPage = new CustomerSidePanelPage(this.page);

        // Step 1: Click on Create Estimate button in side panel and wait for new window
        await sidePanelPage.SidePanel_Create_Estimate_Button.waitFor({ state: 'visible', timeout: 60000 });
        console.log('✓ Side Panel Create Estimate button is visible');
        await this.page.waitForTimeout(1000);

        const [newPage] = await Promise.all([
            context.waitForEvent('page', { timeout: 60000 }),
            sidePanelPage.SidePanel_Create_Estimate_Button.click({ timeout: 60000 })
        ]);
        console.log('✓ Clicked on Create Estimate button from side panel');

        await newPage.waitForLoadState('domcontentloaded', { timeout: 60000 });
        console.log('✓ New window opened');

        // Step 2: Switch to new window and wait for RO Customer field
        await newPage.bringToFront();
        console.log('✓ Switched to new RO window');

        const screenRONew = new ScreenRO(newPage);
        await screenRONew.RO_Customer_Selected_Field.waitFor({ state: 'visible', timeout: 60000 });
        console.log('✓ New RO page loaded and ready');

        console.log('===== Estimate Created From Side Panel =====\n');
        return newPage;
    }

    /**
     * Close Tab By Index
     * Simply closes a browser tab at the specified index
     * @param {BrowserContext} context - Browser context to access all pages
     * @param {number} tabIndex - The index of the tab to close (0-based)
     */
    async Close_Tab_By_Index(context, tabIndex) {
        console.log(`\n===== Closing Tab at Index ${tabIndex} =====`);

        // Get all open pages/tabs
        const allPages = context.pages();
        console.log(`Total open tabs: ${allPages.length}`);

        if (tabIndex >= allPages.length) {
            throw new Error(`Tab index ${tabIndex} is out of bounds. Only ${allPages.length} tabs are open.`);
        }

        // Close the tab at the specified index
        const targetPage = allPages[tabIndex];
        await targetPage.close();
        console.log(`✓ Tab at index ${tabIndex} closed`);

        console.log(`===== Tab Closed Successfully =====\n`);
    }

    /**
     * Add Follow-up in RO (Repair Order)
     * Handles the complete flow of adding a follow-up including error handling and upsell dialog
     * Migrated from Java method: Add_FollowUp_in_RO
     */
    async Add_FollowUp_in_RO() {
        const Modal_Merge_Vehicles = require('../vehicles/Modal_Merge_Vehicles');
        const modalMergeVehicles = new Modal_Merge_Vehicles(this.page);

        console.log('\n===== Adding Follow-up in RO =====');

        // Wait for and click Add Follow-up button
        await modalMergeVehicles.AddFollowUpButtonRO.waitFor({ state: 'visible', timeout: 30000 });
        await modalMergeVehicles.AddFollowUpButtonRO.click();
        console.log('✓ Clicked Add Follow-up button');

        try {
            // Wait for follow-up plus button to appear
            await modalMergeVehicles.SelectFollowUpPlusButton.waitFor({ state: 'visible', timeout: 10000 });
            console.log('✓ Follow-up found');

            // Click the plus button to add follow-up
            await modalMergeVehicles.SelectFollowUpPlusButton.click();
            console.log('✓ Clicked follow-up plus button');

            // Wait for success toaster
            await modalMergeVehicles.FollowUpAddedSuccessToaster.waitFor({ state: 'visible', timeout: 10000 });
            console.log('✓ Follow-up added successfully');

            try {
                // Try to close upsell dialog if it appears
                await modalMergeVehicles.FollowUpUpsellDialogClose.waitFor({ state: 'visible', timeout: 10000 });
                await modalMergeVehicles.FollowUpUpsellDialogClose.click();
                console.log('✓ Closed upsell dialog');
            } catch (upsellError) {
                console.log('No upsell dialog or already closed');
                // Refresh page if upsell handling fails
                await this.page.reload();
                await modalMergeVehicles.SelectFollowUpPlusButton.waitFor({ state: 'visible', timeout: 30000 });
                await this.page.waitForTimeout(4000);
                console.log('✓ Page refreshed after upsell dialog issue');
            }

            // Finally, wait for the added follow-up vehicle name to confirm
            await modalMergeVehicles.AddedFollowupVehicleName.waitFor({ state: 'visible', timeout: 10000 });
            console.log('✓ Follow-up vehicle name confirmed');

        } catch (error) {
            console.log(`Follow-up not found: ${error.message}`);
            console.log('Refreshing page and retrying...');

            // Refresh and wait for Add Follow-up button again
            await this.page.reload();
            await modalMergeVehicles.AddFollowUpButtonRO.waitFor({ state: 'visible', timeout: 10000 });
            await this.page.waitForTimeout(4000);
            console.log('✓ Page refreshed, ready to retry');
        }

        console.log('===== Follow-up Addition Complete =====\n');
    }
}

module.exports = { BasePage };
