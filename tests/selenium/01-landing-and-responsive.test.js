const { expect } = require('chai');
const { By, createDriver, openApp, getBodyText } = require('./helpers/driver');

describe('Selenium Suite 01 — Landing Page, Assets, Liquid Glass & Responsive Layout', function () {
  let driver;

  before(async function () {
    driver = await createDriver();
    await openApp(driver);
  });

  after(async function () {
    if (driver) await driver.quit();
  });

  const expectedHeadings = [
    'Dogzy',
    'AI-POWERED PET CARE',
    'Care that feels',
    'like home.',
    'Everything your dog needs',
    'Popular Breeds',
  ];

  expectedHeadings.forEach((heading) => {
    it(`WEB-LANDING: displays "${heading}" on landing page`, async function () {
      const text = await getBodyText(driver);
      expect(text).to.include(heading);
    });
  });

  const featureTitles = [
    'AI Skin Detection',
    'Smart Diet Plans',
    'Vaccination Guide',
    'Grooming & Breeds',
  ];

  featureTitles.forEach((title) => {
    it(`WEB-FEATURE: renders feature card "${title}"`, async function () {
      const text = await getBodyText(driver);
      expect(text).to.include(title);
    });
  });

  const heroPills = ['Instant AI Scan', 'Tailored Diet', 'Health History'];
  heroPills.forEach((pill) => {
    it(`WEB-PILL: renders hero pill "${pill}"`, async function () {
      const text = await getBodyText(driver);
      expect(text).to.include(pill);
    });
  });

  const popularBreeds = [
    'Labrador Retriever',
    'German Shepherd',
    'Golden Retriever',
    'Bulldog',
  ];

  popularBreeds.forEach((breed) => {
    it(`WEB-BREED-STRIP: renders popular breed "${breed}"`, async function () {
      const text = await getBodyText(driver);
      expect(text).to.include(breed);
    });
  });

  const ctaButtons = ['Log In', 'Create Account', 'Get Started', 'Register Pet', 'Explore all →'];
  ctaButtons.forEach((label) => {
    it(`WEB-CTA: renders clickable button "${label}"`, async function () {
      const btns = await driver.findElements(
        By.xpath(`//button[contains(normalize-space(.), "${label}")]`)
      );
      expect(btns.length).to.be.greaterThan(0);
      expect(await btns[0].isDisplayed()).to.equal(true);
    });
  });

  it('WEB-IMG: all landing page images load with naturalWidth > 0', async function () {
    const imgs = await driver.findElements(By.css('img'));
    expect(imgs.length).to.be.greaterThan(4);
    for (const img of imgs) {
      const loaded = await driver.executeScript(
        'return arguments[0].complete && arguments[0].naturalWidth > 0;',
        img
      );
      expect(loaded).to.equal(true);
    }
  });

  it('WEB-GLASS: Liquid Glass background and glass cards are present', async function () {
    const bgCount = (await driver.findElements(By.css('.liquid-bg'))).length;
    const cardCount = (await driver.findElements(By.css('.glass-card'))).length;
    const capsuleCount = (await driver.findElements(By.css('.glass-capsule'))).length;
    expect(bgCount).to.equal(1);
    expect(cardCount).to.be.greaterThan(4);
    expect(capsuleCount).to.be.greaterThan(3);
  });

  const viewports = [
    { name: 'Desktop Large', w: 1440, h: 900 },
    { name: 'Desktop Standard', w: 1280, h: 800 },
    { name: 'Laptop Compact', w: 1024, h: 768 },
    { name: 'Tablet Portrait', w: 768, h: 1024 },
    { name: 'iPhone 15 Pro', w: 393, h: 852 },
    { name: 'iPhone SE', w: 375, h: 667 },
  ];

  viewports.forEach(({ name, w, h }) => {
    it(`WEB-RESPONSIVE: no horizontal overflow at ${name} (${w}x${h})`, async function () {
      await driver.manage().window().setRect({ width: w, height: h });
      const overflow = await driver.executeScript(
        'return document.documentElement.scrollWidth > window.innerWidth;'
      );
      expect(overflow).to.equal(false);
    });

    it(`WEB-RESPONSIVE: root container remains visible at ${name} (${w}x${h})`, async function () {
      await driver.manage().window().setRect({ width: w, height: h });
      const rootEl = await driver.findElement(By.css('#root'));
      expect(await rootEl.isDisplayed()).to.equal(true);
    });
  });

  afterEach(async function () {
    await driver.manage().window().setRect({ width: 1440, height: 900 });
  });
});
