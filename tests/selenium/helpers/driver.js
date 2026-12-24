const { Builder, By, until } = require('selenium-webdriver');
const chrome = require('selenium-webdriver/chrome');

const BASE_URL = process.env.WEB_BASE_URL || 'http://localhost:4173/Dogzy_app/';

async function createDriver() {
  const options = new chrome.Options();
  if (process.env.HEADLESS !== 'false') {
    options.addArguments('--headless=new');
  }
  options.addArguments(
    '--no-sandbox',
    '--disable-dev-shm-usage',
    '--disable-gpu',
    '--window-size=1440,900'
  );

  return new Builder().forBrowser('chrome').setChromeOptions(options).build();
}

async function openApp(driver, session = null) {
  await driver.get(BASE_URL);
  await driver.wait(until.elementLocated(By.css('#root > *')), 10000);
  if (session) {
    await driver.executeScript(
      'localStorage.setItem("dogzy_web_session", JSON.stringify(arguments[0]));',
      session
    );
    await driver.navigate().refresh();
    await driver.wait(until.elementLocated(By.css('#root > *')), 10000);
  } else {
    const hadSession = await driver.executeScript(
      'const had = Boolean(localStorage.getItem("dogzy_web_session")); localStorage.removeItem("dogzy_web_session"); return had;'
    );
    if (hadSession) {
      await driver.navigate().refresh();
      await driver.wait(until.elementLocated(By.css('#root > *')), 10000);
    }
  }
}

async function setReactInput(driver, element, value) {
  await driver.executeScript(
    `const el = arguments[0];
     const val = arguments[1];
     const proto = el.tagName === 'SELECT' ? window.HTMLSelectElement.prototype : window.HTMLInputElement.prototype;
     const setter = Object.getOwnPropertyDescriptor(proto, 'value').set;
     setter.call(el, val);
     el.dispatchEvent(new Event(el.tagName === 'SELECT' ? 'change' : 'input', { bubbles: true }));`,
    element,
    value
  );
}

async function clickByText(driver, tag, text) {
  const xpath =
    tag === 'div'
      ? `//div[contains(normalize-space(.), "${text}") and not(.//div[contains(normalize-space(.), "${text}")])]`
      : `//${tag}[contains(normalize-space(.), "${text}")]`;
  const el = await driver.wait(until.elementLocated(By.xpath(xpath)), 8000);
  await driver.executeScript('arguments[0].scrollIntoView({block:"center"}); arguments[0].click();', el);
  return el;
}

async function getBodyText(driver) {
  return driver.findElement(By.css('body')).getText();
}

module.exports = {
  BASE_URL,
  By,
  until,
  createDriver,
  openApp,
  setReactInput,
  clickByText,
  getBodyText,
};
