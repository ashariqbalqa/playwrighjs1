class LoginPage {
  constructor(page) {
    this.page = page;
    this.usernameInput = page.locator('#login-email');
    this.passwordInput = page.locator('#login-password');
    this.loginButton = page.locator('//button[@type="submit"]');
  }

  async goto() {
    try {
      await this.page.goto('/', { timeout: 60000, waitUntil: 'domcontentloaded' });
      console.log('✓ Page loaded successfully');
    } catch (error) {
      console.log('✗ Failed to load page:', error.message);
      throw error;
    }
  }

  async login(username, password) {
    try {
      await this.usernameInput.waitFor({ state: 'visible', timeout: 30000 });
      await this.usernameInput.fill(username);
      await this.passwordInput.fill(password);
      await this.loginButton.click();
      await this.page.waitForLoadState('domcontentloaded', { timeout: 30000 });
    } catch (error) {
      console.log('? Login failed:', error.message);
      throw error;
    }
  }
}

module.exports = { LoginPage };
