# AutoLeap Playwright Automation Project

Playwright-based QA automation framework for AutoLeap application testing.

## 🚀 Quick Start

### Prerequisites
- Node.js (v16 or higher)
- npm or yarn

### Installation

```bash
npm install
npx playwright install
```

## 🔧 Configuration

The project supports multiple environments through `.env` files:

- `.env.qa` - QA environment
- `.env.prod` - Production environment  
- `.env.prod2` - Production 2 environment

### Environment Variables

Each `.env` file should contain:
```
BASE_URL=<application_url>
EMAIL=<test_user_email>
PASSWORD=<test_user_password>
```

## 🧪 Running Tests

### Run All Tests
```bash
npm test
```

### Run Tests in Headed Mode
```bash
npm run test:headed
```

### Smoke Customer Create Test Suite

The **Smoke Customer Create** test suite mirrors the TestNG suite from the legacy project and includes 25+ comprehensive test scenarios:

#### Run Smoke Customer Tests (uses .env.prod2)
```bash
npm run test:smoke:customer
```

#### Run in Headed Mode (Watch Test Execution)
```bash
npm run test:smoke:customer:headed
```

#### Run in Debug Mode
```bash
npm run test:smoke:customer:debug
```

### Test Scenarios Covered

The Smoke Customer Create suite includes:

✅ **Basic Customer Creation**
- Create customer from top navigation
- Create customer from customer page
- Create fleet customer
- Create customer with complete address

✅ **Validation Tests**
- Create without first name (error validation)
- Create without last name (error validation)
- Create without email (conditional)
- Create without phone (conditional)
- Create without phone and email (error validation)
- Duplicate email validation
- Invalid phone number validation
- Duplicate name handling

✅ **Character Limit Tests**
- First name character limit (25 chars)
- Last name character limit (25 chars)

✅ **Advanced Features**
- Tax exempt customers
- Customer tags
- Fleet customer with company name
- Zip code auto-populate city (multiple tests)

✅ **Navigation Tests**
- Navigate to customer list
- Verify UI elements (buttons, modals, fields)

## 📊 Test Reports

### View HTML Report
```bash
npm run test:report
```

### Allure Report
```bash
npx allure generate allure-results --clean -o allure-report
npx allure open allure-report
```

## 📁 Project Structure

```
├── pages/                      # Page Object Models
│   ├── BasePage.js
│   ├── CustomerPage.js
│   ├── LoginPage.js
│   ├── VehiclePage.js
│   └── ...
├── tests/                      # Test specifications
│   ├── customers/
│   │   ├── SmokeCustomerCreate.spec.js  # 25+ smoke test cases
│   │   └── AddCustomer.spec.js
│   ├── vehicles/
│   ├── marketing/
│   └── ...
├── test-data/                  # Test data files
├── utilities/                  # Helper utilities
├── playwright.config.js        # Playwright configuration
└── package.json

```

## 🎯 Test Suite Comparison

This Playwright suite is a direct migration from the TestNG project:

| TestNG Suite | Playwright Suite | Status |
|--------------|------------------|--------|
| SmokeCustomerCreate.xml | SmokeCustomerCreate.spec.js | ✅ Complete |

### Migration Progress

- **Customer Module**: ✅ 25+ test cases migrated
- **Vehicle Module**: 🚧 In Progress
- **Repair Orders**: 🚧 Planned
- **Marketing**: 🚧 Planned

## 🛠️ Development

### Adding New Tests

1. Create page objects in `pages/` directory
2. Add test specifications in appropriate `tests/` subdirectory
3. Update `package.json` with new test scripts if needed

### Running Specific Test Files

```bash
npx playwright test tests/customers/SmokeCustomerCreate.spec.js
```

### Running Specific Test Cases

```bash
npx playwright test tests/customers/SmokeCustomerCreate.spec.js -g "Create Customer From New Customer Modal"
```

## 📝 Notes

- Tests use `.env.prod2` configuration by default for smoke customer suite
- Test data is generated dynamically using `@faker-js/faker`
- Screenshots and videos are captured on failure
- All tests include detailed console logging

## 🎯 Unified Customer Creation Methods

The framework provides **3 global methods** for creating customers with a single data structure:

### Quick Reference

```javascript
// METHOD 1: From Add Button (Most Common)
await basePage.CreateCustomerFromAddButtonGlobal('regular', customerData);

// METHOD 2: From Appointment Flow
await basePage.CreateCustomerFromAppointmentModalGlobal('regular', customerData);

// METHOD 3: From Vehicle Flow
await basePage.CreateCustomerFromVehicleModalGlobal('regular', customerData);
```

### Features

✅ **Single Data Structure** - Same `customerData` object for all entry points  
✅ **Regular & Fleet Support** - Both customer types supported  
✅ **Parameterized Company Name** - No longer hardcoded  
✅ **JSON Scenario Support** - Data-driven testing ready  
✅ **3 Entry Points** - Choose based on your test flow  

### Data Structure

```javascript
const customerData = {
    // For Regular: firstName, lastName
    // For Fleet: fleetName
    firstName: 'John',
    lastName: 'Doe',
    fleetName: 'ABC Fleet',     // Use for fleet customers
    companyName: 'My Company',   // Optional - now parameterized!
    displayName: 'JohnD',
    phonePrimary: '5551234567',
    phoneSecondary: '',
    emailPrimary: 'john@test.com',
    emailSecondary: '',
    address: '123 Main St',
    zipCode: '12345'
};
```

### Documentation

📖 **[Quick Start Guide](CUSTOMER_CREATION_QUICK_START.md)** - Fast reference with examples  
📖 **[Complete Guide](CUSTOMER_CREATION_UNIFIED_GUIDE.md)** - Full documentation with migration guide  
📖 **[Example Tests](examples/customer-creation-all-entry-points.spec.js)** - Working examples for all entry points  
📖 **[JSON Scenarios](test-data/customers/scenarios/customer-creation-scenarios.json)** - Pre-built test data  

## 🤝 Contributing

When adding new test cases:
1. Follow the existing Page Object Model pattern
2. Add meaningful test descriptions
3. Include proper assertions
4. Add console logs for key actions
5. Handle waits and timeouts appropriately

## 📞 Support

For questions or issues, contact the QA automation team.