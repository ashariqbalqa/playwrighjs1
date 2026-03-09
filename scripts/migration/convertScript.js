/**
 * Katalon Script Converter
 * Converts Groovy test scripts to Playwright JavaScript
 */

const fs = require('fs');
const path = require('path');

class ScriptConverter {
    constructor() {
        // Mapping of Katalon WebUI calls to Playwright equivalents
        this.apiMapping = {
            'WebUI.openBrowser': 'await page.goto',
            'WebUI.navigateToUrl': 'await page.goto',
            'WebUI.setText': 'await {locator}.fill',
            'WebUI.click': 'await {locator}.click',
            'WebUI.getText': 'await {locator}.textContent',
            'WebUI.getAttribute': 'await {locator}.getAttribute',
            'WebUI.verifyElementPresent': 'await expect({locator}).toBeVisible',
            'WebUI.verifyElementVisible': 'await expect({locator}).toBeVisible',
            'WebUI.verifyElementNotVisible': 'await expect({locator}).toBeHidden',
            'WebUI.waitForElementPresent': 'await {locator}.waitFor',
            'WebUI.waitForPageLoad': 'await page.waitForLoadState',
            'WebUI.refresh': 'await page.reload',
            'WebUI.delay': 'await page.waitForTimeout',
            'WebUI.maximizeWindow': '// page.setViewportSize',
            'WebUI.closeBrowser': 'await page.close',
            'WebUI.verifyEqual': 'expect({actual}).toBe',
            'WebUI.verifyMatch': 'expect({actual}).toMatch',
            'WebUI.selectOptionByValue': 'await {locator}.selectOption',
            'WebUI.check': 'await {locator}.check',
            'WebUI.uncheck': 'await {locator}.uncheck',
            'WebUI.acceptAlert': 'page.on(\'dialog\', dialog => dialog.accept())',
            'WebUI.dismissAlert': 'page.on(\'dialog\', dialog => dialog.dismiss())',
        };

        this.assertMapping = {
            'Assert.assertEquals': 'expect({actual}).toBe',
            'Assert.assertTrue': 'expect({actual}).toBeTruthy',
            'Assert.assertFalse': 'expect({actual}).toBeFalsy',
            'Assert.assertNull': 'expect({actual}).toBeNull',
            'Assert.assertNotNull': 'expect({actual}).not.toBeNull',
            'assert': 'expect({condition}).toBeTruthy',
        };
    }

    /**
     * Read a Groovy script file
     */
    readScript(scriptPath) {
        // Script might be in a subdirectory
        if (fs.existsSync(scriptPath) && fs.statSync(scriptPath).isDirectory()) {
            const files = fs.readdirSync(scriptPath);
            const groovyFile = files.find(f => f.endsWith('.groovy'));
            if (groovyFile) {
                scriptPath = path.join(scriptPath, groovyFile);
            }
        }

        if (!fs.existsSync(scriptPath)) {
            throw new Error(`Script not found: ${scriptPath}`);
        }

        return fs.readFileSync(scriptPath, 'utf-8');
    }

    /**
     * Extract imports from Groovy script
     */
    extractImports(groovyCode) {
        const importLines = groovyCode
            .split('\n')
            .filter(line => line.trim().startsWith('import'));
        
        return importLines;
    }

    /**
     * Extract main test logic (skip imports and variable declarations)
     */
    extractTestLogic(groovyCode) {
        const lines = groovyCode.split('\n');
        const logicLines = [];
        let inLogic = false;

        for (const line of lines) {
            const trimmed = line.trim();
            
            // Skip imports
            if (trimmed.startsWith('import')) continue;
            
            // Skip empty lines at the start
            if (!inLogic && trimmed === '') continue;
            
            // Start capturing logic after imports
            if (!inLogic && trimmed !== '') {
                inLogic = true;
            }
            
            if (inLogic) {
                logicLines.push(line);
            }
        }

        return logicLines.join('\n');
    }

    /**
     * Convert findTestObject calls to page object references
     */
    convertFindTestObject(line) {
        const findTestObjectRegex = /findTestObject\(['"]Object Repository\/([^'"]+)['"]\)/g;
        
        return line.replace(findTestObjectRegex, (match, objPath) => {
            // Extract the locator name from path
            // e.g., "Login/inputlogin-email" -> "loginPage.emailInput"
            const parts = objPath.split('/');
            const locatorName = this.toCamelCase(parts[parts.length - 1]);
            const pageName = this.toCamelCase(parts[0]) + 'Page';
            
            return `${pageName}.${locatorName}`;
        });
    }

    /**
     * Convert Katalon WebUI calls to Playwright
     */
    convertWebUICall(line) {
        let converted = line;

        // Handle WebUI.setText
        if (line.includes('WebUI.setText')) {
            const match = line.match(/WebUI\.setText\(([^,]+),\s*([^)]+)\)/);
            if (match) {
                const locator = match[1].trim();
                const value = match[2].trim();
                converted = line.replace(
                    /WebUI\.setText\([^)]+\)/,
                    `await ${locator}.fill(${value})`
                );
            }
        }

        // Handle WebUI.click
        if (line.includes('WebUI.click')) {
            const match = line.match(/WebUI\.click\(([^)]+)\)/);
            if (match) {
                const locator = match[1].trim();
                converted = line.replace(
                    /WebUI\.click\([^)]+\)/,
                    `await ${locator}.click()`
                );
            }
        }

        // Handle WebUI.getText
        if (line.includes('WebUI.getText')) {
            const match = line.match(/WebUI\.getText\(([^)]+)\)/);
            if (match) {
                const locator = match[1].trim();
                converted = line.replace(
                    /WebUI\.getText\([^)]+\)/,
                    `await ${locator}.textContent()`
                );
            }
        }

        // Handle WebUI.navigateToUrl or openBrowser
        if (line.includes('WebUI.navigateToUrl') || line.includes('WebUI.openBrowser')) {
            const match = line.match(/WebUI\.(navigateToUrl|openBrowser)\(([^)]+)\)/);
            if (match) {
                const url = match[2].trim();
                if (url && url !== "''") {
                    converted = line.replace(
                        /WebUI\.(navigateToUrl|openBrowser)\([^)]+\)/,
                        `await page.goto(${url})`
                    );
                } else {
                    converted = '// Browser already opened in test setup';
                }
            }
        }

        // Handle WebUI.delay
        if (line.includes('WebUI.delay')) {
            const match = line.match(/WebUI\.delay\(([^)]+)\)/);
            if (match) {
                const seconds = match[1].trim();
                const ms = `${seconds} * 1000`;
                converted = line.replace(
                    /WebUI\.delay\([^)]+\)/,
                    `await page.waitForTimeout(${ms})`
                );
            }
        }

        // Handle WebUI.waitForPageLoad
        if (line.includes('WebUI.waitForPageLoad')) {
            converted = line.replace(
                /WebUI\.waitForPageLoad\([^)]+\)/,
                "await page.waitForLoadState('networkidle')"
            );
        }

        // Handle WebUI.refresh
        if (line.includes('WebUI.refresh')) {
            converted = line.replace(/WebUI\.refresh\([^)]*\)/, 'await page.reload()');
        }

        // Handle WebUI.maximizeWindow
        if (line.includes('WebUI.maximizeWindow')) {
            converted = '// Window maximized by default in Playwright';
        }

        // Handle assertions
        if (line.includes('assert ') && line.includes('==')) {
            const match = line.match(/assert\s+([^=]+)==\s*(.+)/);
            if (match) {
                const actual = match[1].trim();
                const expected = match[2].trim();
                converted = line.replace(
                    /assert\s+[^=]+==\s*.+/,
                    `expect(${actual}).toBe(${expected})`
                );
            }
        }

        return converted;
    }

    /**
     * Convert variable declarations from Groovy to JavaScript
     */
    convertVariableDeclaration(line) {
        // Convert 'def' to 'const' or 'let'
        if (line.trim().startsWith('def ')) {
            return line.replace(/^(\s*)def /, '$1const ');
        }
        return line;
    }

    /**
     * Convert entire script
     */
    convertScript(groovyCode, testName = 'Converted Test') {
        const logic = this.extractTestLogic(groovyCode);
        const lines = logic.split('\n');
        
        const convertedLines = [];
        
        for (const line of lines) {
            let converted = line;
            
            // Convert variable declarations
            converted = this.convertVariableDeclaration(converted);
            
            // Convert findTestObject
            converted = this.convertFindTestObject(converted);
            
            // Convert WebUI calls
            converted = this.convertWebUICall(converted);
            
            // Convert comments
            if (converted.trim().startsWith('WebUI.comment')) {
                const match = converted.match(/WebUI\.comment\(([^)]+)\)/);
                if (match) {
                    converted = `// ${match[1].replace(/['"]/g, '')}`;
                }
            }
            
            // Skip println in favor of console.log
            if (converted.includes('println(')) {
                converted = converted.replace('println(', 'console.log(');
            }
            
            convertedLines.push(converted);
        }
        
        return this.wrapInTestStructure(testName, convertedLines);
    }

    /**
     * Wrap converted code in Playwright test structure
     */
    wrapInTestStructure(testName, codeLines) {
        let code = `import { test, expect } from '@playwright/test';\n`;
        code += `import LoginPage from '../pages/LoginPage';\n`;
        code += `// TODO: Import other page objects as needed\n\n`;
        code += `test.describe('${testName}', () => {\n`;
        code += `    test('${testName}', async ({ page }) => {\n`;
        code += `        // TODO: Initialize page objects\n`;
        code += `        const loginPage = new LoginPage(page);\n\n`;
        
        // Indent code lines
        for (const line of codeLines) {
            code += `        ${line}\n`;
        }
        
        code += `    });\n`;
        code += `});\n`;
        
        return code;
    }

    /**
     * Convert to camelCase
     */
    toCamelCase(str) {
        return str
            .replace(/[-_\s]+(.)?/g, (_, c) => c ? c.toUpperCase() : '')
            .replace(/^(.)/, (_, c) => c.toLowerCase());
    }

    /**
     * Process a single test script
     */
    processScript(scriptPath, outputPath, testName) {
        console.log(`\n📄 Converting: ${scriptPath}`);
        
        const groovyCode = this.readScript(scriptPath);
        const playwrightCode = this.convertScript(groovyCode, testName);
        
        // Ensure output directory exists
        const outputDir = path.dirname(outputPath);
        if (!fs.existsSync(outputDir)) {
            fs.mkdirSync(outputDir, { recursive: true });
        }
        
        fs.writeFileSync(outputPath, playwrightCode);
        console.log(`✅ Saved to: ${outputPath}`);
        
        return playwrightCode;
    }

    /**
     * Generate conversion report
     */
    generateReport(conversions, outputPath) {
        const report = {
            totalConverted: conversions.length,
            timestamp: new Date().toISOString(),
            conversions: conversions
        };
        
        fs.writeFileSync(outputPath, JSON.stringify(report, null, 2));
        console.log(`\n📊 Conversion report saved: ${outputPath}`);
        
        return report;
    }
}

// CLI Usage
if (require.main === module) {
    const args = process.argv.slice(2);
    
    if (args.length < 2) {
        console.log('Usage: node convertScript.js <input-script-path> <output-spec-path> [test-name]');
        console.log('Example: node convertScript.js "/Users/hasanfarooq/Desktop/alpkatalon/Scripts/login/login_happyPath" "./tests/login/LoginHappyPath.spec.js" "Login Happy Path"');
        process.exit(1);
    }
    
    const inputPath = args[0];
    const outputPath = args[1];
    const testName = args[2] || path.basename(outputPath, '.spec.js');
    
    const converter = new ScriptConverter();
    
    try {
        converter.processScript(inputPath, outputPath, testName);
        console.log('\n✅ Conversion complete!');
        console.log('\n⚠️  Please review the generated code and:');
        console.log('   1. Add proper page object imports');
        console.log('   2. Initialize page objects correctly');
        console.log('   3. Refine locators to use Playwright best practices');
        console.log('   4. Add proper waits and assertions');
        console.log('   5. Handle test data setup');
    } catch (error) {
        console.error('❌ Error:', error.message);
        process.exit(1);
    }
}

module.exports = ScriptConverter;
