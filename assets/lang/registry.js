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
    if (chosen === "ja") css += h + " body{line-break:strict;overflow-wrap:anywhere}";
    if (chosen === "ko") css += h + " body{word-break:keep-all;overflow-wrap:anywhere}";
    if (css) document.write("<style>" + css + "</style>");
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
        style.textContent = ".language-switch:not(.lang-menu){flex-wrap:wrap}";
        document.head.appendChild(style);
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
