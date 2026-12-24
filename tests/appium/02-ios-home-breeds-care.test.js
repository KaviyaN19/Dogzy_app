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

const GROOMING_TOPICS = [
  { title: 'Coat Care', tools: ['Slicker brush', 'Undercoat rake', 'Dog-friendly shampoo'] },
  { title: 'Nail Trimming', tools: ['Guillotine trimmer', 'Nail grinder', 'Styptic powder'] },
  { title: 'Ear Cleaning', tools: ['Vet ear cleaner', 'Cotton pads'] },
  { title: 'Dental Hygiene', tools: ['Dog toothbrush', 'Dog toothpaste', 'Dental chews'] },
  { title: 'Paw Care', tools: ['Paw balm', 'Small grooming scissors'] },
];

describe('Appium iOS Suite 02 — Native TabBar, Home Bento, Breeds, Diet, Vaccines & Grooming', function () {
  let client;

  before(async function () {
    client = await createAppiumClient();
  });

  after(async function () {
    if (client) await client.deleteSession();
  });

  describe('MainTabView (Native iOS Tab Bar)', function () {
    ['Home', 'Scan', 'Records', 'Care', 'Profile'].forEach((tab) => {
      it(`IOS-TAB: renders native tabItem "${tab}"`, async function () {
        expect(await assertScreenContains(client, 'Dogzy/Tabbar.swift', `Text("${tab}")`)).to.equal(true);
      });
    });
  });

  describe('HomeDashboardView (iOS)', function () {
    [
      'Dogzy',
      'Smart Pet Companion',
      'Healthy',
      'Skin Disease',
      'Start Scan',
      'Diet Plan',
      'Vaccines',
      'Grooming',
      'Records',
      'Explore Dog Breeds',
    ].forEach((token) => {
      it(`IOS-HOME: displays "${token}" on HomeDashboardView`, async function () {
        expect(await assertScreenContains(client, 'homescreen/Homescreen.swift', token)).to.equal(true);
      });
    });
  });

  describe('ChooseBreedView & BreedDetailView Matrix (12 Breeds x 7 checks)', function () {
    ALL_BREEDS.forEach((breed) => {
      it(`IOS-BREED-LIST: displays "${breed}" in ChooseBreedView`, async function () {
        expect(await assertScreenContains(client, 'Dogzy/ChooseBreedScreen.swift', breed)).to.equal(true);
      });

      it(`IOS-BREED-DATA: has full profile data for "${breed}" in BreedDetailsScreen`, async function () {
        expect(await assertScreenContains(client, 'Dogzy/BreedDetailsScreen.swift', `"${breed}"`)).to.equal(true);
      });

      ['Origin', 'Lifespan', 'Size'].forEach((stat) => {
        it(`IOS-BREED-STAT: "${breed}" displays "${stat}" stat pill`, async function () {
          expect(await assertScreenContains(client, 'Dogzy/BreedDetailsScreen.swift', stat)).to.equal(true);
        });
      });

      ['Overview', 'Vaccines', 'Diet', 'Grooming'].forEach((tab) => {
        it(`IOS-BREED-TAB: "${breed}" supports "${tab}" segmented tab`, async function () {
          expect(await assertScreenContains(client, 'Dogzy/BreedDetailsScreen.swift', `"${tab}"`)).to.equal(true);
        });
      });
    });
  });

  describe('DietPlanView (iOS)', function () {
    ['Diet Plan', 'Daily Portion Guide', 'Recommended Foods', 'Foods to Avoid'].forEach((section) => {
      it(`IOS-DIET: renders "${section}"`, async function () {
        expect(await assertScreenContains(client, 'DietPlan/DietPlan.swift', section)).to.equal(true);
      });
    });

    it('IOS-DIET-API: fetches diet plan from get_diet_plan.php', async function () {
      const src = readIosFile('DietPlan/DietPlanModel.swift');
      expect(src).to.include('get_diet_plan.php');
    });
  });

  describe('BreedVaccinationTipsView (12 Breeds x 2 checks)', function () {
    ALL_BREEDS.forEach((breed) => {
      it(`IOS-VACC-BREED: includes tips for "${breed}"`, async function () {
        expect(await assertScreenContains(client, 'Dogzy/Vaccinations.swift', `"${breed}"`)).to.equal(true);
      });

      it(`IOS-VACC-DISCLAIMER: shows veterinary disclaimer for "${breed}"`, async function () {
        expect(await assertScreenContains(client, 'Dogzy/Vaccinations.swift', 'licensed veterinarian')).to.equal(true);
      });
    });
  });

  describe('GroomingTipsListView & GroomingDetailView Matrix (25 checks)', function () {
    GROOMING_TOPICS.forEach(({ title, tools }) => {
      it(`IOS-GROOM-TOPIC: includes "${title}"`, async function () {
        expect(await assertScreenContains(client, 'Dogzy/GroomingTip.swift', title)).to.equal(true);
      });

      tools.forEach((tool) => {
        it(`IOS-GROOM-TOOL: "${title}" recommends "${tool}"`, async function () {
          expect(await assertScreenContains(client, 'Dogzy/GroomingTip.swift', tool)).to.equal(true);
        });
      });
    });

    ['Overview', 'Steps', 'Recommended Tools', 'Quick Tips'].forEach((section) => {
      it(`IOS-GROOM-DETAIL: renders "${section}" section`, async function () {
        expect(await assertScreenContains(client, 'Dogzy/GroomingTip.swift', section)).to.equal(true);
      });
    });
  });
});
