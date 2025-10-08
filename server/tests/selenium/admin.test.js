const { Builder, By, until } = require('selenium-webdriver');
const chrome = require('selenium-webdriver/chrome');
const { expect } = require('chai');

describe('Admin login flow', function() {
  this.timeout(30000);
  let driver;

  before(async () => {
    const options = new chrome.Options();
    options.addArguments('--headless=new');
    driver = await new Builder().forBrowser('chrome').setChromeOptions(options).build();
  });

  after(async () => {
    if (driver) await driver.quit();
  });

  it('logs in and redirects to admin page', async () => {
    await driver.get('http://localhost:3000/login.html');
    await driver.wait(until.elementLocated(By.id('email')), 5000);
    await driver.findElement(By.id('email')).sendKeys(process.env.TEST_ADMIN_EMAIL || 'amashdgll@gmail.com');
    await driver.findElement(By.id('password')).sendKeys(process.env.TEST_ADMIN_PASSWORD || 'R6eTmY+NTUIRcxhl');
    await driver.findElement(By.css('form#loginForm button[type="submit"]')).click();

    // Wait for navigation; login.html uses fetch and then window.location.href
    await driver.wait(async () => {
      const url = await driver.getCurrentUrl();
      return url.endsWith('/admin.html') || url.endsWith('/app');
    }, 10000);

    const current = await driver.getCurrentUrl();
    expect(current).to.satisfy(u => u.endsWith('/admin.html') || u.endsWith('/app'));
  });
});
