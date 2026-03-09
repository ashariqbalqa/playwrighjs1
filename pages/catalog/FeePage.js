const { BasePage } = require('../common/BasePage');

class FeePage extends BasePage {
    constructor(page) {
        super(page);
        
        // Navigation selectors
        this.feesTab = page.locator('a[href="#/catalog/fees"]');
        
        // Fee creation selectors
        this.addFeeButton = page.getByRole('button', { name: ' Fees' });
        
        // Basic Information fields
        this.feeNameInput = page.getByRole('textbox', { name: 'Fees name*' });
        
        // Fee type selectors
        this.fixedDollarFeeButton = page.locator('//div[contains(text(),"Fixed dollar fee")]//preceding-sibling::div[@class="radio-circle"]');
        this.percentageBasedFeeButton = page.locator("//span[contains(text(),'Percentage based fee')]");
        
        // Pricing fields - Fixed Dollar Fee
        this.costInput = page.getByRole('textbox', { name: 'Cost*' });
        this.priceInput = page.getByRole('textbox', { name: 'Price*' });
        this.defaultQuantityInput = page.getByRole('textbox', { name: 'Default qty*' });
        
        // Pricing fields - Percentage Based Fee
        this.percentageCostInput = page.locator("//input[@id='fee-cost']");
        this.percentagePriceInput = page.locator("//input[@id='fee-price']");
        
        // Total fee cost and price (displayed when items are associated with percentage fees)
        this.totalFeeCost = page.locator("//input[@id='total-fee-cost']");
        this.totalFeePrice = page.locator("//input[@id='total-fee-price']");
        
        // Additional Details fields
        this.feeDescriptionInput = page.getByRole('textbox', { name: 'Fees description' });
        this.internalNotesInput = page.getByRole('textbox', { name: 'Internal notes' });
        
        // Toggles - using specific XPath locators
        this.taxableToggle = page.locator("//app-switch-pill[@id='fee-taxable']//span[@class='switch-slider']");
        this.activeToggle = page.locator("//app-switch-pill[@id='fee-status']//span[@class='switch-slider']");
        this.passthroughToggle = page.locator("//app-switch-pill[@id='passthrough-tax-with-fees']//span[@class='switch-slider']");
        
        // Item association elements
        this.associateItemsToggle = page.locator("//app-switch-pill[@id='associate-items-with-fees']//span[@class='switch-slider']");
        this.itemSearchInput = page.locator("//input[@placeholder='Select item from catalog']");
        this.firstItemSearchResult = page.locator("//li[@id='item-0']//div[@class='m-0 text-truncate search-price-cost width-100p text-right']");
        this.associatedItemBox = page.locator("//div[contains(@class, 'associated-item')]");
        
        // Search elements
        this.searchInput = page.locator("//input[@placeholder='Search fees']");
        this.firstSearchResult = page.locator("(//p[@class='m-0 text-truncate search-title ng-star-inserted'])[1]");
        
        // Filter elements
        this.filterButton = page.locator('button:has-text("Filter"), button[aria-label*="filter"]');
        this.activeFilterCheckbox = page.locator('//div[@class="filter-text .w-110 text-overflow-ellipsis"]//span[@class="ng-star-inserted"][normalize-space()="Active"]');
        this.removeActiveFilterButton = page.locator("//i[@class='fal fa-times ng-star-inserted']");
        this.noResultText = page.locator('//div[@class="app-body mt-58"]//li[4]//div[1]//div[1]');
        this.feeTitleInList = page.locator('//span[@class="text-truncate font-12 highlighted-title"]').first();
        
        // Buttons
        this.saveButton = page.getByRole('button', { name: 'Save' });
        this.cancelButton = page.getByRole('button', { name: 'Cancel' });
        
        // Success message selector
        this.successToastText = page.locator('[role="alert"] .p-toast-detail, [role="alert"] div');
    }

    async navigateToCatalogFees() {
        await this.navigateToCatalog();
        await this.feesTab.click();
        await this.page.waitForURL(/.*#\/catalog\/fees/);
        await this.page.waitForTimeout(2000);
    }

    async clickAddFeeButton() {
        await this.addFeeButton.click();
        await this.page.waitForTimeout(1000);
    }

    async fillFeeDetails(feeData) {
        // Fee name
        await this.feeNameInput.fill(feeData.feeName);
        await this.page.waitForTimeout(300);
        
        // Select fee type (default is fixed dollar fee)
        if (feeData.feeType === 'percentage') {
            await this.percentageBasedFeeButton.click();
            await this.page.waitForTimeout(500);
            
            // Fill percentage-based pricing fields
            await this.percentageCostInput.click();
            await this.percentageCostInput.fill(feeData.cost);
            await this.page.waitForTimeout(300);
            
            await this.percentagePriceInput.click();
            await this.percentagePriceInput.fill(feeData.price);
            await this.page.waitForTimeout(300);
        } else {
            // Fixed dollar fee (default)
            // Pricing
            await this.costInput.click();
            await this.costInput.fill(feeData.cost);
            await this.page.waitForTimeout(300);
            
            await this.priceInput.click();
            await this.priceInput.fill(feeData.price);
            await this.page.waitForTimeout(300);
            
            await this.defaultQuantityInput.click();
            await this.defaultQuantityInput.clear();
            await this.defaultQuantityInput.fill(feeData.defaultQuantity);
            await this.page.waitForTimeout(300);
        }
        
        // Handle toggles based on data
        // Note: Default states are - Taxable: ON, Passthrough: OFF, Active: ON
        await this.handleToggle(this.taxableToggle, feeData.taxable, 'Taxable', true);
        await this.handleToggle(this.passthroughToggle, feeData.passthrough, 'Passthrough', false);
        await this.handleToggle(this.activeToggle, feeData.active, 'Active', true);
        
        // Additional Details
        if (feeData.description) {
            await this.feeDescriptionInput.fill(feeData.description);
        }
        
        if (feeData.internalNotes) {
            await this.internalNotesInput.fill(feeData.internalNotes);
        }
        
        // Handle item association if specified
        if (feeData.associateItem) {
            await this.associateItemWithFee(feeData.associateItem, feeData.feeType);
        }
    }

    /**
     * Helper method to handle toggle switches
     * @param {Locator} toggleLocator - The toggle element locator
     * @param {boolean} desiredState - The desired state (true = ON, false = OFF)
     * @param {string} toggleName - Name for logging
     * @param {boolean} defaultState - The default state of the toggle (true = ON by default, false = OFF by default)
     */
    async handleToggle(toggleLocator, desiredState, toggleName, defaultState = false) {
        if (desiredState === undefined) {
            return; // Skip if not specified
        }

        try {
            console.log(`  ${toggleName} toggle - default: ${defaultState ? 'ON' : 'OFF'}, desired: ${desiredState ? 'ON' : 'OFF'}`);

            // Only click if desired state is different from default state
            if (defaultState !== desiredState) {
                // Scroll page down to ensure toggle section is visible
                await this.page.evaluate(() => window.scrollBy(0, 200));
                await this.page.waitForTimeout(500);
                
                // Wait for toggle to be available with longer timeout
                await toggleLocator.waitFor({ state: 'visible', timeout: 10000 });
                await toggleLocator.scrollIntoViewIfNeeded({ timeout: 5000 });
                await this.page.waitForTimeout(500);
                
                // Click the toggle
                await toggleLocator.click({ timeout: 5000, force: true });
                await this.page.waitForTimeout(800);
                console.log(`  ✓ ${toggleName} toggle clicked to set to: ${desiredState ? 'ON' : 'OFF'}`);
            } else {
                console.log(`  ✓ ${toggleName} toggle already in desired state (no click needed)`);
            }
        } catch (error) {
            console.log(`  ⚠️ Could not handle ${toggleName} toggle: ${error.message}`);
            // Don't throw error, just log and continue
        }
    }

    async clickSave() {
        await this.saveButton.click();
    }

    async verifySuccessToast() {
        await this.page.waitForTimeout(2000);
        const toastText = await this.getSuccessToastText();
        return toastText;
    }

    async createFee(feeData) {
        await this.navigateToCatalogFees();
        await this.clickAddFeeButton();
        await this.fillFeeDetails(feeData);
        await this.clickSave();
        const successMessage = await this.verifySuccessToast();
        return successMessage;
    }

    /**
     * Search for a fee by name on the listing page
     * Uses backspace approach to remove last character for better search triggering
     * @param {string} feeName - The fee name to search for
     */
    async searchFee(feeName) {
        await this.searchInput.waitFor({ state: 'visible', timeout: 10000 });
        await this.searchInput.clear();
        await this.searchInput.fill(feeName);
        await this.page.waitForTimeout(500);
        
        // Remove last character with backspace to trigger search properly
        await this.searchInput.press('Backspace');
        await this.page.waitForTimeout(2000);
    }

    /**
     * Search and select the first matching fee
     * @param {string} feeName - The fee name to search for
     */
    async searchAndSelectFee(feeName) {
        await this.searchFee(feeName);
        await this.firstSearchResult.waitFor({ state: 'visible', timeout: 10000 });
        await this.firstSearchResult.click();
        await this.page.waitForTimeout(1000);
    }

    /**
     * Get first search result title (for verifying search worked)
     * @returns {Promise<string>} The search result title text
     */
    async getFirstSearchResultTitle() {
        try {
            await this.page.waitForTimeout(1000);
            await this.firstSearchResult.waitFor({ timeout: 10000, state: 'visible' });
            const text = await this.firstSearchResult.textContent();
            return text ? text.trim() : '';
        } catch (error) {
            console.log(`⚠️ Could not get search result: ${error.message}`);
            return '';
        }
    }

    /**
     * Check if a toggle is ON or OFF
     * @param {Locator} toggleLocator - The toggle element locator
     * @param {string} toggleName - Name for debugging
     * @returns {Promise<boolean>} - true if ON, false if OFF
     */
    async isToggleOn(toggleLocator, toggleName = 'Toggle') {
        try {
            await this.page.waitForTimeout(500);
            await toggleLocator.scrollIntoViewIfNeeded({ timeout: 5000 });
            
            // Get the app-switch-pill element (grandparent)
            const switchPill = toggleLocator.locator('../..');
            
            // Get all attributes to debug
            const role = await switchPill.getAttribute('role');
            const ariaPressed = await switchPill.getAttribute('aria-pressed');
            const ariaChecked = await switchPill.getAttribute('aria-checked');
            const dataState = await switchPill.getAttribute('data-state');
            const classes = await switchPill.getAttribute('class');
            
            console.log(`  [DEBUG] ${toggleName} - role: ${role}, aria-pressed: ${ariaPressed}, aria-checked: ${ariaChecked}, data-state: ${dataState}, classes: ${classes}`);
            
            // Try different attributes
            if (ariaChecked !== null) {
                return ariaChecked === 'true';
            } else if (ariaPressed !== null) {
                return ariaPressed === 'true';
            } else if (dataState !== null) {
                return dataState === 'checked' || dataState === 'on';
            } else if (classes && classes.includes('checked')) {
                return true;
            }
            
            return false;
        } catch (error) {
            console.log(`  ⚠️ Could not check ${toggleName} state: ${error.message}`);
            return null;
        }
    }

    /**
     * Check if an item is associated with the fee
     * @param {string} itemName - The item name to check for
     * @returns {Promise<boolean>} - true if item is associated
     */
    async isItemAssociated(itemName) {
        try {
            await this.page.waitForTimeout(1000);
            const pageText = await this.page.textContent('body');
            return pageText.includes(itemName);
        } catch (error) {
            console.log(`  ⚠️ Could not check associated item: ${error.message}`);
            return false;
        }
    }

    /**
     * Associate an item (labor/part/tire) with the fee
     * @param {Object} itemData - Object containing itemName to associate
     */
    async associateItemWithFee(itemData, feeType = 'fixed') {
        try {
            console.log(`  Associating item: ${itemData.itemName}`);
            
            // Only turn on toggle for fixed dollar fees (percentage fees have direct search)
            if (feeType !== 'percentage') {
                await this.page.evaluate(() => window.scrollBy(0, 200));
                await this.page.waitForTimeout(500);
                
                await this.associateItemsToggle.waitFor({ state: 'visible', timeout: 10000 });
                await this.associateItemsToggle.scrollIntoViewIfNeeded({ timeout: 5000 });
                await this.page.waitForTimeout(500);
                
                await this.associateItemsToggle.click({ timeout: 5000, force: true });
                await this.page.waitForTimeout(1000);
                console.log(`  ✓ Associate items toggle enabled`);
            } else {
                console.log(`  ✓ Percentage-based fee - direct search available`);
            }
            
            // Search for the item (using backspace approach for faster results)
            await this.itemSearchInput.waitFor({ state: 'visible', timeout: 10000 });
            await this.itemSearchInput.fill(itemData.itemName);
            await this.page.waitForTimeout(500);
            
            // Remove last character with backspace to trigger search
            await this.itemSearchInput.press('Backspace');
            await this.page.waitForTimeout(1000);
            console.log(`  ✓ Searching for item: ${itemData.itemName}`);
            
            // Select first search result
            await this.firstItemSearchResult.waitFor({ state: 'visible', timeout: 10000 });
            await this.firstItemSearchResult.click();
            await this.page.waitForTimeout(1000);
            console.log(`  ✓ Item selected from search results`);
            
            // Verify associated item box appears with correct name
            await this.page.waitForTimeout(1000);
            const associatedItemText = await this.page.textContent('body');
            if (associatedItemText.includes(itemData.itemName)) {
                console.log(`  ✓ Item association verified: ${itemData.itemName}`);
            } else {
                console.log(`  ⚠️ Could not verify associated item name`);
            }
        } catch (error) {
            console.log(`  ⚠️ Could not associate item: ${error.message}`);
            // Don't throw error, just log and continue
        }
    }

    /**
     * Update fee name
     * @param {string} newName - New fee name
     */
    async updateFeeName(newName) {
        await this.feeNameInput.waitFor({ state: 'visible', timeout: 10000 });
        await this.feeNameInput.clear();
        await this.feeNameInput.fill(newName);
        await this.page.waitForTimeout(500);
    }

    /**
     * Update fee cost
     * @param {string} newCost - New cost value
     */
    async updateCost(newCost) {
        await this.costInput.waitFor({ state: 'visible', timeout: 10000 });
        await this.costInput.clear();
        await this.costInput.fill(newCost);
        await this.page.waitForTimeout(500);
    }

    /**
     * Update fee price
     * @param {string} newPrice - New price value
     */
    async updatePrice(newPrice) {
        await this.priceInput.waitFor({ state: 'visible', timeout: 10000 });
        await this.priceInput.clear();
        await this.priceInput.fill(newPrice);
        await this.page.waitForTimeout(500);
    }

    /**
     * Update default quantity
     * @param {string} newQuantity - New quantity value
     */
    async updateDefaultQuantity(newQuantity) {
        await this.defaultQuantityInput.waitFor({ state: 'visible', timeout: 10000 });
        await this.defaultQuantityInput.clear();
        await this.defaultQuantityInput.fill(newQuantity);
        await this.page.waitForTimeout(500);
    }

    /**
     * Update percentage-based fee cost
     * @param {string} newCost - New percentage cost value
     */
    async updatePercentageCost(newCost) {
        await this.percentageCostInput.waitFor({ state: 'visible', timeout: 10000 });
        await this.percentageCostInput.clear();
        await this.percentageCostInput.fill(newCost);
        await this.page.waitForTimeout(500);
    }

    /**
     * Update percentage-based fee price
     * @param {string} newPrice - New percentage price value
     */
    async updatePercentagePrice(newPrice) {
        await this.percentagePriceInput.waitFor({ state: 'visible', timeout: 10000 });
        await this.percentagePriceInput.clear();
        await this.percentagePriceInput.fill(newPrice);
        await this.page.waitForTimeout(500);
    }

    /**
     * Update description
     * @param {string} newDescription - New description text
     */
    async updateDescription(newDescription) {
        await this.feeDescriptionInput.clear();
        await this.feeDescriptionInput.fill(newDescription);
        await this.page.waitForTimeout(500);
    }

    /**
     * Update internal notes
     * @param {string} newNotes - New internal notes text
     */
    async updateInternalNotes(newNotes) {
        await this.internalNotesInput.clear();
        await this.internalNotesInput.fill(newNotes);
        await this.page.waitForTimeout(500);
    }

    /**
     * Toggle a specific toggle switch
     * @param {Locator} toggleLocator - The toggle to click
     * @param {string} toggleName - Name for logging
     */
    async toggleSwitch(toggleLocator, toggleName) {
        try {
            await this.page.evaluate(() => window.scrollBy(0, 200));
            await this.page.waitForTimeout(500);
            
            await toggleLocator.waitFor({ state: 'visible', timeout: 10000 });
            await toggleLocator.scrollIntoViewIfNeeded({ timeout: 5000 });
            await this.page.waitForTimeout(500);
            
            await toggleLocator.click({ timeout: 5000, force: true });
            await this.page.waitForTimeout(800);
            console.log(`  ✓ ${toggleName} toggle clicked`);
        } catch (error) {
            console.log(`  ⚠️ Could not toggle ${toggleName}: ${error.message}`);
        }
    }

    /**
     * Update item association - removes existing and adds new item
     * @param {string} newItemName - Name of the new item to associate
     */
    async updateItemAssociation(newItemName) {
        try {
            await this.page.evaluate(() => window.scrollBy(0, 200));
            await this.page.waitForTimeout(500);
            
            // Remove existing associated item
            const removeButton = this.page.locator("//div[@class='p-tabview-panels']//div[2]//div[1]//div[1]//span[1]//i[1]");
            
            try {
                await removeButton.waitFor({ state: 'visible', timeout: 5000 });
                await removeButton.click();
                await this.page.waitForTimeout(1500);
                console.log(`  ✓ Removed existing associated item`);
            } catch (error) {
                console.log(`  ℹ️ No existing association to remove`);
            }
            
            // After removing, toggle stays ON - search for new item directly
            await this.page.waitForTimeout(1000);
            
            // Search and add new item
            await this.itemSearchInput.waitFor({ state: 'visible', timeout: 15000 });
            await this.itemSearchInput.clear();
            await this.itemSearchInput.fill(newItemName);
            await this.page.waitForTimeout(500);
            
            // Remove last character with backspace to trigger search
            await this.itemSearchInput.press('Backspace');
            await this.page.waitForTimeout(1000);
            
            // Select first search result
            await this.firstItemSearchResult.waitFor({ state: 'visible', timeout: 10000 });
            await this.firstItemSearchResult.click();
            await this.page.waitForTimeout(1000);
            console.log(`  ✓ New item selected: ${newItemName}`);
            
        } catch (error) {
            console.log(`  ⚠️ Could not update item association: ${error.message}`);
        }
    }

    /**
     * Click filter button
     */
    async clickFilter() {
        try {
            await this.filterButton.waitFor({ state: 'visible', timeout: 15000 });
            await this.filterButton.click();
            await this.page.waitForTimeout(1000);
        } catch (error) {
            console.log(`⚠️ Error clicking filter button: ${error.message}`);
            throw error;
        }
    }

    /**
     * Toggle active filter checkbox
     */
    async toggleActiveFilter() {
        try {
            await this.activeFilterCheckbox.waitFor({ state: 'visible', timeout: 10000 });
            await this.activeFilterCheckbox.click();
            await this.page.waitForTimeout(2000);
        } catch (error) {
            console.log(`⚠️ Error toggling active filter: ${error.message}`);
            throw error;
        }
    }

    /**
     * Remove active filter by clicking X button
     */
    async removeActiveFilter() {
        await this.removeActiveFilterButton.waitFor({ state: 'visible', timeout: 10000 });
        await this.removeActiveFilterButton.click();
        await this.page.waitForTimeout(2000);
    }

    /**
     * Get no result text
     * @returns {Promise<string>} The no result message
     */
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

    /**
     * Get fee title from list
     * @returns {Promise<string>} The fee title from list
     */
    async getFeeTitleFromList() {
        try {
            await this.page.waitForTimeout(2000);
            await this.feeTitleInList.waitFor({ timeout: 10000, state: 'visible' });
            const text = await this.feeTitleInList.textContent();
            return text ? text.trim() : '';
        } catch (error) {
            console.log(`⚠️ Could not get fee title: ${error.message}`);
            return '';
        }
    }
}

module.exports = { FeePage };
