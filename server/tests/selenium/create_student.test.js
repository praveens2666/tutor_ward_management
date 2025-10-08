const { Builder, By, until } = require('selenium-webdriver');
const chrome = require('selenium-webdriver/chrome');
const { expect } = require('chai');

describe('Create student via API and verify', function() {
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

  it('creates a student and sees it in admin list', async () => {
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

    // Generate a unique student name
    const name = 'Test Student ' + Date.now();
    const student = {
      fullName: name,
      dob: '2000-01-01',
      fatherName: 'Father',
      fatherPhoneNo: '1234567890',
      motherName: 'Mother',
      motherPhoneNo: '0987654321',
      year: '2',
      department: 'CSE',
      semester: '4',
      previousCGPA: 7.5,
      currentSGPA: 8.0
    };

    // Create the student by calling the API from the browser context so cookies are included
    const resText = await driver.executeAsyncScript(function(student, cb) {
      fetch('/api/students', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(student)
      }).then(r => r.text().then(t => cb({ status: r.status, body: t })), e => cb({ error: String(e) }));
    }, student);

    if (resText.error) throw new Error('Student creation failed: ' + resText.error);
    if (resText.status < 200 || resText.status >= 300) throw new Error('Student creation returned ' + resText.status + ': ' + resText.body);

    // Verify by calling the admin students API directly (credentials included in browser context)
    const apiRes = await driver.executeAsyncScript(function(name, cb) {
      fetch('/api/admin/students', { credentials: 'include' })
        .then(r => r.json().then(j => cb({ status: r.status, body: j }))).catch(e => cb({ error: String(e) }));
    }, name);

    if (apiRes.error) throw new Error('Failed to call /api/admin/students: ' + apiRes.error);
    if (apiRes.status !== 200) throw new Error('Admin students API returned ' + apiRes.status + ': ' + JSON.stringify(apiRes.body));
    const students = apiRes.body.students || [];
    const found = students.some(s => s.fullName === name);
    expect(found).to.be.true;
  });
});
