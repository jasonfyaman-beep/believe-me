// The card in other languages, so the person you're showing it to can read it.
// Only the card changes. Names, foods and allergies someone typed stay as they typed them.
// Every line has to be checked by a person who reads that language before it goes live.
export const LANGS = {
  en: null,
  es: {
    name: 'Espa\u00F1ol',
    title: ['Se\u00F1ales de una reacci\u00F3n al\u00E9rgica grave', 'Esto puede ser una reacci\u00F3n al\u00E9rgica'],
    risk: ['Puede poner la vida en peligro en minutos.', 'Esto puede empeorar r\u00E1pido.'],
    epi: 'Use un EpiPen ahora si hay uno.',
    epiUsed: 'Ya se us\u00F3 el EpiPen. Si no mejora 5 minutos despu\u00E9s, puede necesitar otro.',
    red: (n) => [`Llame al ${n}. Diga "anafilaxia".`, 'Que se acueste con las piernas levantadas. Si le cuesta respirar, que se siente.', 'Vayan a emergencias, aunque mejore.'],
    watch: (n) => ['Qu\u00E9dese con la persona. No la deje sola.', 'Avise a sus padres o a su contacto de emergencia.', 'Siga su plan de alergia si un m\u00E9dico le dio uno.', `Si aparece otra se\u00F1al o algo empeora, use un EpiPen si hay uno y llame al ${n}.`],
    signs: {
      breathing: 'Le cuesta respirar', throat: 'Garganta cerrada o le cuesta tragar', swelling: 'Lengua o labios hinchados', faint: 'Desmayo, mareo, o piel p\u00E1lida o azulada',
      'hives-many': 'Ronchas o piel roja en todo el cuerpo', vomiting: 'V\u00F3mitos repetidos o diarrea fuerte', doom: 'Confusi\u00F3n o sensaci\u00F3n de que algo anda muy mal',
      'mouth-itch': 'Picaz\u00F3n o ardor en los labios o la boca', 'hives-few': 'Algunas ronchas o picaz\u00F3n en la piel', nausea: 'Malestar de est\u00F3mago', nose: 'Nariz que gotea o estornudos',
    },
    facts: { who: 'Qui\u00E9n', ate: 'Comi\u00F3', allergic: 'Alergia a', noticed: 'Se not\u00F3', started: 'Empez\u00F3', pen: 'EpiPen' },
    age: (n) => `${n} a\u00F1os`,
    now: 'Hace un momento', ago: (m) => `Hace ${m} minuto${m === 1 ? '' : 's'}`, over: (m) => `Hace m\u00E1s de ${m} minutos`, hour: 'Hace m\u00E1s de una hora',
    usedNow: 'Se us\u00F3 hace un momento', used: (m) => `Se us\u00F3 hace ${m} minuto${m === 1 ? '' : 's'}`,
    from: 'Del plan de emergencia de FARE para alergias a los alimentos y de la Cruz Roja Americana',
    people: { 'My sister': 'Mi hermana', 'My brother': 'Mi hermano', 'My friend': 'Mi amigo o amiga', 'My parent': 'Mi mam\u00E1 o pap\u00E1', 'My child': 'Mi hijo o hija', Me: 'Yo' },
    foods: { Peanuts: 'Cacahuates (man\u00ED)', 'Tree nuts': 'Nueces', Milk: 'Leche', Egg: 'Huevo', Fish: 'Pescado', Shellfish: 'Mariscos', Wheat: 'Trigo', Soy: 'Soya', Sesame: 'Ajonjol\u00ED (s\u00E9samo)' },
  },
  hi: {
    name: '\u0939\u093F\u0928\u094D\u0926\u0940',
    title: ['गंभीर एलर्जी रिएक्शन के लक्षण', 'यह एलर्जी रिएक्शन हो सकता है'],
    risk: ['यह कुछ ही मिनटों में जानलेवा हो सकता है।', 'यह तेज़ी से बिगड़ सकता है।'],
    epi: 'अगर EpiPen है, तो अभी लगाएं।',
    epiUsed: 'EpiPen लगाया जा चुका है। 5 मिनट बाद भी आराम न मिले, तो दूसरा लगाना पड़ सकता है।',
    red: (n) => [`${n} पर कॉल करें। कहें "anaphylaxis" (एनाफिलैक्सिस)।`, 'उन्हें लिटाएं और पैर ऊपर रखें। सांस लेने में दिक्कत हो, तो बैठाएं।', 'आराम मिल जाए, तब भी अस्पताल की इमरजेंसी (ER) में जाएं।'],
    watch: (n) => ['उनके साथ रहें। उन्हें अकेला न छोड़ें।', 'उनके माता-पिता या इमरजेंसी कॉन्टैक्ट को बताएं।', 'अगर डॉक्टर ने एलर्जी प्लान दिया है, तो उसी के हिसाब से चलें।', `कोई नया लक्षण दिखे या हालत बिगड़े, तो EpiPen हो तो लगाएं और ${n} पर कॉल करें।`],
    signs: {
      breathing: 'सांस लेने में दिक्कत', throat: 'गला कसा हुआ या निगलने में दिक्कत', swelling: 'जीभ या होंठों में सूजन', faint: 'बेहोशी, चक्कर, या त्वचा पीली या नीली',
      'hives-many': 'पूरे शरीर पर पित्ती या लाली', vomiting: 'बार-बार उल्टी या तेज़ दस्त', doom: 'उलझन, या कुछ बहुत गलत होने का एहसास',
      'mouth-itch': 'होंठों या मुंह में खुजली या जलन', 'hives-few': 'थोड़ी पित्ती या त्वचा में खुजली', nausea: 'पेट ठीक न लगना', nose: 'नाक बहना या छींकें',
    },
    facts: { who: 'कौन', ate: 'क्या खाया', allergic: 'एलर्जी', noticed: 'पता चला', started: 'शुरू हुआ', pen: 'EpiPen' },
    age: (n) => `${n} साल`,
    now: 'अभी-अभी', ago: (m) => `${m} मिनट पहले`, over: (m) => `${m} मिनट से ज़्यादा पहले`, hour: 'एक घंटे से ज़्यादा पहले',
    usedNow: 'अभी-अभी लगाया', used: (m) => `${m} मिनट पहले लगाया`,
    from: 'FARE की फूड एलर्जी इमरजेंसी योजना और अमेरिकन रेड क्रॉस से',
    people: { 'My sister': 'मेरी बहन', 'My brother': 'मेरा भाई', 'My friend': 'मेरा दोस्त', 'My parent': 'मेरी मां या मेरे पिता', 'My child': 'मेरा बच्चा', Me: 'मैं' },
    foods: { Peanuts: 'मूंगफली', 'Tree nuts': 'मेवे (बादाम, काजू, अखरोट)', Milk: 'दूध', Egg: 'अंडा', Fish: 'मछली', Shellfish: 'झींगा, केकड़ा', Wheat: 'गेहूं', Soy: 'सोया', Sesame: 'तिल' },
  },
};
