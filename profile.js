// The allergy card someone fills in ahead of time. Kept on this phone only.
const KEY = 'believe-me-card';
export const FIELDS = ['name', 'age', 'allergies', 'pen', 'contact', 'phone'];

export function loadCard() {
  try {
    const card = JSON.parse(localStorage.getItem(KEY));
    return card && FIELDS.some((f) => card[f]) ? card : null;
  } catch { return null; }
}

export function saveCard(card) {
  try {
    if (FIELDS.some((f) => card[f])) localStorage.setItem(KEY, JSON.stringify(card));
    else localStorage.removeItem(KEY);
    return true;
  } catch { return false; }
}

/** The form on page 2. Set up right away, so a fast tap on Save can never reload the page. */
export function setupForm(form, note) {
  const first = note.textContent;
  const card = loadCard();
  if (card) {
    FIELDS.forEach((f) => { form.elements[f].value ||= card[f] || ''; });
    note.textContent = 'Saved on this phone. Change anything and save again.';
  }
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const next = Object.fromEntries(FIELDS.map((f) => [f, form.elements[f].value.trim()]));
    const empty = !FIELDS.some((f) => next[f]);
    document.activeElement?.blur();
    if (!saveCard(next)) note.textContent = 'Your browser blocked saving. Try it outside of a private tab.';
    else if (empty) note.textContent = first;
    else note.textContent = `Saved. If ${next.name || 'they'} ever react${next.name ? 's' : ''}, this fills itself in.`;
  });
}
