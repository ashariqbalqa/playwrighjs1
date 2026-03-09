/**
 * Menu_MainHeader Page Object
 * Main navigation header elements
 * Migrated from: C:\AutomationProjectsAL\AlpAutomation\src\test\java\Pages\Menu_MainHeader.java
 */

const { Page } = require('@playwright/test');

class Menu_MainHeader {
    constructor(page) {
        this.page = page;
    }

    // Settings button navigation
    Setting_Button() {
        const xpath = "//*[@href='#/settings/company']";
        return this.page.locator(`xpath=${xpath}`);
    }

    // Calendar link navigation
    Calender_link() {
        const xpath = "//li[@id='main-nav-calendar']";
        return this.page.locator(`xpath=${xpath}`);
    }

    // Dashboard link navigation
    Dashboard_link() {
        const xpath = "//li[@id='main-nav-dashboard']";
        return this.page.locator(`xpath=${xpath}`);
    }

    // Customers link navigation
    Customers_link() {
        const xpath = "//li[@id='main-nav-customers']";
        return this.page.locator(`xpath=${xpath}`);
    }

    // Reports link navigation
    Reports_link() {
        const xpath = "//li[@id='main-nav-reports']";
        return this.page.locator(`xpath=${xpath}`);
    }

    // Workboard link navigation
    WorkBoard_link() {
        const xpath = "//li[@id='main-nav-workboard']";
        return this.page.locator(`xpath=${xpath}`);
    }

    // Marketing link navigation
    Marketing_link() {
        const xpath = "//li[@id='main-nav-marketing']/a";
        return this.page.locator(`xpath=${xpath}`);
    }

    // Customer Listing link navigation
    Customer_Listing() {
        const xpath = "//*[contains(@class,'header-nav navbar')]//*[@href='#/customers/customers']";
        return this.page.locator(`xpath=${xpath}`);
    }

    // Global Search Icon
    GlobalSearchCustomer_icon() {
        const xpath = "//i[contains(@class,'fas fa-search')]";
        return this.page.locator(`xpath=${xpath}`);
    }

    // Global Search Input
    GlobalSearchCustomer_input() {
        const xpath = "//input[contains(@id,'ac-gloabal-search-customer1')]";
        return this.page.locator(`xpath=${xpath}`);
    }
}

module.exports = { Menu_MainHeader };
