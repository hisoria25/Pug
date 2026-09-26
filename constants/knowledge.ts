// Educational content — NOT veterinary advice. Keep in sync with a vet advisor.
// Ported from the Pug Passport web prototype.

export interface CareItem { key: string; title: string; freq: string; why: string; test: string | null; }
export interface CareStage { key: 'puppy' | 'adult' | 'senior'; stage: string; age: string; intro: string; items: CareItem[]; }

export const CARE_PLAN: CareStage[] = [
  {
    key: 'puppy', stage: 'Puppy', age: '0–12 months',
    intro:
      'Build the foundation: the full vaccination series, parasite control, a microchip, and a first head-to-tail exam that checks the pug-specific things.',
    items: [
      { key: 'pup_exam', title: 'First full vet exam', freq: 'Once, around 6–8 weeks', why: 'The vet listens to the heart and checks the palate, nostrils (stenotic nares), navel, knees and eyes.', test: 'General physical examination' },
      { key: 'pup_core', title: 'Core vaccination series (DHPP)', freq: 'Every 2–4 weeks, ~6–8 wks until ~16 wks', why: 'Protects against distemper, hepatitis, parvovirus and parainfluenza.', test: 'DHPP / DAPP vaccine' },
      { key: 'pup_rabies', title: 'Rabies vaccination', freq: 'Usually from 12 weeks — follow local law', why: 'Required to licence your pug and for any future travel abroad.', test: 'Rabies vaccine' },
      { key: 'pup_worm', title: 'Deworming', freq: 'Every 2 weeks to 12 wks, then monthly to 6 months', why: 'Puppies commonly carry intestinal worms.', test: 'Faecal (stool) test' },
      { key: 'pup_chip', title: 'Microchip', freq: 'Once, early', why: 'Required for licensing and travel; permanent ID if lost.', test: 'Microchip implant + registration' },
      { key: 'pup_prev', title: 'Start flea, tick & worm prevention', freq: 'Monthly, all year', why: 'Year-round risk in hot climates.', test: 'Parasite-prevention plan' },
      { key: 'pup_air', title: 'Check the breathing early (BOAS)', freq: 'Every puppy visit', why: 'Noisy breathing or heat intolerance can mean a narrowed airway — early surgery helps most.', test: 'Airway / BOAS assessment' },
      { key: 'pup_lean', title: 'Keep the puppy lean', freq: 'Ongoing', why: 'Extra weight worsens breathing and joints for life.', test: 'Body condition score' },
    ],
  },
  {
    key: 'adult', stage: 'Adult', age: '1–7 years',
    intro:
      'One — ideally two — wellness visits a year, licence-renewal vaccines, and a yearly look at airway, eyes, skin folds, knees, spine, teeth and weight.',
    items: [
      { key: 'ad_well', title: 'Wellness examination', freq: 'Every 12 months (6 is better)', why: 'Full physical, weight, dental look, heart and lungs.', test: 'General physical examination' },
      { key: 'ad_vax', title: 'Booster vaccinations / titres', freq: 'Yearly, or per schedule', why: 'Also needed to renew your municipality pet licence.', test: 'Boosters, or an antibody titre test' },
      { key: 'ad_hw', title: 'Parasite prevention + heartworm test', freq: 'Monthly prevention; test yearly', why: 'Heartworm is present in parts of the region.', test: 'Heartworm antigen test' },
      { key: 'ad_boas', title: 'Breathing (BOAS) assessment', freq: 'Every year', why: 'Grades how much the flat face blocks breathing.', test: 'BOAS functional grading / exercise-tolerance test' },
      { key: 'ad_eye', title: 'Eye check', freq: 'Every year', why: 'Pugs are prone to dry eye, corneal ulcers and pigment spread.', test: 'Schirmer Tear Test (STT) + fluorescein stain' },
      { key: 'ad_skin', title: 'Skin-fold & skin check', freq: 'Every visit + weekly at home', why: 'Nose rope and body folds trap moisture and yeast.', test: 'Skin cytology if inflamed' },
      { key: 'ad_dent', title: 'Dental examination (± cleaning)', freq: 'Yearly check; cleaning as advised', why: 'Small crowded mouths get gum disease.', test: 'Oral exam; scale & polish under anaesthetic' },
      { key: 'ad_knee', title: 'Knee (patella) check', freq: 'Yearly', why: 'Slipping kneecaps are common in small breeds.', test: 'Patellar luxation grading' },
      { key: 'ad_spine', title: 'Spine / back-legs awareness', freq: 'Raise any weakness promptly', why: 'Pugs are born with some malformed vertebrae (hemivertebrae).', test: 'Spinal X-ray / CT / MRI if signs appear' },
      { key: 'ad_wt', title: 'Weight & body condition', freq: 'Every visit; weigh monthly at home', why: 'Obesity is the biggest worsener of pug breathing.', test: 'Body condition score (1–9)' },
      { key: 'ad_blood', title: 'Baseline blood panel', freq: 'Once in adulthood / before anaesthetic', why: 'Gives the vet a “normal” and lowers anaesthetic risk.', test: 'CBC + biochemistry panel' },
    ],
  },
  {
    key: 'senior', stage: 'Senior', age: '7 years and older',
    intro:
      'Twice-yearly visits and a yearly senior blood and urine panel. Keep watching weight, breathing, eyes and teeth, and learn the neurological signs that need an urgent visit.',
    items: [
      { key: 'sr_well', title: 'Wellness examination', freq: 'Every 6 months', why: 'Older pugs change quickly.', test: 'General physical examination' },
      { key: 'sr_panel', title: 'Senior screening panel', freq: 'Every year', why: 'Screens kidneys, liver, blood sugar, thyroid and blood pressure before symptoms show.', test: 'CBC, biochemistry, electrolytes, urinalysis, total T4, blood pressure' },
      { key: 'sr_heart', title: 'Heart & chest check', freq: 'Yearly or if coughing / tiring', why: 'Listen for murmurs; image if suspected.', test: 'Auscultation ± chest X-ray / echocardiogram' },
      { key: 'sr_eye', title: 'Eye re-check', freq: 'Every year', why: 'Cataracts, dry eye and pigmentary keratitis progress with age.', test: 'STT, fluorescein stain, ophthalmoscopy' },
      { key: 'sr_dent', title: 'Dental care', freq: 'As advised', why: 'Untreated dental disease is painful and strains heart and kidneys.', test: 'Oral exam; cleaning under anaesthetic' },
      { key: 'sr_joint', title: 'Mobility & arthritis check', freq: 'Every visit', why: 'Stiffness and slowing down are treatable when caught.', test: 'Orthopaedic exam ± joint X-rays' },
      { key: 'sr_neuro', title: 'Know the PDE / NME signs', freq: 'Act immediately if seen', why: 'Seizures, circling, head-pressing, sudden blindness or big behaviour change — an emergency.', test: 'MRI + cerebrospinal fluid (CSF) analysis' },
      { key: 'sr_lump', title: 'Check every new lump', freq: 'As they appear', why: 'Only a needle sample can tell you.', test: 'Fine-needle aspirate (FNA)' },
      { key: 'sr_wt', title: 'Weight & breathing', freq: 'Ongoing', why: 'Airway disease worsens with age and weight; anaesthetic risk is higher.', test: 'Body condition score; BOAS re-grade' },
    ],
  },
];

export const TESTS: { n: string; d: string }[] = [
  { n: 'DHPP / DAPP', d: 'Core combination vaccine: distemper, adenovirus (hepatitis), parvovirus, parainfluenza.' },
  { n: 'Rabies vaccine', d: 'Required for pet licences and travel in most countries. From ~12 weeks, then boosted on schedule.' },
  { n: 'Rabies antibody titre (RNATT / FAVN)', d: 'Blood test proving rabies immunity — needed to move a dog to many countries, with strict timing.' },
  { n: 'Faecal (stool) test', d: 'Checks for intestinal worms and protozoa.' },
  { n: 'Heartworm antigen test', d: 'Yearly blood test before continuing heartworm prevention.' },
  { n: 'CBC (complete blood count)', d: 'Red cells, white cells and platelets — infection, anaemia, inflammation.' },
  { n: 'Biochemistry panel', d: 'Kidney, liver, protein and blood-sugar values, and more.' },
  { n: 'Urinalysis', d: 'Kidney function, infection, crystals and glucose.' },
  { n: 'Total T4', d: 'Thyroid-hormone screen, commonly checked in older dogs.' },
  { n: 'Blood pressure', d: 'Part of a senior work-up; high pressure damages eyes and kidneys.' },
  { n: 'BOAS functional grading', d: 'Grades how much the flat face obstructs breathing (0–III), often with a short exercise test.' },
  { n: 'Schirmer Tear Test (STT)', d: 'Measures tear production. Pugs commonly develop dry eye (KCS).' },
  { n: 'Fluorescein stain', d: 'Orange dye that reveals corneal scratches and ulcers.' },
  { n: 'Patellar luxation grading', d: 'Hands-on knee exam, graded 1–4 for how easily the kneecap slips.' },
  { n: 'Spinal imaging (X-ray / CT / MRI)', d: 'Looks at malformed vertebrae (hemivertebrae) and spinal-cord pressure.' },
  { n: 'MRI + CSF analysis', d: 'Brain scan and spinal-fluid tap used to diagnose PDE / NME.' },
  { n: 'Fine-needle aspirate (FNA)', d: 'Thin-needle sample of a lump, read under the microscope.' },
  { n: 'Body condition score (BCS)', d: 'A 1–9 scale for body fat; aim for 4–5. The most useful home check.' },
];

export const HEAT = {
  lead:
    'Pugs cannot cool themselves well. In a hot climate summer, heatstroke can happen in minutes — and it can be fatal even after your pug seems to have recovered.',
  dos: [
    'From May to September, walk only at dawn or late at night. Press the back of your hand to the pavement for 7 seconds — too hot for you, it burns their paws.',
    'Keep your pug in air conditioning. Always have fresh water; a cooling mat helps.',
    'Keep walks short and calm in the warm months. Never let a pug over-exercise in heat or humidity.',
    'Never leave a pug in a car or a closed yard — not even for a minute.',
  ],
  warn: [
    'Loud, harsh or laboured breathing that will not settle',
    'Gums or tongue that look bright red, purple or bluish',
    'Heavy drooling, obvious distress, restlessness',
    'Wobbliness, weakness, collapse, vomiting or diarrhoea',
  ],
  aid: [
    'Move your pug into a cool, air-conditioned space right away.',
    'Wet the body with cool — not ice-cold — water, especially belly and paws, and add a fan.',
    'Offer small amounts of water if your pug can drink.',
    'Go to an emergency vet immediately, even if the breathing improves.',
  ],
};

export const TOXIC: [string, string][] = [
  ['Chocolate, cocoa', 'Theobromine — vomiting, tremors, racing heart, seizures.'],
  ['Grapes, raisins, sultanas', 'Can cause sudden kidney failure, even in tiny amounts.'],
  ['Xylitol (sugar-free gum & sweets, some peanut butters)', 'Rapid crash in blood sugar and liver failure.'],
  ['Onion, garlic, leek, chives — raw, cooked or powder', 'Destroy red blood cells and cause anaemia.'],
  ['Macadamia nuts', 'Weakness, tremors, overheating.'],
  ['Cooked bones', 'Splinter and cause choking or a torn gut.'],
  ['Alcohol & raw bread dough', 'Poisoning, dangerous bloating, blood-sugar crash.'],
  ['Coffee, tea, energy drinks', 'Caffeine — same danger as chocolate.'],
  ['Corn on the cob', 'A classic gut blockage.'],
  ['Very fatty scraps & fried food', 'Trigger pancreatitis — a frequent pug emergency.'],
  ['Salty snacks', 'Salt poisoning; hard on the heart.'],
];

export const SAFE: [string, string][] = [
  ['Plain cooked chicken or turkey', 'No skin, no bones, no seasoning.'],
  ['Carrot, cucumber, green beans', 'Crunchy, low-calorie treats.'],
  ['Cooked plain pumpkin or sweet potato', 'Gentle on an upset stomach.'],
  ['Blueberries, a little apple (no pips), small piece of banana', 'Sweet treats, small amounts.'],
  ['Plain boiled rice or potato', 'A bland meal when your vet advises it.'],
];
