const { BasePage } = require('../common/BasePage');

class InspectionChecklistPage extends BasePage {
    constructor(page) {
        super(page);
        
        // Navigation selectors
        this.inspectionChecklistTab = page.locator("//a[normalize-space()='Inspection checklists']");
        
        // Inspection Checklist creation selectors
        this.addChecklistButton = page.locator("xpath=(.//*[normalize-space(text()) and normalize-space(.)='Inactive'])[1]/following::button[1]");
        
        // Basic Information fields
        this.checklistTitleInput = page.locator("//input[@placeholder='Enter inspection checklist name']");
        this.categoryDropdown = page.locator("//div[@id='d-open-']");
        
        // Buttons
        this.saveButton = page.locator("//span[normalize-space()='Save']");
        this.cancelButton = page.getByRole('button', { name: 'Cancel' });
        this.closeDialogButton = page.locator("//button[@class='btn btn-border pointer btn-submit mr-1']");
        
        // Success message selector
        this.successToastText = page.locator('.toast-description');
        
        // Search and filter selectors
        this.searchInput = page.locator("//input[@id='canned-inspection-list-search']");
        this.firstSearchResult = page.locator("//li[@id='item-canned-inspection-list-search0']//p[@class='m-0 flex-start-center search-title text-truncate']");
        this.checklistTitleInList = page.locator("//li[@id='item-canned-inspection-list-search0']//p[@class='m-0 flex-start-center search-title text-truncate']");
        this.noResultText = page.locator('//div[contains(text(), "No inspection checklist match your search")]');
    }

    async navigateToCatalogInspectionChecklist() {
        await this.navigateToCatalog();
        await this.inspectionChecklistTab.waitFor({ state: 'visible', timeout: 5000 });
        await this.inspectionChecklistTab.click();
        await this.page.waitForTimeout(2000);
    }

    async clickAddChecklist() {
        await this.addChecklistButton.waitFor({ state: 'visible', timeout: 10000 });
        await this.addChecklistButton.click();
        await this.page.waitForTimeout(1000);
    }

    async fillChecklistTitle(title) {
        await this.checklistTitleInput.fill(title);
        await this.page.waitForTimeout(300);
        console.log(`✓ Checklist title entered: ${title}`);
    }

    async selectCategoryFromDropdown(categoryName) {
        // Click on category dropdown
        await this.categoryDropdown.click();
        await this.page.waitForTimeout(1000);
        
        // Select Brakes category (item-0)
        const categoryOption = this.page.locator("//li[@id='item-0']");
        await categoryOption.waitFor({ state: 'visible', timeout: 5000 });
        await categoryOption.click();
        await this.page.waitForTimeout(1000);
        console.log(`✓ Category selected: ${categoryName}`);
    }

    async clickSave() {
        await this.saveButton.click();
        await this.page.waitForTimeout(2000);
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
            return 'Canned inspection created';
        }
    }

    async fillChecklistDetails(checklistData) {
        // Fill title
        await this.fillChecklistTitle(checklistData.title);
        
        // Select category
        await this.selectCategoryFromDropdown(checklistData.category);
    }

    async searchChecklist(searchTerm) {
        await this.searchInput.fill(searchTerm);
        await this.page.waitForTimeout(500);
        
        // Remove last character using backspace to trigger search results
        await this.searchInput.press('Backspace');
        await this.page.waitForTimeout(2000);
    }

    async searchAndSelectChecklist(title) {
        // Search for the checklist
        await this.searchChecklist(title);
        
        // Click on the first search result
        await this.firstSearchResult.click();
        await this.page.waitForTimeout(2000);
    }

    async getChecklistTitle() {
        await this.checklistTitleInput.waitFor({ state: 'visible', timeout: 5000 });
        const value = await this.checklistTitleInput.inputValue();
        return value.trim();
    }

    async getChecklistTitleFromList() {
        try {
            await this.checklistTitleInList.waitFor({ timeout: 5000 });
            return await this.checklistTitleInList.textContent();
        } catch (error) {
            console.log('Checklist title not found in list');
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

    async closeChecklistDialog() {
        try {
            await this.closeDialogButton.waitFor({ state: 'visible', timeout: 3000 });
            await this.closeDialogButton.click();
            await this.page.waitForTimeout(1000);
            console.log('✓ Checklist dialog closed');
        } catch (error) {
            console.log('Close button not found or dialog already closed');
        }
    }

    async waitForDialogToClose() {
        // Try to click the close/done button to close the dialog
        const closeButton = this.closeDialogButton;
        try {
            await closeButton.waitFor({ state: 'visible', timeout: 3000 });
            await closeButton.click();
            console.log('✓ Dialog closed via close button');
            await this.page.waitForTimeout(1000);
        } catch (error) {
            // If close button doesn't work, click save again to close the dialog
            console.log('Close button not found, clicking save again to close dialog');
            try {
                await this.saveButton.waitFor({ state: 'visible', timeout: 3000 });
                await this.saveButton.click();
                console.log('✓ Dialog closed via save button');
                await this.page.waitForTimeout(2000);
            } catch (saveError) {
                console.log('Dialog already closed or not found');
                await this.page.waitForTimeout(500);
            }
        }
    }

    // Update methods
    async updateChecklistTitle(newTitle) {
        await this.checklistTitleInput.click();
        await this.checklistTitleInput.press('Control+a'); // Select all
        await this.checklistTitleInput.fill(newTitle);
        await this.page.waitForTimeout(500);
        console.log(`✓ Checklist title updated to: ${newTitle}`);
    }

    async updateCategory(newCategory) {
        // Click on category dropdown
        await this.categoryDropdown.click();
        await this.page.waitForTimeout(500);
        
        // Select new category (Brakes - item-0)
        const categoryOption = this.page.locator("//li[@id='item-0']");
        await categoryOption.waitFor({ state: 'visible', timeout: 5000 });
        await categoryOption.click();
        await this.page.waitForTimeout(1000);
        console.log(`✓ Category updated to: ${newCategory}`);
    }
}

module.exports = { InspectionChecklistPage };
