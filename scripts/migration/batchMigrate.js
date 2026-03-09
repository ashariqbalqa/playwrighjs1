/**
 * Batch Migration Orchestrator
 * Coordinates the migration of entire modules from Katalon to Playwright
 */

const fs = require('fs');
const path = require('path');
const KatalonParser = require('./parseKatalon');
const LocatorExtractor = require('./extractLocators');
const ScriptConverter = require('./convertScript');

class BatchMigrator {
    constructor(config) {
        this.config = {
            katalonBasePath: config.katalonBasePath || '/Users/hasanfarooq/Desktop/alpkatalon',
            playwrightBasePath: config.playwrightBasePath || '/Users/hasanfarooq/Desktop/playwright',
            logDir: config.logDir || './migration-logs'
        };
        
        this.parser = new KatalonParser();
        this.extractor = new LocatorExtractor();
        this.converter = new ScriptConverter();
        
        this.stats = {
            totalTests: 0,
            convertedTests: 0,
            extractedLocators: 0,
            errors: [],
            warnings: []
        };
        
        // Ensure log directory exists
        if (!fs.existsSync(this.config.logDir)) {
            fs.mkdirSync(this.config.logDir, { recursive: true });
        }
    }

    /**
     * Migrate a complete module
     */
    async migrateModule(moduleName) {
        console.log(`\n${'='.repeat(60)}`);
        console.log(`🚀 Starting Migration: ${moduleName}`);
        console.log(`${'='.repeat(60)}\n`);
        
        const startTime = Date.now();
        
        try {
            // Step 1: Parse test cases
            console.log('📋 Step 1: Parsing test cases...');
            const testCases = await this.parseTestCases(moduleName);
            this.stats.totalTests = testCases.length;
            
            // Step 2: Extract locators
            console.log('\n🔍 Step 2: Extracting locators...');
            const locators = await this.extractLocators(moduleName);
            this.stats.extractedLocators = locators.length;
            
            // Step 3: Generate page object
            console.log('\n📝 Step 3: Generating page object...');
            await this.generatePageObject(moduleName, locators);
            
            // Step 4: Convert test scripts
            console.log('\n🔄 Step 4: Converting test scripts...');
            await this.convertTestScripts(moduleName, testCases);
            
            // Step 5: Generate migration report
            console.log('\n📊 Step 5: Generating migration report...');
            const report = this.generateReport(moduleName, startTime);
            
            this.displaySummary(report);
            
            return report;
            
        } catch (error) {
            console.error(`\n❌ Migration failed: ${error.message}`);
            this.stats.errors.push({
                phase: 'Migration',
                error: error.message,
                stack: error.stack
            });
            throw error;
        }
    }

    /**
     * Parse test cases for a module
     */
    async parseTestCases(moduleName) {
        const testCasesPath = path.join(this.config.katalonBasePath, 'Test Cases', moduleName);
        
        if (!fs.existsSync(testCasesPath)) {
            throw new Error(`Test cases path not found: ${testCasesPath}`);
        }
        
        const testCases = await this.parser.parseModule(testCasesPath);
        console.log(`✅ Found ${testCases.length} test cases`);
        
        return testCases;
    }

    /**
     * Extract locators for a module
     */
    async extractLocators(moduleName) {
        const objectRepoPath = path.join(this.config.katalonBasePath, 'Object Repository', moduleName);
        
        if (!fs.existsSync(objectRepoPath)) {
            console.warn(`⚠️  Object Repository not found: ${objectRepoPath}`);
            console.warn('   Skipping locator extraction. You\'ll need to create page objects manually.');
            return [];
        }
        
        const locators = await this.extractor.extractLocators(objectRepoPath);
        console.log(`✅ Extracted ${locators.length} locators`);
        
        return locators;
    }

    /**
     * Generate page object
     */
    async generatePageObject(moduleName, locators) {
        if (locators.length === 0) {
            console.log('⏭️  Skipping page object generation (no locators)');
            return;
        }
        
        const pageName = this.toPascalCase(moduleName) + 'Page';
        const outputPath = path.join(this.config.playwrightBasePath, 'pages', `${pageName}.js`);
        
        // Check if page object already exists
        if (fs.existsSync(outputPath)) {
            console.log(`⚠️  Page object already exists: ${outputPath}`);
            console.log('   Consider merging new locators manually.');
            this.stats.warnings.push(`Page object already exists: ${outputPath}`);
            return;
        }
        
        const pageObjectCode = this.extractor.generatePageObjectCode(moduleName, locators);
        
        // Ensure pages directory exists
        const pagesDir = path.dirname(outputPath);
        if (!fs.existsSync(pagesDir)) {
            fs.mkdirSync(pagesDir, { recursive: true });
        }
        
        fs.writeFileSync(outputPath, pageObjectCode);
        console.log(`✅ Page object generated: ${outputPath}`);
    }

    /**
     * Convert test scripts
     */
    async convertTestScripts(moduleName, testCases) {
        const outputDir = path.join(this.config.playwrightBasePath, 'tests', moduleName.toLowerCase());
        
        // Ensure output directory exists
        if (!fs.existsSync(outputDir)) {
            fs.mkdirSync(outputDir, { recursive: true });
        }
        
        let successCount = 0;
        let failCount = 0;
        
        for (const testCase of testCases) {
            try {
                const scriptPath = testCase.scriptPath;
                const testName = testCase.name;
                const outputFileName = this.sanitizeFileName(testName) + '.spec.js';
                const outputPath = path.join(outputDir, outputFileName);
                
                // Skip if already exists
                if (fs.existsSync(outputPath)) {
                    console.log(`⏭️  Skipping ${testName} (already exists)`);
                    this.stats.warnings.push(`Test already exists: ${testName}`);
                    continue;
                }
                
                // Check if script exists
                if (!fs.existsSync(scriptPath)) {
                    console.warn(`⚠️  Script not found: ${scriptPath}`);
                    this.stats.warnings.push(`Script not found: ${testName}`);
                    failCount++;
                    continue;
                }
                
                this.converter.processScript(scriptPath, outputPath, testName);
                successCount++;
                this.stats.convertedTests++;
                
            } catch (error) {
                console.error(`❌ Failed to convert ${testCase.name}: ${error.message}`);
                this.stats.errors.push({
                    test: testCase.name,
                    error: error.message
                });
                failCount++;
            }
        }
        
        console.log(`\n✅ Converted: ${successCount} tests`);
        if (failCount > 0) {
            console.log(`⚠️  Failed/Skipped: ${failCount} tests`);
        }
    }

    /**
     * Generate migration report
     */
    generateReport(moduleName, startTime) {
        const duration = ((Date.now() - startTime) / 1000).toFixed(2);
        
        const report = {
            module: moduleName,
            timestamp: new Date().toISOString(),
            duration: `${duration}s`,
            statistics: {
                totalTests: this.stats.totalTests,
                convertedTests: this.stats.convertedTests,
                extractedLocators: this.stats.extractedLocators,
                errors: this.stats.errors.length,
                warnings: this.stats.warnings.length
            },
            errors: this.stats.errors,
            warnings: this.stats.warnings
        };
        
        const reportPath = path.join(
            this.config.logDir,
            `migration-${moduleName}-${Date.now()}.json`
        );
        
        fs.writeFileSync(reportPath, JSON.stringify(report, null, 2));
        console.log(`\n📄 Report saved: ${reportPath}`);
        
        return report;
    }

    /**
     * Display migration summary
     */
    displaySummary(report) {
        console.log(`\n${'='.repeat(60)}`);
        console.log('📊 MIGRATION SUMMARY');
        console.log(`${'='.repeat(60)}`);
        console.log(`Module:             ${report.module}`);
        console.log(`Duration:           ${report.duration}`);
        console.log(`Total Tests:        ${report.statistics.totalTests}`);
        console.log(`Converted Tests:    ${report.statistics.convertedTests}`);
        console.log(`Extracted Locators: ${report.statistics.extractedLocators}`);
        console.log(`Errors:             ${report.statistics.errors}`);
        console.log(`Warnings:           ${report.statistics.warnings}`);
        console.log(`${'='.repeat(60)}\n`);
        
        if (report.statistics.errors > 0) {
            console.log('❌ Errors encountered:');
            report.errors.forEach((err, i) => {
                console.log(`   ${i + 1}. ${err.test || err.phase}: ${err.error}`);
            });
            console.log('');
        }
        
        if (report.statistics.warnings > 0) {
            console.log('⚠️  Warnings:');
            report.warnings.slice(0, 5).forEach((warn, i) => {
                console.log(`   ${i + 1}. ${warn}`);
            });
            if (report.warnings.length > 5) {
                console.log(`   ... and ${report.warnings.length - 5} more`);
            }
            console.log('');
        }
        
        console.log('📋 Next Steps:');
        console.log('   1. Review generated page objects in pages/ directory');
        console.log('   2. Review generated tests in tests/ directory');
        console.log('   3. Refine locators to use Playwright best practices');
        console.log('   4. Add proper waits and assertions');
        console.log('   5. Setup test data and configuration');
        console.log('   6. Run tests to validate migration');
        console.log('');
    }

    /**
     * Helper: Convert to PascalCase
     */
    toPascalCase(str) {
        return str
            .replace(/[-_\s]+(.)?/g, (_, c) => c ? c.toUpperCase() : '')
            .replace(/^(.)/, (_, c) => c.toUpperCase());
    }

    /**
     * Helper: Sanitize filename
     */
    sanitizeFileName(name) {
        return name
            .replace(/[^a-zA-Z0-9-_]/g, '')
            .replace(/\s+/g, '-');
    }

    /**
     * List available modules
     */
    listAvailableModules() {
        const testCasesPath = path.join(this.config.katalonBasePath, 'Test Cases');
        
        if (!fs.existsSync(testCasesPath)) {
            console.error(`❌ Test Cases directory not found: ${testCasesPath}`);
            return [];
        }
        
        const modules = fs.readdirSync(testCasesPath)
            .filter(file => {
                const filePath = path.join(testCasesPath, file);
                return fs.statSync(filePath).isDirectory() && !file.startsWith('.');
            })
            .sort();
        
        return modules;
    }

    /**
     * Display available modules
     */
    displayAvailableModules() {
        const modules = this.listAvailableModules();
        
        console.log('\n📦 Available Modules to Migrate:\n');
        modules.forEach((module, index) => {
            const scriptsPath = path.join(
                this.config.katalonBasePath,
                'Scripts',
                module
            );
            
            let testCount = 0;
            if (fs.existsSync(scriptsPath)) {
                testCount = this.countTests(scriptsPath);
            }
            
            console.log(`   ${(index + 1).toString().padStart(2)}. ${module.padEnd(40)} (${testCount} tests)`);
        });
        
        console.log('');
    }

    /**
     * Count tests in a directory
     */
    countTests(dir) {
        let count = 0;
        
        const walk = (d) => {
            try {
                const files = fs.readdirSync(d);
                for (const file of files) {
                    const filePath = path.join(d, file);
                    const stat = fs.statSync(filePath);
                    if (stat.isDirectory()) {
                        walk(filePath);
                    } else if (file.endsWith('.groovy')) {
                        count++;
                    }
                }
            } catch (error) {
                // Ignore errors
            }
        };
        
        walk(dir);
        return count;
    }
}

// CLI Usage
if (require.main === module) {
    const args = process.argv.slice(2);
    
    const migrator = new BatchMigrator({
        katalonBasePath: '/Users/hasanfarooq/Desktop/alpkatalon',
        playwrightBasePath: '/Users/hasanfarooq/Desktop/playwright',
        logDir: '/Users/hasanfarooq/Desktop/playwright/migration-logs'
    });
    
    if (args.length === 0 || args[0] === '--list') {
        migrator.displayAvailableModules();
        console.log('Usage: node batchMigrate.js <module-name>');
        console.log('Example: node batchMigrate.js login');
        process.exit(0);
    }
    
    const moduleName = args[0];
    
    (async () => {
        try {
            await migrator.migrateModule(moduleName);
            console.log('🎉 Migration completed successfully!');
            process.exit(0);
        } catch (error) {
            console.error('\n💥 Migration failed:', error.message);
            process.exit(1);
        }
    })();
}

module.exports = BatchMigrator;
