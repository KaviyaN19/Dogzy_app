const { expect } = require('chai');
const { By, createDriver, openApp, setReactInput, clickByText, getBodyText } = require('./helpers/driver');

const TEST_SESSION = {
  email: 'kaviya@gmail.com',
  fullName: 'Kaviya',
  petName: 'Buddy',
  petAge: '3',
  petBreed: 'Golden Retriever',
  petImageURL: '',
};

const ALL_BREEDS = [
  'Labrador Retriever',
  'German Shepherd',
  'Golden Retriever',
  'Bulldog',
  'Poodle',
  'Beagle',
  'Rottweiler',
  'Doberman Pinscher',
  'Siberian Husky',
  'Pug',
  'Chihuahua',
  'Boxer',
];

const GROOMING_TOOLS = [
  { topic: 'Coat Care', tools: ['Slicker brush', 'Undercoat rake', 'Dog-friendly shampoo'] },
  { topic: 'Nail Trimming', tools: ['Guillotine trimmer', 'Nail grinder', 'Styptic powder'] },
  { topic: 'Ear Cleaning', tools: ['Vet ear cleaner', 'Cotton pads'] },
  { topic: 'Dental Hygiene', tools: ['Dog toothbrush', 'Dog toothpaste', 'Dental chews'] },
  { topic: 'Paw Care', tools: ['Paw balm', 'Small grooming scissors'] },
];

describe('Selenium Suite 04 — Extended Breed Search, Grooming Tools, Accessibility & Page Integrity Matrix', function () {
  let driver;

  before(async function () {
    driver = await createDriver();
  });

  after(async function () {
    if (driver) await driver.quit();
  });

  describe('Breed Search Case-Insensitivity & Partial Match Matrix (40 checks)', function () {
    before(async function () {
      await openApp(driver, TEST_SESSION);
      await clickByText(driver, 'div', 'Explore Dog Breeds');
    });

    ALL_BREEDS.forEach((breed) => {
      const lowerPrefix = breed.slice(0, 4).toLowerCase();
      const upperPrefix = breed.slice(0, 4).toUpperCase();

      it(`WEB-SEARCH-LOWER: "${lowerPrefix}" matches "${breed}"`, async function () {
        const input = await driver.findElement(By.css('input[placeholder="Search breeds..."]'));
        await setReactInput(driver, input, lowerPrefix);
        const text = await getBodyText(driver);
        expect(text).to.include(breed);
      });

      it(`WEB-SEARCH-UPPER: "${upperPrefix}" matches "${breed}"`, async function () {
        const input = await driver.findElement(By.css('input[placeholder="Search breeds..."]'));
        await setReactInput(driver, input, upperPrefix);
        const text = await getBodyText(driver);
        expect(text).to.include(breed);
      });

      it(`WEB-BREED-IMG: "${breed}" card image loads cleanly`, async function () {
        const imgs = await driver.findElements(By.css(`img[alt="${breed}"]`));
        expect(imgs.length).to.be.greaterThan(0);
        const loaded = await driver.executeScript(
          'return arguments[0].complete && arguments[0].naturalWidth > 0;',
          imgs[0]
        );
        expect(loaded).to.equal(true);
      });
    });

    ['xyz123', 'unknownbreed', 'cat', '999'].forEach((noMatch) => {
      it(`WEB-SEARCH-EMPTY: "${noMatch}" returns zero breed cards`, async function () {
        const input = await driver.findElement(By.css('input[placeholder="Search breeds..."]'));
        await setReactInput(driver, input, noMatch);
        const imgs = await driver.findElements(By.css('.breeds-grid img'));
        expect(imgs.length).to.equal(0);
      });
    });

    ALL_BREEDS.forEach((breed) => {
      it(`WEB-SEARCH-RESET: clearing search restores "${breed}"`, async function () {
        const input = await driver.findElement(By.css('input[placeholder="Search breeds..."]'));
        await setReactInput(driver, input, '');
        const text = await getBodyText(driver);
        expect(text).to.include(breed);
      });
    });
  });

  describe('Grooming Recommended Tools & Back Navigation Matrix (20 checks)', function () {
    before(async function () {
      await openApp(driver, TEST_SESSION);
      await clickByText(driver, 'button', 'Care');
    });

    GROOMING_TOOLS.forEach(({ topic, tools }) => {
      tools.forEach((tool, idx) => {
        it(`WEB-GROOM-TOOL: "${topic}" lists tool "${tool}"`, async function () {
          if (idx === 0) await clickByText(driver, 'div', topic);
          const text = await getBodyText(driver);
          expect(text).to.include(tool);
        });
      });

      it(`WEB-GROOM-BACK: "${topic}" back button returns to Grooming & Care list`, async function () {
        const backBtn = await driver.findElement(By.css('button[aria-label="Go back"]'));
        await backBtn.click();
        const text = await getBodyText(driver);
        expect(text).to.include('Grooming & Care');
      });
    });
  });

  describe('Document Metadata, Navigation & Accessibility Checks (22 checks)', function () {
    const pages = ['Home', 'Scan', 'Records', 'Care', 'Profile'];

    before(async function () {
      await openApp(driver, TEST_SESSION);
    });

    pages.forEach((tab) => {
      it(`WEB-A11Y-TITLE: page title is set on "${tab}"`, async function () {
        await clickByText(driver, 'button', tab);
        const title = await driver.getTitle();
        expect(title).to.include('Dogzy');
      });

      it(`WEB-A11Y-NAV: "${tab}" tab renders non-empty main content`, async function () {
        const mainText = await driver.findElement(By.css('main')).getText();
        expect(mainText.trim().length).to.be.greaterThan(10);
      });

      it(`WEB-A11Y-OVERFLOW: "${tab}" has zero horizontal scroll overflow`, async function () {
        const overflow = await driver.executeScript(
          'return document.documentElement.scrollWidth > window.innerWidth;'
        );
        expect(overflow).to.equal(false);
      });

      it(`WEB-A11Y-MOBILE: "${tab}" fits cleanly on 390x844 mobile viewport`, async function () {
        await driver.manage().window().setRect({ width: 390, height: 844 });
        const overflow = await driver.executeScript(
          'return document.documentElement.scrollWidth > window.innerWidth;'
        );
        expect(overflow).to.equal(false);
        await driver.manage().window().setRect({ width: 1440, height: 900 });
      });
    });

    ['Log out', 'Delete Account'].forEach((modalAction) => {
      it(`WEB-PROFILE-MODAL-${modalAction}: opens and cancels confirmation dialog`, async function () {
        await clickByText(driver, 'button', 'Profile');
        await clickByText(driver, 'button', modalAction);
        const text = await getBodyText(driver);
        expect(text).to.include('Cancel');
        await clickByText(driver, 'button', 'Cancel');
      });
    });
  });
});
