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
    await driver.executeScript('localStorage.removeItem("dogzy_web_session");');
  }
}

async function clickByText(driver, tag, text) {
  const xpath = `//${tag}[contains(normalize-space(.), "${text}")]`;
  const el = await driver.wait(until.elementLocated(By.xpath(xpath)), 8000);
  await driver.executeScript('arguments[0].scrollIntoView({block:"center"});', el);
  await el.click();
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
  clickByText,
  getBodyText,
};
