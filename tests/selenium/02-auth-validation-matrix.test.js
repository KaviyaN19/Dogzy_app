const { expect } = require('chai');
const { By, createDriver, openApp, setReactInput, clickByText, getBodyText } = require('./helpers/driver');

const BREEDS = [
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

describe('Selenium Suite 02 — Login, SignUp & Forgot Password Validation Matrix', function () {
  let driver;

  before(async function () {
    driver = await createDriver();
  });

  after(async function () {
    if (driver) await driver.quit();
  });

  describe('Login Page UI & Validation', function () {
    before(async function () {
      await openApp(driver);
      await clickByText(driver, 'button', 'Log In');
    });

    it('WEB-LOGIN-01: renders 2-column split portal and Sign In card', async function () {
      const text = await getBodyText(driver);
      expect(text).to.include('DOGZY MEMBER PORTAL');
      expect(text).to.include('Sign In');
    });

    it('WEB-LOGIN-02: renders Golden Retriever image cleanly', async function () {
      const img = await driver.findElement(By.css('img[alt="Dogzy pet"]'));
      const loaded = await driver.executeScript(
        'return arguments[0].complete && arguments[0].naturalWidth > 0;',
        img
      );
      expect(loaded).to.equal(true);
    });

    it('WEB-LOGIN-03: toggles password visibility on eye button click', async function () {
      const passInput = await driver.findElement(By.css('input[placeholder="Enter your password"]'));
      expect(await passInput.getAttribute('type')).to.equal('password');
      const toggle = await driver.findElement(By.css('button[aria-label="Toggle password visibility"]'));
      await toggle.click();
      expect(await passInput.getAttribute('type')).to.equal('text');
      await toggle.click();
      expect(await passInput.getAttribute('type')).to.equal('password');
    });

    const invalidEmails = [
      'user@yahoo.com',
      'user@outlook.com',
      'user@icloud.com',
      'plainusername',
      'test@gmail.co',
      'admin@dogzy.app',
      'a@b.c',
      'test.gmail.com',
      'user@hotmail.com',
      'empty',
    ];

    invalidEmails.forEach((badEmail, idx) => {
      it(`WEB-LOGIN-EMAIL-${idx + 1}: rejects non-@gmail.com email "${badEmail}"`, async function () {
        const emailInput = await driver.findElement(By.css('input[type="email"]'));
        await setReactInput(driver, emailInput, badEmail === 'empty' ? '' : badEmail);
        await clickByText(driver, 'button', 'Login');
        const text = await getBodyText(driver);
        expect(text).to.include('Email must end with @gmail.com');
      });
    });

    const shortPasswords = ['1', '12', '123', '1234', '12345', '123456', '1234567'];
    shortPasswords.forEach((pwd, idx) => {
      it(`WEB-LOGIN-PWD-${idx + 1}: rejects short password (${pwd.length} chars)`, async function () {
        const emailInput = await driver.findElement(By.css('input[type="email"]'));
        const passInput = await driver.findElement(By.css('input[placeholder="Enter your password"]'));
        await setReactInput(driver, emailInput, 'valid@gmail.com');
        await setReactInput(driver, passInput, pwd);
        await clickByText(driver, 'button', 'Login');
        const text = await getBodyText(driver);
        expect(text).to.include('Password must be at least 8 characters');
      });
    });

    it('WEB-LOGIN-NAV-01: navigates to Sign Up via Sign Up link', async function () {
      await clickByText(driver, 'button', 'Sign Up');
      const text = await getBodyText(driver);
      expect(text).to.include('Create Account');
    });

    it('WEB-LOGIN-NAV-02: navigates to Forgot Password page', async function () {
      await clickByText(driver, 'button', 'Log In');
      await clickByText(driver, 'button', 'Forgot Password?');
      const text = await getBodyText(driver);
      expect(text).to.include('Reset Password');
    });

    it('WEB-LOGIN-NAV-03: clicking Dogzy logo returns to Landing Page', async function () {
      await clickByText(driver, 'button', 'Dogzy');
      const text = await getBodyText(driver);
      expect(text).to.include('Everything your dog needs');
    });
  });

  describe('SignUp Page UI, Breed Matrix & Password Rules', function () {
    before(async function () {
      await openApp(driver);
      await clickByText(driver, 'button', 'Create Account');
    });

    it('WEB-SIGNUP-01: renders Account Details and Pet Profile cards', async function () {
      const text = await getBodyText(driver);
      expect(text).to.include('Account Details');
      expect(text).to.include('Pet Profile');
    });

    BREEDS.forEach((breed, idx) => {
      it(`WEB-SIGNUP-BREED-${idx + 1}: selecting "${breed}" updates live breed preview`, async function () {
        const select = await driver.findElement(By.css('select'));
        await setReactInput(driver, select, breed);
        const text = await getBodyText(driver);
        expect(text).to.include(breed);
      });
    });

    const passwordCases = [
      { pwd: 'short' },
      { pwd: 'lowercase1' },
      { pwd: 'lowercaseonly' },
      { pwd: 'UPPERCASEONLY' },
      { pwd: 'ValidPass1!' },
      { pwd: 'Dogzy2026@' },
      { pwd: 'Ab1' },
      { pwd: 'NoNumberUpper' },
    ];

    passwordCases.forEach((tc, idx) => {
      it(`WEB-SIGNUP-PWD-${idx + 1}: validates password rules for "${tc.pwd}"`, async function () {
        const fullName = await driver.findElement(By.css('input[placeholder="Enter your name"]'));
        const email = await driver.findElement(By.css('input[placeholder="Enter your email address"]'));
        const pwd = await driver.findElement(By.css('input[placeholder="Create a Password"]'));
        const mobile = await driver.findElement(By.css('input[placeholder="Enter your Mobile No"]'));
        const petName = await driver.findElement(By.css('input[placeholder="e.g., Buddy"]'));
        const petAge = await driver.findElement(By.css('input[placeholder="e.g., 2"]'));
        const petWeight = await driver.findElement(By.css('input[placeholder="e.g., 15 kg"]'));
        const select = await driver.findElement(By.css('select'));
        await setReactInput(driver, select, 'Boxer');
        await setReactInput(driver, fullName, 'Test User');
        await setReactInput(driver, email, 'testuser@yahoo.com');
        await setReactInput(driver, pwd, tc.pwd);
        await setReactInput(driver, mobile, '9876543210');
        await setReactInput(driver, petName, 'Buddy');
        await setReactInput(driver, petAge, '2');
        await setReactInput(driver, petWeight, '15 kg');
        await clickByText(driver, 'button', 'Register');
        const text = await getBodyText(driver);
        expect(text).to.include('At least 8 characters');
        expect(text).to.include('One uppercase letter (A–Z)');
        expect(text).to.include('One number or symbol');
      });
    });
  });

  describe('Forgot Password Page Validation Matrix', function () {
    before(async function () {
      await openApp(driver);
      await clickByText(driver, 'button', 'Log In');
      await clickByText(driver, 'button', 'Forgot Password?');
    });

    const resetCases = [
      { p1: 'abc', p2: 'abc', msg: 'Please ensure your password meets all rules and matches.' },
      { p1: 'lowercase123', p2: 'lowercase123', msg: 'Please ensure your password meets all rules and matches.' },
      { p1: 'ValidPass1', p2: 'Different1', msg: 'Please ensure your password meets all rules and matches.' },
      { p1: 'ValidPass1', p2: 'ValidPass1', msg: 'Password requirements verified!' },
      { p1: 'DogzyCare9', p2: 'DogzyCare9', msg: 'Password requirements verified!' },
    ];

    resetCases.forEach((tc, idx) => {
      it(`WEB-FORGOT-${idx + 1}: validates reset rules for "${tc.p1}" / "${tc.p2}"`, async function () {
        const newPwd = await driver.findElement(By.css('input[placeholder="Enter new password"]'));
        const confirmPwd = await driver.findElement(By.css('input[placeholder="Confirm password"]'));
        await setReactInput(driver, newPwd, tc.p1);
        await setReactInput(driver, confirmPwd, tc.p2);
        await clickByText(driver, 'button', 'Validate & Update');
        const text = await getBodyText(driver);
        expect(text).to.include(tc.msg);
      });
    });
  });
});
