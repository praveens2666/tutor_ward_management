const puppeteer = require('puppeteer');
const { expect } = require('chai');

describe('Admin login flow (puppeteer)', function() {
  this.timeout(30000);
  let browser, page;

  before(async () => {
    browser = await puppeteer.launch({ args: ['--no-sandbox', '--disable-setuid-sandbox'] });
    page = await browser.newPage();
  });

  after(async () => {
    if (browser) await browser.close();
  });

  it('logs in and redirects to admin.html', async () => {
    await page.goto('http://localhost:3000/login.html');
    await page.type('#email', process.env.TEST_ADMIN_EMAIL || 'amashdgll@gmail.com');
    await page.type('#password', process.env.TEST_ADMIN_PASSWORD || 'R6eTmY+NTUIRcxhl');
    await Promise.all([
      page.click('form#loginForm button[type="submit"]'),
      page.waitForNavigation({ waitUntil: 'networkidle0', timeout: 10000 })
    ]);

    const url = page.url();
    expect(url.endsWith('/admin.html') || url.endsWith('/app')).to.be.true;
  });
});
