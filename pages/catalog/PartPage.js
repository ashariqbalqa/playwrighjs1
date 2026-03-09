const { BasePage } = require('../common/BasePage');

class PartPage extends BasePage {
    constructor(page) {
        super(page);
        
        // Navigation selectors
        this.partsTab = page.locator('a[href="#/catalog/parts"]');
        
        // Part creation selectors
        this.addPartButton = page.getByRole('button', { name: ' Part' });
        
        // Basic Information fields
        this.partNumberInput = page.getByRole('textbox', { name: 'Enter Part Number' });
        this.partNameInput = page.getByRole('textbox', { name: 'Enter Part Name' });
        this.brandInput = page.getByRole('textbox', { name: 'Brand' }).first();
        this.supplierInput = page.getByRole('textbox', { name: 'Supplier' }).first();
        
        // Supplier modal elements
        this.createSupplierButton = page.locator('#create-btn-part-create-supplier');
        this.supplierModalNameInput = page.locator('#add-new-part-create-supplier');
        this.supplierModalSaveButton = page.locator('#add-new-btn-part-create-supplier');
        
        // Pricing fields
        this.pricingMatrixDropdown = page.getByRole('textbox', { name: 'Pricing matrix' });
        this.pricingMatrixInput = page.locator("//input[@id='part-markup']");
        this.pricingMatrixChevron = page.locator("//app-auto-complete[@id='part-markup']//i[contains(@class,'fa-chevron-down')]");
        this.removePricingMatrixIcon = page.locator("//i[@class='icon fa fa-times-circle mr-4 font-gray-600 font-12 pointer ng-star-inserted']");
        this.firstPricingMatrixOption = page.locator("//li[@id='item-part-markup0']");
        this.secondPricingMatrixOption = page.locator("//li[@id='item-part-markup1']");
        this.costInput = page.getByRole('textbox', { name: 'Enter Cost' });
        this.priceInput = page.getByRole('textbox', { name: 'Enter Price' });
        this.defaultQuantityInput = page.getByRole('textbox', { name: 'Default qty' });
        this.taxToggle = page.locator('//app-switch-pill[@id="part-tax"]//span[@class="switch-slider"]');
        
        // Inventory fields
        this.markAsInventoryToggle = page.locator("//*[contains(@class,'dialog')]//*[@label='Mark as inventory']//span[@class='switch-slider']");
        this.inventoryMinimumQtyInput = page.locator("//*[contains(@class,'dialog')]//input[@id='part-qty-on-hand']");
        this.inventoryMaximumQtyInput = page.locator("//*[contains(@class,'dialog')]//input[@id='part-qty-on-order']");
        this.inventoryLocationInput = page.locator("//*[contains(@class,'dialog')]//input[@id='part-locations']");
        
        // Additional Details fields
        this.partDescriptionInput = page.getByRole('textbox', { name: 'Add Description' });
        this.internalNotesInput = page.getByRole('textbox', { name: 'Add Notes' });
        
        this.saveButton = page.locator('//button[@id="part-save-btn"]');
        this.cancelButton = page.getByRole('button', { name: 'Cancel' });
        
        // Success message selector
        this.successToastText = page.locator('[role="alert"] .p-toast-detail, [role="alert"] div:has-text("Part created")');
        
        // Search and filter selectors
        this.searchInput = page.locator('//input[@placeholder="Search part"]');
        this.filterButton = page.locator('button:has-text("Filter"), button[aria-label*="filter"]');
        this.activeFilterCheckbox = page.locator('//div[@class="filter-text .w-110 text-overflow-ellipsis"]//span[@class="ng-star-inserted"][normalize-space()="Active"]');
        this.activeOption = page.locator('//div[contains(text(),"Active")]');
        this.noResultText = page.locator('//div[@class="app-body mt-58"]//li[4]//div[1]//div[1]');
        this.partTitleInList = page.locator('//li[@id="item-0"]//div[@class="item-title-section flex-column flex-center-start text-truncate pr-2 ng-star-inserted"]');
        this.partListItem = page.locator('//li[@id="item-0"]//div[@class="item-title-section flex-column flex-center-start text-truncate pr-2 ng-star-inserted"]');
        this.firstPartInList = page.locator('//li[@id="item-0"]//div[@class="item-title-section flex-column flex-center-start text-truncate pr-2 ng-star-inserted"]');
        
        // Status toggle for active/inactive
        this.statusToggle = page.locator('//app-switch-pill[@id="part-qbo-status"]//span[@class="switch-slider"]');
        
        // Fee selectors
        this.firstFeeInput = page.locator("(//input[@placeholder='Search Fee'])[1]");
        this.secondFeeInput = page.locator("(//input[@placeholder='Search Fee'])[2]");
        this.feeDropdownFirstOption = page.locator("//li[@id='item-0']").first();
        this.feeDropdownSecondOption = page.locator("//li[@id='item-0']").last();
        this.addAnotherFeeButton = page.locator("//p[contains(normalize-space(), 'Add another fees')]");
        
        // RO Part Modal selectors
        this.partTitleInRO = page.locator("//div[@class='pl-0 autocomplete-input-wrapper form-group flex-column float-label autocomplete-disabled disabled']//div[@class='input-click-overlay ng-star-inserted']");
        this.updateAcrossApplicationCheckbox = page.locator("//label[contains(text(),'Also update part across application')]");
        this.partModalSaveButton = page.locator("(//button[contains(@class,'btn-submit') and .//span[normalize-space()='Save']])[2]");
    }

    async navigateToCatalogParts() {
        await this.navigateToCatalog();
        await this.partsTab.click();
        await this.page.waitForTimeout(1000);
    }

    async clickAddPartButton() {
        await this.addPartButton.click();
        await this.page.waitForTimeout(1000);
    }

    async fillPartDetails(partData) {
        // Basic Information
        if (partData.partNumber) {
            await this.partNumberInput.fill(partData.partNumber);
        }
        
        await this.partNameInput.fill(partData.partName);
        
        if (partData.brand) {
            // Click on brand dropdown
            await this.brandInput.click();
            await this.page.waitForTimeout(1500);
            
            // Click the first brand option
            const firstBrandOption = this.page.locator('//li[@id="item-part-brand0"]');
            await firstBrandOption.click();
            await this.page.waitForTimeout(500);
        }
        
        if (partData.supplier) {
            // Click supplier input to reveal Create Supplier button
            await this.supplierInput.click();
            await this.page.waitForTimeout(1000);
            
            // Click Create Supplier button
            await this.createSupplierButton.click();
            await this.page.waitForTimeout(1000);
            
            // Fill supplier name in modal
            await this.supplierModalNameInput.fill(partData.supplier);
            await this.page.waitForTimeout(500);
            
            // Click Save in supplier modal
            await this.supplierModalSaveButton.click();
            await this.page.waitForTimeout(1500);
        }
        
        await this.page.waitForTimeout(500);
        
        // Clear pricing matrix first to prevent auto-calculation interference
        await this.pricingMatrixDropdown.scrollIntoViewIfNeeded();
        await this.pricingMatrixDropdown.click({ force: true });
        await this.page.waitForTimeout(500);
        
        // Clear the pricing matrix by clicking the clear icon or pressing backspace
        await this.page.keyboard.press('Control+A');
        await this.page.keyboard.press('Backspace');
        await this.page.waitForTimeout(500);
        
        // Click outside to close dropdown
        await this.partNameInput.click();
        await this.page.waitForTimeout(500);
        
        // Now fill cost and price
        await this.costInput.scrollIntoViewIfNeeded();
        await this.costInput.click({ force: true });
        await this.page.waitForTimeout(500);
        await this.costInput.pressSequentially(partData.cost, { delay: 50 });
        await this.page.waitForTimeout(500);
        
        // Tab to price field or click it
        await this.priceInput.click({ force: true });
        await this.page.waitForTimeout(500);
        await this.priceInput.pressSequentially(partData.price, { delay: 50 });
        await this.page.waitForTimeout(500);
        
        if (partData.defaultQuantity) {
            await this.defaultQuantityInput.click({ force: true });
            await this.page.waitForTimeout(300);
            await this.defaultQuantityInput.clear();
            await this.page.waitForTimeout(300);
            await this.defaultQuantityInput.pressSequentially(partData.defaultQuantity, { delay: 50 });
            await this.page.waitForTimeout(500);
        }
        
        // Tax toggle
        if (partData.taxable !== undefined && partData.taxable === false) {
            await this.taxToggle.click();
            await this.page.waitForTimeout(500);
        }
        
        // Note: Fees should be added here before description/notes
        // Use addFirstFee() and addSecondFee() methods if needed
        
        // Additional Details (filled after fees if any)
        if (partData.description) {
            await this.partDescriptionInput.fill(partData.description);
        }
        
        if (partData.internalNotes) {
            await this.internalNotesInput.fill(partData.internalNotes);
        }
        
        // Handle status toggle if specified (default is active/true)
        if (partData.active !== undefined && partData.active === false) {
            await this.statusToggle.click();
            await this.page.waitForTimeout(500);
        }
    }
    
    async fillPartDetailsWithoutExtras(partData) {
        // Fill basic info, brand, supplier, pricing only (no description/notes)
        // This allows fees to be added before description/notes
        
        // Basic Information
        if (partData.partNumber) {
            await this.partNumberInput.fill(partData.partNumber);
        }
        
        await this.partNameInput.fill(partData.partName);
        
        if (partData.brand) {
            // Click on brand dropdown
            await this.brandInput.click();
            await this.page.waitForTimeout(1500);
            
            // Click the first brand option
            const firstBrandOption = this.page.locator('//li[@id="item-part-brand0"]');
            await firstBrandOption.click();
            await this.page.waitForTimeout(500);
        }
        
        if (partData.supplier) {
            // Click supplier input to reveal Create Supplier button
            await this.supplierInput.click();
            await this.page.waitForTimeout(1000);
            
            // Click Create Supplier button
            await this.createSupplierButton.click();
            await this.page.waitForTimeout(1000);
            
            // Fill supplier name in modal
            await this.supplierModalNameInput.fill(partData.supplier);
            await this.page.waitForTimeout(500);
            
            // Click Save in supplier modal
            await this.supplierModalSaveButton.click();
            await this.page.waitForTimeout(1500);
        }
        
        await this.page.waitForTimeout(500);
        
        // Clear pricing matrix first to prevent auto-calculation interference
        await this.pricingMatrixDropdown.scrollIntoViewIfNeeded();
        await this.pricingMatrixDropdown.click({ force: true });
        await this.page.waitForTimeout(500);
        
        // Clear the pricing matrix by clicking the clear icon or pressing backspace
        await this.page.keyboard.press('Control+A');
        await this.page.keyboard.press('Backspace');
        await this.page.waitForTimeout(500);
        
        // Click outside to close dropdown
        await this.partNameInput.click();
        await this.page.waitForTimeout(500);
        
        // Now fill cost and price
        await this.costInput.scrollIntoViewIfNeeded();
        await this.costInput.click({ force: true });
        await this.page.waitForTimeout(500);
        await this.costInput.pressSequentially(partData.cost, { delay: 50 });
        await this.page.waitForTimeout(500);
        
        // Tab to price field or click it
        await this.priceInput.click({ force: true });
        await this.page.waitForTimeout(500);
        await this.priceInput.pressSequentially(partData.price, { delay: 50 });
        await this.page.waitForTimeout(500);
        
        if (partData.defaultQuantity) {
            await this.defaultQuantityInput.click({ force: true });
            await this.page.waitForTimeout(300);
            await this.defaultQuantityInput.clear();
            await this.page.waitForTimeout(300);
            await this.defaultQuantityInput.pressSequentially(partData.defaultQuantity, { delay: 50 });
            await this.page.waitForTimeout(500);
        }
        
        // Tax toggle
        if (partData.taxable !== undefined && partData.taxable === false) {
            await this.taxToggle.click();
            await this.page.waitForTimeout(500);
        }
        
        // Stop here - fees should be added next, then call fillAdditionalDetails()
    }
    
    async fillAdditionalDetails(partData) {
        // Fill description, notes, and status after fees
        if (partData.description) {
            await this.partDescriptionInput.fill(partData.description);
        }
        
        if (partData.internalNotes) {
            await this.internalNotesInput.fill(partData.internalNotes);
        }
        
        // Handle status toggle if specified (default is active/true)
        if (partData.active !== undefined && partData.active === false) {
            await this.statusToggle.click();
            await this.page.waitForTimeout(500);
        }
    }

    async clickSave() {
        await this.saveButton.click();
    }
    
    async clickCancel() {
        await this.cancelButton.click();
        await this.page.waitForTimeout(500);
    }

    async verifySuccessToast() {
        const toastText = await this.getSuccessToastText();
        if (!toastText.includes('Part created')) {
            throw new Error(`Expected success message, but got: ${toastText}`);
        }
    }

    async createPart(partData) {
        await this.navigateToCatalogParts();
        await this.clickAddPartButton();
        await this.fillPartDetails(partData);
        await this.clickSave();
        await this.verifySuccessToast();
    }
    
    // Search and filter methods
    async searchPart(partName) {
        await this.searchInput.fill(partName);
        await this.page.waitForTimeout(500);
        
        // Remove last character using backspace to trigger search results
        await this.searchInput.press('Backspace');
        await this.page.waitForTimeout(2000);
    }
    
    async searchAndSelect(partName) {
        await this.searchPart(partName);
        await this.clickFirstPartInList();
    }
    
    async clickFilter() {
        await this.filterButton.click();
        await this.page.waitForTimeout(500);
    }
    
    async toggleActiveFilter() {
        // Click on Active filter to show options
        await this.activeFilterCheckbox.click();
        await this.page.waitForTimeout(500);
        
        // Click on Active option to uncheck it
        await this.activeOption.click();
        await this.page.waitForTimeout(1000);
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
    
    async getPartTitleFromList() {
        await this.partTitleInList.waitFor({ timeout: 5000, state: 'visible' });
        return await this.partTitleInList.textContent();
    }
    
    async clickFirstPartInList() {
        await this.firstPartInList.waitFor({ state: 'visible', timeout: 5000 });
        await this.firstPartInList.click();
        await this.page.waitForTimeout(1500);
    }
    
    // Update methods
    async updatePartName(additionalText) {
        const currentName = await this.partNameInput.inputValue();
        await this.partNameInput.click();
        await this.partNameInput.fill(currentName + additionalText);
        await this.page.waitForTimeout(500);
    }
    
    async selectFirstPricingMatrix() {
        // Click on the pricing matrix input to open dropdown
        await this.pricingMatrixInput.scrollIntoViewIfNeeded();
        await this.pricingMatrixInput.click({ force: true });
        await this.page.waitForTimeout(1000);
        
        // Select the first pricing matrix option
        await this.firstPricingMatrixOption.click();
        await this.page.waitForTimeout(1000);
    }
    
    async selectSecondPricingMatrix() {
        // Click on the pricing matrix input to open dropdown
        await this.pricingMatrixInput.scrollIntoViewIfNeeded();
        await this.pricingMatrixInput.click({ force: true });
        await this.page.waitForTimeout(1000);
        
        // Select the second pricing matrix option
        await this.secondPricingMatrixOption.click();
        await this.page.waitForTimeout(1000);
    }
    
    async updatePartPricing(cost, price) {
        if (cost) {
            await this.costInput.scrollIntoViewIfNeeded();
            await this.costInput.click({ force: true });
            await this.page.waitForTimeout(300);
            await this.costInput.clear();
            await this.page.waitForTimeout(300);
            await this.costInput.pressSequentially(cost, { delay: 50 });
            await this.page.waitForTimeout(500);
        }
        
        if (price) {
            await this.priceInput.click({ force: true });
            await this.page.waitForTimeout(300);
            await this.priceInput.clear();
            await this.page.waitForTimeout(300);
            await this.priceInput.pressSequentially(price, { delay: 50 });
            await this.page.waitForTimeout(500);
        }
    }
    
    async updatePartDescription(description, internalNotes) {
        if (description) {
            await this.partDescriptionInput.scrollIntoViewIfNeeded();
            await this.partDescriptionInput.click();
            await this.partDescriptionInput.clear();
            await this.partDescriptionInput.fill(description);
            await this.page.waitForTimeout(300);
        }
        
        if (internalNotes) {
            await this.internalNotesInput.scrollIntoViewIfNeeded();
            await this.internalNotesInput.click();
            await this.internalNotesInput.clear();
            await this.internalNotesInput.fill(internalNotes);
            await this.page.waitForTimeout(300);
        }
    }
    
    async getPartName() {
        return await this.partNameInput.inputValue();
    }
    
    async getPartCost() {
        return await this.costInput.inputValue();
    }
    
    async getPartPrice() {
        return await this.priceInput.inputValue();
    }
    
    async getPartDescription() {
        return await this.partDescriptionInput.inputValue();
    }
    
    async getPartInternalNotes() {
        return await this.internalNotesInput.inputValue();
    }
    
    async addFirstFee(feeName = null) {
        // Fee input appears right after cost fields
        await this.firstFeeInput.waitFor({ state: 'visible', timeout: 5000 });
        await this.firstFeeInput.click();
        await this.page.waitForTimeout(500);
        
        if (feeName) {
            // Use specific fee name from automation
            await this.firstFeeInput.fill(feeName);
            await this.page.waitForTimeout(2000);
            await this.page.keyboard.press('Backspace');
            await this.page.waitForTimeout(2000);
        } else {
            // Legacy behavior: generic search
            await this.firstFeeInput.fill('fee');
            await this.page.waitForTimeout(2000);
            await this.page.keyboard.press('Space');
            await this.page.waitForTimeout(2000);
        }
        
        // Select first fee from dropdown
        await this.feeDropdownFirstOption.click();
        await this.page.waitForTimeout(1000);
        console.log(`✓ First fee added${feeName ? ': ' + feeName : ''}`);
    }
    
    async addSecondFee(feeName = null) {
        // Click "Add another Fee" button to reveal second fee input
        await this.addAnotherFeeButton.waitFor({ state: 'visible', timeout: 5000 });
        await this.addAnotherFeeButton.click();
        await this.page.waitForTimeout(1000);
        
        // Second fee input appears after clicking the button
        await this.secondFeeInput.waitFor({ state: 'visible', timeout: 5000 });
        await this.secondFeeInput.click();
        await this.page.waitForTimeout(500);
        
        if (feeName) {
            // Use specific fee name from automation
            await this.secondFeeInput.fill(feeName);
            await this.page.waitForTimeout(2000);
            await this.page.keyboard.press('Backspace');
            await this.page.waitForTimeout(2000);
        } else {
            // Legacy behavior: generic search
            await this.secondFeeInput.fill('fee');
            await this.page.waitForTimeout(2000);
            await this.page.keyboard.press('Space');
            await this.page.waitForTimeout(2000);
        }
        
        // Select first fee from second dropdown (use last() since there are now 2 dropdowns)
        await this.feeDropdownSecondOption.click();
        await this.page.waitForTimeout(1000);
        console.log(`✓ Second fee added${feeName ? ': ' + feeName : ''}`);
    }
    
    async getFeeCount() {
        // Count filled fee inputs
        const firstFeeValue = await this.firstFeeInput.inputValue().catch(() => '');
        const secondFeeValue = await this.secondFeeInput.inputValue().catch(() => '');
        
        let count = 0;
        if (firstFeeValue && firstFeeValue.length > 0) count++;
        if (secondFeeValue && secondFeeValue.length > 0) count++;
        
        return count;
    }
    
    // Inventory methods
    async enableMarkAsInventory() {
        await this.markAsInventoryToggle.click();
        await this.page.waitForTimeout(1000);
    }
    
    async fillInventoryDetails(inventoryData) {
        if (inventoryData.minimumQty) {
            await this.inventoryMinimumQtyInput.scrollIntoViewIfNeeded();
            await this.inventoryMinimumQtyInput.click({ force: true });
            await this.page.waitForTimeout(500);
            await this.inventoryMinimumQtyInput.pressSequentially(inventoryData.minimumQty, { delay: 50 });
            await this.page.waitForTimeout(500);
        }
        
        if (inventoryData.maximumQty) {
            await this.inventoryMaximumQtyInput.scrollIntoViewIfNeeded();
            await this.inventoryMaximumQtyInput.click({ force: true });
            await this.page.waitForTimeout(500);
            await this.inventoryMaximumQtyInput.pressSequentially(inventoryData.maximumQty, { delay: 50 });
            await this.page.waitForTimeout(500);
        }
        
        if (inventoryData.location) {
            await this.inventoryLocationInput.click();
            await this.page.waitForTimeout(1500);
            
            // Select first location option
            const locationOption = this.page.locator("//li[@id='item-part-locations0']");
            await locationOption.waitFor({ state: 'visible', timeout: 5000 });
            await locationOption.click();
            await this.page.waitForTimeout(500);
        }
    }
    
    async fillPartWithInventory(partData) {
        // Basic Information
        if (partData.partNumber) {
            await this.partNumberInput.fill(partData.partNumber);
        }
        
        await this.partNameInput.fill(partData.partName);
        
        if (partData.brand) {
            await this.brandInput.click();
            await this.page.waitForTimeout(1500);
            const firstBrandOption = this.page.locator('//li[@id="item-part-brand0"]');
            await firstBrandOption.click();
            await this.page.waitForTimeout(500);
        }
        
        if (partData.supplier) {
            await this.supplierInput.click();
            await this.page.waitForTimeout(1000);
            await this.createSupplierButton.click();
            await this.page.waitForTimeout(1000);
            await this.supplierModalNameInput.fill(partData.supplier);
            await this.supplierModalSaveButton.click();
            await this.page.waitForTimeout(1500);
        }
        
        await this.page.waitForTimeout(500);
        
        // Clear pricing matrix first to prevent auto-calculation interference
        await this.pricingMatrixDropdown.scrollIntoViewIfNeeded();
        await this.pricingMatrixDropdown.click({ force: true });
        await this.page.waitForTimeout(500);
        
        // Clear the pricing matrix
        await this.page.keyboard.press('Control+A');
        await this.page.keyboard.press('Backspace');
        await this.page.waitForTimeout(500);
        
        // Click outside to close dropdown
        await this.partNameInput.click();
        await this.page.waitForTimeout(500);
        
        // Now fill cost and price
        if (partData.cost) {
            await this.costInput.scrollIntoViewIfNeeded();
            await this.costInput.click({ force: true });
            await this.page.waitForTimeout(500);
            await this.costInput.pressSequentially(partData.cost, { delay: 50 });
            await this.page.waitForTimeout(500);
        }
        
        if (partData.price) {
            await this.priceInput.click({ force: true });
            await this.page.waitForTimeout(500);
            await this.priceInput.pressSequentially(partData.price, { delay: 50 });
            await this.page.waitForTimeout(500);
        }
        
        if (partData.defaultQty) {
            await this.defaultQuantityInput.click({ force: true });
            await this.page.waitForTimeout(300);
            await this.defaultQuantityInput.clear();
            await this.page.waitForTimeout(300);
            await this.defaultQuantityInput.pressSequentially(partData.defaultQty, { delay: 50 });
            await this.page.waitForTimeout(500);
        }
        
        // Mark as Inventory
        if (partData.markAsInventory) {
            await this.enableMarkAsInventory();
            await this.fillInventoryDetails(partData);
        }
        
        // Description and Notes
        if (partData.description) {
            await this.partDescriptionInput.fill(partData.description);
        }
        
        if (partData.internalNotes) {
            await this.internalNotesInput.fill(partData.internalNotes);
        }
    }
    
    // Pricing Matrix methods
    async selectPricingMatrix(matrixName) {
        // Click the pricing matrix dropdown chevron
        await this.pricingMatrixChevron.click();
        await this.page.waitForTimeout(1000);
        
        // Select the pricing matrix by name
        const matrixOption = this.page.locator(`//li[contains(@id,'item-part-markup')]//span[normalize-space()='${matrixName}']`);
        await matrixOption.waitFor({ state: 'visible', timeout: 5000 });
        await matrixOption.click();
        await this.page.waitForTimeout(1500);
    }
    
    async clearPricingMatrix() {
        // Click the remove/clear icon
        await this.removePricingMatrixIcon.click();
        await this.page.waitForTimeout(1000);
    }
    
    async getPartPrice() {
        // Get the price value from the input field
        const priceValue = await this.priceInput.inputValue();
        // Clean non-numeric characters and convert to number
        const cleanPrice = priceValue.replace(/[^0-9.]/g, '');
        return parseFloat(cleanPrice);
    }
    
    async getPartCost() {
        // Get the cost value from the input field
        const costValue = await this.costInput.inputValue();
        // Clean non-numeric characters and convert to number
        const cleanCost = costValue.replace(/[^0-9.]/g, '');
        return parseFloat(cleanCost);
    }
    
    async fillPartWithPricingMatrix(partData) {
        // Basic Information
        if (partData.partNumber) {
            await this.partNumberInput.fill(partData.partNumber);
        }
        
        await this.partNameInput.fill(partData.partName);
        
        // Cost - DON'T clear pricing matrix, let it auto-calculate
        if (partData.cost) {
            await this.costInput.scrollIntoViewIfNeeded();
            await this.costInput.click({ force: true });
            await this.page.waitForTimeout(500);
            await this.costInput.pressSequentially(partData.cost, { delay: 50 });
            await this.page.waitForTimeout(1500); // Wait for price calculation
        }
        
        // Default Quantity (if needed)
        if (partData.defaultQty) {
            await this.defaultQuantityInput.click({ force: true });
            await this.page.waitForTimeout(300);
            await this.defaultQuantityInput.clear();
            await this.page.waitForTimeout(300);
            await this.defaultQuantityInput.pressSequentially(partData.defaultQty, { delay: 50 });
            await this.page.waitForTimeout(500);
        }
        
        // Description and Notes
        if (partData.description) {
            await this.partDescriptionInput.fill(partData.description);
        }
        
        if (partData.internalNotes) {
            await this.internalNotesInput.fill(partData.internalNotes);
        }
    }
    
    async updatePartFromRO(updateData) {
        // Update cost
        if (updateData.cost) {
            await this.costInput.click({ clickCount: 3 }); // Triple-click to select all
            await this.page.waitForTimeout(200);
            await this.page.keyboard.type(updateData.cost);
            await this.page.waitForTimeout(300);
        }
        
        // Update price
        if (updateData.price) {
            await this.priceInput.click({ clickCount: 3 }); // Triple-click to select all
            await this.page.waitForTimeout(200);
            await this.page.keyboard.type(updateData.price);
            await this.page.waitForTimeout(300);
        }
        
        // Update default quantity
        if (updateData.defaultQty) {
            await this.defaultQuantityInput.click({ clickCount: 3 }); // Triple-click to select all
            await this.page.waitForTimeout(200);
            await this.page.keyboard.type(updateData.defaultQty);
            await this.page.waitForTimeout(300);
        }
        
        // Update description
        if (updateData.description) {
            await this.partDescriptionInput.click({ clickCount: 3 }); // Triple-click to select all
            await this.page.waitForTimeout(200);
            await this.page.keyboard.type(updateData.description);
            await this.page.waitForTimeout(300);
        }
    }
    
    async clickUpdateAcrossApplication() {
        await this.updateAcrossApplicationCheckbox.click();
        await this.page.waitForTimeout(500);
    }
}

module.exports = { PartPage };
