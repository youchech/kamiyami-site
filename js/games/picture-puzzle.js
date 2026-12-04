/* Picture Puzzle: swap the pieces until the KamiYami Land picture is whole again. */
(function () {
  var stage = document.getElementById("play");
  var PICS = [["clubhouse", "the Clubhouse Tree", "juno"], ["pond", "the Lily Pond", "kiki"], ["kitchen", "the Kitchen", "bo"], ["nook", "the Starry Nook", "tumble"], ["square", "the Town Square", "dot"], ["bathroom", "Bath Time", "bo"], ["meadow", "the Meadow", "juno"]];
  var n = 2, pic, cells, sel = null, moves, picIdx = KY.rand(PICS.length);
  KY.setGuide("juno", 2);
  stage.innerHTML = '<div class="pz-wrap"><div class="pz-board"></div><div class="pz-btns"><button class="pz-peek btn small white" type="button">👀 Peek</button><button class="pz-new btn small white" type="button">🖼️ New picture</button></div></div>';
  var board = stage.querySelector(".pz-board"), peek = stage.querySelector(".pz-peek");
  stage.querySelector(".pz-new").onclick = function () { picIdx++; KY.sfx("tap"); start(); };
  peek.addEventListener("pointerdown", function () { board.classList.add("peek"); });
  ["pointerup", "pointerleave", "pointercancel"].forEach(function (ev) { peek.addEventListener(ev, function () { board.classList.remove("peek"); }); });

  function size() {
    var W = stage.clientWidth - 24, H = stage.clientHeight - 150, s = Math.min(W, H * 4 / 3, 760);
    board.style.width = s + "px"; board.style.height = s * 3 / 4 + "px";
  }
  window.addEventListener("resize", size);
  function start() {
    pic = PICS[picIdx % PICS.length]; sel = null; moves = 0;
    var url = "/img/puzzles/" + pic[0] + ".webp";
    board.style.setProperty("--img", "url(" + url + ")");
    board.style.gridTemplateColumns = "repeat(" + n + ",1fr)";
    var order;
    do { order = KY.shuffle([...Array(n * n).keys()]); } while (order.every(function (v, i) { return v === i; }) || order.filter(function (v, i) { return v === i; }).length > n * n / 3);
    board.innerHTML = ""; cells = [];
    order.forEach(function (piece, pos) {
      var c = KY.el("button", { class: "pz-p", "aria-label": "Puzzle piece" });
      c.dataset.piece = piece; paint(c); cells.push(c); board.appendChild(c);
      c.onclick = function () { tap(c); };
      KY.drag(c, {
        can: function () { return !c.classList.contains("ok"); },
        end: function (e, moved) {
          if (!moved) return;
          var t = cells.find(function (x) { return x !== c && KY.hit(e, x); });
          if (t && !t.classList.contains("ok")) swap(c, t);
        }
      });
    });
    size(); check(true);
    KY.line("Fix the picture of " + pic[1] + "!", "Let's go! Can you fix the picture of " + pic[1] + "? Tap two pieces to swap them.");
  }
  function paint(c) {
    var p = +c.dataset.piece, x = p % n, y = Math.floor(p / n);
    c.style.backgroundPosition = (n === 1 ? 0 : (x / (n - 1)) * 100) + "% " + (n === 1 ? 0 : (y / (n - 1)) * 100) + "%";
    c.style.backgroundSize = n * 100 + "% " + n * 100 + "%";
  }
  function tap(c) {
    if (c.classList.contains("ok")) { KY.sfx("tap"); return; }
    if (!sel) { sel = c; c.classList.add("sel"); KY.sfx("tap"); return; }
    if (sel === c) { c.classList.remove("sel"); sel = null; return; }
    swap(sel, c);
  }
  function swap(a, b) {
    if (sel) sel.classList.remove("sel"); sel = null;
    var t = a.dataset.piece; a.dataset.piece = b.dataset.piece; b.dataset.piece = t;
    paint(a); paint(b); moves++; KY.sfx("flip");
    check(false);
  }
  function check(first) {
    var good = 0;
    cells.forEach(function (c, i) {
      var ok = +c.dataset.piece === i;
      if (ok && !c.classList.contains("ok") && !first) { KY.sfx("snap"); c.classList.add("yay"); }
      c.classList.toggle("ok", ok); if (ok) good++;
    });
    KY.progress(Math.round((good / cells.length) * 5), 5);
    if (good === cells.length && !first) {
      board.classList.add("done");
      setTimeout(function () { board.classList.remove("done"); picIdx++; KY.win("picture-puzzle", { friend: pic[2], stars: moves <= n * n + 2 ? 3 : 2, say: "You fixed the picture! Welcome to " + pic[1] + "!" }); }, 900);
    }
  }
  var css = document.createElement("style");
  css.textContent = ".pz-wrap{position:absolute;inset:70px 12px 12px;display:flex;flex-direction:column;align-items:center;gap:12px}" +
    ".pz-board{display:grid;gap:3px;background:#fff;padding:3px;border-radius:18px;box-shadow:0 8px 20px rgba(0,0,0,.18);position:relative}" +
    ".pz-board.peek:after,.pz-board.done:after{content:'';position:absolute;inset:3px;border-radius:15px;background:var(--img) center/cover;z-index:5}" +
    ".pz-p{border:0;padding:0;background-image:var(--img);border-radius:8px;cursor:pointer;touch-action:none;box-shadow:inset 0 0 0 2px rgba(255,255,255,.6)}" +
    ".pz-p.sel{box-shadow:inset 0 0 0 5px #FFC93C;transform:scale(.94)}" +
    ".pz-p.ok{box-shadow:none;border-radius:2px}" +
    ".pz-btns{display:flex;gap:10px;position:relative;z-index:6}";
  document.head.appendChild(css);
  KY.game({ id: "picture-puzzle", friend: "juno", start: function (L) {
    n = L <= 5 ? 2 : L <= 14 ? 3 : L <= 24 ? 4 : 5;
    picIdx = (L - 1) % PICS.length; start();
  } });
})();
