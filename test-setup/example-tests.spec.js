/**
 * ═══════════════════════════════════════════════════════════════════════════
 * EXAMPLE TESTS - Base Page Setup Demonstration
 * ═══════════════════════════════════════════════════════════════════════════
 * 
 * This file demonstrates how to use the Base Page Setup module in various scenarios.
 * These examples cover common patterns and best practices.
 * 
 * Run these examples:
 * npx playwright test test-setup/example-tests.spec.js
 */

const { baseTest, createPages, utilities, helpers, config } = require('./baseSetup');

// ═══════════════════════════════════════════════════════════════════════════
// EXAMPLE 1: Basic Login Test
// ═══════════════════════════════════════════════════════════════════════════
baseTest.describe('Example 1: Basic Login', () => {
    baseTest('Login with default credentials', async ({ page }) => {
        helpers.logSection('Basic Login Test');
        
        helpers.logStep(1, 'Logging in with default credentials', 'info');
        await helpers.login(page);
        
        helpers.logStep(2, 'Verifying dashboard page', 'info');
        await utilities.expect(page).toHaveTitle(/Dashboard|Home/i);
        
        helpers.logStep(3, 'Login test completed', 'success');
    });
    
    baseTest('Login with custom credentials', async ({ page }) => {
        helpers.logSection('Custom Credentials Login');
        
        const customEmail = utilities.getEnv('CUSTOM_EMAIL', config.credentials.email);
        const customPassword = utilities.getEnv('CUSTOM_PASSWORD', config.credentials.password);
        
        helpers.logStep(1, `Logging in as ${customEmail}`, 'info');
        await helpers.login(page, customEmail, customPassword);
        
        helpers.logStep(2, 'Login successful', 'success');
    });
});

// ═══════════════════════════════════════════════════════════════════════════
// EXAMPLE 2: Customer Creation with Data Generation
// ═══════════════════════════════════════════════════════════════════════════
baseTest.describe('Example 2: Customer Creation', () => {
    baseTest('Create regular customer with auto-generated data', async ({ page }) => {
        baseTest.setTimeout(config.timeouts.long);
        
        helpers.logSection('Customer Creation Test');
        
        // Step 1: Login
        helpers.logStep(1, 'Logging in', 'info');
        await helpers.login(page);
        
        // Step 2: Generate customer data
        helpers.logStep(2, 'Generating customer data', 'info');
        const customer = helpers.generateCustomerData();
        helpers.logStep(null, `Customer: ${customer.firstName} ${customer.lastName}`, 'info');
        
        // Step 3: Create page objects
        helpers.logStep(3, 'Initializing page objects', 'info');
        const pages = createPages(page);
        
        // Step 4: Create customer using BasePage method
        helpers.logStep(4, 'Creating customer', 'info');
        await pages.basePage.CreateRegularCustomerFromAddButtonWithCustomData_Global(
            customer.firstName,
            customer.lastName,
            customer.displayName,
            customer.phonePrimary,
            customer.phoneSecondary,
            customer.emailPrimary,
            customer.emailSecondary,
            customer.address,
            customer.zipCode
        );
        
        // Step 5: Save customer data
        helpers.logStep(5, 'Saving customer data to JSON', 'info');
        const jsonHelper = utilities.createJsonHelper('test-output/example-customers.json');
        jsonHelper.write('lastCustomer', {
            ...customer,
            createdAt: helpers.generateTimestamp(true)
        });
        
        // Step 6: Take screenshot
        helpers.logStep(6, 'Taking screenshot', 'info');
        await helpers.screenshot(page, 'customer-created');
        
        helpers.logStep(7, 'Customer creation completed', 'success');
    });
    
    baseTest('Create fleet customer with custom data', async ({ page }) => {
        baseTest.setTimeout(config.timeouts.long);
        
        helpers.logSection('Fleet Customer Creation');
        
        await helpers.login(page);
        
        // Generate data with overrides
        const customer = helpers.generateCustomerData({
            firstName: 'Fleet',
            lastName: 'Customer'
        });
        
        const fleetName = `Fleet_${helpers.generateReferenceNo()}`;
        
        const pages = createPages(page);
        
        helpers.logStep(1, `Creating fleet customer: ${fleetName}`, 'info');
        await pages.basePage.CreateFleetCustomerFromAddButtonWithCustomData_Global(
            fleetName,
            customer.displayName,
            customer.phonePrimary,
            customer.phoneSecondary,
            customer.emailPrimary,
            customer.emailSecondary,
            customer.address,
            customer.zipCode
        );
        
        helpers.logStep(2, 'Fleet customer created', 'success');
    });
});

// ═══════════════════════════════════════════════════════════════════════════
// EXAMPLE 3: Vehicle Creation
// ═══════════════════════════════════════════════════════════════════════════
baseTest.describe('Example 3: Vehicle Creation', () => {
    baseTest('Create vehicle with generated data', async ({ page }) => {
        baseTest.setTimeout(config.timeouts.long);
        
        helpers.logSection('Vehicle Creation Test');
        
        await helpers.login(page);
        
        // Generate vehicle data
        const vehicle = helpers.generateVehicleData({ make: 'Toyota' });
        helpers.logStep(1, `Generated vehicle: ${vehicle.year} ${vehicle.make} ${vehicle.model}`, 'info');
        
        const pages = createPages(page);
        
        // Note: This assumes you're already in a customer modal
        // In real tests, you'd create a customer first
        helpers.logStep(2, 'Creating vehicle', 'info');
        await pages.basePage.CreateNewVehicleFromCustomerModal(
            vehicle.displayName,
            vehicle.year,
            vehicle.make,
            vehicle.model,
            vehicle.vin,
            vehicle.licensePlate
        );
        
        // Save vehicle data
        const jsonHelper = utilities.createJsonHelper('test-output/example-vehicles.json');
        jsonHelper.write('lastVehicle', vehicle);
        
        helpers.logStep(3, 'Vehicle created and saved', 'success');
    });
});

// ═══════════════════════════════════════════════════════════════════════════
// EXAMPLE 4: Using Multiple Page Objects
// ═══════════════════════════════════════════════════════════════════════════
baseTest.describe('Example 4: Multiple Page Objects', () => {
    baseTest('Navigate through multiple pages', async ({ page }) => {
        helpers.logSection('Multi-Page Navigation');
        
        await helpers.login(page);
        
        const pages = createPages(page);
        
        // Use BasePage for common operations
        helpers.logStep(1, 'Using BasePage methods', 'info');
        await pages.basePage.handleAnnouncementDialog();
        
        // Use MainHeader for header operations
        helpers.logStep(2, 'Accessing main header', 'info');
        await pages.mainHeader.clickGlobalSearchIcon();
        
        // Use CustomerPage for customer-specific operations
        helpers.logStep(3, 'Navigating to customers', 'info');
        await pages.customerPage.navigateToCustomers();
        
        helpers.logStep(4, 'Multi-page navigation completed', 'success');
    });
});

// ═══════════════════════════════════════════════════════════════════════════
// EXAMPLE 5: Global Search Operations
// ═══════════════════════════════════════════════════════════════════════════
baseTest.describe('Example 5: Global Search', () => {
    baseTest('Search for customer by name', async ({ page }) => {
        baseTest.setTimeout(config.timeouts.long);
        
        helpers.logSection('Global Search Test');
        
        await helpers.login(page);
        
        const pages = createPages(page);
        
        // First create a customer to search for
        const customer = helpers.generateCustomerData();
        
        helpers.logStep(1, 'Creating customer for search', 'info');
        await pages.basePage.CreateRegularCustomerFromAddButtonWithCustomData_Global(
            customer.firstName,
            customer.lastName,
            customer.displayName,
            customer.phonePrimary,
            customer.phoneSecondary,
            customer.emailPrimary,
            customer.emailSecondary,
            customer.address,
            customer.zipCode
        );
        
        // Search for the customer
        helpers.logStep(2, `Searching for: ${customer.displayName}`, 'info');
        await pages.basePage.performGlobalSearch(customer.displayName);
        
        helpers.logStep(3, 'Search completed successfully', 'success');
    });
    
    baseTest('Search by phone number', async ({ page }) => {
        baseTest.setTimeout(config.timeouts.long);
        
        await helpers.login(page);
        const pages = createPages(page);
        
        const customer = helpers.generateCustomerData();
        
        // Create customer
        await pages.basePage.CreateRegularCustomerFromAddButtonWithCustomData_Global(
            customer.firstName,
            customer.lastName,
            customer.displayName,
            customer.phonePrimary,
            customer.phoneSecondary,
            customer.emailPrimary,
            customer.emailSecondary,
            customer.address,
            customer.zipCode
        );
        
        // Search by phone
        helpers.logStep(1, `Searching by phone: ${customer.phonePrimary}`, 'info');
        await pages.basePage.performGlobalSearchPhone(customer.phonePrimary, customer.firstName);
        
        helpers.logStep(2, 'Phone search completed', 'success');
    });
});

// ═══════════════════════════════════════════════════════════════════════════
// EXAMPLE 6: RO/Estimate Operations
// ═══════════════════════════════════════════════════════════════════════════
baseTest.describe('Example 6: RO Operations', () => {
    baseTest('Create RO and convert to invoice', async ({ page }) => {
        baseTest.setTimeout(config.timeouts.long);
        
        helpers.logSection('RO Creation and Conversion');
        
        await helpers.login(page);
        const pages = createPages(page);
        
        // Create customer and vehicle first
        const customer = helpers.generateCustomerData();
        const vehicle = helpers.generateVehicleData();
        
        helpers.logStep(1, 'Creating customer', 'info');
        await pages.basePage.CreateRegularCustomerFromAddButtonWithCustomData_Global(
            customer.firstName,
            customer.lastName,
            customer.displayName,
            customer.phonePrimary,
            customer.phoneSecondary,
            customer.emailPrimary,
            customer.emailSecondary,
            customer.address,
            customer.zipCode
        );
        
        helpers.logStep(2, 'Creating vehicle', 'info');
        await pages.basePage.CreateNewVehicleFromCustomerModal(
            vehicle.displayName,
            vehicle.year,
            vehicle.make,
            vehicle.model,
            vehicle.vin,
            vehicle.licensePlate
        );
        
        helpers.logStep(3, 'Creating RO/Estimate', 'info');
        await pages.basePage.CreateROFromNewCustomerModal();
        
        helpers.logStep(4, 'Adding canned service', 'info');
        await pages.basePage.addCannedService('Oil Change', 1);
        
        helpers.logStep(5, 'Authorizing services', 'info');
        await pages.basePage.authorizeAllServicesRO();
        
        helpers.logStep(6, 'Converting to invoice', 'info');
        await pages.basePage.convertEstimateToInvoice();
        
        helpers.logStep(7, 'RO workflow completed', 'success');
    });
});

// ═══════════════════════════════════════════════════════════════════════════
// EXAMPLE 7: Data-Driven Testing with JSON Helper
// ═══════════════════════════════════════════════════════════════════════════
baseTest.describe('Example 7: Data-Driven Testing', () => {
    baseTest('Process multiple customers from JSON', async ({ page }) => {
        baseTest.setTimeout(config.timeouts.veryLong);
        
        helpers.logSection('Data-Driven Customer Creation');
        
        await helpers.login(page);
        const pages = createPages(page);
        
        // Create test data
        const testCustomers = [
            helpers.generateCustomerData({ firstName: 'Test1' }),
            helpers.generateCustomerData({ firstName: 'Test2' }),
            helpers.generateCustomerData({ firstName: 'Test3' })
        ];
        
        // Save test data
        const jsonHelper = utilities.createJsonHelper('test-output/batch-customers.json');
        jsonHelper.writeAll(testCustomers);
        
        // Process each customer
        for (const [index, customer] of testCustomers.entries()) {
            helpers.logStep(index + 1, `Creating customer: ${customer.displayName}`, 'info');
            
            await pages.basePage.CreateRegularCustomerFromAddButtonWithCustomData_Global(
                customer.firstName,
                customer.lastName,
                customer.displayName,
                customer.phonePrimary,
                customer.phoneSecondary,
                customer.emailPrimary,
                customer.emailSecondary,
                customer.address,
                customer.zipCode
            );
            
            await helpers.wait(config.waits.medium);
        }
        
        helpers.logStep(null, `All ${testCustomers.length} customers created`, 'success');
    });
});

// ═══════════════════════════════════════════════════════════════════════════
// EXAMPLE 8: Error Handling and Retries
// ═══════════════════════════════════════════════════════════════════════════
baseTest.describe('Example 8: Error Handling', () => {
    baseTest('Retry flaky operations', async ({ page }) => {
        helpers.logSection('Retry Mechanism Test');
        
        await helpers.login(page);
        
        let attemptCount = 0;
        
        // Simulate a flaky operation that succeeds on 3rd attempt
        const flakyOperation = async () => {
            attemptCount++;
            helpers.logStep(null, `Attempt ${attemptCount}`, 'info');
            
            if (attemptCount < 3) {
                throw new Error('Simulated failure');
            }
            
            return 'Success!';
        };
        
        helpers.logStep(1, 'Starting retry operation', 'info');
        const result = await helpers.retry(flakyOperation, 5, 1000);
        
        utilities.expect(result).toBe('Success!');
        helpers.logStep(2, 'Operation succeeded after retries', 'success');
    });
    
    baseTest('Handle errors gracefully', async ({ page }) => {
        helpers.logSection('Error Handling Test');
        
        await helpers.login(page);
        
        try {
            helpers.logStep(1, 'Attempting risky operation', 'info');
            // Simulate an operation that might fail
            throw new Error('Simulated error');
        } catch (error) {
            helpers.logStep(2, `Error caught: ${error.message}`, 'error');
            helpers.logStep(3, 'Continuing with alternative approach', 'warning');
            // Handle error and continue
        }
        
        helpers.logStep(4, 'Test completed despite error', 'success');
    });
});

// ═══════════════════════════════════════════════════════════════════════════
// EXAMPLE 9: Tab Management
// ═══════════════════════════════════════════════════════════════════════════
baseTest.describe('Example 9: Tab Management', () => {
    baseTest('Switch between tabs', async ({ page }) => {
        helpers.logSection('Tab Management Test');
        
        await helpers.login(page);
        
        helpers.logStep(1, 'Opening new tab', 'info');
        // Simulate opening new tab (in real test, this would be triggered by application)
        const newPage = await page.context().newPage();
        await newPage.goto(config.baseURL);
        
        helpers.logStep(2, 'Switching to new tab', 'info');
        const switchedPage = await helpers.switchToTab(page, 1);
        
        helpers.logStep(3, 'Working in new tab', 'info');
        await helpers.wait(config.waits.short);
        
        helpers.logStep(4, 'Closing extra tabs', 'info');
        await helpers.closeExtraTabs(page);
        
        helpers.logStep(5, 'Tab management completed', 'success');
    });
});

// ═══════════════════════════════════════════════════════════════════════════
// EXAMPLE 10: Comprehensive Workflow
// ═══════════════════════════════════════════════════════════════════════════
baseTest.describe('Example 10: Complete Workflow', () => {
    baseTest('End-to-end customer and vehicle workflow', async ({ page }) => {
        baseTest.setTimeout(config.timeouts.veryLong);
        
        helpers.logSection('Complete Workflow Test');
        
        // Generate reference number and data
        const refNo = helpers.generateReferenceNo();
        helpers.logStep(null, `Reference: ${refNo}`, 'info');
        
        // Step 1: Login
        helpers.logStep(1, 'Logging in', 'info');
        await helpers.login(page);
        
        // Step 2: Generate test data
        helpers.logStep(2, 'Generating test data', 'info');
        const customer = helpers.generateCustomerData();
        const vehicle = helpers.generateVehicleData();
        const ro = helpers.generateROData();
        
        // Step 3: Create page objects
        const pages = createPages(page);
        
        // Step 4: Create customer
        helpers.logStep(3, 'Creating customer', 'info');
        await pages.basePage.CreateRegularCustomerFromAddButtonWithCustomData_Global(
            customer.firstName,
            customer.lastName,
            customer.displayName,
            customer.phonePrimary,
            customer.phoneSecondary,
            customer.emailPrimary,
            customer.emailSecondary,
            customer.address,
            customer.zipCode
        );
        
        // Step 5: Create vehicle
        helpers.logStep(4, 'Creating vehicle', 'info');
        await pages.basePage.CreateNewVehicleFromCustomerModal(
            vehicle.displayName,
            vehicle.year,
            vehicle.make,
            vehicle.model,
            vehicle.vin,
            vehicle.licensePlate
        );
        
        // Step 6: Create RO
        helpers.logStep(5, 'Creating RO', 'info');
        await pages.basePage.CreateROFromNewCustomerModal();
        
        // Step 7: Save all data
        helpers.logStep(6, 'Saving workflow data', 'info');
        const jsonHelper = utilities.createJsonHelper('test-output/complete-workflow.json');
        jsonHelper.write(refNo, {
            customer,
            vehicle,
            ro,
            createdAt: helpers.generateTimestamp(true),
            environment: utilities.getCurrentEnv()
        });
        
        // Step 8: Take final screenshot
        helpers.logStep(7, 'Taking final screenshot', 'info');
        await helpers.screenshot(page, `workflow-${refNo}`);
        
        // Step 9: Verify global search
        helpers.logStep(8, 'Verifying global search', 'info');
        await pages.basePage.performGlobalSearch(customer.displayName);
        
        helpers.logStep(9, 'Complete workflow finished', 'success');
        
        // Summary
        helpers.logSection('Workflow Summary');
        console.log(`Customer: ${customer.firstName} ${customer.lastName}`);
        console.log(`Vehicle: ${vehicle.year} ${vehicle.make} ${vehicle.model}`);
        console.log(`Reference: ${refNo}`);
        console.log(`Environment: ${utilities.getCurrentEnv()}`);
    });
});
