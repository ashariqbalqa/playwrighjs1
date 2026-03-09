/**
 * Modal_Merge_Customers Page Object
 * Merge Customers Modal elements and interactions
 * Migrated from: C:\AutomationProjectsAL\AlpAutomation\src\test\java\Pages\Modal_Merge_Customers.java
 */

class Modal_Merge_Customers {
    constructor(page) {
        this.page = page;
    }

    async Merge_Customers_button(Timeout = 10000) {
        const Xpath = "//button[contains(@class,'merge-customer')]";
        const locator = this.page.locator(`xpath=${Xpath}`);
        await locator.waitFor({ state: 'visible', timeout: Timeout });
        return locator;
    }

    async Select_First_Customer_Search_Field(Timeout = 10000) {
        const Xpath = "(//*[contains(@class,'merge-customer')]//input[@placeholder='Search customer'])[1]";
        const locator = this.page.locator(`xpath=${Xpath}`);
        await locator.waitFor({ state: 'visible', timeout: Timeout });
        return locator;
    }

    async Select_First_Customer_Search_Result(Timeout = 10000) {
        const Xpath = "//*[contains(@class,'merge-customer')]//*[@id='item-ac-appt-customer0']";
        const locator = this.page.locator(`xpath=${Xpath}`);
        await locator.waitFor({ state: 'visible', timeout: Timeout });
        return locator;
    }

    async Select_2nd_Customer_Search_Field(Timeout = 10000) {
        const Xpath = "(//*[contains(@class,'merge-customer')]//input[@placeholder='Search customer'])[2]";
        const locator = this.page.locator(`xpath=${Xpath}`);
        await locator.waitFor({ state: 'visible', timeout: Timeout });
        return locator;
    }

    async Select_2nd_Customer_Search_Result(Timeout = 10000) {
        const Xpath = "(//*[contains(@class,'merge-customer')]//*[@id='item-ac-appt-customer0'])[2]";
        const locator = this.page.locator(`xpath=${Xpath}`);
        await locator.waitFor({ state: 'visible', timeout: Timeout });
        return locator;
    }

    async Merged_Customer_Name_AutoPopulated(Timeout = 10000) {
        const Xpath = "//*[contains(@class,'merge-customer')]//*[contains(@class,'merged-customer')]";
        const locator = this.page.locator(`xpath=${Xpath}`);
        await locator.waitFor({ state: 'visible', timeout: Timeout });
        return locator;
    }

    // LEFT BOX - First Customer
    async Customer_Left_Box_DisplayName(Timeout = 10000) {
        const Xpath = "((//*[contains(@class,'left-box merge-customer')])[1]//*[@class='text-truncate'])[1]";
        const locator = this.page.locator(`xpath=${Xpath}`);
        await locator.waitFor({ state: 'visible', timeout: Timeout });
        return locator;
    }

    async Customer_Left_Box_CustomerType(Timeout = 10000) {
        const Xpath = "((//*[contains(@class,'left-box merge-customer')])[1]//*[@class='text-truncate'])[2]";
        const locator = this.page.locator(`xpath=${Xpath}`);
        await locator.waitFor({ state: 'visible', timeout: Timeout });
        return locator;
    }

    async Customer_Left_Box_CustomerName(Timeout = 10000) {
        const Xpath = "((//*[contains(@class,'left-box merge-customer')])[1]//*[@class='text-truncate'])[3]";
        const locator = this.page.locator(`xpath=${Xpath}`);
        await locator.waitFor({ state: 'visible', timeout: Timeout });
        return locator;
    }

    async Customer_Left_Box_CustomerPhonePrimary(Timeout = 10000) {
        const Xpath = "((//*[contains(@class,'left-box merge-customer')])[1]//*[@class='text-truncate'])[4]";
        const locator = this.page.locator(`xpath=${Xpath}`);
        await locator.waitFor({ state: 'visible', timeout: Timeout });
        return locator;
    }

    async Customer_Left_Box_CustomerEmailPrimary(Timeout = 10000) {
        const Xpath = "((//*[contains(@class,'left-box merge-customer')])[1]//*[@class='text-truncate'])[5]";
        const locator = this.page.locator(`xpath=${Xpath}`);
        await locator.waitFor({ state: 'visible', timeout: Timeout });
        return locator;
    }

    async Customer_Left_Box_CustomerAddress(Timeout = 10000) {
        const Xpath = "((//*[contains(@class,'left-box merge-customer')])[1]//*[@class='text-truncate'])[6]";
        const locator = this.page.locator(`xpath=${Xpath}`);
        await locator.waitFor({ state: 'visible', timeout: Timeout });
        return locator;
    }

    async Customer_Left_Box_CustomerTotalVehicles(Timeout = 10000) {
        const Xpath = "((//*[contains(@class,'left-box merge-customer')])[1]//*[@class='text-truncate'])[7]";
        const locator = this.page.locator(`xpath=${Xpath}`);
        await locator.waitFor({ state: 'visible', timeout: Timeout });
        return locator;
    }

    async Customer_Left_Box_CustomerTotalROs(Timeout = 10000) {
        const Xpath = "((//*[contains(@class,'left-box merge-customer')])[1]//*[@class='text-truncate'])[8]";
        const locator = this.page.locator(`xpath=${Xpath}`);
        await locator.waitFor({ state: 'visible', timeout: Timeout });
        return locator;
    }

    async Customer_Left_Box_CustomerTotalAppointments(Timeout = 10000) {
        const Xpath = "((//*[contains(@class,'left-box merge-customer')])[1]//*[@class='text-truncate'])[9]";
        const locator = this.page.locator(`xpath=${Xpath}`);
        await locator.waitFor({ state: 'visible', timeout: Timeout });
        return locator;
    }

    async Customer_Left_Box_CustomerTotalFollowups(Timeout = 10000) {
        const Xpath = "((//*[contains(@class,'left-box merge-customer')])[1]//*[@class='text-truncate'])[10]";
        const locator = this.page.locator(`xpath=${Xpath}`);
        await locator.waitFor({ state: 'visible', timeout: Timeout });
        return locator;
    }

    async Customer_Left_Box_CustomerTotalMarketingGroups(Timeout = 10000) {
        const Xpath = "((//*[contains(@class,'left-box merge-customer')])[1]//*[@class='text-truncate'])[11]";
        const locator = this.page.locator(`xpath=${Xpath}`);
        await locator.waitFor({ state: 'visible', timeout: Timeout });
        return locator;
    }

    // CENTER BOX - Merged Customer Preview
    async Customer_Center_Box_DisplayName(Timeout = 10000) {
        const Xpath = "((//*[contains(@class,'center-box merge-customer')])[1]//*[@class='text-truncate'])[1]";
        const locator = this.page.locator(`xpath=${Xpath}`);
        await locator.waitFor({ state: 'visible', timeout: Timeout });
        return locator;
    }

    async Customer_Center_Box_CustomerType(Timeout = 10000) {
        const Xpath = "((//*[contains(@class,'center-box merge-customer')])[1]//*[@class='text-truncate'])[2]";
        const locator = this.page.locator(`xpath=${Xpath}`);
        await locator.waitFor({ state: 'visible', timeout: Timeout });
        return locator;
    }

    async Customer_Center_Box_CustomerName(Timeout = 10000) {
        const Xpath = "((//*[contains(@class,'center-box merge-customer')])[1]//*[@class='text-truncate'])[3]";
        const locator = this.page.locator(`xpath=${Xpath}`);
        await locator.waitFor({ state: 'visible', timeout: Timeout });
        return locator;
    }

    async Customer_Center_Box_CustomerPhonePrimary(Timeout = 10000) {
        const Xpath = "((//*[contains(@class,'center-box merge-customer')])[1]//*[@class='text-truncate'])[4]";
        const locator = this.page.locator(`xpath=${Xpath}`);
        await locator.waitFor({ state: 'visible', timeout: Timeout });
        return locator;
    }

    async Customer_Center_Box_CustomerEmailPrimary(Timeout = 10000) {
        const Xpath = "((//*[contains(@class,'center-box merge-customer')])[1]//*[@class='text-truncate'])[5]";
        const locator = this.page.locator(`xpath=${Xpath}`);
        await locator.waitFor({ state: 'visible', timeout: Timeout });
        return locator;
    }

    async Customer_Center_Box_CustomerAddress(Timeout = 10000) {
        const Xpath = "((//*[contains(@class,'center-box merge-customer')])[1]//*[@class='text-truncate'])[6]";
        const locator = this.page.locator(`xpath=${Xpath}`);
        await locator.waitFor({ state: 'visible', timeout: Timeout });
        return locator;
    }

    async Customer_Center_Box_CustomerTotalVehicles(Timeout = 10000) {
        const Xpath = "((//*[contains(@class,'center-box merge-customer')])[1]//*[@class='text-truncate'])[7]";
        const locator = this.page.locator(`xpath=${Xpath}`);
        await locator.waitFor({ state: 'visible', timeout: Timeout });
        return locator;
    }

    async Customer_Center_Box_CustomerTotalROs(Timeout = 10000) {
        const Xpath = "((//*[contains(@class,'center-box merge-customer')])[1]//*[@class='text-truncate'])[8]";
        const locator = this.page.locator(`xpath=${Xpath}`);
        await locator.waitFor({ state: 'visible', timeout: Timeout });
        return locator;
    }

    async Customer_Center_Box_CustomerTotalAppointments(Timeout = 10000) {
        const Xpath = "((//*[contains(@class,'center-box merge-customer')])[1]//*[@class='text-truncate'])[9]";
        const locator = this.page.locator(`xpath=${Xpath}`);
        await locator.waitFor({ state: 'visible', timeout: Timeout });
        return locator;
    }

    async Customer_Center_Box_CustomerTotalFollowups(Timeout = 10000) {
        const Xpath = "((//*[contains(@class,'center-box merge-customer')])[1]//*[@class='text-truncate'])[10]";
        const locator = this.page.locator(`xpath=${Xpath}`);
        await locator.waitFor({ state: 'visible', timeout: Timeout });
        return locator;
    }

    async Customer_Center_Box_CustomerTotalMarketingGroups(Timeout = 10000) {
        const Xpath = "((//*[contains(@class,'center-box merge-customer')])[1]//*[@class='text-truncate'])[11]";
        const locator = this.page.locator(`xpath=${Xpath}`);
        await locator.waitFor({ state: 'visible', timeout: Timeout });
        return locator;
    }

    // RIGHT BOX - Second Customer
    async Customer_Right_Box_DisplayName(Timeout = 10000) {
        const Xpath = "((//*[contains(@class,'right-box merge-customer')])[1]//*[@class='text-truncate'])[1]";
        const locator = this.page.locator(`xpath=${Xpath}`);
        await locator.waitFor({ state: 'visible', timeout: Timeout });
        return locator;
    }

    async Customer_Right_Box_CustomerType(Timeout = 10000) {
        const Xpath = "((//*[contains(@class,'right-box merge-customer')])[1]//*[@class='text-truncate'])[2]";
        const locator = this.page.locator(`xpath=${Xpath}`);
        await locator.waitFor({ state: 'visible', timeout: Timeout });
        return locator;
    }

    async Customer_Right_Box_CustomerName(Timeout = 10000) {
        const Xpath = "((//*[contains(@class,'right-box merge-customer')])[1]//*[@class='text-truncate'])[3]";
        const locator = this.page.locator(`xpath=${Xpath}`);
        await locator.waitFor({ state: 'visible', timeout: Timeout });
        return locator;
    }

    async Customer_Right_Box_CustomerPhonePrimary(Timeout = 10000) {
        const Xpath = "((//*[contains(@class,'right-box merge-customer')])[1]//*[@class='text-truncate'])[4]";
        const locator = this.page.locator(`xpath=${Xpath}`);
        await locator.waitFor({ state: 'visible', timeout: Timeout });
        return locator;
    }

    async Customer_Right_Box_CustomerEmailPrimary(Timeout = 10000) {
        const Xpath = "((//*[contains(@class,'right-box merge-customer')])[1]//*[@class='text-truncate'])[5]";
        const locator = this.page.locator(`xpath=${Xpath}`);
        await locator.waitFor({ state: 'visible', timeout: Timeout });
        return locator;
    }

    async Customer_Right_Box_CustomerAddress(Timeout = 10000) {
        const Xpath = "((//*[contains(@class,'right-box merge-customer')])[1]//*[@class='text-truncate'])[6]";
        const locator = this.page.locator(`xpath=${Xpath}`);
        await locator.waitFor({ state: 'visible', timeout: Timeout });
        return locator;
    }

    async Customer_Right_Box_CustomerTotalVehicles(Timeout = 10000) {
        const Xpath = "((//*[contains(@class,'right-box merge-customer')])[1]//*[@class='text-truncate'])[7]";
        const locator = this.page.locator(`xpath=${Xpath}`);
        await locator.waitFor({ state: 'visible', timeout: Timeout });
        return locator;
    }

    async Customer_Right_Box_CustomerTotalROs(Timeout = 10000) {
        const Xpath = "((//*[contains(@class,'right-box merge-customer')])[1]//*[@class='text-truncate'])[8]";
        const locator = this.page.locator(`xpath=${Xpath}`);
        await locator.waitFor({ state: 'visible', timeout: Timeout });
        return locator;
    }

    async Customer_Right_Box_CustomerTotalAppointments(Timeout = 10000) {
        const Xpath = "((//*[contains(@class,'right-box merge-customer')])[1]//*[@class='text-truncate'])[9]";
        const locator = this.page.locator(`xpath=${Xpath}`);
        await locator.waitFor({ state: 'visible', timeout: Timeout });
        return locator;
    }

    async Customer_Right_Box_CustomerTotalFollowups(Timeout = 10000) {
        const Xpath = "((//*[contains(@class,'right-box merge-customer')])[1]//*[@class='text-truncate'])[10]";
        const locator = this.page.locator(`xpath=${Xpath}`);
        await locator.waitFor({ state: 'visible', timeout: Timeout });
        return locator;
    }

    async Customer_Right_Box_CustomerTotalMarketingGroups(Timeout = 10000) {
        const Xpath = "((//*[contains(@class,'right-box merge-customer')])[1]//*[@class='text-truncate'])[11]";
        const locator = this.page.locator(`xpath=${Xpath}`);
        await locator.waitFor({ state: 'visible', timeout: Timeout });
        return locator;
    }

    // Modal Actions
    async Merge_Customer_Confirm_Text(Timeout = 10000) {
        const Xpath = "//*[@class='confirm-row']";
        const locator = this.page.locator(`xpath=${Xpath}`);
        await locator.waitFor({ state: 'visible', timeout: Timeout });
        return locator;
    }

    async Merge_Customer_Modal_Next_button(Timeout = 10000) {
        const Xpath = "//*[@id='merge-vehicle-btn-save']";
        const locator = this.page.locator(`xpath=${Xpath}`);
        await locator.waitFor({ state: 'visible', timeout: Timeout });
        return locator;
    }

    async Customer_Merged_Successfully_Success_Message(Timeout = 10000) {
        const Xpath = "//*[contains(text(),'Customers successfully merged')]";
        const locator = this.page.locator(`xpath=${Xpath}`);
        await locator.waitFor({ state: 'visible', timeout: Timeout });
        return locator;
    }

    async Merge_Vehicles_Button(Timeout = 10000) {
        const Xpath = "//*[@id=\"dialog-btn-success\"][contains(text(),'Merge vehicles')]";
        const locator = this.page.locator(`xpath=${Xpath}`);
        await locator.waitFor({ state: 'visible', timeout: Timeout });
        return locator;
    }
}

module.exports = { Modal_Merge_Customers };
