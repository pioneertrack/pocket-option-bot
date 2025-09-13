require('dotenv').config();

const puppeteer = require('puppeteer-extra');
const StealthPlugin = require('puppeteer-extra-plugin-stealth');
puppeteer.use(StealthPlugin());

async function executeTrade(signal) {
  const browser = await puppeteer.launch({
    headless: false,
    args: [
        "--start-maximized",
        "--disable-extensions-except=./plugin",
        "--load-extension=./plugin",
        "--disable-web-security",
        "--disable-features=IsolateOrigins,site-per-process",
        "--allow-running-insecure-content",
        "--disable-blink-features=AutomationControlled",
        "--no-sandbox",
        "--mute-audio",
        "--no-zygote",
        "--no-xshm",
        "--no-first-run",
        "--no-default-browser-check",
        "--disable-dev-shm-usage",
        "--disable-gpu",
        "--enable-webgl",
        "--ignore-certificate-errors",
        "--lang=en-US,en;q=0.9",
        "--password-store=basic",
        "--disable-gpu-sandbox",
        "--disable-software-rasterizer",
        "--disable-background-timer-throttling",
        "--disable-backgrounding-occluded-windows",
        "--disable-renderer-backgrounding",
        "--disable-infobars",
        "--disable-breakpad",
        "--disable-canvas-aa",
        "--disable-2d-canvas-clip-aa",
        "--disable-gl-drawing-for-tests",
        "--enable-low-end-device-mode"
    ],
    defaultViewport: null,
    userDataDir: './user_data',
  });

  const page = await browser.newPage();
  await page.setUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/137.0.0.0 Safari/537.36');
  await page.setExtraHTTPHeaders({
    'Accept-Language': 'en-US,en;q=0.9',
  });
  await page.evaluateOnNewDocument(() => {
    Object.defineProperty(navigator, 'webdriver', { get: () => false });
    Object.defineProperty(navigator, 'languages', { get: () => ['en-US', 'en'] });
    Object.defineProperty(navigator, 'plugins', { get: () => [1, 2, 3] });
  });
  await page.setViewport({
    width: 1366,
    height: 768,
    deviceScaleFactor: 1,
    isMobile: false,
    hasTouch: false,
  });await page.setRequestInterception(true);
  page.on('request', (req) => {
      if (req.resourceType() == 'font' || req.resourceType() == 'image') {
          req.abort();
      } else {
          req.continue();
      }
  });
  await page.evaluateOnNewDocument(() => {
      // Pass webdriver check
      Object.defineProperty(navigator, 'webdriver', {
          get: () => false,
      });
  });
  await page.evaluateOnNewDocument(() => {
      // Pass chrome check
      window.chrome = {
          runtime: {},
          // etc.
      };
  });
  await page.evaluateOnNewDocument(() => {
      //Pass notifications check
      const originalQuery = window.navigator.permissions.query;
      return window.navigator.permissions.query = (parameters) => (
          parameters.name === 'notifications' ?
              Promise.resolve({ state: Notification.permission }) :
              originalQuery(parameters)
      );
  });
  await page.evaluateOnNewDocument(() => {
      // Overwrite the `plugins` property to use a custom getter.
      Object.defineProperty(navigator, 'plugins', {
          // This just needs to have `length > 0` for the current test,
          // but we could mock the plugins too if necessary.
          get: () => [1, 2, 3, 4, 5],
      });
  });
  await page.evaluateOnNewDocument(() => {
      // Overwrite the `languages` property to use a custom getter.
      Object.defineProperty(navigator, 'languages', {
          get: () => ['en-US', 'en'],
      });
  });
  page.on('error', (err) => {
      if (err && err.message && err.message.indexOf('crashed') >= 0)
          setTimeout(() => page.reload(), 1000);
      console.error("page error:", err);
  });
  const detected = await page.evaluate(() => {
    return navigator.webdriver || window._phantom || window.callPhantom;
  });
  console.log('Bot detected?', detected);


  await page.goto('https://pocketoption.com/en/cabinet/demo-quick-high-low/',{waitUntil:'load', timeout: 0});

  // Wait and enter credentials
  /*await page.waitForSelector('input[name="email"]');
  await page.type('input[name="email"]', process.env.PO_EMAIL, { delay: 50 });
  await page.type('input[name="password"]', process.env.PO_PASSWORD, { delay: 50 });
  await page.click('button[type="submit"]');*/
  await page.waitForSelector('div.value__val input', { visible: true });
  const initialCount = await page.$$eval('div.deals-list__item', els => els.length);
  console.log('Initial count:', initialCount);

  await page.click('div.value__val input');

  let money = 5
  await page.keyboard.press('Backspace');
  await page.keyboard.press('Backspace');
  await page.keyboard.press('Backspace');
  await page.keyboard.press('Backspace');
  await page.keyboard.press('Backspace');
  await page.keyboard.type(String(money));
  await page.click('.btn-call');

  await page.waitForFunction(
    (selector, initialCount) => {
      return document.querySelectorAll(selector).length > initialCount;
    },
    {},
    'div.deals-list__item',
    initialCount
  );

  const newDealContent = await page.$$eval('div.deals-list__item', els => {
    const newDiv = els[els.length - 1];
    return newDiv.textContent.trim();
  });


  // browser.close(); // Uncomment later
  return newDealContent
}

module.exports = { executeTrade };
