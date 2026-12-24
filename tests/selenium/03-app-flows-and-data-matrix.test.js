const { expect } = require('chai');
const { By, createDriver, openApp, clickByText, getBodyText } = require('./helpers/driver');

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

const GROOMING_TOPICS = [
  'Coat Care',
  'Nail Trimming',
  'Ear Cleaning',
  'Dental Hygiene',
  'Paw Care',
];

describe('Selenium Suite 03 — Dashboard, Breeds (60+ checks), Care, Scanner, Profile & Logout', function () {
  let driver;

  before(async function () {
    driver = await createDriver();
    await openApp(driver, TEST_SESSION);
  });

  after(async function () {
    if (driver) await driver.quit();
  });

  describe('Home Dashboard & Pet Passport', function () {
    beforeEach(async function () {
      await openApp(driver, TEST_SESSION);
    });

    const homeElements = [
      'Dogzy',
      'Smart Pet Companion',
      'Healthy',
      'Buddy',
      'Golden Retriever',
      '3 yrs',
      'Skin Disease Scanner',
      'Diet Plan',
      'Vaccines',
      'Grooming',
      'Records',
      'Explore Dog Breeds',
    ];

    homeElements.forEach((label) => {
      it(`WEB-HOME: displays "${label}" on dashboard`, async function () {
        const text = await getBodyText(driver);
        expect(text).to.include(label);
      });
    });
  });

  describe('Breeds Explorer & Detail Tabs Matrix (12 Breeds x 6 checks)', function () {
    ALL_BREEDS.forEach((breed) => {
      it(`WEB-BREED-SEARCH: filters and finds "${breed}"`, async function () {
        await openApp(driver, TEST_SESSION);
        await clickByText(driver, 'div', 'Explore Dog Breeds');
        const searchInput = await driver.findElement(By.css('input[placeholder="Search breeds..."]'));
        await searchInput.clear();
        await searchInput.sendKeys(breed);
        const text = await getBodyText(driver);
        expect(text).to.include(breed);
      });

      it(`WEB-BREED-DETAIL: opens "${breed}" and renders Origin/Lifespan/Size`, async function () {
        await openApp(driver, TEST_SESSION);
        await clickByText(driver, 'div', 'Explore Dog Breeds');
        await clickByText(driver, 'span', breed);
        const text = await getBodyText(driver);
        expect(text).to.include('BREED GUIDE');
        expect(text).to.include('Origin');
        expect(text).to.include('Lifespan');
        expect(text).to.include('Size');
      });

      ['Overview', 'Vaccines', 'Diet', 'Grooming'].forEach((tab) => {
        it(`WEB-BREED-TAB: "${breed}" -> "${tab}" tab renders content`, async function () {
          await openApp(driver, TEST_SESSION);
          await clickByText(driver, 'div', 'Explore Dog Breeds');
          await clickByText(driver, 'span', breed);
          await clickByText(driver, 'button', tab);
          const text = await getBodyText(driver);
          expect(text.length).to.be.greaterThan(40);
        });
      });
    });
  });

  describe('Grooming & Care Matrix (5 Topics x 4 checks)', function () {
    GROOMING_TOPICS.forEach((topic) => {
      it(`WEB-GROOMING-LIST: displays "${topic}" in Care tab`, async function () {
        await openApp(driver, TEST_SESSION);
        await clickByText(driver, 'button', 'Care');
        const text = await getBodyText(driver);
        expect(text).to.include(topic);
      });

      ['Overview', 'Steps', 'Recommended Tools'].forEach((section) => {
        it(`WEB-GROOMING-DETAIL: "${topic}" displays "${section}" section`, async function () {
          await openApp(driver, TEST_SESSION);
          await clickByText(driver, 'button', 'Care');
          await clickByText(driver, 'div', topic);
          const text = await getBodyText(driver);
          expect(text).to.include(section);
        });
      });
    });
  });

  describe('Vaccination Tips Across All 12 Breeds', function () {
    ALL_BREEDS.forEach((breed) => {
      it(`WEB-VACCINE: displays vaccination tips for "${breed}"`, async function () {
        await openApp(driver, { ...TEST_SESSION, petBreed: breed });
        await clickByText(driver, 'div', 'Vaccines');
        const text = await getBodyText(driver);
        expect(text).to.include('Vaccination Tips');
        expect(text).to.include(breed);
        expect(text).to.include('Key Considerations');
      });
    });
  });

  describe('AI Skin Scanner, Diet Plan, Records & Profile Logout', function () {
    it('WEB-SCAN: renders AI Skin Scanner upload zone and 4 photo tips', async function () {
      await openApp(driver, TEST_SESSION);
      await clickByText(driver, 'button', 'Scan');
      const text = await getBodyText(driver);
      expect(text).to.include('AI Skin Scanner');
      expect(text).to.include('Choose Photo');
      expect(text).to.include('Bright natural light');
      expect(text).to.include('Sharp & focused');
      expect(text).to.include('Close-up shot');
      expect(text).to.include('Part the fur');
    });

    it('WEB-DIET: navigates to Diet Plan and displays selected breed badge', async function () {
      await openApp(driver, TEST_SESSION);
      await clickByText(driver, 'div', 'Diet Plan');
      const text = await getBodyText(driver);
      expect(text).to.include('Diet Plan');
      expect(text).to.include('Golden Retriever');
    });

    it('WEB-RECORDS: navigates to Health Records view', async function () {
      await openApp(driver, TEST_SESSION);
      await clickByText(driver, 'button', 'Records');
      const text = await getBodyText(driver);
      expect(text).to.include('Health Records');
    });

    it('WEB-PROFILE-01: displays user and pet information on Profile page', async function () {
      await openApp(driver, TEST_SESSION);
      await clickByText(driver, 'button', 'Profile');
      const text = await getBodyText(driver);
      expect(text).to.include('Personal Information');
      expect(text).to.include('Pet Information');
      expect(text).to.include('kaviya@gmail.com');
    });

    it('WEB-PROFILE-02: Edit button switches profile rows to editable inputs', async function () {
      await openApp(driver, TEST_SESSION);
      await clickByText(driver, 'button', 'Profile');
      await clickByText(driver, 'button', 'Edit');
      const inputs = await driver.findElements(By.css('input[type="text"]'));
      expect(inputs.length).to.be.greaterThan(3);
    });

    it('WEB-LOGOUT: logging out returns directly to Welcome / Get Started page', async function () {
      await openApp(driver, TEST_SESSION);
      await clickByText(driver, 'button', 'Profile');
      await clickByText(driver, 'button', 'Log out');
      const confirmBtns = await driver.findElements(By.xpath('//button[normalize-space(.)="Log out"]'));
      await confirmBtns[confirmBtns.length - 1].click();
      const text = await getBodyText(driver);
      expect(text).to.include('Care that feels');
      expect(text).to.include('Get Started');
    });
  });
});
