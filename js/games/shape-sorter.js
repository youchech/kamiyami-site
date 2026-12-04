/* Shape Sorter: drag (or tap, then tap) each shape into its matching hole. */
(function () {
  var stage = document.getElementById("play");
  var SH = {
    circle: '<circle cx="50" cy="50" r="42"/>',
    square: '<rect x="10" y="10" width="80" height="80" rx="8"/>',
    triangle: '<path d="M50 8 L94 88 H6 Z" stroke-linejoin="round"/>',
    star: '<path d="M50 6l12.6 27.5 30 3.4-22.4 20.3 6.3 29.6L50 71.8 23.5 86.8l6.3-29.6L7.4 36.9l30-3.4z"/>',
    heart: '<path d="M50 88S8 62 8 34a21 21 0 0 1 42-6 21 21 0 0 1 42 6c0 28-42 54-42 54z"/>',
    rectangle: '<rect x="4" y="24" width="92" height="52" rx="8"/>',
    oval: '<ellipse cx="50" cy="50" rx="44" ry="30"/>',
    diamond: '<path d="M50 4 L94 50 L50 96 L6 50 Z"/>',
    moon: '<path d="M62 8a42 42 0 1 0 30 62A34 34 0 0 1 62 8z"/>',
    hexagon: '<path d="M27 10h46l23 40-23 40H27L4 50z"/>'
  };
  var COL = { circle: "#FF7A6B", square: "#5BB8F5", triangle: "#FFC93C", star: "#FFB020", heart: "#FF5FA2", rectangle: "#2EC4B6", oval: "#8E5BE8", diamond: "#4CBF4C", moon: "#FFD23C", hexagon: "#FF9A2E" };
  var ORDER = ["circle", "square", "triangle", "star", "heart", "rectangle", "oval", "diamond", "moon", "hexagon"];
  var count = 3, spin = false, left, sel = null, list;
  KY.setGuide("juno", 2);
  function svg(k, cls) { return '<svg viewBox="0 0 100 100" class="' + cls + '">' + SH[k] + "</svg>"; }
  stage.innerHTML = '<div class="ss-holes"></div><div class="ss-tray"></div>';
  var holes = stage.querySelector(".ss-holes"), tray = stage.querySelector(".ss-tray");

  KY.game({ id: "shape-sorter", friend: "juno", start: function (L) {
    count = Math.min(10, 2 + Math.ceil(L / 3));
    var poolN = Math.min(10, count + Math.floor(L / 6));
    list = KY.shuffle(ORDER.slice(0, poolN)).slice(0, count);
    if (L <= 3) list = ORDER.slice(0, count);
    spin = L >= 16; start();
  } });
  function fitSize() {
    var W = stage.clientWidth - 52, H = (stage.clientHeight - 120) / 2 - 20, sz = 110;
    for (; sz > 44; sz -= 4) { var cols = Math.max(1, Math.floor((W + 12) / (sz + 12))); if (Math.ceil(list.length / cols) * (sz + 12) <= H) break; }
    stage.style.setProperty("--ss", sz + "px");
  }
  window.addEventListener("resize", function () { if (list) fitSize(); });
  function start() {
    left = list.length; sel = null; fitSize();
    holes.innerHTML = ""; tray.innerHTML = "";
    KY.shuffle(list).forEach(function (k) {
      var h = KY.el("button", { class: "ss-hole", "aria-label": k + " hole" }, svg(k, "h"));
      h.dataset.k = k; h.onclick = function () { if (sel) tryDrop(sel, h); };
      holes.appendChild(h);
    });
    KY.shuffle(list).forEach(function (k) {
      var p = KY.el("button", { class: "ss-piece", "aria-label": k, style: "--c:" + COL[k] + (spin ? ";--r:" + (KY.rand(7) * 45 - 135) + "deg" : "") }, svg(k, "p"));
      p.dataset.k = k;
      KY.drag(p, {
        start: function () { KY.say(k, "juno"); KY.sfx("tap"); },
        end: function (e, moved) {
          if (!moved) { select(p); return; }
          var h = Array.prototype.find.call(holes.children, function (x) { return KY.hit(e, x, 14); });
          if (h) tryDrop(p, h);
        }
      });
      tray.appendChild(p);
    });
    KY.progress(0, list.length);
    KY.line("Put each shape in its home!", "Let's go! Put each shape in its matching home!");
  }
  function select(p) {
    tray.querySelectorAll(".ss-piece").forEach(function (x) { x.classList.remove("sel"); });
    sel = p; p.classList.add("sel");
    KY.line("Where does the <span class=\"hl\">" + p.dataset.k + "</span> go?", "Where does the " + p.dataset.k + " go?");
  }
  function tryDrop(p, h) {
    if (h.classList.contains("full")) return;
    if (p.dataset.k === h.dataset.k) {
      h.classList.add("full"); h.style.setProperty("--c", COL[p.dataset.k]);
      p.remove(); sel = null; KY.sfx("snap");
      var r = h.getBoundingClientRect(); KY.confetti(r.left + r.width / 2, r.top + r.height / 2, 24);
      left--; KY.progress(holes.children.length - left, holes.children.length);
      KY.say(KY.pick(["Yes! ", "Click! ", "Great! "]) + "The " + p.dataset.k + "!", "juno");
      if (!left) setTimeout(function () { KY.win("shape-sorter", { friend: "juno", say: "Let's go! You sorted all the shapes!" }); }, 900);
    } else {
      KY.sfx("oops"); h.classList.remove("shake"); void h.offsetWidth; h.classList.add("shake");
      KY.say("Hmm, that's the " + h.dataset.k + " home. Try another one!", "juno");
    }
  }
  var css = document.createElement("style");
  css.textContent = ".ss-holes{position:absolute;left:12px;right:12px;top:76px;display:flex;flex-wrap:wrap;gap:12px;justify-content:center;background:rgba(255,255,255,.55);border-radius:26px;padding:14px}" +
    ".ss-hole,.ss-piece{border:0;background:none;padding:0;cursor:pointer;width:var(--ss,90px);height:var(--ss,90px);touch-action:none}" +
    ".ss-hole svg *{fill:rgba(43,35,64,.14);stroke:rgba(43,35,64,.45);stroke-width:4;stroke-dasharray:8 6}" +
    ".ss-hole.full svg *{fill:var(--c);stroke:#fff;stroke-dasharray:none;stroke-width:5}" +
    ".ss-hole.full{animation:yay .5s}" +
    ".ss-tray{position:absolute;left:12px;right:12px;bottom:16px;display:flex;flex-wrap:wrap;gap:12px;justify-content:center}" +
    ".ss-piece svg{transform:rotate(var(--r,0deg));filter:drop-shadow(0 5px 0 rgba(0,0,0,.18));overflow:visible}" +
    ".ss-piece svg *{fill:var(--c);stroke:#fff;stroke-width:5}" +
    ".ss-piece.sel svg{animation:bob .8s infinite}.ss-piece.sel svg *{stroke:#2b2340}" +
    "@keyframes bob{50%{transform:translateY(-8px)}}";
  document.head.appendChild(css);
})();
