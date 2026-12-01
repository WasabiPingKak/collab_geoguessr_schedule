/**
 * GeoGuessr Vtuber 聯動月曆 renderer（無框架、無相依）
 *
 *   CollabCalendar.render(container, schedule, options?)
 *
 * schedule：見 data/*.json 與 README 的資料格式。
 * options：{ logoSrc, eyebrow, note, fit }
 *   fit: true 時把 1920×1080 等比縮進 container 寬度（網頁嵌入用）；
 *        false（預設）時輸出原尺寸（OBS 瀏覽器來源／截圖用）。
 */
(function (global) {
  'use strict';

  var WEEKDAYS = ['日', '一', '二', '三', '四', '五', '六'];
  var MONTH_EN = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];

  var ICONS = {
    twitch: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#FFFFFF" d="M11.571 4.714h1.715v5.143H11.57zm4.715 0H18v5.143h-1.714zM6 0L1.714 4.286v15.428h5.143V24l4.286-4.286h3.428L22.286 12V0zm14.571 11.143l-3.428 3.428h-3.429l-3 3v-3H6.857V1.714h13.714z"/></svg>',
    youtube: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#FFFFFF" d="M8 4.5v15l12-7.5z"/></svg>'
  };
  var PLATFORM_LABEL = { twitch: 'Twitch', youtube: 'YouTube' };
  var BADGE_ORDER = ['youtube', 'twitch'];

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  /** 「午／晚」前綴：有 period 就用，否則依小時推算（12–17 午，18 起晚，其餘早）。 */
  function periodOf(ev) {
    if (ev.period) return ev.period;
    var h = parseInt(String(ev.time).split(':')[0], 10);
    if (h >= 18) return '晚';
    if (h >= 12) return '午';
    return '早';
  }

  /**
   * 依文字系統把名稱切段：拉丁字母、漢字、假名各自成段；
   * 空白與 • . _ - 等中性符號跟著前一段。回傳 { parts, tight }，
   * tight 表示原字串段與段之間沒有空白（例：千眠Somi Ch.）。
   */
  function splitName(name) {
    function script(ch) {
      if (/[぀-ヿㇰ-ㇿ]/.test(ch)) return 'kana';
      if (/[㐀-鿿豈-﫿]/.test(ch)) return 'han';
      if (/[A-Za-z0-9À-ɏ]/.test(ch)) return 'latin';
      return null; // 中性
    }
    var parts = [], cur = '', curScript = null, sawSpaceAtBreak = false, breaks = 0;
    for (var i = 0; i < name.length; i++) {
      var ch = name[i], s = script(ch);
      if (s && curScript && s !== curScript) {
        if (/\s$/.test(cur)) sawSpaceAtBreak = true;
        parts.push(cur.trim()); cur = ''; breaks++;
      }
      if (s) curScript = s;
      cur += ch;
    }
    if (cur.trim()) parts.push(cur.trim());
    return { parts: parts, tight: breaks > 0 && !sawSpaceAtBreak };
  }

  /** 名稱連結：有 YouTube 頻道優先，其次 Twitch，再其次 url。 */
  function nameUrl(ev) {
    var links = ev.links || {};
    return links.youtube || links.twitch || ev.url || '';
  }

  function renderName(ev) {
    var info = ev.nameParts ? { parts: ev.nameParts, tight: !!ev.tightName } : splitName(ev.name);
    var href = nameUrl(ev);
    var node = el(href ? 'a' : 'div', 'cc-name' + (info.tight ? ' is-tight' : ''));
    if (href) { node.href = href; node.target = '_blank'; node.rel = 'noopener'; }
    info.parts.forEach(function (p) { node.appendChild(el('span', null, p)); });
    return node;
  }

  /** 平台記號：只有 YouTube 時不標；有 Twitch 才標，雙開時兩個都標。 */
  function badgePlatforms(ev) {
    var p = ev.platforms || ['youtube'];
    if (p.length === 1 && p[0] === 'youtube') return [];
    return BADGE_ORDER.filter(function (k) { return p.indexOf(k) !== -1; });
  }

  /** 平台記號；links 有該平台的頻道網址時，記號可以點過去。 */
  function renderBadge(platform, href) {
    var b = el(href ? 'a' : 'span', 'cc-badge cc-badge--' + platform);
    b.innerHTML = ICONS[platform];
    if (href) {
      b.href = href; b.target = '_blank'; b.rel = 'noopener';
      b.setAttribute('aria-label', '到 ' + PLATFORM_LABEL[platform] + ' 頻道');
    } else {
      b.setAttribute('role', 'img');
      b.setAttribute('aria-label', PLATFORM_LABEL[platform] + ' 直播');
    }
    return b;
  }

  function renderBadges(platforms, links) {
    links = links || {};
    var wrap = el('div', 'cc-badges' + (platforms.length > 1 ? ' is-multi' : ''));
    platforms.forEach(function (p) { wrap.appendChild(renderBadge(p, links[p])); });
    return wrap;
  }

  function renderDay(day, ev, weekend) {
    if (!ev) {
      var d = el('div', 'cc-day' + (weekend ? ' cc-weekend' : ''));
      d.appendChild(el('span', 'cc-date', String(day)));
      return d;
    }
    var cell = el('div', 'cc-day cc-event');
    var top = el('div', 'cc-event-top');
    top.appendChild(el('span', 'cc-date', String(day)));
    top.appendChild(el('span', 'cc-time', periodOf(ev) + ' ' + ev.time));
    cell.appendChild(top);

    var name = renderName(ev);
    var platforms = badgePlatforms(ev);
    if (platforms.length) {
      var bottom = el('div', 'cc-event-bottom');
      bottom.appendChild(name);
      bottom.appendChild(renderBadges(platforms, ev.links));
      cell.appendChild(bottom);
    } else {
      cell.appendChild(name);
    }
    return cell;
  }

  function renderLegend(events, asRow) {
    var lg = el('div', 'cc-legend' + (asRow ? ' is-row' : ''));
    lg.appendChild(el('div', 'cc-legend-item', '於各主播頻道開台'));
    var hasTwitchOnly = false, hasMulti = false;
    events.forEach(function (ev) {
      var p = badgePlatforms(ev);
      if (p.length === 1 && p[0] === 'twitch') hasTwitchOnly = true;
      if (p.length > 1) hasMulti = true;
    });
    if (hasTwitchOnly) {
      var t = el('div', 'cc-legend-item');
      t.appendChild(renderBadges(['twitch']));
      t.appendChild(el('span', null, '為 Twitch 直播'));
      lg.appendChild(t);
    }
    if (hasMulti) {
      var m = el('div', 'cc-legend-item');
      m.appendChild(renderBadges(['youtube', 'twitch']));
      m.appendChild(el('span', null, '為雙平台同播'));
      lg.appendChild(m);
    }
    return lg;
  }

  function render(container, schedule, options) {
    options = options || {};
    var y = schedule.year, m = schedule.month; // month: 1–12
    var events = schedule.events || [];
    var byDay = {};
    events.forEach(function (ev) {
      var parts = ev.date.split('-').map(Number);
      if (parts[0] === y && parts[1] === m) byDay[parts[2]] = ev;
    });

    var offset = new Date(y, m - 1, 1).getDay();          // 0 = 星期日
    var days = new Date(y, m, 0).getDate();
    var rows = Math.ceil((offset + days) / 7);
    var trailing = rows * 7 - offset - days;

    var root = el('div', 'cc-root' + (rows === 6 ? ' is-6rows' : ''));
    root.style.setProperty('--cc-rows', rows);
    root.setAttribute('role', 'img');
    root.setAttribute('aria-label', y + ' 年 ' + m + ' 月聯動月曆');

    // 標題列
    var header = el('div', 'cc-header');
    var brand = el('div', 'cc-brand');
    if (options.logoSrc !== null) {
      var img = el('img', 'cc-logo');
      img.src = options.logoSrc || 'assets/logo.png';
      img.alt = '聯動企劃標誌';
      brand.appendChild(img);
    }
    var titles = el('div', 'cc-titles');
    titles.appendChild(el('span', 'cc-eyebrow', options.eyebrow || 'GeoGuessr Vtuber 聯動企劃'));
    titles.appendChild(el('h1', 'cc-title', m + ' 月聯動月曆'));
    brand.appendChild(titles);
    var meta = el('div', 'cc-meta');
    meta.appendChild(el('span', 'cc-month', MONTH_EN[m - 1] + ' ' + y));
    meta.appendChild(el('span', 'cc-note', options.note || '時間皆為台灣時間（UTC+8）'));
    header.appendChild(brand);
    header.appendChild(meta);
    root.appendChild(header);

    // 星期列
    var wd = el('div', 'cc-weekdays');
    WEEKDAYS.forEach(function (w, i) {
      wd.appendChild(el('div', i === 0 || i === 6 ? 'cc-weekend' : null, w));
    });
    root.appendChild(wd);

    // 日期格：圖例放在月底空格（≥2 格），不夠就放月初空格，再不夠就放到標題列
    var grid = el('div', 'cc-grid');
    var legendPlaced = false;
    var legendInLeading = trailing < 2 && offset >= 2;

    if (legendInLeading) {
      var lead = renderLegend(events, offset >= 4);
      lead.style.gridColumn = 'span ' + offset;
      grid.appendChild(lead);
      legendPlaced = true;
    } else {
      for (var i = 0; i < offset; i++) grid.appendChild(el('div', 'cc-blank'));
    }
    for (var d = 1; d <= days; d++) {
      var dow = (offset + d - 1) % 7;
      grid.appendChild(renderDay(d, byDay[d], dow === 0 || dow === 6));
    }
    if (!legendPlaced && trailing >= 2) {
      var tail = renderLegend(events, trailing >= 4);
      tail.style.gridColumn = 'span ' + trailing;
      grid.appendChild(tail);
      legendPlaced = true;
    }
    if (!legendPlaced) meta.appendChild(renderLegend(events, true));
    root.appendChild(grid);

    container.innerHTML = '';
    if (options.fit) {
      var stage = el('div', 'cc-stage');
      stage.appendChild(root);
      container.appendChild(stage);
      var resize = function () { root.style.transform = 'scale(' + stage.clientWidth / 1920 + ')'; };
      resize();
      if (global.ResizeObserver) new ResizeObserver(resize).observe(stage);
    } else {
      container.appendChild(root);
    }
    return root;
  }

  var api = { render: render, splitName: splitName, periodOf: periodOf, nameUrl: nameUrl };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  global.CollabCalendar = api;
})(typeof window !== 'undefined' ? window : globalThis);
