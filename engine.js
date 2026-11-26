/* ===== core.js ===== */
/* NUMEROSUTRAS numerology engine: Vedic, Lo Shu, Pythagorean, Chaldean. Pure functions, no DOM. */
window.NS = window.NS || {};
(function () {
  var PY = {}; "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("").forEach(function (c, i) { PY[c] = (i % 9) + 1; });
  var CH = { A: 1, B: 2, C: 3, D: 4, E: 5, F: 8, G: 3, H: 5, I: 1, J: 1, K: 2, L: 3, M: 4, N: 5, O: 7, P: 8, Q: 1, R: 2, S: 3, T: 4, U: 6, V: 6, W: 6, X: 5, Y: 1, Z: 7 };
  var VOWELS = "AEIOU";
  var PLANET = { 1: ["Sun", "सूर्य"], 2: ["Moon", "चन्द्र"], 3: ["Jupiter", "गुरु"], 4: ["Rahu", "राहु"], 5: ["Mercury", "बुध"], 6: ["Venus", "शुक्र"], 7: ["Ketu", "केतु"], 8: ["Saturn", "शनि"], 9: ["Mars", "मंगल"] };

  function digitSum(n) { return String(n).split("").reduce(function (a, d) { return a + (+d || 0); }, 0); }
  function reduce(n, keepMaster) {
    while (n > 9) { if (keepMaster && (n === 11 || n === 22 || n === 33)) return n; n = digitSum(n); }
    return n;
  }
  /* Steps such as 29 → 11 → 2, so the learner can follow the sum. */
  function chain(n, keepMaster) {
    var s = [n];
    while (n > 9) { if (keepMaster && (n === 11 || n === 22 || n === 33)) break; n = digitSum(n); s.push(n); }
    return s.join(" → ");
  }
  function parseDate(s) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || ""); if (!m) return null;
    var y = +m[1], mo = +m[2], d = +m[3], t = new Date(Date.UTC(y, mo - 1, d));
    if (y < 1800 || y > 2200 || t.getUTCMonth() !== mo - 1 || t.getUTCDate() !== d) return null;
    return { y: y, m: mo, d: d, digits: (m[3] + m[2] + m[1]).split("").map(Number) };
  }
  function vedic(dob) {
    var p = parseDate(dob); if (!p) return null;
    var total = p.digits.reduce(function (a, b) { return a + b; }, 0);
    return { mulank: reduce(p.d), mulankSteps: chain(p.d), bhagyank: reduce(total), total: total,
      bhagyankSteps: p.digits.join("+") + " = " + chain(total) };
  }
  function letters(name) { return String(name || "").toUpperCase().replace(/[^A-Z]/g, "").split(""); }
  function sumLetters(list, table) { return list.reduce(function (a, c) { return a + table[c]; }, 0); }
  function nameWords(name) { return String(name || "").trim().split(/\s+/).filter(function (w) { return letters(w).length; }); }
  function breakdown(name, table) {
    return nameWords(name).map(function (w) {
      var l = letters(w), total = sumLetters(l, table);
      return { word: w, cells: l.map(function (c) { return [c, table[c]]; }), total: total, root: reduce(total) };
    });
  }
  function part(total) { return total ? { total: total, root: reduce(total), master: reduce(total, true), steps: chain(total) } : null; }
  function pythagorean(name, dob) {
    var out = { words: breakdown(name, PY) }, l = letters(name), p = parseDate(dob);
    out.expression = part(sumLetters(l, PY));
    out.soul = part(sumLetters(l.filter(function (c) { return VOWELS.indexOf(c) >= 0; }), PY));
    out.personality = part(sumLetters(l.filter(function (c) { return VOWELS.indexOf(c) < 0; }), PY));
    if (p) {
      var a = reduce(p.d, true), b = reduce(p.m, true), c = reduce(digitSum(p.y), true), t = a + b + c;
      out.lifePath = { total: t, root: reduce(t), master: reduce(t, true), steps: "day " + chain(p.d, true) + " ; month " + chain(p.m, true) + " ; year " + chain(digitSum(p.y), true) + " ; " + a + "+" + b + "+" + c + " = " + chain(t, true) };
      out.birthday = reduce(p.d);
    }
    return out;
  }
  function chaldean(name) {
    var words = breakdown(name, CH), total = sumLetters(letters(name), CH);
    return { words: words, compound: total, root: reduce(total), steps: chain(total) };
  }
  function kua(dob, formula) {
    var p = parseDate(dob); if (!p) return null;
    var early = p.m === 1 || (p.m === 2 && p.d <= 4), year = p.y;
    var y = reduce(digitSum(year)), k = formula === "f" ? reduce(y + 4) : reduce(11 - y);
    var raw = k;
    if (k === 5) k = formula === "f" ? 8 : 2;
    return { value: k, raw: raw, yearRoot: y, early: early };
  }
  var LOSHU_LAYOUT = [4, 9, 2, 3, 5, 7, 8, 1, 6];
  var PLANE_CELLS = { mental: [4, 9, 2], emotional: [3, 5, 7], practical: [8, 1, 6], thought: [4, 3, 8], will: [9, 5, 1], action: [2, 7, 6], diag456: [4, 5, 6], diag258: [2, 5, 8] };
  function loshu(dob, opt) {
    var p = parseDate(dob); if (!p) return null;
    opt = opt || {};
    var v = vedic(dob), counts = {}, added = [];
    for (var i = 1; i <= 9; i++) counts[i] = 0;
    p.digits.forEach(function (d) { if (d) counts[d]++; });
    if (opt.mulank) { counts[v.mulank]++; added.push(["Mulank", v.mulank]); }
    if (opt.bhagyank) { counts[v.bhagyank]++; added.push(["Bhagyank", v.bhagyank]); }
    if (opt.kua) { var k = kua(dob, opt.kua); counts[k.value]++; added.push(["Kua", k.value]); }
    var planes = Object.keys(PLANE_CELLS).map(function (key) {
      var have = PLANE_CELLS[key].filter(function (n) { return counts[n]; }).length;
      return { key: key, cells: PLANE_CELLS[key], have: have };
    });
    var all = [1, 2, 3, 4, 5, 6, 7, 8, 9];
    return { counts: counts, added: added, planes: planes,
      missing: all.filter(function (n) { return !counts[n]; }), repeated: all.filter(function (n) { return counts[n] > 1; }) };
  }
  NS.engine = { reduce: reduce, chain: chain, parseDate: parseDate, vedic: vedic, pythagorean: pythagorean, chaldean: chaldean, kua: kua, loshu: loshu, LAYOUT: LOSHU_LAYOUT, PLANET: PLANET, PY: PY, CH: CH };
})();

;
/* ===== extra.js ===== */
/* Course frame: identity, instructor, introduction, frameworks, assessment scheme, references. */
window.NS = window.NS || {};
NS.course = {
  brand: "NUMEROSUTRAS",
  title: ["Relationship Management Through Numerology", "अंक ज्योतिष द्वारा संबंध प्रबंधन"],
  title2: ["Personality Archetypes: The Positive & Negative Dimensions", "व्यक्तित्व आर्कटाइप: सकारात्मक और नकारात्मक आयाम"],
  subtitle: ["Understanding human behaviour, emotional patterns and relationship dynamics through numerology", "अंक ज्योतिष के माध्यम से मानव व्यवहार, भावनात्मक प्रतिरूप और संबंधों की गतिशीलता को समझना"],
  tagline: ["Decode the Numbers. Understand the Personality. Transform the Relationship.", "अंकों को पढ़ें। व्यक्तित्व को समझें। संबंध को निखारें।"],
  level: ["10-Day Intermediate to Advanced Master Course", "10 दिवसीय इंटरमीडिएट से एडवांस्ड मास्टर कोर्स"],
  journey: [["Know your number", "अपना अंक जानें"], ["Understand your personality", "अपने व्यक्तित्व को समझें"], ["Recognise your shadow traits", "अपने छाया गुण पहचानें"], ["Understand emotions", "भावनाओं को समझें"], ["Decode relationships", "संबंधों को पढ़ें"], ["Manage behaviour", "व्यवहार का प्रबंधन करें"], ["Transform relationships", "संबंधों को निखारें"]]
};
NS.instructor = {
  name: ["Shweta Vijayvarrgiya", "श्वेता विजयवर्गीय"],
  role: ["Course Instructor", "कोर्स प्रशिक्षक"],
  title: ["(NumeroSutras)", "(NumeroSutras)"],
  short: ["Postgraduate in Applied Mathematics, practising Numerologist, Author, Vastu Consultant and Researcher with over 15 years of professional experience.", "एप्लाइड मैथमेटिक्स में स्नातकोत्तर, प्रैक्टिसिंग अंक ज्योतिषी, लेखिका, वास्तु परामर्शदाता और शोधकर्ता; 15 वर्ष से अधिक का पेशेवर अनुभव।"],
  bio: [
    ["Shweta Vijayvarrgiya is a postgraduate in Applied Mathematics, a practising Numerologist, Author, Vastu Consultant and Researcher with over 15 years of professional experience. Her academic foundation in mathematics inspired her early interest in Numerology and Astrology. She is deeply engaged in researching traditional astrological knowledge, particularly South Indian systems, and has guided clients worldwide through Numerology and Vastu consultations. Her approach blends mathematical logic, traditional wisdom and intuitive understanding to promote awareness and harmony.", "श्वेता विजयवर्गीय एप्लाइड मैथमेटिक्स में स्नातकोत्तर, प्रैक्टिसिंग अंक ज्योतिषी, लेखिका, वास्तु परामर्शदाता और शोधकर्ता हैं, जिनके पास 15 वर्ष से अधिक का पेशेवर अनुभव है। गणित की शैक्षणिक नींव ने अंक ज्योतिष और ज्योतिष में उनकी प्रारंभिक रुचि जगाई। वे पारंपरिक ज्योतिषीय ज्ञान, विशेषकर दक्षिण भारतीय पद्धतियों, के शोध में गहराई से संलग्न हैं और अंक ज्योतिष तथा वास्तु परामर्श के माध्यम से विश्वभर के लोगों का मार्गदर्शन कर चुकी हैं। उनका दृष्टिकोण गणितीय तर्क, पारंपरिक ज्ञान और सहज समझ को मिलाकर जागरूकता और सामंजस्य को बढ़ावा देता है।"]
  ]
};
NS.credit = ["Course developed by Anoopam Shukla (AstroSutras) with Shweta Vijayvarrgiya (NumeroSutras)", "कोर्स विकास: अनूपम शुक्ला (AstroSutras), श्वेता विजयवर्गीय (NumeroSutras) के साथ"];
NS.disclaimer = [
  ["**Educational use.** This course is for learning, self-reflection and numerology study.", "**शैक्षणिक उपयोग।** यह कोर्स सीखने, आत्मचिंतन और अंक ज्योतिष के अध्ययन के लिए है।"],
  ["**No guarantee.** Numerology is a traditional interpretive system. It is not a scientifically validated personality test and it does not predict events or results.", "**कोई गारंटी नहीं।** अंक ज्योतिष एक पारंपरिक व्याख्या-पद्धति है। यह वैज्ञानिक रूप से प्रमाणित व्यक्तित्व परीक्षण नहीं है और घटनाओं या परिणामों की भविष्यवाणी नहीं करता।"],
  ["**Not professional advice.** Nothing here is psychological, medical, legal or financial advice or diagnosis. Do not make major life decisions from numbers alone.", "**पेशेवर सलाह नहीं।** यहाँ कुछ भी मनोवैज्ञानिक, चिकित्सीय, कानूनी या वित्तीय सलाह या निदान नहीं है। केवल अंकों के आधार पर जीवन के बड़े निर्णय न लें।"],
  ["**No verdict on people.** No number or pairing decides whether a relationship will succeed or fail, and no number excuses harm.", "**लोगों पर कोई निर्णय नहीं।** कोई अंक या जोड़ी तय नहीं करती कि संबंध सफल होगा या असफल, और कोई अंक किसी को हानि पहुँचाने का बहाना नहीं है।"],
  ["**Safety first.** If anyone faces violence, abuse, threats, coercive control or a mental-health crisis, seek qualified professional help or emergency services.", "**सुरक्षा पहले।** यदि कोई हिंसा, दुर्व्यवहार, धमकी, नियंत्रणकारी दबाव या मानसिक-स्वास्थ्य संकट का सामना कर रहा हो, तो योग्य पेशेवर या आपातकालीन सेवाओं की सहायता लें।"],
  ["**Respect and privacy.** Use another person’s details only with consent. Your entries stay on this device. Different schools of numerology may use different rules.", "**सम्मान और निजता।** किसी अन्य व्यक्ति का विवरण उसकी सहमति से ही प्रयोग करें। आपकी प्रविष्टियाँ इसी उपकरण पर रहती हैं। अंक ज्योतिष के विभिन्न मत अलग नियम अपना सकते हैं।"]
];
NS.num = NS.num || {}; NS.pairs = NS.pairs || {}; NS.traits = NS.traits || []; NS.days = NS.days || {}; NS.wiki = NS.wiki || []; NS.methods = NS.methods || [];
NS.boundary = ["Numerology in this course is a traditional interpretive system used for reflection. It is not a scientifically validated personality test, a psychological diagnosis or a guaranteed prediction. No number or pairing decides whether a relationship will succeed or fail, and no number excuses harm. If anyone faces violence, abuse, threats, coercive control or a mental-health crisis, put safety first and seek qualified professional help or emergency services.", "इस कोर्स में अंक ज्योतिष आत्मचिंतन के लिए प्रयोग की जाने वाली एक पारंपरिक व्याख्या-पद्धति है। यह वैज्ञानिक रूप से प्रमाणित व्यक्तित्व परीक्षण, मनोवैज्ञानिक निदान या निश्चित भविष्यवाणी नहीं है। कोई अंक या जोड़ी यह तय नहीं करती कि संबंध सफल होगा या असफल, और कोई अंक किसी को हानि पहुँचाने का बहाना नहीं है। यदि कोई हिंसा, दुर्व्यवहार, धमकी, नियंत्रणकारी दबाव या मानसिक-स्वास्थ्य संकट का सामना कर रहा हो, तो सुरक्षा को पहले रखें और योग्य पेशेवर या आपातकालीन सेवाओं की सहायता लें।"];
NS.intro = [
  { h: ["Course philosophy: five principles", "कोर्स दर्शन: पाँच सिद्धांत"] },
  { ol: [
    ["**Every number represents an archetypal theme.** Each number from 1 to 9 is studied through its traditional symbolism.", "**हर अंक एक आर्कटाइप विषय का प्रतीक है।** 1 से 9 तक हर अंक को उसके पारंपरिक प्रतीकवाद से पढ़ा जाता है।"],
    ["**Every archetype has multiple expressions.** The same tendency can be constructive, balanced or challenging.", "**हर आर्कटाइप की अनेक अभिव्यक्तियाँ हैं।** एक ही प्रवृत्ति रचनात्मक, संतुलित या चुनौतीपूर्ण हो सकती है।"],
    ["**Personality is multidimensional.** Read the whole relevant numerological profile, not one number in isolation.", "**व्यक्तित्व बहुआयामी है।** केवल एक अंक नहीं, पूरी प्रासंगिक अंक-प्रोफ़ाइल पढ़ें।"],
    ["**Relationships involve two individuals.** Examine both people, their expectations and their interaction.", "**संबंध में दो व्यक्ति होते हैं।** दोनों, उनकी अपेक्षाएँ और आपसी व्यवहार देखें।"],
    ["**Awareness should lead to improvement.** The aim is to see strengths, notice challenging patterns and build healthier responses.", "**जागरूकता से सुधार होना चाहिए।** लक्ष्य है शक्तियाँ पहचानना, चुनौतीपूर्ण प्रतिरूप देखना और स्वस्थ प्रतिक्रियाएँ विकसित करना।"]
  ] },
  { h: ["Course objectives", "कोर्स के उद्देश्य"] },
  { ol: [
    ["Explain the philosophical foundation of numerical personality archetypes.", "अंक आधारित व्यक्तित्व आर्कटाइप का दार्शनिक आधार समझाना।"],
    ["Interpret the nine numbers individually.", "नौ अंकों की अलग-अलग व्याख्या करना।"],
    ["Identify positive, negative and balanced expressions of each archetype.", "हर आर्कटाइप की सकारात्मक, नकारात्मक और संतुलित अभिव्यक्ति पहचानना।"],
    ["Understand how strengths turn into excessive behaviours.", "समझना कि शक्तियाँ अति-व्यवहार में कैसे बदलती हैं।"],
    ["Identify emotional needs and behavioural triggers.", "भावनात्मक आवश्यकताएँ और व्यवहार के ट्रिगर पहचानना।"],
    ["Study communication tendencies and relationship expectations.", "संवाद की प्रवृत्तियाँ और संबंध-अपेक्षाएँ पढ़ना।"],
    ["Analyse differences between two numerical personalities.", "दो अंक-व्यक्तित्वों के अंतर का विश्लेषण करना।"],
    ["Recognise recurring interpersonal friction.", "बार-बार होने वाला आपसी घर्षण पहचानना।"],
    ["Develop constructive relationship-management strategies.", "रचनात्मक संबंध-प्रबंधन रणनीतियाँ बनाना।"],
    ["Prepare individual and comparative personality reports.", "व्यक्तिगत और तुलनात्मक व्यक्तित्व रिपोर्ट बनाना।"],
    ["Apply the NUMEROSUTRAS framework to practical case studies.", "NUMEROSUTRAS ढाँचे को व्यावहारिक केस स्टडी पर लागू करना।"],
    ["Present findings responsibly, without deterministic judgments.", "निष्कर्ष जिम्मेदारी से, बिना नियतिवादी निर्णय के प्रस्तुत करना।"]
  ] },
  { h: ["Training needs: from gap to learning", "प्रशिक्षण आवश्यकता: कमी से सीख तक"] },
  { table: { head: [["Training gap", "प्रशिक्षण की कमी"], ["Learning requirement", "सीखने की आवश्यकता"]], rows: [
    [["Limited knowledge of number meanings", "अंकों के अर्थ का सीमित ज्ञान"], ["Detailed archetype interpretation", "विस्तृत आर्कटाइप व्याख्या"]],
    [["Understanding only positive traits", "केवल सकारात्मक गुण समझना"], ["Positive and challenging dimensions", "सकारात्मक और चुनौतीपूर्ण आयाम"]],
    [["Generic personality descriptions", "सामान्य व्यक्तित्व वर्णन"], ["Structured personality profiles", "व्यवस्थित व्यक्तित्व प्रोफ़ाइल"]],
    [["Emotional patterns not identified", "भावनात्मक प्रतिरूप न पहचान पाना"], ["Emotional needs and trigger mapping", "भावनात्मक आवश्यकता और ट्रिगर मानचित्रण"]],
    [["Confusing behaviour with personality", "व्यवहार और व्यक्तित्व को एक मानना"], ["Separate tendencies, actions and situations", "प्रवृत्ति, क्रिया और परिस्थिति अलग करना"]],
    [["Limited relationship analysis", "सीमित संबंध विश्लेषण"], ["Two-person interaction assessment", "दो व्यक्तियों का अंतःक्रिया आकलन"]],
    [["Generic compatibility statements", "सामान्य अनुकूलता कथन"], ["Analysis of specific relationship dimensions", "विशिष्ट संबंध आयामों का विश्लेषण"]],
    [["No practical consultation structure", "व्यावहारिक परामर्श ढाँचे का अभाव"], ["Professional reporting skills", "पेशेवर रिपोर्टिंग कौशल"]]
  ] } },
  { p: ["**Who it is for:** numerology beginners and intermediate learners, practising numerologists, relationship consultants, personality-analysis students, numerology teachers and NUMEROSUTRAS software users.", "**किसके लिए:** अंक ज्योतिष के आरंभिक और मध्यम स्तर के शिक्षार्थी, प्रैक्टिसिंग अंक ज्योतिषी, संबंध परामर्शदाता, व्यक्तित्व विश्लेषण के विद्यार्थी, अंक ज्योतिष शिक्षक और NUMEROSUTRAS सॉफ़्टवेयर उपयोगकर्ता।"] },
  { h: ["Learning outcomes", "सीखने के परिणाम"] },
  { ul: [["Describe all nine archetypes.", "सभी नौ आर्कटाइप का वर्णन करना।"], ["Identify at least ten relevant traits for each number.", "हर अंक के कम से कम दस प्रासंगिक गुण पहचानना।"], ["Prepare a positive-negative personality matrix.", "सकारात्मक-नकारात्मक व्यक्तित्व मैट्रिक्स बनाना।"], ["Develop an emotional needs profile.", "भावनात्मक आवश्यकता प्रोफ़ाइल बनाना।"], ["Identify potential communication differences.", "संभावित संवाद अंतर पहचानना।"], ["Complete a two-person relationship assessment.", "दो व्यक्तियों का संबंध आकलन पूरा करना।"], ["Prepare a structured behavioural improvement plan.", "व्यवस्थित व्यवहार सुधार योजना बनाना।"], ["Present a professional case study.", "पेशेवर केस स्टडी प्रस्तुत करना।"]] },
  { h: ["How to study at your own pace", "अपनी गति से कैसे पढ़ें"] },
  { flow: [["Read one module", "एक मॉड्यूल पढ़ें"], ["Answer the self-check before revealing", "उत्तर देखने से पहले स्वयं सोचें"], ["Do the activity in your notes", "गतिविधि अपने नोट्स में करें"], ["Mark the module complete", "मॉड्यूल पूर्ण चिह्नित करें"], ["Finish the day’s quiz, flashcards and worksheet", "दिन की क्विज़, फ्लैशकार्ड और वर्कशीट पूरी करें"]] },
  { p: ["Each day is planned as 120 minutes: 90 minutes of core learning and 30 minutes of practice. Reading the expanded material and doing every exercise can take longer. Take as many sittings as you need.", "हर दिन 120 मिनट के लिए बना है: 90 मिनट मुख्य अध्ययन और 30 मिनट अभ्यास। विस्तृत सामग्री पढ़ने और सभी अभ्यास करने में अधिक समय लग सकता है। जितनी बैठकों में चाहें, पूरा करें।"] }
];
NS.teaching = [
  [["Introduction and revision", "परिचय और पुनरावृत्ति"], 10], [["Core conceptual teaching", "मुख्य अवधारणा शिक्षण"], 40], [["Detailed number-wise interpretation", "अंकवार विस्तृत व्याख्या"], 25], [["Practical demonstration", "व्यावहारिक प्रदर्शन"], 15], [["Case studies and exercises", "केस स्टडी और अभ्यास"], 20], [["Knowledge check and discussion", "ज्ञान जाँच और चर्चा"], 10]
];
NS.assessment = [
  { id: "quiz", w: 10, name: ["Daily quizzes", "दैनिक क्विज़"] },
  { id: "arch", w: 15, name: ["Number-wise archetype assignments", "अंकवार आर्कटाइप असाइनमेंट"] },
  { id: "trait", w: 15, name: ["Positive-negative trait analysis", "सकारात्मक-नकारात्मक गुण विश्लेषण"] },
  { id: "emo", w: 15, name: ["Emotional and communication exercises", "भावना और संवाद अभ्यास"] },
  { id: "cases", w: 20, name: ["Relationship case studies", "संबंध केस स्टडी"] },
  { id: "capstone", w: 25, name: ["Final capstone project", "अंतिम कैपस्टोन परियोजना"] }
];
NS.capstone = [
  ["Project A: Individual personality profile", "परियोजना A: व्यक्तिगत व्यक्तित्व प्रोफ़ाइल"],
  ["Project B: Two-person relationship assessment (10 dimensions)", "परियोजना B: दो व्यक्तियों का संबंध आकलन (10 आयाम)"],
  ["Project C: Behavioural transformation plan (5 strengths, 5 challenges, 3 triggers, 3 communication and 3 relationship actions)", "परियोजना C: व्यवहार रूपांतरण योजना (5 शक्तियाँ, 5 चुनौतियाँ, 3 ट्रिगर, 3 संवाद और 3 संबंध कदम)"],
  ["Project D: Professional presentation", "परियोजना D: पेशेवर प्रस्तुति"]
];
NS.dimensions = [
  { name: ["Personality", "व्यक्तित्व"], points: [["Similarities", "समानताएँ"], ["Differences", "अंतर"], ["Complementary tendencies", "पूरक प्रवृत्तियाँ"], ["Conflicting expectations", "टकराती अपेक्षाएँ"]] },
  { name: ["Emotional", "भावनात्मक"], points: [["Affection", "स्नेह"], ["Emotional security", "भावनात्मक सुरक्षा"], ["Sensitivity", "संवेदनशीलता"], ["Emotional expression", "भावनात्मक अभिव्यक्ति"]] },
  { name: ["Communication", "संवाद"], points: [["Speaking styles", "बोलने की शैली"], ["Listening styles", "सुनने की शैली"], ["Disagreement", "असहमति"], ["Conflict communication", "टकराव में संवाद"]] },
  { name: ["Trust", "विश्वास"], points: [["Reliability", "भरोसेमंदी"], ["Transparency", "पारदर्शिता"], ["Honesty", "ईमानदारी"], ["Consistency", "निरंतरता"]] },
  { name: ["Independence", "स्वतंत्रता"], points: [["Freedom", "आज़ादी"], ["Personal space", "निजी स्थान"], ["Individual identity", "निजी पहचान"], ["Mutual boundaries", "आपसी सीमाएँ"]] },
  { name: ["Commitment", "प्रतिबद्धता"], points: [["Responsibility", "ज़िम्मेदारी"], ["Loyalty", "निष्ठा"], ["Shared priorities", "साझा प्राथमिकताएँ"], ["Long-term expectations", "दीर्घकालीन अपेक्षाएँ"]] },
  { name: ["Lifestyle", "जीवनशैली"], points: [["Routine", "दिनचर्या"], ["Social preferences", "सामाजिक पसंद"], ["Family involvement", "पारिवारिक भागीदारी"], ["Personal interests", "निजी रुचियाँ"]] },
  { name: ["Conflict", "टकराव"], points: [["Emotional reactions", "भावनात्मक प्रतिक्रिया"], ["Problem-solving", "समस्या-समाधान"], ["Adjustment", "समायोजन"], ["Reconciliation", "सुलह"]] },
  { name: ["Cooperation", "सहयोग"], points: [["Support", "सहारा"], ["Shared decision-making", "साझा निर्णय"], ["Respect", "सम्मान"], ["Mutual responsibility", "आपसी ज़िम्मेदारी"]] },
  { name: ["Growth", "विकास"], points: [["Personal development", "निजी विकास"], ["Shared goals", "साझा लक्ष्य"], ["Acceptance", "स्वीकृति"], ["Mutual improvement", "आपसी सुधार"]] }
];
NS.references = [
  ["Emotional Intelligence: A Practical Review of Models, Measures, and Applications (listed under apa.org in the course syllabus). Useful for self-awareness, regulation, empathy and relationship management.", "Emotional Intelligence: A Practical Review of Models, Measures, and Applications (पाठ्यक्रम में apa.org के अंतर्गत सूचीबद्ध)। आत्म-जागरूकता, भाव-नियमन, सहानुभूति और संबंध प्रबंधन के लिए उपयोगी।"],
  ["Personality and Social Relationships: What Do We Know and Where Do We Go? (listed under Sage Journals in the course syllabus). Useful for individual and two-person relationship dynamics.", "Personality and Social Relationships: What Do We Know and Where Do We Go? (पाठ्यक्रम में Sage Journals के अंतर्गत सूचीबद्ध)। व्यक्ति और दो-व्यक्ति संबंध गतिशीलता के लिए उपयोगी।"],
  ["The Gottman Institute: supplementary material on emotional literacy and communication.", "The Gottman Institute: भावनात्मक साक्षरता और संवाद पर पूरक सामग्री।"]
];
NS.referencesNote = ["These readings support the emotional-intelligence and relationship-skill portions only. They do not validate numerological personality predictions. The listings come from the course syllabus; check each source yourself before citing it.", "ये पठन-सामग्रियाँ केवल भावनात्मक बुद्धिमत्ता और संबंध-कौशल वाले भागों में सहायक हैं। ये अंक-आधारित व्यक्तित्व भविष्यवाणियों को प्रमाणित नहीं करतीं। यह सूची कोर्स पाठ्यक्रम से ली गई है; उद्धृत करने से पहले हर स्रोत स्वयं जाँचें।"];
NS.manuals = [
  [1, ["100 Positive and Negative Personality Traits", "100 सकारात्मक और नकारात्मक व्यक्तित्व गुण"], "traits"],
  [2, ["Nine Numbers: Complete Personality Encyclopedia", "नौ अंक: संपूर्ण व्यक्तित्व विश्वकोश"], "arch"],
  [3, ["81 Personality Interaction Combinations", "81 व्यक्तित्व अंतःक्रिया संयोजन"], "matrix"],
  [4, ["100 Real-Life Relationship Case Studies (planned extension; the course holds illustrative cases)", "100 संबंध केस स्टडी (प्रस्तावित विस्तार; कोर्स में उदाहरणात्मक केस हैं)"], ""],
  [5, ["Emotional Needs and Trigger Dictionary", "भावनात्मक आवश्यकता और ट्रिगर कोश"], "trigger"],
  [6, ["Communication and Behavioural Patterns", "संवाद और व्यवहार प्रतिरूप"], "day/7"],
  [7, ["Relationship Management Workbook", "संबंध प्रबंधन कार्यपुस्तिका"], "planner"],
  [8, ["Professional Numerology Consultation Manual", "पेशेवर अंक ज्योतिष परामर्श पुस्तिका"], "day/9"],
  [9, ["NUMEROSUTRAS Personality Report Guide", "NUMEROSUTRAS व्यक्तित्व रिपोर्ट मार्गदर्शिका"], "report"],
  [10, ["Advanced Personality Analysis Practice Book (planned extension)", "उन्नत व्यक्तित्व विश्लेषण अभ्यास पुस्तक (प्रस्तावित विस्तार)"], ""]
];

;
/* ===== render.js ===== */
/* Shared helpers: language, saved state, safe HTML, lesson blocks, library sections. */
(function () {
  var KEY = "numerosutras.v1";
  var S;
  try { S = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { S = {}; }
  var DEF = { lang: "en", theme: "", fs: 1, name: "", agreed: false, done: {}, quiz: {}, flash: {}, notes: {}, marks: {}, ws: {}, marksIn: {}, cap: {}, triggers: [], assess: [], compare: {}, report: {}, plan: {}, last: "", pace: 3 };
  Object.keys(DEF).forEach(function (k) { if (S[k] === undefined) S[k] = JSON.parse(JSON.stringify(DEF[k])); });
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* storage blocked: the app still works for this session */ } }

  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function raw(p) { if (p == null) return ""; if (typeof p === "string" || typeof p === "number") return String(p); return p[S.lang === "hi" ? 1 : 0] || p[0] || ""; }
  function t(p) { return esc(raw(p)).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>"); }
  function L(en, hi) { return esc(S.lang === "hi" ? hi : en); }
  function lr(en, hi) { return S.lang === "hi" ? hi : en; }
  function list(items, tag) { tag = tag || "ul"; return "<" + tag + ">" + (items || []).map(function (i) { return "<li>" + t(i) + "</li>"; }).join("") + "</" + tag + ">"; }
  function table(head, rows) {
    return '<div class="tw"><table>' + (head ? "<thead><tr>" + head.map(function (h) { return "<th>" + t(h) + "</th>"; }).join("") + "</tr></thead>" : "") +
      "<tbody>" + (rows || []).map(function (r) { return "<tr>" + r.map(function (c) { return "<td>" + t(c) + "</td>"; }).join("") + "</tr>"; }).join("") + "</tbody></table></div>";
  }
  function dl(items) { return '<dl class="defs">' + (items || []).map(function (r) { return "<div><dt>" + t(r[0]) + "</dt><dd>" + t(r[1]) + "</dd></div>"; }).join("") + "</dl>"; }

  var TOOLS = {
    calc: ["Open the four-system calculator", "चार-पद्धति कैलकुलेटर खोलें"], loshu: ["Open the Lo Shu grid lab", "लो शू ग्रिड लैब खोलें"],
    compare: ["Open the two-person assessment", "दो-व्यक्ति आकलन खोलें"], matrix: ["Open the 81 pairing matrix", "81 जोड़ी मैट्रिक्स खोलें"],
    trigger: ["Open the trigger mapping diary", "ट्रिगर मानचित्र डायरी खोलें"], traits: ["Open the trait dictionary", "गुण कोश खोलें"],
    archetypes: ["Open the nine archetype library", "नौ आर्कटाइप पुस्तकालय खोलें"], assess: ["Open the positive-negative assessment matrix", "सकारात्मक-नकारात्मक आकलन मैट्रिक्स खोलें"],
    report: ["Open the report builder", "रिपोर्ट निर्माता खोलें"], planner: ["Open the growth planner", "विकास योजनाकार खोलें"], methods: ["Open the method guides", "पद्धति मार्गदर्शिकाएँ खोलें"]
  };
  var TOOLHASH = { archetypes: "arch" };

  var P = {
    pressure: { disagreement: ["Disagreement", "असहमति"], criticism: ["Criticism", "आलोचना"], rejection: ["Rejection", "अस्वीकृति"], uncertainty: ["Uncertainty", "अनिश्चितता"], money: ["Financial stress", "आर्थिक तनाव"], emotional: ["Emotional conflict", "भावनात्मक टकराव"], unmet: ["Unmet expectations", "अधूरी अपेक्षाएँ"], boundary: ["Boundaries challenged", "सीमाओं को चुनौती"] },
    comm: { style: ["Preferred style", "पसंदीदा शैली"], affection: ["Expressing affection", "स्नेह की अभिव्यक्ति"], criticism: ["Response to criticism", "आलोचना पर प्रतिक्रिया"], disagreement: ["Response to disagreement", "असहमति पर प्रतिक्रिया"], listening: ["Listening", "सुनने का व्यवहार"], expression: ["Emotional expression", "भाव अभिव्यक्ति"], stress: ["Under stress", "तनाव में"], conflict: ["In conflict", "टकराव में"], appreciation: ["Need for appreciation", "सराहना की आवश्यकता"], improve: ["Improvement", "सुधार"] },
    life: { romance: ["Marriage and romantic relationships", "विवाह और प्रेम संबंध"], parentchild: ["Parent and child", "माता-पिता और संतान"], family: ["Family", "परिवार"], work: ["Professional", "कार्यस्थल"], business: ["Business partnership", "व्यावसायिक साझेदारी"] }
  };
  var PARTS = {
    core: ["Core personality", "मूल व्यक्तित्व"], pos: ["Positive traits", "सकारात्मक गुण"], neg: ["Challenging traits", "चुनौतीपूर्ण गुण"], relation: ["Emotional and relationship dimensions", "भावनात्मक और संबंध आयाम"],
    improve: ["Improvement framework", "सुधार ढाँचा"], emo: ["Emotional profile", "भावनात्मक प्रोफ़ाइल"], comm: ["Communication style", "संवाद शैली"], shadow: ["Shadow dimension", "छाया पक्ष"],
    pressure: ["Behaviour under pressure", "दबाव में व्यवहार"], manage: ["Relationship management", "संबंध प्रबंधन"], life: ["In life situations", "जीवन की स्थितियों में"]
  };
  function archPart(n, part) {
    var a = NS.num && NS.num[n]; if (!a || !a[part]) return "";
    var v = a[part], h = "";
    if (part === "core" || part === "relation") h = dl(v);
    else if (part === "pos") h = '<div class="pn pos">' + dl(v) + "</div>";
    else if (part === "neg") h = '<div class="pn neg">' + dl(v) + "</div>";
    else if (part === "improve") h = dl(v);
    else if (part === "emo") h = dl([[["Emotional requirement", "भावनात्मक आवश्यकता"], v.need], [["Emotional challenge", "भावनात्मक चुनौती"], v.challenge]]) + "<h4>" + L("Possible triggers", "संभावित ट्रिगर") + "</h4>" + list(v.triggers) + "<h4>" + L("Possible responses", "संभावित प्रतिक्रियाएँ") + "</h4>" + list(v.responses) + "<h4>" + L("Regulation practices", "भाव-नियमन अभ्यास") + "</h4>" + list(v.regulate);
    else if (part === "comm" || part === "life" || part === "pressure") h = dl(Object.keys(P[part]).filter(function (k) { return v[k]; }).map(function (k) { return [P[part][k], v[k]]; }));
    else if (part === "shadow") h = "<p><b>" + t(v.title) + "</b></p><p>" + t(v.text) + "</p><p><b>" + L("Underlying concern: ", "भीतर की चिंता: ") + "</b>" + t(v.fear) + "</p><h4>" + L("Observable signs", "दिखने वाले संकेत") + "</h4>" + list(v.signs) + "<h4>" + L("Reflection questions", "आत्मचिंतन प्रश्न") + "</h4>" + list(v.reflect, "ol");
    else if (part === "manage") h = "<p><b>" + L("Key objective: ", "मुख्य लक्ष्य: ") + "</b>" + t(v.objective) + '</p><div class="duo"><div class="pos"><h4>' + L("Practise", "अभ्यास करें") + "</h4>" + list(v.practise) + '</div><div class="neg"><h4>' + L("Watch for", "सावधान रहें") + "</h4>" + list(v.avoid) + "</div></div><h4>" + L("How others can relate well", "दूसरे अच्छा व्यवहार कैसे करें") + "</h4>" + list(v.relate);
    return h;
  }

  var checkSeq = 0;
  function block(b) {
    if (!b) return "";
    if (b.h) return "<h3>" + t(b.h) + "</h3>";
    if (b.p) return "<p>" + t(b.p) + "</p>";
    if (b.ul) return list(b.ul);
    if (b.ol) return list(b.ol, "ol");
    if (b.table) return table(b.table.head, b.table.rows);
    if (b.key) return '<div class="keybox"><b>' + L("Key idea", "मुख्य विचार") + "</b> " + t(b.key) + "</div>";
    if (b.warn) return '<div class="note"><b>' + L("Interpretation boundary", "व्याख्या की सीमा") + "</b> " + t(b.warn) + "</div>";
    if (b.flow) return '<ol class="vflow">' + b.flow.map(function (i) { return "<li>" + t(i) + "</li>"; }).join("") + "</ol>";
    if (b.duo) return '<div class="duo"><div class="pos"><h4>✓ ' + t(b.duo.pos[0]) + "</h4>" + list(b.duo.pos[1]) + '</div><div class="neg"><h4>! ' + t(b.duo.neg[0]) + "</h4>" + list(b.duo.neg[1]) + "</div></div>";
    if (b.script) return '<div class="script"><b>' + t(b.script.title) + "</b>" + (b.script.lines || []).map(function (l) { return "<p><span>" + t(l[0]) + ":</span> " + t(l[1]) + "</p>"; }).join("") + "</div>";
    if (b["case"]) { var c = b["case"]; return '<div class="casebox"><p class="kick dark">' + L("ILLUSTRATIVE CASE", "उदाहरणात्मक केस") + "</p><h4>" + t(c.title) + "</h4><p>" + t(c.story) + "</p>" + list(c.questions, "ol") + "<details><summary>" + L("Think first, then reveal the discussion", "पहले सोचें, फिर चर्चा देखें") + "</summary><p>" + t(c.analysis) + "</p></details></div>"; }
    if (b.activity) return '<div class="activity"><p class="kick dark">' + L("YOUR TURN", "अब आपकी बारी") + "</p><h4>" + t(b.activity.title) + "</h4>" + list(b.activity.steps, "ol") + "</div>";
    if (b.check) return '<details class="check"><summary><b>' + L("Self-check: ", "स्वयं जाँचें: ") + "</b>" + t(b.check.q) + '</summary><p class="why">' + t(b.check.a) + "</p></details>";
    if (b.arche) { var n = b.arche.n, a = NS.num && NS.num[n]; if (!a) return ""; return (b.arche.parts || []).map(function (p) { var h = archPart(n, p); return h ? '<details class="lib" open><summary>' + n + " · " + t(a.name) + ": " + t(PARTS[p]) + "</summary>" + h + "</details>" : ""; }).join(""); }
    if (b.tool && TOOLS[b.tool]) return '<p><a class="btn gold" href="#/' + (TOOLHASH[b.tool] || b.tool) + '">' + t(TOOLS[b.tool]) + "</a></p>";
    return "";
  }
  function blocks(arr) { return (arr || []).map(block).join(""); }

  /* Content checker used while testing: reports malformed bilingual strings and unknown blocks. */
  function validate() {
    var bad = [], KNOWN = ["h", "p", "ul", "ol", "table", "key", "warn", "flow", "duo", "script", "case", "activity", "check", "arche", "tool"];
    function walk(v, path) {
      if (Array.isArray(v)) {
        if (v.length === 2 && typeof v[0] === "string" && typeof v[1] === "string") { if (!/[ऀ-ॿ]/.test(v[1]) && /[a-z]{4}/.test(v[1]) && /traits|num|pairs|days|wiki|methods|compound|loshu|planes/.test(path) && !/\.(a|related|parts)$/.test(path.replace(/\[\d+\]/g, ""))) bad.push(path + " : no Hindi: " + v[1].slice(0, 40)); return; }
        v.forEach(function (x, i) { if (x === undefined) bad.push(path + "[" + i + "] hole"); else walk(x, path + "[" + i + "]"); });
      } else if (v && typeof v === "object") Object.keys(v).forEach(function (k) { if (k !== "related" && k !== "parts") walk(v[k], path + "." + k); });
    }
    ["num", "traits", "pairs", "days", "wiki", "methods", "compound", "loshu", "planes"].forEach(function (k) { if (!NS[k]) bad.push("missing NS." + k); else walk(NS[k], k); });
    function checkBlocks(a, path) { (a || []).forEach(function (b, i) { var k = Object.keys(b || {}); if (k.length !== 1 || KNOWN.indexOf(k[0]) < 0) bad.push(path + "[" + i + "] unknown block " + k.join(",")); else if (!block(b)) bad.push(path + "[" + i + "] renders empty " + k[0]); }); }
    for (var d = 1; d <= 10; d++) {
      var day = NS.days && NS.days[d]; if (!day) { bad.push("missing day " + d); continue; }
      var mins = 0; day.modules.forEach(function (m) { mins += m.mins; try { checkBlocks(m.blocks, "day" + d + "." + m.id); } catch (e) { bad.push("day" + d + "." + m.id + " " + e.message); } });
      if (mins !== 120) bad.push("day " + d + " minutes " + mins);
      if (!day.quiz || day.quiz.length < 15) bad.push("day " + d + " quiz " + (day.quiz || []).length);
      (day.quiz || []).forEach(function (q, i) { if (!q.o || q.o.length !== 4 || !(q.a >= 0 && q.a < 4)) bad.push("day " + d + " q" + i + " options"); });
      ["flash", "reflect", "worksheet", "objectives", "instructor"].forEach(function (k) { if (!day[k]) bad.push("day " + d + " missing " + k); });
    }
    (NS.methods || []).forEach(function (m) { checkBlocks(m.blocks, "method." + m.id); });
    var ids = {}; (NS.wiki || []).forEach(function (w) { if (ids[w.id]) bad.push("wiki dup " + w.id); ids[w.id] = 1; checkBlocks(w.blocks, "wiki." + w.id); });
    (NS.wiki || []).forEach(function (w) { (w.related || []).forEach(function (r) { if (!ids[r]) bad.push("wiki " + w.id + " broken link " + r); }); });
    for (var a = 1; a <= 9; a++) {
      var num = NS.num && NS.num[a]; if (!num) { bad.push("missing number " + a); continue; }
      ["name", "area", "planet", "keywords", "essence", "balanced", "core", "pos", "neg", "relation", "improve", "emo", "comm", "shadow", "pressure", "manage", "life", "story"].forEach(function (k) { if (!num[k]) bad.push("num " + a + " missing " + k); });
      ["core", "pos", "neg"].forEach(function (k) { if (num[k] && num[k].length < 10) bad.push("num " + a + " " + k + " " + num[k].length); });
      Object.keys(P).forEach(function (g) { Object.keys(P[g]).forEach(function (k) { if (num[g] && !num[g][k]) bad.push("num " + a + " " + g + "." + k); }); });
      for (var b = a; b <= 9; b++) {
        var pr = NS.pairs && NS.pairs[a + "-" + b]; if (!pr) { bad.push("missing pair " + a + "-" + b); continue; }
        ["title", "core", "shared", "contrast", "emotional", "communication", "space", "trust", "friction", "conflict", "adjust", "growth", "scenario", "questions"].forEach(function (k) { if (!pr[k]) bad.push("pair " + a + "-" + b + " missing " + k); });
      }
    }
    (NS.traits || []).forEach(function (x, i) { ["n", "c", "a", "d", "p", "x", "o", "r", "i"].forEach(function (k) { if (!x[k]) bad.push("trait " + i + " missing " + k); }); });
    return bad;
  }

  NS.ui = { S: S, save: save, esc: esc, t: t, raw: raw, L: L, lr: lr, list: list, table: table, dl: dl, block: block, blocks: blocks, archPart: archPart, PARTS: PARTS, P: P, TOOLS: TOOLS, validate: validate, KEY: KEY, DEF: DEF };
})();

;
