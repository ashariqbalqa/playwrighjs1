const { BasePage } = require('../common/BasePage');

class TirePage extends BasePage {
    constructor(page) {
        super(page);
        
        // Navigation selectors
        this.tiresTab = page.locator('a[href="#/catalog/tire"]');
        
        // Tire creation selectors
        this.addTireButton = page.getByRole('button', { name: ' Tire' });
        
        // Basic Information fields
        this.partNumberInput = page.getByRole('textbox', { name: 'Enter part number' });
        this.brandInput = page.getByRole('textbox', { name: 'Brand' });
        this.modelInput = page.getByRole('textbox', { name: 'Enter model' });
        this.widthInput = page.getByRole('textbox', { name: 'Enter width' });
        this.aspectRatioInput = page.getByRole('textbox', { name: 'Enter profile' });
        this.rimDiameterInput = page.getByRole('textbox', { name: 'Enter size' });
        this.tireDisplayNameInput = page.getByRole('textbox', { name: 'Enter tire name (EN)' });
        
        // Pricing fields
        this.costInput = page.getByRole('textbox', { name: 'Enter cost' });
        this.priceInput = page.getByRole('textbox', { name: 'Enter price' });
        this.defaultQuantityInput = page.getByRole('textbox', { name: 'Enter Default Quantity' });
        
        // Brand dropdown option
        this.firstBrandOption = page.locator("//div[@class='tag-item flex-between-center ng-star-inserted']//div//span[contains(text(),'ACCELERA')]");
        
        // Settings
        this.taxToggle = page.locator("//app-switch-pill[@label='Taxable']//span[@class='switch-slider']");
        this.statusToggle = page.locator("(//app-switch-pill//span[contains(@class,'switch-slider')])[3]");
        
        // Fee selectors
        this.firstFeeInput = page.locator("//input[@id='tire-supplier']").first();
        this.secondFeeInput = page.locator("(//input[@id='tire-supplier'])[2]");
        this.feeDropdownFirstOption = page.locator("//li[@id='item-tire-supplier0']");
        this.feeDropdownSecondOption = page.locator("//div[@class='autocomplete-list-wrapper list-bottom show border-padding-a']//li[@id='item-tire-supplier0']");
        this.addAnotherFeeButton = page.locator("//button[@class='p-element btn add-fee-btn']");
        
        // Additional Details fields
        this.partDescriptionInput = page.getByRole('textbox', { name: 'Enter part description' }).first();
        this.internalNotesInput = page.getByRole('textbox', { name: 'Enter internal notes' });
        
        // Mark as Inventory selectors
        this.markAsInventoryToggle = page.locator("//app-switch-pill[@label='Mark as inventory']//span[@class='switch-slider']");
        this.inventorySupplierInput = page.locator("//input[@placeholder='Select supplier']");
        this.createSupplierButton = page.locator("//button[normalize-space()='+ Create']");
        this.supplierModalNameInput = page.locator("//input[@id='supplier-name']");
        this.supplierModalSaveButton = page.locator("//button[normalize-space()='Save']");
        this.inventoryMinimumQtyInput = page.locator("//input[@id='tire-qty-on-restock-']");
        this.inventoryMaximumQtyInput = page.locator("//input[@id='tire-qty-on-maxQuantity']");
        this.inventoryLocationInput = page.locator("//input[@id='tire-locations-']");
        this.fetRateInput = page.locator("//input[@id='tire-fet-rate']");
        this.tireCategoryInput = page.locator("//input[@id='standard-category']");
        this.tireTypeInput = page.locator("//input[@id='tire-type']");
        this.partDescriptionEnTextarea = page.locator("//textarea[@id='Vtie-save-dialog'][1]");
        this.partDescriptionFrTextarea = page.locator("//textarea[@id='Vtie-save-dialog'][2]");
        
        this.saveButton = page.locator("//span[normalize-space()='Save']");
        
        // Pricing Matrix selectors
        this.pricingMatrixInput = page.locator("//input[@id='tire-pricing']");
        this.removePricingMatrixIcon = page.locator("//i[@class='icon fa fa-times-circle mr-4 font-gray-600 font-12 pointer ng-star-inserted']");
        this.firstPricingMatrixOption = page.locator("//li[@id='item-tire-pricing0']");
        this.secondPricingMatrixOption = page.locator("//li[@id='item-tire-pricing1']");
        
        // Search selectors
        this.searchInput = page.locator('//input[@placeholder="Search tire"]');
        this.firstTireInList = page.locator('//li[@id="item-0"]');
        this.tireTitleInList = page.locator('//li[@id="item-0"]');
        this.noResultText = page.locator('text=No tire match your search');
        this.filterButton = page.locator('button:has-text("Filter"), button[aria-label*="filter"]');
        this.activeFilterCheckbox = page.locator('//div[@class="filter-text .w-110 text-overflow-ellipsis"]//span[@class="ng-star-inserted"][normalize-space()="Active"]');
        this.activeOption = page.locator('//div[contains(text(),\'Active\')]');
        
        // RO Tire Modal selectors
        this.tireNameInputRO = page.locator("//input[@placeholder='Enter tire name*']");
        this.tireTitleInRO = page.locator("//div[@class='pl-0 autocomplete-input-wrapper form-group flex-column float-label autocomplete-disabled disabled']//div[@class='input-click-overlay ng-star-inserted']");
        this.updateAcrossApplicationCheckbox = page.locator("//label[contains(text(),'Also update tire across application')]");
        this.tireModalSaveButton = page.locator("//button[@class='p-element btn btn-primary btn-submit']//span[contains(text(),'Save')]");
    }

    async navigateToCatalogTires() {
        await this.navigateToCatalog();
        await this.tiresTab.click();
        await this.page.waitForTimeout(1000);
    }

    async clickAddTireButton() {
        await this.addTireButton.click();
        await this.page.waitForTimeout(2000);
        // Wait for form to be visible
        await this.partNumberInput.waitFor({ state: 'visible', timeout: 10000 });
        await this.page.waitForTimeout(500);
    }

    async fillTireDetails(tireData) {
        // Basic Information
        if (tireData.partNumber) {
            await this.partNumberInput.fill(tireData.partNumber);
            await this.page.waitForTimeout(300);
        }
        
        if (tireData.brand) {
            // Click on brand dropdown
            await this.brandInput.click();
            await this.page.waitForTimeout(1500);
            
            // Click the first brand option (ACCELERA)
            await this.firstBrandOption.click();
            await this.page.waitForTimeout(1000);
        }
        
        if (tireData.model) {
            await this.modelInput.fill(tireData.model);
            await this.page.waitForTimeout(500);
        }
        
        // Tire Size
        if (tireData.width) {
            await this.widthInput.fill(tireData.width);
            await this.page.waitForTimeout(300);
        }
        
        if (tireData.aspectRatio) {
            await this.aspectRatioInput.fill(tireData.aspectRatio);
            await this.page.waitForTimeout(300);
        }
        
        if (tireData.rimDiameter) {
            await this.rimDiameterInput.fill(tireData.rimDiameter);
            await this.page.waitForTimeout(500);
        }
        
        // Tire Display Name is auto-populated from Brand + Model + Width + Aspect Ratio + Rim Diameter
        // Wait for auto-population to complete
        await this.page.waitForTimeout(1000);
        
        // Pricing
        if (tireData.cost) {
            await this.costInput.waitFor({ state: 'visible', timeout: 10000 });
            await this.costInput.scrollIntoViewIfNeeded();
            await this.page.waitForTimeout(500);
            await this.costInput.click({ force: true });
            await this.page.waitForTimeout(300);
            await this.costInput.fill(tireData.cost);
            await this.page.waitForTimeout(300);
        }
        
        if (tireData.price) {
            await this.priceInput.click({ force: true });
            await this.page.waitForTimeout(300);
            await this.priceInput.fill(tireData.price);
            await this.page.waitForTimeout(300);
        }
        
        if (tireData.defaultQuantity) {
            await this.defaultQuantityInput.click({ force: true });
            await this.page.waitForTimeout(300);
            await this.defaultQuantityInput.clear();
            await this.page.waitForTimeout(300);
            await this.defaultQuantityInput.fill(tireData.defaultQuantity);
            await this.page.waitForTimeout(300);
        }
        
        // Tax toggle - only click if we want to turn tax OFF
        if (tireData.taxable !== undefined && tireData.taxable === false) {
            await this.taxToggle.scrollIntoViewIfNeeded();
            await this.taxToggle.click({ force: true });
            await this.page.waitForTimeout(500);
        }
        
        // Status toggle - only click if we want to set status to INACTIVE
        if (tireData.active !== undefined && tireData.active === false) {
            await this.statusToggle.scrollIntoViewIfNeeded();
            await this.page.waitForTimeout(500);
            await this.statusToggle.click({ force: true });
            await this.page.waitForTimeout(1000);
        }
        
        // Additional Details
        if (tireData.description) {
            await this.partDescriptionInput.scrollIntoViewIfNeeded();
            await this.partDescriptionInput.fill(tireData.description);
            await this.page.waitForTimeout(300);
        }
        
        if (tireData.internalNotes) {
            await this.internalNotesInput.fill(tireData.internalNotes);
            await this.page.waitForTimeout(300);
        }
    }

    async clickSave() {
        await this.saveButton.scrollIntoViewIfNeeded();
        await this.saveButton.click();
    }

    async verifySuccessToast() {
        const toastText = await this.getSuccessToastText();
        if (!toastText.includes('Tire created')) {
            throw new Error(`Expected success message, but got: ${toastText}`);
        }
    }

    async createTire(tireData) {
        await this.navigateToCatalogTires();
        await this.clickAddTireButton();
        await this.fillTireDetails(tireData);
        await this.clickSave();
        await this.verifySuccessToast();
    }

    async fillTireDetailsWithoutExtras(tireData) {
        // Fill basic info, brand, pricing only (no description/notes)
        // This allows fees to be added before description/notes
        
        // Basic Information
        if (tireData.partNumber) {
            await this.partNumberInput.fill(tireData.partNumber);
            await this.page.waitForTimeout(300);
        }
        
        if (tireData.brand) {
            await this.brandInput.click();
            await this.page.waitForTimeout(1000);
            await this.firstBrandOption.click();
            await this.page.waitForTimeout(500);
        }
        
        if (tireData.model) {
            await this.modelInput.fill(tireData.model);
            await this.page.waitForTimeout(300);
        }
        
        if (tireData.width) {
            await this.widthInput.fill(tireData.width);
            await this.page.waitForTimeout(300);
        }
        
        if (tireData.aspectRatio) {
            await this.aspectRatioInput.fill(tireData.aspectRatio);
            await this.page.waitForTimeout(300);
        }
        
        if (tireData.rimDiameter) {
            await this.rimDiameterInput.fill(tireData.rimDiameter);
            await this.page.waitForTimeout(300);
        }
        
        // Pricing
        if (tireData.cost) {
            await this.costInput.click({ force: true });
            await this.page.waitForTimeout(300);
            await this.costInput.fill(tireData.cost);
            await this.page.waitForTimeout(300);
        }
        
        if (tireData.price) {
            await this.priceInput.click({ force: true });
            await this.page.waitForTimeout(300);
            await this.priceInput.fill(tireData.price);
            await this.page.waitForTimeout(300);
        }
        
        if (tireData.defaultQuantity) {
            await this.defaultQuantityInput.click({ force: true });
            await this.page.waitForTimeout(300);
            await this.defaultQuantityInput.clear();
            await this.page.waitForTimeout(300);
            await this.defaultQuantityInput.fill(tireData.defaultQuantity);
            await this.page.waitForTimeout(300);
        }
        
        // Tax toggle
        if (tireData.taxable !== undefined && tireData.taxable === false) {
            await this.taxToggle.scrollIntoViewIfNeeded();
            await this.taxToggle.click({ force: true });
            await this.page.waitForTimeout(500);
        }
        
        // Stop here - fees should be added next, then call fillAdditionalDetails()
    }

    async fillAdditionalDetails(tireData) {
        // Fill description, notes, and status after fees
        if (tireData.description) {
            await this.partDescriptionInput.scrollIntoViewIfNeeded();
            await this.partDescriptionInput.fill(tireData.description);
            await this.page.waitForTimeout(300);
        }
        
        if (tireData.internalNotes) {
            await this.internalNotesInput.fill(tireData.internalNotes);
            await this.page.waitForTimeout(300);
        }
        
        // Handle status toggle if specified (default is active/true)
        if (tireData.active !== undefined && tireData.active === false) {
            await this.statusToggle.scrollIntoViewIfNeeded();
            await this.statusToggle.click({ force: true });
            await this.page.waitForTimeout(500);
        }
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
        
        // Select first fee from second dropdown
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

    // Search methods
    async searchTire(tireName) {
        await this.searchInput.click();
        await this.page.waitForTimeout(500);
        await this.searchInput.clear();
        await this.page.waitForTimeout(500);
        await this.searchInput.fill(tireName);
        await this.page.waitForTimeout(2000);
        
        // Remove last character using backspace to trigger search results
        await this.searchInput.press('Backspace');
        await this.page.waitForTimeout(5000);
    }
    
    async searchAndSelect(tireName) {
        await this.searchTire(tireName);
        await this.clickFirstTireInList();
    }
    
    async clickFirstTireInList() {
        await this.firstTireInList.waitFor({ state: 'visible', timeout: 10000 });
        await this.page.waitForTimeout(500);
        await this.firstTireInList.click();
        await this.page.waitForTimeout(2000);
    }
    
    async getTireTitleFromList() {
        await this.tireTitleInList.waitFor({ timeout: 5000, state: 'visible' });
        return await this.tireTitleInList.textContent();
    }
    
    async getNoResultText() {
        try {
            // Wait for network to settle after search
            await this.page.waitForLoadState('networkidle');
            await this.page.waitForTimeout(3000);
            
            // Wait for the text to be visible (after loader finishes)
            await this.noResultText.waitFor({ timeout: 10000, state: 'visible' });
            await this.page.waitForTimeout(500);
            
            const text = await this.noResultText.textContent();
            return text ? text.trim() : '';
        } catch (error) {
            // Try one more time with a direct query
            const directText = await this.page.textContent('text=No tire match your search').catch(() => '');
            if (directText) {
                return directText.trim();
            }
            return '';
        }
    }

    // Update methods
    async updateTireModel(additionalText) {
        const currentModel = await this.modelInput.inputValue();
        await this.modelInput.click();
        await this.modelInput.fill(currentModel + additionalText);
        await this.page.waitForTimeout(500);
    }
    
    async updateTirePricing(cost, price) {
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
    
    async updateTireDescription(description, internalNotes) {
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
    
    async getTireModel() {
        return await this.modelInput.inputValue();
    }
    
    async getTireCost() {
        return await this.costInput.inputValue();
    }
    
    async getTirePrice() {
        return await this.priceInput.inputValue();
    }
    
    // Filter methods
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
    
    // Pricing Matrix methods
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
    
    async selectPricingMatrix(matrixName, index = 0) {
        // Ensure input is ready and visible
        await this.pricingMatrixInput.waitFor({ state: 'visible', timeout: 5000 });
        await this.pricingMatrixInput.scrollIntoViewIfNeeded();
        await this.page.waitForTimeout(500);
        
        // Click the pricing matrix input to open dropdown
        await this.pricingMatrixInput.click({ force: true });
        await this.page.waitForTimeout(2000);
        
        // Select the pricing matrix by index using exact locator pattern
        const matrixOption = this.page.locator(`//li[@id='item-tire-pricing${index}']//div[@class='tag-item flex-between-center ng-star-inserted']`);
        await matrixOption.waitFor({ state: 'visible', timeout: 10000 });
        await matrixOption.click({ force: true });
        await this.page.waitForTimeout(1500);
    }
    
    async clearPricingMatrix() {
        // Wait for the icon to be visible and scroll to it
        await this.removePricingMatrixIcon.waitFor({ state: 'visible', timeout: 5000 });
        await this.removePricingMatrixIcon.scrollIntoViewIfNeeded();
        await this.page.waitForTimeout(500);
        await this.removePricingMatrixIcon.click({ force: true });
        await this.page.waitForTimeout(1500);
    }
    
    async getTirePrice() {
        // Get the price value from the input field
        const priceValue = await this.priceInput.inputValue();
        // Clean non-numeric characters and convert to number
        const cleanPrice = priceValue.replace(/[^0-9.]/g, '');
        return parseFloat(cleanPrice);
    }
    
    async getTireCost() {
        // Get the cost value from the input field
        const costValue = await this.costInput.inputValue();
        // Clean non-numeric characters and convert to number
        const cleanCost = costValue.replace(/[^0-9.]/g, '');
        return parseFloat(cleanCost);
    }
    
    async fillTireWithPricingMatrix(tireData) {
        // Basic Information
        if (tireData.partNumber) {
            await this.partNumberInput.fill(tireData.partNumber);
            await this.page.waitForTimeout(300);
        }
        
        if (tireData.brand) {
            await this.brandInput.click();
            await this.page.waitForTimeout(1500);
            await this.firstBrandOption.click();
            await this.page.waitForTimeout(1000);
        }
        
        if (tireData.model) {
            await this.modelInput.fill(tireData.model);
            await this.page.waitForTimeout(500);
        }
        
        // Tire Size
        if (tireData.width) {
            await this.widthInput.fill(tireData.width);
            await this.page.waitForTimeout(300);
        }
        
        if (tireData.aspectRatio) {
            await this.aspectRatioInput.fill(tireData.aspectRatio);
            await this.page.waitForTimeout(300);
        }
        
        if (tireData.rimDiameter) {
            await this.rimDiameterInput.fill(tireData.rimDiameter);
            await this.page.waitForTimeout(500);
        }
        
        // Wait for auto-population of display name
        await this.page.waitForTimeout(1000);
        
        // Cost - DON'T clear pricing matrix, let it auto-calculate
        if (tireData.cost) {
            await this.costInput.scrollIntoViewIfNeeded();
            await this.costInput.click({ force: true });
            await this.page.waitForTimeout(500);
            await this.costInput.pressSequentially(tireData.cost, { delay: 50 });
            await this.page.waitForTimeout(1500); // Wait for price calculation
            
            // Wait for pricing matrix input to be visible (appears after cost)
            await this.pricingMatrixInput.waitFor({ state: 'visible', timeout: 5000 });
            await this.page.waitForTimeout(500);
        }
        
        // Default Quantity (if needed)
        if (tireData.defaultQuantity) {
            await this.defaultQuantityInput.click({ force: true });
            await this.page.waitForTimeout(300);
            await this.defaultQuantityInput.clear();
            await this.page.waitForTimeout(300);
            await this.defaultQuantityInput.pressSequentially(tireData.defaultQuantity, { delay: 50 });
            await this.page.waitForTimeout(500);
        }
        
        // Description and Notes
        if (tireData.description) {
            await this.partDescriptionInput.scrollIntoViewIfNeeded();
            await this.partDescriptionInput.fill(tireData.description);
            await this.page.waitForTimeout(300);
        }
        
        if (tireData.internalNotes) {
            await this.internalNotesInput.fill(tireData.internalNotes);
            await this.page.waitForTimeout(300);
        }
    }
    
    // Mark as Inventory methods
    async enableMarkAsInventory() {
        await this.markAsInventoryToggle.waitFor({ state: 'visible', timeout: 10000 });
        await this.markAsInventoryToggle.scrollIntoViewIfNeeded();
        await this.page.waitForTimeout(500);
        await this.markAsInventoryToggle.click({ force: true });
        await this.page.waitForTimeout(1500);
    }
    
    async fillInventoryDetails(inventoryData) {
        // Select supplier (first available supplier from the list)
        if (inventoryData.supplier) {
            await this.inventorySupplierInput.scrollIntoViewIfNeeded();
            await this.inventorySupplierInput.click();
            await this.page.waitForTimeout(2000);
            
            // Select the first supplier from the dropdown list
            const firstSupplierOption = this.page.locator("//li[@id='item-tire-supplier0']//div[@class='tag-item flex-between-center ng-star-inserted']");
            await firstSupplierOption.waitFor({ state: 'visible', timeout: 10000 });
            await firstSupplierOption.click();
            await this.page.waitForTimeout(1000);
        }
        
        // Minimum Quantity Level
        if (inventoryData.minimumQty) {
            await this.inventoryMinimumQtyInput.scrollIntoViewIfNeeded();
            await this.inventoryMinimumQtyInput.click({ force: true });
            await this.page.waitForTimeout(500);
            await this.inventoryMinimumQtyInput.fill(inventoryData.minimumQty);
            await this.page.waitForTimeout(500);
        }
        
        // Maximum Quantity Level
        if (inventoryData.maximumQty) {
            await this.inventoryMaximumQtyInput.scrollIntoViewIfNeeded();
            await this.inventoryMaximumQtyInput.click({ force: true });
            await this.page.waitForTimeout(500);
            await this.inventoryMaximumQtyInput.fill(inventoryData.maximumQty);
            await this.page.waitForTimeout(500);
        }
        
        // Location
        if (inventoryData.location) {
            await this.inventoryLocationInput.scrollIntoViewIfNeeded();
            await this.inventoryLocationInput.click();
            await this.page.waitForTimeout(1500);
            
            // Select first location option
            const locationOption = this.page.locator("//li[@id='item-tire-locations-0']//div[@class='tag-item flex-between-center ng-star-inserted']");
            await locationOption.waitFor({ state: 'visible', timeout: 10000 });
            await locationOption.click();
            await this.page.waitForTimeout(500);
        }
    }
    
    async fillTireWithInventory(tireData) {
        // Basic Information
        if (tireData.partNumber) {
            await this.partNumberInput.fill(tireData.partNumber);
            await this.page.waitForTimeout(300);
        }
        
        if (tireData.brand) {
            await this.brandInput.click();
            await this.page.waitForTimeout(1500);
            await this.firstBrandOption.click();
            await this.page.waitForTimeout(1000);
        }
        
        if (tireData.model) {
            await this.modelInput.fill(tireData.model);
            await this.page.waitForTimeout(500);
        }
        
        // Tire Size
        if (tireData.width) {
            await this.widthInput.fill(tireData.width);
            await this.page.waitForTimeout(300);
        }
        
        if (tireData.aspectRatio) {
            await this.aspectRatioInput.fill(tireData.aspectRatio);
            await this.page.waitForTimeout(300);
        }
        
        if (tireData.rimDiameter) {
            await this.rimDiameterInput.fill(tireData.rimDiameter);
            await this.page.waitForTimeout(500);
        }
        
        // Wait for auto-population of display name
        await this.page.waitForTimeout(1000);
        
        // Pricing
        if (tireData.cost) {
            await this.costInput.scrollIntoViewIfNeeded();
            await this.costInput.click({ force: true });
            await this.page.waitForTimeout(500);
            await this.costInput.fill(tireData.cost);
            await this.page.waitForTimeout(500);
        }
        
        if (tireData.price) {
            await this.priceInput.click({ force: true });
            await this.page.waitForTimeout(300);
            await this.priceInput.fill(tireData.price);
            await this.page.waitForTimeout(500);
        }
        
        if (tireData.defaultQuantity) {
            await this.defaultQuantityInput.click({ force: true });
            await this.page.waitForTimeout(300);
            await this.defaultQuantityInput.clear();
            await this.page.waitForTimeout(300);
            await this.defaultQuantityInput.fill(tireData.defaultQuantity);
            await this.page.waitForTimeout(500);
        }
        
        // Mark as Inventory
        if (tireData.markAsInventory) {
            await this.enableMarkAsInventory();
            await this.fillInventoryDetails(tireData);
        }
        
        // Click Save button
        await this.page.waitForTimeout(1000);
        await this.saveButton.scrollIntoViewIfNeeded();
        await this.saveButton.click();
        await this.page.waitForTimeout(2000);
    }
    
    async updateTireFromRO(updateData) {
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
        if (updateData.defaultQuantity) {
            await this.defaultQuantityInput.click({ clickCount: 3 }); // Triple-click to select all
            await this.page.waitForTimeout(200);
            await this.page.keyboard.type(updateData.defaultQuantity);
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

module.exports = { TirePage };
