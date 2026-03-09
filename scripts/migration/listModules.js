/**
 * Module Lister
 * Lists all Katalon modules with test counts for migration planning
 */

const fs = require('fs');
const path = require('path');

class ModuleLister {
    constructor(katalonBasePath) {
        this.katalonBasePath = katalonBasePath || '/Users/hasanfarooq/Desktop/alpkatalon';
    }

    /**
     * Count groovy scripts in a directory
     */
    countScripts(dir) {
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

    /**
     * Get all modules with their test counts
     */
    getAllModules() {
        const scriptsPath = path.join(this.katalonBasePath, 'Scripts');
        
        if (!fs.existsSync(scriptsPath)) {
            console.error(`❌ Scripts directory not found: ${scriptsPath}`);
            return [];
        }
        
        const modules = [];
        const files = fs.readdirSync(scriptsPath);
        
        for (const file of files) {
            const filePath = path.join(scriptsPath, file);
            const stat = fs.statSync(filePath);
            
            if (stat.isDirectory() && !file.startsWith('.') && !file.startsWith('_')) {
                const testCount = this.countScripts(filePath);
                modules.push({
                    name: file,
                    testCount,
                    path: filePath
                });
            }
        }
        
        // Sort by test count descending
        modules.sort((a, b) => b.testCount - a.testCount);
        
        return modules;
    }

    /**
     * Display modules in a formatted table
     */
    displayModules(modules) {
        console.log('\n' + '='.repeat(80));
        console.log('📦 KATALON MODULES - MIGRATION INVENTORY');
        console.log('='.repeat(80));
        console.log('');
        
        let totalTests = 0;
        
        console.log('Rank | Module Name'.padEnd(45) + ' | Tests | Priority');
        console.log('-'.repeat(80));
        
        modules.forEach((module, index) => {
            totalTests += module.testCount;
            
            // Assign priority based on test count
            let priority = '🔵 Low';
            if (module.testCount > 200) priority = '🔴 Critical';
            else if (module.testCount > 100) priority = '🟠 High';
            else if (module.testCount > 50) priority = '🟡 Medium';
            
            const rank = (index + 1).toString().padStart(4);
            const name = module.name.padEnd(40);
            const count = module.testCount.toString().padStart(5);
            
            console.log(`${rank} | ${name} | ${count} | ${priority}`);
        });
        
        console.log('-'.repeat(80));
        console.log(`TOTAL: ${modules.length} modules | ${totalTests} tests`);
        console.log('='.repeat(80));
        console.log('');
    }

    /**
     * Generate CSV export
     */
    exportCSV(modules, outputPath) {
        let csv = 'Rank,Module Name,Test Count,Scripts Path\n';
        
        modules.forEach((module, index) => {
            csv += `${index + 1},"${module.name}",${module.testCount},"${module.path}"\n`;
        });
        
        fs.writeFileSync(outputPath, csv);
        console.log(`✅ CSV exported to: ${outputPath}`);
    }

    /**
     * Generate JSON export
     */
    exportJSON(modules, outputPath) {
        const data = {
            timestamp: new Date().toISOString(),
            totalModules: modules.length,
            totalTests: modules.reduce((sum, m) => sum + m.testCount, 0),
            modules: modules.map((m, i) => ({
                rank: i + 1,
                name: m.name,
                testCount: m.testCount,
                path: m.path
            }))
        };
        
        fs.writeFileSync(outputPath, JSON.stringify(data, null, 2));
        console.log(`✅ JSON exported to: ${outputPath}`);
    }

    /**
     * Generate migration plan based on priority
     */
    generateMigrationPlan(modules) {
        console.log('\n' + '='.repeat(80));
        console.log('📋 SUGGESTED MIGRATION PLAN');
        console.log('='.repeat(80));
        console.log('');
        
        // Critical modules (>200 tests)
        const critical = modules.filter(m => m.testCount > 200);
        if (critical.length > 0) {
            console.log('🔴 CRITICAL PRIORITY (>200 tests):');
            critical.forEach((m, i) => {
                console.log(`   ${i + 1}. ${m.name} (${m.testCount} tests)`);
            });
            console.log('');
        }
        
        // High priority (100-200 tests)
        const high = modules.filter(m => m.testCount > 100 && m.testCount <= 200);
        if (high.length > 0) {
            console.log('🟠 HIGH PRIORITY (100-200 tests):');
            high.forEach((m, i) => {
                console.log(`   ${i + 1}. ${m.name} (${m.testCount} tests)`);
            });
            console.log('');
        }
        
        // Medium priority (50-100 tests)
        const medium = modules.filter(m => m.testCount > 50 && m.testCount <= 100);
        if (medium.length > 0) {
            console.log('🟡 MEDIUM PRIORITY (50-100 tests):');
            medium.forEach((m, i) => {
                console.log(`   ${i + 1}. ${m.name} (${m.testCount} tests)`);
            });
            console.log('');
        }
        
        // Low priority (<50 tests)
        const low = modules.filter(m => m.testCount <= 50);
        if (low.length > 0) {
            console.log(`🔵 LOW PRIORITY (<50 tests): ${low.length} modules`);
            console.log('');
        }
        
        console.log('='.repeat(80));
        console.log('');
    }

    /**
     * Get migration statistics
     */
    getStatistics(modules) {
        const total = modules.reduce((sum, m) => sum + m.testCount, 0);
        
        return {
            totalModules: modules.length,
            totalTests: total,
            averageTestsPerModule: Math.round(total / modules.length),
            largestModule: modules[0],
            smallestModule: modules[modules.length - 1],
            criticalModules: modules.filter(m => m.testCount > 200).length,
            highPriorityModules: modules.filter(m => m.testCount > 100 && m.testCount <= 200).length,
            mediumPriorityModules: modules.filter(m => m.testCount > 50 && m.testCount <= 100).length,
            lowPriorityModules: modules.filter(m => m.testCount <= 50).length
        };
    }

    /**
     * Display statistics
     */
    displayStatistics(stats) {
        console.log('\n' + '='.repeat(80));
        console.log('📊 MIGRATION STATISTICS');
        console.log('='.repeat(80));
        console.log(`Total Modules:             ${stats.totalModules}`);
        console.log(`Total Tests:               ${stats.totalTests}`);
        console.log(`Average Tests per Module:  ${stats.averageTestsPerModule}`);
        console.log(`Largest Module:            ${stats.largestModule.name} (${stats.largestModule.testCount} tests)`);
        console.log(`Smallest Module:           ${stats.smallestModule.name} (${stats.smallestModule.testCount} tests)`);
        console.log('');
        console.log('Priority Distribution:');
        console.log(`  🔴 Critical (>200):      ${stats.criticalModules} modules`);
        console.log(`  🟠 High (100-200):       ${stats.highPriorityModules} modules`);
        console.log(`  🟡 Medium (50-100):      ${stats.mediumPriorityModules} modules`);
        console.log(`  🔵 Low (<50):            ${stats.lowPriorityModules} modules`);
        console.log('='.repeat(80));
        console.log('');
    }
}

// CLI Usage
if (require.main === module) {
    const args = process.argv.slice(2);
    
    const lister = new ModuleLister('/Users/hasanfarooq/Desktop/alpkatalon');
    
    console.log('\n🔍 Scanning Katalon project...\n');
    const modules = lister.getAllModules();
    
    if (modules.length === 0) {
        console.error('❌ No modules found!');
        process.exit(1);
    }
    
    // Display modules
    lister.displayModules(modules);
    
    // Display statistics
    const stats = lister.getStatistics(modules);
    lister.displayStatistics(stats);
    
    // Generate migration plan
    lister.generateMigrationPlan(modules);
    
    // Export options
    if (args.includes('--export-csv')) {
        const csvPath = 'module-inventory.csv';
        lister.exportCSV(modules, csvPath);
    }
    
    if (args.includes('--export-json')) {
        const jsonPath = 'module-inventory.json';
        lister.exportJSON(modules, jsonPath);
    }
    
    console.log('💡 Usage:');
    console.log('   node listModules.js              # Display modules');
    console.log('   node listModules.js --export-csv # Export to CSV');
    console.log('   node listModules.js --export-json # Export to JSON');
    console.log('');
    console.log('📋 Next Steps:');
    console.log('   1. Review the priority distribution');
    console.log('   2. Use batchMigrate.js to migrate modules');
    console.log('   3. Start with critical/high priority modules');
    console.log('');
}

module.exports = ModuleLister;
