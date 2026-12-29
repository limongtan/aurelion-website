// Extra languages for the language menu. Set on:true to show one to every visitor.
// While off, it shows only on localhost, or after opening a page with ?preview=langs.
(function () {
  var LANGS = {
    id:  { name: "Bahasa Indonesia", code: "ID",  on: false },
    th:  { name: "ไทย",              code: "TH",  on: false, font: "Noto Sans Thai" },
    fil: { name: "Filipino",         code: "FIL", on: false },
    ja:  { name: "日本語",            code: "日",  on: false, font: "Noto Sans JP" },
    ko:  { name: "한국어",            code: "한",  on: false, font: "Noto Sans KR" }
  };
  var PRESENT = ["en", "ms", "zh-Hans", "zh-Hant"];
  var KEY = "aurelion-language";
  var script = document.currentScript;
  var page = script.getAttribute("data-page") || "";
  var base = script.getAttribute("src").replace(/registry\.js.*$/, "");

  var query = new URLSearchParams(location.search);
  var preview = /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname) || query.get("preview") === "langs";
  try {
    if (query.get("preview") === "langs") sessionStorage.setItem("aurelion-preview", "langs");
    preview = preview || sessionStorage.getItem("aurelion-preview") === "langs";
  } catch (e) {}
  var enabled = Object.keys(LANGS).filter(function (c) { return LANGS[c].on || preview; });

  var asked = query.get("lang"), stored = null;
  try { stored = localStorage.getItem(KEY); } catch (e) {}
  var chosen = enabled.indexOf(asked) >= 0 ? asked
    : PRESENT.indexOf(asked) < 0 && enabled.indexOf(stored) >= 0 ? stored : null;
  if (!page) chosen = null;

  if (chosen) {
    var info = LANGS[chosen];
    var h = 'html[lang="' + chosen + '"]';
    var css = "";
    if (info.font) {
      document.write('<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=' + info.font.replace(/ /g, "+") + ':wght@400;500;600;700&display=swap">');
      css += h + '{--display:Manrope,"' + info.font + '",sans-serif;--body:"DM Sans","' + info.font + '",sans-serif}' +
        h + " *{font-style:normal!important}" + h + " :is(h1,h2,h3,h4){letter-spacing:0!important}";
    }
    if (chosen === "th") css += h + " body{line-height:1.8}" + h + " :is(h1,h2,h3,h4){line-height:1.45!important}";
    if (chosen === "ja") css += h + " body{line-break:strict;overflow-wrap:anywhere}" + h + " :is(h1,h2,h3,h4,.brand-service,.site-header nav a){word-break:auto-phrase}" + h + " .site-header :is(nav a,.brand-service){overflow-wrap:normal}";
    if (chosen === "ko") css += h + " body{word-break:keep-all;overflow-wrap:anywhere}";
    // A longer line under the logo must not push the menu button off a phone.
    css += "@media (max-width:760px){" + h + " .site-header .brand-service{width:min-content;min-width:112px;max-width:112px;font-size:.56rem;line-height:1.3;text-align:center}" + h + " .hero .hero-content{padding-top:130px}}" + h + " .menu-trigger b{white-space:nowrap}" + h + " .menu-trigger{width:auto}";
    // On small tablets longer menu words pushed the menu button off the screen. The menu holds the same links.
    css += "@media (min-width:901px) and (max-width:1020px){" + h + " .site-header .primary-navigation{display:none}" + h + " .site-header .header-actions{margin-left:auto}}";
    // Japanese has no spaces, so that line broke inside a word: keep its 13 signs on one line (110px).
    if (chosen === "ja") css += "@media (max-width:760px){" + h + " .site-header .brand-service{width:auto;max-width:none;font-size:.53rem;letter-spacing:0;white-space:nowrap}}";
    document.write("<style>" + css + "</style>");
    document.write('<script src="' + base + chosen + "." + page + '.js"><\/script>');
  }

  function text() { return chosen && window.AURELION_LANG_TEXT || null; }

  // Translates a string, or every string inside a list or object. Unknown text stays as it is.
  function t(value) {
    var words = text();
    if (!words) return value;
    if (typeof value === "string") return Object.prototype.hasOwnProperty.call(words, value) ? words[value] : value;
    if (Array.isArray(value)) return value.map(t);
    if (value && typeof value === "object") {
      var out = {};
      Object.keys(value).forEach(function (k) { out[k] = t(value[k]); });
      return out;
    }
    return value;
  }

  function addToMenu(menu) {
    enabled.forEach(function (c) {
      var all = menu.querySelectorAll("[data-language]");
      var model = menu.querySelector('[data-language="ms"]') || all[0];
      if (!model || menu.querySelector('[data-language="' + c + '"]')) return;
      var item = model.cloneNode(false);
      item.setAttribute("data-language", c);
      item.setAttribute("lang", c);
      if (item.tagName === "A") {
        item.setAttribute("href", model.getAttribute("href").replace(/lang=[^&#]*/, "lang=" + c));
        item.removeAttribute("aria-current");
      } else item.setAttribute("aria-pressed", "false");
      if (menu.querySelector("[data-language] b")) {
        var short = document.createElement("b");
        short.textContent = LANGS[c].code;
        item.append(short, LANGS[c].name);
      } else {
        item.textContent = LANGS[c].code;
        item.setAttribute("title", LANGS[c].name);
      }
      all[all.length - 1].after(item);
    });
  }

  // A page whose switch is a plain row of buttons has no room for nine: one list instead.
  // It presses the buttons, which stay in the page, so the page's own code works as before.
  function addList(row) {
    var list = document.createElement("select");
    list.className = "lang-select";
    list.setAttribute("aria-label", "Language / Bahasa / 语言");
    var names = { en: "English", ms: "Bahasa Malaysia", "zh-Hans": "简体中文", "zh-Hant": "繁體中文" };
    row.querySelectorAll("[data-language]").forEach(function (b) {
      var c = b.getAttribute("data-language");
      list.add(new Option(LANGS[c] ? LANGS[c].name : names[c] || b.textContent, c));
      b.hidden = true;
    });
    function sync() { list.value = document.documentElement.lang; }
    new MutationObserver(sync).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
    list.addEventListener("change", function () { row.querySelector('[data-language="' + list.value + '"]').click(); });
    row.append(list);
    sync();
  }

  window.AurelionLang = {
    get lang() { return text() ? chosen : null; },
    t: t,
    fmt: function (template, values) {
      return t(template).replace(/\{(\w+)\}/g, function (all, k) { return k in values ? values[k] : all; });
    },
    code: function (c) { return LANGS[c] && LANGS[c].code; },
    // Each page calls this once, after its own dictionaries and before it picks a language.
    ready: function () {
      if (!enabled.length) return;
      document.querySelectorAll(".lang-menu, .language-switch").forEach(addToMenu);
      var all = window.AURELION_TRANSLATIONS;
      if (all && all.en) {
        var style = document.createElement("style");
        style.textContent = ".language-switch button[hidden]{display:none}" +
          ".lang-select{max-width:9.5em;min-height:42px;padding:6px 8px;border:1px solid var(--line,#ffffff2b);border-radius:999px;background:transparent;color:inherit;font:700 .8rem/1 var(--body,sans-serif)}" +
          ".lang-select option{color:#192c37;background:#faf7f0}" +
          "@media (max-width:760px){.lang-select{width:5.6em;max-width:5.6em;text-overflow:ellipsis}.site-header:has(.lang-select) .brand-service{width:min-content;min-width:112px;max-width:112px;font-size:.56rem;line-height:1.3;text-align:center}}" +
          // The list is wider than the buttons were: beside it the links need the menu, or the smaller size, a little longer.
          "@media (min-width:901px) and (max-width:1020px){.site-header:has(.lang-select) .primary-navigation{display:none}.site-header:has(.lang-select) .header-actions{margin-left:auto}}" +
          "@media (min-width:1181px) and (max-width:1280px){.site-header:has(.lang-select){gap:20px}.site-header:has(.lang-select) .primary-navigation{gap:18px}.site-header:has(.lang-select) .primary-navigation a{font-size:.66rem}.site-header:has(.lang-select) .header-actions{gap:8px}.site-header:has(.lang-select) .header-actions>.button{display:none}}";
        document.head.appendChild(style);
        document.querySelectorAll(".language-switch:not(.lang-menu)").forEach(addList);
        if (this.lang) all[chosen] = t(all.en);
      }
      // Going to or from an added language reloads the page, so no text is left behind.
      document.addEventListener("click", function (event) {
        var button = event.target.closest && event.target.closest("button[data-language]");
        if (!button) return;
        var to = button.getAttribute("data-language");
        if (to === chosen || (!chosen && !LANGS[to])) return;
        event.preventDefault();
        event.stopImmediatePropagation();
        try { localStorage.setItem(KEY, to); } catch (e) {}
        var url = new URL(location.href);
        url.searchParams.set("lang", to);
        location.assign(url.href);
      }, true);
    }
  };

  if (chosen) document.addEventListener("DOMContentLoaded", function () {
    document.querySelectorAll("[alt], [aria-label], [title], [placeholder], meta[name=description]").forEach(function (node) {
      if (node.matches("[data-language]")) return;
      ["alt", "aria-label", "title", "placeholder", "content"].forEach(function (name) {
        var value = node.getAttribute(name);
        if (value) node.setAttribute(name, t(value));
      });
    });
  });
})();
