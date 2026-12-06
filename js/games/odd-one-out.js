/* Odd One Out: which one doesn't belong? A sorting and logic game. */
(function () {
  var stage = document.getElementById("play");
  /* group name, members */
  var G = {
    fruit: ["🍎", "🍌", "🍇", "🍓", "🍊", "🍉", "🍐", "🍒"],
    animals: ["🐶", "🐱", "🐮", "🐷", "🐸", "🐵", "🐰", "🦁"],
    vehicles: ["🚗", "🚌", "🚂", "✈️", "🚀", "⛵", "🚁", "🚲"],
    clothes: ["👕", "👖", "🧦", "👟", "🎩", "🧢", "👗", "🧤"],
    sky: ["☀️", "🌙", "⭐", "☁️", "❄️", "⚡"],
    sea: ["🐟", "🐳", "🐙", "🦀", "🐬", "🐠"],
    toys: ["🧸", "⚽", "🪁", "🎈", "🪀", "🥁"],
    bugs: ["🐝", "🐞", "🦋", "🐛", "🐜"]
  };
  var COLS = { red: ["🍎", "🍓", "🚒", "❤️", "🍒", "🌹"], yellow: ["🍌", "🌻", "⭐", "🐥", "🌽", "🧀"], green: ["🐸", "🥦", "🍀", "🌲", "🥒", "🍏"], blue: ["🐳", "💙", "🫐", "🧢", "💧", "🦋"] };
  var n = 3, mode = "group", round, ROUNDS = 4, busy;
  KY.setGuide("tumble", 2);
  stage.innerHTML = '<div class="oo-wrap"><div class="oo-row"></div><div class="oo-why"></div></div>';
  var row = stage.querySelector(".oo-row"), why = stage.querySelector(".oo-why");
  function start() { round = 0; next(); }
  function next() {
    busy = false; KY.progress(round, ROUNDS); why.textContent = "";
    var src = mode === "color" ? COLS : G, keys = Object.keys(src), a = KY.pick(keys), b;
    var clash = { animals: ["sea", "bugs"], sea: ["animals"], bugs: ["animals"], toys: ["sky"], sky: ["toys"] };
    do { b = KY.pick(keys); } while (b === a || (clash[a] || []).indexOf(b) > -1);
    var same = KY.shuffle(src[a]).slice(0, n - 1), odd = KY.pick(src[b].filter(function (x) { return src[a].indexOf(x) < 0; }));
    var items = KY.shuffle(same.concat([odd]));
    row.innerHTML = "";
    items.forEach(function (it, i) {
      var btn = KY.el("button", { class: "oo-it big-choice", style: "animation-delay:" + i * 0.08 + "s", "aria-label": "Item " + (i + 1) }, it);
      btn.onclick = function () { pick(btn, it === odd, a, b); };
      row.appendChild(btn);
    });
    KY.line("Which one is different?", mode === "color" ? "Which one is a different color?" : "Which one does not belong?");
  }
  function pick(btn, ok, a, b) {
    if (busy) return;
    if (ok) {
      busy = true; KY.sfx("ding"); btn.classList.add("odd");
      var r = btn.getBoundingClientRect(); KY.confetti(r.left + r.width / 2, r.top, 40);
      var LBL = { fruit: "all fruit", animals: "all animals", vehicles: "all things that go", clothes: "all clothes", sky: "all in the sky", sea: "all sea creatures", toys: "all toys", bugs: "all bugs" };
      var msg = "The others are " + (mode === "color" ? "all " + a : LBL[a]) + "!";
      why.textContent = msg; round++; KY.progress(round, ROUNDS);
      KY.say("Yes! " + msg, "tumble");
      setTimeout(function () { if (round >= ROUNDS) KY.win("odd-one-out", { friend: "tumble", say: "Big hug! You are a smart thinker!" }); else next(); }, 2200);
    } else { KY.sfx("oops"); btn.classList.remove("shake"); void btn.offsetWidth; btn.classList.add("shake"); KY.say("Hmm, that one fits. Look again!", "tumble"); }
  }
  var css = document.createElement("style");
  css.textContent = ".oo-wrap{position:absolute;inset:76px 12px 12px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:20px}" +
    ".oo-row{display:flex;flex-wrap:wrap;gap:clamp(10px,2.5vw,20px);justify-content:center;max-width:720px}" +
    ".oo-it{width:clamp(84px,20vw,130px);height:clamp(84px,20vw,130px);font-size:clamp(48px,10vw,76px);font-family:system-ui;animation:pop .35s both}" +
    ".oo-it.odd{background:#fff3b0;box-shadow:0 0 0 6px #FFC93C}" +
    ".oo-why{font:700 clamp(20px,4vw,30px) Fredoka;color:#5a35b0;background:rgba(255,255,255,.85);border-radius:999px;padding:4px 18px;min-height:1em}.oo-why:empty{visibility:hidden}";
  document.head.appendChild(css);
  KY.game({ id: "odd-one-out", friend: "tumble", start: function (L) {
    n = L <= 6 ? 3 : L <= 14 ? 4 : L <= 22 ? 5 : 6;
    mode = L >= 10 && L % 3 === 1 ? "color" : "group";
    ROUNDS = 4 + Math.floor(L / 10); start();
  } });
})();
