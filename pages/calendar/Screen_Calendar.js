/**
 * Screen_Calendar Page Object
 * Calendar page elements
 * Migrated from: C:\AutomationProjectsAL\AlpAutomation\src\test\java\Pages\Screen_Calendar.java
 */

class Screen_Calendar {
    constructor(page) {
        this.page = page;
    }

    /**
     * Calendar Grid - Main calendar view element
     * @param {number} timeout - Wait timeout in seconds
     * @returns {Locator}
     */
    Calender_Grid(timeout = 20) {
        const xpath = "//*[contains(@class,'fc-timegrid-body')]";
        return this.page.locator(`xpath=${xpath}`);
    }

    /**
     * Non-Working Hours Checkbox
     * @param {number} timeout - Wait timeout in seconds
     * @returns {Locator}
     */
    Calender_Checkbox_Non_Working_Hours(timeout = 6) {
        const xpath = "(//*[@label='Non-working hours']//div[contains(@class,'checkbox')])[1]";
        return this.page.locator(`xpath=${xpath}`);
    }

    /**
     * Appointment Requests Checkbox
     * @param {number} timeout - Wait timeout in seconds
     * @returns {Locator}
     */
    Calender_Checkbox_Appointment_Requests(timeout = 4) {
        const xpath = "//*[@label='Appt. requests']//div[contains(@class,'checkbox')]";
        return this.page.locator(`xpath=${xpath}`);
    }

    /**
     * Calendar Grid Appointment Title
     * @param {number} timeout - Wait timeout in seconds
     * @param {string} appointmentTitle - The title/name of the appointment
     * @returns {Locator}
     */
    Calender_Grid_Appointment_Title(timeout = 10, appointmentTitle = '') {
        const xpath = `//*[contains(@class,'fc-event-title')][contains(text(),'${appointmentTitle}')]/ancestor::div[contains(@class,'fc-event')]//div[contains(@class,'main')]`;
        return this.page.locator(`xpath=${xpath}`);
    }

    /**
     * Calendar Grid Appointment Tooltip Customer Address
     * @param {number} timeout - Wait timeout in seconds
     * @returns {Locator}
     */
    Calender_Grid_Appointment_Tooltip_Customer_Address(timeout = 3) {
        const xpath = "//*[contains(@class,'card-tooltip-wrapper')]//div[@class='tooltip-row'][7]";
        return this.page.locator(`xpath=${xpath}`);
    }

    /**
     * Calendar Today Button
     * @returns {Locator}
     */
    AppointmentRequestsToday_Button() {
        const xpath = "//button[contains(@class,'btn br-3')][text()='Today']";
        return this.page.locator(`xpath=${xpath}`);
    }

    /**
     * Appointment by Booking ID
     * @param {string} bookingID - The booking ID to find
     * @returns {Locator}
     */
    AppointmentRequestsBookingID_Button(bookingID = '') {
        const xpath = `//div[contains(@class,'sd-appointment-label')]//p[contains(text(),'${bookingID}')]`;
        return this.page.locator(`xpath=${xpath}`);
    }

    /**
     * Appointment Customer Name (locator)
     * @param {string} customerName - Customer name to search for
     * @returns {Locator}
     */
    AppointmentCustomerName_Text(customerName = '') {
        const xpath = `//div[@class='fc-title'][contains(text(),'${customerName}')]`;
        return this.page.locator(`xpath=${xpath}`);
    }

    /**
     * Appointment Card element
     * @param {string} customerName - Customer name
     * @returns {Locator}
     */
    AppointmentCard(customerName = '') {
        const xpath = `//a[contains(@class,'fc-time-grid-event')]//div[@class='fc-title'][contains(text(),'${customerName}')]`;
        return this.page.locator(`xpath=${xpath}`);
    }
}

module.exports = { Screen_Calendar };
