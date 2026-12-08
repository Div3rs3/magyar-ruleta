/* Magyar Ruleta — vocabulary topics (B1 everyday themes).
   Each word: hu, en, emoji (picture), forms = plural (pl), object/accusative (acc), his/her (poss). */
(function (root) {
  const w = (hu, en, emoji, pl, acc, poss) => ({ hu, en, emoji, forms: { pl, acc, poss } });

  const TOPICS = [
    {
      id: 'T01', hu: 'Személyi adatok', en: 'Personal data', emoji: '🪪',
      chunks: [
        { id: 'T01a', hu: 'Ki vagy?', en: 'Who are you?', words: [
          w('név', 'name', '🏷️', 'nevek', 'nevet', 'neve'),
          w('életkor', 'age', '🎂', 'életkorok', 'életkort', 'életkora'),
          w('születésnap', 'birthday', '🎉', 'születésnapok', 'születésnapot', 'születésnapja'),
          w('foglalkozás', 'occupation, job', '💼', 'foglalkozások', 'foglalkozást', 'foglalkozása'),
          w('állampolgárság', 'citizenship', '🏳️', 'állampolgárságok', 'állampolgárságot', 'állampolgársága'),
          w('anyanyelv', 'mother tongue', '🗣️', 'anyanyelvek', 'anyanyelvet', 'anyanyelve'),
          w('család', 'family', '👪', 'családok', 'családot', 'családja'),
          w('ország', 'country', '🌍', 'országok', 'országot', 'országa')
        ], sentences: [
          { hu: 'Mi a neved?', en: 'What is your name?' },
          { hu: 'A születésnapom májusban van.', en: 'My birthday is in May.' },
          { hu: 'Mi a foglalkozásod?', en: 'What is your occupation?' },
          { hu: 'Mi az anyanyelved?', en: 'What is your mother tongue?' }
        ] },
        { id: 'T01b', hu: 'Hol laksz?', en: 'Where do you live?', words: [
          w('lakcím', 'home address', '🏠', 'lakcímek', 'lakcímet', 'lakcíme'),
          w('utca', 'street', '🛣️', 'utcák', 'utcát', 'utcája'),
          w('házszám', 'house number', '🔢', 'házszámok', 'házszámot', 'házszáma'),
          w('emelet', 'floor (storey)', '🏢', 'emeletek', 'emeletet', 'emelete'),
          w('ajtó', 'door', '🚪', 'ajtók', 'ajtót', 'ajtaja'),
          w('város', 'town, city', '🏙️', 'városok', 'várost', 'városa'),
          w('irányítószám', 'postcode', '📮', 'irányítószámok', 'irányítószámot', 'irányítószáma'),
          w('tér', 'square', '⛲', 'terek', 'teret', 'tere')
        ], sentences: [
          { hu: 'Melyik városban laksz?', en: 'Which city do you live in?' },
          { hu: 'A második emeleten lakom.', en: 'I live on the second floor.' },
          { hu: 'Mi a pontos lakcímed?', en: 'What is your exact address?' },
          { hu: 'Az ajtó a lépcső mellett van.', en: 'The door is next to the stairs.' }
        ] },
        { id: 'T01c', hu: 'Elérhetőség és iratok', en: 'Contact and documents', words: [
          w('telefonszám', 'phone number', '📞', 'telefonszámok', 'telefonszámot', 'telefonszáma'),
          w('e-mail-cím', 'email address', '📧', 'e-mail-címek', 'e-mail-címet', 'e-mail-címe'),
          w('aláírás', 'signature', '✍️', 'aláírások', 'aláírást', 'aláírása'),
          w('dátum', 'date', '📅', 'dátumok', 'dátumot', 'dátuma'),
          w('igazolvány', 'ID card', '🪪', 'igazolványok', 'igazolványt', 'igazolványa'),
          w('útlevél', 'passport', '🛂', 'útlevelek', 'útlevelet', 'útlevele'),
          w('űrlap', 'form (to fill in)', '📝', 'űrlapok', 'űrlapot', 'űrlapja'),
          w('munkahely', 'workplace', '🏭', 'munkahelyek', 'munkahelyet', 'munkahelye')
        ], sentences: [
          { hu: 'Mi a telefonszámod?', en: 'What is your phone number?' },
          { hu: 'Kérem, írja alá az űrlapot!', en: 'Please sign the form!' },
          { hu: 'Az útlevelem a táskámban van.', en: 'My passport is in my bag.' },
          { hu: 'Írd ide a mai dátumot!', en: "Write today's date here!" }
        ] }
      ],
      reading: {
        title: 'Személyazonosító okmány', url: 'https://hu.wikipedia.org/wiki/Szem%C3%A9lyazonos%C3%ADt%C3%B3_okm%C3%A1ny',
        text: 'Magyarországon személyazonosításra alkalmas hatósági igazolvánnyal minden polgár köteles rendelkezni, és azt magánál tartani. Személyazonosításra alkalmas okmány a személyazonosító igazolvány, az útlevél és a kártya formátumú, 2001. január 1-je után kiállított vezetői engedély. Ügyintézéshez szükség van lakcímet igazoló hatósági igazolványra is.',
        translation: 'In Hungary, every citizen must have an official document that is suitable for identification, and must carry it with them. Documents suitable for identification are the identity card, the passport and the card-format driving licence issued after 1 January 2001. For official business you also need an official card that proves your address.',
        gloss: {
          'magyarországon': 'in Hungary', 'személyazonosításra': 'for identification', 'alkalmas': 'suitable', 'hatósági': 'official (issued by an authority)',
          'igazolvánnyal': 'with an ID card (igazolvány + -val)', 'minden': 'every', 'polgár': 'citizen', 'köteles': 'obliged, must', 'rendelkezni': 'to have, to possess',
          'és': 'and', 'azt': 'it (object)', 'magánál': 'on himself / herself', 'tartani': 'to keep, to carry', 'okmány': 'official document', 'a': 'the', 'az': 'the (before a vowel)',
          'személyazonosító': 'identity, identifying', 'igazolvány': 'ID card, certificate', 'útlevél': 'passport', 'kártya': 'card', 'formátumú': '…-format, in the form of',
          '2001.': '2001', 'január': 'January', '1-je': 'the 1st', 'után': 'after', 'kiállított': 'issued', 'vezetői': "driver's", 'engedély': 'licence, permit',
          'ügyintézéshez': 'for official business (ügyintézés + -hez)', 'szükség': 'need', 'van': 'there is', 'lakcímet': 'address (object form of lakcím)',
          'igazoló': 'certifying, proving', 'igazolványra': 'for a certificate (igazolvány + -ra)', 'is': 'also, too'
        },
        questions: [
          { q: 'Who must have an identity document in Hungary?', options: ['every citizen', 'only drivers', 'only travellers'], explanation: '"minden polgár köteles rendelkezni" = every citizen must have one' },
          { q: 'Which one is NOT in the list of identity documents?', options: ['a bank card', 'a passport', 'a card driving licence'], explanation: 'the list: személyazonosító igazolvány, útlevél, vezetői engedély' },
          { q: 'What else do you need for official business?', options: ['a card that proves your address', 'a tax number', 'a birth certificate'], explanation: '"lakcímet igazoló hatósági igazolvány" = official card proving your address' }
        ]
      }
    }
  ];
  // Every word gets a stable id: topic chunk + word
  TOPICS.forEach(t => t.chunks.forEach(c => c.words.forEach(x => { x.id = c.id + ':' + x.hu; })));
  if (typeof module !== 'undefined' && module.exports) module.exports = TOPICS;
  else root.MR_TOPICS = TOPICS;
})(typeof window !== 'undefined' ? window : globalThis);
