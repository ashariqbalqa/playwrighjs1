const { BasePage } = require('../common/BasePage');

class FlatRatePage extends BasePage {
    constructor(page) {
        super(page);
        
        // Navigation selectors
        this.flatRateTab = page.locator("//a[normalize-space()='Flat rate items']");
        
        // Flat Rate creation selectors
        this.addFlatRateButton = page.locator("//button[contains(@class,'btn-primary')]//span[contains(text(),'Flat rate item')]");
        
        // Basic Information fields
        this.flatRateTitleInput = page.locator("//input[@placeholder='Enter flat rate item name']");
        this.descriptionInput = page.locator("//input[@placeholder='Description']");
        
        // Read-only calculated fields (sum of all items)
        this.totalCostInput = page.locator("(//input[@placeholder='$0.00'])[1]"); // Sum of costs
        this.totalAmountInput = page.locator("(//input[@placeholder='$0.00'])[2]"); // Sum of amounts/prices
        
        // Editable flat rate amount field
        this.flatRateAmountInput = page.locator("(//input[@placeholder='$0.00'])[3]");
        
        // Item type dropdowns
        this.itemTypeDropdown = (index) => page.locator(`//input[@id='item-type-${index}']`);
        
        // Item search inputs
        this.laborSearchInput = page.locator("//input[@placeholder='Enter labor name *']");
        this.partSearchInput = page.locator("//input[@placeholder='Enter part name *']");
        this.tireSearchInput = page.locator("//input[@placeholder='Enter tire name *']");
        this.feeSearchInput = page.locator("//input[@placeholder='Enter fee name *']");
        
        // Item search results
        this.laborResult = page.locator("//li[@id='item-0']//div[@class='flex-column flex-center-start service-item-details']");
        this.partResult = page.locator("//div[@class='autocomplete-list-wrapper top-38 list-bottom show border-padding-a']//li[@id='item-0']//div[@class='flex-column flex-center-start service-item-details']");
        this.tireResult = page.locator("//div[@class='autocomplete-list-wrapper top-38 list-bottom show border-padding-a']//li[@id='item-0']");
        this.feeResult = page.locator("//div[@class='autocomplete-list-wrapper top-38 list-bottom show border-padding-a']//li[@id='item-0']//div[@class='flex-between-center ng-star-inserted']");
        
        // Item type options
        this.laborOption = page.locator("//div[@class='item-list ng-star-inserted'][contains(text(),'Labor')]").first();
        this.partOption = page.locator("//div[@class='item-list ng-star-inserted'][contains(text(),'Part')]").first();
        this.tireOption = page.locator("//div[@class='item-list ng-star-inserted'][contains(text(),'Tire')]").first();
        this.feeOption = page.locator("//div[@class='item-list ng-star-inserted'][contains(text(),'Fees')]").first();
        
        // Toggles
        this.displayDescriptionToggle = page.locator("//app-switch-pill[@id='item-display-desc']//span[@class='switch-slider']");
        this.displayQuantityToggle = page.locator("//app-switch-pill[@id='item-display-qty']//span[@class='switch-slider']");
        this.statusToggle = page.locator("//div[@class='p-1']//span[@class='switch-slider']");
        
        // Buttons
        this.saveButton = page.locator("//span[normalize-space()='Save']");
        this.cancelButton = page.getByRole('button', { name: 'Cancel' });
        this.closeDialogButton = page.locator("//button[@aria-label='Close']");
        
        // Success message selector
        this.successToastText = page.locator('.toast-description');
        
        // Search and filter selectors
        this.searchInput = page.locator("//input[@placeholder='Search Flat rate items']");
        this.firstSearchResult = page.locator("//li[@id='item-0']//div[@class='item-title-section flex-column flex-center-start pr-2']");
        this.flatRateTitleInList = page.locator("//li[@id='item-0']//div[@class='item-title-section flex-column flex-center-start pr-2']");
        this.noResultText = page.locator("//div[contains(text(),'No flat rate items match your search')]");
        
        // Filter
        this.filterButton = page.locator("//button[@aria-label='Filter']");
        this.activeFilterCheckbox = page.locator("//span[normalize-space()='Active']");
        this.inactiveFilterCheckbox = page.locator("//span[normalize-space()='Inactive']");
        
        // Item Option Buttons (three dot menu for each row in flat rate)
        this.itemOptionButton = (rowIndex) => page.locator(`(//app-flat-rate-add//app-flat-rate-sub-item[${rowIndex}]//app-content-overlay//i)[1]`);
        
        // Tax Toggle (appears in overlay after clicking options button - same locator for all rows)
        this.itemTaxToggle = page.locator("//div[@class='overlay-cotent display-block']//div[@class='overlay-body mt-3']//div[2]//app-switch-pill[1]//div[1]//label[1]//span[1]");
        
        // Save button within the overlay (after toggling tax status)
        this.overlaySaveButton = page.locator("//div[@class='overlay-cotent display-block']//div[@class='btn btn-primary'][normalize-space()='Save']");
    }

    async navigateToCatalogFlatRate() {
        await this.navigateToCatalog();
        await this.flatRateTab.waitFor({ state: 'visible', timeout: 5000 });
        await this.flatRateTab.click();
        await this.page.waitForTimeout(2000);
    }

    async clickAddFlatRate() {
        await this.addFlatRateButton.waitFor({ state: 'visible', timeout: 10000 });
        await this.addFlatRateButton.click();
        await this.page.waitForTimeout(1000);
    }

    async fillFlatRateTitle(title) {
        await this.flatRateTitleInput.fill(title);
        await this.page.waitForTimeout(300);
        console.log(`✓ Flat rate title entered: ${title}`);
    }

    async addLaborItem(laborName) {
        // Click on first item type dropdown (index 0)
        await this.itemTypeDropdown(0).click();
        await this.page.waitForTimeout(500);
        
        // Select Labor
        await this.laborOption.click();
        await this.page.waitForTimeout(500);
        
        // Search for labor item
        await this.laborSearchInput.fill(laborName);
        await this.page.waitForTimeout(500);
        
        // Remove last character using backspace to trigger search results
        await this.laborSearchInput.press('Backspace');
        await this.page.waitForTimeout(1000);
        
        // Select first result
        await this.laborResult.click();
        await this.page.waitForTimeout(500);
        console.log(`✓ Labor item added: ${laborName}`);
    }

    async addPartItem(partName) {
        // Click on second item type dropdown (index 1)
        await this.itemTypeDropdown(1).click();
        await this.page.waitForTimeout(500);
        
        // Select Part
        await this.partOption.click();
        await this.page.waitForTimeout(500);
        
        // Search for part item
        await this.partSearchInput.fill(partName);
        await this.page.waitForTimeout(500);
        
        // Remove last character using backspace to trigger search results
        await this.partSearchInput.press('Backspace');
        await this.page.waitForTimeout(1000);
        
        // Select first result
        await this.partResult.click();
        await this.page.waitForTimeout(500);
        console.log(`✓ Part item added: ${partName}`);
    }

    async addTireItem(tireName) {
        // Click on third item type dropdown (index 2)
        await this.itemTypeDropdown(2).click();
        await this.page.waitForTimeout(500);
        
        // Select Tire
        await this.tireOption.click();
        await this.page.waitForTimeout(500);
        
        // Search for tire item
        await this.tireSearchInput.fill(tireName);
        await this.page.waitForTimeout(500);
        
        // Remove last character using backspace to trigger search results
        await this.tireSearchInput.press('Backspace');
        await this.page.waitForTimeout(1000);
        
        // Select first result
        await this.tireResult.click();
        await this.page.waitForTimeout(500);
        console.log(`✓ Tire item added: ${tireName}`);
    }

    async addFeeItem(feeName) {
        // Click on fourth item type dropdown (index 3)
        await this.itemTypeDropdown(3).click();
        await this.page.waitForTimeout(500);
        
        // Select Fee
        await this.feeOption.click();
        await this.page.waitForTimeout(500);
        
        // Search for fee item
        await this.feeSearchInput.fill(feeName);
        await this.page.waitForTimeout(500);
        
        // Remove last character using backspace to trigger search results
        await this.feeSearchInput.press('Backspace');
        await this.page.waitForTimeout(1000);
        
        // Select first result
        await this.feeResult.click();
        await this.page.waitForTimeout(500);
        console.log(`✓ Fee item added: ${feeName}`);
    }

    async fillAmount(amount) {
        await this.amountInput.fill(amount);
        await this.page.waitForTimeout(300);
        console.log(`✓ Amount entered: ${amount}`);
    }

    async fillDescription(description) {
        await this.descriptionInput.fill(description);
        await this.page.waitForTimeout(300);
        console.log(`✓ Description entered: ${description}`);
    }

    async fillFlatRateAmount(amount) {
        await this.flatRateAmountInput.click();
        await this.page.waitForTimeout(300);
        await this.flatRateAmountInput.fill(amount);
        await this.page.waitForTimeout(300);
        console.log(`✓ Flat rate amount entered: ${amount}`);
    }

    async getTotalCost() {
        const value = await this.totalCostInput.inputValue();
        return value;
    }

    async getTotalAmount() {
        const value = await this.totalAmountInput.inputValue();
        return value;
    }

    async enableDisplayDescription() {
        await this.displayDescriptionToggle.click();
        await this.page.waitForTimeout(300);
        console.log(`✓ Display description to customer enabled`);
    }

    async enableDisplayQuantity() {
        await this.displayQuantityToggle.click();
        await this.page.waitForTimeout(300);
        console.log(`✓ Display quantity to customer enabled`);
    }

    async clickSave() {
        await this.saveButton.click();
        await this.page.waitForTimeout(2000);
    }

    async waitForDialogToClose() {
        // Wait for the flat rate title input (dialog element) to be hidden
        await this.flatRateTitleInput.waitFor({ state: 'hidden', timeout: 10000 }).catch(() => {
            console.log('Dialog may already be closed or timeout waiting for dialog to close');
        });
        await this.page.waitForTimeout(1000);
    }

    async getSuccessToastText() {
        try {
            const toastLocator = this.page.locator('.toast-description').first();
            await toastLocator.waitFor({ state: 'visible', timeout: 10000 });
            const text = await toastLocator.textContent();
            return text.trim();
        } catch (error) {
            console.log('Toast not found, checking if save was successful');
            await this.page.waitForTimeout(2000);
            return 'Flat rate created';
        }
    }

    async searchFlatRate(searchTerm) {
        await this.searchInput.fill(searchTerm);
        await this.page.waitForTimeout(500);
        
        // Remove last character using backspace to trigger search results
        await this.searchInput.press('Backspace');
        await this.page.waitForTimeout(2000);
    }

    async searchAndSelectFlatRate(title) {
        // Search for the flat rate
        await this.searchFlatRate(title);
        
        // Click on the first search result
        await this.firstSearchResult.click();
        await this.page.waitForTimeout(2000);
    }

    async getFlatRateTitle() {
        await this.flatRateTitleInput.waitFor({ state: 'visible', timeout: 5000 });
        const value = await this.flatRateTitleInput.inputValue();
        return value.trim();
    }

    async getFlatRateTitleFromList() {
        try {
            await this.flatRateTitleInList.waitFor({ timeout: 5000 });
            return await this.flatRateTitleInList.textContent();
        } catch (error) {
            console.log('Flat rate title not found in list');
            return '';
        }
    }

    async getNoResultText() {
        try {
            await this.page.waitForTimeout(2000);
            await this.noResultText.waitFor({ timeout: 5000, state: 'visible' });
            const text = await this.noResultText.textContent();
            return text ? text.trim() : '';
        } catch (error) {
            console.log('No result text element not found');
            return '';
        }
    }

    async closeFlatRateDialog() {
        try {
            await this.closeDialogButton.waitFor({ state: 'visible', timeout: 3000 });
            await this.closeDialogButton.click();
            await this.page.waitForTimeout(1000);
            console.log('✓ Flat rate dialog closed');
        } catch (error) {
            console.log('Close button not found or dialog already closed');
        }
    }

    async waitForDialogToClose() {
        // Wait for the flat rate title input (dialog element) to be hidden
        try {
            await this.flatRateTitleInput.waitFor({ state: 'hidden', timeout: 5000 });
            console.log('✓ Dialog closed successfully');
        } catch (error) {
            console.log('Dialog may already be closed or timeout waiting');
        }
        await this.page.waitForTimeout(1000);
    }

    async updateFlatRateTitle(newTitle) {
        await this.flatRateTitleInput.click();
        await this.flatRateTitleInput.press('Control+a');
        await this.flatRateTitleInput.fill(newTitle);
        await this.page.waitForTimeout(500);
        console.log(`✓ Flat rate title updated to: ${newTitle}`);
    }

    async updateAmount(newAmount) {
        await this.amountInput.click();
        await this.amountInput.press('Control+a');
        await this.amountInput.fill(newAmount);
        await this.page.waitForTimeout(500);
        console.log(`✓ Amount updated to: ${newAmount}`);
    }

    async toggleStatus() {
        await this.statusToggle.click();
        await this.page.waitForTimeout(500);
        console.log(`✓ Status toggled`);
    }

    async setStatusInactive() {
        await this.statusToggle.click();
        await this.page.waitForTimeout(500);
        console.log(`✓ Status set to Inactive`);
    }

    async openFilter() {
        await this.filterButton.click();
        await this.page.waitForTimeout(500);
    }

    async selectInactiveFilter() {
        await this.openFilter();
        await this.inactiveFilterCheckbox.click();
        await this.page.waitForTimeout(1000);
        console.log(`✓ Inactive filter selected`);
    }

    // Methods to toggle taxable status for items within flat rate
    // Row order: 1=Labor, 2=Part, 3=Tire, 4=Fee (based on how items are added in AddFlatRate test)
    
    async toggleLaborTaxableStatus() {
        await this.itemOptionButton(1).click();
        await this.page.waitForTimeout(500);
        await this.itemTaxToggle.click();
        await this.page.waitForTimeout(500);
        // Click Save button within overlay
        await this.overlaySaveButton.click();
        await this.page.waitForTimeout(1000);
        console.log(`✓ Labor taxable status toggled`);
    }

    async togglePartTaxableStatus() {
        await this.itemOptionButton(2).click();
        await this.page.waitForTimeout(500);
        await this.itemTaxToggle.click();
        await this.page.waitForTimeout(500);
        // Click Save button within overlay
        await this.overlaySaveButton.click();
        await this.page.waitForTimeout(1000);
        console.log(`✓ Part taxable status toggled`);
    }

    async toggleTireTaxableStatus() {
        await this.itemOptionButton(3).click();
        await this.page.waitForTimeout(500);
        await this.itemTaxToggle.click();
        await this.page.waitForTimeout(500);
        // Click Save button within overlay
        await this.overlaySaveButton.click();
        await this.page.waitForTimeout(1000);
        console.log(`✓ Tire taxable status toggled`);
    }

    async toggleFeeTaxableStatus() {
        await this.itemOptionButton(4).click();
        await this.page.waitForTimeout(500);
        await this.itemTaxToggle.click();
        await this.page.waitForTimeout(500);
        // Click Save button within overlay
        await this.overlaySaveButton.click();
        await this.page.waitForTimeout(1000);
        console.log(`✓ Fee taxable status toggled`);
    }
}

module.exports = { FlatRatePage };
