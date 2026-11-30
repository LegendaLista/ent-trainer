(function () {
  "use strict";

  // ---------------- Telegram ----------------
  const tg = window.Telegram && window.Telegram.WebApp ? window.Telegram.WebApp : null;
  const inTelegram = !!(tg && tg.initData);
  if (tg) { try { tg.ready(); tg.expand(); } catch (e) {} }

  function stat(name, params) { try { if (window.ENTStats) window.ENTStats.goal(name, params); } catch (e) {} }

  function haptic(type) {
    try { if (inTelegram && tg.HapticFeedback) tg.HapticFeedback.notificationOccurred(type); } catch (e) {}
  }

  // ---------------- Storage: Telegram CloudStorage, иначе localStorage ----------------
  const useCloud = inTelegram && tg.CloudStorage && tg.isVersionAtLeast && tg.isVersionAtLeast("6.9");
  const Store = {
    get(key) {
      return new Promise((resolve) => {
        if (useCloud) {
          tg.CloudStorage.getItem(key, (err, val) => {
            if (err || !val) return resolve(null);
            try { resolve(JSON.parse(val)); } catch (e) { resolve(null); }
          });
        } else {
          try { const v = localStorage.getItem("ent_" + key); resolve(v ? JSON.parse(v) : null); } catch (e) { resolve(null); }
        }
      });
    },
    set(key, value) {
      const s = JSON.stringify(value);
      if (useCloud) { try { tg.CloudStorage.setItem(key, s, () => {}); } catch (e) {} }
      else { try { localStorage.setItem("ent_" + key, s); } catch (e) {} }
    }
  };

  // ---------------- Тексты интерфейса ----------------
  const I18N = {
    ru: {
      hello: "ЕНТ тренажёр", sub: "Обязательные предметы: история Казахстана, грамотность чтения, математическая грамотность",
      chooseLang: "Выберите язык теста", choosePair: "Ваши профильные предметы",
      pairNote: "Профильные предметы появятся во вкладке «По темам». Задания по ним добавляются постепенно.",
      start: "Начать", practice: "Практика", practiceD: "Бесконечные задания, упор на слабые темы",
      topics: "По темам", topicsD: "Выберите предмет и тему",
      test: "Пробник: обязательный блок", testD: "Задания на время, балл в конце",
      pickPair: "Выбрать профильные предметы", full: "Полный пробный ЕНТ", fullD: "120 заданий, 140 баллов, 240 минут", soon: "скоро",
      fullNeedShort: (n) => `Нужно ещё ${n} заданий по профильным`, fullNoPair: "Сначала выберите профильные предметы",
      fullInfo: "120 заданий, 240 минут, максимум 140 баллов. Как на ЕНТ: ответы и разборы покажем в конце. Можно выйти и продолжить позже, таймер идёт.",
      fullNeed: (min, n) => `Режим откроется, когда по каждому профильному предмету в банке будет хотя бы ${min} заданий, чтобы варианты не повторялись. Сейчас не хватает ${n}. Задания добавляются каждый день.`,
      resume: "Продолжить полный ЕНТ", left: "осталось", pts: "б.", total: "Итого",
      profNote: "На ЕНТ часть профильных заданий стоит 2 балла, поэтому профильный предмет пересчитан на 50 баллов.",
      confirmExitFull: "Выйти? Пробник сохранится, продолжить можно с главной. Таймер продолжит идти.",
      progress: "Мой прогресс", progressD: "Точность по предметам и слабые темы",
      settings: "Настройки", question: "Вопрос", of: "из", next: "Дальше", similar: "Ещё по этой теме",
      finish: "Завершить", prev: "Назад", correct: "Верно", wrong: "Неверно", timeUp: "Время вышло",
      rightAnswer: "Правильный ответ", why: "Разбор", answered: "Решено", accuracy: "Точность",
      weak: "Слабые темы", noWeak: "Пока слабых тем нет. Решите больше заданий, чтобы увидеть картину.",
      tests: "Пробники", noTests: "Вы ещё не проходили пробник.", score: "Результат",
      review: "Разбор ошибок", noMistakes: "Ошибок нет. Отлично!", home: "На главную",
      again: "Пройти ещё раз", topicDone: "Тема пройдена", allTopic: "Все задания предмета",
      confirmExit: "Выйти из пробника? Результат не сохранится.", confirmFinish: "Завершить пробник? Неотвеченные задания засчитаются как ошибки.",
      unanswered: "Без ответа", yourAnswer: "Ваш ответ", lang: "Язык", reset: "Сбросить прогресс",
      confirmReset: "Удалить весь прогресс?", passage: "Текст", min: "мин", points: "баллов",
      testInfo: (n, m) => `${n} заданий, ${m} минут. Как на ЕНТ: ответы и разборы покажем в конце.`,
      bankNote: "Демо-версия: банк заданий пока небольшой."
    },
    kz: {
      hello: "ҰБТ жаттықтырушы", sub: "Міндетті пәндер: Қазақстан тарихы, оқу сауаттылығы, математикалық сауаттылық",
      chooseLang: "Тест тілін таңдаңыз", choosePair: "Бейіндік пәндеріңіз",
      pairNote: "Бейіндік пәндер «Тақырыптар бойынша» бөлімінде шығады. Олар бойынша тапсырмалар біртіндеп қосылады.",
      start: "Бастау", practice: "Жаттығу", practiceD: "Шексіз тапсырмалар, әлсіз тақырыптарға басымдық",
      topics: "Тақырыптар бойынша", topicsD: "Пән мен тақырыпты таңдаңыз",
      test: "Сынақ: міндетті блок", testD: "Уақытпен тапсырмалар, соңында балл",
      pickPair: "Бейіндік пәндерді таңдау", full: "Толық сынақ ҰБТ", fullD: "120 тапсырма, 140 балл, 240 минут", soon: "жақында",
      fullNeedShort: (n) => `Бейіндік пәндерден тағы ${n} тапсырма керек`, fullNoPair: "Алдымен бейіндік пәндерді таңдаңыз",
      fullInfo: "120 тапсырма, 240 минут, ең жоғары балл 140. ҰБТ сияқты: жауаптар мен талдау соңында көрсетіледі. Шығып, кейін жалғастыруға болады, уақыт жүре береді.",
      fullNeed: (min, n) => `Нұсқалар қайталанбауы үшін режим әр бейіндік пән бойынша банкте кемінде ${min} тапсырма болғанда ашылады. Қазір ${n} тапсырма жетпейді. Тапсырмалар күн сайын қосылады.`,
      resume: "Толық ҰБТ-ны жалғастыру", left: "қалды", pts: "б.", total: "Барлығы",
      profNote: "ҰБТ-да бейіндік тапсырмалардың бір бөлігі 2 балл тұрады, сондықтан бейіндік пән 50 баллға қайта есептелді.",
      confirmExitFull: "Шығасыз ба? Сынақ сақталады, басты беттен жалғастыруға болады. Уақыт жүре береді.",
      progress: "Менің прогресім", progressD: "Пәндер бойынша дәлдік және әлсіз тақырыптар",
      settings: "Баптаулар", question: "Сұрақ", of: "/", next: "Келесі", similar: "Осы тақырыптан тағы",
      finish: "Аяқтау", prev: "Артқа", correct: "Дұрыс", wrong: "Қате", timeUp: "Уақыт бітті",
      rightAnswer: "Дұрыс жауап", why: "Талдау", answered: "Шешілді", accuracy: "Дәлдік",
      weak: "Әлсіз тақырыптар", noWeak: "Әзірге әлсіз тақырыптар жоқ. Көбірек тапсырма орындаңыз.",
      tests: "Сынақтар", noTests: "Сіз әлі сынақ тапсырған жоқсыз.", score: "Нәтиже",
      review: "Қателерді талдау", noMistakes: "Қате жоқ. Керемет!", home: "Басты бетке",
      again: "Қайта тапсыру", topicDone: "Тақырып аяқталды", allTopic: "Пәннің барлық тапсырмалары",
      confirmExit: "Сынақтан шығасыз ба? Нәтиже сақталмайды.", confirmFinish: "Сынақты аяқтайсыз ба? Жауапсыз тапсырмалар қате болып есептеледі.",
      unanswered: "Жауапсыз", yourAnswer: "Сіздің жауабыңыз", lang: "Тіл", reset: "Прогресті тазалау",
      confirmReset: "Барлық прогресті өшіресіз бе?", passage: "Мәтін", min: "мин", points: "балл",
      testInfo: (n, m) => `${n} тапсырма, ${m} минут. ҰБТ сияқты: жауаптар мен талдау соңында көрсетіледі.`,
      bankNote: "Демо-нұсқа: тапсырмалар банкі әзірге шағын."
    }
  };

  const PAIRS = [
    { id: "math-phys", subjects: ["pmath", "phys"], ru: "Математика – Физика", kz: "Математика – Физика" },
    { id: "math-inf", subjects: ["pmath", "inf"], ru: "Математика – Информатика", kz: "Математика – Информатика" },
    { id: "math-geo", subjects: ["pmath", "geo"], ru: "Математика – География", kz: "Математика – География" },
    { id: "bio-chem", subjects: ["bio", "chem"], ru: "Биология – Химия", kz: "Биология – Химия" },
    { id: "bio-geo", subjects: ["bio", "geo"], ru: "Биология – География", kz: "Биология – География" },
    { id: "hist-law", subjects: ["whist", "law"], ru: "Всемирная история – Основы права", kz: "Дүниежүзі тарихы – Құқық негіздері" },
    { id: "lang-lit", subjects: ["lang", "lit"], ru: "Язык – Литература", kz: "Тіл – Әдебиет" },
    { id: "other", subjects: [], ru: "Другое / пока не знаю", kz: "Басқа / әлі білмеймін" }
  ];

  const SUBJ_ORDER = ["hist", "read", "math"]; // обязательные — для пробника
  // обязательные + профильные по выбранной паре
  function mySubjects() {
    const p = PAIRS.find((x) => x.id === settings.pair);
    return SUBJ_ORDER.concat(p ? p.subjects.filter((s) => window.SUBJECTS[s]) : []);
  }
  function myQuestions() { const my = mySubjects(); return window.QUESTIONS.filter((q) => my.includes(q.subject)); }
  const PRACTICE_SEC = 60, READ_SEC = 90, TEST_SEC_PER_Q = 120; // на ЕНТ ~2 минуты на задание
  // Полный пробник: 120 заданий, 240 минут. Открывается, когда по каждому профильному предмету пары
  // в банке есть FULL_MIN заданий (40 в варианте + запас, чтобы варианты не совпадали целиком).
  const FULL_SEC = 240 * 60, FULL_MIN = 40, PROFILE_POINTS = 50;
  function pairSubjects() { const p = PAIRS.find((x) => x.id === settings.pair); return p ? p.subjects.filter((s) => window.SUBJECTS[s]) : []; }
  function countOf(s) { return window.QUESTIONS.filter((q) => q.subject === s).length; }
  function fullStatus() {
    const prof = pairSubjects();
    const rows = SUBJ_ORDER.map((s) => ({ s, have: countOf(s), min: window.SUBJECTS[s].inTest }))
      .concat(prof.map((s) => ({ s, have: countOf(s), min: FULL_MIN })));
    const need = rows.reduce((a, r) => a + Math.max(0, r.min - r.have), 0);
    return { prof, rows, need, noPair: prof.length < 2, ready: prof.length >= 2 && need === 0 };
  }
  // баллы за предмет: обязательные по 1 баллу, профильный пересчитан на 50
  function subjPoints(s, ok, n) { return window.SUBJECTS[s].profile ? Math.round((ok * PROFILE_POINTS) / Math.max(n, window.SUBJECTS[s].inTest)) : ok; }
  function subjMax(s) { return window.SUBJECTS[s].profile ? PROFILE_POINTS : window.SUBJECTS[s].inTest; }

  // незавершённый полный пробник храним на устройстве (CloudStorage ограничен 4 КБ)
  const RUN_KEY = "ent_fullrun";
  function saveRun() {
    if (!session || session.kind !== "full") return;
    try { localStorage.setItem(RUN_KEY, JSON.stringify({ ids: session.items.map((x) => x.id), o: session.items.map((x) => x.order.join("")),
      p: session.items.map((x) => x.picked), pos: session.pos, deadline: session.deadline, started: session.started, subjects: session.subjects })); } catch (e) {}
  }
  function loadRun() {
    try { const r = JSON.parse(localStorage.getItem(RUN_KEY) || "null"); return r && r.ids && r.ids.every((id) => byId[id]) ? r : null; } catch (e) { return null; }
  }
  function clearRun() { try { localStorage.removeItem(RUN_KEY); } catch (e) {} }

  // ---------------- Состояние ----------------
  let settings = { lang: null, pair: null };
  let progress = { q: {}, tests: [] };
  let session = null;
  let timerId = null;

  const app = document.getElementById("app");
  const L = () => I18N[settings.lang || "ru"];
  const lang = () => settings.lang || "ru";
  const byId = {};
  window.QUESTIONS.forEach((q) => (byId[q.id] = q));

  function save() { Store.set("settings", settings); Store.set("progress", progress); }

  function shuffle(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  function esc(s) { return String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c])); }
  function fmtTime(sec) { sec = Math.max(0, sec); const m = Math.floor(sec / 60), s = sec % 60; return `${m}:${String(s).padStart(2, "0")}`; }
  function stopTimer() { if (timerId) { clearInterval(timerId); timerId = null; } }

  function record(id, ok) {
    const r = progress.q[id] || [0, 0];
    r[ok ? 0 : 1]++;
    progress.q[id] = r;
    save();
  }

  // ---------------- Навигация / кнопка «Назад» Telegram ----------------
  let backHandler = null;
  function setBack(fn) {
    if (!tg || !tg.BackButton) return;
    try {
      if (backHandler) tg.BackButton.offClick(backHandler);
      backHandler = fn;
      if (fn) { tg.BackButton.onClick(fn); tg.BackButton.show(); } else tg.BackButton.hide();
    } catch (e) {}
  }
  function confirmBox(text) {
    return new Promise((res) => {
      if (inTelegram && tg.showConfirm && tg.isVersionAtLeast("6.2")) tg.showConfirm(text, (ok) => res(ok));
      else res(window.confirm(text));
    });
  }
  function backLink() { return `<button class="btn secondary" data-act="home">${L().home}</button>`; }

  // ---------------- Экраны ----------------
  function render(html) {
    app.innerHTML = html;
    window.scrollTo(0, 0);
    app.querySelectorAll("[data-act]").forEach((el) => el.addEventListener("click", onAction));
  }

  function onAction(e) {
    const el = e.currentTarget, act = el.dataset.act, v = el.dataset.v;
    switch (act) {
      case "home": stopTimer(); session = null; showHome(); break;
      case "setlang": settings.lang = v; save(); showOnboarding(); break;
      case "setpair": settings.pair = v; save(); showOnboarding(); break;
      case "start": showHome(); break;
      case "practice": startPractice(); break;
      case "topics": showSubjects(); break;
      case "subject": showTopics(v); break;
      case "topic": startTopic(el.dataset.s, v); break;
      case "test": showTestIntro(); break;
      case "teststart": startTest(); break;
      case "full": showFullIntro(); break;
      case "fullstart": clearRun(); startTest("full"); break;
      case "fullresume": resumeFull(); break;
      case "progress": showProgress(); break;
      case "settings": showSettings(); break;
      case "answer": answer(Number(v)); break;
      case "next": nextQuestion(); break;
      case "similar": similar(); break;
      case "tpick": testPick(Number(v)); break;
      case "tgo": testGo(Number(v)); break;
      case "tfinish": confirmBox(L().confirmFinish).then((ok) => ok && finishTest()); break;
      case "reset": confirmBox(L().confirmReset).then((ok) => { if (ok) { progress = { q: {}, tests: [] }; save(); showSettings(); } }); break;
    }
  }

  function showOnboarding() {
    setBack(null);
    const t = I18N[settings.lang || "ru"];
    render(`
      <h1>ЕНТ / ҰБТ</h1>
      <p class="muted">${t.chooseLang}</p>
      <div class="seg">
        <button data-act="setlang" data-v="kz" class="${settings.lang === "kz" ? "on" : ""}">Қазақша</button>
        <button data-act="setlang" data-v="ru" class="${settings.lang === "ru" ? "on" : ""}">Русский</button>
      </div>
      ${settings.lang ? `
        <h2>${t.choosePair}</h2>
        ${PAIRS.map((p) => `<button class="opt ${settings.pair === p.id ? "sel" : ""}" data-act="setpair" data-v="${p.id}">${esc(p[lang()])}</button>`).join("")}
        <p class="muted small">${t.pairNote}</p>
        <button class="btn" data-act="start" ${settings.pair ? "" : "disabled style='opacity:.5'"}>${t.start}</button>` : ""}
    `);
  }

  function showHome() {
    setBack(null);
    stopTimer();
    const t = L();
    const total = Object.keys(progress.q).length;
    render(`
      <h1>${t.hello}</h1>
      <p class="muted">${t.sub}</p>
      <div style="height:8px"></div>
      <button class="tile" data-act="practice"><span class="ico">∞</span><span><div class="t">${t.practice}</div><div class="d">${t.practiceD}</div></span></button>
      <button class="tile" data-act="topics"><span class="ico">≡</span><span><div class="t">${t.topics}</div><div class="d">${t.topicsD}</div></span></button>
      <button class="tile" data-act="test"><span class="ico">⏱</span><span><div class="t">${t.test}</div><div class="d">${t.testD}</div></span></button>
      ${fullTile()}
      <button class="tile" data-act="progress"><span class="ico">%</span><span><div class="t">${t.progress}</div><div class="d">${t.answered}: ${total} / ${myQuestions().length}</div></span></button>
      <button class="btn secondary" data-act="settings">${t.settings}</button>
      <p class="muted small" style="margin-top:14px">${t.bankNote}</p>
    `);
  }

  function fullTile() {
    const t = L(), run = loadRun();
    if (run) return `<button class="tile" data-act="fullresume"><span class="ico">120</span><span><div class="t">${t.resume}</div><div class="d">${t.left} ${fmtTime(Math.round((run.deadline - Date.now()) / 1000))}</div></span></button>`;
    const st = fullStatus();
    const d = st.ready ? t.fullD : st.noPair ? t.fullNoPair : t.fullNeedShort(st.need);
    return `<button class="tile ${st.ready ? "" : "disabled"}" data-act="${st.noPair ? "settings" : "full"}"><span class="ico">120</span><span><div class="t">${t.full}${st.ready ? "" : `<span class="badge">${t.soon}</span>`}</div><div class="d">${d}</div></span></button>`;
  }

  function showSettings() {
    setBack(showHome);
    const t = L();
    render(`
      <h1>${t.settings}</h1>
      <h2>${t.lang}</h2>
      <div class="seg">
        <button data-act="setlang-s" data-v="kz" class="${lang() === "kz" ? "on" : ""}">Қазақша</button>
        <button data-act="setlang-s" data-v="ru" class="${lang() === "ru" ? "on" : ""}">Русский</button>
      </div>
      <h2>${t.choosePair}</h2>
      ${PAIRS.map((p) => `<button class="opt ${settings.pair === p.id ? "sel" : ""}" data-act="setpair-s" data-v="${p.id}">${esc(p[lang()])}</button>`).join("")}
      <button class="btn secondary" data-act="reset" style="color:var(--bad)">${t.reset}</button>
      ${backLink()}
    `);
    app.querySelectorAll('[data-act="setlang-s"]').forEach((b) => b.addEventListener("click", () => { settings.lang = b.dataset.v; save(); showSettings(); }));
    app.querySelectorAll('[data-act="setpair-s"]').forEach((b) => b.addEventListener("click", () => { settings.pair = b.dataset.v; save(); showSettings(); }));
  }

  // ---------- Предметы и темы ----------
  function topicsOf(subject) {
    const map = new Map();
    window.QUESTIONS.filter((q) => q.subject === subject).forEach((q) => {
      const key = q.topic.ru;
      if (!map.has(key)) map.set(key, { topic: q.topic, ids: [] });
      map.get(key).ids.push(q.id);
    });
    return [...map.values()];
  }
  function accuracy(ids) {
    let c = 0, w = 0;
    ids.forEach((id) => { const r = progress.q[id]; if (r) { c += r[0]; w += r[1]; } });
    return c + w ? { pct: Math.round((100 * c) / (c + w)), n: c + w } : null;
  }
  function meter(pct) {
    const col = pct >= 75 ? "var(--ok)" : pct >= 50 ? "var(--warn)" : "var(--bad)";
    return `<div class="meter"><div style="width:${pct}%;background:${col}"></div></div>`;
  }

  function showSubjects() {
    setBack(showHome);
    const t = L();
    render(`
      <h1>${t.topics}</h1>
      ${mySubjects().map((s) => {
        const ids = window.QUESTIONS.filter((q) => q.subject === s).map((q) => q.id);
        const a = accuracy(ids);
        if (!ids.length) return `<div class="tile disabled"><span><div class="t">${esc(window.SUBJECTS[s][lang()])}<span class="badge">${t.soon}</span></div></span></div>`;
        return `<button class="tile" data-act="subject" data-v="${s}"><span><div class="t">${esc(window.SUBJECTS[s][lang()])}</div>
          <div class="d">${ids.length} · ${a ? t.accuracy + " " + a.pct + "%" : "—"}</div></span></button>`;
      }).join("")}
      ${mySubjects().length === SUBJ_ORDER.length ? `<button class="tile" data-act="settings"><span class="ico">+</span><span><div class="t">${t.pickPair}</div></span></button>` : ""}
      ${backLink()}
    `);
  }

  function showTopics(subject) {
    setBack(showSubjects);
    const t = L();
    const list = topicsOf(subject);
    render(`
      <h1>${esc(window.SUBJECTS[subject][lang()])}</h1>
      <button class="tile" data-act="topic" data-s="${subject}" data-v="*"><span><div class="t">${t.allTopic}</div></span></button>
      ${list.map((x, i) => {
        const a = accuracy(x.ids);
        return `<button class="tile" data-act="topic" data-s="${subject}" data-v="${i}"><span style="flex:1"><div class="t">${esc(x.topic[lang()])}</div>
          <div class="d">${x.ids.length} · ${a ? t.accuracy + " " + a.pct + "%" : "—"}</div>${a ? meter(a.pct) : ""}</span></button>`;
      }).join("")}
    `);
  }

  // ---------- Сессии: практика и темы ----------
  function newQState(id) {
    const q = byId[id];
    return { id, order: shuffle(q.options.ru.map((_, i) => i)), picked: null };
  }

  function pickPracticeId() {
    const recent = session.history.slice(-6);
    const pool = myQuestions().filter((q) => !recent.includes(q.id));
    const topicAcc = {};
    window.QUESTIONS.forEach((q) => { const k = q.topic.ru; topicAcc[k] = topicAcc[k] || []; topicAcc[k].push(q.id); });
    const weights = pool.map((q) => {
      const r = progress.q[q.id];
      let w = r ? 1 + 3 * (r[1] / (r[0] + r[1])) : 3; // новые и ошибочные — чаще
      const a = accuracy(topicAcc[q.topic.ru]);
      if (a && a.pct < 60) w += 1.5; // слабая тема
      return w;
    });
    let sum = weights.reduce((a, b) => a + b, 0), x = Math.random() * sum;
    for (let i = 0; i < pool.length; i++) { x -= weights[i]; if (x <= 0) return pool[i].id; }
    return pool[pool.length - 1].id;
  }

  function startPractice() {
    session = { mode: "practice", history: [], cur: null, count: 0, okCount: 0 };
    nextQuestion();
  }

  function startTopic(subject, idx) {
    let ids;
    if (idx === "*") ids = window.QUESTIONS.filter((q) => q.subject === subject).map((q) => q.id);
    else ids = topicsOf(subject)[Number(idx)].ids;
    // задания одного текста держим рядом
    ids = shuffle(ids).sort((a, b) => (byId[a].passage || "").localeCompare(byId[b].passage || ""));
    session = { mode: "topic", subject, queue: ids, pos: -1, history: [], cur: null, count: 0, okCount: 0 };
    nextQuestion();
  }

  function nextQuestion() {
    stopTimer();
    if (session.mode === "practice") {
      const id = pickPracticeId();
      session.history.push(id);
      session.cur = newQState(id);
    } else {
      session.pos++;
      if (session.pos >= session.queue.length) return showTopicDone();
      session.cur = newQState(session.queue[session.pos]);
    }
    const q = byId[session.cur.id];
    session.cur.deadline = Date.now() + 1000 * (q.passage ? READ_SEC : PRACTICE_SEC);
    showQuestion();
    timerId = setInterval(tickPractice, 500);
  }

  function similar() {
    // ещё задание из той же темы
    const q = byId[session.cur.id];
    const same = window.QUESTIONS.filter((x) => x.topic.ru === q.topic.ru && x.id !== q.id);
    if (!same.length) return nextQuestion();
    stopTimer();
    const nq = same[Math.floor(Math.random() * same.length)];
    if (session.history) session.history.push(nq.id);
    session.cur = newQState(nq.id);
    session.cur.deadline = Date.now() + 1000 * (nq.passage ? READ_SEC : PRACTICE_SEC);
    showQuestion();
    timerId = setInterval(tickPractice, 500);
  }

  function tickPractice() {
    const el = document.getElementById("timer");
    if (!el || !session || !session.cur) return stopTimer();
    const left = Math.ceil((session.cur.deadline - Date.now()) / 1000);
    el.textContent = fmtTime(left);
    el.classList.toggle("low", left <= 10);
    if (left <= 0) { stopTimer(); answer(-1); }
  }

  function passageHtml(q) {
    if (!q.passage) return "";
    const p = window.PASSAGES[q.passage];
    return `<div class="passage"><b>${esc(p.title[lang()])}</b>${esc(p.text[lang()])}</div>`;
  }

  function optionsHtml(st, reveal, action) {
    const q = byId[st.id];
    const letters = "ABCDE";
    return st.order.map((orig, i) => {
      let cls = "";
      if (reveal) {
        if (orig === q.answer) cls = "ok";
        else if (orig === st.picked) cls = "bad";
      } else if (orig === st.picked) cls = "sel";
      return `<button class="opt ${cls}" data-act="${action}" data-v="${orig}" ${reveal ? "disabled" : ""}><span class="l">${letters[i]}</span>${esc(q.options[lang()][orig])}</button>`;
    }).join("");
  }

  function showQuestion() {
    setBack(showHome);
    const t = L(), st = session.cur, q = byId[st.id];
    const head = session.mode === "practice"
      ? `${t.practice} · ${esc(q.topic[lang()])}`
      : `${esc(q.topic[lang()])} · ${session.pos + 1} ${t.of} ${session.queue.length}`;
    const bar = session.mode === "topic" ? `<div class="bar"><div style="width:${(100 * session.pos) / session.queue.length}%"></div></div>` : "";
    render(`
      <div class="topbar"><span>${head}</span><span class="timer" id="timer">${fmtTime(Math.ceil((st.deadline - Date.now()) / 1000))}</span></div>
      ${bar}
      ${passageHtml(q)}
      <p class="question">${esc(q.q[lang()])}</p>
      <div id="opts">${optionsHtml(st, false, "answer")}</div>
    `);
  }

  function answer(orig) {
    if (!session || !session.cur || session.cur.picked !== null) return;
    stopTimer();
    const t = L(), st = session.cur, q = byId[st.id];
    st.picked = orig;
    const ok = orig === q.answer;
    record(st.id, ok);
    stat("answer", { subject: q.subject, ok: ok ? 1 : 0 });
    session.count++; if (ok) session.okCount++;
    haptic(ok ? "success" : "error");
    const verdict = orig === -1 ? `<p class="verdict bad">${t.timeUp}</p>` : ok ? `<p class="verdict ok">${t.correct}</p>` : `<p class="verdict bad">${t.wrong}</p>`;
    const opts = document.getElementById("opts");
    opts.innerHTML = optionsHtml(st, true, "noop") + verdict +
      `<div class="explain"><div class="h">${t.why}</div>${esc(q.explain[lang()])}</div>
       <div class="row">${!ok ? `<button class="btn secondary" data-act="similar">${t.similar}</button>` : ""}<button class="btn" data-act="next">${t.next}</button></div>`;
    const timer = document.getElementById("timer"); if (timer) timer.style.visibility = "hidden";
    opts.querySelectorAll("[data-act]").forEach((el) => el.addEventListener("click", onAction));
  }

  function showTopicDone() {
    setBack(showHome);
    const t = L();
    render(`
      <h1>${t.topicDone}</h1>
      <p class="big-score">${session.okCount} / ${session.count}</p>
      <p class="muted">${t.accuracy}: ${session.count ? Math.round((100 * session.okCount) / session.count) : 0}%</p>
      <button class="btn" data-act="subject" data-v="${session.subject}">${t.topics}</button>
      ${backLink()}
    `);
  }

  // ---------- Пробник ----------
  function buildTest(subjects) {
    let ids = [];
    (subjects || SUBJ_ORDER).forEach((s) => {
      const need = window.SUBJECTS[s].inTest;
      let pool = window.QUESTIONS.filter((q) => q.subject === s);
      if (s === "read") {
        // для чтения берём тексты целиком; несколько попыток, чтобы набрать ровно need
        const all = [...new Set(pool.map((q) => q.passage))];
        let best = [];
        for (let k = 0; k < 40 && best.length < need; k++) {
          const chosen = [];
          shuffle(all).forEach((g) => { const gs = pool.filter((q) => q.passage === g); if (chosen.length + gs.length <= need) chosen.push(...gs); });
          if (chosen.length > best.length) best = chosen;
        }
        ids.push(...best.map((q) => q.id));
      } else {
        ids.push(...shuffle(pool).slice(0, need).map((q) => q.id));
      }
    });
    return ids;
  }

  function showTestIntro() {
    setBack(showHome);
    const t = L();
    const n = buildTest().length;
    render(`
      <h1>${t.test}</h1>
      <div class="card">${SUBJ_ORDER.map((s) => {
        const have = Math.min(window.QUESTIONS.filter((q) => q.subject === s).length, window.SUBJECTS[s].inTest);
        return `<div class="list-item"><span>${esc(window.SUBJECTS[s][lang()])}</span><span class="muted">${have} / ${window.SUBJECTS[s].inTest}</span></div>`;
      }).join("")}</div>
      <p class="muted">${t.testInfo(n, Math.round((n * TEST_SEC_PER_Q) / 60))}</p>
      <button class="btn" data-act="teststart">${t.start}</button>
      ${backLink()}
    `);
  }

  function startTest(kind) {
    const full = kind === "full";
    const subjects = full ? SUBJ_ORDER.concat(pairSubjects()) : SUBJ_ORDER;
    const ids = buildTest(subjects);
    session = { mode: "test", kind: full ? "full" : "mand", subjects, items: ids.map(newQState), pos: 0,
      deadline: Date.now() + (full ? FULL_SEC : ids.length * TEST_SEC_PER_Q) * 1000, started: Date.now() };
    saveRun();
    stat("test_start", { kind: session.kind });
    showTestQuestion();
    timerId = setInterval(tickTest, 500);
  }

  function resumeFull() {
    const r = loadRun();
    if (!r) return showHome();
    session = { mode: "test", kind: "full", subjects: r.subjects, pos: r.pos || 0, deadline: r.deadline, started: r.started,
      items: r.ids.map((id, i) => ({ id, order: r.o[i].split("").map(Number), picked: r.p[i] })) };
    if (Date.now() >= session.deadline) return finishTest();
    showTestQuestion();
    timerId = setInterval(tickTest, 500);
  }

  function showFullIntro() {
    setBack(showHome);
    const t = L(), st = fullStatus();
    render(`
      <h1>${t.full}</h1>
      <div class="card">${st.rows.map((r) => `<div class="list-item"><span>${esc(window.SUBJECTS[r.s][lang()])}</span>
        <span class="muted">${window.SUBJECTS[r.s].inTest} · ${subjMax(r.s)} ${t.pts}${r.have < r.min ? ` · <span style="color:var(--bad)">${r.have} / ${r.min}</span>` : ""}</span></div>`).join("")}
        <div class="list-item"><b>${t.total}</b><b>120 · 140 ${t.pts}</b></div></div>
      ${st.ready ? `<p class="muted">${t.fullInfo}</p><button class="btn" data-act="fullstart">${t.start}</button>`
        : `<p class="muted">${t.fullNeed(FULL_MIN, st.need)}</p>`}
      ${backLink()}
    `);
  }

  function tickTest() {
    const el = document.getElementById("timer");
    if (!session || session.mode !== "test") return stopTimer();
    const left = Math.ceil((session.deadline - Date.now()) / 1000);
    if (el) { el.textContent = fmtTime(left); el.classList.toggle("low", left <= 60); }
    if (left <= 0) { stopTimer(); finishTest(); }
  }

  function showTestQuestion() {
    const isFull = session.kind === "full";
    setBack(() => confirmBox(isFull ? L().confirmExitFull : L().confirmExit).then((ok) => { if (ok) { stopTimer(); session = null; showHome(); } }));
    const t = L(), st = session.items[session.pos], q = byId[st.id], n = session.items.length;
    render(`
      <div class="topbar"><span>${esc(window.SUBJECTS[q.subject][lang()])} · ${session.pos + 1} ${t.of} ${n}</span>
        <span class="timer" id="timer">${fmtTime(Math.ceil((session.deadline - Date.now()) / 1000))}</span></div>
      <div class="bar"><div style="width:${(100 * session.items.filter((x) => x.picked !== null).length) / n}%"></div></div>
      ${passageHtml(q)}
      <p class="question">${esc(q.q[lang()])}</p>
      ${optionsHtml(st, false, "tpick")}
      <div class="row">
        <button class="btn secondary" data-act="tgo" data-v="${session.pos - 1}" ${session.pos === 0 ? "disabled style='opacity:.4'" : ""}>${t.prev}</button>
        ${session.pos < n - 1 ? `<button class="btn" data-act="tgo" data-v="${session.pos + 1}">${t.next}</button>` : `<button class="btn" data-act="tfinish">${t.finish}</button>`}
      </div>
      <div class="qnav">${session.items.map((x, i) => {
        const s = byId[x.id].subject, sec = isFull && (i === 0 || byId[session.items[i - 1].id].subject !== s) ? `<div class="qsec">${esc(window.SUBJECTS[s][lang()])}</div>` : "";
        return `${sec}<button data-act="tgo" data-v="${i}" class="${x.picked !== null ? "done" : ""} ${i === session.pos ? "cur" : ""}">${i + 1}</button>`;
      }).join("")}</div>
      ${session.pos < n - 1 ? `<button class="btn secondary" data-act="tfinish">${t.finish}</button>` : ""}
    `);
  }

  function testPick(orig) { session.items[session.pos].picked = orig; saveRun(); showTestQuestion(); }
  function testGo(i) { if (i < 0 || i >= session.items.length) return; session.pos = i; saveRun(); showTestQuestion(); }

  function finishTest() {
    stopTimer();
    stat("test_finish", { kind: session.kind });
    const t = L();
    let score = 0;
    session.items.forEach((st) => {
      const ok = st.picked === byId[st.id].answer;
      if (ok) score++;
      const r = progress.q[st.id] || [0, 0]; r[ok ? 0 : 1]++; progress.q[st.id] = r;
    });
    const total = session.items.length;
    const full = session.kind === "full", subjects = session.subjects || SUBJ_ORDER;
    const rows = subjects.map((s) => {
      const its = session.items.filter((st) => byId[st.id].subject === s);
      const ok = its.filter((st) => st.picked === byId[st.id].answer).length;
      return { s, ok, n: its.length, pts: subjPoints(s, ok, its.length), max: subjMax(s) };
    }).filter((r) => r.n);
    const points = rows.reduce((a, r) => a + r.pts, 0);
    const spent = Math.min(Math.round((Date.now() - session.started) / 1000), Math.round((session.deadline - session.started) / 1000));
    if (full) clearRun();
    progress.tests.push(full ? { d: Date.now(), s: score, n: total, k: "full", p: points, sec: spent } : { d: Date.now(), s: score, n: total, sec: spent });
    progress.tests = progress.tests.slice(-15);
    save();
    haptic(score / total >= 0.6 ? "success" : "warning");
    const mistakes = session.items.filter((st) => st.picked !== byId[st.id].answer);
    setBack(showHome);
    render(`
      <h1>${t.score}</h1>
      ${full ? `<p class="big-score">${points} / 140</p><p class="muted">${t.correct}: ${score} / ${total} · ${fmtTime(spent)}</p>`
        : `<p class="big-score">${score} / ${total}</p><p class="muted">${Math.round((100 * score) / total)}% · ${fmtTime(spent)}</p>`}
      <div class="card">${rows.map((r) => `<div class="list-item"><span>${esc(window.SUBJECTS[r.s][lang()])}</span><b>${full ? `${r.pts} / ${r.max} ${t.pts} <span class="muted small">(${r.ok}/${r.n})</span>` : `${r.ok} / ${r.n}`}</b></div>`).join("")}</div>
      ${full ? `<p class="muted small">${t.profNote}</p>` : ""}
      <h2>${t.review}</h2>
      ${mistakes.length ? mistakes.map((st) => {
        const q = byId[st.id];
        return `<div class="review"><p><b>${esc(q.q[lang()])}</b></p>
          <p class="small">${t.yourAnswer}: ${st.picked === null ? t.unanswered : esc(q.options[lang()][st.picked])}</p>
          <p class="small" style="color:var(--ok)">${t.rightAnswer}: ${esc(q.options[lang()][q.answer])}</p>
          <p class="small muted">${esc(q.explain[lang()])}</p></div>`;
      }).join("") : `<p>${t.noMistakes}</p>`}
      <button class="btn" data-act="${full ? "full" : "teststart"}">${t.again}</button>
      ${backLink()}
    `);
    session = null;
  }

  // ---------- Прогресс ----------
  function showProgress() {
    setBack(showHome);
    const t = L();
    const all = myQuestions().map((q) => q.id);
    const a = accuracy(all);
    const weak = [];
    mySubjects().forEach((s) => topicsOf(s).forEach((x) => { const ac = accuracy(x.ids); if (ac && ac.n >= 2 && ac.pct < 60) weak.push({ s, x, ac }); }));
    weak.sort((p, q) => p.ac.pct - q.ac.pct);
    render(`
      <h1>${t.progress}</h1>
      <div class="stat">
        <div class="card"><div class="muted small">${t.answered}</div><div class="n">${Object.keys(progress.q).length} / ${all.length}</div></div>
        <div class="card"><div class="muted small">${t.accuracy}</div><div class="n">${a ? a.pct + "%" : "—"}</div></div>
      </div>
      <div class="card">${mySubjects().map((s) => {
        const sids = window.QUESTIONS.filter((q) => q.subject === s).map((q) => q.id);
        if (!sids.length) return "";
        const ac = accuracy(sids);
        return `<div style="padding:8px 0"><div style="display:flex;justify-content:space-between"><span>${esc(window.SUBJECTS[s][lang()])}</span><b>${ac ? ac.pct + "%" : "—"}</b></div>${ac ? meter(ac.pct) : ""}</div>`;
      }).join("")}</div>
      <h2>${t.weak}</h2>
      ${weak.length ? `<div class="card">${weak.map((w) => `<div class="list-item"><span>${esc(w.x.topic[lang()])}</span><b style="color:var(--bad)">${w.ac.pct}%</b></div>`).join("")}</div>` : `<p class="muted">${t.noWeak}</p>`}
      <h2>${t.tests}</h2>
      ${progress.tests.length ? `<div class="card">${progress.tests.slice().reverse().map((x) => `<div class="list-item"><span>${new Date(x.d).toLocaleDateString(lang() === "kz" ? "kk-KZ" : "ru-RU")}</span><b>${x.k === "full" ? `${t.full}: ${x.p} / 140` : `${x.s} / ${x.n}`}</b></div>`).join("")}</div>` : `<p class="muted">${t.noTests}</p>`}
      ${backLink()}
    `);
  }

  // ---------------- Запуск ----------------
  Promise.all([Store.get("settings"), Store.get("progress")]).then(([s, p]) => {
    if (s) settings = Object.assign(settings, s);
    if (p) progress = Object.assign({ q: {}, tests: [] }, p);
    if (!settings.lang && tg && tg.initDataUnsafe && tg.initDataUnsafe.user && tg.initDataUnsafe.user.language_code === "kk") settings.lang = "kz";
    if (settings.lang && settings.pair) showHome(); else showOnboarding();
  });
})();
