// The safety rules. Fixed and readable on purpose: no AI decides anything here.
//
// Source for signs and rules:
//   FARE Food Allergy & Anaphylaxis Emergency Care Plan (8/2025)
//   https://www.foodallergy.org/symptoms
// Checked against a second plan, which has nearly the same signs and the same rules 1 to 3:
//   American Academy of Pediatrics Allergy and Anaphylaxis Emergency Plan (updated 4/2026)
//
// Rule 1: any ONE severe sign            -> emergency
// Rule 2: mild signs in TWO+ body areas  -> emergency
// Rule 3: mild signs in one body area    -> keep watching
//
// There is no "safe" result. This tool never tells anyone they are fine.

export const SIGNS = [
  // Severe signs
  { id: 'breathing', tile: 'Or coughing a lot', noun: 'Trouble breathing', short: 'Breathing', area: 'lungs', level: 'severe', label: 'Trouble breathing', sub: 'Wheezing, short of breath, coughing a lot', card: 'Trouble breathing', plan: 'Shortness of breath, wheezing, repetitive cough' },
  { id: 'throat', tile: 'Or hard to swallow', noun: 'A tight throat', short: 'Throat', area: 'throat', level: 'severe', label: 'Throat tight or hoarse', sub: 'Or hard to swallow', card: 'Throat tight or hard to swallow', plan: 'Tight or hoarse throat, trouble breathing or swallowing' },
  { id: 'swelling', tile: 'Bigger than normal', noun: 'A swelling tongue or lips', short: 'Swelling', area: 'mouth', level: 'severe', label: 'Tongue or lips swelling', sub: 'Clearly bigger than normal', card: 'Tongue or lips swelling', plan: 'Significant swelling of the tongue or lips' },
  { id: 'faint', noun: 'Fainting or dizziness', short: 'Dizzy', area: 'heart', level: 'severe', label: 'Faint or dizzy', sub: 'Pale or blue skin, weak pulse', card: 'Faint, dizzy, pale, or blue', plan: 'Pale or bluish skin, faintness, weak pulse, dizziness' },
  { id: 'hives-many', noun: 'Hives all over', short: 'Hives', area: 'skin', level: 'severe', label: 'Hives all over', sub: 'Or red skin all over', card: 'Hives or redness all over', plan: 'Many hives over body, widespread redness' },
  { id: 'vomiting', noun: 'Throwing up again and again', short: 'Vomiting', area: 'gut', level: 'severe', label: 'Keeps throwing up', sub: 'Or really bad diarrhea', card: 'Keeps throwing up or bad diarrhea', plan: 'Repetitive vomiting, severe diarrhea' },
  { id: 'doom', noun: 'Sudden confusion or panic', short: 'Confused', area: 'other', level: 'severe', label: 'Confused or panicking', sub: 'Feels like something bad is coming', card: 'Confused or feels something is very wrong', plan: 'Feeling something bad is about to happen, anxiety, confusion' },

  // Mild signs
  // The plan says "itchy mouth". We also count burning or tingling here,
  // because that is how people describe it. It is our wording, not the plan's.
  { id: 'mouth-itch', short: 'Itchy mouth', area: 'mouth', level: 'mild', label: 'Itchy mouth', sub: 'Lips or mouth itch or burn', card: 'Lips or mouth itching or burning', plan: 'Itchy mouth' },
  { id: 'hives-few', short: 'Few hives', area: 'skin', level: 'mild', label: 'A few hives', sub: 'Or a little itchy skin', card: 'A few hives or itchy skin', plan: 'A few hives, mild itch' },
  { id: 'nausea', short: 'Stomach', area: 'gut', level: 'mild', label: 'Upset stomach', sub: 'Feels a bit sick', card: 'Stomach feels off', plan: 'Mild nausea or discomfort' },
  { id: 'nose', short: 'Runny nose', area: 'nose', level: 'mild', label: 'Runny nose', sub: 'Or sneezing', card: 'Runny nose or sneezing', plan: 'Itchy or runny nose, sneezing' },
];

const byId = new Map(SIGNS.map((s) => [s.id, s]));

export function getSign(id) {
  return byId.get(id);
}

/**
 * @param {Iterable<string>} ids ids of the signs someone tapped
 * @returns {{level: 'none'|'watch'|'emergency', reason: string, signs: object[]}}
 */
export function assess(ids) {
  const picked = new Set(ids);
  const signs = SIGNS.filter((s) => picked.has(s.id));
  if (signs.length === 0) return { level: 'none', reason: '', signs };

  const severe = signs.filter((s) => s.level === 'severe');
  if (severe.length > 0) {
    return { level: 'emergency', reason: 'severe-sign', signs };
  }
  const areas = new Set(signs.map((s) => s.area));
  if (areas.size >= 2) {
    return { level: 'emergency', reason: 'two-areas', signs };
  }
  return { level: 'watch', reason: 'one-mild-area', signs };
}
