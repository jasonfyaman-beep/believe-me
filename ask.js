// "Type what's happening, or ask a question."
//
// This is not AI. It looks for words on a fixed list and picks the matching sign
// or the matching answer, so it can't make anything up. It also works with no
// signal. Whatever it finds is shown to the person first, and they confirm it.

const WORDS = [
  ['breathing', /can'?t (?:really )?breath|cannot breath|(?:hard|trouble|difficult\w*|struggl\w+|problem\w*|unable)(?: \w+){0,3} (?:to )?breath|short(?:ness)? of breath|wheez|gasp|(?:not|stopped|isn'?t|won'?t) breath|breath\w* (?:is |feels |sounds )?(?:hard|weird|heavy|bad|fast|funny)|cough|chok/],
  ['throat', /throat(?: \w+){0,3} (?:tight|clos|swell|swollen|hurt|chok)|(?:tight|clos\w+|swollen|swell\w+) (?:\w+ )?throat|hoarse|(?:can'?t|cannot|hard to|trouble) swallow|voice(?: \w+){0,2} (?:weird|funny|different|gone|hoarse)|lump in/],
  ['swelling', /(?:lips?|tongue|mouth|face|eyes?)(?: \w+){0,3} (?:swell|swollen|puff|big|huge)|(?:swell\w*|swollen|puffy|big|huge)(?: \w+){0,3} (?:lips?|tongue|mouth|face|eyes?)|^\W*swell\w*\W*$|^\W*swollen\W*$/],
  ['faint', /faint|dizz|light ?headed|pass(?:ed|ing)? out|collaps|unconscious|won'?t wake|not (?:waking|responding)|pale|(?:turn\w*|lips?|skin|looks?)(?: \w+){0,2} blue|weak pulse/],
  ['hives-many', /(?:hives|rash|bumps|welts|spots|red)(?: \w+){0,4} (?:all over|everywhere|whole body|spreading)|(?:lots of|many|covered in|a ton of|body) (?:\w+ )?(?:hives|rash|bumps|welts)|(?:all over|everywhere)(?: \w+){0,3} (?:hives|rash|red)/],
  ['vomiting', /vomit|throw\w* up|threw up|puk|diarrh?h?o?ea|diarr/],
  ['doom', /confus|panic|freak\w* out|going to die|gonna die|something(?:'s| is)? (?:really |very )?wrong|out of it|scared something|anxious|not making sense/],
  ['mouth-itch', /(?:lips?|mouth|tongue|throat|gums)(?: \w+){0,3} (?:itch|burn|ting|numb|scratch)|(?:itch\w*|burn\w*|tingl\w*|numb|scratchy)(?: \w+){0,2} (?:lips?|mouth|tongue|throat|gums)/],
  ['hives-few', /hives|rash|bumps|welts|itchy(?! (?:lips?|mouth|tongue|throat|nose|gums))|itching/],
  ['nausea', /nause|stomach|tummy|belly|cramp|queasy|feels? sick|feeling sick/],
  ['nose', /runny nose|sneez|itchy nose|stuffy/],
];

const FOOD = [
  ['Tree nuts', /tree ?nuts?|almond|cashew|walnut|pecan|pistachio|hazelnut|nutella/], ['Peanuts', /peanut|\bpb\b|pbj/], ['Shellfish', /shellfish|shrimp|crab|lobster|clam/],
  ['Milk', /\bmilk|dairy|cheese|ice cream|yogurt/], ['Egg', /\beggs?\b/], ['Sesame', /sesame|tahini|hummus/], ['Fish', /\bfish|salmon|tuna/], ['Wheat', /wheat|bread|pasta/], ['Soy', /\bsoy|tofu/],
];

// "no hives", "without a rash": not a sign.
const NOT = /\b(?:no|without|isn'?t any|not any)(?: any| a| more)? (?:hives|rash|swelling|cough\w*|vomiting|fever|bumps|dizziness)/g;

// Not breathing, or won't wake up: this goes straight to CPR.
const CPR = /\bcpr\b|(?:not|stopped|isn'?t|aren'?t|quit) (?:breath|mov|respond|waking)|no (?:pulse|heartbeat)|won'?t (?:wake|respond|move|breathe)|unconscious|unresponsive|heart (?:has )?stopped/;

export const QUESTIONS = [
  { id: 'cpr', find: CPR,
    q: 'How do I do CPR?', open: ['cpr', 'Start CPR now'], a: ['Push hard and fast in the middle of the chest, 30 times. Then give 2 breaths. Repeat.', 'Adult or teen: two hands, at least 2 inches. Child: one or two hands, about 2 inches. Baby under 1: two thumbs, about 1\u00BD inches.'], from: 'American Heart Association, Red Cross' },
  { id: 'epi', find: /how (?:do|to|does)(?: \w+){0,4} (?:epi|inject|pen\b)|use (?:an? |the )?epi|where(?: \w+){0,3} inject/,
    q: 'How do I use an EpiPen?', open: ['pen', 'Show me with pictures'], a: ['1. Blue cap off. Pull it straight up.', '2. Push the orange end hard into the outer thigh until it clicks. Through clothes is fine.', '3. Hold for 3 seconds. Then call 911.'], from: 'EpiPen, FARE' },
  { id: 'none', find: /(?:no|don'?t have|without|forgot|can'?t find|lost|don'?t got)(?: \w+){0,3} (?:epi|epinephrine|auto ?injector|pen\b)/,
    q: "What if there's no EpiPen?", a: ['Call 911 right away and tell them there\'s no epinephrine, so the ambulance brings it.', 'At school or a restaurant? Ask if they keep a spare one.'], from: 'Harvard Health, FARE' },
  { id: 'signal', find: /no (?:signal|service|bars|reception|cell|wifi|internet)|(?:can'?t|won'?t|not) (?:call|connect|go through)|(?:forest|woods|hiking|camping|middle of nowhere)|satellite|offline/,
    q: "What if there's no signal?", a: ['Call 911 anyway. Even if your own carrier has no bars, your phone tries every other network it can reach.', 'iPhone 14 or newer: if the call won\'t connect, tap Emergency Text via Satellite. Go outside, where you can see the sky.', 'This page keeps working with no signal.'], from: 'Apple' },
  { id: 'wrong', find: /wrong|not sure|unsure|maybe it'?s|overreact|false alarm|how do i know|is it (?:serious|bad|an? allerg)|don'?t believe/,
    q: "What if I'm wrong?", open: ['check', 'Walk me through it'], a: ['Call anyway. When in doubt, FARE says to give epinephrine and call 911.', 'Waiting on a real reaction is more dangerous than an EpiPen they turn out not to need.', 'You don\'t need anyone\'s permission to call.'], from: 'FARE, Harvard Health' },
  { id: 'first', find: /never (?:had|been|happened)|first time|(?:didn'?t|don'?t|doesn'?t) (?:know|have)(?: \w+){0,4} allerg|no (?:known )?allerg|not allergic|(?:ate|eaten|had) (?:it|this|that|them) before/,
    q: "What if they've never had an allergy?", a: ['It can still happen. In one survey of US schools, about 1 in 5 severe reactions were people with no known allergy.', 'An allergy can start at any age, even to a food they used to eat.'], from: 'RTI International, FARE' },
  { id: 'other', find: /\bbees?\b|wasp|hornet|\bsting|stung|antibiotic|penicillin|latex|not (?:from )?food/,
    q: "What if it isn't from food?", a: ['Do the same thing. Bee stings, medicine and latex can cause the same signs.', "You don't need to know what caused it to call 911."], from: 'AAAAI, Mayo Clinic' },
  { id: 'foods', find: /(?:what|which|common|main|most)(?: \w+){0,3} (?:foods|allergens|allergies)/,
    q: 'Which foods cause it most?', a: ['Milk, eggs, fish, shellfish, tree nuts, peanuts, wheat, soy and sesame. In the US, food labels have to name these nine.', 'Any food can do it, so go by the signs.'], from: 'FDA, AAAAI' },
  { id: 'asthma', find: /asthma|panic attack|anxiety/,
    q: 'Could it just be asthma or panic?', a: ["You can't always tell, and you don't have to. If it came on after food, a sting or medicine, treat it as an allergic reaction.", 'The American Academy of Pediatrics plan says: "If in doubt, give epinephrine."'], from: 'American Academy of Pediatrics' },
  { id: 'choke', find: /chok/,
    q: "What if they're choking?", a: ["If they can't cough, talk or breathe right after a bite, have someone call 911. Give 5 hard back blows, then 5 belly thrusts. Repeat until it comes out. If they go limp, start CPR.", 'Baby under 1: 5 back blows, then 5 chest thrusts.'], from: 'American Heart Association' },
  { id: 'benadryl', find: /benadryl|antihistamine|zyrtec|claritin|allegra|allergy (?:med|pill)|inhaler|medicine/,
    q: 'Can I just give Benadryl?', a: ['Not for a serious reaction. Pills like Benadryl can take 30 to 60 minutes to start working.', 'An EpiPen works in minutes. Use it first, then call 911.'], from: 'AAAAI, Mayo Clinic' },
  { id: 'better', find: /better|went away|going away|gone now|fine now|okay now|ok now|hospital|\ber\b|emergency room/,
    q: 'They feel better. Do we still go to the ER?', a: ['Yes. A reaction can come back hours later, even with no more of the food.', 'They usually need to be watched at the hospital for several hours.'], from: 'Mayo Clinic, AAFP' },
  { id: 'say', find: /what (?:do|should) (?:i|we) (?:say|tell)|tell 911|say to 911/,
    q: 'What do I say to 911?', a: ['"Someone is having anaphylaxis. They may need epinephrine." Then give the address.', 'Stay on the line. They\'ll tell you what to do.'], from: 'FARE' },
  { id: 'hives', find: /(?:no|without|don'?t have|any)(?: \w+){0,2} (?:hives|rash)/,
    q: 'There are no hives. Can it still be a reaction?', a: ['Yes. Some serious reactions have no hives or rash at all.'], from: 'UNC Pediatrics' },
  { id: 'fast', find: /how (?:fast|long|soon|quick)|when does/,
    q: 'How fast does it happen?', a: ['Usually 5 to 30 minutes after eating. Sometimes it takes hours, so keep watching.'], from: 'AAFP' },
  { id: 'drink', find: /drink|water|\bfood\b|\beat (?:something|anything)|make (?:them|her|him) (?:throw|vomit)/,
    q: 'Can they drink water?', a: ['No. Don\'t give them anything to drink. If they\'re throwing up, turn them on their side so they don\'t choke.'], from: 'Mayo Clinic' },
];

const clean = (text) => text.toLowerCase().replace(/[\u2018\u2019]/g, "'").replace(/\s+/g, ' ').trim();

/** What did they type? Signs, a food, and at most two answers. */
export function understand(text) {
  const raw = clean(text);
  if (!raw) return { signs: [], food: '', answers: [], cpr: false };
  const said = raw.replace(NOT, ' ');
  let signs = WORDS.filter(([, words]) => words.test(said)).map(([id]) => id);
  if (signs.includes('hives-many')) signs = signs.filter((id) => id !== 'hives-few');
  if (signs.includes('vomiting')) signs = signs.filter((id) => id !== 'nausea');
  const answers = QUESTIONS.filter((item) => item.find.test(raw)).sort((a, b) => (b.id === 'cpr') - (a.id === 'cpr')).slice(0, 2);
  // "Can I give Benadryl for hives?" is a question, not a report.
  const asking = /\?$|^(?:what|how|can|should|do|does|is|when|where|why|could)\b/.test(raw);
  if (asking && answers.length) signs = [];
  const food = FOOD.find(([, words]) => words.test(raw))?.[0] || '';
  return { signs, food, answers, cpr: CPR.test(raw) };
}
