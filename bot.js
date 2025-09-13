const TelegramBot = require('node-telegram-bot-api');
require('dotenv').config();

const puppeteer = require('puppeteer-extra');
const StealthPlugin = require('puppeteer-extra-plugin-stealth');
puppeteer.use(StealthPlugin());

let browser, page, bot;

const init = async () => {
  browser = await puppeteer.launch({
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

  page = await browser.newPage();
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
}


bot = new TelegramBot(process.env.TELEGRAM_BOT_TOKEN, { polling: true });

function isSignalMessage(message) {
  const lines = message.trim().split('\n');

  if (lines.length < 6) return false; // Minimum number of lines not met

  // Define regex patterns
  const line1 = /^[\u{1F1E6}-\u{1F1FF}]{2}?\s?[A-Z]{3}\/[A-Z]{3}\s?[\u{1F1E6}-\u{1F1FF}]{2}?.*$/u;
  const line2 = /^🕘 Expiration \d+[MHS]$/i;
  const line3 = /^⏺️ Entry at \d{1,2}:\d{2}$/;
  const line4 = /^🟩 BUY$|^🟥 SELL$/i;
  const line5 = /^$/; // Empty line
  const line6 = /^🔼 Martingale levels*/;

  // Check required lines
  console.log(1)
  if (!line1.test(lines[0])) return false;
  console.log(2)
  if (!line2.test(lines[1])) return false;
  console.log(3)
  if (!line3.test(lines[2])) return false;
  console.log(4)
  if (!line4.test(lines[3])) return false;
  console.log(5)
  if (!line5.test(lines[4])) return false;
  console.log(6)
  if (!line6.test(lines[5])) return false;
  console.log(7)

  // Optional: Check martingale levels (can be 0 or more)
  const martingalePattern = /^\d️⃣ level at \d{1,2}:\d{2}$/;
  for (let i = 6; i < lines.length; i++) {
    if (lines[i].trim() === '') continue;
    if (!martingalePattern.test(lines[i])) break; // If it doesn't match, break (the rest can be marketing)
  }

  return true;
}

function wait(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

init().then(async () => {
  bot.on('message', async (msg) => {
    const chatId = msg.chat.id;
    const text = msg.text;
    const targetChannelUsername = "yousefftraderusa";
    if(msg.chat.username === targetChannelUsername){
      console.log(`Message from channel: ${text}`);
      if (isSignalMessage(text)) {
        await bot.sendMessage(chatId, `Received signal: ${text}`);

        await page.waitForSelector('div.value__val input', { visible: true });
        const currency = text.match(/[A-Z]{3}\/[A-Z]{3}/);
        if (!currency) {
          await bot.sendMessage(chatId, `Invalid currency format in signal: ${text}`);
          return;
        }
        console.log('Currency:', currency[0]);
        await page.click('.pair-number-wrap');
        await page.waitForSelector('.search__field', {visible: true});
        await page.type('.search__field', currency[0], { delay: 50 });
        await page.click('.alist__link');
        const entry = text.match(/\d{1,2}:\d{2}/);
        if (!entry) {
          await bot.sendMessage(chatId, `Invalid entry time format in signal: ${text}`);
          return;
        }
        console.log('Entry time:', entry[0]);
        const now = new Date()
        console.log(entry[0].split(':')[0], entry[0].split(':')[1], now.getHours(), now.getMinutes(), now.getSeconds());
        console.log(entry[0].split(':')[0] * 3600 + entry[0].split(':')[1] * 60 - (now.getHours() * 3600 + now.getMinutes() * 60 + now.getSeconds()))
        await wait(1000 * (entry[0].split(':')[0] * 3600 + entry[0].split(':')[1] * 60 - (now.getHours() * 3600 + now.getMinutes() * 60 + now.getSeconds())));

        let money = 5;
        while (true) {
          await page.waitForSelector('div.value__val input', { visible: true });
          const initialCount = await page.$$eval('div.deals-list__item', els => els.length);
          console.log('Initial count:', initialCount);

          await page.click('div.value__val input');
          await page.keyboard.press('Backspace');
          await page.keyboard.press('Backspace');
          await page.keyboard.press('Backspace');
          await page.keyboard.press('Backspace');
          await page.keyboard.press('Backspace');
          await page.keyboard.type(String(money));
          if (text.includes('BUY')) {
            console.log('BUY');
            await page.click('.btn-call');
          }
          else if (text.includes('SELL')) {
            console.log('SELL');
            await page.click('.btn-put');
          }
  
          await page.waitForFunction(
            (selector, initialCount) => {
              return document.querySelectorAll(selector).length > initialCount;
            },
            {timeout: 0},
            'div.deals-list__item',
            initialCount
          );
  
          const newDealContent = await page.$$eval('div.deals-list__item', els => {
            const newDiv = els[0];
            return newDiv.textContent.trim();
          });
          const arr = newDealContent.split('$')
          console.log(arr)
          await bot.sendMessage(chatId, `Trade result: Pay-${arr[1]} | Earn-${arr[3]}`);
  
          if (Number(arr[3]) > 0) {
            money = 5;
          } else {
            money = money * 2;
          }
          
          await wait(5 * 60 * 1000);
        }
      }
      else {
        await bot.sendMessage(chatId, `Invalid signal format.`);
      } 
    }
    else{
      console.log(`Message from user: ${text}`);
    }
  });
});

setInterval(() => {}, 1000 * 60 * 60);