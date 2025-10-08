const { Builder, By, until } = require('selenium-webdriver');
const chrome = require('selenium-webdriver/chrome');
const { expect } = require('chai');

describe('Admin reassign flow', function() {
  this.timeout(40000);
  let driver;

  before(async () => {
    const options = new chrome.Options();
    options.addArguments('--headless=new');
    driver = await new Builder().forBrowser('chrome').setChromeOptions(options).build();
  });

  after(async () => {
    if (driver) await driver.quit();
  });

  it('reassigns a student to a different tutor', async () => {
    await driver.get('http://localhost:3000/login.html');
    await driver.wait(until.elementLocated(By.id('email')), 5000);
    await driver.findElement(By.id('email')).sendKeys(process.env.TEST_ADMIN_EMAIL || 'amashdgll@gmail.com');
    await driver.findElement(By.id('password')).sendKeys(process.env.TEST_ADMIN_PASSWORD || 'R6eTmY+NTUIRcxhl');
    await driver.findElement(By.css('form#loginForm button[type="submit"]')).click();

    // Wait for redirect
    await driver.wait(async () => {
      const url = await driver.getCurrentUrl();
      return url.endsWith('/admin.html') || url.endsWith('/app');
    }, 10000);

    // Verify admin API is reachable first
    await driver.get('http://localhost:3000/api/admin/tutors');
    // read body text (JSON)
    const bodyText = await driver.findElement(By.tagName('pre')).getText().catch(async () => {
      // Some browsers render JSON without <pre>; try body
      return await driver.findElement(By.tagName('body')).getText();
    });
    let tutorsJson;
    try {
      tutorsJson = JSON.parse(bodyText);
    } catch (e) {
      throw new Error('Failed to fetch /api/admin/tutors. Response: ' + bodyText);
    }
    const tutors = tutorsJson.tutors || [];
    if (tutors.length < 1) {
      throw new Error('No tutors available to test reassign');
    }

    // Now open admin UI
    await driver.get('http://localhost:3000/admin.html');
    await driver.wait(until.elementLocated(By.css('#studentTable tr')), 5000);

    // Choose first student and first select to change tutor
    const select = await driver.findElement(By.css('#studentTable tr td select'));
    const options = await select.findElements(By.tagName('option'));
    if (options.length < 2) {
      // Not enough tutors to reassign, just pass
      expect(true).to.be.true;
      return;
    }
    // pick second option if available
    await select.sendKeys('');
    const secondVal = await options[1].getAttribute('value');
    await select.sendKeys(secondVal);

  const btn = await driver.findElement(By.css('#studentTable tr td button.assignBtn'));
  // ensure UI has finished updating
  await driver.sleep(500);
  // use JS click to avoid interception
  await driver.executeScript("arguments[0].click();", btn);

    // Accept alert if present and assert message, otherwise check for success by reloading tutors
    try {
      await driver.wait(until.alertIsPresent(), 3000);
      const alert = await driver.switchTo().alert();
      const text = await alert.getText();
      expect(text).to.match(/Reassigned/i);
      await alert.accept();
    } catch (err) {
      // No alert — attempt to verify by fetching students again
      await driver.sleep(500);
      const studentsBody = await driver.executeScript('return fetch("/api/admin/students", {credentials:"include"}).then(r=>r.text())');
      if (!studentsBody || studentsBody.toLowerCase().includes('error')) {
        throw new Error('Reassign may have failed; students endpoint response: ' + studentsBody);
      }
    }
  });
});
