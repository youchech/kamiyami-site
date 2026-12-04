/* Who's Missing? Look, close your eyes, then spot who went away. A memory game. */
(function () {
  var stage = document.getElementById("play");
  var FR = [["juno", "Juno"], ["bo", "Bo"], ["kiki", "Kiki"], ["tumble", "Tumble"], ["dot", "Dot"], ["mama-hippo", "Mama Hippo"]];
  var TOYS = [["🧸", "teddy"], ["⚽", "ball"], ["🚂", "train"], ["🪁", "kite"], ["🎈", "balloon"], ["🥁", "drum"], ["🍎", "apple"], ["🦆", "duck"], ["🚀", "rocket"], ["🌈", "rainbow"], ["🍦", "ice cream"], ["🐢", "turtle"]];
  var count = 3, toys = false, look = 3000, nCh = 2, round, ROUNDS = 3, gone, busy;
  KY.setGuide("dot", 1);
  stage.innerHTML = '<div class="wm-wrap"><div class="wm-shelf"></div><div class="wm-opts"></div></div>';
  var shelf = stage.querySelector(".wm-shelf"), opts = stage.querySelector(".wm-opts");
  function item(x) { return toys ? '<span class="emo">' + x[0] + "</span>" : '<img alt="' + x[1] + '" src="/img/friends/' + x[0] + '-1.webp">'; }
  function start() { round = 0; next(); }
  var gen = 0;
  function next() {
    var my = ++gen;
    busy = true; KY.progress(round, ROUNDS); opts.innerHTML = "";
    var set = KY.shuffle(toys ? TOYS : FR).slice(0, count);
    gone = KY.pick(set);
    shelf.innerHTML = set.map(function (x) { return '<div class="wm-it">' + item(x) + "</div>"; }).join("");
    KY.line("Look carefully… 👀", "Look carefully at everyone!");
    setTimeout(function () {
      if (my !== gen) return;
      shelf.classList.add("dark");
      KY.line("Close your eyes! 🙈", "Close your eyes!");
      setTimeout(function () {
        if (my !== gen) return;
        var i = set.indexOf(gone);
        shelf.children[i].innerHTML = '<span class="emo q">❓</span>';
        shelf.classList.remove("dark");
        var others = (toys ? TOYS : FR).filter(function (x) { return set.indexOf(x) < 0; });
        var choices = [gone].concat(KY.shuffle(set.filter(function (x) { return x !== gone; })).slice(0, Math.max(0, nCh - 1 - (toys ? 1 : 0)))).concat(toys ? KY.shuffle(others).slice(0, 1) : []);
        choices = KY.shuffle(choices.slice(0, nCh));
        choices.forEach(function (c) {
          var b = KY.el("button", { class: "wm-opt big-choice", "aria-label": c[1] }, item(c));
          b.onclick = function () { pick(b, c); };
          opts.appendChild(b);
        });
        busy = false;
        KY.line("Who's missing?", toys ? "What's missing?" : "Who's missing?");
      }, 1400);
    }, look);
  }
  function pick(b, c) {
    if (busy) return;
    if (c === gone) {
      busy = true; KY.sfx("ding"); var r = b.getBoundingClientRect(); KY.confetti(r.left + r.width / 2, r.top, 40);
      shelf.querySelector(".q").parentNode.innerHTML = item(c);
      round++; KY.progress(round, ROUNDS); KY.say(toys ? "Yes! The " + c[1] + " was missing!" : "Yes! " + c[1] + " was missing!", "dot");
      setTimeout(function () { if (round >= ROUNDS) KY.win("whos-missing", { friend: "dot", say: "Beep boop! What a great memory!" }); else next(); }, 2000);
    } else { KY.sfx("oops"); b.classList.remove("shake"); void b.offsetWidth; b.classList.add("shake"); KY.say("Hmm, " + c[1] + " is still here. Try again!", "dot"); }
  }
  var css = document.createElement("style");
  css.textContent = ".wm-wrap{position:absolute;inset:74px 12px 12px;display:flex;flex-direction:column;align-items:center;justify-content:space-around;gap:10px}" +
    ".wm-shelf{position:relative;display:flex;flex-wrap:wrap;justify-content:center;gap:clamp(6px,2vw,16px);background:rgba(255,255,255,.8);border-radius:26px;padding:12px;max-width:100%}" +
    ".wm-shelf:after{content:'🙈';position:absolute;inset:0;border-radius:26px;background:#7B4FD6;display:grid;place-items:center;font-size:70px;opacity:0;pointer-events:none;transition:opacity .3s}" +
    ".wm-shelf.dark:after{opacity:1}" +
    ".wm-it{width:clamp(64px,14vw,120px);height:clamp(74px,16vw,130px);display:grid;place-items:center;animation:pop .35s both}" +
    ".wm-it img,.wm-opt img{max-width:100%;max-height:100%;object-fit:contain}" +
    ".emo{font-size:clamp(46px,10vw,84px);line-height:1;font-family:system-ui}" +
    ".wm-opts{display:flex;flex-wrap:wrap;gap:clamp(10px,3vw,20px);justify-content:center;min-height:100px}" +
    ".wm-opt{width:clamp(84px,19vw,130px);height:clamp(90px,20vw,140px);padding:8px}";
  document.head.appendChild(css);
  KY.game({ id: "whos-missing", friend: "dot", start: function (L) {
    toys = L >= 13; count = toys ? Math.min(9, 3 + Math.floor((L - 13) / 3)) : Math.min(6, 3 + Math.floor((L - 1) / 4));
    look = Math.max(1600, 3600 - L * 60); nCh = L <= 4 ? 2 : L <= 18 ? 3 : 4; ROUNDS = 3 + Math.floor(L / 10);
    start();
  } });
})();
