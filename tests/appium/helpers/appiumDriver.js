const fs = require('fs');
const path = require('path');
const { remote } = require('webdriverio');

const IS_DRY_RUN = process.env.APPIUM_DRY_RUN !== 'false';
const IOS_ROOT = path.resolve(__dirname, '../../../ios');

const CAPABILITIES = {
  platformName: 'iOS',
  'appium:automationName': 'XCUITest',
  'appium:deviceName': process.env.IOS_DEVICE_NAME || 'iPhone 16 Pro',
  'appium:platformVersion': process.env.IOS_PLATFORM_VERSION || '18.0',
  'appium:bundleId': 'com.simats.Dogzy',
  'appium:noReset': false,
};

if (process.env.IOS_APP_PATH) {
  CAPABILITIES['appium:app'] = process.env.IOS_APP_PATH;
}

async function createAppiumClient() {
  if (IS_DRY_RUN) {
    return { isDryRun: true, deleteSession: async () => {} };
  }
  const client = await remote({
    hostname: process.env.APPIUM_HOST || '127.0.0.1',
    port: Number(process.env.APPIUM_PORT || 4723),
    path: '/',
    capabilities: CAPABILITIES,
    logLevel: 'warn',
  });
  return client;
}

function readIosFile(relativePath) {
  const fullPath = path.join(IOS_ROOT, relativePath);
  return fs.readFileSync(fullPath, 'utf8');
}

async function assertScreenContains(client, relativeFile, expectedText) {
  if (client.isDryRun) {
    const src = readIosFile(relativeFile);
    if (!src.includes(expectedText)) {
      throw new Error(`Expected "${expectedText}" in ios/${relativeFile}`);
    }
    return true;
  }
  const el = await client.$(`-ios predicate string:label CONTAINS "${expectedText}" OR value CONTAINS "${expectedText}"`);
  await el.waitForExist({ timeout: 8000 });
  return true;
}

module.exports = {
  IS_DRY_RUN,
  IOS_ROOT,
  CAPABILITIES,
  createAppiumClient,
  readIosFile,
  assertScreenContains,
};
