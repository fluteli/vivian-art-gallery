(function () {
  "use strict";
  var artworks = window.ARTWORKS || [];
  var MEDIUMS = ["全部", "油畫", "素描", "色鉛筆", "代針筆"];
  var ROOM_INFO = {
    "油畫": { cover: "oil.15", desc: "濃烈的色彩與光影，星空、風景與故事都在這裡。" },
    "素描": { cover: "sketch.18", desc: "黑白之間的凝視，人物神情一筆一筆浮現。" },
    "色鉛筆": { cover: "color-pencil.5", desc: "柔和細膩的色彩，像午後的光落在紙上。" },
    "代針筆": { cover: "technical-pen.3", desc: "俐落的線條，勾勒小動物與想像的世界。" }
  };

  var state = { medium: "全部", tag: "全部主題", query: "", sort: "new" };
  var visible = [];

  function $(id) { return document.getElementById(id); }
  function countBy(key) {
    var m = {};
    artworks.forEach(function (a) { m[a[key]] = (m[a[key]] || 0) + 1; });
    return m;
  }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  /* hero stats */
  var mediumCount = countBy("medium");
  $("hero-count").textContent = artworks.length;
  $("hero-stats").innerHTML =
    "<div><dt>全部作品</dt><dd>" + artworks.length + "</dd></div>" +
    MEDIUMS.slice(1).map(function (m) {
      return "<div><dt>" + m + "</dt><dd>" + (mediumCount[m] || 0) + "</dd></div>";
    }).join("");

  /* rooms */
  $("room-grid").innerHTML = MEDIUMS.slice(1).map(function (m) {
    var cover = artworks.filter(function (a) { return a.id === ROOM_INFO[m].cover; })[0] ||
      artworks.filter(function (a) { return a.medium === m; })[0];
    return '<button class="room" type="button" data-room="' + m + '">' +
      '<img src="' + esc(cover.image) + '" alt="' + m + '代表作《' + esc(cover.title) + '》" loading="lazy">' +
      '<span class="room-body"><h3>' + m + ' <span class="room-count">' + (mediumCount[m] || 0) + ' 件</span></h3>' +
      "<p>" + ROOM_INFO[m].desc + "</p></span></button>";
  }).join("");

  /* chips */
  function chip(label, active, attr) {
    return '<button type="button" class="chip' + (active ? " active" : "") + '" ' +
      attr + '="' + esc(label) + '">' + esc(label) + "</button>";
  }
  function renderChips() {
    $("medium-chips").innerHTML = MEDIUMS.map(function (m) {
      var label = m === "全部" ? "全部 " + artworks.length : m + " " + (mediumCount[m] || 0);
      return '<button type="button" class="chip' + (state.medium === m ? " active" : "") +
        '" data-medium="' + m + '">' + label + "</button>";
    }).join("");
    var tags = {};
    artworks.forEach(function (a) { (a.tags || []).forEach(function (t) { tags[t] = (tags[t] || 0) + 1; }); });
    var tagList = ["全部主題"].concat(Object.keys(tags).sort(function (a, b) { return tags[b] - tags[a]; }));
    $("tag-chips").innerHTML = tagList.map(function (t) {
      return chip(t, state.tag === t, "data-tag");
    }).join("");
  }

  /* gallery */
  function applyFilters() {
    var q = state.query.trim().toLowerCase();
    visible = artworks.filter(function (a) {
      if (state.medium !== "全部" && a.medium !== state.medium) return false;
      if (state.tag !== "全部主題" && (a.tags || []).indexOf(state.tag) < 0) return false;
      if (q) {
        var hay = (a.title + " " + a.medium + " " + (a.tags || []).join(" ") + " " + (a.year || "")).toLowerCase();
        if (hay.indexOf(q) < 0) return false;
      }
      return true;
    });
    visible.sort(function (a, b) {
      if (state.sort === "old") return (a.date || "").localeCompare(b.date || "");
      if (state.sort === "title") return a.title.localeCompare(b.title, "zh-Hant");
      // Default ("newest first"): newly added works (pinned) always lead the
      // gallery on the home page, newest addition first, then by artwork date.
      var pa = a.pinned ? 1 : 0, pb = b.pinned ? 1 : 0;
      if (pa !== pb) return pb - pa;
      if (pa && pb) return (b.addedAt || "").localeCompare(a.addedAt || "");
      return (b.date || "").localeCompare(a.date || "");
    });
    $("masonry").innerHTML = visible.map(function (a, i) {
      return '<button class="art-card" type="button" data-index="' + i + '" ' +
        'aria-label="放大欣賞《' + esc(a.title) + '》">' +
        '<span class="thumb"><img src="' + esc(a.image) + '" alt="' + esc(a.medium) +
        "作品《" + esc(a.title) + '》" loading="lazy"></span>' +
        '<span class="art-meta"><span class="art-badge badge-' + esc(a.mediumSlug) + '">' + esc(a.medium) + "</span>" +
        (a.pinned ? '<span class="art-badge badge-new">新作</span>' : "") +
        "<h3>《" + esc(a.title) + "》</h3>" +
        "<p>" + esc(a.date || "") + ((a.tags && a.tags.length) ? "・" + esc(a.tags.join("、")) : "") + "</p>" +
        "</span></button>";
    }).join("");
    $("empty").hidden = visible.length > 0;
    $("result-count").textContent = visible.length === artworks.length
      ? "共 " + artworks.length + " 件作品，點任一幅畫可以放大欣賞"
      : "找到 " + visible.length + " 件作品（全部 " + artworks.length + " 件）";
  }

  function setMedium(m, scroll) {
    state.medium = m;
    renderChips();
    applyFilters();
    if (scroll) $("gallery").scrollIntoView({ behavior: "smooth" });
  }

  document.addEventListener("click", function (e) {
    var t = e.target.closest("[data-medium],[data-tag],[data-room],[data-nav-medium],.art-card");
    if (!t) return;
    if (t.hasAttribute("data-medium")) setMedium(t.getAttribute("data-medium"), false);
    else if (t.hasAttribute("data-tag")) { state.tag = t.getAttribute("data-tag"); renderChips(); applyFilters(); }
    else if (t.hasAttribute("data-room")) setMedium(t.getAttribute("data-room"), true);
    else if (t.hasAttribute("data-nav-medium")) setMedium(t.getAttribute("data-nav-medium"), false);
    else if (t.classList.contains("art-card")) openLightbox(parseInt(t.getAttribute("data-index"), 10), visible);
  });

  $("search-input").addEventListener("input", function (e) {
    state.query = e.target.value;
    applyFilters();
  });
  $("sort-select").addEventListener("change", function (e) {
    state.sort = e.target.value;
    applyFilters();
  });
  $("random-btn").addEventListener("click", function () {
    var i = Math.floor(Math.random() * artworks.length);
    openLightbox(i, artworks);
  });

  /* timeline */
  var yearCount = countBy("year");
  $("timeline").innerHTML = Object.keys(yearCount).filter(Boolean).sort().map(function (y) {
    var mediums = {};
    artworks.forEach(function (a) { if (String(a.year) === y) mediums[a.medium] = true; });
    return '<div class="timeline-item"><div class="yr">' + y + "</div><p>" +
      yearCount[y] + " 件作品<br>" + Object.keys(mediums).join("・") + "</p></div>";
  }).join("");

  /* lightbox */
  var lbList = [], lbIndex = 0, lastFocus = null;
  function openLightbox(i, list) {
    lbList = list; lbIndex = i; lastFocus = document.activeElement;
    showLightbox();
    $("lightbox").hidden = false;
    document.body.style.overflow = "hidden";
    $("lb-close").focus();
  }
  function showLightbox() {
    var a = lbList[lbIndex];
    if (!a) return;
    var img = $("lb-img");
    img.src = a.image;
    img.alt = a.medium + "作品《" + a.title + "》";
    $("lb-title").textContent = "《" + a.title + "》";
    $("lb-meta").textContent = a.medium + (a.date ? "・" + a.date : "") + "・桂芬 Vivian";
    $("lb-tags").innerHTML = (a.tags || []).map(function (t) {
      return "<span>" + esc(t) + "</span>";
    }).join("");
    $("lb-counter").textContent = (lbIndex + 1) + " / " + lbList.length;
  }
  function step(d) {
    lbIndex = (lbIndex + d + lbList.length) % lbList.length;
    showLightbox();
  }
  function closeLightbox() {
    $("lightbox").hidden = true;
    document.body.style.overflow = "";
    if (lastFocus) lastFocus.focus();
  }
  $("lb-close").addEventListener("click", closeLightbox);
  $("lb-prev").addEventListener("click", function () { step(-1); });
  $("lb-next").addEventListener("click", function () { step(1); });
  $("lightbox").addEventListener("click", function (e) {
    if (e.target === this) closeLightbox();
  });
  document.addEventListener("keydown", function (e) {
    if ($("lightbox").hidden) return;
    if (e.key === "Escape") closeLightbox();
    else if (e.key === "ArrowLeft") step(-1);
    else if (e.key === "ArrowRight") step(1);
  });
  var touchX = null;
  $("lightbox").addEventListener("touchstart", function (e) { touchX = e.touches[0].clientX; }, { passive: true });
  $("lightbox").addEventListener("touchend", function (e) {
    if (touchX === null) return;
    var dx = e.changedTouches[0].clientX - touchX;
    if (Math.abs(dx) > 48) step(dx < 0 ? 1 : -1);
    touchX = null;
  }, { passive: true });

  $("year").textContent = new Date().getFullYear();
  renderChips();
  applyFilters();
})();
