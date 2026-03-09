# Katalon to Playwright Migration Scripts

This directory contains automated tools to assist in migrating test automation from Katalon Studio to Playwright.

## 📋 Overview

These scripts help automate the migration process by:
- Parsing Katalon XML metadata files
- Extracting locators from Object Repository
- Converting Groovy scripts to Playwright JavaScript
- Generating Page Object Model classes
- Creating comprehensive migration reports

## 🛠️ Available Tools

### 1. `parseKatalon.js` - Test Case Parser

Extracts metadata from Katalon `.tc` test case files.

**Usage:**
```bash
node parseKatalon.js <test-cases-path> [output-file]
```

**Example:**
```bash
node parseKatalon.js "/Users/hasanfarooq/Desktop/alpkatalon/Test Cases/login" login-report.json
```

**Output:** JSON file with test case metadata including names, variables, and script paths.

---

### 2. `extractLocators.js` - Locator Extractor

Extracts element locators from Katalon Object Repository `.rs` files and converts them to Playwright format.

**Usage:**
```bash
node extractLocators.js <object-repo-path> [--page-name=<name>] [--output=<file>]
```

**Examples:**

Generate locator mapping JSON:
```bash
node extractLocators.js "/Users/hasanfarooq/Desktop/alpkatalon/Object Repository/Login"
```

Generate Page Object class:
```bash
node extractLocators.js \
  "/Users/hasanfarooq/Desktop/alpkatalon/Object Repository/Login" \
  --page-name=Login \
  --output=../../pages/LoginPage.js
```

**Features:**
- Converts XPath and CSS selectors to Playwright locators
- Prioritizes semantic locators (getByRole, getByPlaceholder, etc.)
- Generates complete Page Object classes
- Provides locator type statistics

---

### 3. `convertScript.js` - Script Converter

Converts Katalon Groovy test scripts to Playwright JavaScript.

**Usage:**
```bash
node convertScript.js <input-script-path> <output-spec-path> [test-name]
```

**Example:**
```bash
node convertScript.js \
  "/Users/hasanfarooq/Desktop/alpkatalon/Scripts/login/login_happyPath" \
  "../../tests/login/LoginHappyPath.spec.js" \
  "Login Happy Path"
```

**Conversion Mapping:**

| Katalon WebUI | Playwright |
|---------------|------------|
| `WebUI.setText(obj, text)` | `await locator.fill(text)` |
| `WebUI.click(obj)` | `await locator.click()` |
| `WebUI.getText(obj)` | `await locator.textContent()` |
| `WebUI.navigateToUrl(url)` | `await page.goto(url)` |
| `WebUI.delay(sec)` | `await page.waitForTimeout(ms)` |
| `assert x == y` | `expect(x).toBe(y)` |

**Note:** Generated code requires manual review and refinement.

---

### 4. `batchMigrate.js` - Batch Migration Orchestrator

Orchestrates the complete migration of an entire module.

**Usage:**
```bash
# List available modules
node batchMigrate.js --list

# Migrate a specific module
node batchMigrate.js <module-name>
```

**Examples:**

List all available modules:
```bash
node batchMigrate.js --list
```

Migrate the login module:
```bash
node batchMigrate.js login
```

**What it does:**
1. ✅ Parses all test cases in the module
2. ✅ Extracts all locators from Object Repository
3. ✅ Generates Page Object class with locators
4. ✅ Converts all test scripts to Playwright format
5. ✅ Generates comprehensive migration report

**Output:**
- Page Object: `pages/<ModuleName>Page.js`
- Test files: `tests/<module>/*.spec.js`
- Migration log: `migration-logs/migration-<module>-<timestamp>.json`

---

## 🚀 Quick Start Guide

### Step 1: Install Dependencies

```bash
cd /Users/hasanfarooq/Desktop/playwright
npm install
```

### Step 2: List Available Modules

```bash
cd scripts/migration
node batchMigrate.js --list
```

### Step 3: Migrate a Module (POC)

Start with the login module as a proof of concept:

```bash
node batchMigrate.js login
```

### Step 4: Review Generated Code

1. Check `pages/LoginPage.js` - Page Object with locators
2. Check `tests/login/*.spec.js` - Converted test files
3. Review `migration-logs/migration-login-*.json` - Migration report

### Step 5: Refine and Validate

1. **Refine locators** - Use Playwright best practices
2. **Add waits** - Replace hard delays with proper waits
3. **Update imports** - Add necessary page object imports
4. **Test data** - Setup test data configuration
5. **Run tests** - Validate migration

```bash
cd ../..
npx playwright test tests/login --headed
```

---

## 📊 Migration Workflow

### Complete Module Migration Process

```bash
# 1. List modules and select one
node batchMigrate.js --list

# 2. Run batch migration
node batchMigrate.js <module-name>

# 3. Review generated files
# - pages/<Module>Page.js
# - tests/<module>/*.spec.js

# 4. Manual refinement
# - Update locators to use semantic selectors
# - Add proper waits
# - Setup test data
# - Add assertions

# 5. Run and validate
cd ../..
npx playwright test tests/<module>

# 6. Generate Allure report
npx allure generate allure-results --clean
npx allure open allure-report
```

---

## 🔧 Advanced Usage

### Custom Migration Workflow

For more control, use individual tools:

#### 1. Parse Test Cases First
```bash
node parseKatalon.js \
  "/Users/hasanfarooq/Desktop/alpkatalon/Test Cases/Catalog" \
  catalog-tests.json
```

#### 2. Extract Locators
```bash
node extractLocators.js \
  "/Users/hasanfarooq/Desktop/alpkatalon/Object Repository/Catalog" \
  --page-name=Catalog \
  --output=../../pages/CatalogPage.js
```

#### 3. Convert Scripts One by One
```bash
node convertScript.js \
  "/Users/hasanfarooq/Desktop/alpkatalon/Scripts/Catalog/AddTire" \
  "../../tests/catalog/AddTire.spec.js" \
  "Add Tire"
```

---

## 📝 Post-Migration Checklist

After running migration scripts, complete these steps:

### For Each Page Object:
- [ ] Review generated locators
- [ ] Replace generic XPath with semantic locators (`getByRole`, `getByLabel`, etc.)
- [ ] Add helper methods for common interactions
- [ ] Add JSDoc comments
- [ ] Test locators work correctly

### For Each Test:
- [ ] Review converted test logic
- [ ] Update page object imports
- [ ] Replace `WebUI.delay()` with proper waits
- [ ] Add explicit assertions
- [ ] Setup test data
- [ ] Add test description and tags
- [ ] Verify test runs successfully

### Module Completion:
- [ ] All tests passing
- [ ] Code reviewed
- [ ] Documentation updated
- [ ] Test data configured
- [ ] CI/CD pipeline updated

---

## 🐛 Troubleshooting

### Common Issues:

**Issue:** Script not found error
```
Error: Script not found: /path/to/script
```
**Solution:** The script might be in a subdirectory. The tool looks for `.groovy` files automatically.

---

**Issue:** Locators not working
```
Locator not found: page.locator('SELECTOR_NEEDED')
```
**Solution:** Some locators couldn't be converted automatically. Review and update with proper Playwright locators.

---

**Issue:** Page Object already exists
```
⚠️  Page object already exists: pages/LoginPage.js
```
**Solution:** Review the existing page object and manually merge new locators if needed.

---

**Issue:** Import errors in generated tests
```
Cannot find module '../pages/SomePage'
```
**Solution:** Add the required page object imports at the top of the test file.

---

## 📚 Resources

### Playwright Documentation
- [Best Practices](https://playwright.dev/docs/best-practices)
- [Locators](https://playwright.dev/docs/locators)
- [Page Object Model](https://playwright.dev/docs/pom)
- [Test Fixtures](https://playwright.dev/docs/test-fixtures)

### Project Documentation
- [Migration Strategy](../../KATALON_MIGRATION_STRATEGY.md)
- [Framework Guide](../../FRAMEWORK_GUIDE.md)

---

## 🎯 Next Steps

1. **Start with POC:** Migrate the `login` module first
2. **Validate Approach:** Review generated code and refine process
3. **Scale Up:** Migrate high-priority modules systematically
4. **Automate:** Use batch migration for remaining modules
5. **Document:** Keep migration logs and notes

---

## 📞 Support

For questions or issues:
1. Review [KATALON_MIGRATION_STRATEGY.md](../../KATALON_MIGRATION_STRATEGY.md)
2. Check migration logs in `migration-logs/`
3. Contact the migration team

---

**Last Updated:** February 10, 2026  
**Version:** 1.0
