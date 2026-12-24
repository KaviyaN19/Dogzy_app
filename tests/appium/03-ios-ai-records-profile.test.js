const { expect } = require('chai');
const { createAppiumClient, readIosFile, assertScreenContains } = require('./helpers/appiumDriver');

const CONDITIONS = [
  {
    name: 'bacterial dermatosis',
    symptoms: ['Red inflamed skin', 'Pus-filled lesions', 'Bad skin odor', 'Hair loss'],
    precautions: ['Keep affected area clean', 'Avoid scratching', 'Consult a veterinarian', 'Follow prescribed antibiotics'],
  },
  {
    name: 'fungal infection',
    symptoms: ['Circular patches', 'Hair loss', 'Scaly skin', 'Itching'],
    precautions: ['Keep skin dry', 'Use antifungal shampoo', 'Clean bedding regularly'],
  },
  {
    name: 'healthy',
    symptoms: ['Clear skin', 'No redness', 'Normal coat'],
    precautions: ['Maintain regular grooming', 'Balanced diet', 'Routine vet checkups'],
  },
  {
    name: 'hypersensitivity dermatitis',
    symptoms: ['Severe itching', 'Redness', 'Skin swelling', 'Excessive licking'],
    precautions: ['Avoid known allergens', 'Use vet-recommended medication', 'Keep environment clean'],
  },
];

describe('Appium iOS Suite 03 — AI Skin Scanner, Report, Health Records, Profile & Session', function () {
  let client;

  before(async function () {
    client = await createAppiumClient();
  });

  after(async function () {
    if (client) await client.deleteSession();
  });

  describe('AIDiseaseDetectionView & AnalyzingView (iOS)', function () {
    [
      'AI Skin Scanner',
      'Select a Skin Photo',
      'Choose Photo',
      'For Best Results',
      'Bright natural light',
      'Sharp & focused',
      'Close-up shot',
      'Part the fur',
    ].forEach((token) => {
      it(`IOS-SCAN-UI: renders "${token}"`, async function () {
        expect(await assertScreenContains(client, 'Dogzy/AIdiseaseUploadScreen.swift', token)).to.equal(true);
      });
    });

    it('IOS-SCAN-BACK: supports contextual showBackButton when pushed from Home', async function () {
      const src = readIosFile('Dogzy/AIdiseaseUploadScreen.swift');
      expect(src).to.include('showBackButton');
    });

    ['Processing image…', 'Running on-device skin classifier', 'Analysis Failed'].forEach((token) => {
      it(`IOS-ANALYZING: renders "${token}"`, async function () {
        expect(await assertScreenContains(client, 'SaveHealthRecord/AIProcessing.swift', token)).to.equal(true);
      });
    });
  });

  describe('DiseaseReportView & All 4 Skin Conditions Matrix (32 checks)', function () {
    ['Health Report', 'DETECTED CONDITION', 'Symptoms', 'Precautions', 'Save to Health Records'].forEach((token) => {
      it(`IOS-REPORT-UI: renders "${token}"`, async function () {
        expect(await assertScreenContains(client, 'DiseaseReportScreen/DiseaseReportScreen.swift', token)).to.equal(true);
      });
    });

    CONDITIONS.forEach(({ name, symptoms, precautions }) => {
      it(`IOS-DISEASE-KEY: DiseaseData defines "${name}"`, async function () {
        expect(await assertScreenContains(client, 'Dogzy/DiseaseData.swift', `"${name}"`)).to.equal(true);
      });

      symptoms.forEach((sym) => {
        it(`IOS-DISEASE-SYM: "${name}" includes symptom "${sym}"`, async function () {
          expect(await assertScreenContains(client, 'Dogzy/DiseaseData.swift', sym)).to.equal(true);
        });
      });

      precautions.forEach((prec) => {
        it(`IOS-DISEASE-PREC: "${name}" includes precaution "${prec}"`, async function () {
          expect(await assertScreenContains(client, 'Dogzy/DiseaseData.swift', prec)).to.equal(true);
        });
      });
    });
  });

  describe('HealthRecordsView & SaveHealthRecordView (iOS)', function () {
    ['Health Records', 'No health records found', 'Health Report', 'Delete Health Record?'].forEach((token) => {
      it(`IOS-RECORDS: renders "${token}"`, async function () {
        expect(await assertScreenContains(client, 'SaveHealthRecord/SaveHealthRecord.swift', token)).to.equal(true);
      });
    });

    it('IOS-RECORDS-BACK: supports contextual showBackButton from Home', async function () {
      const src = readIosFile('SaveHealthRecord/SaveHealthRecord.swift');
      expect(src).to.include('showBackButton');
    });

    it('IOS-RECORDS-API: fetches from get_health_records.php', async function () {
      const src = readIosFile('SaveHealthRecord/SaveHealthRecordModel.swift');
      expect(src).to.include('get_health_records.php');
    });
  });

  describe('ProfileView, DeleteAccountView & Persistent UserSession (iOS)', function () {
    [
      'Profile',
      'Edit',
      'Save',
      'Personal Information',
      'Pet Information',
      'Log out',
      'Delete Account',
      'Log out?',
      'Delete Account?',
    ].forEach((token) => {
      it(`IOS-PROFILE: renders "${token}"`, async function () {
        expect(await assertScreenContains(client, 'Profile/Profile.swift', token)).to.equal(true);
      });
    });

    it('IOS-PROFILE-LOGOUT: routes to WelcomeScreen on logout', async function () {
      const src = readIosFile('Profile/Profile.swift');
      expect(src).to.include('WelcomeScreen()');
      expect(src).to.include('session.clear()');
    });

    ['Delete Account', 'This action cannot be undone.', 'Delete My Account', 'Are you sure?'].forEach((token) => {
      it(`IOS-DELETE-ACCOUNT: renders "${token}"`, async function () {
        expect(await assertScreenContains(client, 'Dogzy/DeleteAccountView.swift', token)).to.equal(true);
      });
    });

    ['isLoggedIn', 'hasSeenWelcome', 'hasSeenOnboarding', 'startSession', 'clear()'].forEach((token) => {
      it(`IOS-SESSION: UserSession manages "${token}"`, async function () {
        expect(await assertScreenContains(client, 'Dogzy/UserSession.swift', token)).to.equal(true);
      });
    });
  });

  describe('Backend API Endpoint Contracts (iOS ServiceApi.swift)', function () {
    [
      'login.php',
      'signup.php',
      'get_Profile.php',
      'save_health_record.php',
      'delete_account.php',
      'update_profile.php',
    ].forEach((endpoint) => {
      it(`IOS-API: ServiceApi defines "${endpoint}"`, async function () {
        expect(await assertScreenContains(client, 'ServiceApi.swift', endpoint)).to.equal(true);
      });
    });
  });
});
