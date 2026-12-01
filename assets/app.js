(function () {
  "use strict";

  const TABS = ["plan", "collabs", "calendar"];
  const WEEKDAYS = ["日", "一", "二", "三", "四", "五", "六"];
  const SLOT_LABEL = { afternoon: "下午", evening: "晚上" };

  /* ---------- 分頁切換 ---------- */

  const navSpies = [];

  function showTab(name, scrollTarget) {
    TABS.forEach((t) => {
      const on = t === name;
      document.getElementById("panel-" + t).hidden = !on;
      const btn = document.getElementById("tab-" + t);
      btn.setAttribute("aria-selected", on ? "true" : "false");
      btn.tabIndex = on ? 0 : -1;
    });
    navSpies.forEach((fn) => requestAnimationFrame(fn));
    if (scrollTarget) {
      scrollTarget.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }
    // 換分頁時，如果已經往下捲過分頁列，就回到內容開頭
    const main = document.querySelector("main");
    const tabsH = document.querySelector(".tabs").offsetHeight;
    const top = main.getBoundingClientRect().top + window.scrollY - tabsH;
    if (window.scrollY > top) window.scrollTo(0, top);
  }

  function route() {
    const id = decodeURIComponent(location.hash.slice(1));
    if (TABS.includes(id)) return showTab(id);
    const target = id && document.getElementById(id);
    const panel = target && target.closest(".panel");
    if (panel) return showTab(panel.id.replace("panel-", ""), target);
    showTab("plan");
  }

  document.querySelectorAll("[data-tab]").forEach((btn) => {
    btn.addEventListener("click", () => {
      history.replaceState(null, "", "#" + btn.dataset.tab);
      showTab(btn.dataset.tab);
    });
  });

  // 鍵盤左右鍵切換分頁
  document.querySelector(".tabs").addEventListener("keydown", (e) => {
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    const cur = TABS.findIndex((t) => document.getElementById("tab-" + t).tabIndex === 0);
    const next = TABS[(cur + (e.key === "ArrowRight" ? 1 : TABS.length - 1)) % TABS.length];
    const btn = document.getElementById("tab-" + next);
    btn.click();
    btn.focus();
  });

  window.addEventListener("hashchange", route);

  /* ---------- 合作紀錄 ---------- */

  function el(tag, attrs, children) {
    const node = document.createElement(tag);
    Object.entries(attrs || {}).forEach(([k, v]) => {
      if (k === "text") node.textContent = v;
      else node.setAttribute(k, v);
    });
    (children || []).forEach((c) => node.appendChild(c));
    return node;
  }

  function fmtDate(iso) {
    const [y, m, d] = iso.split("-").map(Number);
    const wd = WEEKDAYS[new Date(y, m - 1, d).getDay()];
    return `${y}/${m}/${d}（${wd}）`;
  }

  function renderCollabs() {
    const list = document.getElementById("collab-list");
    const items = [...(window.COLLABS || [])].sort((a, b) => b.date.localeCompare(a.date));
    if (!items.length) {
      list.appendChild(el("p", { class: "empty", text: "還沒有合作紀錄，歡迎成為第一位！" }));
      return [];
    }
    const navItems = [];
    let group = null;
    let groupYm = "";
    items.forEach((c, i) => {
      const ym = c.date.slice(0, 7);
      if (ym !== groupYm) {
        groupYm = ym;
        const [gy, gm] = ym.split("-").map(Number);
        const count = items.filter((x) => x.date.startsWith(ym)).length;
        const title = `${gy} 年 ${gm} 月`;
        group = el("section", { class: "collab-month", id: "m-" + ym }, [
          el("h3", { class: "collab-month-head" }, [
            el("span", { text: title }),
            el("small", { text: `${count} 場` }),
          ]),
        ]);
        list.appendChild(group);
        navItems.push({ node: group, label: `${title}（${count}）`, level: 1 });
      }
      const isTwitch = c.platform === "twitch";
      const watchUrl = isTwitch
        ? "https://www.twitch.tv/videos/" + c.videoId
        : "https://www.youtube.com/watch?v=" + c.videoId;
      const thumb = c.thumbnail || (isTwitch ? "" : `https://i.ytimg.com/vi/${c.videoId}/hqdefault.jpg`);

      const player = el("button", {
        class: "player" + (isTwitch ? " twitch" : ""),
        type: "button",
        "aria-label": "播放：" + c.title,
      });
      if (thumb) player.style.backgroundImage = `url(${thumb})`;
      player.appendChild(el("span", { class: "play", "aria-hidden": "true" }));
      player.addEventListener("click", () => {
        // Twitch 播放器規定要帶上網站網域，直接開檔案（沒有網域）時改成另開分頁
        if (isTwitch && !location.hostname) {
          window.open(watchUrl, "_blank", "noopener");
          return;
        }
        const src = isTwitch
          ? `https://player.twitch.tv/?video=${c.videoId}&parent=${location.hostname}&autoplay=true`
          : `https://www.youtube-nocookie.com/embed/${c.videoId}?autoplay=1&rel=0`;
        const frame = el("iframe", {
          src,
          title: c.title,
          allow:
            "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen",
          allowfullscreen: "",
        });
        player.replaceWith(el("div", { class: "player" }, [frame]));
      });

      const meta = el("div", { class: "meta" }, [
        el("div", { class: "row" }, [
          el("time", { datetime: c.date, text: fmtDate(c.date) }),
          ...(isTwitch ? [el("span", { class: "platform twitch", text: "Twitch" })] : []),
          ...(i === 0 ? [el("span", { class: "new", text: "最新" })] : []),
        ]),
        el("h3", {}, [
          el("a", { href: c.channel, target: "_blank", rel: "noopener", text: c.name }),
        ]),
        el("p", { class: "vtitle", text: c.title }),
        ...(isTwitch
          ? [
              el("p", {
                class: "vnote",
                text: "目前是 Twitch 直播存檔，主播備份到 YouTube 後會換成 YouTube 連結。",
              }),
            ]
          : []),
        el("a", {
          class: "yt",
          href: watchUrl,
          target: "_blank",
          rel: "noopener",
          text: isTwitch ? "到 Twitch 觀看 ↗" : "到 YouTube 觀看 ↗",
        }),
      ]);

      const card = el("article", { class: "collab", id: `c-${c.date}-${c.videoId}` }, [
        player,
        meta,
      ]);
      group.appendChild(card);
      const [, cm, cd] = c.date.split("-").map(Number);
      navItems.push({ node: card, label: `${cm}/${cd} ${c.name}`, level: 2 });
    });
    return navItems;
  }

  /* ---------- 本月聯動月曆 ---------- */

  const PLATFORM_NAME = { youtube: "YouTube", twitch: "Twitch" };

  // 桌機顯示月曆，手機顯示清單（兩種都先畫好，由 CSS 決定顯示哪一個）
  function renderMonthCal() {
    const data = window.COLLAB_CALENDAR;
    const section = document.getElementById("month-cal");
    if (!data || !window.CollabCalendar) return [];
    const { year: y, month: m } = data;
    const events = (data.events || [])
      .filter((ev) => ev.date.startsWith(`${y}-${pad(m)}`))
      .sort((a, b) => a.date.localeCompare(b.date));

    const root = window.CollabCalendar.render(document.getElementById("month-cal-view"), data, {
      logoSrc: null,
    });
    // 網頁上名稱可以點，不能整塊當成一張圖
    root.removeAttribute("role");
    root.removeAttribute("aria-label");

    const list = section.querySelector(".month-cal-list");
    list.before(
      el("div", { class: "month-cal-head" }, [
        el("h2", { text: `${m} 月聯動月曆` }),
        el("p", { text: "時間皆為台灣時間（UTC+8），於各主播頻道開台。" }),
      ])
    );
    if (!events.length) {
      list.appendChild(el("li", { class: "empty", text: "這個月還沒有排定的聯動。" }));
    }
    events.forEach((ev) => {
      const [, , d] = ev.date.split("-").map(Number);
      const wd = WEEKDAYS[new Date(y, m - 1, d).getDay()];
      const platforms = ev.platforms || ["youtube"];
      const name = ev.nameParts ? ev.nameParts.join(ev.tightName ? "" : " ") : ev.name;
      const links = ev.links || {};
      const href = window.CollabCalendar.nameUrl(ev);
      list.appendChild(
        el("li", {}, [
          el("time", { datetime: ev.date, text: `${m}/${d}（${wd}）` }),
          el("span", {
            class: "when",
            text: `${window.CollabCalendar.periodOf(ev)} ${ev.time}`,
          }),
          href
            ? el("a", { class: "who", href, target: "_blank", rel: "noopener", text: name })
            : el("span", { class: "who", text: name }),
          el(
            "span",
            { class: "where" },
            platforms.map((p) =>
              links[p]
                ? el("a", {
                    class: "platform " + p,
                    href: links[p],
                    target: "_blank",
                    rel: "noopener",
                    text: PLATFORM_NAME[p] || p,
                  })
                : el("i", { class: "platform " + p, text: PLATFORM_NAME[p] || p })
            )
          ),
        ])
      );
    });

    section.hidden = false;
    return [{ node: section, label: `${m} 月聯動月曆`, level: 1 }];
  }

  /* ---------- 可約時間 ---------- */

  function pad(n) {
    return String(n).padStart(2, "0");
  }

  // 不可約一律不分原因，畫面上只看得出「這個時段不行」
  function slotState(iso, slot, cfg, isPast) {
    if (isPast) return "past";
    const u = (cfg.unavailable || {})[iso];
    if (u === "all" || (Array.isArray(u) && u.includes(slot))) return "shut";
    return "open";
  }

  const STATE_TEXT = { open: "可以約", shut: "不可約", past: "已過" };

  // updated：最後更新時間的文字，只放在第一個月份的摘要下面
  function renderMonth(ym, cfg, today, updated) {
    const [y, m] = ym.split("-").map(Number);
    const first = new Date(y, m - 1, 1).getDay();
    const days = new Date(y, m, 0).getDate();
    let openSlots = 0;
    let openDays = 0;

    const grid = el("div", { class: "cal-grid", role: "grid" });
    WEEKDAYS.forEach((w, i) =>
      grid.appendChild(el("div", { class: "wk" + (i === 0 || i === 6 ? " we" : ""), text: w }))
    );
    for (let i = 0; i < first; i++) grid.appendChild(el("div", { class: "day blank" }));

    for (let d = 1; d <= days; d++) {
      const iso = `${y}-${pad(m)}-${pad(d)}`;
      const isPast = iso < today;
      const states = ["afternoon", "evening"].map((s) => slotState(iso, s, cfg, isPast));
      const openCount = states.filter((s) => s === "open").length;
      openSlots += openCount;
      if (openCount) openDays++;

      let dayClass = "day";
      if (isPast) dayClass += " past";
      else if (states.every((s) => s === "shut")) dayClass += " closed";
      else dayClass += " has-open";
      if (iso === today) dayClass += " today";

      const wd = (first + d - 1) % 7;
      if (wd === 0 || wd === 6) dayClass += " we";
      const head = el("div", { class: "dnum" }, [
        el("span", { text: String(d) }),
        el("small", { text: WEEKDAYS[wd] }),
      ]);

      const cell = el("div", { class: dayClass, role: "gridcell" }, [head]);
      const note = (cfg.notes || {})[iso];
      if (note) cell.appendChild(el("span", { class: "dtag", text: note }));

      if (isPast) {
        cell.appendChild(el("p", { class: "dnote", text: "已過" }));
      } else if (states.every((s) => s === "shut")) {
        cell.appendChild(el("p", { class: "dnote", text: "不可約" }));
      } else {
        const pills = el("div", { class: "pills" });
        ["afternoon", "evening"].forEach((slot, idx) => {
          const st = states[idx];
          pills.appendChild(
            el("span", {
              class: "pill " + st,
              title: `${m}/${d} ${SLOT_LABEL[slot]}：${STATE_TEXT[st]}`,
              "aria-label": `${SLOT_LABEL[slot]}${STATE_TEXT[st]}`,
              text: SLOT_LABEL[slot],
            })
          );
        });
        cell.appendChild(pills);
      }
      grid.appendChild(cell);
    }

    const total = (7 - ((first + days) % 7)) % 7;
    for (let i = 0; i < total; i++) grid.appendChild(el("div", { class: "day blank" }));

    const summary = openSlots
      ? `還有 ${openDays} 天、共 ${openSlots} 個時段可以約`
      : "這個月的時段都約滿了";

    return el("section", { class: "month" }, [
      el("header", { class: "month-head" }, [
        el("h3", { text: `${y} 年 ${m} 月` }),
        el("div", { class: "month-meta" }, [
          el("p", { class: "summary", text: summary }),
          ...(updated ? [el("p", { class: "updated", text: updated })] : []),
        ]),
      ]),
      grid,
    ]);
  }

  function renderCalendar() {
    const root = document.getElementById("calendar");
    const cfg = window.SCHEDULE || { months: [] };
    const now = new Date();
    const today = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
    const months = (cfg.months || []).filter((ym) => {
      const [y, m] = ym.split("-").map(Number);
      return `${y}-${pad(m)}-${pad(new Date(y, m, 0).getDate())}` >= today;
    });
    // 分頁與標題帶上開放的月份，例如「可約時間 2026-12」或「可約時間 2026-12～2027-01」
    const range = months.length > 1 ? `${months[0]}～${months[months.length - 1]}` : months[0];
    document.querySelectorAll(".js-cal-label").forEach((n) => {
      n.textContent = range ? `可約時間 ${range}` : "可約時間";
    });
    if (!months.length) {
      root.appendChild(
        el("p", { class: "empty", text: "目前還沒有開放下一個月的時段，想約的話直接私訊我吧！" })
      );
      return;
    }
    // 最後更新時間，例如「最後更新：2026/11/27 22:26」
    const updated = cfg.updatedAt ? `最後更新：${cfg.updatedAt.replace(/-/g, "/")}` : "";
    months.forEach((ym, i) =>
      root.appendChild(renderMonth(ym, cfg, today, i === 0 ? updated : ""))
    );
  }

  /* ---------- 企劃頁章節導覽 ---------- */

  const WIDE = window.matchMedia("(min-width: 1000px)");

  // 共用側欄導覽：items = [{ node, label, level }]，level 1 為分組、2 為項目
  function setupSideNav(panelId, items) {
    const panel = document.getElementById(panelId);
    const list = panel.querySelector(".toc ol");
    const details = list.closest("details");
    const box = list.closest(".toc");
    const entries = [];
    // 最後幾項下面內容不夠，捲到底也碰不到判斷線，所以記住使用者點的是哪一項
    let picked = null;

    items.forEach(({ node, label, level }) => {
      const a = el("a", { href: "#" + node.id, text: label });
      const entry = { node, a };
      a.addEventListener("click", (e) => {
        e.preventDefault();
        history.replaceState(null, "", "#" + node.id);
        node.scrollIntoView({ behavior: "smooth", block: "start" });
        if (!WIDE.matches) details.open = false;
        picked = entry;
        spy();
      });
      list.appendChild(el("li", { class: level === 1 ? "toc-part" : "toc-sec" }, [a]));
      entries.push(entry);
    });

    // 使用者自己捲動時，改回依位置判斷
    ["wheel", "touchstart", "keydown"].forEach((t) =>
      window.addEventListener(t, () => (picked = null), { passive: true })
    );

    // 桌機版導覽一直展開，手機版預設收起
    const syncOpen = () => (details.open = WIDE.matches);
    syncOpen();
    WIDE.addEventListener("change", syncOpen);

    // 捲動時標出目前所在的位置
    let ticking = false;
    function spy() {
      ticking = false;
      if (panel.hidden || !entries.length) return;
      const line = document.querySelector(".tabs").offsetHeight + 32;
      let current = entries[0];
      for (const it of entries) {
        if (it.node.getBoundingClientRect().top - line <= 0) current = it;
        else break;
      }
      // 捲到底時，點過的項目優先，沒點過就標最後一項
      const root = document.documentElement;
      if (root.scrollTop + window.innerHeight >= root.scrollHeight - 2) {
        current = picked && entries.indexOf(picked) >= entries.indexOf(current)
          ? picked
          : entries[entries.length - 1];
      }
      entries.forEach((it) => it.a.classList.toggle("active", it === current));
      // 側欄可以捲動時，讓目前項目保持在看得到的位置
      if (WIDE.matches) {
        const r = current.a.getBoundingClientRect();
        const b = box.getBoundingClientRect();
        if (r.top < b.top || r.bottom > b.bottom) {
          box.scrollTop += r.top - b.top - b.height / 2;
        }
      }
    }
    window.addEventListener(
      "scroll",
      () => {
        if (!ticking) {
          ticking = true;
          requestAnimationFrame(spy);
        }
      },
      { passive: true }
    );
    spy();
    return spy;
  }

  function buildPlanToc() {
    const prose = document.querySelector("#panel-plan .prose");
    const items = [];
    let partNo = 0;
    prose.querySelectorAll(":scope > .part, :scope > article").forEach((node) => {
      if (node.classList.contains("part")) {
        partNo++;
        node.id = node.id || "part-" + partNo;
        items.push({ node, label: node.textContent.trim(), level: 1 });
        return;
      }
      const h3 = node.querySelector("h3");
      const no = h3.querySelector(".no");
      node.id = node.id || "s" + (no ? no.textContent.trim() : items.length);
      const label = no
        ? `${no.textContent.trim()}｜${h3.textContent.replace(no.textContent, "").trim()}`
        : h3.textContent.trim();
      items.push({ node, label, level: 2 });
    });
    return setupSideNav("panel-plan", items);
  }

  /* ---------- 其他連結 ---------- */

  document.querySelectorAll("[data-goto]").forEach((a) => {
    a.addEventListener("click", (e) => {
      const target = a.getAttribute("href").slice(1);
      e.preventDefault();
      history.replaceState(null, "", "#" + target);
      route();
    });
  });

  const monthNav = renderMonthCal();
  const collabNav = renderCollabs();
  renderCalendar();
  navSpies.push(buildPlanToc(), setupSideNav("panel-collabs", [...monthNav, ...collabNav]));
  route();
})();
