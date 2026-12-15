/* Aurelion sample pages: one shared 48px bar (Back, Prev, Next, Build one like this).
   Loaded by af-kit.js, demo.js, regional/common.js, future.js and the no-kit fusion pages.
   If this script or sample-list.json fails, the page's own old strip keeps working. */
(function () {
  'use strict';
  if (window.__snLoaded) return; window.__snLoaded = true;
  var d = document, h = d.documentElement, q = new URLSearchParams(location.search);
  var inFrame = false; try { inFrame = window.self !== window.top; } catch (e) { inFrame = true; }
  var embed = q.get('embed') === '1';
  var OLD = '.exh-bar,.demo-bar,.region-topbar';
  var css = d.createElement('style');
  /* inside the showcase viewer (or the finder) the page shows no bar of its own: the viewer has the controls */
  if (inFrame || embed) {
    css.textContent = 'html{--exh:0px!important}' + OLD + '{display:none!important}';
    (d.head || h).appendChild(css); return;
  }
  var T = {
    en: {back: 'Back to showcase', backSh: 'Back', prev: 'Previous design', next: 'Next design', cta: 'Build one like this', ctaSh: 'Build mine', of: '{n} of {total}', bar: 'Design preview', edit: 'Back to my result'},
    ms: {back: 'Kembali ke pameran', backSh: 'Kembali', prev: 'Reka bentuk sebelum', next: 'Reka bentuk seterusnya', cta: 'Bina yang seperti ini', ctaSh: 'Bina saya', of: '{n} daripada {total}', bar: 'Pratonton reka bentuk', edit: 'Kembali ke keputusan saya'},
    zh: {back: '返回作品展', backSh: '返回', prev: '上一个设计', next: '下一个设计', cta: '做一个这样的', ctaSh: '做我的', of: '{n} / {total}', bar: '设计预览', edit: '返回我的结果'}
  };
  var lang = 'en';
  try { var sl = localStorage.getItem('ex-lang'); if (sl && T[sl]) lang = sl; else throw 0; } catch (e) {
    var ql = q.get('l') || (h.lang || '').slice(0, 2); lang = ql === 'zh' ? 'zh' : ql === 'ms' ? 'ms' : 'en';
  }
  var t = T[lang];
  var personal = !!(window.AFK && window.AFK.personal) || ['i', 'g', 'n', 'a'].some(function (k) { return q.get(k); });
  var slug = (location.pathname.split('/').pop() || '').replace(/\.html$/, '');
  var isFusion = /\/fusion\//.test(location.pathname), isImm = /immersive\.html$/.test(location.pathname);
  var world = q.get('world') || '';
  var myId = isImm ? world : slug;
  var ss = function (k) { try { return JSON.parse(sessionStorage.getItem(k)); } catch (e) { return null; } };
  var ret = ss('ex-return'), lst = ss('ex-list');
  var base = location.pathname.replace(/\/(fusion|demos|regional)\/[^/]*$/, '/').replace(/\/immersive\.html$/, '/');
  if (!/\/website\/$/.test(base)) base = '/website/';

  /* styles: classes are prefixed sn- so no page rule can touch them */
  css.textContent =
    'html{--exh:48px!important}' +
    '.sn-bar{box-sizing:border-box;height:48px;z-index:2147483000;display:flex;align-items:center;gap:6px;padding:0 max(10px,env(safe-area-inset-right)) 0 max(10px,env(safe-area-inset-left));background:#0e0e0d;color:#f2f1ed;font:500 13px/1.2 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;letter-spacing:0;text-transform:none;border-bottom:1px solid #2a2a27;position:sticky;top:0;width:100%}' +
    '.sn-fx{position:fixed;left:0;right:0;top:0}' +
    '.sn-bar a,.sn-bar button{box-sizing:border-box;display:inline-flex;align-items:center;justify-content:center;gap:6px;min-height:44px;min-width:44px;padding:0 12px;border:0;border-radius:99px;background:none;color:#f2f1ed;font:inherit;text-decoration:none;white-space:nowrap;cursor:pointer;margin:0}' +
    '.sn-bar a:hover,.sn-bar button:hover{background:#ffffff1f}' +
    '.sn-bar a:focus-visible,.sn-bar button:focus-visible{outline:2px solid #f7a531;outline-offset:-2px}' +
    '.sn-bar [aria-disabled="true"]{opacity:.35;pointer-events:none}' +
    '.sn-prev span,.sn-next span,.sn-back>span:first-child{font-size:22px;line-height:1}' +
    '.sn-mid{flex:1;min-width:0;text-align:center;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:#c8c6bf;font-size:12.5px}' +
    '.sn-bar .sn-cta{background:#f7a531;color:#111;font-weight:700}.sn-bar .sn-cta:hover{background:#ffb84d}' +
    '.sn-bar .sn-wa{background:#25d366;color:#fff;font-weight:700}' +
    '.sn-cta-s{display:none}' +
    '@media(max-width:640px){.sn-bar{gap:2px;padding:0 4px}.sn-bar a,.sn-bar button{padding:0 8px}.sn-bt{display:none}.sn-mid{font-size:12px}.sn-cta-l{display:none}.sn-cta-s{display:inline}}' +
    OLD + '{display:none!important}';
  (d.head || h).appendChild(css);

  var go = function (url) { location.replace(url); };
  var build = function (list) {
    var bar = d.createElement('div'); bar.className = 'sn-bar' + (isFusion ? ' sn-fx' : ''); bar.setAttribute('role', 'navigation'); bar.setAttribute('aria-label', t.bar);
    var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return {'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]; }); };
    var item = null, idx = -1, order = null;
    if (!personal && list) {
      item = list.filter(function (x) { return x.id === myId; })[0] || null;
      if (item) {
        var ids = lst && lst.ids && lst.ids.indexOf(myId) >= 0 ? lst.ids : null;
        order = ids ? ids.map(function (i) { return list.filter(function (x) { return x.id === i; })[0]; }).filter(Boolean)
                    : list;
        idx = order.indexOf(item);
      }
    }
    var backUrl = personal ? '/website/#finder' : (ret && ret.url) ? ret.url : item && item.group === 'collection' ? base + '?category=' + encodeURIComponent(item.category) + '#collection' : base + '#fusion';
    var back = '<a class="sn-back" href="' + esc(backUrl) + '" aria-label="' + esc(personal ? t.edit : t.back) + '"><span aria-hidden="true">←</span><span class="sn-bt">' + esc(personal ? t.edit : t.back) + '</span></a>';
    var mid, nav = '';
    if (order && idx >= 0 && order.length > 1) {
      /* no wrap-around: the arrows grey out at the first and last design */
      var p = order[idx - 1], n = order[idx + 1];
      var arrow = function (cls, it, label, ch) { return it ? '<a class="' + cls + '" href="' + esc(base + it.href) + '" aria-label="' + esc(label) + '" data-id="' + esc(it.id) + '"><span aria-hidden="true">' + ch + '</span></a>' : '<a class="' + cls + '" role="link" aria-disabled="true" aria-label="' + esc(label) + '"><span aria-hidden="true">' + ch + '</span></a>'; };
      nav = arrow('sn-prev', p, t.prev, '‹') + arrow('sn-next', n, t.next, '›');
      mid = '<span class="sn-mid">' + esc(item.name) + ' · ' + esc(t.of.replace('{n}', idx + 1).replace('{total}', order.length)) + '</span>';
    } else mid = '<span class="sn-mid">' + esc(item ? item.name : (d.title || '').split('·')[0].trim()) + '</span>';
    var ctaHref = personal ? ((window.AFK && h.querySelector('.exh-bar .af-wa')) ? h.querySelector('.exh-bar .af-wa').href : '/website/#finder') : '/website/?t=' + encodeURIComponent(myId) + '#finder';
    var cta = '<a class="sn-cta" href="' + esc(ctaHref) + '"><span class="sn-cta-l">' + esc(t.cta) + ' →</span><span class="sn-cta-s">' + esc(t.ctaSh) + '</span></a>';
    bar.innerHTML = back + (nav ? '<span style="display:flex">' + nav + '</span>' : '') + mid + cta;
    bar.addEventListener('click', function (e) {
      var a = e.target.closest('a.sn-prev,a.sn-next'); if (a && a.getAttribute('aria-disabled') === 'true') { e.preventDefault(); return; } if (!a || e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
      e.preventDefault();
      if (ret) { ret.id = a.dataset.id; try { sessionStorage.setItem('ex-return', JSON.stringify(ret)); } catch (x) {} }
      go(a.href);
    });
    var first = d.body.firstChild; d.body.insertBefore(bar, first);
    /* the page's own fixed/sticky headers sit under the bar, not behind it */
    requestAnimationFrame(function () {
      var all = d.querySelectorAll('body *'); var cap = Math.min(all.length, 1500);
      for (var i = 0; i < cap; i++) {
        var el = all[i]; if (el === bar || bar.contains(el)) continue;
        var cs = getComputedStyle(el); if ((cs.position === 'fixed' || cs.position === 'sticky') && cs.top === '0px' && el.offsetHeight < 200 && el.offsetWidth > innerWidth * 0.5) el.style.top = '48px';
      }
    });
  };
  var run = function () {
    if (personal && isFusion) {
      /* finder preview: af-kit's own bar stays (Edit, WhatsApp); only its height and targets change */
      var c2 = d.createElement('style'); c2.textContent = '.exh-bar{display:flex!important;height:48px!important}.exh-bar a{min-height:44px;display:inline-flex;align-items:center}'; d.head.appendChild(c2);
      var k = d.querySelector('.sn-bar'); return;
    }
    fetch(base + 'sample-list.json', {credentials: 'same-origin'}).then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(build, function () { build(null); });
  };
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', run); else run();
})();
