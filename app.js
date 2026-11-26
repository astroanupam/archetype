/* ===== tools.js ===== */
/* Practice labs: calculator, Lo Shu, two-person assessment, trigger diary, trait matrix, report builder, growth planner. */
(function () {
  var U = NS.ui, S = U.S, E = NS.engine, t = U.t, L = U.L, lr = U.lr, esc = U.esc;
  var V = NS.views = NS.views || {};

  function head(kick, title, lead) { return '<p class="kick dark">' + kick + "</p><h1>" + title + "</h1>" + (lead ? '<p class="lead">' + lead + "</p>" : ""); }
  V.head = head;
  function field(label, id, type, val, extra) { return "<label>" + label + '<input id="' + id + '" type="' + type + '" value="' + esc(val || "") + '" ' + (extra || "") + "></label>"; }
  function $(id) { return document.getElementById(id); }
  function archLink(n) { var a = NS.num && NS.num[n]; return '<a href="#/arch/' + n + '"><b>' + n + "</b> " + (a ? t(a.name) : "") + "</a>"; }
  function privacy() { return '<p class="small muted">' + L("Everything you type stays on this device. Use another person’s details only with their consent.", "आप जो लिखते हैं वह इसी उपकरण पर रहता है। किसी अन्य व्यक्ति का विवरण उसकी सहमति से ही प्रयोग करें।") + "</p>"; }

  function wordTable(words) {
    return words.map(function (w) { return '<div class="letters"><b>' + esc(w.word) + "</b> " + w.cells.map(function (c) { return "<span>" + c[0] + "<small>" + c[1] + "</small></span>"; }).join("") + " <em>= " + w.total + " → " + w.root + "</em></div>"; }).join("");
  }
  function profileNumbers(name, dob) {
    var v = E.vedic(dob), py = E.pythagorean(name, dob), ch = E.chaldean(name);
    return { v: v, py: py, ch: ch };
  }
  V.profileNumbers = profileNumbers;

  /* ---------- four-system calculator ---------- */
  V.calc = function () {
    var c = S.calc || (S.calc = {});
    return { html: head(L("PRACTICE LAB", "अभ्यास लैब"), L("Four-system numerology calculator", "चार-पद्धति अंक कैलकुलेटर"), L("Vedic, Pythagorean and Chaldean numbers side by side, with every sum shown. The Lo Shu grid has its own lab.", "वैदिक, पाइथागोरियन और कैल्डियन अंक साथ-साथ, हर जोड़ दिखाया हुआ। लो शू ग्रिड की अलग लैब है।")) +
      '<div class="form">' + field(L("Name in English letters", "नाम अंग्रेज़ी अक्षरों में"), "cName", "text", c.name, 'autocomplete="off" maxlength="80"') + field(L("Date of birth", "जन्म तिथि"), "cDob", "date", c.dob) + '<button class="btn gold" id="cGo">' + L("Calculate", "गणना करें") + "</button></div>" + privacy() + '<div id="cOut" aria-live="polite"></div>',
      after: function () {
        function run() {
          c.name = $("cName").value; c.dob = $("cDob").value; U.save();
          var r = profileNumbers(c.name, c.dob), h = "";
          var hasName = r.ch.compound > 0;
          if (!r.v && !hasName) { $("cOut").innerHTML = '<p class="note">' + L("Enter a name in English letters, a date of birth, or both.", "अंग्रेज़ी अक्षरों में नाम, जन्म तिथि या दोनों लिखें।") + "</p>"; return; }
          var rows = [];
          if (r.v) rows.push([lr("Vedic", "वैदिक"), lr("Mulank (Birth / Psychic)", "मूलांक"), r.v.mulank, r.v.mulankSteps], [lr("Vedic", "वैदिक"), lr("Bhagyank (Destiny)", "भाग्यांक"), r.v.bhagyank, r.v.bhagyankSteps]);
          if (r.py.lifePath) rows.push([lr("Pythagorean", "पाइथागोरियन"), lr("Life Path", "लाइफ पाथ"), mm(r.py.lifePath), r.py.lifePath.steps]);
          if (hasName) {
            rows.push([lr("Pythagorean", "पाइथागोरियन"), lr("Expression", "एक्सप्रेशन"), mm(r.py.expression), r.py.expression.steps]);
            if (r.py.soul) rows.push([lr("Pythagorean", "पाइथागोरियन"), lr("Soul Urge (vowels)", "सोल अर्ज (स्वर)"), mm(r.py.soul), r.py.soul.steps]);
            if (r.py.personality) rows.push([lr("Pythagorean", "पाइथागोरियन"), lr("Personality (consonants)", "पर्सनैलिटी (व्यंजन)"), mm(r.py.personality), r.py.personality.steps]);
            rows.push([lr("Chaldean", "कैल्डियन"), lr("Name number (Namank)", "नामांक"), r.ch.root, lr("compound ", "संयुक्त अंक ") + r.ch.steps]);
          }
          h += "<h3>" + L("Numbers and working", "अंक और गणना") + "</h3>" + U.table([["System", "पद्धति"], ["Component", "घटक"], ["Number", "अंक"], ["Working", "गणना"]], rows);
          if (hasName) {
            h += "<h4>" + L("Chaldean letter values", "कैल्डियन अक्षर मान") + "</h4>" + wordTable(r.ch.words) + "<h4>" + L("Pythagorean letter values", "पाइथागोरियन अक्षर मान") + "</h4>" + wordTable(r.py.words);
            if (NS.compound && NS.compound[r.ch.compound]) h += '<div class="keybox"><b>' + L("Chaldean compound ", "कैल्डियन संयुक्त अंक ") + r.ch.compound + ":</b> " + t(NS.compound[r.ch.compound]) + "</div>";
            else if (r.ch.compound > 52) h += '<p class="small muted">' + L("This total is above 52; the course lists compound themes for 10 to 52 and reads larger totals by their root.", "यह योग 52 से बड़ा है; कोर्स 10 से 52 तक के संयुक्त अंक बताता है, बड़े योग को मूल अंक से पढ़ें।") + "</p>";
          }
          var seen = {};
          function add(n, label) { if (!n) return; (seen[n] = seen[n] || []).push(label); }
          if (r.v) { add(r.v.mulank, lr("Mulank", "मूलांक")); add(r.v.bhagyank, lr("Bhagyank", "भाग्यांक")); }
          if (hasName) { add(r.ch.root, lr("Namank (Chaldean)", "नामांक (कैल्डियन)")); add(r.py.expression.root, lr("Expression (Pyth.)", "एक्सप्रेशन (पाइथ.)")); }
          if (r.py.lifePath) add(r.py.lifePath.root, lr("Life Path (Pyth.)", "लाइफ पाथ (पाइथ.)"));
          h += "<h3>" + L("Archetypes in this profile", "इस प्रोफ़ाइल के आर्कटाइप") + '</h3><div class="grid">' + Object.keys(seen).sort(function (a, b) { return seen[b].length - seen[a].length; }).map(function (n) { var a = NS.num && NS.num[n]; return '<a class="tile" href="#/arch/' + n + '"><b>' + n + " · " + (a ? t(a.name) : "") + "</b><small>" + esc(seen[n].join(", ")) + "</small>" + (r.v ? "<small>" + L("Vedic planet: ", "वैदिक ग्रह: ") + t(E.PLANET[n]) + "</small>" : "") + "</a>"; }).join("") + "</div>";
          h += '<p class="note">' + L("Systems can give different numbers. Name the system with every number and do not merge them into one value. A repeated number is a theme to explore, not proof.", "पद्धतियाँ अलग अंक दे सकती हैं। हर अंक के साथ पद्धति का नाम लिखें और उन्हें एक मान में न मिलाएँ। दोहराया अंक खोजने योग्य विषय है, प्रमाण नहीं।") + "</p>";
          $("cOut").innerHTML = h;
        }
        function _() { }
        $("cGo").onclick = run;
        if (c.name || c.dob) run();
      } };
  };
  function mm(p) { if (!p) return "–"; return p.master !== p.root ? p.master + " / " + p.root : p.root; }

  /* ---------- Lo Shu lab ---------- */
  function gridHtml(g) {
    return '<div class="loshu" role="img" aria-label="Lo Shu grid">' + E.LAYOUT.map(function (n) { return '<div class="' + (g.counts[n] ? "has" : "none") + '"><b>' + (g.counts[n] ? new Array(g.counts[n] + 1).join(n) : "–") + "</b><small>" + n + "</small></div>"; }).join("") + "</div>";
  }
  V.loshu = function () {
    var c = S.loshuIn || (S.loshuIn = { mulank: false, bhagyank: false, kua: "" });
    function chk(id, label, on) { return '<label class="chk"><input type="checkbox" id="' + id + '" ' + (on ? "checked" : "") + "> " + label + "</label>"; }
    return { html: head(L("PRACTICE LAB", "अभ्यास लैब"), L("Lo Shu grid lab", "लो शू ग्रिड लैब"), L("Place the birth-date digits, then study repeated numbers, missing numbers and planes. Schools differ on which extra numbers are added, so you choose and record it.", "जन्म तिथि के अंक रखें, फिर दोहराए गए अंक, अनुपस्थित अंक और तल पढ़ें। अतिरिक्त अंक जोड़ने पर मत भिन्न हैं, इसलिए आप चुनें और दर्ज करें।")) +
      '<div class="form">' + field(L("Date of birth", "जन्म तिथि"), "lDob", "date", c.dob) + "<label>" + L("Kua number", "कुआ अंक") + '<select id="lKua"><option value="">' + L("Do not add", "न जोड़ें") + '</option><option value="m">' + L("Add (traditional male formula)", "जोड़ें (पारंपरिक पुरुष सूत्र)") + '</option><option value="f">' + L("Add (traditional female formula)", "जोड़ें (पारंपरिक महिला सूत्र)") + '</option></select></label></div><div class="inline">' + chk("lMu", L("Also add Mulank", "मूलांक भी जोड़ें"), c.mulank) + chk("lBh", L("Also add Bhagyank", "भाग्यांक भी जोड़ें"), c.bhagyank) + '</div><div id="lOut" aria-live="polite"></div>',
      after: function () {
        $("lKua").value = c.kua || "";
        function run() {
          c.dob = $("lDob").value; c.mulank = $("lMu").checked; c.bhagyank = $("lBh").checked; c.kua = $("lKua").value; U.save();
          var g = E.loshu(c.dob, c);
          if (!g) { $("lOut").innerHTML = '<p class="note">' + L("Enter a valid date of birth.", "सही जन्म तिथि लिखें।") + "</p>"; return; }
          var info = NS.loshu || {}, h = '<div class="labgrid"><div>' + gridHtml(g) + '<p class="small muted">' + (g.added.length ? L("Added: ", "जोड़े गए: ") + esc(g.added.map(function (a) { return a[0] + " " + a[1]; }).join(", ")) : L("Birth-date digits only.", "केवल जन्म तिथि के अंक।")) + "</p></div><div>";
          h += "<h3>" + L("Planes", "तल (प्लेन)") + "</h3>" + U.table([["Plane", "तल"], ["Filled", "भरे"], ["Reading", "पाठ"]], g.planes.map(function (p) { var d = NS.planes && NS.planes[p.key]; return [d ? lr(d.name[0], d.name[1]) + " (" + p.cells.join("-") + ")" : p.cells.join("-"), p.have + " / 3", d ? (p.have === 3 ? U.raw(d.full) : p.have === 0 ? U.raw(d.empty) : lr("Partly filled: read the present numbers individually.", "आंशिक भरा: उपस्थित अंकों को अलग-अलग पढ़ें।")) : ""]; })) + "</div></div>";
          h += "<h3>" + L("Number by number", "अंक-दर-अंक") + "</h3>";
          for (var n = 1; n <= 9; n++) {
            var x = info[n]; if (!x) continue;
            var k = g.counts[n];
            h += '<details class="check"' + (k !== 1 ? " open" : "") + "><summary><b>" + n + "</b> · " + (k === 0 ? L("missing", "अनुपस्थित") : k === 1 ? L("present once", "एक बार") : L("repeated ", "दोहराया ") + k + "×") + "</summary><p>" + t(k === 0 ? x.missing : k === 1 ? x.present : x.repeat) + "</p><p><b>" + L("Practice: ", "अभ्यास: ") + "</b>" + t(x.practice) + "</p></details>";
          }
          h += '<p class="note">' + L("A missing number is not a defect. Treat it as a question to explore through real behaviour.", "अनुपस्थित अंक कोई दोष नहीं है। इसे वास्तविक व्यवहार से जाँचने वाला प्रश्न मानें।") + "</p>";
          var k2 = c.kua ? E.kua(c.dob, c.kua) : null;
          if (k2 && k2.early) h += '<p class="note">' + L("This birth date falls early in the year. Many schools use the previous year for Kua if it is before the Chinese New Year.", "यह जन्म तिथि वर्ष के आरंभ में है। चीनी नववर्ष से पहले जन्म हो तो अनेक मत कुआ के लिए पिछला वर्ष लेते हैं।") + "</p>";
          $("lOut").innerHTML = h;
        }
        ["lDob", "lMu", "lBh", "lKua"].forEach(function (id) { $(id).onchange = run; });
        if (c.dob) run();
      } };
  };

  /* ---------- two-person assessment ---------- */
  var BASIS = [["mulank", ["Mulank (Vedic)", "मूलांक (वैदिक)"]], ["bhagyank", ["Bhagyank (Vedic)", "भाग्यांक (वैदिक)"]], ["lifepath", ["Life Path (Pythagorean)", "लाइफ पाथ (पाइथागोरियन)"]], ["namank", ["Name number (Chaldean)", "नामांक (कैल्डियन)"]], ["expression", ["Expression (Pythagorean)", "एक्सप्रेशन (पाइथागोरियन)"]]];
  function numberBy(basis, name, dob) {
    var r = profileNumbers(name, dob);
    if (basis === "mulank") return r.v && r.v.mulank;
    if (basis === "bhagyank") return r.v && r.v.bhagyank;
    if (basis === "lifepath") return r.py.lifePath && r.py.lifePath.root;
    if (basis === "namank") return r.ch.root || null;
    return r.py.expression && r.py.expression.root;
  }
  V.numberBy = numberBy; V.BASIS = BASIS;
  var LEVELS = [["Not assessed", "आकलन नहीं"], ["Needs focused conversation", "केंद्रित बातचीत चाहिए"], ["Mixed: some ease, some friction", "मिश्रित: कुछ सहज, कुछ घर्षण"], ["Currently working well", "अभी अच्छा चल रहा है"]];
  V.LEVELS = LEVELS;
  V.compare = function () {
    var c = S.compare; c.a = c.a || {}; c.b = c.b || {}; c.basis = c.basis || "mulank"; c.dim = c.dim || {};
    var h = head(L("PRACTICE LAB", "अभ्यास लैब"), L("Two-person relationship assessment", "दो-व्यक्ति संबंध आकलन"), L("The numbers give discussion themes. The ten dimensions are rated from what the two people actually report and do. There is no total score and no compatibility verdict.", "अंक चर्चा के विषय देते हैं। दस आयाम दोनों व्यक्तियों के वास्तविक अनुभव और व्यवहार से आँके जाते हैं। कोई कुल अंक या अनुकूलता निर्णय नहीं है।")) + privacy();
    h += '<div class="grid2">' + ["a", "b"].map(function (k) { return "<fieldset><legend>" + (k === "a" ? L("Individual A", "व्यक्ति A") : L("Individual B", "व्यक्ति B")) + '</legend><div class="form">' + field(L("Name (English letters)", "नाम (अंग्रेज़ी अक्षर)"), k + "Name", "text", c[k].name, 'maxlength="80"') + field(L("Date of birth", "जन्म तिथि"), k + "Dob", "date", c[k].dob) + "</div></fieldset>"; }).join("") + "</div>";
    h += '<div class="form"><label>' + L("Which number do you want to compare?", "किस अंक की तुलना करनी है?") + '<select id="basis">' + BASIS.map(function (b) { return '<option value="' + b[0] + '">' + t(b[1]) + "</option>"; }).join("") + "</select></label><label>" + L("Relationship type", "संबंध का प्रकार") + '<input id="relType" type="text" maxlength="60" value="' + esc(c.type || "") + '"></label></div><div id="pairOut" aria-live="polite"></div>';
    h += "<h3>" + L("Ten dimensions of compatibility", "अनुकूलता के दस आयाम") + "</h3>" + NS.dimensions.map(function (d, i) {
      var v = c.dim[i] || {};
      return "<fieldset><legend>" + (i + 1) + ". " + t(d.name) + '</legend><p class="small muted">' + d.points.map(t).join(" · ") + '</p><select data-dim="' + i + '" aria-label="rating">' + LEVELS.map(function (l, j) { return '<option value="' + j + '"' + ((v.l || 0) == j ? " selected" : "") + ">" + t(l) + "</option>"; }).join("") + '</select><textarea rows="2" data-note="' + i + '" placeholder="' + L("Observed evidence from both people", "दोनों से मिले वास्तविक प्रमाण") + '">' + esc(v.n || "") + "</textarea></fieldset>";
    }).join("") + '<div id="dimSum"></div><div class="tools"><button class="btn gold" data-print>' + L("Print / save as PDF", "प्रिंट / PDF सहेजें") + '</button><a class="btn" href="#/report">' + L("Build the relationship report", "संबंध रिपोर्ट बनाएँ") + '</a><button class="btn danger" id="cmpClear">' + L("Clear this assessment", "यह आकलन मिटाएँ") + "</button></div>";
    return { html: h, after: function () {
      $("basis").value = c.basis;
      function summary() {
        var by = { 1: [], 2: [], 3: [] };
        NS.dimensions.forEach(function (d, i) { var l = (c.dim[i] || {}).l; if (l > 0) by[l].push(U.raw(d.name)); });
        var any = by[1].length + by[2].length + by[3].length;
        $("dimSum").innerHTML = any ? '<div class="duo"><div class="pos"><h4>' + L("Strengths to protect", "बनाए रखने योग्य शक्तियाँ") + "</h4><p>" + esc(by[3].join(", ") || "–") + '</p></div><div class="neg"><h4>' + L("Start conversations here", "बातचीत यहाँ से शुरू करें") + "</h4><p>" + esc(by[1].join(", ") || "–") + "</p></div></div><p><b>" + L("Mixed: ", "मिश्रित: ") + "</b>" + esc(by[2].join(", ") || "–") + "</p>" : "";
      }
      function pair() {
        c.a.name = $("aName").value; c.a.dob = $("aDob").value; c.b.name = $("bName").value; c.b.dob = $("bDob").value; c.basis = $("basis").value; c.type = $("relType").value; U.save();
        var x = numberBy(c.basis, c.a.name, c.a.dob), y = numberBy(c.basis, c.b.name, c.b.dob);
        if (!x || !y) { $("pairOut").innerHTML = '<p class="small muted">' + L("Fill in the details needed for the chosen number for both people (a name for name numbers, a birth date otherwise).", "चुने अंक के लिए दोनों का आवश्यक विवरण भरें (नाम-अंक के लिए नाम, अन्यथा जन्म तिथि)।") + "</p>"; return; }
        var p = NS.pairs && NS.pairs[Math.min(x, y) + "-" + Math.max(x, y)];
        $("pairOut").innerHTML = '<div class="keybox">' + L("Individual A: ", "व्यक्ति A: ") + archLink(x) + " &nbsp; " + L("Individual B: ", "व्यक्ति B: ") + archLink(y) + (p ? "<p><b>" + t(p.title) + "</b><br>" + t(p.core) + "</p>" : "") + '<a class="btn gold" href="#/pair/' + x + "/" + y + '">' + L("Open pairing chapter ", "जोड़ी अध्याय खोलें ") + x + y + "</a></div>";
      }
      ["aName", "aDob", "bName", "bDob", "basis", "relType"].forEach(function (id) { $(id).onchange = pair; });
      document.querySelectorAll("[data-dim]").forEach(function (el) { el.onchange = function () { var i = el.dataset.dim; (c.dim[i] = c.dim[i] || {}).l = +el.value; U.save(); summary(); }; });
      document.querySelectorAll("[data-note]").forEach(function (el) { el.oninput = function () { var i = el.dataset.note; (c.dim[i] = c.dim[i] || {}).n = el.value; U.save(); }; });
      $("cmpClear").onclick = function () { if (confirm(lr("Clear both people and all ten ratings?", "दोनों का विवरण और दसों आकलन मिटाएँ?"))) { S.compare = {}; U.save(); NS.go(); } };
      pair(); summary();
    } };
  };

  /* ---------- emotional trigger diary ---------- */
  var STAGES = [["Situation", "परिस्थिति", "What happened? Facts only.", "क्या हुआ? केवल तथ्य।"], ["Interpretation", "व्याख्या", "What did I tell myself it meant?", "मैंने इसका क्या अर्थ निकाला?"], ["Emotion", "भावना", "Name it and rate intensity 1-10.", "नाम दें और तीव्रता 1-10 लिखें।"], ["Reaction", "प्रतिक्रिया", "What did I do or say?", "मैंने क्या किया या कहा?"], ["Consequence", "परिणाम", "What followed for me and the other person?", "मुझ पर और दूसरे पर क्या असर हुआ?"], ["Alternative response", "वैकल्पिक प्रतिक्रिया", "What could I try next time?", "अगली बार क्या आज़मा सकते हैं?"]];
  V.trigger = function () {
    var h = head(L("PRACTICE LAB", "अभ्यास लैब"), L("Emotional trigger mapping diary", "भावनात्मक ट्रिगर मानचित्र डायरी"), L("Situation → Interpretation → Emotion → Reaction → Consequence → Alternative response. Analyse at least three situations.", "परिस्थिति → व्याख्या → भावना → प्रतिक्रिया → परिणाम → वैकल्पिक प्रतिक्रिया। कम से कम तीन स्थितियों का विश्लेषण करें।"));
    h += '<details class="check"><summary>' + L("Worked example", "हल किया उदाहरण") + "</summary>" + U.table([["Stage", "चरण"], ["Example", "उदाहरण"]], [[["Situation", "परिस्थिति"], ["Partner does not respond to a message", "साथी संदेश का उत्तर नहीं देता"]], [["Interpretation", "व्याख्या"], ["I am being ignored", "मेरी अनदेखी हो रही है"]], [["Emotion", "भावना"], ["Anxiety or frustration", "चिंता या झुँझलाहट"]], [["Reaction", "प्रतिक्रिया"], ["Repeated messages or withdrawal", "बार-बार संदेश या दूरी बना लेना"]], [["Consequence", "परिणाम"], ["Communication tension", "संवाद में तनाव"]], [["Alternative response", "वैकल्पिक प्रतिक्रिया"], ["Clarify expectations and communicate calmly", "अपेक्षाएँ स्पष्ट करें और शांति से बात करें"]]]) + "</details>";
    h += '<fieldset><legend>' + L("New entry", "नई प्रविष्टि") + "</legend>" + STAGES.map(function (s, i) { return "<label class='blk'>" + (i + 1) + ". " + L(s[0], s[1]) + '<textarea id="tg' + i + '" rows="2" placeholder="' + L(s[2], s[3]) + '"></textarea></label>'; }).join("") + '<button class="btn gold" id="tgAdd">' + L("Save entry", "प्रविष्टि सहेजें") + '</button></fieldset><p class="note">' + L("If a situation involves fear, threats, violence or abuse, do not treat it as a communication exercise. Seek safety and qualified help.", "यदि स्थिति में भय, धमकी, हिंसा या दुर्व्यवहार हो, तो इसे संवाद अभ्यास न मानें। सुरक्षा और योग्य सहायता लें।") + '</p><div id="tgList"></div>';
    return { html: h, after: function () {
      function draw() {
        $("tgList").innerHTML = "<h3>" + L("My entries", "मेरी प्रविष्टियाँ") + " (" + S.triggers.length + ")</h3>" + S.triggers.map(function (e, k) { return '<div class="casebox"><b>' + (k + 1) + ".</b> " + esc(e.date) + U.table(null, STAGES.map(function (s, i) { return [lr(s[0], s[1]), e.v[i] || "–"]; })) + '<button class="btn danger" data-del="' + k + '">' + L("Delete", "हटाएँ") + "</button></div>"; }).join("") + (S.triggers.length ? '<button class="btn" data-print>' + L("Print / save as PDF", "प्रिंट / PDF सहेजें") + "</button>" : "");
        document.querySelectorAll("[data-del]").forEach(function (b) { b.onclick = function () { if (confirm(lr("Delete this entry?", "यह प्रविष्टि हटाएँ?"))) { S.triggers.splice(+b.dataset.del, 1); U.save(); draw(); } }; });
      }
      $("tgAdd").onclick = function () {
        var v = STAGES.map(function (s, i) { return $("tg" + i).value.trim(); });
        if (!v[0]) { alert(lr("Describe the situation first.", "पहले परिस्थिति लिखें।")); return; }
        S.triggers.push({ date: new Date().toLocaleDateString("en-IN"), v: v }); U.save();
        STAGES.forEach(function (s, i) { $("tg" + i).value = ""; }); draw();
      };
      draw();
    } };
  };

  /* ---------- positive-negative assessment matrix ---------- */
  var ACOLS = [["Trait", "गुण"], ["Numerical association", "अंक संबंध"], ["Positive expression", "सकारात्मक अभिव्यक्ति"], ["Challenging expression", "चुनौतीपूर्ण अभिव्यक्ति"], ["Frequency observed", "कितनी बार देखा"], ["Triggering circumstances", "ट्रिगर परिस्थितियाँ"], ["Impact on relationships", "संबंधों पर प्रभाव"], ["Self-awareness (1-5)", "आत्म-जागरूकता (1-5)"], ["Improvement opportunity", "सुधार का अवसर"], ["Action plan", "कार्य योजना"]];
  V.assess = function () {
    var opts = (NS.traits || []).map(function (x, i) { return [U.raw(x.n), i]; }).sort(function (a, b) { return a[0].localeCompare(b[0]); });
    var h = head(L("PRACTICE LAB", "अभ्यास लैब"), L("Positive-negative personality assessment matrix", "सकारात्मक-नकारात्मक व्यक्तित्व आकलन मैट्रिक्स"), L("Choose at least five traits from your own profile. Record what you actually observe across the ten dimensions.", "अपनी प्रोफ़ाइल से कम से कम पाँच गुण चुनें। दस आयामों में वही लिखें जो वास्तव में देखते हैं।"));
    h += '<div class="form"><label>' + L("Add from the trait dictionary", "गुण कोश से जोड़ें") + '<select id="asPick"><option value="">…</option>' + opts.map(function (o) { return '<option value="' + o[1] + '">' + esc(o[0]) + "</option>"; }).join("") + '</select></label><button class="btn" id="asBlank">' + L("Add a blank trait", "खाली गुण जोड़ें") + '</button></div><div id="asList"></div><div class="tools"><button class="btn gold" data-print>' + L("Print / save the report as PDF", "रिपोर्ट प्रिंट / PDF सहेजें") + "</button></div>";
    return { html: h, after: function () {
      function draw() {
        $("asList").innerHTML = S.assess.map(function (r, k) { return "<fieldset><legend>" + (k + 1) + ". " + esc(r[0] || lr("New trait", "नया गुण")) + '</legend><div class="form">' + ACOLS.map(function (c, i) { return "<label>" + t(c) + '<textarea rows="2" data-r="' + k + '" data-c="' + i + '">' + esc(r[i] || "") + "</textarea></label>"; }).join("") + '</div><button class="btn danger" data-del="' + k + '">' + L("Remove trait", "गुण हटाएँ") + "</button></fieldset>"; }).join("") || '<p class="muted">' + L("No traits added yet.", "अभी कोई गुण नहीं जोड़ा गया।") + "</p>";
        document.querySelectorAll("[data-r]").forEach(function (el) { el.oninput = function () { S.assess[+el.dataset.r][+el.dataset.c] = el.value; U.save(); }; });
        document.querySelectorAll("[data-del]").forEach(function (b) { b.onclick = function () { if (confirm(lr("Remove this trait and its notes?", "यह गुण और इसके नोट हटाएँ?"))) { S.assess.splice(+b.dataset.del, 1); U.save(); draw(); } }; });
      }
      $("asPick").onchange = function () { var x = NS.traits[+this.value]; if (!x) return; S.assess.push([U.raw(x.n), x.a.join(", "), U.raw(x.p), U.raw(x.x), "", "", U.raw(x.r), "", U.raw(x.i), ""]); U.save(); this.value = ""; draw(); };
      $("asBlank").onclick = function () { S.assess.push(["", "", "", "", "", "", "", "", "", ""]); U.save(); draw(); };
      draw();
    } };
  };

  /* ---------- report builder ---------- */
  var IND = [["Personal details", "व्यक्तिगत विवरण"], ["Numerological calculation sheet", "अंक गणना पत्र"], ["Core personality archetype", "मूल व्यक्तित्व आर्कटाइप"], ["Dominant characteristics", "प्रमुख विशेषताएँ"], ["Positive traits", "सकारात्मक गुण"], ["Challenging traits", "चुनौतीपूर्ण गुण"], ["Emotional profile", "भावनात्मक प्रोफ़ाइल"], ["Communication profile", "संवाद प्रोफ़ाइल"], ["Behavioural trigger profile", "व्यवहार ट्रिगर प्रोफ़ाइल"], ["Relationship expectations", "संबंध अपेक्षाएँ"], ["Strengths to develop", "विकसित करने योग्य शक्तियाँ"], ["Challenges to manage", "प्रबंधन योग्य चुनौतियाँ"], ["Practical recommendations", "व्यावहारिक सुझाव"], ["Personal growth roadmap", "निजी विकास रोडमैप"]];
  var REL = [["Individual A numerical profile", "व्यक्ति A की अंक प्रोफ़ाइल"], ["Individual B numerical profile", "व्यक्ति B की अंक प्रोफ़ाइल"], ["Individual A personality interpretation", "व्यक्ति A की व्यक्तित्व व्याख्या"], ["Individual B personality interpretation", "व्यक्ति B की व्यक्तित्व व्याख्या"], ["Shared strengths", "साझा शक्तियाँ"], ["Contrasting characteristics", "विपरीत विशेषताएँ"], ["Emotional expectations", "भावनात्मक अपेक्षाएँ"], ["Communication patterns", "संवाद प्रतिरूप"], ["Relationship friction areas", "संबंध घर्षण क्षेत्र"], ["Trust and commitment requirements", "विश्वास और प्रतिबद्धता आवश्यकताएँ"], ["Mutual adjustment areas", "आपसी समायोजन क्षेत्र"], ["Behavioural improvement plan", "व्यवहार सुधार योजना"], ["Relationship development opportunities", "संबंध विकास के अवसर"], ["Final interpretation", "अंतिम व्याख्या"]];
  function bullets(a) { return (a || []).map(function (x) { return "• " + U.raw(x); }).join("\n"); }
  function names(a) { return (a || []).map(function (x) { return "• " + U.raw(x[0]) + ": " + U.raw(x[1]); }).join("\n"); }
  function calcSheet(name, dob) {
    var r = profileNumbers(name, dob), out = [];
    if (r.v) out.push(lr("Mulank (Vedic): ", "मूलांक (वैदिक): ") + r.v.mulank + " [" + r.v.mulankSteps + "]", lr("Bhagyank (Vedic): ", "भाग्यांक (वैदिक): ") + r.v.bhagyank + " [" + r.v.bhagyankSteps + "]");
    if (r.py.lifePath) out.push(lr("Life Path (Pythagorean): ", "लाइफ पाथ (पाइथागोरियन): ") + mm(r.py.lifePath));
    if (r.ch.compound) out.push(lr("Name number (Chaldean): ", "नामांक (कैल्डियन): ") + r.ch.compound + " → " + r.ch.root, lr("Expression (Pythagorean): ", "एक्सप्रेशन (पाइथागोरियन): ") + mm(r.py.expression));
    return out.join("\n");
  }
  function draftInd(n, name, dob) {
    var a = NS.num[n];
    return [lr("Name: ", "नाम: ") + name + "\n" + lr("Date of birth: ", "जन्म तिथि: ") + dob, calcSheet(name, dob), n + " · " + U.raw(a.name) + "\n" + U.raw(a.essence), bullets(a.keywords), names(a.pos), names(a.neg), U.raw(a.emo.need) + "\n" + U.raw(a.emo.challenge), U.raw(a.comm.style) + "\n" + U.raw(a.comm.listening), bullets(a.emo.triggers), names(a.relation), names(a.pos.slice(0, 5)), names(a.neg.slice(0, 5)), bullets(a.manage.practise), lr("Awareness:\nAcceptance:\nAdjustment:\nGrowth:", "जागरूकता:\nस्वीकृति:\nसमायोजन:\nविकास:")];
  }
  function draftRel(x, y, A, B) {
    var a = NS.num[x], b = NS.num[y], p = NS.pairs[Math.min(x, y) + "-" + Math.max(x, y)], c = S.compare;
    var dims = NS.dimensions.map(function (d, i) { var v = (c.dim || {})[i] || {}; return v.l || v.n ? "• " + U.raw(d.name) + ": " + U.raw(LEVELS[v.l || 0]) + (v.n ? " (" + v.n + ")" : "") : ""; }).filter(Boolean).join("\n");
    return [(A.name || "A") + "\n" + calcSheet(A.name, A.dob), (B.name || "B") + "\n" + calcSheet(B.name, B.dob), x + " · " + U.raw(a.name) + "\n" + U.raw(a.essence), y + " · " + U.raw(b.name) + "\n" + U.raw(b.essence), bullets(p.shared), bullets(p.contrast), U.raw(p.emotional), U.raw(p.communication), bullets(p.friction), U.raw(p.trust), bullets(p.adjust), U.raw(p.conflict), U.raw(p.growth), (dims ? lr("Ten-dimension observations:", "दस आयाम अवलोकन:") + "\n" + dims + "\n\n" : "") + lr("These are themes for reflection, not a verdict. Conclusions:", "ये आत्मचिंतन के विषय हैं, निर्णय नहीं। निष्कर्ष:")];
  }
  function reportDoc(title, heads, vals) {
    return "<h1>" + esc(title) + "</h1><p><i>NUMEROSUTRAS · " + esc(lr("Instructor", "प्रशिक्षक")) + ": " + esc(U.raw(NS.instructor.name)) + "</i></p>" + heads.map(function (h, i) { return "<h2>" + (i + 1) + ". " + t(h) + "</h2><p>" + esc(vals[i] || "").replace(/\n/g, "<br>") + "</p>"; }).join("") + "<hr><p><small>" + t(NS.boundary) + "</small></p><p><small>" + t(NS.credit) + "</small></p>";
  }
  V.report = function () {
    var R = S.report; R.mode = R.mode || "ind"; R.basis = R.basis || "mulank"; R.p = R.p || {}; R.ind = R.ind || []; R.rel = R.rel || [];
    var heads = R.mode === "ind" ? IND : REL, vals = R[R.mode], c = S.compare;
    var h = head(L("PRACTICE LAB", "अभ्यास लैब"), L("Professional report builder", "पेशेवर रिपोर्ट निर्माता"), L("Create a draft from the library, then rewrite every chapter around the real person’s observations. A library draft is not yet a report.", "पुस्तकालय से प्रारूप बनाएँ, फिर हर अध्याय वास्तविक व्यक्ति के अवलोकन के अनुसार लिखें। पुस्तकालय का प्रारूप अभी रिपोर्ट नहीं है।")) + privacy();
    h += '<div class="chips"><button class="chip wide ' + (R.mode === "ind" ? "on" : "") + '" data-mode="ind">' + L("Individual personality report", "व्यक्तिगत व्यक्तित्व रिपोर्ट") + '</button><button class="chip wide ' + (R.mode === "rel" ? "on" : "") + '" data-mode="rel">' + L("Relationship report", "संबंध रिपोर्ट") + "</button></div>";
    h += '<div class="form noprint">' + (R.mode === "ind" ? field(L("Name (English letters)", "नाम (अंग्रेज़ी अक्षर)"), "rName", "text", R.p.name) + field(L("Date of birth", "जन्म तिथि"), "rDob", "date", R.p.dob) : '<p>' + L("Uses the two people entered in the ", "इसमें ") + '<a href="#/compare">' + L("two-person assessment", "दो-व्यक्ति आकलन") + "</a>" + L(".", " के दोनों व्यक्ति लिए जाते हैं।") + " <b>" + esc((c.a && c.a.name || "A") + " & " + (c.b && c.b.name || "B")) + "</b></p>") + "<label>" + L("Primary number", "मुख्य अंक") + '<select id="rBasis">' + BASIS.map(function (b) { return '<option value="' + b[0] + '">' + t(b[1]) + "</option>"; }).join("") + '</select></label><button class="btn gold" id="rDraft">' + L("Create draft from library", "पुस्तकालय से प्रारूप बनाएँ") + "</button></div>";
    h += '<div class="report noprint">' + heads.map(function (x, i) { var v = vals[i] || ""; return "<label>" + (i + 1) + ". " + t(x) + '<textarea data-ch="' + i + '" rows="' + Math.min(12, Math.max(3, v.split("\n").length + 1)) + '">' + esc(v) + "</textarea></label>"; }).join("") + "</div>";
    h += '<div class="tools"><button class="btn gold" id="rPrint">' + L("Print / save as PDF", "प्रिंट / PDF सहेजें") + '</button><button class="btn" id="rWord">' + L("Download as Word file", "Word फ़ाइल डाउनलोड करें") + '</button><button class="btn danger" id="rClear">' + L("Clear report", "रिपोर्ट मिटाएँ") + '</button></div><div id="printArea" class="printonly"></div>';
    return { html: h, after: function () {
      $("rBasis").value = R.basis;
      var title = R.mode === "ind" ? lr("Personality Analysis Report", "व्यक्तित्व विश्लेषण रिपोर्ट") : lr("Relationship Analysis Report", "संबंध विश्लेषण रिपोर्ट");
      document.querySelectorAll("[data-mode]").forEach(function (b) { b.onclick = function () { R.mode = b.dataset.mode; U.save(); NS.go(); }; });
      document.querySelectorAll("[data-ch]").forEach(function (el) { el.oninput = function () { vals[+el.dataset.ch] = el.value; U.save(); }; });
      if ($("rName")) { $("rName").onchange = function () { R.p.name = this.value; U.save(); }; $("rDob").onchange = function () { R.p.dob = this.value; U.save(); }; }
      $("rBasis").onchange = function () { R.basis = this.value; U.save(); };
      $("rDraft").onclick = function () {
        var d = null;
        if (R.mode === "ind") { var n = numberBy(R.basis, R.p.name, R.p.dob); if (n && NS.num[n]) d = draftInd(n, R.p.name || "", R.p.dob || ""); }
        else { var A = c.a || {}, B = c.b || {}, x = numberBy(R.basis, A.name, A.dob), y = numberBy(R.basis, B.name, B.dob); if (x && y) d = draftRel(x, y, A, B); }
        if (!d) { alert(lr("Fill in the details needed for the chosen primary number first.", "पहले चुने मुख्य अंक के लिए आवश्यक विवरण भरें।")); return; }
        if (vals.some(function (v) { return v; }) && !confirm(lr("Replace the text now in the chapters with a new draft?", "अध्यायों का वर्तमान पाठ नए प्रारूप से बदलें?"))) return;
        R[R.mode] = d; U.save(); NS.go();
      };
      $("rPrint").onclick = function () { window.print(); };
      window.onbeforeprint = function () { var el = $("printArea"); if (el) el.innerHTML = reportDoc(title, heads, vals); };
      window.onbeforeprint();
      document.querySelectorAll("[data-ch]").forEach(function (el) { el.addEventListener("change", window.onbeforeprint); });
      $("rWord").onclick = function () {
        var doc = '<html><head><meta charset="utf-8"><style>body{font-family:Calibri,Nirmala UI,sans-serif}h1,h2{color:#2e2a6e}</style></head><body>' + reportDoc(title, heads, vals) + "</body></html>";
        NS.download("NUMEROSUTRAS-report.doc", "application/msword", "﻿" + doc);
      };
      $("rClear").onclick = function () { if (confirm(lr("Clear all chapters of this report?", "इस रिपोर्ट के सभी अध्याय मिटाएँ?"))) { R[R.mode] = []; U.save(); NS.go(); } };
    } };
  };

  /* ---------- growth planner ---------- */
  var PLAN = [["strength", 5, ["Positive traits to strengthen", "मज़बूत करने योग्य सकारात्मक गुण"]], ["challenge", 5, ["Challenging tendencies to manage", "प्रबंधन योग्य चुनौतीपूर्ण प्रवृत्तियाँ"]], ["trig", 3, ["Emotional triggers", "भावनात्मक ट्रिगर"]], ["comm", 3, ["Communication improvements", "संवाद सुधार"]], ["rel", 3, ["Relationship management recommendations", "संबंध प्रबंधन सुझाव"]]];
  var LEVEL4 = [["Awareness: identify the trait, the pattern and its impact", "जागरूकता: गुण, प्रतिरूप और प्रभाव पहचानें"], ["Acceptance: accept differences, avoid labels, see the other view", "स्वीकृति: अंतर स्वीकारें, लेबल न लगाएँ, दूसरे का दृष्टिकोण देखें"], ["Adjustment: modify expectations, communicate, regulate, set boundaries", "समायोजन: अपेक्षाएँ बदलें, संवाद करें, भाव संभालें, सीमाएँ तय करें"], ["Growth: strengthen positives, reduce repeated reactions, build cooperation", "विकास: सकारात्मक गुण बढ़ाएँ, दोहराई प्रतिक्रियाएँ घटाएँ, सहयोग बनाएँ"]];
  V.planner = function () {
    var G = S.plan; G.items = G.items || {}; G.lv = G.lv || []; G.week = G.week || [];
    var h = head(L("PRACTICE LAB", "अभ्यास लैब"), L("Behavioural transformation and growth planner", "व्यवहार रूपांतरण और विकास योजनाकार"), L("This is Capstone Project C. Write small, observable actions you can check each week.", "यह कैपस्टोन परियोजना C है। छोटे, दिखने वाले कदम लिखें जिन्हें हर सप्ताह जाँच सकें।"));
    h += PLAN.map(function (p) { var a = G.items[p[0]] || []; var rows = ""; for (var i = 0; i < p[1]; i++) rows += '<input class="wideinput" data-g="' + p[0] + '" data-i="' + i + '" value="' + esc(a[i] || "") + '" aria-label="' + t(p[2]) + " " + (i + 1) + '" placeholder="' + (i + 1) + '">'; return "<fieldset><legend>" + t(p[2]) + " (" + p[1] + ")</legend>" + rows + "</fieldset>"; }).join("");
    h += "<h3>" + L("Four-level transformation model", "चार-स्तरीय रूपांतरण मॉडल") + "</h3>" + LEVEL4.map(function (l, i) { return "<label class='blk'><b>" + (i + 1) + ". " + t(l) + '</b><textarea rows="3" data-lv="' + i + '">' + esc(G.lv[i] || "") + "</textarea></label>"; }).join("");
    h += "<h3>" + L("Weekly check-ins", "साप्ताहिक समीक्षा") + "</h3>" + [1, 2, 3, 4, 5, 6].map(function (w) { return "<label class='blk'>" + L("Week ", "सप्ताह ") + w + '<textarea rows="2" data-wk="' + (w - 1) + '" placeholder="' + L("What I tried, what changed, what I will adjust", "क्या आज़माया, क्या बदला, आगे क्या सुधारेंगे") + '">' + esc(G.week[w - 1] || "") + "</textarea></label>"; }).join("") + '<button class="btn gold" data-print>' + L("Print / save as PDF", "प्रिंट / PDF सहेजें") + "</button>";
    return { html: h, after: function () {
      document.querySelectorAll("[data-g]").forEach(function (el) { el.oninput = function () { (G.items[el.dataset.g] = G.items[el.dataset.g] || [])[+el.dataset.i] = el.value; U.save(); }; });
      document.querySelectorAll("[data-lv]").forEach(function (el) { el.oninput = function () { G.lv[+el.dataset.lv] = el.value; U.save(); }; });
      document.querySelectorAll("[data-wk]").forEach(function (el) { el.oninput = function () { G.week[+el.dataset.wk] = el.value; U.save(); }; });
    } };
  };
})();

;
/* ===== app.js ===== */
/* Pages, side menu, search and router. */
(function () {
  var U = NS.ui, S = U.S, V = NS.views, t = U.t, L = U.L, lr = U.lr, esc = U.esc, head = V.head;
  function $(id) { return document.getElementById(id); }
  var DAYS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].filter(function (d) { return NS.days && NS.days[d]; });
  function day(n) { return NS.days[n]; }
  function mkey(n, id) { return n + ":" + id; }
  function dayDone(n) { return day(n).modules.filter(function (m) { return S.done[mkey(n, m.id)]; }).length; }
  function daysComplete() { return DAYS.filter(function (n) { return dayDone(n) === day(n).modules.length; }).length; }
  function allModules() { var a = []; DAYS.forEach(function (n) { day(n).modules.forEach(function (m) { a.push({ n: n, m: m }); }); }); return a; }
  function pct() { var a = allModules(); return a.length ? Math.round(100 * a.filter(function (x) { return S.done[mkey(x.n, x.m.id)]; }).length / a.length) : 0; }
  function dayTitle(n) { return lr("Day ", "दिन ") + n; }

  NS.download = function (name, type, text) {
    var a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([text], { type: type })); a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000);
  };

  var REF = [["arch", "🔢", ["Nine archetype library", "नौ आर्कटाइप पुस्तकालय"]], ["traits", "📚", ["Trait dictionary", "गुण कोश"]], ["matrix", "▦", ["81 interaction matrix", "81 अंतःक्रिया मैट्रिक्स"]], ["methods", "🧮", ["Vedic, Lo Shu, Pythagorean, Chaldean", "वैदिक, लो शू, पाइथागोरियन, कैल्डियन"]], ["wiki", "🕸", ["Concept wiki", "अवधारणा विकि"]], ["frameworks", "◈", ["NUMEROSUTRAS frameworks", "NUMEROSUTRAS ढाँचे"]], ["resources", "🔖", ["Learning material and reading", "अध्ययन सामग्री और पठन"]]];
  var LABS = [["calc", "🧮", ["Four-system calculator", "चार-पद्धति कैलकुलेटर"]], ["loshu", "▦", ["Lo Shu grid lab", "लो शू ग्रिड लैब"]], ["assess", "⚖", ["Positive-negative matrix", "सकारात्मक-नकारात्मक मैट्रिक्स"]], ["trigger", "⚡", ["Trigger mapping diary", "ट्रिगर डायरी"]], ["compare", "👥", ["Two-person assessment", "दो-व्यक्ति आकलन"]], ["report", "📄", ["Report builder", "रिपोर्ट निर्माता"]], ["planner", "🌱", ["Growth planner", "विकास योजनाकार"]]];
  var MINE = [["progress", "📊", ["Progress and assessment", "प्रगति और मूल्यांकन"]], ["notes", "📝", ["Notes and bookmarks", "नोट्स और बुकमार्क"]], ["settings", "⚙", ["Settings and backup", "सेटिंग और बैकअप"]]];

  function sideHtml() {
    var cur = location.hash;
    function nav(h, label, small) { return '<a class="nav' + (cur === h ? " on" : "") + '" href="' + h + '">' + label + (small ? "<small>" + small + "</small>" : "") + "</a>"; }
    var h = nav("#/home", "🏠 " + L("Home", "होम")) + nav("#/intro", L("Course introduction", "कोर्स परिचय")) + nav("#/instructor", L("Your instructor", "आपकी प्रशिक्षक"));
    h += "<h2>" + L("10-day course", "10 दिन का कोर्स") + "</h2>" + DAYS.map(function (n) { var d = day(n), done = dayDone(n), total = d.modules.length; return nav("#/day/" + n, (done === total ? '<span class="tick">✓</span> ' : "") + n + ". " + t(d.title), done + "/" + total + " " + L("modules", "मॉड्यूल")); }).join("");
    [[["Practice labs", "अभ्यास लैब"], LABS], [["Reference", "संदर्भ"], REF], [["My learning", "मेरी पढ़ाई"], MINE]].forEach(function (g) { h += "<h2>" + t(g[0]) + "</h2>" + g[1].map(function (r) { return nav("#/" + r[0], r[1] + " " + t(r[2])); }).join(""); });
    return h;
  }

  function tiles(rows) { return '<div class="grid">' + rows.map(function (r) { return '<a class="tile" href="#/' + r[0] + '"><b>' + r[1] + " " + t(r[2]) + "</b></a>"; }).join("") + "</div>"; }
  function instructorCard() {
    var i = NS.instructor;
    return '<div class="person"><img src="instructor.jpg" alt="' + t(i.name) + '" width="120" height="149"><div><h3>' + L("About ", "परिचय: ") + t(i.name) + '</h3><p class="prole">' + t(i.title) + " · " + t(i.role) + "</p>" + i.bio.map(function (p) { return "<p>" + t(p) + "</p>"; }).join("") + "</div></div>";
  }

  V.home = function () {
    var c = NS.course, last = S.last || "#/day/1";
    var h = '<div class="hero"><p class="kick">' + c.brand + " · " + t(c.level) + "</p><h1>" + t(c.title) + '</h1><p class="sub">' + t(c.title2) + "</p><p>" + t(c.tagline) + "</p>" +
      '<div class="bar" role="progressbar" aria-valuenow="' + pct() + '" aria-valuemin="0" aria-valuemax="100"><i style="width:' + pct() + '%"></i></div><p class="small">' + daysComplete() + " / " + DAYS.length + " " + L("days complete", "दिन पूर्ण") + " · " + pct() + "% " + L("of modules done", "मॉड्यूल पूरे") + "</p>" +
      '<a class="btn gold" href="' + esc(last) + '">' + (S.last ? L("Continue where you left off", "जहाँ छोड़ा था वहीं से") : L("Start Day 1", "दिन 1 शुरू करें")) + '</a> <a class="btn ghost" href="#/intro">' + L("Course introduction", "कोर्स परिचय") + '</a> <a class="btn ghost" href="#/calc">' + L("Open the calculator", "कैलकुलेटर खोलें") + "</a></div>";
    h += instructorCard();
    h += '<h3 class="sec">' + L("The ten days", "दस दिन") + '</h3><div class="grid">' + DAYS.map(function (n) { var d = day(n); return '<a class="tile" href="#/day/' + n + '"><b>' + n + ". " + t(d.title) + "</b><small>" + d.modules.reduce(function (a, m) { return a + m.mins; }, 0) + " " + L("min", "मिनट") + " · " + dayDone(n) + "/" + d.modules.length + " " + L("modules", "मॉड्यूल") + "</small></a>"; }).join("") + "</div>";
    h += '<h3 class="sec">' + L("Practice", "अभ्यास") + "</h3>" + tiles(LABS);
    h += '<h3 class="sec">' + L("Reference", "संदर्भ") + "</h3>" + tiles(REF);
    h += '<h3 class="sec">' + L("Your learning journey", "आपकी सीखने की यात्रा") + '</h3><div class="flow">' + c.journey.map(function (j, i) { return (i ? "<i>→</i>" : "") + "<span>" + t(j) + "</span>"; }).join("") + '</div><p class="note">' + t(NS.boundary) + "</p>";
    return { html: h };
  };
  V.intro = function () {
    return { html: head(NS.course.brand, L("Course introduction", "कोर्स परिचय"), t(NS.course.subtitle)) + '<div class="reading">' + U.blocks(NS.intro) +
      "<h3>" + L("Daily teaching plan (instructor-led)", "दैनिक शिक्षण योजना (प्रशिक्षक के साथ)") + "</h3>" + U.table([["Activity", "गतिविधि"], ["Minutes", "मिनट"]], NS.teaching.map(function (r) { return [r[0], String(r[1])]; }).concat([[["Total", "कुल"], "120"]])) +
      "<h3>" + L("Assessment weights", "मूल्यांकन भार") + "</h3>" + U.table([["Assessment", "मूल्यांकन"], ["Weight", "भार"]], NS.assessment.map(function (a) { return [a.name, a.w + "%"]; })) +
      '<div class="note">' + t(NS.boundary) + '</div><p><a class="btn gold" href="#/day/1">' + L("Start Day 1", "दिन 1 शुरू करें") + "</a></p></div>" };
  };
  V.instructor = function () { return { html: head(NS.course.brand, L("Your instructor", "आपकी प्रशिक्षक")) + instructorCard(true) }; };

  /* ---------- day, module, quiz, flashcards, worksheet ---------- */
  function dayTabs(n, on) {
    var q = S.quiz[n];
    return '<div class="tabs"><a class="btn ' + (on === "day" ? "gold" : "") + '" href="#/day/' + n + '">' + L("Overview", "सार") + '</a><a class="btn ' + (on === "quiz" ? "gold" : "") + '" href="#/quiz/' + n + '">' + L("Quiz", "क्विज़") + (q ? " (" + q.best + "%)" : "") + '</a><a class="btn ' + (on === "flash" ? "gold" : "") + '" href="#/flash/' + n + '">' + L("Flashcards", "फ्लैशकार्ड") + '</a><a class="btn ' + (on === "ws" ? "gold" : "") + '" href="#/ws/' + n + '">' + L("Assignment sheet", "असाइनमेंट पत्र") + "</a></div>";
  }
  V.day = function (n) {
    var d = day(n); if (!d) return null;
    var h = head(dayTitle(n), t(d.title), t(d.theme)) + dayTabs(n, "day") + "<h3>" + L("After this day you can", "इस दिन के बाद आप") + "</h3>" + U.list(d.objectives) + "<h3>" + L("Modules", "मॉड्यूल") + '</h3><div class="grid">' + d.modules.map(function (m) { return '<a class="tile" href="#/m/' + n + "/" + m.id + '"><b>' + (S.done[mkey(n, m.id)] ? '<span class="tick">✓</span> ' : "") + m.id + " " + t(m.title) + "</b><small>" + m.mins + " " + L("min", "मिनट") + (S.marks[mkey(n, m.id)] ? " · ★" : "") + "</small></a>"; }).join("") + "</div>";
    h += '<div class="keybox"><b>' + L("Day outcome: ", "दिन का परिणाम: ") + "</b>" + t(d.outcome) + "<br><b>" + L("Deliverable: ", "प्रस्तुत करें: ") + "</b>" + t(d.deliverable) + "</div><h3>" + L("Reflect before moving on", "आगे बढ़ने से पहले सोचें") + "</h3>" + U.list(d.reflect, "ol");
    h += '<details class="check"><summary>' + L("Teaching notes for the instructor", "प्रशिक्षक के लिए शिक्षण नोट") + "</summary>" + U.list(d.instructor) + "</details>";
    h += '<div class="pager">' + (day(n - 1) ? '<a class="btn" href="#/day/' + (n - 1) + '">← ' + dayTitle(n - 1) + "</a>" : "<span></span>") + '<a class="btn gold" href="#/m/' + n + "/" + d.modules[0].id + '">' + L("Start learning", "पढ़ना शुरू करें") + "</a>" + (day(n + 1) ? '<a class="btn" href="#/day/' + (n + 1) + '">' + dayTitle(n + 1) + " →</a>" : "<span></span>") + "</div>";
    return { html: h };
  };
  V.m = function (n, id) {
    var d = day(n); if (!d) return null;
    var i = d.modules.findIndex(function (m) { return m.id === id; }); if (i < 0) return null;
    var m = d.modules[i], k = mkey(n, id), prev = d.modules[i - 1], next = d.modules[i + 1];
    var h = head(dayTitle(n) + " · " + L("Module ", "मॉड्यूल ") + m.id + " · " + m.mins + " " + L("min", "मिनट"), t(m.title)) +
      '<div class="tools noprint"><button class="btn" id="bm">' + (S.marks[k] ? "★ " + L("Bookmarked", "बुकमार्क किया") : "☆ " + L("Bookmark", "बुकमार्क")) + '</button><button class="btn" id="say">🔊 ' + L("Read aloud", "पढ़कर सुनाएँ") + '</button><button class="btn" data-print>🖨 ' + L("Print", "प्रिंट") + '</button></div><div class="reading" id="lesson">' + U.blocks(m.blocks) + "</div>";
    h += "<label class='blk'><b>" + L("My notes on this module", "इस मॉड्यूल पर मेरे नोट") + '</b><textarea id="mnote" rows="4">' + esc(S.notes[k] || "") + "</textarea></label>";
    h += '<div class="pager noprint">' + (prev ? '<a class="btn" href="#/m/' + n + "/" + prev.id + '">← ' + prev.id + "</a>" : '<a class="btn" href="#/day/' + n + '">← ' + L("Day overview", "दिन का सार") + "</a>") + '<button class="btn gold" id="done">' + (S.done[k] ? "✓ " + L("Completed (undo)", "पूर्ण (वापस लें)") : L("Mark complete and continue", "पूर्ण चिह्नित कर आगे बढ़ें")) + "</button>" + (next ? '<a class="btn" href="#/m/' + n + "/" + next.id + '">' + next.id + " →</a>" : '<a class="btn" href="#/quiz/' + n + '">' + L("Quiz", "क्विज़") + " →</a>") + "</div>";
    return { html: h, after: function () {
      $("mnote").oninput = function () { S.notes[k] = this.value; U.save(); };
      $("bm").onclick = function () { if (S.marks[k]) delete S.marks[k]; else S.marks[k] = 1; U.save(); NS.go(true); };
      $("done").onclick = function () { if (S.done[k]) { delete S.done[k]; U.save(); NS.go(true); } else { S.done[k] = 1; U.save(); location.hash = next ? "#/m/" + n + "/" + next.id : "#/quiz/" + n; } };
      var say = $("say");
      if (!window.speechSynthesis) say.hidden = true;
      else say.onclick = function () {
        if (speechSynthesis.speaking) { speechSynthesis.cancel(); return; }
        var parts = [];
        document.querySelectorAll("#lesson h3, #lesson h4, #lesson p, #lesson li, #lesson td, #lesson dt, #lesson dd").forEach(function (el) { if (el.offsetParent && !el.querySelector("p,li")) parts.push(el.textContent); });
        parts.forEach(function (x) { var u = new SpeechSynthesisUtterance(x); u.lang = S.lang === "hi" ? "hi-IN" : "en-IN"; speechSynthesis.speak(u); });
      };
    } };
  };
  function shuffled(n) { var a = []; for (var i = 0; i < n; i++) a.push(i); for (var j = n - 1; j > 0; j--) { var r = Math.floor(Math.random() * (j + 1)), x = a[j]; a[j] = a[r]; a[r] = x; } return a; }
  var orders = {};
  V.quiz = function (n) {
    var d = day(n); if (!d) return null;
    orders[n] = orders[n] || d.quiz.map(function () { return shuffled(4); });
    var q = S.quiz[n];
    var h = head(dayTitle(n), L("Knowledge check", "ज्ञान जाँच"), d.quiz.length + " " + L("questions. You may retake it; your best score counts.", "प्रश्न। आप दोबारा दे सकते हैं; सर्वोत्तम अंक गिना जाएगा।") + (q ? " " + L("Best so far: ", "अब तक सर्वोत्तम: ") + q.best + "%" : "")) + dayTabs(n, "quiz");
    h += d.quiz.map(function (item, i) { return '<fieldset id="q' + i + '"><legend>' + (i + 1) + ". " + t(item.q) + "</legend>" + orders[n][i].map(function (j) { return '<label><input type="radio" name="q' + i + '" value="' + j + '"> ' + t(item.o[j]) + "</label>"; }).join("") + '<div class="why" hidden></div></fieldset>'; }).join("") + '<button class="btn gold" id="grade">' + L("Check my answers", "उत्तर जाँचें") + '</button> <button class="btn" id="again">' + L("Try again", "फिर प्रयास करें") + '</button><div id="score" aria-live="polite"></div>';
    return { html: h, after: function () {
      $("grade").onclick = function () {
        var right = 0, blank = d.quiz.filter(function (x, i) { return !document.querySelector('input[name="q' + i + '"]:checked'); }).length;
        if (blank && !confirm(lr(blank + " questions are unanswered. Check anyway?", blank + " प्रश्न बाकी हैं। फिर भी जाँचें?"))) return;
        d.quiz.forEach(function (item, i) {
          var c = document.querySelector('input[name="q' + i + '"]:checked'), ok = c && +c.value === item.a, f = $("q" + i), w = f.querySelector(".why");
          if (ok) right++;
          f.className = ok ? "ok" : "no"; w.hidden = false;
          w.innerHTML = (ok ? "✓ " : "✗ " + L("Correct answer: ", "सही उत्तर: ") + t(item.o[item.a]) + "<br>") + t(item.why);
        });
        var p = Math.round(100 * right / d.quiz.length), rec = S.quiz[n] || { best: 0, tries: 0 };
        rec.best = Math.max(rec.best, p); rec.last = p; rec.tries++; S.quiz[n] = rec; U.save(); $("side").innerHTML = sideHtml();
        $("score").innerHTML = '<div class="keybox"><b>' + right + " / " + d.quiz.length + " (" + p + "%)</b> " + (p >= 80 ? L("Strong. Move on when ready.", "बहुत अच्छा। तैयार हों तो आगे बढ़ें।") : L("Review the explanations and the related modules, then try again.", "व्याख्याएँ और संबंधित मॉड्यूल दोहराएँ, फिर प्रयास करें।")) + "</div>";
        $("score").scrollIntoView({ block: "center" });
      };
      $("again").onclick = function () { delete orders[n]; NS.go(); };
    } };
  };
  V.flash = function (n) {
    var d = day(n); if (!d) return null;
    var k = S.flash[n] || (S.flash[n] = {});
    var h = head(dayTitle(n), L("Flashcards", "फ्लैशकार्ड"), L("Recall the answer first, then flip. Cards marked “review again” come first next time.", "पहले उत्तर याद करें, फिर पलटें। “दोबारा दोहराएँ” वाले कार्ड अगली बार पहले आएँगे।")) + dayTabs(n, "flash") + '<div id="fc"></div>';
    return { html: h, after: function () {
      var queue = d.flash.map(function (f, i) { return i; }).sort(function (a, b) { return (k[a] === 1 ? 1 : k[a] === 0 ? -1 : 0) - (k[b] === 1 ? 1 : k[b] === 0 ? -1 : 0); }), pos = 0, open = false;
      function draw() {
        var i = queue[pos], f = d.flash[i], known = Object.keys(k).filter(function (x) { return k[x] === 1; }).length;
        $("fc").innerHTML = '<p class="small muted">' + (pos + 1) + " / " + queue.length + " · " + L("known: ", "याद: ") + known + '</p><button class="flashcard" id="card">' + t(open ? f[1] : f[0]) + "<small>" + (open ? L("answer", "उत्तर") : L("tap to flip", "पलटने के लिए दबाएँ")) + '</small></button><div class="pager"><button class="btn" id="fAgain">↻ ' + L("Review again", "दोबारा दोहराएँ") + '</button><button class="btn gold" id="fKnow">✓ ' + L("I knew it", "मुझे आता था") + "</button></div>";
        $("card").onclick = function () { open = !open; draw(); $("card").focus(); };
        function mark(v) { k[i] = v; U.save(); pos = (pos + 1) % queue.length; open = false; draw(); }
        $("fAgain").onclick = function () { mark(0); }; $("fKnow").onclick = function () { mark(1); };
      }
      draw();
    } };
  };
  V.ws = function (n) {
    var d = day(n); if (!d) return null;
    var w = d.worksheet, v = S.ws[n] || (S.ws[n] = {});
    var h = head(dayTitle(n), t(w.title), t(w.intro)) + dayTabs(n, "ws") + "<label class='blk'>" + L("Learner name", "शिक्षार्थी का नाम") + '<input class="wideinput" id="wsName" value="' + esc(S.name) + '"></label>' + w.sections.map(function (s, i) { return "<h3>" + t(s.title) + "</h3>" + s.fields.map(function (f, j) { var key = i + "." + j; return "<label class='blk'>" + t(f) + '<textarea rows="3" data-ws="' + key + '">' + esc(v[key] || "") + "</textarea></label>"; }).join(""); }).join("") + '<p class="small muted">' + L("Answers save automatically on this device.", "उत्तर इस उपकरण पर स्वतः सहेजे जाते हैं।") + '</p><button class="btn gold" data-print>' + L("Print / save as PDF", "प्रिंट / PDF सहेजें") + "</button>";
    return { html: h, after: function () {
      $("wsName").oninput = function () { S.name = this.value; U.save(); };
      document.querySelectorAll("[data-ws]").forEach(function (el) { el.oninput = function () { v[el.dataset.ws] = el.value; U.save(); }; });
    } };
  };

  /* ---------- archetypes ---------- */
  V.arch = function (n, tab) {
    if (!n) return { html: head(L("REFERENCE", "संदर्भ"), L("The nine primary personality archetypes", "नौ प्रमुख व्यक्तित्व आर्कटाइप"), L("Each archetype is a traditional theme with positive, challenging and balanced expressions.", "हर आर्कटाइप एक पारंपरिक विषय है जिसकी सकारात्मक, चुनौतीपूर्ण और संतुलित अभिव्यक्तियाँ हैं।")) + '<div class="grid">' + [1, 2, 3, 4, 5, 6, 7, 8, 9].filter(function (i) { return NS.num[i]; }).map(function (i) { var a = NS.num[i]; return '<a class="tile num" href="#/arch/' + i + '"><span>' + i + "</span><b>" + t(a.name) + "</b><small>" + t(a.area) + " · " + t(a.planet) + "</small></a>"; }).join("") + "</div>" };
    var a = NS.num[n]; if (!a) return null;
    var tabs = ["overview", "core", "pos", "neg", "relation", "improve", "emo", "comm", "shadow", "pressure", "manage", "life"]; tab = tabs.indexOf(tab) >= 0 ? tab : "overview";
    var h = head(L("ARCHETYPE ", "आर्कटाइप ") + n + " · " + t(a.planet), t(a.name), t(a.area)) + '<div class="chips">' + [1, 2, 3, 4, 5, 6, 7, 8, 9].map(function (i) { return '<a class="chip ' + (i == n ? "on" : "") + '" href="#/arch/' + i + "/" + tab + '">' + i + "</a>"; }).join("") + '</div><div class="tabs">' + tabs.map(function (x) { return '<a class="btn ' + (x === tab ? "gold" : "") + '" href="#/arch/' + n + "/" + x + '">' + (x === "overview" ? L("Overview", "सार") : t(U.PARTS[x])) + "</a>"; }).join("") + '</div><div class="reading">';
    if (tab === "overview") h += "<p>" + t(a.essence) + '</p><div class="chips">' + a.keywords.map(function (k) { return '<span class="chip wide">' + t(k) + "</span>"; }).join("") + '</div><div class="duo"><div class="pos"><h4>✓ ' + L("Positive", "सकारात्मक") + "</h4>" + U.list(a.pos.map(function (p) { return p[0]; })) + '</div><div class="neg"><h4>! ' + L("Challenging", "चुनौतीपूर्ण") + "</h4>" + U.list(a.neg.map(function (p) { return p[0]; })) + '</div></div><div class="keybox"><b>' + L("Balanced expression: ", "संतुलित अभिव्यक्ति: ") + "</b>" + t(a.balanced) + '</div><div class="casebox"><p class="kick dark">' + L("ILLUSTRATIVE STORY", "उदाहरणात्मक कथा") + "</p><p>" + t(a.story) + "</p></div>";
    else h += U.archPart(n, tab);
    return { html: h + "</div>" };
  };

  /* ---------- traits ---------- */
  var CATS = { leadership: ["Leadership", "नेतृत्व"], emotional: ["Emotional", "भावनात्मक"], intellectual: ["Intellectual", "बौद्धिक"], social: ["Social", "सामाजिक"], behavioural: ["Behavioural", "व्यवहारगत"], relationship: ["Relationship", "संबंध"], personal: ["Personal", "निजी"], challenging: ["Challenging", "चुनौतीपूर्ण"], transformational: ["Transformational", "रूपांतरणकारी"], aspirational: ["Aspirational", "आकांक्षात्मक"] };
  var tf = { q: "", c: "", n: "" };
  V.traits = function () {
    var h = head(L("REFERENCE", "संदर्भ"), L("Personality trait dictionary", "व्यक्तित्व गुण कोश") + " (" + (NS.traits || []).length + ")", L("Definition, linked archetypes, positive and challenging expression, observable behaviour, relationship implication and improvement for each trait.", "हर गुण की परिभाषा, संबंधित आर्कटाइप, सकारात्मक और चुनौतीपूर्ण अभिव्यक्ति, दिखने वाला व्यवहार, संबंध प्रभाव और सुधार।")) +
      '<div class="form"><label>' + L("Search", "खोजें") + '<input id="tq" type="search" value="' + esc(tf.q) + '"></label><label>' + L("Category", "श्रेणी") + '<select id="tc"><option value="">' + L("All", "सभी") + "</option>" + Object.keys(CATS).map(function (k) { return '<option value="' + k + '">' + t(CATS[k]) + "</option>"; }).join("") + "</select></label><label>" + L("Archetype", "आर्कटाइप") + '<select id="tn"><option value="">' + L("All", "सभी") + "</option>" + [1, 2, 3, 4, 5, 6, 7, 8, 9].map(function (i) { return '<option value="' + i + '">' + i + "</option>"; }).join("") + '</select></label></div><div id="tout"></div>';
    return { html: h, after: function () {
      $("tc").value = tf.c; $("tn").value = tf.n;
      function draw() {
        tf.q = $("tq").value; tf.c = $("tc").value; tf.n = $("tn").value;
        var q = tf.q.trim().toLowerCase();
        var hits = (NS.traits || []).filter(function (x) { return (!tf.c || x.c === tf.c) && (!tf.n || x.a.indexOf(+tf.n) >= 0) && (!q || (x.n.join(" ") + " " + x.d.join(" ")).toLowerCase().indexOf(q) >= 0); });
        $("tout").innerHTML = '<p class="small muted">' + hits.length + " " + L("traits", "गुण") + "</p>" + hits.map(function (x) { return '<details class="check"><summary><b>' + t(x.n) + '</b> <span class="tag">' + t(CATS[x.c] || x.c) + "</span> <small>" + L("numbers ", "अंक ") + x.a.join(", ") + "</small></summary>" + U.dl([[["Definition", "परिभाषा"], x.d], [["Positive expression", "सकारात्मक अभिव्यक्ति"], x.p], [["Challenging expression", "चुनौतीपूर्ण अभिव्यक्ति"], x.x], [["Observable examples", "दिखने वाले उदाहरण"], x.o], [["Relationship implication", "संबंध पर प्रभाव"], x.r], [["Improvement suggestion", "सुधार सुझाव"], x.i]]) + "</details>"; }).join("");
      }
      $("tq").oninput = draw; $("tc").onchange = draw; $("tn").onchange = draw; draw();
    } };
  };

  /* ---------- matrix and pair chapters ---------- */
  function matrixHtml(sel) {
    var N = [1, 2, 3, 4, 5, 6, 7, 8, 9];
    return '<div class="matrixbox"><h3>NUMEROSUTRAS – 9 × 9 Matrix</h3><p class="small muted">' + L("Individual A (rows) × Individual B (columns)", "व्यक्ति A (पंक्ति) × व्यक्ति B (स्तंभ)") + '</p><div class="tw"><table class="matrix"><thead><tr><th>A/B</th>' + N.map(function (i) { return "<th>" + i + "</th>"; }).join("") + "</tr></thead><tbody>" + N.map(function (a) { return "<tr><th>" + a + "</th>" + N.map(function (b) { return '<td><a class="' + (a === b ? "diag " : "") + (sel === "" + a + b ? "sel " : "") + (S.marks["pair:" + a + b] ? "seen" : "") + '" href="#/pair/' + a + "/" + b + '">' + a + b + "</a></td>"; }).join("") + "</tr>"; }).join("") + "</tbody></table></div><p class=\"small muted\">" + L("81 possible pairings. Highlighted diagonal cells represent same-number pairings. Each cell is an archetype pairing, not a compatibility verdict. A dot marks chapters you have marked as studied.", "81 संभावित जोड़ियाँ। रंगीन विकर्ण खाने समान-अंक जोड़ियाँ हैं। हर खाना एक आर्कटाइप जोड़ी है, अनुकूलता का निर्णय नहीं। बिंदु पढ़े गए अध्याय दिखाता है।") + "</p></div>";
  }
  V.matrix = function () {
    var studied = Object.keys(S.marks).filter(function (k) { return k.indexOf("pair:") === 0; }).length;
    return { html: head(L("FLAGSHIP COMPONENT", "प्रमुख घटक"), L("81 Archetype Interaction Library", "81 आर्कटाइप अंतःक्रिया पुस्तकालय"), L("Open any cell for its pairing chapter. Studied: ", "जोड़ी अध्याय के लिए कोई भी खाना खोलें। पढ़े गए: ") + studied + " / 81") + matrixHtml("") };
  };
  V.pair = function (a, b) {
    a = +a; b = +b; var A = NS.num[a], B = NS.num[b], p = NS.pairs && NS.pairs[Math.min(a, b) + "-" + Math.max(a, b)];
    if (!A || !B || !p) return null;
    var key = "pair:" + a + b;
    function person(n, x, who) { return '<div class="pcard"><p class="kick dark">' + who + "</p><h4>" + n + " · " + t(x.name) + "</h4><p>" + t(x.essence) + "</p><p><b>" + L("Constructive: ", "रचनात्मक: ") + "</b>" + x.pos.slice(0, 5).map(function (r) { return t(r[0]); }).join(", ") + "</p><p><b>" + L("Challenging: ", "चुनौतीपूर्ण: ") + "</b>" + x.neg.slice(0, 5).map(function (r) { return t(r[0]); }).join(", ") + '</p><a href="#/arch/' + n + '">' + L("Full archetype", "पूरा आर्कटाइप") + "</a></div>"; }
    function sec(i, title, body) { return "<h3>" + i + ". " + title + "</h3>" + body; }
    function both(get) { return U.table([["Individual A: " + a, "व्यक्ति A: " + a], ["Individual B: " + b, "व्यक्ति B: " + b]], [[get(A), get(B)]]); }
    var h = head(L("PAIRING CHAPTER ", "जोड़ी अध्याय ") + a + b, a + " × " + b + " · " + t(p.title), L("Study both individuals. This pairing will not always produce the same result.", "दोनों व्यक्तियों को पढ़ें। यह जोड़ी हमेशा एक जैसा परिणाम नहीं देती।"));
    h += '<div class="reading">' + sec(1, L("Introduction: core personality interaction", "परिचय: मूल व्यक्तित्व अंतःक्रिया"), "<p>" + t(p.core) + "</p>") +
      sec(2, L("The two personalities", "दोनों व्यक्तित्व"), '<div class="grid2">' + person(a, A, L("INDIVIDUAL A", "व्यक्ति A")) + person(b, B, L("INDIVIDUAL B", "व्यक्ति B")) + "</div>") +
      sec(3, L("Shared strengths and contrasting tendencies", "साझा शक्तियाँ और विपरीत प्रवृत्तियाँ"), '<div class="duo"><div class="pos"><h4>✓ ' + L("Shared positive characteristics", "साझा सकारात्मक विशेषताएँ") + "</h4>" + U.list(p.shared) + '</div><div class="neg"><h4>↔ ' + L("Differences in temperament", "स्वभाव के अंतर") + "</h4>" + U.list(p.contrast) + "</div></div>") +
      sec(4, L("Emotional needs", "भावनात्मक आवश्यकताएँ"), "<p>" + t(p.emotional) + "</p>" + both(function (x) { return x.emo.need; })) +
      sec(5, L("Communication styles and expectations", "संवाद शैली और अपेक्षाएँ"), "<p>" + t(p.communication) + "</p>" + both(function (x) { return x.comm.style; })) +
      sec(6, L("Independence and personal space", "स्वतंत्रता और निजी स्थान"), "<p>" + t(p.space) + "</p>") +
      sec(7, L("Trust and commitment", "विश्वास और प्रतिबद्धता"), "<p>" + t(p.trust) + "</p>") +
      sec(8, L("Potential behavioural friction", "संभावित व्यवहार घर्षण"), U.list(p.friction)) +
      sec(9, L("Conflict management and relationship suggestions", "टकराव प्रबंधन और संबंध सुझाव"), "<p>" + t(p.conflict) + "</p><h4>" + L("Mutual adjustment opportunities", "आपसी समायोजन के अवसर") + "</h4>" + U.list(p.adjust)) +
      sec(10, L("Mutual growth opportunities", "आपसी विकास के अवसर"), "<p>" + t(p.growth) + "</p>") +
      '<div class="casebox"><p class="kick dark">' + L("ILLUSTRATIVE SITUATION", "उदाहरणात्मक स्थिति") + "</p><p>" + t(p.scenario) + "</p><h4>" + L("Questions both can discuss", "दोनों के लिए चर्चा प्रश्न") + "</h4>" + U.list(p.questions, "ol") + "</div></div>";
    h += "<label class='blk'><b>" + L("My notes on this pairing", "इस जोड़ी पर मेरे नोट") + '</b><textarea id="pnote" rows="3">' + esc(S.notes[key] || "") + "</textarea></label>";
    h += '<div class="pager noprint"><a class="btn" href="#/matrix">▦ ' + L("Matrix", "मैट्रिक्स") + '</a><button class="btn gold" id="pm">' + (S.marks[key] ? "✓ " + L("Studied (undo)", "पढ़ा गया (वापस लें)") : L("Mark as studied", "पढ़ा हुआ चिह्नित करें")) + '</button><a class="btn" href="#/pair/' + b + "/" + a + '">⇄ ' + b + a + "</a></div>";
    return { html: h, after: function () {
      $("pm").onclick = function () { if (S.marks[key]) delete S.marks[key]; else S.marks[key] = 1; U.save(); NS.go(true); };
      $("pnote").oninput = function () { S.notes[key] = this.value; U.save(); };
    } };
  };

  /* ---------- methods, wiki, frameworks, resources ---------- */
  V.methods = function (id) {
    var M = NS.methods || [];
    if (!id) return { html: head(L("REFERENCE", "संदर्भ"), L("Numerology methods used in this course", "कोर्स में प्रयुक्त अंक पद्धतियाँ"), L("Learn each system on its own terms, name it with every number, and never merge results silently.", "हर पद्धति को उसके नियमों से सीखें, हर अंक के साथ पद्धति लिखें और परिणाम चुपचाप न मिलाएँ।")) + '<div class="grid">' + M.map(function (m) { return '<a class="tile" href="#/methods/' + m.id + '"><b>' + t(m.title) + "</b><small>" + t(m.summary) + "</small></a>"; }).join("") + "</div>" + '<p><a class="btn gold" href="#/calc">' + L("Four-system calculator", "चार-पद्धति कैलकुलेटर") + '</a> <a class="btn" href="#/loshu">' + L("Lo Shu grid lab", "लो शू ग्रिड लैब") + "</a></p>" };
    var m = M.filter(function (x) { return x.id === id; })[0]; if (!m) return null;
    return { html: head(L("METHOD GUIDE", "पद्धति मार्गदर्शिका"), t(m.title), t(m.summary)) + '<div class="chips">' + M.map(function (x) { return '<a class="chip wide ' + (x.id === id ? "on" : "") + '" href="#/methods/' + x.id + '">' + t(x.title) + "</a>"; }).join("") + '</div><div class="reading">' + U.blocks(m.blocks) + "</div>" };
  };
  var GROUPS = { foundations: ["Foundations", "आधार"], methods: ["Methods", "पद्धतियाँ"], personality: ["Personality", "व्यक्तित्व"], emotion: ["Emotion", "भावना"], communication: ["Communication", "संवाद"], relationship: ["Relationship", "संबंध"], practice: ["Professional practice", "पेशेवर अभ्यास"], frameworks: ["Frameworks", "ढाँचे"] };
  V.wiki = function (id) {
    var W = NS.wiki || [];
    if (!id) {
      return { html: head(L("CONCEPT WIKI", "अवधारणा विकि"), L("Linked concept pages", "परस्पर जुड़े अवधारणा पृष्ठ") + " (" + W.length + ")", L("One idea per page, linked to related ideas. Archetypes, traits and the 81 pairings have their own linked libraries.", "हर पृष्ठ पर एक विचार, संबंधित विचारों से जुड़ा। आर्कटाइप, गुण और 81 जोड़ियों के अपने पुस्तकालय हैं।")) + '<input id="wq" type="search" class="wideinput" placeholder="' + L("Filter the wiki", "विकि में खोजें") + '">' + Object.keys(GROUPS).map(function (g) { var l = W.filter(function (w) { return w.group === g; }); return l.length ? '<section class="wg"><h3 class="sec">' + t(GROUPS[g]) + '</h3><div class="grid">' + l.map(function (w) { return '<a class="tile" href="#/wiki/' + w.id + '"><b>' + t(w.title) + "</b><small>" + t(w.summary) + "</small></a>"; }).join("") + "</div></section>" : ""; }).join("") + '<h3 class="sec">' + L("Linked libraries", "जुड़े पुस्तकालय") + "</h3>" + tiles(REF.slice(0, 4)), after: function () {
        $("wq").oninput = function () { var q = this.value.toLowerCase(); document.querySelectorAll(".wg").forEach(function (s) { var any = false; s.querySelectorAll(".tile").forEach(function (x) { var show = x.textContent.toLowerCase().indexOf(q) >= 0; x.hidden = !show; any = any || show; }); s.hidden = !any; }); };
      } };
    }
    var w = W.filter(function (x) { return x.id === id; })[0]; if (!w) return null;
    function links(l) { return '<div class="chips">' + l.map(function (x) { return '<a class="chip wide" href="#/wiki/' + x.id + '">' + t(x.title) + "</a>"; }).join("") + "</div>"; }
    var rel = (w.related || []).map(function (r) { return W.filter(function (x) { return x.id === r; })[0]; }).filter(Boolean), back = W.filter(function (x) { return (x.related || []).indexOf(id) >= 0 && rel.indexOf(x) < 0; });
    return { html: head('<a href="#/wiki">' + L("CONCEPT WIKI", "अवधारणा विकि") + "</a> · " + t(GROUPS[w.group] || w.group), t(w.title), t(w.summary)) + '<div class="reading">' + U.blocks(w.blocks) + (rel.length ? "<h3>" + L("Related concepts", "संबंधित अवधारणाएँ") + "</h3>" + links(rel) : "") + (back.length ? "<h3>" + L("Pages that link here", "यहाँ जोड़ने वाले पृष्ठ") + "</h3>" + links(back) : "") + "</div>" };
  };
  function flowCol(items) { return '<ol class="vflow">' + items.map(function (i) { return "<li>" + t(i) + "</li>"; }).join("") + "</ol>"; }
  V.frameworks = function () {
    function layer(n, name, sub) { return '<div class="layer"><b>' + L("LAYER ", "परत ") + n + " – " + t(name) + "</b><span>" + t(sub) + '</span></div><div class="arrow" aria-hidden="true">↓</div>'; }
    var h = head(NS.course.brand, L("Signature frameworks", "विशिष्ट ढाँचे")) + "<h3>1. " + L("The NUMEROSUTRAS Five-Layer Personality Intelligence Model", "NUMEROSUTRAS पाँच-परत व्यक्तित्व बुद्धिमत्ता मॉडल") + '</h3><div class="model">' +
      layer(1, ["NUMERICAL IDENTITY", "अंक पहचान"], ["Birth Number • Destiny Number • Name Number", "मूलांक • भाग्यांक • नामांक"]) +
      layer(2, ["PERSONALITY ARCHETYPE", "व्यक्तित्व आर्कटाइप"], ["Nine archetypes • Dominant traits • Supporting influences", "नौ आर्कटाइप • प्रमुख गुण • सहायक प्रभाव"]) +
      '<div class="duo center"><div class="pos"><h4>✓<br>' + L("POSITIVE", "सकारात्मक") + "</h4><p>" + L("Strengths and constructive expressions", "शक्तियाँ और रचनात्मक अभिव्यक्तियाँ") + '</p></div><div class="neg"><h4>!<br>' + L("CHALLENGING", "चुनौतीपूर्ण") + "</h4><p>" + L("Weaknesses and excessive expressions", "कमज़ोरियाँ और अति अभिव्यक्तियाँ") + '</p></div></div><div class="arrow" aria-hidden="true">↓</div>' +
      layer(3, ["BEHAVIOURAL INTELLIGENCE", "व्यवहार बुद्धिमत्ता"], ["Emotional needs • Triggers • Communication • Expectations", "भावनात्मक आवश्यकताएँ • ट्रिगर • संवाद • अपेक्षाएँ"]) +
      layer(4, ["RELATIONSHIP INTELLIGENCE", "संबंध बुद्धिमत्ता"], ["Compatibility • Interaction • Conflict • Cooperation", "अनुकूलता • अंतःक्रिया • टकराव • सहयोग"]) +
      '<div class="layer final"><b>' + L("LAYER 5 – PERSONALITY TRANSFORMATION", "परत 5 – व्यक्तित्व रूपांतरण") + "</b><span>" + L("Awareness • Acceptance • Adjustment • Growth", "जागरूकता • स्वीकृति • समायोजन • विकास") + "</span></div></div>";
    h += "<h3>2. " + L("100-Trait Personality Dictionary", "100-गुण व्यक्तित्व कोश") + '</h3><p><a class="btn gold" href="#/traits">' + L("Open the dictionary", "कोश खोलें") + "</a></p><h3>3. " + L("81 Archetype Interaction Library", "81 आर्कटाइप अंतःक्रिया पुस्तकालय") + "</h3>" + matrixHtml("");
    h += '<div class="grid2"><div><h3>4. ' + L("Ten-step interpretation method", "दस-चरण व्याख्या पद्धति") + "</h3>" + flowCol([["Identify the numerical profile", "अंक प्रोफ़ाइल पहचानें"], ["Establish the dominant archetype", "प्रमुख आर्कटाइप तय करें"], ["Identify core characteristics", "मूल विशेषताएँ पहचानें"], ["Identify positive traits", "सकारात्मक गुण पहचानें"], ["Identify challenging traits", "चुनौतीपूर्ण गुण पहचानें"], ["Understand emotional needs", "भावनात्मक आवश्यकताएँ समझें"], ["Examine communication tendencies", "संवाद प्रवृत्तियाँ देखें"], ["Identify relationship expectations", "संबंध अपेक्षाएँ पहचानें"], ["Recognise friction patterns", "घर्षण प्रतिरूप पहचानें"], ["Prepare a personality summary", "व्यक्तित्व सार तैयार करें"]]) + "</div><div><h3>5. " + L("Emotional trigger map", "भावनात्मक ट्रिगर मानचित्र") + "</h3>" + flowCol([["Situation", "परिस्थिति"], ["Interpretation", "व्याख्या"], ["Emotion", "भावना"], ["Reaction", "प्रतिक्रिया"], ["Consequence", "परिणाम"], ["Alternative response", "वैकल्पिक प्रतिक्रिया"]]) + "<h3>6. " + L("Communication improvement", "संवाद सुधार") + "</h3>" + flowCol([["Listen without interrupting", "बिना टोके सुनें"], ["Identify the other person’s concern", "दूसरे की चिंता पहचानें"], ["Express personal feelings clearly", "अपनी भावना स्पष्ट कहें"], ["Avoid personal attacks", "निजी आक्षेप से बचें"], ["Discuss practical expectations", "व्यावहारिक अपेक्षाओं पर बात करें"], ["Agree on constructive actions", "रचनात्मक कदमों पर सहमत हों"]]) + "<h3>7. " + L("Four-level transformation", "चार-स्तरीय रूपांतरण") + "</h3>" + flowCol([["Awareness", "जागरूकता"], ["Acceptance", "स्वीकृति"], ["Adjustment", "समायोजन"], ["Growth", "विकास"]]) + "</div></div>";
    return { html: h };
  };
  V.resources = function () {
    var material = [[["Nine-number personality archetype handbook", "नौ-अंक आर्कटाइप पुस्तिका"], "arch"], [["Positive and negative trait dictionary", "सकारात्मक-नकारात्मक गुण कोश"], "traits"], [["Personality assessment worksheets", "व्यक्तित्व आकलन वर्कशीट"], "assess"], [["Emotional trigger identification sheets", "ट्रिगर पहचान पत्र"], "trigger"], [["Communication style reference chart", "संवाद शैली संदर्भ तालिका"], "commchart"], [["Relationship compatibility workbook", "संबंध अनुकूलता कार्यपुस्तिका"], "compare"], [["81 pairing reference matrix", "81 जोड़ी संदर्भ मैट्रिक्स"], "matrix"], [["Behavioural improvement planner", "व्यवहार सुधार योजनाकार"], "planner"], [["Individual personality report template", "व्यक्तिगत रिपोर्ट प्रारूप"], "report"], [["Professional relationship report template", "संबंध रिपोर्ट प्रारूप"], "report"], [["Final assessment workbook", "अंतिम मूल्यांकन कार्यपुस्तिका"], "progress"]];
    var h = head(L("REFERENCE", "संदर्भ"), L("Learning material and further reading", "अध्ययन सामग्री और आगे का पठन")) + "<h3>" + L("Course material inside this app", "इस ऐप में कोर्स सामग्री") + '</h3><div class="grid">' + material.map(function (m) { return '<a class="tile" href="#/' + m[1] + '"><b>' + t(m[0]) + "</b></a>"; }).join("") + "</div><h3>" + L("Supplementary manual plan", "पूरक पुस्तिका योजना") + "</h3><ol>" + NS.manuals.map(function (m) { return "<li>" + (m[2] ? '<a href="#/' + m[2] + '">' + t(m[1]) + "</a>" : t(m[1])) + "</li>"; }).join("") + "</ol><h3>" + L("Further reading", "आगे का पठन") + "</h3>" + U.list(NS.references) + '<p class="note">' + t(NS.referencesNote) + "</p>";
    return { html: h };
  };
  V.commchart = function () {
    var keys = Object.keys(U.P.comm), N = [1, 2, 3, 4, 5, 6, 7, 8, 9].filter(function (i) { return NS.num[i]; });
    return { html: head(L("REFERENCE CHART", "संदर्भ तालिका"), L("Nine numerical communication archetypes", "नौ अंक संवाद आर्कटाइप")) + keys.map(function (k) { return "<h3>" + t(U.P.comm[k]) + "</h3>" + U.table([["Number", "अंक"], U.P.comm[k]], N.map(function (i) { return [i + " · " + U.raw(NS.num[i].name), NS.num[i].comm[k]]; })); }).join("") };
  };

  /* ---------- progress, notes, settings ---------- */
  function quizAvg() { return DAYS.reduce(function (a, n) { return a + ((S.quiz[n] || {}).best || 0); }, 0) / (DAYS.length || 1); }
  V.progress = function () {
    function weighted() { var sum = 0, covered = 0; NS.assessment.forEach(function (a) { var v = a.id === "quiz" ? quizAvg() : S.marksIn[a.id]; if (v !== undefined && v !== "") { sum += a.w * v / 100; covered += a.w; } }); return { sum: Math.round(sum * 10) / 10, covered: covered }; }
    var h = head(L("MY LEARNING", "मेरी पढ़ाई"), L("Progress and assessment", "प्रगति और मूल्यांकन")) + '<div class="stats"><div><b>' + pct() + "%</b>" + L("modules complete", "मॉड्यूल पूर्ण") + "</div><div><b>" + daysComplete() + " / " + DAYS.length + "</b>" + L("days complete", "दिन पूर्ण") + "</div><div><b>" + Math.round(quizAvg()) + "%</b>" + L("quiz average (all days)", "क्विज़ औसत (सभी दिन)") + "</div><div><b>" + Object.keys(S.marks).filter(function (k) { return k.indexOf("pair:") === 0; }).length + " / 81</b>" + L("pairings studied", "जोड़ियाँ पढ़ीं") + "</div></div>";
    h += "<h3>" + L("Day by day", "दिनवार") + "</h3>" + '<div class="tw"><table><tr><th>' + L("Day", "दिन") + "</th><th>" + L("Modules", "मॉड्यूल") + "</th><th>" + L("Best quiz", "सर्वोत्तम क्विज़") + "</th></tr>" + DAYS.map(function (n) { return '<tr><td><a href="#/day/' + n + '">' + n + ". " + t(day(n).title) + "</a></td><td>" + dayDone(n) + "/" + day(n).modules.length + "</td><td>" + (S.quiz[n] ? S.quiz[n].best + "%" : "–") + "</td></tr>"; }).join("") + "</table></div>";
    h += "<h3>" + L("Study planner", "अध्ययन योजनाकार") + '</h3><div class="form"><label>' + L("Study sessions per week (about 60 minutes each)", "प्रति सप्ताह अध्ययन बैठकें (लगभग 60 मिनट)") + '<select id="pace">' + [1, 2, 3, 4, 5, 7].map(function (i) { return "<option" + (S.pace == i ? " selected" : "") + ">" + i + "</option>"; }).join("") + '</select></label></div><p id="paceOut" class="engine"></p>';
    h += "<h3>" + L("Assessment record", "मूल्यांकन अभिलेख") + '</h3><p class="small muted">' + L("Quiz marks fill in automatically. Enter the other marks (out of 100) as awarded by your instructor, or as an honest self-assessment.", "क्विज़ अंक स्वतः भरते हैं। बाकी अंक (100 में से) प्रशिक्षक के दिए हुए या ईमानदार स्व-आकलन से भरें।") + '</p><div class="tw"><table><tr><th>' + L("Assessment", "मूल्यांकन") + "</th><th>" + L("Weight", "भार") + "</th><th>" + L("Mark /100", "अंक /100") + "</th></tr>" + NS.assessment.map(function (a) { return "<tr><td>" + t(a.name) + "</td><td>" + a.w + "%</td><td>" + (a.id === "quiz" ? Math.round(quizAvg()) : '<input type="number" min="0" max="100" data-mark="' + a.id + '" value="' + esc(S.marksIn[a.id] === undefined ? "" : S.marksIn[a.id]) + '" aria-label="' + t(a.name) + '">') + "</td></tr>"; }).join("") + '</table></div><p id="wsum" class="formula"></p>';
    h += "<h3>" + L("Final capstone checklist", "अंतिम कैपस्टोन सूची") + "</h3>" + NS.capstone.map(function (c, i) { return '<label class="chk"><input type="checkbox" data-cap="' + i + '"' + (S.cap[i] ? " checked" : "") + "> " + t(c) + "</label>"; }).join("");
    h += "<h3>" + L("Study record", "अध्ययन अभिलेख") + '</h3><label class="blk">' + L("Your name", "आपका नाम") + '<input class="wideinput" id="lname" value="' + esc(S.name) + '"></label><div class="cert"><p class="kick dark">NUMEROSUTRAS</p><h3>' + t(NS.course.title) + '</h3><p class="name" id="certName">' + esc(S.name || "—") + "</p><p>" + pct() + "% " + L("of modules marked complete · quiz average ", "मॉड्यूल पूर्ण चिह्नित · क्विज़ औसत ") + Math.round(quizAvg()) + "%</p><p>" + L("Instructor: ", "प्रशिक्षक: ") + t(NS.instructor.name) + '</p><p class="small">' + L("Self-recorded study record. It is not a certificate; certification is decided by the instructor.", "यह स्व-दर्ज अध्ययन अभिलेख है, प्रमाणपत्र नहीं; प्रमाणन का निर्णय प्रशिक्षक करती हैं।") + '</p></div><button class="btn gold" data-print>' + L("Print / save as PDF", "प्रिंट / PDF सहेजें") + "</button>";
    return { html: h, after: function () {
      function sum() { var w = weighted(); $("wsum").textContent = lr("Weighted score so far: " + w.sum + " of " + w.covered + " marks entered (total scheme 100)", "अब तक भारित अंक: दर्ज " + w.covered + " में से " + w.sum + " (कुल योजना 100)"); }
      function pace() { var a = allModules().filter(function (x) { return !S.done[mkey(x.n, x.m.id)]; }), mins = a.reduce(function (s, x) { return s + x.m.mins; }, 0), sess = Math.ceil(mins / 60), weeks = Math.ceil(sess / S.pace); $("paceOut").textContent = lr("Planned time left: " + Math.round(mins / 6) / 10 + " hours, about " + sess + " sessions, or " + weeks + " weeks at this pace. Extra reading and exercises may add time.", "शेष नियोजित समय: " + Math.round(mins / 6) / 10 + " घंटे, लगभग " + sess + " बैठकें, इस गति से " + weeks + " सप्ताह। अतिरिक्त पठन और अभ्यास में अधिक समय लग सकता है।"); }
      $("pace").onchange = function () { S.pace = +this.value; U.save(); pace(); };
      document.querySelectorAll("[data-mark]").forEach(function (el) { el.oninput = function () { S.marksIn[el.dataset.mark] = el.value === "" ? "" : Math.max(0, Math.min(100, +el.value)); U.save(); sum(); }; });
      document.querySelectorAll("[data-cap]").forEach(function (el) { el.onchange = function () { S.cap[el.dataset.cap] = el.checked; U.save(); }; });
      $("lname").oninput = function () { S.name = this.value; U.save(); $("certName").textContent = this.value || "—"; };
      sum(); pace();
    } };
  };
  function keyLink(k) {
    if (k.indexOf("pair:") === 0) return ["#/pair/" + k.charAt(5) + "/" + k.charAt(6), lr("Pairing ", "जोड़ी ") + k.slice(5)];
    var p = k.split(":"), d = day(+p[0]), m = d && d.modules.filter(function (x) { return x.id === p[1]; })[0];
    return ["#/m/" + p[0] + "/" + p[1], dayTitle(p[0]) + " · " + p[1] + (m ? " " + U.raw(m.title) : "")];
  }
  V.notes = function () {
    var notes = Object.keys(S.notes).filter(function (k) { return S.notes[k]; }), marks = Object.keys(S.marks).filter(function (k) { return k.indexOf("pair:") !== 0; });
    var h = head(L("MY LEARNING", "मेरी पढ़ाई"), L("Notes and bookmarks", "नोट्स और बुकमार्क")) + "<h3>" + L("Bookmarks", "बुकमार्क") + "</h3>" + (marks.length ? "<ul>" + marks.map(function (k) { var l = keyLink(k); return '<li><a href="' + l[0] + '">' + esc(l[1]) + "</a></li>"; }).join("") + "</ul>" : '<p class="muted">' + L("No bookmarks yet.", "अभी कोई बुकमार्क नहीं।") + "</p>") + "<h3>" + L("My notes", "मेरे नोट") + "</h3>" + (notes.length ? notes.map(function (k) { var l = keyLink(k); return '<div class="casebox"><a href="' + l[0] + '"><b>' + esc(l[1]) + "</b></a><p>" + esc(S.notes[k]).replace(/\n/g, "<br>") + "</p></div>"; }).join("") + '<button class="btn" id="expNotes">' + L("Download notes", "नोट्स डाउनलोड करें") + "</button>" : '<p class="muted">' + L("Notes you type under a module appear here.", "मॉड्यूल के नीचे लिखे नोट यहाँ दिखेंगे।") + "</p>");
    return { html: h, after: function () { var b = $("expNotes"); if (b) b.onclick = function () { NS.download("NUMEROSUTRAS-notes.txt", "text/plain", "﻿" + notes.map(function (k) { return keyLink(k)[1] + "\r\n" + S.notes[k]; }).join("\r\n\r\n")); }; } };
  };
  V.settings = function () {
    var h = head(L("MY LEARNING", "मेरी पढ़ाई"), L("Settings and backup", "सेटिंग और बैकअप")) + "<h3>" + L("Reading comfort", "पढ़ने की सुविधा") + '</h3><div class="form"><label>' + L("Font size: ", "फ़ॉन्ट आकार: ") + '<span id="fsv">' + Math.round(S.fs * 100) + '%</span><input type="range" id="fsr" min="0.8" max="1.8" step="0.05" value="' + S.fs + '"></label></div><p>' + L("Language and light or dark theme are in the top bar.", "भाषा और लाइट या डार्क थीम ऊपर की पट्टी में हैं।") + "</p><h3>" + L("Backup and restore", "बैकअप और पुनर्स्थापन") + "</h3><p>" + L("Progress, notes and worksheets are stored only in this browser or app. Download a backup before changing phone or computer.", "प्रगति, नोट और वर्कशीट केवल इसी ब्राउज़र या ऐप में रहते हैं। फ़ोन या कंप्यूटर बदलने से पहले बैकअप लें।") + '</p><button class="btn gold" id="bk">' + L("Download backup", "बैकअप डाउनलोड करें") + '</button> <label class="btn">' + L("Restore from backup", "बैकअप से पुनर्स्थापित करें") + '<input type="file" id="rs" accept=".json,application/json" hidden></label> <button class="btn danger" id="wipe">' + L("Erase all my data", "मेरा सारा डेटा मिटाएँ") + "</button>";
    return { html: h, after: function () {
      $("fsr").oninput = function () { S.fs = +this.value; U.save(); applyPrefs(); $("fsv").textContent = Math.round(S.fs * 100) + "%"; };
      $("bk").onclick = function () { NS.download("NUMEROSUTRAS-backup.json", "application/json", JSON.stringify(S, null, 1)); };
      $("rs").onchange = function () {
        var f = this.files[0]; if (!f) return;
        var r = new FileReader(); r.onload = function () {
          try {
            var d = JSON.parse(r.result); if (!d || typeof d !== "object" || !d.done || !d.quiz) throw 0;
            if (!confirm(lr("Replace the data on this device with the backup?", "इस उपकरण का डेटा बैकअप से बदलें?"))) return;
            var clean = {};
            Object.keys(U.DEF).concat(["calc", "loshuIn"]).forEach(function (k) { var def = U.DEF[k], v = d[k]; if (v === undefined) return; if (def !== undefined && (typeof def !== typeof v || Array.isArray(def) !== Array.isArray(v))) return; clean[k] = v; });
            clean.fs = Math.max(0.8, Math.min(1.8, +clean.fs || 1));
            localStorage.setItem(U.KEY, JSON.stringify(clean)); location.reload();
          } catch (e) { alert(lr("That file is not a valid backup.", "यह सही बैकअप फ़ाइल नहीं है।")); }
        }; r.readAsText(f);
      };
      $("wipe").onclick = function () { if (confirm(lr("Erase all progress, notes and reports on this device? This cannot be undone.", "इस उपकरण की सारी प्रगति, नोट और रिपोर्ट मिटाएँ? इसे वापस नहीं लाया जा सकता।"))) { localStorage.removeItem(U.KEY); location.reload(); } };
    } };
  };

  /* ---------- search ---------- */
  function flat(v, out) { if (typeof v === "string") out.push(v); else if (v && typeof v === "object") Object.keys(v).forEach(function (k) { flat(v[k], out); }); return out; }
  var index = null;
  function buildIndex() {
    var li = S.lang === "hi" ? 1 : 0, a = [];
    function pick(v, out) { if (Array.isArray(v) && v.length === 2 && typeof v[0] === "string" && typeof v[1] === "string") out.push(v[li]); else if (v && typeof v === "object") Object.keys(v).forEach(function (k) { pick(v[k], out); }); return out; }
    function add(h, title, obj) { var text = title + " " + pick(obj, []).join(" "); a.push([h, title, text, text.toLowerCase()]); }
    allModules().forEach(function (x) { add("#/m/" + x.n + "/" + x.m.id, dayTitle(x.n) + " · " + x.m.id + " " + U.raw(x.m.title), x.m.blocks); });
    for (var n = 1; n <= 9; n++) if (NS.num[n]) add("#/arch/" + n, lr("Archetype ", "आर्कटाइप ") + n + " · " + U.raw(NS.num[n].name), NS.num[n]);
    (NS.traits || []).forEach(function (x) { add("#/trait/" + encodeURIComponent(x.n[0]), lr("Trait: ", "गुण: ") + U.raw(x.n), x); });
    Object.keys(NS.pairs || {}).forEach(function (k) { var p = k.split("-"); add("#/pair/" + p[0] + "/" + p[1], lr("Pairing ", "जोड़ी ") + p.join("") + " · " + U.raw(NS.pairs[k].title), NS.pairs[k]); });
    (NS.wiki || []).forEach(function (w) { add("#/wiki/" + w.id, lr("Wiki: ", "विकि: ") + U.raw(w.title), w); });
    (NS.methods || []).forEach(function (m) { add("#/methods/" + m.id, U.raw(m.title), m); });
    return a;
  }
  V.trait = function (name) { tf = { q: decodeURIComponent(name), c: "", n: "" }; return V.traits(); };
  V.search = function (q) {
    q = decodeURIComponent(q || "").trim();
    index = index || buildIndex();
    var words = q.toLowerCase().split(/\s+/).filter(Boolean);
    var hits = words.length ? index.filter(function (r) { return words.every(function (w) { return r[3].indexOf(w) >= 0; }); }).map(function (r) { var title = r[1].toLowerCase(); return [words.every(function (w) { return title.indexOf(w) >= 0; }) ? 0 : 1, r]; }).sort(function (a, b) { return a[0] - b[0]; }).map(function (x) { return x[1]; }) : [];
    return { html: head(L("SEARCH", "खोज"), esc(q), hits.length + " " + L("results", "परिणाम")) + hits.slice(0, 80).map(function (r) { var i = r[3].indexOf(words[0]), s = Math.max(0, i - 60); return '<a class="tile hit" href="' + r[0] + '"><b>' + esc(r[1]) + "</b><small>…" + esc(r[2].slice(s, s + 170).replace(/\*\*/g, "")) + "…</small></a>"; }).join("") };
  };

  /* ---------- router and chrome ---------- */
  function applyPrefs() {
    var th = S.theme || (window.matchMedia && matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
    document.documentElement.dataset.theme = th;
    document.documentElement.style.setProperty("--fs", S.fs);
    document.documentElement.lang = S.lang;
    $("themeBtn").textContent = th === "dark" ? "☀" : "🌙";
    $("lang").value = S.lang;
    $("search").placeholder = lr("Search the whole course…", "पूरे कोर्स में खोजें…");
    $("foot").innerHTML = "<p>" + t(NS.credit) + '</p><button type="button" id="showDisc">' + L("Disclaimer", "अस्वीकरण") + "</button>";
    $("showDisc").onclick = gate;
  }
  NS.go = function (keepScroll) {
    var parts = (location.hash || "#/home").slice(2).split("/"), fn = V[parts[0]], page = null;
    var safe = ["home", "intro", "instructor", "day", "m", "quiz", "flash", "ws", "arch", "traits", "trait", "matrix", "pair", "methods", "wiki", "frameworks", "resources", "commchart", "calc", "loshu", "compare", "trigger", "assess", "report", "planner", "progress", "notes", "settings", "search"];
    if (safe.indexOf(parts[0]) < 0) fn = null;
    if (window.speechSynthesis) speechSynthesis.cancel();
    window.onbeforeprint = null;
    try {
      var args = parts.slice(1).map(function (x, i) { return /^(day|quiz|flash|ws)$/.test(parts[0]) || (parts[0] === "m" && i === 0) || (parts[0] === "arch" && i === 0) ? +x : x; });
      if (fn) page = fn.apply(null, args);
    } catch (e) { page = { html: '<p class="note">' + L("This page could not be shown.", "यह पृष्ठ नहीं दिखाया जा सका।") + " (" + esc(e.message) + ")</p>" }; if (window.console) console.error(e); }
    if (!page) page = V.home();
    var y = window.scrollY;
    $("page").innerHTML = page.html;
    if (page.after) page.after();
    $("side").innerHTML = sideHtml();
    $("side").classList.remove("open"); $("menu").setAttribute("aria-expanded", "false");
    $("pill").textContent = daysComplete() + "/" + DAYS.length;
    if (parts[0] === "m" || parts[0] === "pair") { S.last = location.hash; U.save(); }
    if (keepScroll === true) window.scrollTo(0, y); else window.scrollTo(0, 0);
    var h1 = document.querySelector("#page h1"); document.title = (h1 ? h1.textContent + " · " : "") + "NUMEROSUTRAS";
  };
  /* The disclaimer pops up every time the course is opened; the page behind stays inactive until it is accepted. */
  function behind(off) { ["top", "page", "sidewrap", "foot"].forEach(function (id) { var el = $(id); if (el) el.inert = off; }); }
  function gate() {
    var g = $("gate");
    g.hidden = false; behind(true);
    g.innerHTML = '<div class="modal" role="dialog" aria-modal="true" aria-labelledby="gh"><p class="kick dark">NUMEROSUTRAS</p><h2 id="gh">' + L("Disclaimer: please read before you begin", "अस्वीकरण: शुरू करने से पहले कृपया पढ़ें") + "</h2>" + U.list(NS.disclaimer) + '<p class="small muted">' + t(NS.credit) + '</p><button class="btn gold" id="agree">' + L("I have read and accept", "मैंने पढ़ लिया और स्वीकार करता/करती हूँ") + '</button> <button class="btn" id="gl">' + (S.lang === "hi" ? "English" : "हिन्दी") + "</button></div>";
    $("agree").onclick = function () { S.agreed = true; U.save(); g.hidden = true; behind(false); };
    $("gl").onclick = function () { setLang(S.lang === "hi" ? "en" : "hi"); gate(); };
    $("agree").focus({ preventScroll: true }); g.firstChild.scrollTop = 0;
  }
  function setLang(l) { S.lang = l; U.save(); index = null; applyPrefs(); NS.go(true); }
  function setFs(v) { S.fs = Math.round(Math.max(0.8, Math.min(1.8, v)) * 100) / 100; U.save(); applyPrefs(); }
  document.addEventListener("DOMContentLoaded", function () {
    $("lang").onchange = function () { setLang(this.value); };
    $("themeBtn").onclick = function () { S.theme = document.documentElement.dataset.theme === "dark" ? "light" : "dark"; U.save(); applyPrefs(); };
    $("fdn").onclick = function () { setFs(S.fs - 0.1); }; $("fup").onclick = function () { setFs(S.fs + 0.1); }; $("f0").onclick = function () { setFs(1); };
    $("menu").onclick = function () { var o = $("sidewrap").classList.toggle("open"); this.setAttribute("aria-expanded", o); };
    var timer;
    $("search").oninput = function () { var v = this.value.trim(); clearTimeout(timer); timer = setTimeout(function () { if (v.length > 1) { var h = "#/search/" + encodeURIComponent(v), mobileOpen = $("sidewrap").classList.contains("open"); history.replaceState(null, "", h); NS.go(); if (mobileOpen) $("sidewrap").classList.add("open"); } }, 350); };
    $("search").onkeydown = function (e) { if (e.key === "Enter") $("sidewrap").classList.remove("open"); };
    document.addEventListener("click", function (e) { if (e.target.closest && e.target.closest("[data-print]")) window.print(); });
    document.querySelector(".skip").onclick = function (e) { e.preventDefault(); $("main").focus(); };
    window.addEventListener("hashchange", function () { $("sidewrap").classList.remove("open"); NS.go(); });
    window.addEventListener("beforeprint", function () { document.querySelectorAll("#page details").forEach(function (d) { if (!d.open) { d.open = true; d.dataset.wasClosed = "1"; } }); });
    window.addEventListener("afterprint", function () { document.querySelectorAll("#page details[data-was-closed]").forEach(function (d) { d.open = false; delete d.dataset.wasClosed; }); });
    applyPrefs(); NS.go(); gate();
  });
})();

;
/* Offline support for the hosted (GitHub Pages) copy. Not used inside the Windows exe, which already holds every file. */
(function () {
  if (!("serviceWorker" in navigator)) return;
  if (location.hostname === "127.0.0.1" || location.protocol === "file:") return;
  window.addEventListener("load", function () { navigator.serviceWorker.register("sw.js").catch(function () { /* the app still works online */ }); });
})();
