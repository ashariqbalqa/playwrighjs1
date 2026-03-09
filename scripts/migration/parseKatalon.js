/**
 * Katalon XML Parser
 * Extracts test metadata from Katalon .tc files
 */

const fs = require('fs');
const path = require('path');
const xml2js = require('xml2js');

class KatalonParser {
    constructor() {
        this.parser = new xml2js.Parser();
    }

    /**
     * Parse a Katalon test case XML file
     * @param {string} tcFilePath - Path to .tc file
     * @returns {Promise<Object>} Test case metadata
     */
    async parseTestCase(tcFilePath) {
        try {
            const xmlContent = fs.readFileSync(tcFilePath, 'utf-8');
            const result = await this.parser.parseStringPromise(xmlContent);
            
            const testCase = result.TestCaseEntity;
            return {
                name: testCase.name ? testCase.name[0] : '',
                description: testCase.description ? testCase.description[0] : '',
                comment: testCase.comment ? testCase.comment[0] : '',
                guid: testCase.testCaseGuid ? testCase.testCaseGuid[0] : '',
                variables: this.extractVariables(testCase),
                scriptPath: this.getScriptPath(tcFilePath)
            };
        } catch (error) {
            console.error(`Error parsing ${tcFilePath}:`, error.message);
            return null;
        }
    }

    /**
     * Extract variables from test case
     */
    extractVariables(testCase) {
        if (!testCase.variable) return [];
        
        return testCase.variable.map(variable => ({
            id: variable.id ? variable.id[0] : '',
            name: variable.name ? variable.name[0] : '',
            defaultValue: variable.defaultValue ? variable.defaultValue[0] : '',
            description: variable.description ? variable.description[0] : '',
            masked: variable.masked ? variable.masked[0] === 'true' : false
        }));
    }

    /**
     * Get the corresponding script path for a test case
     */
    getScriptPath(tcFilePath) {
        // Convert Test Cases path to Scripts path
        const scriptsPath = tcFilePath
            .replace('/Test Cases/', '/Scripts/')
            .replace('.tc', '');
        
        return scriptsPath;
    }

    /**
     * Find all .tc files in a directory
     */
    findTestCaseFiles(directory) {
        const tcFiles = [];
        
        const walk = (dir) => {
            const files = fs.readdirSync(dir);
            
            for (const file of files) {
                const filePath = path.join(dir, file);
                const stat = fs.statSync(filePath);
                
                if (stat.isDirectory()) {
                    walk(filePath);
                } else if (file.endsWith('.tc')) {
                    tcFiles.push(filePath);
                }
            }
        };
        
        walk(directory);
        return tcFiles;
    }

    /**
     * Parse all test cases in a module
     */
    async parseModule(modulePath) {
        const tcFiles = this.findTestCaseFiles(modulePath);
        const testCases = [];
        
        console.log(`Found ${tcFiles.length} test case files in ${modulePath}`);
        
        for (const tcFile of tcFiles) {
            const testCase = await this.parseTestCase(tcFile);
            if (testCase) {
                testCases.push({
                    ...testCase,
                    filePath: tcFile
                });
            }
        }
        
        return testCases;
    }

    /**
     * Generate a summary report of test cases
     */
    generateReport(testCases, outputPath) {
        const report = {
            totalTests: testCases.length,
            timestamp: new Date().toISOString(),
            testCases: testCases.map(tc => ({
                name: tc.name,
                description: tc.description,
                filePath: tc.filePath,
                scriptPath: tc.scriptPath,
                variableCount: tc.variables.length
            }))
        };
        
        fs.writeFileSync(outputPath, JSON.stringify(report, null, 2));
        console.log(`Report generated: ${outputPath}`);
        
        return report;
    }
}

// CLI Usage
if (require.main === module) {
    const args = process.argv.slice(2);
    
    if (args.length === 0) {
        console.log('Usage: node parseKatalon.js <module-path> [output-file]');
        console.log('Example: node parseKatalon.js "/Users/hasanfarooq/Desktop/alpkatalon/Test Cases/login" login-report.json');
        process.exit(1);
    }
    
    const modulePath = args[0];
    const outputPath = args[1] || 'katalon-parse-report.json';
    
    const parser = new KatalonParser();
    
    (async () => {
        try {
            console.log(`\nParsing Katalon test cases from: ${modulePath}\n`);
            const testCases = await parser.parseModule(modulePath);
            const report = parser.generateReport(testCases, outputPath);
            
            console.log(`\n✅ Successfully parsed ${report.totalTests} test cases`);
            console.log(`📄 Report saved to: ${outputPath}`);
        } catch (error) {
            console.error('❌ Error:', error.message);
            process.exit(1);
        }
    })();
}

module.exports = KatalonParser;
