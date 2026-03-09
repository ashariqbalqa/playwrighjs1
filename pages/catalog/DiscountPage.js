const { BasePage } = require('../common/BasePage');

class DiscountPage extends BasePage {
    constructor(page) {
        super(page);
        
        // Discount-specific locators
        this.discountsTab = page.locator('a[href="#/catalog/discounts"]');
        this.addDiscountButton = page.getByRole('button', { name: 'Discount' });
        
        // Form fields
        this.discountNameInput = page.locator("//div[contains(@class,'dialog')]//input[contains(@placeholder,'Discount Name *')]");
        this.discountAmountInput = page.locator("//input[@id='discount-value']");
        this.discountDescriptionInput = page.getByRole('textbox', { name: 'Discount Description' });
        this.internalNotesInput = page.getByRole('textbox', { name: 'Internal Notes' });
        
        // Percentage discount fields
        this.percentageValueInput = page.getByRole('textbox', { name: 'Discount Percentage*' });
        this.maxDiscountInput = page.getByRole('textbox', { name: 'Max Discount*' });
        
        // Date fields
        this.startDateField = page.getByRole('textbox', { name: 'Start Date' });
        this.endDateField = page.getByRole('textbox', { name: 'End Date' });
        
        // Toggle
        this.activeToggle = page.locator("//app-switch-pill[@id='discount-active']//span[@class='switch-slider']");
        
        // Update Across Application
        this.updateAcrossApplicationCheckbox = page.locator("//label[contains(text(),'Also update discount across application')]");
        
        // Buttons
        this.saveButton = page.getByRole('button', { name: 'Save' });
        this.discountModalSaveButton = page.locator("//button[@class='p-element btn btn-primary btn-submit']//span[contains(text(),'Save')]");
        this.cancelButton = page.getByRole('button', { name: 'Cancel' });
        
        // Search and list
        this.searchInput = page.locator("//input[@placeholder='Search discounts']");
        this.filterButton = page.locator('button:has-text("Filter"), button[aria-label*="filter"]');
        this.activeFilterCheckbox = page.locator('//div[contains(text(),"Active")]');
        this.removeActiveFilterButton = page.locator("//i[@class='fal fa-times ng-star-inserted']");
        this.noResultText = page.locator('//div[@class="app-body mt-58"]//li[4]//div[1]//div[1]');
    }

    async navigateToCatalogDiscounts() {
        await this.navigateToCatalog();
        await this.page.waitForTimeout(2000);
        await this.discountsTab.waitFor({ state: 'visible', timeout: 10000 });
        await this.discountsTab.click();
        await this.page.waitForLoadState('domcontentloaded');
        await this.page.waitForTimeout(3000);
        
        // Wait for add button to be visible to confirm page loaded
        await this.addDiscountButton.waitFor({ state: 'visible', timeout: 10000 });
    }

    async createDiscount(discountData) {
        // Click Add Discount button
        await this.addDiscountButton.click();
        await this.page.waitForTimeout(3000);

        // Wait for discount name field to be visible
        await this.discountNameInput.waitFor({ state: 'visible', timeout: 10000 });
        
        // Clear and fill discount name (mandatory and unique)
        await this.discountNameInput.clear();
        await this.discountNameInput.fill(discountData.discountName);
        await this.page.waitForTimeout(500);
        
        // Clear and fill discount amount
        await this.discountAmountInput.clear();
        await this.discountAmountInput.fill(discountData.discountAmount);
        await this.page.waitForTimeout(500);

        // Fill optional fields if provided
        if (discountData.discountDescription) {
            await this.discountDescriptionInput.fill(discountData.discountDescription);
        }

        if (discountData.internalNotes) {
            await this.internalNotesInput.fill(discountData.internalNotes);
        }

        // Select start date if requested
        if (discountData.includeStartDate) {
            await this.startDateField.waitFor({ state: 'visible', timeout: 5000 });
            await this.startDateField.click();
            await this.page.waitForTimeout(1000);
            // Click again to reopen if it closed
            await this.startDateField.click();
            await this.page.waitForTimeout(500);
            await this.selectTodayDate();
        }

        // Select end date if requested
        if (discountData.includeEndDate) {
            await this.endDateField.waitFor({ state: 'visible', timeout: 5000 });
            await this.endDateField.click();
            await this.page.waitForTimeout(1000);
            // Click again to reopen if it closed
            await this.endDateField.click();
            await this.page.waitForTimeout(500);
            await this.selectTodayDate();
        }

        // Click Save button
        await this.saveButton.click();
        await this.page.waitForTimeout(3000);
    }

    async createPercentageDiscount(discountData, isServiceLevel = false) {
        // Navigate to Catalog > Discounts
        await this.navigateToCatalogDiscounts();
        
        // Click Add Discount button
        await this.addDiscountButton.waitFor({ state: 'visible', timeout: 10000 });
        await this.addDiscountButton.click();
        await this.page.waitForTimeout(5000);

        // Click on Service Level Discount if required
        if (isServiceLevel) {
            const serviceLevelOption = this.page.locator("//span[contains(text(),'Service Level Discount')]");
            await serviceLevelOption.waitFor({ state: 'visible', timeout: 10000 });
            await serviceLevelOption.click();
            await this.page.waitForTimeout(2000);
        }

        // Wait for discount name field to be visible
        await this.discountNameInput.waitFor({ state: 'visible', timeout: 15000 });
        
        // Fill discount name
        await this.discountNameInput.clear();
        await this.discountNameInput.fill(discountData.discountName);
        await this.page.waitForTimeout(500);
        
        // Select percentage radio button (click on label text to avoid pointer interception)
        await this.page.getByText('Percentage (%)').click();
        await this.page.waitForTimeout(3000);
        
        // Wait for percentage value input to be visible
        await this.percentageValueInput.waitFor({ state: 'visible', timeout: 10000 });
        
        // Enter percentage value
        await this.percentageValueInput.clear();
        await this.percentageValueInput.fill(discountData.percentageValue);
        await this.page.waitForTimeout(500);
        
        // Wait for max discount input to be visible
        await this.maxDiscountInput.waitFor({ state: 'visible', timeout: 10000 });
        
        // Enter max discount
        await this.maxDiscountInput.clear();
        await this.maxDiscountInput.fill(discountData.maxDiscount);
        await this.page.waitForTimeout(500);
        
        // Select start date (today)
        await this.startDateField.click();
        await this.page.waitForTimeout(1000);
        await this.selectTodayDate();
        
        // Select end date (today)
        await this.endDateField.click();
        await this.page.waitForTimeout(1000);
        await this.selectTodayDate();
        
        // Fill description
        if (discountData.description) {
            await this.discountDescriptionInput.fill(discountData.description);
            await this.page.waitForTimeout(500);
        }
        
        // Fill internal notes
        if (discountData.internalNotes) {
            await this.internalNotesInput.fill(discountData.internalNotes);
            await this.page.waitForTimeout(500);
        }
        
        // Set active/inactive toggle (default is active, so only click if we want inactive)
        if (discountData.active === false) {
            await this.activeToggle.click();
            await this.page.waitForTimeout(500);
        }
        
        // Click Save button
        await this.saveButton.click();
        await this.page.waitForTimeout(3000);
    }

    async selectTodayDate() {
        // Get today's date
        const today = new Date();
        const dayOfMonth = today.getDate().toString();
        
        // Build dynamic locator for today's date
        const todayLocator = this.page.locator(`//td[not(contains(@class,'p-datepicker-other-month'))]//span[normalize-space(text())='${dayOfMonth}']`);
        
        // Click today's date
        await todayLocator.click();
    }

    async getSuccessToastText() {
        // Wait for any toast to appear first
        await this.page.waitForSelector('[role="alert"]', { timeout: 10000 });
        await this.page.waitForTimeout(1000);
        
        // Get all toasts and find the success one (ignore alerts)
        const toasts = await this.page.locator('[role="alert"]').all();
        for (const toast of toasts) {
            const text = await toast.textContent();
            const trimmedText = text.trim();
            // Return if it contains "Success" (ignore Alert toasts)
            if (trimmedText.includes('Success')) {
                return trimmedText;
            }
        }
        
        // If no success toast found but we have toasts, check if discount was created
        // by looking for the success toast pattern
        const successToast = await this.page.locator('[role="alert"]:has-text("Success")').first();
        if (await successToast.isVisible().catch(() => false)) {
            return await successToast.textContent();
        }
        
        // Last resort: return the last toast
        if (toasts.length > 0) {
            const text = await toasts[toasts.length - 1].textContent();
            return text.trim();
        }
        return '';
    }

    async searchDiscount(discountName) {
        // Fill full name and remove last letter using backspace for better search results
        await this.searchInput.fill(discountName);
        await this.searchInput.press('Backspace');
        await this.page.waitForTimeout(2000);
    }

    async searchAndSelect(discountName) {
        // Fill full name and remove last letter using backspace for better search results
        await this.searchInput.fill(discountName);
        await this.searchInput.press('Backspace');
        await this.page.waitForTimeout(2000);
        
        // Click on the first search result
        const discountRow = this.page.locator("//span[@class='text-truncate font-12 highlighted-title ng-star-inserted']").first();
        await discountRow.waitFor({ state: 'visible', timeout: 10000 });
        await discountRow.click();
        await this.page.waitForTimeout(2000);
    }

    async getDiscountTitleFromList() {
        const discountTitle = await this.page.locator('//p[contains(@class,"cursor-pointer")]').first().textContent();
        return discountTitle;
    }

    async updateDiscountName(newName) {
        await this.discountNameInput.waitFor({ state: 'visible', timeout: 10000 });
        await this.discountNameInput.clear();
        await this.discountNameInput.fill(newName);
        await this.page.waitForTimeout(500);
    }

    async updatePercentageValue(newValue) {
        await this.percentageValueInput.waitFor({ state: 'visible', timeout: 10000 });
        await this.percentageValueInput.clear();
        await this.percentageValueInput.fill(newValue);
        await this.page.waitForTimeout(500);
    }

    async updateMaxDiscount(newValue) {
        await this.maxDiscountInput.waitFor({ state: 'visible', timeout: 10000 });
        await this.maxDiscountInput.clear();
        await this.maxDiscountInput.fill(newValue);
        await this.page.waitForTimeout(500);
    }

    async updateDescription(newDescription) {
        await this.discountDescriptionInput.clear();
        await this.discountDescriptionInput.fill(newDescription);
        await this.page.waitForTimeout(500);
    }

    async updateInternalNotes(newNotes) {
        await this.internalNotesInput.clear();
        await this.internalNotesInput.fill(newNotes);
        await this.page.waitForTimeout(500);
    }

    async toggleActive() {
        await this.activeToggle.click();
        await this.page.waitForTimeout(500);
    }

    async clickFilter() {
        await this.filterButton.click();
        await this.page.waitForTimeout(500);
    }

    async toggleActiveFilter() {
        await this.activeFilterCheckbox.click();
        await this.page.waitForTimeout(1000);
    }

    async removeActiveFilter() {
        await this.removeActiveFilterButton.waitFor({ state: 'visible', timeout: 10000 });
        await this.removeActiveFilterButton.click();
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

    async updateDiscountFromRO(updates) {
        // Update percentage value if provided
        if (updates.percentageValue) {
            await this.percentageValueInput.clear();
            await this.percentageValueInput.fill(updates.percentageValue);
            await this.page.waitForTimeout(500);
        }

        // Update max discount if provided
        if (updates.maxDiscount) {
            await this.maxDiscountInput.clear();
            await this.maxDiscountInput.fill(updates.maxDiscount);
            await this.page.waitForTimeout(500);
        }

        // Update dollar discount amount if provided
        if (updates.discountAmount) {
            await this.discountAmountInput.clear();
            await this.discountAmountInput.fill(updates.discountAmount);
            await this.page.waitForTimeout(500);
        }

        // Update description if provided
        if (updates.description) {
            await this.discountDescriptionInput.clear();
            await this.discountDescriptionInput.fill(updates.description);
            await this.page.waitForTimeout(500);
        }

        // Update internal notes if provided
        if (updates.internalNotes) {
            await this.internalNotesInput.clear();
            await this.internalNotesInput.fill(updates.internalNotes);
            await this.page.waitForTimeout(500);
        }
    }

    async clickUpdateAcrossApplication() {
        await this.updateAcrossApplicationCheckbox.click();
        await this.page.waitForTimeout(500);
    }
}

module.exports = { DiscountPage };
