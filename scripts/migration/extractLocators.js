/**
 * Katalon Locator Extractor
 * Extracts locators from Katalon Object Repository .rs files
 * and generates Playwright Page Objects
 */

const fs = require('fs');
const path = require('path');
const xml2js = require('xml2js');

class LocatorExtractor {
    constructor() {
        this.parser = new xml2js.Parser();
    }

    /**
     * Parse an Object Repository .rs file
     * @param {string} rsFilePath - Path to .rs file
     * @returns {Promise<Object>} Locator metadata
     */
    async parseLocatorFile(rsFilePath) {
        try {
            const xmlContent = fs.readFileSync(rsFilePath, 'utf-8');
            const result = await this.parser.parseStringPromise(xmlContent);
            
            const element = result.WebElementEntity;
            return {
                name: element.name ? element.name[0] : '',
                description: element.description ? element.description[0] : '',
                selectors: this.extractSelectors(element),
                selectorMethod: element.selectorMethod ? element.selectorMethod[0] : 'XPATH',
                properties: this.extractProperties(element),
                fileName: path.basename(rsFilePath, '.rs')
            };
        } catch (error) {
            console.error(`Error parsing ${rsFilePath}:`, error.message);
            return null;
        }
    }

    /**
     * Extract selectors from element
     */
    extractSelectors(element) {
        const selectors = {};
        
        if (element.selectorCollection && element.selectorCollection[0].entry) {
            const entries = element.selectorCollection[0].entry;
            
            for (const entry of entries) {
                const key = entry.key ? entry.key[0] : '';
                const value = entry.value ? entry.value[0] : '';
                selectors[key] = value;
            }
        }
        
        return selectors;
    }

    /**
     * Extract element properties
     */
    extractProperties(element) {
        const properties = {};
        
        if (element.webElementProperties) {
            for (const prop of element.webElementProperties) {
                const name = prop.name ? prop.name[0] : '';
                const value = prop.value ? prop.value[0] : '';
                const isSelected = prop.isSelected ? prop.isSelected[0] === 'true' : false;
                
                if (isSelected) {
                    properties[name] = value;
                }
            }
        }
        
        return properties;
    }

    /**
     * Convert Katalon selector to Playwright locator
     */
    convertToPlaywrightLocator(locator) {
        const { name, selectors, properties } = locator;
        
        // Priority order: getBy methods > CSS > XPath
        let playwrightLocator = null;
        let locatorType = 'CSS';
        
        // Try to generate semantic locators first
        if (properties.placeholder) {
            playwrightLocator = `page.getByPlaceholder('${properties.placeholder}')`;
            locatorType = 'Placeholder';
        } else if (properties.type === 'button' && properties.text) {
            playwrightLocator = `page.getByRole('button', { name: '${properties.text}' })`;
            locatorType = 'Role';
        } else if (properties.id) {
            playwrightLocator = `page.locator('#${properties.id}')`;
            locatorType = 'CSS';
        } else if (selectors.CSS) {
            playwrightLocator = `page.locator('${selectors.CSS}')`;
            locatorType = 'CSS';
        } else if (selectors.XPATH) {
            // Simplify XPath if possible
            const xpath = selectors.XPATH;
            if (xpath.includes("@id='") || xpath.includes('@id="')) {
                const idMatch = xpath.match(/@id=['"]([^'"]+)['"]/);
                if (idMatch) {
                    playwrightLocator = `page.locator('#${idMatch[1]}')`;
                    locatorType = 'CSS (from XPath)';
                }
            } else {
                playwrightLocator = `page.locator('${xpath}')`;
                locatorType = 'XPath';
            }
        }
        
        return {
            name: this.toCamelCase(name),
            locator: playwrightLocator || `page.locator('SELECTOR_NEEDED')`,
            locatorType,
            comment: locator.description || '',
            originalSelectors: selectors
        };
    }

    /**
     * Convert name to camelCase
     */
    toCamelCase(str) {
        return str
            .replace(/[-_\s]+(.)?/g, (_, c) => c ? c.toUpperCase() : '')
            .replace(/^(.)/, (_, c) => c.toLowerCase());
    }

    /**
     * Find all .rs files in a directory
     */
    findLocatorFiles(directory) {
        const rsFiles = [];
        
        const walk = (dir) => {
            try {
                const files = fs.readdirSync(dir);
                
                for (const file of files) {
                    const filePath = path.join(dir, file);
                    const stat = fs.statSync(filePath);
                    
                    if (stat.isDirectory()) {
                        walk(filePath);
                    } else if (file.endsWith('.rs')) {
                        rsFiles.push(filePath);
                    }
                }
            } catch (error) {
                console.warn(`Warning: Could not read directory ${dir}`);
            }
        };
        
        walk(directory);
        return rsFiles;
    }

    /**
     * Extract all locators from a module
     */
    async extractLocators(modulePath) {
        const rsFiles = this.findLocatorFiles(modulePath);
        const locators = [];
        
        console.log(`Found ${rsFiles.length} locator files in ${modulePath}`);
        
        for (const rsFile of rsFiles) {
            const locator = await this.parseLocatorFile(rsFile);
            if (locator) {
                const playwrightLocator = this.convertToPlaywrightLocator(locator);
                locators.push({
                    ...playwrightLocator,
                    filePath: rsFile,
                    originalName: locator.name
                });
            }
        }
        
        return locators;
    }

    /**
     * Generate Page Object class code
     */
    generatePageObjectCode(pageName, locators) {
        const className = this.toPascalCase(pageName) + 'Page';
        
        let code = `/**\n * ${className}\n * Auto-generated from Katalon Object Repository\n */\n\n`;
        code += `import BasePage from './BasePage';\n\n`;
        code += `class ${className} extends BasePage {\n`;
        code += `    constructor(page) {\n`;
        code += `        super(page);\n\n`;
        
        // Add locators
        for (const locator of locators) {
            if (locator.comment) {
                code += `        // ${locator.comment}\n`;
            }
            code += `        this.${locator.name} = ${locator.locator};\n`;
        }
        
        code += `    }\n\n`;
        
        // Add common methods placeholder
        code += `    /**\n`;
        code += `     * Add page-specific methods here\n`;
        code += `     */\n`;
        code += `}\n\n`;
        code += `export default ${className};\n`;
        
        return code;
    }

    /**
     * Convert to PascalCase
     */
    toPascalCase(str) {
        return str
            .replace(/[-_\s]+(.)?/g, (_, c) => c ? c.toUpperCase() : '')
            .replace(/^(.)/, (_, c) => c.toUpperCase());
    }

    /**
     * Generate locator mapping JSON
     */
    generateLocatorMapping(locators, outputPath) {
        const mapping = {
            totalLocators: locators.length,
            timestamp: new Date().toISOString(),
            locators: locators.map(loc => ({
                name: loc.name,
                locator: loc.locator,
                locatorType: loc.locatorType,
                originalName: loc.originalName,
                filePath: loc.filePath
            }))
        };
        
        fs.writeFileSync(outputPath, JSON.stringify(mapping, null, 2));
        console.log(`Locator mapping saved: ${outputPath}`);
        
        return mapping;
    }
}

// CLI Usage
if (require.main === module) {
    const args = process.argv.slice(2);
    
    if (args.length === 0) {
        console.log('Usage: node extractLocators.js <object-repo-path> [--page-name=<name>] [--output=<file>]');
        console.log('Example: node extractLocators.js "/Users/hasanfarooq/Desktop/alpkatalon/Object Repository/Login" --page-name=Login --output=pages/LoginPage.js');
        process.exit(1);
    }
    
    const modulePath = args[0];
    let pageName = 'Generated';
    let outputFile = null;
    let generatePageObject = false;
    
    // Parse arguments
    for (let i = 1; i < args.length; i++) {
        if (args[i].startsWith('--page-name=')) {
            pageName = args[i].split('=')[1];
            generatePageObject = true;
        } else if (args[i].startsWith('--output=')) {
            outputFile = args[i].split('=')[1];
        }
    }
    
    const extractor = new LocatorExtractor();
    
    (async () => {
        try {
            console.log(`\nExtracting locators from: ${modulePath}\n`);
            const locators = await extractor.extractLocators(modulePath);
            
            // Generate mapping JSON
            const mappingFile = outputFile || `locator-mapping-${Date.now()}.json`;
            const mapping = extractor.generateLocatorMapping(locators, mappingFile);
            
            console.log(`\n✅ Extracted ${mapping.totalLocators} locators`);
            console.log(`📄 Mapping saved to: ${mappingFile}`);
            
            // Generate Page Object if requested
            if (generatePageObject && outputFile && outputFile.endsWith('.js')) {
                const pageObjectCode = extractor.generatePageObjectCode(pageName, locators);
                fs.writeFileSync(outputFile, pageObjectCode);
                console.log(`📄 Page Object generated: ${outputFile}`);
            }
            
            // Summary by locator type
            const typeCount = {};
            locators.forEach(loc => {
                typeCount[loc.locatorType] = (typeCount[loc.locatorType] || 0) + 1;
            });
            
            console.log('\n📊 Locator Types:');
            Object.entries(typeCount).forEach(([type, count]) => {
                console.log(`   ${type}: ${count}`);
            });
            
        } catch (error) {
            console.error('❌ Error:', error.message);
            process.exit(1);
        }
    })();
}

module.exports = LocatorExtractor;
