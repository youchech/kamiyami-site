/* First Words: hear a word, see it written, tap the right picture. Later levels: "starts with" letter hunts. */
(function () {
  var stage = document.getElementById("play");
  var CATS = [
    ["animals", [["cat", "🐱"], ["dog", "🐶"], ["cow", "🐮"], ["pig", "🐷"], ["duck", "🦆"], ["fish", "🐟"], ["frog", "🐸"], ["lion", "🦁"], ["bee", "🐝"], ["horse", "🐴"], ["monkey", "🐵"], ["owl", "🦉"]]],
    ["food", [["apple", "🍎"], ["banana", "🍌"], ["cake", "🍰"], ["egg", "🥚"], ["milk", "🥛"], ["carrot", "🥕"], ["bread", "🍞"], ["cheese", "🧀"], ["grapes", "🍇"], ["pizza", "🍕"], ["corn", "🌽"], ["cookie", "🍪"]]],
    ["things", [["ball", "⚽"], ["book", "📚"], ["hat", "🎩"], ["sock", "🧦"], ["cup", "🥤"], ["key", "🔑"], ["bed", "🛏️"], ["chair", "🪑"], ["shoe", "👟"], ["clock", "⏰"], ["teddy", "🧸"], ["gift", "🎁"]]],
    ["out and about", [["car", "🚗"], ["bus", "🚌"], ["train", "🚂"], ["boat", "⛵"], ["plane", "✈️"], ["sun", "☀️"], ["moon", "🌙"], ["star", "⭐"], ["tree", "🌳"], ["flower", "🌸"], ["house", "🏠"], ["rainbow", "🌈"]]]
  ];
  var n = 2, pool, round, ROUNDS = 5, target, busy, letters = false, last;
  KY.setGuide("juno", 2);
  stage.innerHTML = '<div class="fw-wrap"><div class="fw-word"></div><div class="fw-opts"></div></div>';
  var word = stage.querySelector(".fw-word"), box = stage.querySelector(".fw-opts");
  function start() { round = 0; next(); }
  function next() {
    busy = false; KY.progress(round, ROUNDS);
    var opts;
    do { opts = KY.shuffle(pool).slice(0, n); target = KY.pick(opts); } while (target === last);
    last = target;
    if (letters) { /* keep only one option starting with the target's first letter */
      var L0 = target[0][0];
      opts = [target].concat(KY.shuffle(pool).filter(function (w) { return w[0][0] !== L0; }).slice(0, n - 1));
    }
    word.innerHTML = letters ? '<b class="big">' + target[0][0].toUpperCase() + "</b>" : target[0].split("").map(function (c, i) { return '<b style="animation-delay:' + i * 0.08 + 's">' + c + "</b>"; }).join("");
    box.innerHTML = "";
    KY.shuffle(opts).forEach(function (o) {
      var b = KY.el("button", { class: "fw-opt big-choice", "aria-label": o[0] }, o[1]);
      b.onclick = function () { pick(b, o); };
      box.appendChild(b);
    });
    if (letters) KY.line("What starts with " + target[0][0].toUpperCase() + "?", "Which one starts with the letter " + target[0][0].toUpperCase() + "?");
    else KY.line("Where is the " + target[0] + "?", "Where is the " + target[0] + "?");
  }
  function pick(b, o) {
    if (busy) return;
    if (o === target) {
      busy = true; KY.sfx("ding"); b.classList.add("yay");
      var r = b.getBoundingClientRect(); KY.confetti(r.left + r.width / 2, r.top + r.height / 2, 40);
      word.innerHTML = '<b class="hl">' + o[0][0].toUpperCase() + "</b>" + o[0].slice(1).split("").map(function (c) { return "<b>" + c + "</b>"; }).join("");
      round++; KY.progress(round, ROUNDS);
      KY.say(o[0] + "! " + o[0][0].toUpperCase() + " is for " + o[0] + ".", "juno");
      setTimeout(function () { if (round >= ROUNDS) KY.win("first-words", { friend: "juno", say: "Let's go! You know so many words!" }); else next(); }, 2200);
    } else { KY.sfx("oops"); b.classList.remove("shake"); void b.offsetWidth; b.classList.add("shake"); KY.say("That's a " + o[0] + ". Try again!", "juno"); }
  }
  var css = document.createElement("style");
  css.textContent = ".fw-wrap{position:absolute;inset:74px 12px 12px;display:flex;flex-direction:column;align-items:center;justify-content:space-around}" +
    ".fw-word{background:#fff;border-radius:22px;padding:6px 22px;box-shadow:0 5px 0 rgba(0,0,0,.1);font:700 clamp(40px,9vw,72px) Fredoka;letter-spacing:4px;color:#2b2340}" +
    ".fw-word b{display:inline-block;animation:pop .35s both}.fw-word .hl{color:var(--coral)}.fw-word .big{font-size:1.3em;color:var(--purple)}" +
    ".fw-opts{display:flex;flex-wrap:wrap;gap:clamp(10px,3vw,22px);justify-content:center;margin-bottom:clamp(40px,10vh,120px)}" +
    ".fw-opt{width:clamp(92px,21vw,140px);height:clamp(92px,21vw,140px);font-size:clamp(52px,11vw,80px);font-family:system-ui}";
  document.head.appendChild(css);
  KY.game({ id: "first-words", friend: "juno", start: function (L) {
    var cats = L <= 7 ? [CATS[(L - 1) % 4]] : L <= 14 ? CATS.slice(0, 2 + (L % 3)) : CATS;
    pool = [].concat.apply([], cats.map(function (c) { return c[1]; }));
    n = L <= 3 ? 2 : L <= 10 ? 3 : 4; letters = L >= 21; ROUNDS = 4 + Math.floor(L / 10);
    start();
  } });
})();
