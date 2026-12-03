/* Friends Memory Match: flip two cards, find the matching friends. */
(function () {
  var stage = document.getElementById("play");
  var CARDS = [["juno", 1], ["bo", 1], ["kiki", 1], ["tumble", 1], ["dot", 1], ["mama-hippo", 1], ["juno", 2], ["bo", 2], ["kiki", 2], ["tumble", 2], ["dot", 2], ["mama-hippo", 2]];
  var NAMES = { juno: "Juno", bo: "Bo", kiki: "Kiki", tumble: "Tumble", dot: "Dot", "mama-hippo": "Mama Hippo" };
  var pairs = 3, open = [], found, lock, tries;
  KY.setGuide("tumble", 2);

  stage.innerHTML = '<div class="mm-grid"></div>';
  var grid = stage.querySelector(".mm-grid");
  KY.game({ id: "memory-match", friend: "tumble", start: function (L) { pairs = Math.min(12, 2 + Math.floor(L / 3)); start(); } });
  function start() {
    open = []; found = 0; lock = false; tries = 0;
    var pick = KY.shuffle(CARDS.slice(0, pairs <= 6 ? 6 : 12)).slice(0, pairs);
    var deck = KY.shuffle(pick.concat(pick));
    grid.innerHTML = "";
    deck.forEach(function (c, i) {
      var b = KY.el("button", { class: "mm-card", "aria-label": "Card " + (i + 1) }, '<div class="mm-in"><div class="mm-back">⭐</div><div class="mm-front"><img alt="' + NAMES[c[0]] + '" src="/img/friends/' + c[0] + "-" + c[1] + '.webp"></div></div>');
      b.dataset.k = c[0] + c[1]; b.dataset.n = NAMES[c[0]];
      b.onclick = function () { flip(b); };
      grid.appendChild(b);
    });
    fit();
    KY.progress(0, pairs);
    KY.line("Find the matching friends!", "Let's play! Find two friends that match.");
  }
  function fit() {
    var n = pairs * 2, W = stage.clientWidth - 24, H = stage.clientHeight - 88, gap = 12, best = 0, bc = 3;
    for (var cols = 2; cols <= n; cols++) {
      if (n % cols && cols < n) { if (Math.ceil(n / cols) * cols - n > 1) continue; }
      var rows = Math.ceil(n / cols), w = Math.min((W - gap * (cols - 1)) / cols, ((H - gap * (rows - 1)) / rows) * 0.75);
      if (w > best) { best = w; bc = cols; }
    }
    grid.style.gridTemplateColumns = "repeat(" + bc + "," + Math.floor(best) + "px)";
  }
  window.addEventListener("resize", fit);
  function flip(b) {
    if (lock || b.classList.contains("up")) return;
    b.classList.add("up"); KY.sfx("flip"); KY.say(b.dataset.n, "tumble");
    open.push(b);
    if (open.length < 2) return;
    tries++;
    var a = open[0], c = open[1]; open = [];
    if (a.dataset.k === c.dataset.k) {
      found++; KY.progress(found, pairs);
      setTimeout(function () { a.classList.add("got"); c.classList.add("got"); KY.sfx("ding"); KY.say("A match! " + a.dataset.n + "!", "tumble"); }, 350);
      if (found === pairs) setTimeout(function () { KY.win("memory-match", { friend: "tumble", stars: tries <= pairs + 2 ? 3 : tries <= pairs * 2 ? 2 : 1, say: "You found them all! Big bear hug!" }); }, 1400);
    } else {
      lock = true;
      setTimeout(function () { a.classList.remove("up"); c.classList.remove("up"); lock = false; }, 1100);
    }
  }
  var css = document.createElement("style");
  css.textContent = ".mm-grid{position:absolute;inset:74px 12px 14px;display:grid;gap:12px;justify-content:center;align-content:center}" +
    ".mm-card{border:0;padding:0;background:none;aspect-ratio:3/4;perspective:600px;cursor:pointer;touch-action:manipulation}" +
    ".mm-in{position:relative;width:100%;height:100%;transition:transform .4s;transform-style:preserve-3d}" +
    ".mm-card.up .mm-in{transform:rotateY(180deg)}" +
    ".mm-back,.mm-front{position:absolute;inset:0;border-radius:18px;backface-visibility:hidden;-webkit-backface-visibility:hidden;display:grid;place-items:center;box-shadow:0 5px 0 rgba(0,0,0,.14)}" +
    ".mm-back{background:repeating-linear-gradient(45deg,#7B4FD6 0 14px,#8d63e0 14px 28px);font-size:clamp(26px,6vw,44px);border:4px solid #fff}" +
    ".mm-front{background:#fff8e8;transform:rotateY(180deg);border:4px solid #fff}" +
    ".mm-front img{max-width:86%;max-height:86%;object-fit:contain}" +
    ".mm-card.got .mm-front{background:#fff3b0;animation:yay .5s}";
  document.head.appendChild(css);
})();
