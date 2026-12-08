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
        ] }
      ]
    }
  ];
  // Every word gets a stable id: topic chunk + word
  TOPICS.forEach(t => t.chunks.forEach(c => c.words.forEach(x => { x.id = c.id + ':' + x.hu; })));
  if (typeof module !== 'undefined' && module.exports) module.exports = TOPICS;
  else root.MR_TOPICS = TOPICS;
})(typeof window !== 'undefined' ? window : globalThis);
