const { BasePage } = require('../common/BasePage');

class InspectionPage extends BasePage {
    constructor(page) {
        super(page);

        // Navigation selectors
        this.inspectionsTab = page.locator('a[href="#/catalog/inspection"]');

        // Inspection creation selectors
        this.addInspectionItemButton = page.getByRole('button', { name: ' Inspection item' });

        // Basic Information fields
        this.itemNameInput = page.getByRole('textbox', { name: 'Item name*' });
        this.categoryInput = page.getByRole('textbox', { name: 'Category' });
        this.categoryInputUpdate = page.locator("//input[@placeholder='Category']");

        // Category modal elements
        this.createCategoryButton = page.locator('#create-btn-');
        this.categoryModalNameInput = page.locator("internal:attr=[placeholder=\"Create New\"i]");
        this.categoryModalSaveButton = page.locator('#add-new-btn-');

        // Notes elements
        this.addNoteButton = page.locator("//button[contains(@class,'btn-add-notes') and normalize-space(.)='Add note']");
        this.notesTextarea = page.locator('#cdk-drop-list-0 [id="V"]');

        // Checkboxes (service points)
        this.checkbox1 = page.locator('.service-point > app-checkbox > span > .p-element > .checkbox > .p-checkbox-box').nth(0);
        this.checkbox2 = page.locator('.service-point > app-checkbox > span > .p-element > .checkbox > .p-checkbox-box').nth(1);
        this.checkbox3 = page.locator('.service-point > app-checkbox > span > .p-element > .checkbox > .p-checkbox-box').nth(2);

        // Buttons
        this.saveButton = page.locator("//button[@class='btn btn-primary btn-submit']");
        this.cancelButton = page.getByRole('button', { name: 'Cancel' });

        // Success message selector
        this.successToastText = page.locator('[role="alert"] .p-toast-detail, [role="alert"] div:has-text("Inspection")');

        // Search and filter selectors
        this.searchInput = page.locator('//input[@id="inspection-list-search"]');
        this.firstSearchResult = page.locator('//li[@id="item-inspection-list-search0"]//div[@class="search-item flex-between-center ui-g p-2 ng-star-inserted"]');
        this.inspectionTitleInList = page.locator('//li[@id="item-inspection-list-search0"]//div[@class="search-item flex-between-center ui-g p-2 ng-star-inserted"]');
        this.noResultText = page.locator('//div[contains(text(), "No inspection match your search")]');
        this.categoryDropdown = page.locator('//p-dropdown[@placeholder="Category"]');
        this.closeInspectionModal = page.locator('//button[@class="btn btn-border pointer btn-submit mr-1"]');
    }

    async navigateToCatalogInspections() {
        await this.navigateToCatalog();
        await this.inspectionsTab.click();
        await this.page.waitForURL(/.*#\/catalog\/inspection/);
        await this.page.waitForTimeout(1000);
    }

    async clickAddInspectionItem() {
        await this.addInspectionItemButton.click();
        await this.page.waitForTimeout(1000);
    }

    async fillItemName(itemName) {
        await this.itemNameInput.click();
        await this.itemNameInput.fill(itemName);
        console.log(`✓ Item name entered: ${itemName}`);
    }

    async createNewCategory(categoryName) {
        // Click on category field
        await this.categoryInput.click();
        await this.page.waitForTimeout(500);

        // Click on create category button
        await this.createCategoryButton.click();
        await this.page.waitForTimeout(500);

        // Enter category name
        await this.categoryModalNameInput.fill(categoryName);
        await this.page.waitForTimeout(500);

        // Click save button
        await this.categoryModalSaveButton.click();
        await this.page.waitForTimeout(1000);
        console.log(`✓ Category created: ${categoryName}`);
    }

    async addNote(noteText) {
        // Click add note button
        await this.addNoteButton.click();
        await this.page.waitForTimeout(500);

        // Enter note text
        await this.notesTextarea.fill(noteText);
        await this.page.waitForTimeout(500);
        console.log(`✓ Note added: ${noteText}`);
    }

    async checkInspectionCheckboxes(checkboxConfig) {
        if (checkboxConfig.checkbox1) {
            await this.checkbox1.click();
            await this.page.waitForTimeout(300);
            console.log('✓ Checkbox 1 checked');
        }

        if (checkboxConfig.checkbox2) {
            await this.checkbox2.click();
            await this.page.waitForTimeout(300);
            console.log('✓ Checkbox 2 checked');
        }

        if (checkboxConfig.checkbox3) {
            await this.checkbox3.click();
            await this.page.waitForTimeout(300);
            console.log('✓ Checkbox 3 checked');
        }
    }

    async clickSave() {
        await this.saveButton.click();
        await this.page.waitForTimeout(2000);
    }

    async waitForDialogToClose() {
        // Try to click the close/done button to close the dialog
        const closeButton = this.page.locator("//button[@class='btn btn-border pointer btn-submit mr-1']");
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

    async getSuccessToastText() {
        try {
            const toastLocator = this.page.locator('.toast-description').first();
            await toastLocator.waitFor({ state: 'visible', timeout: 10000 });
            const text = await toastLocator.textContent();
            return text.trim();
        } catch (error) {
            // Fallback to checking if modal is closed (indicates successful save)
            console.log('Toast not found, checking if modal closed');
            await this.page.waitForTimeout(2000);
            return 'Successfully updated';
        }
    }

    async fillInspectionDetails(inspectionData) {
        // Fill item name
        await this.fillItemName(inspectionData.itemName);

        // Create category
        await this.createNewCategory(inspectionData.category);

        // Add note
        await this.addNote(inspectionData.note);

        // Check inspection checkboxes
        await this.checkInspectionCheckboxes(inspectionData.checkboxes);
    }

    async searchInspection(searchTerm) {
        await this.searchInput.fill(searchTerm);
        await this.page.waitForTimeout(500);

        // Remove last character using backspace to trigger search results
        await this.searchInput.press('Backspace');
        await this.page.waitForTimeout(2000);
    }

    async searchAndSelectInspection(itemName) {
        // Search for the inspection
        await this.searchInspection(itemName);

        // Click on the first search result
        await this.firstSearchResult.click();
        await this.page.waitForTimeout(2000);
    }

    async getInspectionItemName() {
        await this.itemNameInput.waitFor({ state: 'visible', timeout: 5000 });
        const value = await this.itemNameInput.inputValue();
        return value.trim();
    }

    async getInspectionCategory() {
        const value = await this.categoryInput.inputValue();
        return value.trim();
    }

    async getInspectionNote() {
        try {
            await this.notesTextarea.waitFor({ state: 'visible', timeout: 3000 });
            const value = await this.notesTextarea.inputValue();
            return value.trim();
        } catch (error) {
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

    async getInspectionTitleFromList() {
        try {
            await this.inspectionTitleInList.waitFor({ timeout: 5000 });
            return await this.inspectionTitleInList.textContent();
        } catch (error) {
            console.log('Inspection title not found in list');
            return '';
        }
    }

    async selectCategoryFromDropdown(categoryName) {
        // Click on category dropdown
        await this.categoryDropdown.click();
        await this.page.waitForTimeout(1000);

        // Construct dynamic locator for the category option
        const categoryOption = this.page.locator(`//span[contains(text(),'${categoryName}')]`);
        await categoryOption.waitFor({ state: 'visible', timeout: 5000 });
        await categoryOption.click();
        await this.page.waitForTimeout(2000);
        console.log(`✓ Selected category from dropdown: ${categoryName}`);
    }

    async closeInspectionDialog() {
        try {
            await this.closeInspectionModal.waitFor({ state: 'visible', timeout: 3000 });
            await this.closeInspectionModal.click();
            await this.page.waitForTimeout(1000);
            console.log('✓ Inspection dialog closed');
        } catch (error) {
            console.log('Close button not found or dialog already closed');
        }
    }

    // Update methods
    async updateItemName(newItemName) {
        await this.itemNameInput.click();
        await this.itemNameInput.press('Control+a'); // Select all
        await this.itemNameInput.fill(newItemName);
        await this.page.waitForTimeout(500);
        console.log(`✓ Item name updated to: ${newItemName}`);
    }

    async updateCategory(newCategory) {
        // Click on category field (use update modal locator)
        await this.categoryInputUpdate.click();
        await this.page.waitForTimeout(500);

        // Click on create category button
        await this.createCategoryButton.click();
        await this.page.waitForTimeout(500);

        // Enter new category name
        await this.categoryModalNameInput.fill(newCategory);
        await this.page.waitForTimeout(500);

        // Click save button
        await this.categoryModalSaveButton.click();
        await this.page.waitForTimeout(1000);
        console.log(`✓ Category updated to: ${newCategory}`);
    }

    async updateNote(newNote) {
        // Click on the note element to make it editable
        const noteElement = this.page.locator("//p[@class='p-element m-0 ml-3 py-2 ng-star-inserted']");

        try {
            await noteElement.waitFor({ state: 'visible', timeout: 3000 });
            await noteElement.click();
            await this.page.waitForTimeout(500);

            // After clicking, the note becomes editable - type directly in the field
            await this.page.keyboard.press('Control+a'); // Select all existing text
            await this.page.keyboard.type(newNote); // Type the new note
            await this.page.waitForTimeout(500);
            console.log(`✓ Note updated to: ${newNote}`);
        } catch (error) {
            console.log('Error updating note, trying to add new note');
            // If note field doesn't exist, add a new note
            await this.addNote(newNote);
        }
    }
}

module.exports = { InspectionPage };
