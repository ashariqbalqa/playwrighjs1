const { BasePage } = require('../common/BasePage');

class CannedServicePage extends BasePage {
    constructor(page) {
        super(page);
        
        // Navigation selectors
        this.cannedServicesTab = page.locator("//a[@href='#/catalog/services']");
        
        // Canned Service creation selectors
        this.addCannedServiceButton = page.locator("//button[contains(@class,'btn-primary')]//span[contains(text(),'Canned')]");
        
        // Basic Information fields
        this.cannedServiceTitleInput = page.locator("//input[@placeholder='Enter canned service name']");
        
        // Category selectors
        this.categoryInput = page.locator("//input[@placeholder='Select category']");
        this.createNewCategoryButton = page.locator("//div[contains(text(),'Create new category')]");
        this.addNewCategoryInput = page.locator("//input[@placeholder='Enter category name *']");
        this.categorySaveButton = page.locator("//div[@class='category-modal-footer']//div[contains(text(),'Save')]");
        
        // Item type dropdowns - dynamically indexed
        this.itemTypeDropdown = (index) => page.locator(`//input[@id='item-type-${index}']`);
        
        // Item type options in dropdown
        this.partOption = page.locator("//div[@class='item-list ng-star-inserted'][contains(text(),'Part')]");
        this.laborOption = page.locator("//div[@class='item-list ng-star-inserted'][contains(text(),'Labor')]");
        this.tireOption = page.locator("//div[@class='item-list ng-star-inserted'][contains(text(),'Tire')]");
        this.flatRateOption = page.locator("//div[@class='item-list ng-star-inserted'][contains(text(),'Flat rate')]");
        this.feeOption = page.locator("//li[@id='item-item-type-44']//div[@class='item-list ng-star-inserted'][normalize-space()='Fees']");
        
        // Item search inputs - using placeholder text patterns
        this.partSearchInput = page.locator("//input[@placeholder='Enter part name *']");
        this.laborSearchInput = page.locator("//input[@placeholder='Enter labor name *']");
        this.tireSearchInput = page.locator("//input[@placeholder='Enter tire name *']");
        this.flatRateSearchInput = page.locator("//input[@placeholder='Enter flat rate name *']");
        this.feeSearchInput = page.locator("//input[@placeholder='Enter fee name *']");
        
        // Item search results - first result in the autocomplete list
        this.firstSearchResult = page.locator("//ul[@class='autocomplete-list ng-star-inserted list-border']//li[@id='item-0']");
        this.partResult = page.locator("//ul[@class='autocomplete-list ng-star-inserted list-border']//li[@id='item-0']");
        this.laborResult = page.locator("//ul[@class='autocomplete-list ng-star-inserted list-border']//li[@id='item-0']");
        this.tireResult = page.locator("//ul[@class='autocomplete-list ng-star-inserted list-border']//li[@id='item-0']");
        this.flatRateResult = page.locator("//ul[@class='autocomplete-list ng-star-inserted list-border']//li[@id='item-0']");
        this.feeResult = page.locator("//ul[@class='autocomplete-list ng-star-inserted list-border']//li[@id='item-0']");
        
        // Buttons
        this.saveButton = page.locator("//span[normalize-space()='Save']");
        this.cancelButton = page.getByRole('button', { name: 'Cancel' });
        this.closeDialogButton = page.locator("//button[@aria-label='Close']");
        
        // Success/Error message selectors
        this.successToastText = page.locator('.toast-description');
        this.toastTitle = page.locator('.toast-title');
        
        // Search and filter selectors
        this.searchInput = page.locator("//input[@placeholder='Search canned service']");
        this.firstCannedServiceInList = page.locator("//li[@id='item-0']//div[@class='data-box w-100 pl-2']");
        this.cannedServiceTitleInList = page.locator("//li[@id='item-0']//div[@class='data-box w-100 pl-2']");
        this.noResultText = page.locator("//div[contains(text(),'No result match')]").first();
        
        // Filter
        this.filterButton = page.locator("//button[@aria-label='Filter']");
        this.activeFilterCheckbox = page.locator("//span[normalize-space()='Active']");
        this.inactiveFilterCheckbox = page.locator("//span[normalize-space()='Inactive']");
        
        // Status toggle
        this.statusToggle = page.locator("//div[@class='p-0 pl-2']//span[@class='switch-slider']");
    }

    /**
     * Navigate to Catalog > Canned Services
     */
    async navigateToCatalogCannedServices() {
        await this.navigateToCatalog();
        await this.cannedServicesTab.waitFor({ state: 'visible', timeout: 5000 });
        await this.cannedServicesTab.click();
        await this.page.waitForTimeout(2000);
        console.log('✓ Navigated to Canned Services');
    }

    /**
     * Click Add Canned Service button
     */
    async clickAddCannedService() {
        await this.addCannedServiceButton.waitFor({ state: 'visible', timeout: 10000 });
        await this.addCannedServiceButton.click();
        await this.page.waitForTimeout(1000);
        console.log('✓ Clicked Add Canned Service button');
    }

    /**
     * Fill canned service title/name
     */
    async fillCannedServiceTitle(title) {
        await this.cannedServiceTitleInput.fill(title);
        await this.page.waitForTimeout(300);
        console.log(`✓ Canned Service name entered: ${title}`);
    }

    /**
     * Get canned service title from input field
     */
    async getCannedServiceTitle() {
        return await this.cannedServiceTitleInput.inputValue();
    }

    /**
     * Create a new category
     */
    async createNewCategory(categoryName) {
        await this.categoryInput.click();
        await this.page.waitForTimeout(500);
        
        await this.createNewCategoryButton.waitFor({ state: 'visible', timeout: 5000 });
        await this.createNewCategoryButton.click();
        await this.page.waitForTimeout(500);
        
        await this.addNewCategoryInput.fill(categoryName);
        await this.page.waitForTimeout(300);
        
        await this.categorySaveButton.click();
        await this.page.waitForTimeout(1000);
        console.log(`✓ Category created: ${categoryName}`);
    }

    /**
     * Select an existing category
     */
    async selectCategory(categoryName) {
        await this.categoryInput.click();
        await this.page.waitForTimeout(500);
        
        const categoryOption = this.page.locator(`//div[@class='item-list ng-star-inserted'][contains(text(),'${categoryName}')]`).first();
        await categoryOption.click();
        await this.page.waitForTimeout(500);
        console.log(`✓ Category selected: ${categoryName}`);
    }

    /**
     * Add a Part item to canned service
     * @param {string} partName - Name of the part to add
     * @param {number} itemIndex - Index of the item slot (0-based)
     */
    async addPartItem(partName, itemIndex = 0) {
        console.log(`  Adding Part: ${partName} at index ${itemIndex}`);
        
        // Click on item type dropdown
        await this.itemTypeDropdown(itemIndex).click();
        await this.page.waitForTimeout(500);
        
        // Select Part option
        await this.partOption.last().waitFor({ state: 'visible', timeout: 5000 });
        await this.partOption.last().click();
        await this.page.waitForTimeout(500);
        
        // Search for part
        await this.partSearchInput.last().fill(partName);
        await this.page.waitForTimeout(500);
        
        // Remove last character using backspace to trigger search results
        await this.partSearchInput.last().press('Backspace');
        await this.page.waitForTimeout(1500);
        
        // Click on the first search result
        await this.partResult.last().waitFor({ state: 'visible', timeout: 5000 });
        await this.partResult.last().click();
        await this.page.waitForTimeout(1000);
        
        console.log(`✓ Part item added: ${partName}`);
    }

    /**
     * Add a Labor item to canned service
     * @param {string} laborName - Name of the labor to add
     * @param {number} itemIndex - Index of the item slot (0-based)
     */
    async addLaborItem(laborName, itemIndex = 1) {
        console.log(`  Adding Labor: ${laborName} at index ${itemIndex}`);
        
        // Click on item type dropdown
        await this.itemTypeDropdown(itemIndex).click();
        await this.page.waitForTimeout(500);
        
        // Select Labor option
        await this.laborOption.last().waitFor({ state: 'visible', timeout: 5000 });
        await this.laborOption.last().click();
        await this.page.waitForTimeout(500);
        
        // Search for labor
        await this.laborSearchInput.last().fill(laborName);
        await this.page.waitForTimeout(500);
        
        // Remove last character using backspace to trigger search results
        await this.laborSearchInput.last().press('Backspace');
        await this.page.waitForTimeout(1500);
        
        // Click on the first search result
        await this.laborResult.last().waitFor({ state: 'visible', timeout: 5000 });
        await this.laborResult.last().click();
        await this.page.waitForTimeout(1000);
        
        console.log(`✓ Labor item added: ${laborName}`);
    }

    /**
     * Add a Tire item to canned service
     * @param {string} tireName - Name of the tire to add
     * @param {number} itemIndex - Index of the item slot (0-based)
     */
    async addTireItem(tireName, itemIndex = 2) {
        console.log(`  Adding Tire: ${tireName} at index ${itemIndex}`);
        
        // Click on item type dropdown
        await this.itemTypeDropdown(itemIndex).click();
        await this.page.waitForTimeout(500);
        
        // Select Tire option
        await this.tireOption.last().waitFor({ state: 'visible', timeout: 5000 });
        await this.tireOption.last().click();
        await this.page.waitForTimeout(500);
        
        // Search for tire
        await this.tireSearchInput.last().fill(tireName);
        await this.page.waitForTimeout(500);
        
        // Remove last character using backspace to trigger search results
        await this.tireSearchInput.last().press('Backspace');
        await this.page.waitForTimeout(1500);
        
        // Click on the first search result
        await this.tireResult.last().waitFor({ state: 'visible', timeout: 5000 });
        await this.tireResult.last().click();
        await this.page.waitForTimeout(1000);
        
        console.log(`✓ Tire item added: ${tireName}`);
    }

    /**
     * Add a Flat Rate item to canned service
     * @param {string} flatRateName - Name of the flat rate to add
     * @param {number} itemIndex - Index of the item slot (0-based)
     */
    async addFlatRateItem(flatRateName, itemIndex = 3) {
        console.log(`  Adding Flat Rate: ${flatRateName} at index ${itemIndex}`);
        
        // Click on item type dropdown
        await this.itemTypeDropdown(itemIndex).click();
        await this.page.waitForTimeout(500);
        
        // Select Flat Rate option
        await this.flatRateOption.last().waitFor({ state: 'visible', timeout: 5000 });
        await this.flatRateOption.last().click();
        await this.page.waitForTimeout(500);
        
        // Search for flat rate
        await this.flatRateSearchInput.last().fill(flatRateName);
        await this.page.waitForTimeout(500);
        
        // Remove last character using backspace to trigger search results
        await this.flatRateSearchInput.last().press('Backspace');
        await this.page.waitForTimeout(1500);
        
        // Click on the first search result
        await this.flatRateResult.last().waitFor({ state: 'visible', timeout: 5000 });
        await this.flatRateResult.last().click();
        await this.page.waitForTimeout(1000);
        
        console.log(`✓ Flat Rate item added: ${flatRateName}`);
    }

    /**
     * Add a Fee item to canned service
     * @param {string} feeName - Name of the fee to add
     * @param {number} itemIndex - Index of the item slot (0-based)
     */
    async addFeeItem(feeName, itemIndex = 4) {
        console.log(`  Adding Fee: ${feeName} at index ${itemIndex}`);
        
        // Click on item type dropdown
        await this.itemTypeDropdown(itemIndex).click();
        await this.page.waitForTimeout(500);
        
        // Select Fee option
        await this.feeOption.last().waitFor({ state: 'visible', timeout: 5000 });
        await this.feeOption.last().click();
        await this.page.waitForTimeout(500);
        
        // Search for fee
        await this.feeSearchInput.last().fill(feeName);
        await this.page.waitForTimeout(500);
        
        // Remove last character using backspace to trigger search results
        await this.feeSearchInput.last().press('Backspace');
        await this.page.waitForTimeout(1500);
        
        // Click on the first search result
        await this.feeResult.last().waitFor({ state: 'visible', timeout: 5000 });
        await this.feeResult.last().click();
        await this.page.waitForTimeout(1000);
        
        console.log(`✓ Fee item added: ${feeName}`);
    }

    /**
     * Click Save button
     */
    async clickSave() {
        await this.saveButton.click();
        await this.page.waitForTimeout(2000);
    }

    /**
     * Click Cancel button
     */
    async clickCancel() {
        await this.cancelButton.click();
        await this.page.waitForTimeout(1000);
    }

    /**
     * Get success toast message text
     */
    async getSuccessToastText() {
        await this.successToastText.waitFor({ state: 'visible', timeout: 10000 });
        return await this.successToastText.textContent();
    }

    /**
     * Get toast title text
     */
    async getToastTitle() {
        await this.toastTitle.waitFor({ state: 'visible', timeout: 10000 });
        return await this.toastTitle.textContent();
    }

    /**
     * Search for a canned service
     */
    async searchCannedService(serviceName) {
        await this.searchInput.fill(serviceName);
        await this.page.waitForTimeout(500);
        
        // Remove last character using backspace to trigger search results
        await this.searchInput.press('Backspace');
        await this.page.waitForTimeout(1500);
        
        console.log(`✓ Searched for canned service: ${serviceName}`);
    }

    /**
     * Get canned service title from list
     */
    async getCannedServiceTitleFromList() {
        const title = await this.cannedServiceTitleInList.textContent();
        return title.trim();
    }

    /**
     * Get no result text
     */
    async getNoResultText() {
        return await this.noResultText.textContent();
    }

    /**
     * Click on first canned service in search results
     */
    async clickFirstCannedServiceInList() {
        await this.firstCannedServiceInList.click();
        await this.page.waitForTimeout(2000);
    }

    /**
     * Toggle active filter
     */
    async toggleActiveFilter() {
        await this.filterButton.click();
        await this.page.waitForTimeout(500);
        await this.activeFilterCheckbox.click();
        await this.page.waitForTimeout(1000);
    }

    /**
     * Click filter button
     */
    async clickFilterButton() {
        await this.filterButton.click();
        await this.page.waitForTimeout(500);
        console.log('✓ Filter button clicked');
    }

    /**
     * Click inactive filter checkbox
     */
    async clickInactiveFilter() {
        await this.inactiveFilterCheckbox.click();
        await this.page.waitForTimeout(1000);
        console.log('✓ Inactive filter applied');
    }

    /**
     * Toggle status (Active/Inactive)
     */
    async toggleStatus() {
        await this.statusToggle.scrollIntoViewIfNeeded();
        await this.page.waitForTimeout(300);
        await this.statusToggle.click();
        await this.page.waitForTimeout(500);
        console.log('✓ Status toggle clicked');
    }

    /**
     * Set status to inactive
     */
    async setStatusInactive() {
        await this.toggleStatus();
        console.log('✓ Status set to Inactive');
    }

    /**
     * Get item details from a specific row
     * @param {number} rowIndex - Zero-based row index (1-based for XPath indexing)
     */
    async getItemDetails(rowIndex) {
        const xpathIndex = rowIndex + 1; // Convert to 1-based for XPath indexing
        
        let description, taxable, price, qtyHours, subtotal;
        
        // Special case for Fee row (index 4, which is row 5)
        if (rowIndex === 4) {
            description = await this.page.locator(`//textarea[@id='VIT4']`).inputValue();
            taxable = await this.page.locator(`//div[5]//app-canned-service-item[1]//div[1]//div[4]//app-dropdown[1]//div[1]//div[1]//div[1]//div[1]//div[1]//span[1]`).textContent();
            price = await this.page.locator(`//div[5]//app-canned-service-item[1]//div[1]//div[5]//app-input[1]//div[1]//div[1]//input[1]`).inputValue();
            qtyHours = await this.page.locator(`//div[5]//app-canned-service-item[1]//div[1]//div[6]//app-input[1]//div[1]//div[1]//input[1]`).inputValue();
            subtotal = await this.page.locator(`//div[5]//app-canned-service-item[1]//div[1]//div[7]//app-input[1]//div[1]//div[1]//input[1]`).inputValue();
        } else {
            // Use indexed pattern for rows 1-4
            description = await this.page.locator(`(//div[@class='table']//app-canned-service-item//div[@class='item description']//textarea)[${xpathIndex}]`).inputValue();
            taxable = await this.page.locator(`(//div[@class='table']//app-canned-service-item//span[@class='selected-value-span'])[${xpathIndex}]`).textContent();
            price = await this.page.locator(`(//div[@class='table']//app-canned-service-item//div[5]//app-input//input)[${xpathIndex}]`).inputValue();
            qtyHours = await this.page.locator(`(//div[@class='table']//app-canned-service-item//div[6]//app-input//input)[${xpathIndex}]`).inputValue();
            subtotal = await this.page.locator(`(//div[@class='table']//app-canned-service-item//div[7]//app-input//input)[${xpathIndex}]`).inputValue();
        }
        
        return {
            rowIndex,
            description,
            taxable: taxable.trim(),
            price,
            qtyHours,
            subtotal
        };
    }

    /**
     * Get all item details from the canned service table
     * @param {number} totalItems - Total number of items added
     * @returns {Array} Array of item details
     */
    async getAllItemDetails(totalItems) {
        const allItems = [];
        
        for (let i = 0; i < totalItems; i++) {
            const details = await this.getItemDetails(i);
            allItems.push(details);
        }
        
        return allItems;
    }

    /**
     * Print all item details from the canned service table
     * @param {number} totalItems - Total number of items added
     */
    async printAllItemDetails(totalItems) {
        console.log('\n📊 CANNED SERVICE ITEM DETAILS:');
        console.log('='.repeat(80));
        
        const allItems = await this.getAllItemDetails(totalItems);
        
        for (const details of allItems) {
            console.log(`\n🔹 Row ${details.rowIndex + 1}:`);
            console.log(`   Description: ${details.description}`);
            console.log(`   Taxable: ${details.taxable}`);
            console.log(`   Price: $${details.price}`);
            console.log(`   Qty/Hours: ${details.qtyHours}`);
            console.log(`   Subtotal: $${details.subtotal}`);
        }
        
        console.log('\n' + '='.repeat(80));
        
        return allItems;
    }
}

module.exports = { CannedServicePage };
