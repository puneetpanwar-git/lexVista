(function () {
  "use strict";
  var S = window.SITE || {};
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function store(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } }

  /* ---------- contact details from site-config.js ---------- */
  function fillConfig() {
    $$("[data-cfg]").forEach(function (el) {
      var key = el.getAttribute("data-cfg");
      var v = S[key];
      if (!v) return;
      if (key === "phone") { el.innerHTML = ""; var a = document.createElement("a"); a.href = "tel:" + v; a.textContent = v; el.appendChild(a); }
      else if (key === "email") { el.innerHTML = ""; var m = document.createElement("a"); m.href = "mailto:" + v; m.textContent = v; el.appendChild(m); }
      else { el.textContent = v; }
      el.classList.remove("ph");
      el.removeAttribute("data-i18n");
    });
    $$("[data-act]").forEach(function (el) {
      var act = el.getAttribute("data-act");
      if (act === "call") {
        if (S.phone) el.href = "tel:" + S.phone; else if (el.closest(".mbar")) el.hidden = true;
      } else if (act === "wa") {
        if (S.whatsapp) { el.href = "https://wa.me/" + S.whatsapp + "?text=" + encodeURIComponent("Hello, I would like to arrange a consultation with LexVista Law Partners LLP."); el.target = "_blank"; el.rel = "noopener"; }
        else { el.hidden = true; }
      } else if (act === "map") {
        if (S.mapUrl) { el.href = S.mapUrl; el.target = "_blank"; el.rel = "noopener"; } else { el.hidden = true; }
      }
    });
    var bar = $(".mbar");
    if (bar) { var vis = $$("a", bar).filter(function (a) { return !a.hidden; }).length; bar.style.gridTemplateColumns = "repeat(" + vis + ",1fr)"; }
  }

  /* ---------- mobile nav ---------- */
  var burger = $(".burger"), links = $(".nav-links");
  if (burger && links) {
    burger.addEventListener("click", function () {
      var open = links.classList.toggle("open");
      burger.setAttribute("aria-expanded", open ? "true" : "false");
    });
    $$("a", links).forEach(function (a) { a.addEventListener("click", function () { links.classList.remove("open"); burger.setAttribute("aria-expanded", "false"); }); });
  }

  /* ---------- Hindi / English ---------- */
  var HI = {
    "nav.practice": "प्रैक्टिस क्षेत्र", "nav.advocates": "अधिवक्ता", "nav.approach": "हमारा तरीका", "nav.book": "परामर्श बुक करें",
    "hero.eyebrow": "अधिवक्ता एवं परामर्शदाता · पूर्वी दिल्ली",
    "hero.h1": "स्पष्ट कानूनी सलाह, <em>जब अगला कदम सबसे अहम हो।</em>",
    "hero.sub": "लक्ष्मी नगर और एनसीआर में व्यक्तियों, परिवारों और व्यवसायों के लिए लेक्सविस्टा लॉ पार्टनर्स एलएलपी शांत और व्यावहारिक कानूनी मार्गदर्शन देती है।",
    "hero.call": "अभी कॉल करें", "hero.cap": "पूर्वी दिल्ली में स्थापित — ०१ / ०४",
    "trust.1": "गोपनीय बातचीत", "trust.2": "सरल भाषा में स्पष्ट मार्गदर्शन", "trust.3": "[पुष्टि करें: कार्यालय का समय]",
    "s1.label": "०१ — हम किन मामलों पर काम करते हैं", "s1.title": "प्रैक्टिस के क्षेत्र", "s1.cta": "अपने मामले पर चर्चा करें",
    "c.civil": "दीवानी मुकदमे और वसूली", "c.criminal": "आपराधिक बचाव और जमानत", "c.family": "पारिवारिक और वैवाहिक", "c.property": "संपत्ति और रियल एस्टेट", "c.more": "अपने विकल्प समझें",
    "s2.label": "०२ — आपके साथ खड़े लोग", "s2.title": "अपने अधिवक्ताओं से मिलें",
    "s2.p": "आपके मामले को ध्यान, संदर्भ और ईमानदार संवाद का हक़ है। लेक्सविस्टा के अधिवक्ताओं से मिलें।",
    "adv.role": "अधिवक्ता", "adv.note": "[पुष्टि करें: पंजीकरण, शिक्षा, भाषाएँ और न्यायालय]",
    "s3.label": "०३ — कैसे काम करते हैं", "s3.title": "कठिन मामलों के लिए सोच-समझकर अपनाया गया तरीका",
    "s3.p": "हम पहले यह समझते हैं कि क्या हुआ है, क्या सुरक्षित रखना है, और उचित अगला कदम क्या हो सकता है।",
    "st1.t": "पहले सुनना", "st1.p": "आगे की बात से पहले हम पूरा संदर्भ सुनने के लिए जगह बनाते हैं।",
    "st2.t": "बात स्पष्ट करना", "st2.p": "हम संबंधित प्रक्रिया, दस्तावेज़ और व्यावहारिक बातें सरल भाषा में समझाते हैं।",
    "st3.t": "सोच-समझकर आगे बढ़ना", "st3.p": "हम बताते हैं कि क्या किया जा सकता है — नतीजों के कोई वादे किए बिना।",
    "cta.label": "सोच-समझकर उठाया गया अगला कदम", "cta.title": "बताइए, आपको कहाँ स्पष्टता चाहिए।",
    "cta.p": "संक्षेप में अपनी बात लिखें, फर्म परामर्श तय करने के बारे में आपको बताएगी।", "cta.btn": "परामर्श अनुरोध शुरू करें",
    "f.tag": "अधिवक्ता एवं परामर्शदाता", "f.loc": "लक्ष्मी नगर, दिल्ली (पूर्वी दिल्ली)", "f.contact": "संपर्क", "f.hours": "कार्यालय का समय", "f.explore": "खोजें",
    "f.disc": "इस वेबसाइट पर कुछ भी कानूनी सलाह नहीं है। अपनी स्थिति के लिए किसी अधिवक्ता से परामर्श करें।",
    "f.legal": "कानूनी सूचना", "f.login": "फर्म लॉगिन", "f.privacy": "गोपनीयता नीति", "f.terms": "उपयोग की शर्तें",
    "book.title": "परामर्श बुक करें", "book.sub": "संक्षेप में अपनी बात लिखें। फर्म आपसे संपर्क करके परामर्श तय करेगी।",
    "fm.name": "नाम", "fm.mobile": "मोबाइल नंबर", "fm.email": "ईमेल (वैकल्पिक)", "fm.area": "शहर / इलाका", "fm.matter": "मामले का प्रकार",
    "fm.adv": "पसंदीदा अधिवक्ता", "fm.date": "पसंदीदा तारीख", "fm.slot": "पसंदीदा समय", "fm.msg": "संक्षिप्त विवरण", "fm.lang": "पसंदीदा भाषा",
    "fm.warn": "कृपया गोपनीय या संवेदनशील विवरण यहाँ न लिखें।",
    "fm.consent": "मैं सहमत हूँ कि फर्म मुझसे संपर्क कर सकती है।", "fm.submit": "अनुरोध भेजें",
    "disc.eyebrow": "लेक्सविस्टा लॉ पार्टनर्स एलएलपी की ओर से सूचना",
    "disc.title": "आगे बढ़ने से पहले",
    "disc.p1": "यह वेबसाइट केवल सामान्य जानकारी के लिए है। यह विज्ञापन या याचना नहीं है और इससे अधिवक्ता\u2013मुवक्किल संबंध नहीं बनता। आप यह जानकारी अपनी इच्छा से प्राप्त कर रहे हैं।",
    "disc.note": "साइट में प्रवेश करने से पहले कृपया पुष्टि करें कि आपने यह सूचना समझ ली है।",
    "disc.agree": "मैं समझता/समझती हूँ और सहमत हूँ"
  };

  var lang = store("lv_lang") === "hi" ? "hi" : "en";
  function applyLang() {
    $$("[data-i18n]").forEach(function (el) {
      var k = el.getAttribute("data-i18n");
      if (el.dataset.en === undefined) el.dataset.en = el.innerHTML;
      if (lang === "hi" && HI[k]) el.innerHTML = HI[k]; else el.innerHTML = el.dataset.en;
    });
    document.documentElement.lang = lang;
    $$(".lang").forEach(function (b) { b.textContent = lang === "hi" ? "English" : "हिन्दी"; b.setAttribute("aria-label", lang === "hi" ? "Switch to English" : "हिन्दी में देखें"); });
    fillConfig();
  }
  $$(".lang").forEach(function (b) {
    b.addEventListener("click", function () { lang = lang === "hi" ? "en" : "hi"; store("lv_lang", lang); applyLang(); });
  });
  applyLang();

  /* ---------- disclaimer gate (Bar Council of India rules) ---------- */
  var modal = $("#disclaimer");
  if (modal) {
    var ok = parseInt(store("lv_ok") || "0", 10);
    var fresh = ok && (Date.now() - ok) < 30 * 24 * 3600 * 1000;
    if (!fresh && !/disclaimer|privacy|terms/.test(location.pathname)) {
      modal.classList.add("show");
      document.body.style.overflow = "hidden";
      var agree = $("#agree"); if (agree) agree.focus();
    }
    var ag = $("#agree");
    if (ag) ag.addEventListener("click", function () {
      store("lv_ok", String(Date.now()));
      modal.classList.remove("show");
      document.body.style.overflow = "";
    });
  }

  /* ---------- booking form ---------- */
  var form = $("#bookForm");
  if (form) {
    var msg = $("#formMsg");
    var say = function (t, err) { msg.textContent = t; msg.classList.add("show"); msg.style.borderLeftColor = err ? "#b3261e" : "#B8924A"; msg.scrollIntoView({ block: "nearest" }); };
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var fd = new FormData(form);
      if (fd.get("website")) { say("Thank you. Your request has been noted."); form.reset(); return; }
      var mobile = String(fd.get("mobile") || "").replace(/[\s-]/g, "");
      if (!/^(\+91|91|0)?[6-9]\d{9}$/.test(mobile)) { say("Please enter a valid 10-digit Indian mobile number.", true); $("#mobile").focus(); return; }
      if (!fd.get("consent")) { say("Please tick the box to let the firm contact you.", true); return; }
      var data = {}; fd.forEach(function (v, k) { if (k !== "website") data[k] = v; });
      data.page = location.href;
      var contactLine = S.phone ? " Please call " + S.phone + " instead." : "";
      var ok = function () { say("Thank you. Your request has been received and the firm will contact you to confirm the next step."); form.reset(); };
      var bad = function () { say("Sorry, the request could not be sent." + contactLine, true); };
      var btn = form.querySelector("button[type=submit]");
      if (S.supabaseUrl && S.supabaseKey) {
        btn.disabled = true;
        var row = {
          name: String(data.name || "").trim().slice(0, 120), mobile: mobile.slice(0, 20),
          email: data.email ? String(data.email).slice(0, 160) : null, area: data.area ? String(data.area).slice(0, 120) : null,
          matter: data.matter || null, advocate: data.advocate || null, preferred_date: data.date || null,
          slot: data.slot || null, language: data.language || null, message: data.message ? String(data.message).slice(0, 500) : null,
          consent: true, status: "new"
        };
        fetch(String(S.supabaseUrl).replace(/\/+$/, "") + "/rest/v1/enquiries", {
          method: "POST",
          headers: { "apikey": S.supabaseKey, "Authorization": "Bearer " + S.supabaseKey, "Content-Type": "application/json", "Prefer": "return=minimal" },
          body: JSON.stringify(row)
        }).then(function (r) { if (!r.ok) throw new Error("bad"); ok(); }).catch(bad).then(function () { btn.disabled = false; });
      } else if (S.formEndpoint) {
        btn.disabled = true;
        data._subject = "New consultation request - LexVista"; data._captcha = "false"; data._template = "table";
        fetch(S.formEndpoint, { method: "POST", headers: { "Content-Type": "application/json", "Accept": "application/json" }, body: JSON.stringify(data) })
          .then(function (r) { if (!r.ok) throw new Error("bad"); ok(); })
          .catch(bad)
          .then(function () { btn.disabled = false; });
      } else if (S.email) {
        var body = Object.keys(data).map(function (k) { return k + ": " + data[k]; }).join("\n");
        location.href = "mailto:" + S.email + "?subject=" + encodeURIComponent("Consultation request") + "&body=" + encodeURIComponent(body);
        say("Your email app should open with the request ready to send.");
      } else {
        say("This form is not connected yet. The website owner needs to connect it in site-config.js (see the README)." + contactLine, true);
      }
    });
  }

  /* ---------- reveal on scroll ---------- */
  var items = $$(".reveal");
  if ("IntersectionObserver" in window && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } }); }, { threshold: .12 });
    items.forEach(function (i) { io.observe(i); });
  } else { items.forEach(function (i) { i.classList.add("in"); }); }
})();
