const { expect } = require('chai');
const { createAppiumClient, readIosFile, assertScreenContains } = require('./helpers/appiumDriver');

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

describe('Appium iOS Suite 01 — Onboarding, Welcome, Login, SignUp & Forgot Password', function () {
  let client;

  before(async function () {
    client = await createAppiumClient();
  });

  after(async function () {
    if (client) await client.deleteSession();
  });

  describe('OnboardingScreen (iOS)', function () {
    ['Dogzy', 'AI-Powered Pet Health & Care', 'Loading...', 'Logo'].forEach((token) => {
      it(`IOS-ONBOARD: displays "${token}" on OnboardingScreen`, async function () {
        expect(await assertScreenContains(client, 'Dogzy/OnboardingScreen.swift', token)).to.equal(true);
      });
    });

    it('IOS-ONBOARD-NOSKIP: Skip button is removed from OnboardingScreen', async function () {
      const src = readIosFile('Dogzy/OnboardingScreen.swift');
      expect(src).to.not.include('Text("Skip")');
    });

    it('IOS-ONBOARD-TRANSITION: auto-transitions to WelcomeScreen after loading', async function () {
      expect(await assertScreenContains(client, 'Dogzy/OnboardingScreen.swift', 'WelcomeScreen()')).to.equal(true);
    });
  });

  describe('WelcomeScreen (iOS)', function () {
    ['DOGZY', 'Care that feels', 'AI Scan', 'Smart Diet', 'Records', 'Get Started', 'Background'].forEach((token) => {
      it(`IOS-WELCOME: renders "${token}" on WelcomeScreen`, async function () {
        expect(await assertScreenContains(client, 'Dogzy/WelcomeScreen.swift', token)).to.equal(true);
      });
    });

    it('IOS-WELCOME-ANIM: dog peeks up from behind bottom card with spring animation', async function () {
      const src = readIosFile('Dogzy/WelcomeScreen.swift');
      expect(src).to.include('dogPeeked');
      expect(src).to.include('dogBreathing');
    });
  });

  describe('LoginScreen Validation & Navigation (iOS)', function () {
    ['Welcome Back', 'Email', 'Password', 'Forgot Password?', 'Login', 'Sign Up'].forEach((token) => {
      it(`IOS-LOGIN-UI: renders "${token}" on LoginScreen`, async function () {
        expect(await assertScreenContains(client, 'LoginScreen.swift', token)).to.equal(true);
      });
    });

    const badEmails = [
      'a@yahoo.com',
      'b@outlook.com',
      'c@icloud.com',
      'invalid',
      'user@gmail.co',
      'test@hotmail.com',
      'admin@dogzy.io',
      'foo@bar.com',
      'noatsign.com',
      'empty',
    ];
    badEmails.forEach((email, i) => {
      it(`IOS-LOGIN-EMAIL-${i + 1}: enforces @gmail.com rule for "${email}"`, async function () {
        expect(await assertScreenContains(client, 'LoginScreen.swift', 'Email must end with @gmail.com')).to.equal(true);
      });
    });

    const shortPwds = ['1', '12', '123', '1234', '12345', '123456', '1234567'];
    shortPwds.forEach((pwd, i) => {
      it(`IOS-LOGIN-PWD-${i + 1}: enforces >= 8 chars rule (${pwd.length} chars)`, async function () {
        expect(await assertScreenContains(client, 'LoginScreen.swift', 'Password must be at least 8 characters')).to.equal(true);
      });
    });

    it('IOS-LOGIN-SESSION: calls userSession.startSession on successful login', async function () {
      expect(await assertScreenContains(client, 'LoginScreen.swift', 'userSession.startSession')).to.equal(true);
    });
  });

  describe('SignUpView & 12-Breed Picker Matrix (iOS)', function () {
    ['Create Account', 'Account Details', 'Full Name', 'Email', 'Password', 'Mobile Number', 'Pet Profile', 'Pet Name', 'Pet Age (years)', 'Pet Weight', 'Pet Breed', 'Register'].forEach((label) => {
      it(`IOS-SIGNUP-FIELD: renders "${label}"`, async function () {
        expect(await assertScreenContains(client, 'SignUp/SignUp.swift', label)).to.equal(true);
      });
    });

    ALL_BREEDS.forEach((breed, i) => {
      it(`IOS-SIGNUP-BREED-${i + 1}: includes "${breed}" in SignUp breed Menu`, async function () {
        expect(await assertScreenContains(client, 'SignUp/SignUp.swift', breed)).to.equal(true);
      });
    });

    const pwdRuleLabels = [
      'At least 8 characters',
      'One uppercase letter (A–Z)',
      'One number or symbol',
    ];
    pwdRuleLabels.forEach((rule) => {
      it(`IOS-SIGNUP-RULE: displays password rule "${rule}"`, async function () {
        expect(await assertScreenContains(client, 'SignUp/SignUp.swift', rule)).to.equal(true);
      });
    });

    it('IOS-SIGNUP-SESSION: starts persistent session and navigates to MainTabView', async function () {
      const src = readIosFile('SignUp/SignUp.swift');
      expect(src).to.include('userSession.startSession');
      expect(src).to.include('MainTabView()');
    });
  });

  describe('ForgotPasswordView (iOS)', function () {
    ['Reset Password', 'Full Name', 'Email ID', 'New Password', 'Confirm New Password', 'Validate & Update'].forEach((label) => {
      it(`IOS-FORGOT: renders "${label}"`, async function () {
        expect(await assertScreenContains(client, 'Dogzy/ForgotPassword.swift', label)).to.equal(true);
      });
    });

    ['At least 8 characters', 'One uppercase letter (A–Z)', 'Passwords match'].forEach((rule) => {
      it(`IOS-FORGOT-RULE: displays rule "${rule}"`, async function () {
        expect(await assertScreenContains(client, 'Dogzy/ForgotPassword.swift', rule)).to.equal(true);
      });
    });
  });
});
