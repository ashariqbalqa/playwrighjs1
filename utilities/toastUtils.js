/**
 * ToastUtils - Utility class for verifying toast notifications
 */
class ToastUtils {
  /**
   * Verify the most recent toast's title & message.
   * @param {object} page - Playwright page object
   * @param {object} expect - Playwright expect object
   * @param {string} expectedTitle - e.g., "Success"
   * @param {string} expectedMessage - e.g., "Downloaded Successfully"
   * @param {number} timeoutSeconds - wait time for toast to appear (default: 10)
   */
  static async verifyToast(page, expect, expectedTitle, expectedMessage, timeoutSeconds = 10) {
    // Last toast title
    const toastTitleLocator = page.locator("(//div[contains(@class,'toast-title')])[last()]");
    await toastTitleLocator.waitFor({ state: 'visible', timeout: timeoutSeconds * 1000 });
    const actualTitle = (await toastTitleLocator.textContent()).trim();
    expect(actualTitle).toBe(expectedTitle);

    // Last toast description/message
    const toastMsgLocator = page.locator(
      "(//div[contains(@class,'toast-description') or contains(@class,'toast-message')])[last()]"
    );
    await toastMsgLocator.waitFor({ state: 'visible', timeout: timeoutSeconds * 1000 });
    const actualMsg = (await toastMsgLocator.textContent()).trim();
    expect(actualMsg).toBe(expectedMessage);
  }
}

module.exports = { ToastUtils };
