const fs = require('fs');
const path = require('path');
const glob = require('glob');

// Mapping for page object imports
const pageImportMapping = {
  "require('../pages/LoginPage')": "require('../pages/common/LoginPage')",
  "require('../../pages/LoginPage')": "require('../../pages/common/LoginPage')",
  "require('../pages/BasePage')": "require('../pages/common/BasePage')",
  "require('../../pages/BasePage')": "require('../../pages/common/BasePage')",
  
  "require('../../pages/LaborPage')": "require('../../pages/catalog/LaborPage')",
  "require('../../pages/PartPage')": "require('../../pages/catalog/PartPage')",
  "require('../../pages/TirePage')": "require('../../pages/catalog/TirePage')",
  "require('../../pages/DiscountPage')": "require('../../pages/catalog/DiscountPage')",
  
  "require('../pages/CustomerPage')": "require('../pages/customers/CustomerPage')",
  "require('../../pages/CustomerPage')": "require('../../pages/customers/CustomerPage')",
  
  "require('../../pages/MarketingTemplatePage')": "require('../../pages/marketing/MarketingTemplatePage')",
  "require('../../pages/MarketingGroupPage')": "require('../../pages/marketing/MarketingGroupPage')",
  "require('../../pages/MarketingLeadSourcePage')": "require('../../pages/marketing/MarketingLeadSourcePage')",
  "require('../../pages/MarketingPromotionalCampaignPage')": "require('../../pages/marketing/MarketingPromotionalCampaignPage')",
  "require('../../pages/MarketingFollowupCampaignPage')": "require('../../pages/marketing/MarketingFollowupCampaignPage')",
  
  "require('../pages/ROPage')": "require('../pages/ro/ROPage')",
  "require('../../pages/ROPage')": "require('../../pages/ro/ROPage')",
  
  "require('../pages/VehiclePage')": "require('../pages/vehicles/VehiclePage')",
  "require('../../pages/VehiclePage')": "require('../../pages/vehicles/VehiclePage')"
};

// Mapping for JSONHelper paths
const jsonHelperMapping = {
  "'output/labors.json'": "'catalog/output/labors.json'",
  "'output/parts.json'": "'catalog/output/parts.json'",
  "'output/tires.json'": "'catalog/output/tires.json'",
  "'output/discounts.json'": "'catalog/output/discounts.json'",
  "'output/customers.json'": "'customers/output/customers.json'",
  "'output/marketing-templates.json'": "'marketing/output/marketing-templates.json'",
  "'output/marketing-sms-templates.json'": "'marketing/output/marketing-sms-templates.json'",
  "'output/marketing-groups.json'": "'marketing/output/marketing-groups.json'",
  "'output/marketing-leadsources.json'": "'marketing/output/marketing-leadsources.json'",
  "'output/marketing-promotional-campaigns.json'": "'marketing/output/marketing-promotional-campaigns.json'",
  "'output/marketing-followup-campaigns.json'": "'marketing/output/marketing-followup-campaigns.json'",
  "'output/campaign-validations.json'": "'marketing/output/campaign-validations.json'",
  "'output/email-validations.json'": "'marketing/output/email-validations.json'",
  "'output/ros.json'": "'ro/output/ros.json'",
  "'output/vehicles.json'": "'vehicles/output/vehicles.json'"
};

// Mapping for test data imports
const testDataMapping = {
  "test-data/scenarios/labor-scenarios.json": "test-data/catalog/scenarios/labor-scenarios.json",
  "test-data/scenarios/labor-search-scenarios.json": "test-data/catalog/scenarios/labor-search-scenarios.json",
  "test-data/scenarios/labor-update-scenarios.json": "test-data/catalog/scenarios/labor-update-scenarios.json",
  "test-data/scenarios/labor-with-fees-scenarios.json": "test-data/catalog/scenarios/labor-with-fees-scenarios.json",
  "test-data/scenarios/part-scenarios.json": "test-data/catalog/scenarios/part-scenarios.json",
  "test-data/scenarios/tire-scenarios.json": "test-data/catalog/scenarios/tire-scenarios.json",
  "test-data/scenarios/discount-scenarios.json": "test-data/catalog/scenarios/discount-scenarios.json",
  
  "test-data/output/labors.json": "test-data/catalog/output/labors.json",
  "test-data/output/parts.json": "test-data/catalog/output/parts.json",
  "test-data/output/tires.json": "test-data/catalog/output/tires.json",
  "test-data/output/discounts.json": "test-data/catalog/output/discounts.json",
  
  "test-data/scenarios/customer-scenarios.json": "test-data/customers/scenarios/customer-scenarios.json",
  "test-data/output/customers.json": "test-data/customers/output/customers.json",
  
  "test-data/scenarios/marketing-template-scenarios.json": "test-data/marketing/scenarios/marketing-template-scenarios.json",
  "test-data/scenarios/marketing-group-scenarios.json": "test-data/marketing/scenarios/marketing-group-scenarios.json",
  "test-data/scenarios/marketing-leadsource-scenarios.json": "test-data/marketing/scenarios/marketing-leadsource-scenarios.json",
  "test-data/scenarios/marketing-promotional-campaign-scenarios.json": "test-data/marketing/scenarios/marketing-promotional-campaign-scenarios.json",
  "test-data/scenarios/marketing-followup-campaign-scenarios.json": "test-data/marketing/scenarios/marketing-followup-campaign-scenarios.json",
  "test-data/output/marketing-templates.json": "test-data/marketing/output/marketing-templates.json",
  "test-data/output/marketing-sms-templates.json": "test-data/marketing/output/marketing-sms-templates.json",
  "test-data/output/marketing-groups.json": "test-data/marketing/output/marketing-groups.json",
  "test-data/output/marketing-leadsources.json": "test-data/marketing/output/marketing-leadsources.json",
  "test-data/output/marketing-promotional-campaigns.json": "test-data/marketing/output/marketing-promotional-campaigns.json",
  "test-data/output/marketing-followup-campaigns.json": "test-data/marketing/output/marketing-followup-campaigns.json",
  "test-data/output/campaign-validations.json": "test-data/marketing/output/campaign-validations.json",
  "test-data/output/email-validations.json": "test-data/marketing/output/email-validations.json",
  
  "test-data/scenarios/ro-scenarios.json": "test-data/ro/scenarios/ro-scenarios.json",
  "test-data/output/ros.json": "test-data/ro/output/ros.json",
  
  "test-data/scenarios/vehicle-scenarios.json": "test-data/vehicles/scenarios/vehicle-scenarios.json",
  "test-data/output/vehicles.json": "test-data/vehicles/output/vehicles.json"
};

function updateFile(filePath) {
  let content = fs.readFileSync(filePath, 'utf8');
  let updated = false;
  
  // Update page object imports
  for (const [oldPath, newPath] of Object.entries(pageImportMapping)) {
    if (content.includes(oldPath)) {
      content = content.replace(new RegExp(oldPath.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g'), newPath);
      updated = true;
    }
  }
  
  // Update JSONHelper paths
  for (const [oldPath, newPath] of Object.entries(jsonHelperMapping)) {
    if (content.includes(oldPath)) {
      content = content.replace(new RegExp(oldPath.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g'), newPath);
      updated = true;
    }
  }
  
  // Update test data paths
  for (const [oldPath, newPath] of Object.entries(testDataMapping)) {
    if (content.includes(oldPath)) {
      content = content.replace(new RegExp(oldPath.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g'), newPath);
      updated = true;
    }
  }
  
  if (updated) {
    fs.writeFileSync(filePath, content, 'utf8');
    console.log(`✓ Updated: ${filePath}`);
    return true;
  }
  
  return false;
}

// Update test files
console.log('Updating test files...');
const testFiles = glob.sync('tests/**/*.spec.js');
let testFilesUpdated = 0;
testFiles.forEach(file => {
  if (updateFile(file)) testFilesUpdated++;
});

// Update page object files
console.log('\nUpdating page object files...');
const pageFiles = glob.sync('pages/**/*.js');
let pageFilesUpdated = 0;
pageFiles.forEach(file => {
  if (updateFile(file)) pageFilesUpdated++;
});

// Update utility files
console.log('\nUpdating utility files...');
const utilFiles = glob.sync('utilities/**/*.js');
let utilFilesUpdated = 0;
utilFiles.forEach(file => {
  if (updateFile(file)) utilFilesUpdated++;
});

console.log(`\n✅ Import update complete!`);
console.log(`   Test files updated: ${testFilesUpdated}`);
console.log(`   Page files updated: ${pageFilesUpdated}`);
console.log(`   Utility files updated: ${utilFilesUpdated}`);
