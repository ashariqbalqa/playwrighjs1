/**
 * Example Test Using SuperTest Fixture
 * This demonstrates how to use the superTest fixture in your tests
 */

const { test, expect } = require('./superTest');

test.describe('SuperTest Example', () => {
    
    test('Example 1: Simple login test', async ({ superTest }) => {
        const { helpers } = superTest;
        
        // Login using the helper
        await helpers.login();
        
        // Your test logic here...
        console.log('✓ Login successful');
    });
    
    test('Example 2: Using page objects', async ({ superTest }) => {
        const { page, pages, helpers } = superTest;
        const { customerPage } = pages;
        
        // Login
        await helpers.login();
        
        // Use page object
        await customerPage.navigateToCustomers();
        
        // Your test logic here...
        console.log('✓ Navigated to customers page');
    });
    
    test('Example 3: Using utilities', async ({ superTest }) => {
        const { utilities, helpers } = superTest;
        const { faker, jsonHelper } = utilities;
        
        // Login
        await helpers.login();
        
        // Generate test data with Faker
        const testData = {
            name: faker.person.fullName(),
            email: faker.internet.email(),
            company: faker.company.name(),
            referenceNo: helpers.generateReferenceNo(),
            timestamp: helpers.getTimestamp()
        };
        
        console.log('Generated test data:', testData);
        
        // Use JSONHelper
        const helper = jsonHelper('test-data/sample.json');
        // helper.write('sampleKey', testData);
        
        console.log('✓ Test data generated and ready to use');
    });
    
    test('Example 4: Complete workflow', async ({ superTest }) => {
        const { page, pages, utilities, helpers } = superTest;
        const { faker, gmailHelper } = utilities;
        const { customerPage, vehiclePage } = pages;
        
        // Login
        await helpers.login();
        
        // Generate customer data
        const customerData = {
            firstName: faker.person.firstName(),
            lastName: faker.person.lastName(),
            email: faker.internet.email(),
            phone: faker.phone.number(),
            referenceNo: helpers.generateReferenceNo()
        };
        
        console.log('Customer data:', customerData);
        
        // Navigate and create customer
        await customerPage.navigateToCustomers();
        // await customerPage.createCustomer(customerData);
        
        // Navigate to vehicles
        await vehiclePage.navigateToVehicles();
        
        // Your complete workflow logic here...
        console.log('✓ Complete workflow executed');
    });
    
    test('Example 5: Accessing page and context directly', async ({ superTest }) => {
        const { page, context, expect, helpers } = superTest;
        
        // Login
        await helpers.login();
        
        // Direct page interactions
        await page.waitForLoadState('domcontentloaded');
        
        // Use expect for assertions
        await expect(page).toHaveURL(/.*dashboard/);
        
        // Access context for multi-page scenarios
        const newPage = await context.newPage();
        await newPage.goto(process.env.BASE_URL);
        
        console.log('✓ Direct page and context access works');
        
        // Cleanup
        await newPage.close();
    });
});
