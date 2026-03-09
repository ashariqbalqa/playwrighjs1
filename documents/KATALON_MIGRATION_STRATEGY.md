# Katalon to Playwright Migration Strategy

## Migration Overview

### Scope
- **Total Test Scripts**: 2,624 Groovy scripts
- **Source**: `/Users/hasanfarooq/Desktop/alpkatalon/`
- **Target**: `/Users/hasanfarooq/Desktop/playwright/`

### Test Distribution by Module
| Module | Test Count | Priority | Status |
|--------|-----------|----------|--------|
| MarkedAsInventory | 409 | Medium | Pending |
| EnhencedEstimatesAndInvoice | 386 | High | Pending |
| AdjustInvoice | 287 | High | Pending |
| Appointment | 278 | Medium | Pending |
| Regression_Catalog | 208 | High | Pending |
| Modules | 126 | Medium | Pending |
| Finalization | 113 | High | Pending |
| RO_Calculations | 89 | High | Pending |
| ROPrintEstimateAndInvoice | 77 | Medium | Pending |
| DVI_2.0 | 72 | Low | Pending |
| UtilityTestcases | 64 | Low | Pending |
| Login | 15 | Critical | **POC** |
| Others | ~500 | Varies | Pending |

---

## Migration Approach

### Phase 1: Foundation (Week 1)
1. **Proof of Concept**
   - Migrate Login module (15 tests)
   - Validate migration pattern
   - Document learnings

2. **Migration Tools Development**
   - Katalon XML parser
   - Locator converter (XPath/CSS → Playwright)
   - Test template generator
   - Utility function mapper

### Phase 2: Critical Modules (Weeks 2-4)
Priority order:
1. Login ✓ (POC)
2. Catalog (42 tests)
3. RO_Calculations (89 tests)
4. Finalization (113 tests)
5. Regression_Catalog (208 tests)

### Phase 3: Business-Critical Modules (Weeks 5-8)
1. EnhencedEstimatesAndInvoice (386 tests)
2. AdjustInvoice (287 tests)
3. Appointment (278 tests)

### Phase 4: Remaining Modules (Weeks 9-12)
- Systematic migration of remaining ~1,200 tests
- Parallel execution with automated tools

---

## Technical Mapping

### Katalon Structure → Playwright Structure

```
Katalon                              →    Playwright
─────────────────────────────────────────────────────────────
Test Cases/*.tc (XML metadata)       →    tests/**/*.spec.js
Scripts/**/*.groovy                  →    (test logic in spec files)
Object Repository/**/*.rs (XML)      →    pages/**/*Page.js (locators)
Global Variables                     →    .env, playwright.config.js
Test Data                            →    test-data/**/*.json
Keywords/Utilities                   →    utilities/**/*.js
```

### Katalon API → Playwright API Mapping

| Katalon WebUI | Playwright Equivalent |
|---------------|----------------------|
| `WebUI.setText(object, text)` | `await page.locator(selector).fill(text)` |
| `WebUI.click(object)` | `await page.locator(selector).click()` |
| `WebUI.getText(object)` | `await page.locator(selector).textContent()` |
| `WebUI.verifyElementPresent(object)` | `await expect(page.locator(selector)).toBeVisible()` |
| `WebUI.waitForPageLoad(timeout)` | `await page.waitForLoadState('networkidle')` |
| `WebUI.navigateToUrl(url)` | `await page.goto(url)` |
| `WebUI.refresh()` | `await page.reload()` |
| `WebUI.delay(seconds)` | `await page.waitForTimeout(ms)` |
| `WebUI.maximizeWindow()` | `await page.setViewportSize({width, height})` |
| `findTestObject('path')` | `page.locator(selector)` from Page Object |
| `Assert.assert()` | `expect().toBe()` / `expect().toEqual()` |

### Custom Utility Mapping

| Katalon Utility | Migration Strategy |
|-----------------|-------------------|
| `utilities.CommonUtils` | Create `utilities/commonUtils.js` with equivalent functions |
| `utilities.groovyUtils` | Implement in JavaScript |
| `utilities.DataFactory` | Use JSON files + Node.js fs module |
| `utilities.GoogleSheetUtility` | Port to `google-sheets/GoogleSheetsAPI.js` (already exists) |
| `utilities.EmailUtil` | Create new utility or use Nodemailer |
| `utilities.inline` | Inline in test files or create helper |
| `utilities.misc` | Port to `utilities/helpers.js` |
| `utilities.SeleniumHelperClass` | Convert to Playwright native functions |
| `utilities.BrowserPreference` | Use playwright.config.js browser options |

---

## Locator Migration Strategy

### Katalon Object Repository XML → Playwright Page Objects

**Katalon Object Repository Structure:**
```xml
<WebElementEntity>
   <name>inputlogin-email</name>
   <selectorCollection>
      <entry>
         <key>XPATH</key>
         <value>//input[@id='login-email']</value>
      </entry>
      <entry>
         <key>CSS</key>
         <value>#login-email</value>
      </entry>
   </selectorCollection>
   <selectorMethod>XPATH</selectorMethod>
</WebElementEntity>
```

**Convert to Playwright Page Object:**
```javascript
class LoginPage extends BasePage {
    constructor(page) {
        super(page);
        // Prefer CSS over XPath when available
        this.emailInput = page.locator('#login-email');
        // Or use more robust locators:
        // this.emailInput = page.getByPlaceholder('Username');
    }
}
```

### Locator Improvement Guidelines
1. **Prefer Playwright's Built-in Locators:**
   - `getByRole()` - Most resilient
   - `getByLabel()` - For form fields
   - `getByPlaceholder()` - For inputs
   - `getByText()` - For text content

2. **CSS over XPath:**
   - Faster execution
   - More readable
   - Better supported

3. **Data Attributes:**
   - Recommend adding `data-testid` attributes to the application
   - Use `getByTestId()` for stable locators

---

## Test Data Migration

### Katalon Global Variables → Playwright
```groovy
// Katalon: GlobalVariable.applicationURL
GlobalVariable.username
GlobalVariable.password
```

**Convert to:**
```javascript
// .env file
APPLICATION_URL=https://qa.example.com
USERNAME=testuser
PASSWORD=testpass

// playwright.config.js
use: {
  baseURL: process.env.APPLICATION_URL,
}

// tests
const { username, password } = process.env;
```

### Google Sheets Integration
Katalon test uses `GoogleSheetUtility.getCredentials()`:
- Already implemented in `/google-sheets/GoogleSheetsAPI.js`
- Use existing integration in migrated tests

---

## Automated Migration Tools

### Tool 1: Katalon Parser (`scripts/migration/parseKatalon.js`)
**Purpose:** Parse Katalon XML files and extract test metadata

```javascript
// Extracts:
// - Test name
// - Test description
// - Variables
// - Associated script path
```

### Tool 2: Script Converter (`scripts/migration/convertScript.js`)
**Purpose:** Convert Groovy scripts to JavaScript

**Conversion Rules:**
- Convert imports
- Map WebUI calls to Playwright
- Convert assertions
- Handle async/await
- Map utility functions

### Tool 3: Locator Extractor (`scripts/migration/extractLocators.js`)
**Purpose:** Extract locators from Object Repository XML files

**Output:** Generate Page Object boilerplate with all locators

### Tool 4: Batch Migrator (`scripts/migration/batchMigrate.js`)
**Purpose:** Orchestrate migration of entire modules

**Features:**
- Module-level migration
- Progress tracking
- Error logging
- Validation report

---

## Migration Workflow

### Step-by-Step Process

#### 1. **Module Selection**
```bash
# List available modules
node scripts/migration/listModules.js

# Select module to migrate
node scripts/migration/batchMigrate.js --module=login
```

#### 2. **Locator Extraction**
```bash
# Extract locators for the module
node scripts/migration/extractLocators.js \
  --input="/Users/hasanfarooq/Desktop/alpkatalon/Object Repository/Login" \
  --output="./pages/LoginPage.js"
```

#### 3. **Test Conversion**
```bash
# Convert test scripts
node scripts/migration/convertScript.js \
  --input="/Users/hasanfarooq/Desktop/alpkatalon/Scripts/login" \
  --output="./tests/login"
```

#### 4. **Manual Review & Refinement**
- Review generated code
- Refine locators (use Playwright best practices)
- Add explicit waits where needed
- Update assertions
- Test data setup

#### 5. **Validation**
```bash
# Run migrated tests
npx playwright test tests/login --headed

# Generate report
npx playwright show-report
```

#### 6. **Documentation Update**
- Update test inventory
- Document any manual changes
- Note edge cases or limitations

---

## Validation Checklist

### Per Test Migration
- [ ] Test executes without errors
- [ ] All assertions pass
- [ ] Proper waits implemented (no hard delays)
- [ ] Test data properly configured
- [ ] Error handling in place
- [ ] Page objects used correctly
- [ ] Follows framework conventions

### Per Module Migration
- [ ] All tests converted
- [ ] Page objects created/updated
- [ ] Test data files migrated
- [ ] Utility functions available
- [ ] Module documented
- [ ] CI/CD pipeline updated

---

## Risk Management

### Identified Risks

| Risk | Probability | Impact | Mitigation |
|------|-------------|--------|------------|
| Incomplete utility function migration | High | High | Create comprehensive utility mapping document |
| Locator fragility | Medium | High | Use Playwright best practice locators |
| Test data dependencies | High | Medium | Maintain test data isolation |
| Custom Katalon features | Low | Medium | Identify early, create equivalent solutions |
| Timeline pressure | Medium | High | Prioritize critical modules first |

### Quality Assurance
1. **Parallel Validation**
   - Run Katalon and Playwright tests side-by-side during transition
   - Compare results
   - Address discrepancies

2. **Regression Testing**
   - Run full suite after migration
   - Track any behavioral changes

3. **Code Reviews**
   - Peer review of migrated tests
   - Ensure code quality standards

---

## Timeline & Milestones

### 12-Week Migration Plan

**Week 1: Foundation**
- [x] Analysis complete
- [ ] Migration strategy document
- [ ] Migration tools development
- [ ] POC: Login module (15 tests)

**Weeks 2-4: Critical Path (444 tests)**
- [ ] Catalog (42)
- [ ] RO_Calculations (89)
- [ ] Finalization (113)
- [ ] Regression_Catalog (208)

**Weeks 5-8: Business Critical (951 tests)**
- [ ] EnhencedEstimatesAndInvoice (386)
- [ ] AdjustInvoice (287)
- [ ] Appointment (278)

**Weeks 9-12: Remaining (~1,229 tests)**
- [ ] MarkedAsInventory (409)
- [ ] Modules (126)
- [ ] ROPrintEstimateAndInvoice (77)
- [ ] All remaining modules

---

## Success Criteria

### Definition of Done
1. ✅ All 2,624 tests successfully migrated
2. ✅ 100% test execution rate (no broken tests)
3. ✅ All Page Objects follow framework patterns
4. ✅ Test data properly externalized
5. ✅ Documentation updated
6. ✅ CI/CD pipeline configured
7. ✅ Team trained on new framework

### Metrics to Track
- **Migration Progress**: Tests converted / Total tests
- **Test Success Rate**: Passing tests / Migrated tests
- **Code Quality**: Linting, code review pass rate
- **Performance**: Execution time comparison (Katalon vs Playwright)
- **Defect Density**: Issues found per 100 migrated tests

---

## Next Steps

### Immediate Actions
1. ✅ Complete this strategy document
2. ⏳ Create migration helper scripts
3. ⏳ Execute POC: Migrate login module
4. ⏳ Review POC results and refine approach
5. ⏳ Begin systematic module migration

### Tools to Build First
1. `parseKatalon.js` - XML parser
2. `extractLocators.js` - Locator converter
3. `convertScript.js` - Script converter
4. `batchMigrate.js` - Orchestrator

---

## Resources & References

### Documentation
- [Playwright Best Practices](https://playwright.dev/docs/best-practices)
- [Current Framework Guide](./FRAMEWORK_GUIDE.md)
- [Page Object Model Guide](./FRAMEWORK_GUIDE.md#page-object-model-pom)

### Migration Tools Location
- `/scripts/migration/` - Migration helper scripts
- `/docs/migration/` - Migration documentation and logs

### Contact & Support
- Framework Lead: [Contact Info]
- Migration Team: [Team Members]

---

## Appendix

### A. Sample Migration Example

**Katalon Script (login_happyPath.groovy):**
```groovy
WebUI.openBrowser('')
WebUI.navigateToUrl(GlobalVariable.applicationURL)
WebUI.setText(findTestObject('Login/inputlogin-email'), UserName)
WebUI.setText(findTestObject('Login/inputlogin-password'), Password)
WebUI.click(findTestObject('Login/button_Sign in'))
WebUI.delay(10)
def labelText = WebUI.getText(findTestObject('Page_Dashboard/dashboard_label'))
assert labelText == 'Dashboard'
```

**Playwright Test (Login.spec.js):**
```javascript
import { test, expect } from '@playwright/test';
import LoginPage from '../pages/LoginPage';
import { getCredentials } from '../google-sheets/GoogleSheetsAPI';

test.describe('Login Tests', () => {
    test('Login Happy Path', async ({ page }) => {
        const loginPage = new LoginPage(page);
        const credentials = await getCredentials('Login');
        
        await page.goto('/');
        await loginPage.login(credentials.username, credentials.password);
        
        const dashboardLabel = await page.locator('[data-testid="dashboard-label"]');
        await expect(dashboardLabel).toHaveText('Dashboard');
    });
});
```

### B. Utility Function Mapping Reference

| Function | Katalon | Playwright |
|----------|---------|------------|
| Wait for element | `WebUI.waitForElementPresent(obj, 10)` | `await page.locator(sel).waitFor()` |
| Check if visible | `WebUI.verifyElementVisible(obj)` | `await expect(page.locator(sel)).toBeVisible()` |
| Get attribute | `WebUI.getAttribute(obj, 'value')` | `await page.locator(sel).getAttribute('value')` |
| Select dropdown | `WebUI.selectOptionByValue(obj, val)` | `await page.locator(sel).selectOption(val)` |
| Switch frame | `WebUI.switchToFrame(obj, 10)` | `await page.frameLocator(sel)` |
| Alert handling | `WebUI.acceptAlert()` | `page.on('dialog', dialog => dialog.accept())` |

---

**Document Version:** 1.0  
**Last Updated:** February 10, 2026  
**Author:** Migration Team  
