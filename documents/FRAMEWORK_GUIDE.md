# AutoLeap Test Automation Framework Guide

## Table of Contents
1. [Framework Overview](#framework-overview)
2. [Architecture & Design Patterns](#architecture--design-patterns)
3. [Folder Structure](#folder-structure)
4. [Data-Driven Testing Implementation](#data-driven-testing-implementation)
5. [Running Tests](#running-tests)
6. [Adding New Tests](#adding-new-tests)
7. [Best Practices](#best-practices)

---

## Framework Overview

### Technology Stack
- **Test Framework**: Playwright (JavaScript/Node.js)
- **Design Pattern**: Page Object Model (POM) with Base Page inheritance
- **Testing Approach**: Data-Driven Testing with JSON scenarios
- **Reporting**: Allure Reports
- **Version Control**: Git with proper .gitignore configuration

### Key Features
✅ **Data-Driven Testing** - Test scenarios externalized in JSON files  
✅ **Page Object Model** - Maintainable and reusable page objects  
✅ **Multi-Environment Support** - QA, Prod environments via .env files  
✅ **Test Organization** - Mirrored application menu structure  
✅ **Base Page Pattern** - Common elements defined once, reused everywhere  
✅ **JSON Output Management** - Test results saved separately from scenarios  

---

## Architecture & Design Patterns

### 1. Page Object Model (POM)

All page interactions are encapsulated in page classes under `pages/` directory.

**Example: TirePage.js**
```javascript
class TirePage extends BasePage {
    constructor(page) {
        super(page);  // Inherit common elements from BasePage
        
        // Tire-specific locators
        this.tiresTab = page.locator('a[href="#/catalog/tire"]');
        this.addTireButton = page.getByRole('button', { name: ' Tire' });
        // ... more locators
    }
    
    // Tire-specific methods
    async createTire(tireData) {
        await this.navigateToCatalogTires();
        await this.fillTireDetails(tireData);
        // ... more actions
    }
}
```

### 2. Base Page Pattern

Common elements (Catalog menu, success toast, etc.) are defined once in `BasePage` and inherited by all page classes.

**Benefits:**
- DRY principle - No duplication of common locators
- Single point of update for shared elements
- Consistency across all page objects

```javascript
class BasePage {
    constructor(page) {
        this.page = page;
        this.catalogMenu = page.locator('a:has-text("Catalog")');
        this.successToast = page.locator('[role="alert"]');
    }
    
    async navigateToCatalog() {
        await this.catalogMenu.click();
        await this.handleAnnouncementDialog();
    }
}
```

### 3. Data-Driven Testing Architecture

```
┌─────────────────────────────────────────────────────────┐
│                   Test Execution Flow                    │
└─────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────┐
│  Test File (e.g., AddTire.spec.js)                      │
│  • Loads scenarios from JSON                             │
│  • Iterates with forEach()                               │
│  • Executes test for each scenario                       │
└─────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────┐
│  Scenario Data (tire-scenarios.json)                    │
│  {                                                       │
│    "scenarios": [                                        │
│      { "scenario": "Tax On", "brand": "ACCELERA", ... } │
│      { "scenario": "Tax Off", "brand": "ACCELERA", ... }│
│    ]                                                     │
│  }                                                       │
└─────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────┐
│  Page Object (TirePage.js)                              │
│  • Receives test data                                    │
│  • Performs UI actions                                   │
│  • Returns results                                       │
└─────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────┐
│  Output JSON (tires.json)                               │
│  {                                                       │
│    "taxOn": { ...created tire data... },                │
│    "taxOff": { ...created tire data... }                │
│  }                                                       │
└─────────────────────────────────────────────────────────┘
```

---

## Folder Structure

```
playwright/
├── pages/                          # Page Object Models
│   ├── BasePage.js                 # Base class with common elements
│   ├── LoginPage.js                # Login page actions
│   ├── TirePage.js                 # Tire catalog operations
│   ├── PartPage.js                 # Part catalog operations
│   ├── LaborPage.js                # Labor catalog operations
│   ├── CustomerPage.js             # Customer management
│   └── VehiclePage.js              # Vehicle management
│
├── tests/                          # Test Files (mirrors app structure)
│   ├── Login.spec.js               # Login tests
│   ├── catalog/                    # Catalog module tests
│   │   ├── AddTire.spec.js         # Tire creation tests
│   │   ├── AddPart.spec.js         # Part creation tests
│   │   └── AddLabor.spec.js        # Labor creation tests
│   ├── customers/                  # Customer module tests
│   │   └── AddCustomer.spec.js     # Customer creation tests
│   └── vehicles/                   # Vehicle module tests
│       └── AddVehicle.spec.js      # Vehicle creation tests
│
├── test-data/                      # Test Data Management
│   ├── scenarios/                  # Input scenarios (version controlled)
│   │   ├── tire-scenarios.json     # Tire test scenarios
│   │   ├── part-scenarios.json     # Part test scenarios
│   │   ├── labor-scenarios.json    # Labor test scenarios
│   │   ├── customer-scenarios.json # Customer test scenarios
│   │   └── vehicle-scenarios.json  # Vehicle test scenarios
│   └── output/                     # Runtime output (gitignored)
│       ├── tires.json              # Created tire data
│       ├── parts.json              # Created part data
│       ├── labors.json             # Created labor data
│       ├── customers.json          # Created customer data
│       └── vehicles.json           # Created vehicle data
│
├── utilities/                      # Helper utilities
│   └── jsonHelper.js               # JSON read/write operations
│
├── .env.qa                         # QA environment credentials
├── .env.prod                       # Production environment credentials
├── playwright.config.js            # Playwright configuration
└── .gitignore                      # Excludes output/ and env files
```

### Why This Structure?

**Test Organization Mirrors Application:**
- Application has Catalog menu → We have `tests/catalog/` folder
- Application has Customers section → We have `tests/customers/` folder
- Makes it intuitive to find tests for any feature

**Separation of Input and Output:**
- `scenarios/` - Input data, version controlled, shared by team
- `output/` - Runtime generated data, gitignored, local only

---

## Data-Driven Testing Implementation

### Concept

Instead of hardcoding test data in test files, we externalize it to JSON files and iterate through scenarios.

**Before (Hardcoded):**
```javascript
test('Create Tire - Tax On', async ({ page }) => {
    const tireData = {
        brand: 'ACCELERA',
        model: 'Pilot Sport 4S',
        taxable: true
    };
    // ... test logic
});

test('Create Tire - Tax Off', async ({ page }) => {
    const tireData = {
        brand: 'ACCELERA',
        model: 'Eagle Sport',
        taxable: false
    };
    // ... duplicate test logic
});
```

**After (Data-Driven):**
```javascript
const tireTestData = require('../../test-data/scenarios/tire-scenarios.json');
const tireTestScenarios = tireTestData.scenarios;

tireTestScenarios.forEach((scenario) => {
    test(`Create Tire - ${scenario.scenario}`, async ({ page }) => {
        const tireData = {
            brand: scenario.brand,
            model: scenario.model,
            taxable: scenario.taxable
        };
        // ... single test logic reused for all scenarios
    });
});
```

### Scenario JSON Structure

**Example: tire-scenarios.json**
```json
{
  "scenarios": [
    {
      "scenario": "Tax On",
      "jsonKey": "taxOn",
      "brand": "ACCELERA",
      "model": "Pilot Sport 4S",
      "width": "225",
      "aspectRatio": "45",
      "rimDiameter": "17",
      "cost": "125.00",
      "price": "175.00",
      "defaultQuantity": "4.00",
      "taxable": true,
      "description": "High-performance tire for sports cars",
      "internalNotes": "Check stock before ordering"
    },
    {
      "scenario": "Tax Off",
      "jsonKey": "taxOff",
      "brand": "ACCELERA",
      "model": "Eagle Sport",
      "width": "205",
      "aspectRatio": "55",
      "rimDiameter": "16",
      "cost": "85.00",
      "price": "120.00",
      "defaultQuantity": "4.00",
      "taxable": false,
      "description": "All-season tire for sedans",
      "internalNotes": "Non-taxable item"
    }
  ]
}
```

### Test File Implementation Pattern

**Standard Pattern for All Tests:**

```javascript
const { test, expect } = require('@playwright/test');
const { LoginPage } = require('../../pages/LoginPage');
const { TirePage } = require('../../pages/TirePage');
const JSONHelper = require('../../utilities/jsonHelper');
const tireTestData = require('../../test-data/scenarios/tire-scenarios.json');
require('dotenv').config({ path: `.env.${process.env.ENV || 'qa'}` });

const jsonHelper = new JSONHelper('output/tires.json');

test.setTimeout(60000);

// Load test scenarios from JSON file
const tireTestScenarios = tireTestData.scenarios;

// Data-driven tests - iterate through scenarios
tireTestScenarios.forEach((scenario) => {
    test(`Create Tire - ${scenario.scenario}`, async ({ page }) => {
        const loginPage = new LoginPage(page);
        const tirePage = new TirePage(page);
        
        // Generate unique identifier
        const timestamp = Date.now();
        
        // Build test data from scenario
        const tireData = {
            partNumber: `${timestamp}`,
            brand: scenario.brand,
            model: scenario.model,
            // ... map all scenario fields
        };
        
        // Login
        await loginPage.goto();
        await loginPage.login(process.env.EMAIL, process.env.PASSWORD);
        await page.waitForLoadState('domcontentloaded');
        await page.waitForTimeout(3000);
        
        // Execute test
        await tirePage.createTire(tireData);
        
        // Verify success
        const toastMessage = await tirePage.getSuccessToastText();
        expect(toastMessage).toContain('Success');
        expect(toastMessage).toContain('Tire created');
        console.log(`✓ Success Toast Validation: "${toastMessage}"`);
        
        // Save output data
        const tireDataToSave = { ...tireData, timestamp };
        jsonHelper.write(scenario.jsonKey, tireDataToSave);
        
        console.log(`Tire created successfully: ${tireData.tireName}`);
    });
});
```

### Benefits of Data-Driven Approach

✅ **Scalability**: Add new test scenarios by adding JSON entries (no code changes)  
✅ **Maintainability**: Update test data without touching test logic  
✅ **Reusability**: Same test logic executes for all scenarios  
✅ **Clarity**: Test data clearly visible in JSON format  
✅ **Collaboration**: Non-technical team members can add test scenarios  
✅ **Reduced Duplication**: Write test logic once, use for N scenarios  

---

## Running Tests

### Environment Setup

1. **Install Dependencies:**
   ```bash
   npm install
   ```

2. **Set Environment:**
   ```bash
   export ENV=prod    # or ENV=qa
   ```

3. **Environment Files:**
   - `.env.qa` - QA environment credentials
   - `.env.prod` - Production environment credentials

### Run Commands

**Run All Tests:**
```bash
ENV=prod npx playwright test --headed
```

**Run Specific Feature:**
```bash
# All catalog tests
ENV=prod npx playwright test tests/catalog/ --headed

# All customer tests
ENV=prod npx playwright test tests/customers/ --headed
```

**Run Specific Test File:**
```bash
ENV=prod npx playwright test tests/catalog/AddTire.spec.js --headed
```

**Run Sequentially (No Parallel):**
```bash
ENV=prod npx playwright test --headed --workers=1
```

**Generate Allure Report:**
```bash
# Generate report
npx allure generate allure-results --clean

# Open report
npx allure open allure-report
```

---

## Adding New Tests

### Step 1: Create Scenario JSON File

**Location:** `test-data/scenarios/`

**Example: `new-feature-scenarios.json`**
```json
{
  "scenarios": [
    {
      "scenario": "Happy Path",
      "jsonKey": "happyPath",
      "field1": "value1",
      "field2": "value2"
    },
    {
      "scenario": "Edge Case",
      "jsonKey": "edgeCase",
      "field1": "edgeValue1",
      "field2": "edgeValue2"
    }
  ]
}
```

### Step 2: Create/Update Page Object

**Location:** `pages/`

**Example: `FeaturePage.js`**
```javascript
const { BasePage } = require('./BasePage');

class FeaturePage extends BasePage {
    constructor(page) {
        super(page);
        
        // Define locators
        this.featureButton = page.getByRole('button', { name: 'Feature' });
        this.inputField = page.getByRole('textbox', { name: 'Input' });
    }
    
    // Define actions
    async performAction(data) {
        await this.inputField.fill(data.field1);
        await this.featureButton.click();
    }
}

module.exports = { FeaturePage };
```

### Step 3: Create Test File

**Location:** `tests/appropriate-folder/`

**Example: `tests/module/AddFeature.spec.js`**
```javascript
const { test, expect } = require('@playwright/test');
const { LoginPage } = require('../../pages/LoginPage');
const { FeaturePage } = require('../../pages/FeaturePage');
const JSONHelper = require('../../utilities/jsonHelper');
const featureTestData = require('../../test-data/scenarios/new-feature-scenarios.json');
require('dotenv').config({ path: `.env.${process.env.ENV || 'qa'}` });

const jsonHelper = new JSONHelper('output/features.json');

test.setTimeout(60000);

const featureTestScenarios = featureTestData.scenarios;

featureTestScenarios.forEach((scenario) => {
    test(`Create Feature - ${scenario.scenario}`, async ({ page }) => {
        const loginPage = new LoginPage(page);
        const featurePage = new FeaturePage(page);
        
        // Login
        await loginPage.goto();
        await loginPage.login(process.env.EMAIL, process.env.PASSWORD);
        await page.waitForLoadState('domcontentloaded');
        await page.waitForTimeout(3000);
        
        // Build test data
        const featureData = {
            field1: scenario.field1,
            field2: scenario.field2
        };
        
        // Execute test
        await featurePage.performAction(featureData);
        
        // Verify
        const toastMessage = await featurePage.getSuccessToastText();
        expect(toastMessage).toContain('Success');
        console.log(`✓ ${toastMessage}`);
        
        // Save output
        jsonHelper.write(scenario.jsonKey, featureData);
    });
});
```

### Step 4: Update .gitignore (if needed)

If creating new output files, ensure `test-data/output/` is in `.gitignore`.

---

## Best Practices

### 1. Naming Conventions

**Test Files:**
- Use action-based names: `AddCustomer.spec.js`, `AddPart.spec.js`
- Use PascalCase for file names

**Page Objects:**
- Use entity name + "Page": `CustomerPage.js`, `TirePage.js`
- Use PascalCase for class names

**Scenario Keys:**
- Use camelCase: `taxOn`, `taxOff`, `happyPath`
- Be descriptive but concise

### 2. Test Data Management

**Do:**
- ✅ Store input scenarios in `test-data/scenarios/`
- ✅ Store output data in `test-data/output/`
- ✅ Version control scenario files
- ✅ Gitignore output files

**Don't:**
- ❌ Hardcode test data in test files
- ❌ Commit generated output files
- ❌ Mix input and output in same JSON file

### 3. Page Object Guidelines

**Do:**
- ✅ Extend BasePage for common functionality
- ✅ Keep page objects focused on single page/feature
- ✅ Use descriptive method names: `createTire()`, `fillCustomerDetails()`
- ✅ Return values when needed (e.g., generated IDs)

**Don't:**
- ❌ Put assertions in page objects
- ❌ Duplicate common locators
- ❌ Mix multiple page concerns

### 4. Wait Strategies

**Prefer:**
```javascript
await page.waitForLoadState('domcontentloaded');
await element.waitFor({ state: 'visible' });
```

**Avoid (unless necessary):**
```javascript
await page.waitForTimeout(5000);  // Hard waits
```

### 5. Assertions

**Do:**
- ✅ Use meaningful assertion messages
- ✅ Log assertion results for debugging
- ✅ Verify both positive and negative cases

```javascript
expect(toastMessage).toContain('Success');
console.log(`✓ Success Toast Validation: "${toastMessage}"`);
```

---

## Troubleshooting

### Common Issues

**1. Import Path Errors**
```
Error: Cannot find module '../../pages/LoginPage'
```
**Fix:** Check relative path depth based on test file location
- Root tests: `../pages/LoginPage`
- Nested tests: `../../pages/LoginPage`

**2. Environment Variables Not Loading**
```
Error: process.env.EMAIL is undefined
```
**Fix:** Ensure environment is set: `ENV=prod npx playwright test`

**3. JSONHelper Path Issues**
```
Error: ENOENT: no such file or directory
```
**Fix:** Use relative path from workspace root: `new JSONHelper('output/tires.json')`

---

## Summary

This framework provides a robust, scalable foundation for test automation with:
- **Clear separation of concerns** (Page Objects, Test Data, Test Logic)
- **Data-driven approach** for easy scenario management
- **Organized structure** mirroring application architecture
- **Reusable components** through BasePage pattern
- **Version control friendly** with proper gitignore

For questions or contributions, follow the patterns documented above and maintain consistency across the framework.
