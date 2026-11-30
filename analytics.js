// Статистика: Яндекс Метрика, счётчик 114786019 (metrika.yandex.ru/dashboard?id=114786019).
// Цели (создать в Метрике: Настройки → Цели → «JavaScript-событие», идентификатор как ниже):
//   app_open     — открыл тренажёр
//   answer       — решил задание (практика / по темам)
//   test_start   — начал пробник (обязательный или полный)
//   test_finish  — закончил пробник
//   purchase     — покупка (вызвать ENTStats.purchase(сумма) после оплаты Telegram Stars)
(function () {
  "use strict";
  var METRIKA_ID = 114786019;

  var on = METRIKA_ID > 0;
  if (on) {
    (function (m, e, t, r, i, k, a) {
      m[i] = m[i] || function () { (m[i].a = m[i].a || []).push(arguments); };
      m[i].l = 1 * new Date();
      k = e.createElement(t); a = e.getElementsByTagName(t)[0];
      k.async = 1; k.src = r; a.parentNode.insertBefore(k, a);
    })(window, document, "script", "https://mc.yandex.ru/metrika/tag.js", "ym");
    window.ym(METRIKA_ID, "init", { clickmap: true, trackLinks: true, accurateTrackBounce: true });
    try {
      var tg = window.Telegram && window.Telegram.WebApp;
      var u = tg && tg.initDataUnsafe && tg.initDataUnsafe.user;
      // Telegram ID — чтобы один человек на разных устройствах считался одним пользователем.
      if (u && u.id) {
        window.ym(METRIKA_ID, "setUserID", String(u.id));
        window.ym(METRIKA_ID, "userParams", { UserID: String(u.id), lang: u.language_code || "", tg: 1 });
      }
    } catch (e) {}
  }

  function goal(name, params) {
    if (!on) return;
    try { window.ym(METRIKA_ID, "reachGoal", name, params || {}); } catch (e) {}
  }

  window.ENTStats = {
    goal: goal,
    purchase: function (amount, item) {
      goal("purchase", { order_price: amount || 0, currency: "XTR", item: item || "" });
    }
  };
  goal("app_open");
})();
