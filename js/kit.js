/* KamiYami Kids game kit: voice, sounds, stars, celebration. No tracking, no network calls. */
(function () {
  var KY = (window.KY = {});
  var store = {
    get: function (k, d) { try { var v = localStorage.getItem("ky_" + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
    set: function (k, v) { try { localStorage.setItem("ky_" + k, JSON.stringify(v)); } catch (e) {} }
  };
  KY.store = store;

  KY.FRIENDS = {
    juno: { name: "Juno", kind: "giraffe", color: "#FFC93C", pitch: 1.35, rate: 0.95 },
    bo: { name: "Bo", kind: "hippo", color: "#5BB8F5", pitch: 0.8, rate: 0.85 },
    kiki: { name: "Kiki", kind: "parrot", color: "#FF7A6B", pitch: 1.7, rate: 1.0 },
    tumble: { name: "Tumble", kind: "bear", color: "#D9954A", pitch: 0.95, rate: 0.8 },
    dot: { name: "Dot", kind: "robot", color: "#2EC4B6", pitch: 1.15, rate: 0.9 }
  };
  KY.img = function (id, pose) { return "/img/friends/" + id + "-" + (pose || 1) + ".webp"; };

  /* ---------- helpers ---------- */
  KY.rand = function (n) { return Math.floor(Math.random() * n); };
  KY.pick = function (a) { return a[KY.rand(a.length)]; };
  KY.shuffle = function (a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = KY.rand(i + 1), t = a[i]; a[i] = a[j]; a[j] = t; } return a; };
  KY.wait = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
  KY.el = function (tag, attrs, html) {
    var e = document.createElement(tag);
    if (attrs) for (var k in attrs) { if (k === "style") e.style.cssText = attrs[k]; else if (k.slice(0, 2) === "on") e.addEventListener(k.slice(2), attrs[k]); else e.setAttribute(k, attrs[k]); }
    if (html != null) e.innerHTML = html;
    return e;
  };

  /* ---------- sound on/off ---------- */
  KY.soundOn = store.get("sound", true);
  function paintSound() {
    document.querySelectorAll("[data-sound]").forEach(function (b) {
      b.textContent = KY.soundOn ? "🔊" : "🔇";
      b.setAttribute("aria-label", KY.soundOn ? "Sound is on. Tap to turn off" : "Sound is off. Tap to turn on");
    });
  }
  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest("[data-sound]");
    if (!b) return;
    KY.soundOn = !KY.soundOn; store.set("sound", KY.soundOn); paintSound();
    if (!KY.soundOn && window.speechSynthesis) speechSynthesis.cancel();
    if (KY.soundOn) KY.sfx("ding");
  });

  /* ---------- voice (built into the device, nothing is sent anywhere) ---------- */
  var voice = null;
  function pickVoice() {
    if (!window.speechSynthesis) return;
    var vs = speechSynthesis.getVoices().filter(function (v) { return /^en(-|_|$)/i.test(v.lang); });
    var pref = ["Samantha", "Google US English", "Microsoft Aria", "Microsoft Jenny", "Karen", "Moira", "Tessa", "Google UK English Female"];
    for (var i = 0; i < pref.length && !voice; i++) voice = vs.find(function (v) { return v.name.indexOf(pref[i]) > -1; }) || null;
    if (!voice) voice = vs.find(function (v) { return /en-US/i.test(v.lang); }) || vs[0] || null;
  }
  if (window.speechSynthesis) { pickVoice(); speechSynthesis.onvoiceschanged = pickVoice; }
  KY.say = function (text, who) {
    if (!KY.soundOn || !window.speechSynthesis || !text) return Promise.resolve();
    return new Promise(function (res) {
      try {
        speechSynthesis.cancel();
        var f = KY.FRIENDS[who] || {};
        var u = new SpeechSynthesisUtterance(text);
        if (voice) u.voice = voice;
        u.lang = (voice && voice.lang) || "en-US";
        u.pitch = f.pitch || 1.2; u.rate = f.rate || 0.92;
        var done = false, fin = function () { if (!done) { done = true; res(); } };
        u.onend = fin; u.onerror = fin; setTimeout(fin, 600 + text.length * 90);
        speechSynthesis.speak(u);
      } catch (e) { res(); }
    });
  };

  /* ---------- little synth sounds ---------- */
  var ac = null;
  function ctx() {
    if (!ac) { var C = window.AudioContext || window.webkitAudioContext; if (!C) return null; ac = new C(); }
    if (ac.state === "suspended") ac.resume();
    return ac;
  }
  KY.tone = function (freq, dur, type, vol, when) {
    if (!KY.soundOn) return;
    var c = ctx(); if (!c) return;
    var t = c.currentTime + (when || 0), o = c.createOscillator(), g = c.createGain();
    o.type = type || "sine"; o.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol || 0.25, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + (dur || 0.3));
    o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + (dur || 0.3) + 0.05);
  };
  KY.note = function (freq, dur) { /* soft marimba */
    KY.tone(freq, dur || 0.7, "sine", 0.32); KY.tone(freq * 4, 0.12, "sine", 0.06); KY.tone(freq * 2, 0.35, "triangle", 0.07);
  };
  KY.sfx = function (n) {
    if (!KY.soundOn) return;
    var c = ctx(); if (!c) return;
    if (n === "pop") { var t = c.currentTime, o = c.createOscillator(), g = c.createGain(); o.frequency.setValueAtTime(900, t); o.frequency.exponentialRampToValueAtTime(180, t + 0.12); g.gain.setValueAtTime(0.3, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.14); o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + 0.15); }
    else if (n === "ding") { KY.tone(1046, 0.4, "sine", 0.25); KY.tone(1568, 0.5, "sine", 0.15, 0.08); }
    else if (n === "tap") KY.tone(660, 0.08, "triangle", 0.15);
    else if (n === "oops") { KY.tone(330, 0.18, "triangle", 0.2); KY.tone(262, 0.25, "triangle", 0.2, 0.15); }
    else if (n === "flip") KY.tone(520, 0.1, "triangle", 0.12);
    else if (n === "snap") { KY.tone(880, 0.08, "square", 0.08); KY.tone(1320, 0.12, "sine", 0.15, 0.05); }
    else if (n === "win") [523, 659, 784, 1046, 784, 1046].forEach(function (f, i) { KY.tone(f, 0.25, "triangle", 0.2, i * 0.11); });
  };

  /* ---------- stars (kept only on this device) ---------- */
  KY.addStar = function (game) { var s = store.get("stars", {}); s[game] = (s[game] || 0) + 1; store.set("stars", s); paintStars(); };
  function paintStars() { document.querySelectorAll("[data-stars]").forEach(function (e) { e.textContent = "⭐ " + KY.totalStars(); }); }

  /* ---------- guide friend + speech line ---------- */
  KY.guide = null;
  KY.setGuide = function (id, pose) {
    var g = document.querySelector(".guide");
    if (!g) return;
    g.innerHTML = '<img alt="' + KY.FRIENDS[id].name + '" src="' + KY.img(id, pose || 2) + '">';
    KY.guide = id;
  };
  KY.line = function (html, speak) {
    var s = document.querySelector(".say");
    if (s) { s.innerHTML = html; s.onclick = function () { KY.say(speak || s.textContent, KY.guide); }; }
    var g = document.querySelector(".guide");
    if (g) { g.classList.remove("talk"); void g.offsetWidth; g.classList.add("talk"); }
    return KY.say(speak || (s ? s.textContent : ""), KY.guide);
  };

  /* ---------- progress dots ---------- */
  KY.progress = function (done, total) {
    var p = document.querySelector(".prog"); if (!p) return;
    var h = ""; for (var i = 0; i < total; i++) h += '<i class="' + (i < done ? "on" : "") + '"></i>';
    p.innerHTML = h;
  };

  /* ---------- confetti ---------- */
  KY.confetti = function (x, y, n, colors) {
    var cv = document.createElement("canvas"); cv.className = "confetti"; document.body.appendChild(cv);
    var dpr = Math.min(2, window.devicePixelRatio || 1), W = innerWidth, H = innerHeight;
    cv.width = W * dpr; cv.height = H * dpr; var g = cv.getContext("2d"); g.scale(dpr, dpr);
    colors = colors || ["#FFC93C", "#5BB8F5", "#FF7A6B", "#2EC4B6", "#7B4FD6", "#FF8FC7"];
    x = x == null ? W / 2 : x; y = y == null ? H / 3 : y;
    var ps = []; for (var i = 0; i < (n || 90); i++) { var a = Math.random() * Math.PI * 2, v = 4 + Math.random() * 9; ps.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 6, s: 6 + Math.random() * 8, c: colors[i % colors.length], r: Math.random() * 6, vr: Math.random() - 0.5, round: Math.random() < 0.4 }); }
    var t0 = performance.now();
    (function step(t) {
      g.clearRect(0, 0, W, H);
      ps.forEach(function (p) { p.vy += 0.35; p.vx *= 0.99; p.x += p.vx; p.y += p.vy; p.r += p.vr; g.save(); g.translate(p.x, p.y); g.rotate(p.r); g.fillStyle = p.c; if (p.round) { g.beginPath(); g.arc(0, 0, p.s / 2, 0, 7); g.fill(); } else g.fillRect(-p.s / 2, -p.s / 3, p.s, p.s / 1.6); g.restore(); });
      if (t - t0 < 2200) requestAnimationFrame(step); else cv.remove();
    })(t0);
  };

  /* ---------- stickers (rewards, kept only on this device) ---------- */
  var EMO = "🦁 🐯 🐼 🐨 🐸 🐵 🦊 🐰 🐶 🐱 🐷 🐮 🦄 🐙 🐳 🐬 🦋 🐞 🐢 🦖 🐧 🦉 🐝 🦜 🍎 🍌 🍓 🍉 🍕 🧁 🍩 🍦 🍭 🥕 🌈 ⭐ 🌙 ☀️ 🌸 🌻 🍄 🌵 🚀 🚂 🚗 🚁 ⛵ 🎈 🎁 🎸 🥁 🎨 ⚽ 🪁 🧸 🏰 🎠 👑 💎 🫧".split(" ");
  var CARDS = [["juno", 1], ["bo", 1], ["kiki", 1], ["tumble", 1], ["dot", 1], ["mama-hippo", 1], ["juno", 2], ["bo", 2], ["kiki", 2], ["tumble", 2], ["dot", 2], ["mama-hippo", 2]];
  var PLACES = [["clubhouse", "Clubhouse Tree"], ["pond", "Lily Pond"], ["kitchen", "Kitchen"], ["nook", "Starry Nook"], ["square", "Town Square"], ["bathroom", "Bath Time"], ["meadow", "Meadow"]];
  KY.STICKERS = EMO.map(function (e, i) { return { id: "e" + i, kind: "sticker", emoji: e }; })
    .concat(CARDS.map(function (c) { return { id: "f-" + c[0] + c[1], kind: "card", friend: c[0], pose: c[1], name: c[0] === "mama-hippo" ? "Mama Hippo" : KY.FRIENDS[c[0]].name }; }))
    .concat(PLACES.map(function (p) { return { id: "p-" + p[0], kind: "place", place: p[0], name: p[1] }; }));
  KY.owned = function () { return store.get("stickers", []); };
  KY.giveSticker = function (special) {
    var own = KY.owned(), pool = KY.STICKERS.filter(function (s) { return own.indexOf(s.id) < 0 && (special ? s.kind !== "sticker" : s.kind === "sticker"); });
    if (!pool.length) pool = KY.STICKERS.filter(function (s) { return own.indexOf(s.id) < 0; });
    if (!pool.length) return null;
    var s = KY.pick(pool); own.push(s.id); store.set("stickers", own); return s;
  };
  KY.stickerHTML = function (s) {
    if (s.kind === "sticker") return '<span class="stk">' + s.emoji + "</span>";
    if (s.kind === "card") return '<span class="stk card" style="--c:' + (KY.FRIENDS[s.friend] ? KY.FRIENDS[s.friend].color : "#a9c8f0") + '"><img alt="" src="' + KY.img(s.friend, s.pose) + '"><b>' + s.name + "</b></span>";
    return '<span class="stk place"><img alt="" src="/img/places/' + s.place + '.webp"><b>' + s.name + "</b></span>";
  };

  /* ---------- levels: 30 per game, unlocked one by one ---------- */
  KY.LEVELS = 30;
  KY.prog = function (id) { return store.get("lv_" + id, { open: 1, st: {} }); };
  KY.totalStars = function () {
    var n = 0, s = store.get("stars", {}); for (var k in s) n += s[k];
    try { for (var i = 0; i < localStorage.length; i++) { var key = localStorage.key(i); if (key.indexOf("ky_lv_") === 0) { var p = JSON.parse(localStorage.getItem(key)); for (var l in p.st) n += p.st[l]; } } } catch (e) {}
    return n;
  };
  var G = null; /* current leveled game */
  KY.game = function (cfg) {
    G = cfg; G.total = cfg.total || KY.LEVELS;
    var p = KY.prog(G.id), want = +(new URLSearchParams(location.search).get("level") || 0);
    G.level = want && want <= p.open ? want : Math.min(p.open, G.total);
    paintBar(); G.start(G.level);
  };
  KY.level = function () { return G ? G.level : 0; };
  KY.go = function (L) { if (!G) return; G.level = L; paintBar(); KY.sfx("tap"); G.start(L); };
  function paintBar() {
    var box = document.getElementById("lv"); if (!box || !G) return;
    var p = KY.prog(G.id), L = G.level;
    box.innerHTML = "";
    var prev = KY.el("button", { type: "button", "aria-label": "Previous level" }, "◀"); prev.disabled = L <= 1;
    prev.onclick = function () { if (G.level > 1) KY.go(G.level - 1); };
    var cur = KY.el("button", { type: "button", class: "lvl-cur", "aria-label": "Choose a level" }, (L ? "Level " + L : "Free play") + " <small>of " + G.total + "</small> 🗺️");
    cur.onclick = KY.levelMap;
    var next = KY.el("button", { type: "button", "aria-label": "Next level" }, L < p.open && L < G.total ? "▶" : "🔒"); next.disabled = !(L < p.open && L < G.total);
    next.onclick = function () { if (G.level < p.open) KY.go(G.level + 1); };
    box.appendChild(prev); box.appendChild(cur); box.appendChild(next);
    if (G.free) { var f = KY.el("button", { type: "button", "aria-pressed": L === 0 ? "true" : "false" }, G.free); f.onclick = function () { KY.go(0); }; box.appendChild(f); }
  }
  KY.levelMap = function () {
    var p = KY.prog(G.id), w = overlay();
    var h = '<div class="card wide"><h2>Pick a level</h2><div class="lmap">';
    for (var i = 1; i <= G.total; i++) {
      var open = i <= p.open, st = p.st[i] || 0;
      h += '<button class="lb' + (open ? "" : " locked") + (i === G.level ? " cur" : "") + '" data-l="' + i + '"' + (open ? "" : " disabled") + ">" + (open ? i : "🔒") + "<small>" + (st ? "⭐".repeat(st) : open ? "" : "") + "</small></button>";
    }
    h += '</div><button class="btn white small" data-x>Close</button></div>';
    w.innerHTML = h;
    w.querySelectorAll(".lb").forEach(function (b) { b.onclick = function () { close(); KY.go(+b.dataset.l); }; });
    w.querySelector("[data-x]").onclick = close;
  };
  function overlay() {
    var w = document.querySelector(".win");
    if (!w) { w = KY.el("div", { class: "win", role: "dialog", "aria-modal": "true" }); document.body.appendChild(w); w.addEventListener("click", function (e) { if (e.target === w) close(); }); }
    w.classList.add("on"); return w;
  }
  function close() { var w = document.querySelector(".win"); if (w) w.classList.remove("on"); }

  /* ---------- praise + win screen ---------- */
  var PRAISE = ["Great job!", "Yay! You did it!", "Super star!", "Wow, well done!", "Hooray!", "You're amazing!", "High five!"];
  KY.praise = function () { return KY.pick(PRAISE); };
  KY.win = function (game, opts) {
    opts = opts || {};
    var who = opts.friend || KY.guide || "juno", stars = Math.max(1, Math.min(3, opts.stars || 3)), L = G && G.id === game ? G.level : 0, sticker = null, first = false;
    if (L) {
      var p = KY.prog(game); first = !p.st[L];
      p.st[L] = Math.max(p.st[L] || 0, stars);
      if (L >= p.open && L < G.total) p.open = L + 1;
      store.set("lv_" + game, p);
      if (first) sticker = KY.giveSticker(L % 10 === 0 || L === G.total);
    } else { KY.addStar(game); if (!store.get("free_" + game, 0)) { store.set("free_" + game, 1); sticker = KY.giveSticker(false); } }
    paintStars();
    KY.sfx("win"); KY.confetti(null, null, 140);
    var w = overlay();
    var vid = (window.KY_VIDEOS && KY_VIDEOS[0]) ? "https://www.youtube.com/watch?v=" + KY_VIDEOS[0].id : "https://www.youtube.com/@KamiYamiKids";
    var hasNext = L && L < G.total;
    w.innerHTML = '<div class="card"><img class="dancer" alt="" src="' + KY.img(who, 2) + '"><h2>' + (opts.title || (L ? "Level " + L + " done!" : KY.praise())) + '</h2><div class="st">' + "⭐".repeat(stars) + '<span class="dim">' + "⭐".repeat(3 - stars) + "</span></div>" +
      (sticker ? '<div class="newstk"><p>' + (sticker.kind === "sticker" ? "New sticker!" : "Special card!") + '</p>' + KY.stickerHTML(sticker) + '<a href="/stickers/">See my sticker book →</a></div>' : "") +
      (L === G.total ? '<p class="champ">🏆 You finished all ' + G.total + " levels! Champion!</p>" : "") +
      '<div class="acts">' + (hasNext ? '<button class="btn purple" data-next>▶ Next level ' + (L + 1) + "</button>" : "") +
      '<button class="btn ' + (hasNext ? "white" : "purple") + '" data-again>🔁 Play again</button>' +
      (L ? '<button class="btn white small" data-map>🗺️ Choose a level</button>' : "") +
      '<a class="btn teal small" href="/games/">🎮 More games</a>' +
      '<a class="btn yt small" href="' + vid + '" target="_blank" rel="noopener">▶ Sing a song with ' + (KY.FRIENDS[who] ? KY.FRIENDS[who].name : "the friends") + "</a></div></div>";
    var nb = w.querySelector("[data-next]");
    if (nb) nb.onclick = function () { close(); KY.go(L + 1); };
    w.querySelector("[data-again]").onclick = function () { close(); if (L) KY.go(L); else if (opts.again) opts.again(); };
    var mb = w.querySelector("[data-map]"); if (mb) mb.onclick = KY.levelMap;
    (nb || w.querySelector("[data-again]")).focus();
    if (L) paintBar();
    KY.say(opts.say || KY.praise(), who);
  };

  /* ---------- simple choice buttons (for free-play games) ---------- */
  KY.levels = function (sel, list, cur, onPick) {
    var box = document.querySelector(sel); if (!box) return;
    box.innerHTML = "";
    list.forEach(function (l, i) {
      var b = KY.el("button", { type: "button", "aria-pressed": i === cur ? "true" : "false" }, l);
      b.onclick = function () { box.querySelectorAll("button").forEach(function (x) { x.setAttribute("aria-pressed", "false"); }); b.setAttribute("aria-pressed", "true"); KY.sfx("tap"); onPick(i); };
      box.appendChild(b);
    });
  };

  /* ---------- drag helper (pointer events, works with fingers) ---------- */
  KY.drag = function (el, o) {
    var sx, sy, ox, oy, on = false;
    el.style.touchAction = "none";
    el.addEventListener("pointerdown", function (e) {
      if (o.can && !o.can()) return;
      on = true; el.setPointerCapture(e.pointerId);
      var r = el.getBoundingClientRect(); sx = e.clientX; sy = e.clientY; ox = r.left; oy = r.top;
      el.style.zIndex = 50; el.style.transition = "none";
      if (o.start) o.start(e);
    });
    el.addEventListener("pointermove", function (e) {
      if (!on) return;
      el.style.transform = "translate(" + (e.clientX - sx) + "px," + (e.clientY - sy) + "px) scale(1.08)";
      if (o.move) o.move(e);
    });
    function end(e) {
      if (!on) return; on = false;
      var moved = Math.abs(e.clientX - sx) + Math.abs(e.clientY - sy) > 8;
      el.style.zIndex = ""; el.style.transition = "transform .25s"; el.style.transform = "";
      if (moved) {
        var stop = function (ev) { ev.stopImmediatePropagation(); ev.preventDefault(); };
        el.addEventListener("click", stop, true);
        setTimeout(function () { el.removeEventListener("click", stop, true); }, 50);
      }
      if (o.end) o.end(e, moved);
    }
    el.addEventListener("pointerup", end); el.addEventListener("pointercancel", end);
  };
  KY.hit = function (e, el, pad) {
    var r = el.getBoundingClientRect(); pad = pad || 0;
    return e.clientX > r.left - pad && e.clientX < r.right + pad && e.clientY > r.top - pad && e.clientY < r.bottom + pad;
  };

  /* ---------- video facades: load YouTube only when tapped (privacy-enhanced) ---------- */
  KY.videoCards = function (box, list) {
    if (!box || !list) return;
    box.innerHTML = list.map(function (v) {
      return '<article class="vid"><button class="play" data-id="' + v.id + '" aria-label="Play ' + v.title.replace(/"/g, "") + '" style="background-image:url(https://i.ytimg.com/vi/' + v.id + '/hqdefault.jpg)"></button><div class="meta"><h3>' + v.title + '</h3><a href="https://www.youtube.com/watch?v=' + v.id + '" target="_blank" rel="noopener">Watch on YouTube</a></div></article>';
    }).join("");
    box.addEventListener("click", function (e) {
      var b = e.target.closest(".play"); if (!b) return;
      var f = KY.el("iframe", { src: "https://www.youtube-nocookie.com/embed/" + b.dataset.id + "?autoplay=1&rel=0&modestbranding=1", title: "KamiYami Kids video", allow: "autoplay; encrypted-media; picture-in-picture; fullscreen", allowfullscreen: "" });
      b.replaceWith(f);
    });
  };

  document.addEventListener("DOMContentLoaded", function () { paintSound(); paintStars(); });
  if (document.readyState !== "loading") { paintSound(); paintStars(); }

  if ("serviceWorker" in navigator && location.protocol === "https:") navigator.serviceWorker.register("/sw.js").catch(function () {});
})();
