/**
 * MainHeaderObjects Page Object
 * Contains elements and methods for the main header/navigation bar
 * Migrated from: ObjectsCustomVehicleNameRegularCustomer.java (Global Search elements)
 */

class MainHeaderObjects {
    constructor(page) {
        this.page = page;
        
        // Global Search Locators
        this.GlobalSearchIcon = page.locator("//*[@id='search-field']");
        this.GlobalSearchInput = page.locator("(//input[contains(@placeholder,'Search customers')])[2]");
        
        // Profile Menu Locators
        this.profileMenu = page.locator("//div[contains(@class,'profile-img')]").first();
        this.signOutButton = page.locator("//button[contains(@class,'submit')][contains(text(),'Logout')]");
    }

    /**
     * Get dynamic search result locator
     * Migrated from: ObjectsCustomVehicleNameRegularCustomer.SearchResultCustom()
     * @param {string} searchTerm - The term to find in search results
     * @returns {Locator} - Playwright locator for the search result
     */
    SearchResultCustom(searchTerm) {
        return this.page.locator(`xpath=((//*[contains(@class,'enhanced-global-search')]//*[contains(@class,'card')])//*[contains(text(),'${searchTerm}')])[1]`);
    }

    /**
     * Click on Global Search Icon
     */
    async clickGlobalSearchIcon() {
        await this.GlobalSearchIcon.waitFor({ state: 'visible', timeout: 30000 });
        await this.GlobalSearchIcon.click();
        console.log('✓ Clicked Global Search Icon');
    }

    /**
     * Enter text in Global Search Input
     * @param {string} searchTerm - The text to search for
     */
    async enterSearchText(searchTerm) {
        await this.GlobalSearchInput.waitFor({ state: 'visible', timeout: 30000 });
        await this.GlobalSearchInput.click();
        await this.GlobalSearchInput.clear();
        await this.GlobalSearchInput.fill(searchTerm);
        console.log('✓ Entered search term:', searchTerm);
    }

    /**
     * Verify search result is visible
     * @param {string} searchTerm - The term that should appear in results
     */
    async verifySearchResultVisible(searchTerm, timeout = 30000) {
        const searchResult = this.SearchResultCustom(searchTerm);
        await searchResult.waitFor({ state: 'visible', timeout });
        console.log('✓ Verified search result for:', searchTerm);
    }
}

module.exports = { MainHeaderObjects };
