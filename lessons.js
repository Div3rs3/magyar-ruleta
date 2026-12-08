/* Magyar Ruleta — ready-made lessons (no API needed).
   Everyday themes; texts are original sentences from
   Hungarian Wikipedia (CC BY-SA), cut to about 30-45 words. Practices written by hand, level A1.
   In each practice the FIRST option is the correct one; the game shuffles positions. */
(function (root) {
  const M = 'Meaning', P = 'Plural -k', A = 'Article a/az', B = 'Where? -ban/-ben';
  const q = (type, noun, question, options, explanation) => ({ type, noun, question, options, explanation });

  const RAW = [
    {
      id: 'L01', chapter: 'R1', theme: 'Traffic in the city', title: 'Villamos', url: 'https://hu.wikipedia.org/wiki/Villamos', level: 'A1',
      text: 'A villamos (közúti villamos vasút) elektromossággal működő olyan jármű, amely az úttestbe épített, vasúti pályaként meg nem jelölt sínpályán való közlekedésre szolgál. Az első budai villamosvonal 1896-ban indult a Zugligetbe.',
      translation: 'The tram (street electric railway) is an electrically powered vehicle that runs on rails built into the road, which are not marked as a railway line. The first tram line in Buda started in 1896, going to Zugliget.',
      practices: [
        q(M, 'villamos', 'What does "villamos" mean?', ['tram', 'train', 'bus'], 'villamos = tram (from "villany", electricity)'),
        q(P, 'villamos', 'Plural of "villamos"?', ['villamosok', 'villamosak', 'villamosek'], 'villamos + -ok (back vowels a, o → -ok)'),
        q(A, 'úttest', '"the road (surface)" — which is right?', ['az úttest', 'a úttest', 'úttest az'], 'úttest starts with a vowel → az'),
        q(B, 'villamos', '"in the tram" = ?', ['a villamosban', 'a villamosben', 'a villamosba'], 'back vowels → -ban; -ba means "into"'),
        q(M, 'jármű', 'What does "jármű" mean?', ['vehicle', 'station', 'road'], 'jármű = vehicle (jár "go" + mű "work")'),
        q(P, 'jármű', 'Plural of "jármű"?', ['járművek', 'járműk', 'járműek'], 'jármű has a hidden v: jármű → járművek'),
        q(A, 'jármű', '"the vehicle" = ?', ['a jármű', 'az jármű', 'jármű a'], 'jármű starts with a consonant → a'),
        q(M, 'sínpálya', 'What does "sínpálya" mean?', ['rail track', 'platform', 'ticket'], 'sín = rail, pálya = track'),
        q(B, 'jármű', '"in the vehicle" = ?', ['a járműben', 'a járműban', 'a járműbe'], 'last vowel ű (front) → -ben'),
        q(P, 'vasút', 'Plural of "vasút"?', ['vasutak', 'vasútok', 'vasútak'], 'út → utak: the ú gets short, ending -ak')
      ]
    },
    {
      id: 'L02', chapter: 'R2', theme: 'Wild animals', title: 'Róka', url: 'https://hu.wikipedia.org/wiki/R%C3%B3ka', level: 'A1',
      text: 'Rókának Magyarországon többnyire a vörös rókát (Vulpes vulpes) hívják. Kis és közepes méretű állatok, általában kisebbek más kutyaféléknél, például a farkasoknál, kutyáknál és sakáloknál.',
      translation: 'In Hungary, "fox" usually means the red fox (Vulpes vulpes). They are small and medium-sized animals, usually smaller than other canids, for example wolves, dogs and jackals.',
      practices: [
        q(M, 'róka', 'What does "róka" mean?', ['fox', 'wolf', 'rabbit'], 'róka = fox; vörös róka = red fox'),
        q(P, 'róka', 'Plural of "róka"?', ['rókák', 'rókak', 'rókaok'], 'final a → á before -k: róka → rókák'),
        q(A, 'állat', '"the animal" = ?', ['az állat', 'a állat', 'állat az'], 'állat starts with a vowel → az'),
        q(M, 'farkas', 'What does "farkas" mean?', ['wolf', 'bear', 'deer'], 'farkas = wolf'),
        q(P, 'farkas', 'Plural of "farkas"?', ['farkasok', 'farkasek', 'farkasak'], 'back vowels a, a → -ok'),
        q(M, 'kutya', 'What does "kutya" mean?', ['dog', 'cat', 'horse'], 'kutya = dog'),
        q(P, 'kutya', 'Plural of "kutya"?', ['kutyák', 'kutyak', 'kutyaok'], 'final a → á before -k: kutya → kutyák'),
        q(A, 'róka', '"the fox" = ?', ['a róka', 'az róka', 'róka a'], 'róka starts with a consonant → a'),
        q(B, 'Magyarország', '"in Hungary" = ?', ['Magyarországon', 'Magyarországban', 'Magyarországben'], 'exception! Hungary takes -on: Magyarországon'),
        q(P, 'sakál', 'Plural of "sakál"?', ['sakálok', 'sakálak', 'sakálek'], 'sakál = jackal; back vowels → -ok')
      ]
    },
    {
      id: 'L03', chapter: 'R3', theme: 'Food', title: 'Kenyér', url: 'https://hu.wikipedia.org/wiki/Keny%C3%A9r', level: 'A1',
      text: 'A kenyér gabonafélék, illetve kukorica lisztjéből sült, erjesztett tészta, az újkorban alapvető néptáplálék. Némileg különböző formában ugyan, de a világ minden részén fogyasztják.',
      translation: 'Bread is a baked, fermented dough made from the flour of cereals or maize; in modern times it is a basic food of the people. It is eaten in every part of the world, although in somewhat different forms.',
      practices: [
        q(M, 'kenyér', 'What does "kenyér" mean?', ['bread', 'butter', 'milk'], 'kenyér = bread'),
        q(P, 'kenyér', 'Plural of "kenyér"?', ['kenyerek', 'kenyérek', 'kenyérok'], 'é becomes e in the plural: kenyér → kenyerek'),
        q(A, 'kenyér', '"the bread" = ?', ['a kenyér', 'az kenyér', 'kenyér a'], 'kenyér starts with a consonant → a'),
        q(M, 'liszt', 'What does "liszt" mean?', ['flour', 'salt', 'sugar'], 'liszt = flour (and yes, like the composer Liszt)'),
        q(M, 'kukorica', 'What does "kukorica" mean?', ['corn (maize)', 'rice', 'potato'], 'kukorica = corn, maize'),
        q(P, 'tészta', 'Plural of "tészta"?', ['tészták', 'tésztak', 'tésztaek'], 'final a → á before -k: tészta → tészták'),
        q(B, 'világ', '"in the world" = ?', ['a világban', 'a világben', 'a világba'], 'back vowel a → -ban; -ba means "into"'),
        q(B, 'tészta', '"in the dough" = ?', ['a tésztában', 'a tésztaban', 'a tésztaben'], 'final a → á before -ban: tésztában'),
        q(M, 'világ', 'What does "világ" mean?', ['world', 'country', 'village'], 'világ = world'),
        q(P, 'forma', 'Plural of "forma"?', ['formák', 'formak', 'formaok'], 'final a → á before -k: forma → formák')
      ]
    },
    {
      id: 'L04', chapter: 'R4', theme: 'Geography: Lake Balaton', title: 'Balaton turisztikai régió', url: 'https://hu.wikipedia.org/wiki/Balaton_turisztikai_r%C3%A9gi%C3%B3', level: 'A1',
      text: 'A Balaton Közép-Európa (és egyben Magyarország) legnagyobb tava, amely három régió (Nyugat-, Közép- és Dél-Dunántúl) és három vármegye (Somogy, Veszprém, Zala) határán fekszik. Budapest után az ország legjelentősebb turisztikai központja.',
      translation: 'Lake Balaton is the largest lake in Central Europe (and also in Hungary). It lies on the border of three regions (Western, Central and Southern Transdanubia) and three counties (Somogy, Veszprém, Zala). After Budapest, it is the country\'s most important tourist centre.',
      practices: [
        q(M, 'ország', 'What does "ország" mean?', ['country', 'city', 'lake'], 'ország = country'),
        q(A, 'ország', '"the country" = ?', ['az ország', 'a ország', 'ország az'], 'ország starts with a vowel → az'),
        q(P, 'ország', 'Plural of "ország"?', ['országok', 'országek', 'országak'], 'back vowels o, a → -ok'),
        q(M, 'határ', 'What does "határ" mean?', ['border', 'river', 'hill'], 'határ = border'),
        q(P, 'határ', 'Plural of "határ"?', ['határok', 'határek', 'határak'], 'back vowels a, á → -ok'),
        q(M, 'vármegye', 'What does "vármegye" mean?', ['county', 'castle', 'capital'], 'vármegye = county (vár = castle, megye = county)'),
        q(P, 'vármegye', 'Plural of "vármegye"?', ['vármegyék', 'vármegyek', 'vármegyeök'], 'final e → é before -k: vármegyék'),
        q(B, 'központ', '"in the centre" = ?', ['a központban', 'a központben', 'a központba'], 'last vowel o (back) → -ban'),
        q(A, 'régió', '"the region" = ?', ['a régió', 'az régió', 'régió a'], 'régió starts with a consonant → a'),
        q(B, 'régió', '"in the region" = ?', ['a régióban', 'a régióben', 'a régióba'], 'last vowel ó (back) → -ban')
      ]
    },
    {
      id: 'L05', chapter: 'R5', theme: 'Stores and markets', title: 'Piac (kereskedelem)', url: 'https://hu.wikipedia.org/wiki/Piac_(kereskedelem)', level: 'A1',
      text: 'A piacok az ókor óta a mindennapi élet részei. Helyszínük többnyire a városok főutcája vagy főtere; ez a városok jelentős részében máig viseli a „Piactér” elnevezést.',
      translation: 'Markets have been part of everyday life since ancient times. They are usually on the main street or main square of towns; in many towns this place still carries the name "Piactér" (Market Square).',
      practices: [
        q(M, 'piac', 'What does "piac" mean?', ['market', 'shop', 'square'], 'piac = market'),
        q(A, 'élet', '"the life" = ?', ['az élet', 'a élet', 'élet az'], 'élet starts with a vowel → az'),
        q(M, 'város', 'What does "város" mean?', ['town, city', 'village', 'street'], 'város = town, city'),
        q(P, 'város', 'Plural of "város"?', ['városok', 'városek', 'városak'], 'back vowels á, o → -ok'),
        q(B, 'város', '"in the town" = ?', ['a városban', 'a városben', 'a városba'], 'back vowels → -ban; -ba means "into"'),
        q(M, 'főutca', 'What does "főutca" mean?', ['main street', 'side street', 'highway'], 'fő = main, utca = street'),
        q(P, 'főutca', 'Plural of "főutca"?', ['főutcák', 'főutcak', 'főutcaek'], 'final a → á before -k: főutcák'),
        q(A, 'piac', '"the market" = ?', ['a piac', 'az piac', 'piac a'], 'piac starts with a consonant → a'),
        q(M, 'élet', 'What does "élet" mean?', ['life', 'work', 'home'], 'élet = life'),
        q(B, 'piac', '"at the market" = ?', ['a piacon', 'a piacban', 'a piacben'], 'exception! market takes -on: a piacon')
      ]
    },
    {
      id: 'L06', chapter: 'R6', theme: 'Traveling, vacation', title: 'Balatoni kerékpárút', url: 'https://hu.wikipedia.org/wiki/Balatoni_ker%C3%A9kp%C3%A1r%C3%BAt', level: 'A1',
      text: 'A Balatoni kerékpárút a Balaton körül húzódó kerékpárútrendszer, melyen kerékpárral megkerülhető a tó, ezért Balatoni bringakörútnak is nevezik.',
      translation: 'The Balaton cycle path is a network of cycle paths around Lake Balaton; you can ride all the way around the lake on it by bicycle, which is why it is also called the Balaton bike ring.',
      practices: [
        q(M, 'kerékpár', 'What does "kerékpár" mean?', ['bicycle', 'car', 'boat'], 'kerék = wheel, pár = pair → bicycle'),
        q(P, 'kerékpár', 'Plural of "kerékpár"?', ['kerékpárok', 'kerékpárek', 'kerékpárak'], 'last vowel á (back) → -ok'),
        q(M, 'tó', 'What does "tó" mean?', ['lake', 'river', 'sea'], 'tó = lake'),
        q(P, 'tó', 'Plural of "tó"?', ['tavak', 'tók', 'tóak'], 'irregular! tó → tavak (like hó → havak)'),
        q(B, 'tó', '"in the lake" = ?', ['a tóban', 'a tóben', 'a tóba'], 'back vowel ó → -ban; -ba means "into"'),
        q(A, 'tó', '"the lake" = ?', ['a tó', 'az tó', 'tó a'], 'tó starts with a consonant → a'),
        q(M, 'bringa', 'What does "bringa" mean?', ['bike (informal)', 'ring', 'road'], 'bringa = bike, the everyday word for kerékpár'),
        q(P, 'kerékpárút', 'Plural of "kerékpárút"?', ['kerékpárutak', 'kerékpárútok', 'kerékpárútak'], 'út → utak, so kerékpárút → kerékpárutak'),
        q(B, 'rendszer', '"in the system" = ?', ['a rendszerben', 'a rendszerban', 'a rendszerbe'], 'front vowels e, e → -ben'),
        q(A, 'út', '"the path / road" = ?', ['az út', 'a út', 'út az'], 'út starts with a vowel → az')
      ]
    }
  ];

  // Put the correct answer in a different position each time (A, B or C), deterministic per practice.
  function arrange(p, i) {
    const pos = (i * 7 + p.noun.length) % 3;
    const opts = p.options.slice(1);
    opts.splice(pos, 0, p.options[0]);
    return Object.assign({}, p, { options: opts, answer: pos });
  }
  const LESSONS = RAW.map(l => Object.assign({}, l, { practices: l.practices.map(arrange) }));
  if (typeof module !== 'undefined' && module.exports) module.exports = LESSONS;
  else root.MR_LESSONS = LESSONS;
})(typeof window !== 'undefined' ? window : globalThis);
