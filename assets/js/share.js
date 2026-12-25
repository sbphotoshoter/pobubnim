/* ПОБУБНИМ — общая обвязка черновиков инструментов.
   Делает две вещи для страниц с атрибутом data-draft-key на <body>:
   1) кнопка «Ссылка на расчёт» — упаковывает черновик из localStorage в адрес
      страницы, чтобы его можно было отправить в чат или открыть на другом
      устройстве. Ничего никуда не отправляется: данные живут в самой ссылке.
   2) подпись под кнопками — вслух говорит, что черновик сохраняется сам.
   Подключать ДО скрипта инструмента: адрес разбирается синхронно, чтобы
   инструмент прочитал уже подставленный черновик. */
(function () {
  var key = document.body.getAttribute("data-draft-key");
  if (!key) return;
  var callsheet = key === "pobubnim-callsheet-v1";

  /* --- тост с кнопкой «Вернуть»: один на все инструменты с черновиком ---
     Показывается в открытом dialog, если он есть: модальное окно живёт в верхнем
     слое, и тост из body остался бы под его подложкой. */
  var toastEl, toastTimer;
  function hideToast() { if (toastEl) toastEl.classList.remove("on"); }
  function toast(text, undo) {
    if (!toastEl) {
      toastEl = document.createElement("div");
      toastEl.className = "pb-toast";
      toastEl.setAttribute("role", "status");
      toastEl.setAttribute("aria-live", "polite");
    }
    (document.querySelector("dialog[open]") || document.body).appendChild(toastEl);
    toastEl.textContent = "";
    var s = document.createElement("span");
    s.textContent = text;
    toastEl.appendChild(s);
    if (undo) {
      var b = document.createElement("button");
      b.type = "button";
      b.textContent = "Вернуть";
      b.addEventListener("click", function () { hideToast(); undo(); });
      toastEl.appendChild(b);
    }
    toastEl.classList.remove("on");
    void toastEl.offsetWidth;                 /* без rAF: в скрытой вкладке он не срабатывает */
    toastEl.classList.add("on");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(hideToast, undo ? 7000 : 3200);
  }
  window.PobubnimToast = toast;

  /* «Очистить» больше не безвозвратно: снимок черновика берём до того, как инструмент
     его сотрёт (перехват на фазе погружения), и возвращаем перезагрузкой страницы.
     Инструмент со своей отменой помечает body атрибутом data-own-undo. */
  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest("#btn-clear");
    if (!b || document.body.hasAttribute("data-own-undo")) return;
    var snap;
    try { snap = localStorage.getItem(key); } catch (er) { snap = null; }
    if (!snap) return;
    setTimeout(function () {
      toast("Черновик очищен", function () {
        try { localStorage.setItem(key, snap); } catch (er) { /* приватный режим */ }
        location.reload();
      });
    }, 0);
  }, true);

  /* ponytail: черновик кладётся в адрес как есть, без сжатия — так разбор
     остаётся синхронным. Потолок 8000 символов (шот-лист на ~40 кадров);
     дальше жать через CompressionStream и переводить приём на async. */
  var LIMIT = 8000;

  function toUrl(json) {
    var b64 = btoa(unescape(encodeURIComponent(json)));
    return b64.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  }

  function fromUrl(s) {
    var b64 = s.replace(/-/g, "+").replace(/_/g, "/");
    while (b64.length % 4) b64 += "=";
    return decodeURIComponent(escape(atob(b64)));
  }

  /* Вызывной: живой снимок, а не сохранение с задержкой в 400 мс. */
  function readDraft() {
    var raw = null;
    try { raw = localStorage.getItem(key); } catch (e) { /* приватный режим */ }
    if (callsheet && window.PobubnimCallsheet) {
      var c = window.PobubnimCallsheet;
      if (raw || typeof c.hasDraft !== "function" || c.hasDraft()) return JSON.stringify(c.snapshot());
    }
    return raw;
  }
  function object(d) { return d && typeof d === "object" && !Array.isArray(d); }
  function validSheet(d) {
    if (!object(d) || (d.v !== undefined && d.v !== 1 && d.v !== 2)) return false;
    var fields = ["proj", "date", "day", "city", "lat", "lng", "tz", "client", "wx", "hosp", "hospaddr", "hosptel", "notes",
      "call", "go", "start", "lunch", "end", "contact", "sentAt"];
    if (fields.some(function (k) { return d[k] != null && typeof d[k] !== "string"; })) return false;
    if (d.noPhones != null && typeof d.noPhones !== "boolean") return false;
    if (d.rev != null && (typeof d.rev !== "number" || !Number.isFinite(d.rev))) return false;
    if (["on", "txt"].some(function (k) { return d[k] != null && !object(d[k]); })) return false;
    if (d.on && Object.values(d.on).some(function (v) { return typeof v !== "boolean"; })) return false;
    if (d.txt && Object.values(d.txt).some(function (v) { return typeof v !== "string"; })) return false;
    if (!fields.concat(["sched", "locs", "crew", "cast", "scenes"]).some(function (k) {
      return Object.prototype.hasOwnProperty.call(d, k);
    })) return false;
    function stringRows(rows) {
      return Array.isArray(rows) && rows.every(function (r) {
        return Array.isArray(r) && r.every(function (v) { return typeof v === "string"; });
      });
    }
    if (d.snap != null && (!object(d.snap) || !stringRows(d.snap.sched) || !stringRows(d.snap.locs) ||
        !object(d.snap.crew) || Object.values(d.snap.crew).some(function (r) {
          return !object(r) || typeof r.at !== "string" || typeof r.role !== "string";
        }))) return false;
    return ["sched", "locs", "crew", "cast", "scenes"].every(function (k) {
      return d[k] == null || (Array.isArray(d[k]) && d[k].every(function (r) {
        return object(r) && Object.keys(r).every(function (n) {
          return n !== "__proto__" && n !== "constructor" && n !== "prototype" &&
            (r[n] == null || typeof r[n] === "string");
        });
      }));
    });
  }

  /* Белый список для клиентской копии. Скрытые блоки, история и статусы
     рассылки не сериализуются. Полный рабочий черновик не меняется. */
  function clientSheet(d) {
    var out = { v: 2, noPhones: true, on: {}, txt: {}, contact: "", rev: d.rev || 0, snap: null, sentAt: "" };
    function fields(src, names) {
      var dst = {};
      names.forEach(function (k) { if (typeof src[k] === "string") dst[k] = src[k]; });
      return dst;
    }
    Object.assign(out, fields(d, ["proj", "date", "day", "city", "lat", "lng", "tz", "client", "wx", "notes"]));
    var on = d.on || {}, txt = d.txt || {};
    ["cast", "scenes", "safety", "qr", "transport", "food", "gear", "comms", "planb", "tomorrow"].forEach(function (k) {
      out.on[k] = !!on[k];
      if (on[k] && typeof txt[k] === "string" && ["transport", "food", "gear", "comms", "planb", "tomorrow"].indexOf(k) >= 0) out.txt[k] = txt[k];
    });
    if (on.safety) Object.assign(out, fields(d, ["hosp", "hospaddr", "hosptel"]));
    function rows(k, names, active) {
      return active && Array.isArray(d[k]) ? d[k].map(function (r) { return fields(r, names); }) : [];
    }
    out.sched = rows("sched", ["t", "what"], true);
    if (d.v !== 2 && !out.sched.length) {
      out.sched = [["call", "Сбор группы"], ["go", "Выезд"], ["start", "Начало съёмки"], ["lunch", "Обед"], ["end", "Конец смены"]]
        .filter(function (r) { return d[r[0]]; }).map(function (r) { return { t: d[r[0]], what: r[1] }; });
    }
    out.locs = rows("locs", ["name", "addr", "time", "how"], true);
    out.crew = rows("crew", ["role", "who", "at"], true);
    out.cast = rows("cast", ["who", "part", "at", "ready"], on.cast);
    out.scenes = rows("scenes", ["what", "where", "note"], on.scenes);
    // Только явно выбранный контакт из группы, не автоматический первый номер.
    var selected = d.contact && Array.isArray(d.crew) ? d.crew.findIndex(function (r) { return r.who === d.contact; }) : -1;
    var allowed = "";
    if (selected >= 0) {
      out.contact = d.contact;
      allowed = d.crew[selected].phone || "";
    }
    // Исключаем также точные повторы скрытых номеров в свободном тексте.
    // Произвольные контакты в тексте пользователь проверяет перед отправкой.
    var hidden = (d.crew || []).concat(d.cast || []).map(function (r) { return r.phone; })
      .filter(function (v) { return typeof v === "string" && v.length >= 7 && v !== allowed; });
    function redact(o) {
      Object.keys(o).forEach(function (k) {
        if (typeof o[k] === "string") hidden.forEach(function (n) { o[k] = o[k].split(n).join("[скрыто]"); });
        else if (o[k] && typeof o[k] === "object") redact(o[k]);
      });
    }
    redact(out);
    if (selected >= 0 && allowed) out.crew[selected].phone = allowed;
    return out;
  }

  function mayReplace(json) {
    var current = readDraft();
    if (!current || current === json) return true;
    return window.confirm("В этом браузере уже есть вызывной лист. Заменить его полученным? Отмена сохранит текущий черновик.");
  }

  /* При отказе адрес очищается, а хранилище не меняется. */
  function importSheetLink(packed) {
    try {
      if (packed.length > LIMIT) throw Error("length");
      var data = JSON.parse(fromUrl(packed));
      if (!validSheet(data)) throw Error("format");
      // Старые клиентские ссылки могли содержать скрытые данные.
      var json = JSON.stringify(data.noPhones ? clientSheet(data) : data);
      if (!mayReplace(json)) return "cancelled";
      localStorage.setItem(key, json);
      if (window.PobubnimCallsheet && typeof window.PobubnimCallsheet.cancelPendingSave === "function") window.PobubnimCallsheet.cancelPendingSave();
      return "applied";
    } catch (e) { return "invalid"; }
    finally { history.replaceState(null, "", location.pathname + location.search); }
  }
  var sheetImportResult = "";

  /* --- приём: черновик из ссылки кладём в хранилище до старта инструмента --- */
  var m = /[#&]s=([A-Za-z0-9_-]+)/.exec(location.hash);
  if (m && callsheet) sheetImportResult = importSheetLink(m[1]);
  else if (m) {
    try {
      var json = fromUrl(m[1]);
      JSON.parse(json);                       // мусор в адресе не пускаем дальше
      localStorage.setItem(key, json);
      history.replaceState(null, "", location.pathname + location.search);
    } catch (e) { /* битая ссылка — открываем инструмент как обычно */ }
  }

  /* ссылку вставили в уже открытую вкладку: браузер меняет только адрес,
     скрипты не перезапускаются — принимаем черновик и перечитываем страницу */
  addEventListener("hashchange", function () {
    var incoming = /[#&]s=([A-Za-z0-9_-]+)/.exec(location.hash);
    if (!incoming) return;
    if (!callsheet) { location.reload(); return; }
    var result = importSheetLink(incoming[1]);
    if (result === "applied") location.reload();
    else toast(result === "cancelled" ? "Текущий черновик сохранён" : "Не удалось открыть ссылку на лист");
  });

  /* --- кнопка и подпись --- */
  document.addEventListener("DOMContentLoaded", function () {
    var bar = document.querySelector(".paper-bar");
    if (!bar) return;

    var btn = document.createElement("button");
    btn.className = "pbtn";
    btn.id = "btn-share";
    btn.type = "button";
    btn.textContent = document.body.getAttribute("data-share-label") || "Ссылка на расчёт";
    bar.appendChild(btn);

    var note = document.createElement("p");
    note.className = "paper-note";
    note.textContent = "Черновик сохраняется в этом браузере сам — вкладку можно закрыть и вернуться позже.";
    bar.insertAdjacentElement("afterend", note);
    if (callsheet && window.PobubnimCallsheet) {
      function labelShare() {
        btn.textContent = window.PobubnimCallsheet.state().noPhones ? "Ссылка для клиента" : "Ссылка на лист";
      }
      labelShare();
      window.PobubnimCallsheet.onChange(labelShare);
      if (sheetImportResult === "cancelled") note.textContent = "Текущий черновик сохранён.";
      else if (sheetImportResult === "invalid") note.textContent = "Не удалось открыть ссылку на лист. Черновик сохранён.";
    }
    /* страница может спрятать подпись стилями (ей тесно) — тогда ответ кнопки уходит в тост */
    function say(text) {
      if (getComputedStyle(note).display === "none") toast(text);
      else note.textContent = text;
    }

    /* --- черновик файлом: перенос между устройствами без предела длины ссылки и запас
       на случай, когда браузер почистили. Файл — тот же черновик, что лежит в хранилище,
       плюс ключи из data-draft-extra (у вызывного листа это логотип). --- */
    var extra = (document.body.getAttribute("data-draft-extra") || "").split(",").filter(Boolean);
    function pack() {
      var raw = readDraft(), more = {};
      if (!raw) return null;
      extra.forEach(function (k) { try { if (localStorage.getItem(k)) more[k] = localStorage.getItem(k); } catch (e) { /* нет доступа */ } });
      return { app: key, saved: new Date().toISOString(), data: JSON.parse(raw), extra: more };
    }
    function apply(obj) {
      if (!obj || obj.app !== key || !obj.data || typeof obj.data !== "object") return false;
      if (callsheet) {
        if (!validSheet(obj.data)) return false;
        var json = JSON.stringify(obj.data), previous = {};
        try {
          // Проверяем резервную копию логотипа до любых записей.
          extra.forEach(function (k) {
            if (!obj.extra || !obj.extra[k]) return;
            var logo = JSON.parse(obj.extra[k]);
            if (logo !== null && (!object(logo) || typeof logo.src !== "string" ||
                !/^data:image\/png;base64,[A-Za-z0-9+/=]+$/.test(logo.src) ||
                !Number.isInteger(logo.w) || !Number.isInteger(logo.h) || logo.w <= 0 || logo.h <= 0)) throw Error("logo");
            previous[k] = localStorage.getItem(k);
          });
          if (!mayReplace(json)) return null;
          // Сначала логотип, затем лист; при ошибке вернём изменённый логотип.
          extra.forEach(function (k) { if (obj.extra && obj.extra[k]) localStorage.setItem(k, obj.extra[k]); });
          localStorage.setItem(key, json);
          if (window.PobubnimCallsheet && typeof window.PobubnimCallsheet.cancelPendingSave === "function") window.PobubnimCallsheet.cancelPendingSave();
          return true;
        } catch (e) {
          Object.keys(previous).forEach(function (k) {
            try { if (previous[k] === null) localStorage.removeItem(k); else localStorage.setItem(k, previous[k]); } catch (er) { /* нет доступа */ }
          });
          return false;
        }
      }
      try {
        localStorage.setItem(key, JSON.stringify(obj.data));
        extra.forEach(function (k) { if (obj.extra && obj.extra[k]) localStorage.setItem(k, obj.extra[k]); });
      } catch (e) { return false; }
      return true;
    }
    var files = document.createElement("p");
    files.className = "draft-files";
    files.innerHTML = '<button type="button" id="btn-file-save">' +
      (callsheet ? "Резервная копия (все данные)" : "Сохранить в файл") + '</button>' +
      '<button type="button" id="btn-file-open">Открыть из файла</button>' +
      '<input type="file" id="f-draft-file" accept=".json,application/json" aria-label="Файл черновика" hidden>';
    note.insertAdjacentElement("afterend", files);
    files.querySelector("#btn-file-save").addEventListener("click", function () {
      var obj = pack();
      if (!obj) { say("Пока нечего сохранять: заполните хотя бы одно поле."); return; }
      var a = document.createElement("a");
      a.href = URL.createObjectURL(new Blob([JSON.stringify(obj, null, 1)], { type: "application/json" }));
      a.download = key.replace(/^pobubnim-/, "").replace(/-v\d+$/, "") + "-" + obj.saved.slice(0, 10) + ".json";
      document.body.appendChild(a); a.click();
      setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
      if (window.pbGoal) window.pbGoal("tool_file");
    });
    var pick = files.querySelector("#f-draft-file");
    files.querySelector("#btn-file-open").addEventListener("click", function () { pick.click(); });
    pick.addEventListener("change", function () {
      var f = pick.files && pick.files[0];
      pick.value = "";
      if (!f) return;
      var rd = new FileReader();
      rd.onload = function () {
        var obj = null;
        try { obj = JSON.parse(rd.result); } catch (e) { obj = null; }
        var result = apply(obj);
        if (result) location.reload();
        else if (result === null) toast("Текущий черновик сохранён");
        else toast(obj && obj.app && obj.app !== key ? "Это файл другого инструмента — откройте его на своей странице"
          : "Не получилось прочитать файл: нужен тот, что сохранён кнопкой «Сохранить в файл»");
      };
      rd.readAsText(f);
    });
    window.PobubnimDraftFile = { pack: pack, apply: apply };

    btn.addEventListener("click", function () {
      var raw = readDraft();
      if (!raw) { say("Пока нечего сохранять: заполните хотя бы одно поле."); return; }
      var client = false;
      if (callsheet) {
        try {
          var draft = JSON.parse(raw);
          if (!validSheet(draft)) throw Error("format");
          client = !!draft.noPhones;
          if (client) raw = JSON.stringify(clientSheet(draft));
          else if (!window.confirm("Рабочая ссылка содержит все данные листа, включая телефоны. Копировать её для группы?")) return;
        } catch (e) { say("Не удалось подготовить ссылку. Черновик сохранён."); return; }
      }
      var packed = toUrl(raw);
      if (packed.length > LIMIT) {
        say("Расчёт слишком большой для ссылки — сохраните его в Word, файл отдаётся целиком.");
        return;
      }
      var url = location.origin + location.pathname + "#s=" + packed;
      var done = function () {
        say(client ? "Клиентская ссылка скопирована. Телефоны группы исключены, кроме явно выбранного контакта."
          : "Ссылка скопирована. Откроется с вашими данными на любом устройстве.");
        if (window.pbGoal) window.pbGoal("tool_share");
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(url).then(done, function () { fallback(url, done); });
      } else {
        fallback(url, done);
      }
    });

    function fallback(url, done) {
      var t = document.createElement("textarea");
      t.value = url;
      t.style.position = "fixed"; t.style.opacity = "0";
      document.body.appendChild(t); t.select();
      try { document.execCommand("copy"); done(); } catch (e) {
        say("Скопируйте ссылку вручную: " + url);
      }
      t.remove();
    }
  });
})();
