const { Builder, By, until } = require('selenium-webdriver');
const chrome = require('selenium-webdriver/chrome');
const { expect } = require('chai');

describe('Transform UI', function() {
  this.timeout(20000);
  let driver;

  before(async () => {
    const options = new chrome.Options();
    options.addArguments('--headless=new');
    driver = await new Builder().forBrowser('chrome').setChromeOptions(options).build();
  });

  after(async () => {
    if (driver) await driver.quit();
  });

  it('renders table from sample XML', async () => {
    await driver.get('http://localhost:3000/transform.html');
    await driver.wait(until.elementLocated(By.id('transform')), 5000);
    // ensure stylesheet list is loaded
    await driver.wait(async () => {
      const opts = await driver.findElements(By.css('#xsl option'));
      return opts.length > 0;
    }, 5000);

    await driver.findElement(By.id('transform')).click();
    // Wait for output to contain table row with John Doe (from sample)
    await driver.wait(async () => {
      const out = await driver.findElement(By.id('output')).getText();
      return out.includes('John Doe');
    }, 5000);

    const outText = await driver.findElement(By.id('output')).getText();
    expect(outText).to.include('John Doe');
  });
});
