/* Peekaboo Friends: tap the bushes, find who's hiding. Baby play = any tap is a happy surprise. */
(function () {
  var stage = document.getElementById("play");
  var IDS = ["juno", "bo", "kiki", "tumble", "dot", "mama-hippo"];
  var NAMES = { juno: "Juno", bo: "Bo", kiki: "Kiki", tumble: "Tumble", dot: "Dot", "mama-hippo": "Mama Hippo" };
  var HI = { juno: "Peekaboo! Let's go!", bo: "Peekaboo! I'm Bo!", kiki: "Peekaboo! Tweet tweet!", tumble: "Peekaboo! Big hug!", dot: "Peekaboo! Beep boop!", "mama-hippo": "Peekaboo, sweetie!" };
  var HIDE = ["🌳", "🌷", "📦", "🎁", "🧺", "🌲", "⛺", "🌻", "🪴"];
  var spots = 3, baby = true, round, ROUNDS = 3, want, busy;
  KY.setGuide("tumble", 2);
  stage.innerHTML = '<div class="pb-grid"></div>';
  var grid = stage.querySelector(".pb-grid");
  function start() { round = 0; next(); }
  function next() {
    busy = false; KY.progress(baby ? 0 : round, baby ? 0 : ROUNDS);
    var who = KY.shuffle(IDS).slice(0, spots), hides = KY.shuffle(HIDE);
    while (who.length < spots) who.push(KY.pick(IDS));
    want = baby ? null : KY.pick(who);
    grid.style.gridTemplateColumns = "repeat(" + (spots <= 4 ? spots : spots <= 6 ? 3 : spots === 8 ? 4 : 3) + ",1fr)";
    grid.innerHTML = "";
    who.forEach(function (id, i) {
      var b = KY.el("button", { class: "pb-spot", "aria-label": "Hiding place " + (i + 1) }, '<img alt="" src="/img/friends/' + id + '-2.webp"><span class="hide">' + hides[i % hides.length] + "</span>");
      b.dataset.id = id;
      b.onclick = function () { peek(b); };
      grid.appendChild(b);
    });
    if (baby) KY.line("Who's hiding? Tap!", "Who's hiding? Tap, tap!");
    else KY.line("Where is " + NAMES[want] + "?", "Where is " + NAMES[want] + "? Peek and find!");
  }
  function peek(b) {
    if (busy || b.classList.contains("open")) return;
    var id = b.dataset.id;
    b.classList.add("open"); KY.sfx("pop");
    if (baby) {
      KY.say(HI[id], id === "mama-hippo" ? "bo" : id);
      var r = b.getBoundingClientRect(); KY.confetti(r.left + r.width / 2, r.top, 24);
      setTimeout(function () { b.classList.remove("open"); }, 2200);
      return;
    }
    if (id === want) {
      busy = true; KY.sfx("ding"); var r2 = b.getBoundingClientRect(); KY.confetti(r2.left + r2.width / 2, r2.top, 40);
      KY.say(HI[id], id === "mama-hippo" ? "bo" : id);
      round++; KY.progress(round, ROUNDS);
      setTimeout(function () { if (round >= ROUNDS) KY.win("peekaboo", { friend: "tumble", say: "Peekaboo! You found everyone!" }); else next(); }, 2000);
    } else {
      KY.say("That's " + NAMES[id] + "!", "tumble");
      setTimeout(function () { b.classList.remove("open"); }, 1300);
    }
  }
  var css = document.createElement("style");
  css.textContent = ".pb-grid{position:absolute;inset:76px 12px 12px;display:grid;gap:clamp(8px,2vw,18px);align-content:center;justify-content:center;max-width:820px;margin:0 auto}" +
    ".pb-spot{position:relative;border:0;background:none;cursor:pointer;height:clamp(110px,22vh,200px);min-width:clamp(90px,20vw,180px);overflow:visible;touch-action:manipulation}" +
    ".pb-spot img{position:absolute;left:50%;bottom:20%;height:80%;transform:translate(-50%,40%) scale(.5);opacity:0;transition:.35s cubic-bezier(.2,1.6,.4,1);filter:drop-shadow(0 6px 8px rgba(0,0,0,.2))}" +
    ".pb-spot .hide{position:absolute;inset:auto 0 0;font-size:clamp(70px,15vh,130px);line-height:1;transition:transform .3s;font-family:system-ui}" +
    ".pb-spot.open img{opacity:1;transform:translate(-50%,-6%) scale(1)}" +
    ".pb-spot.open .hide{transform:translateY(16%) scale(.9)}";
  document.head.appendChild(css);
  KY.game({ id: "peekaboo", friend: "tumble", free: "👶 Baby play", start: function (L) {
    baby = !L; spots = L ? Math.min(9, 2 + Math.floor((L + 2) / 3)) : 4; ROUNDS = 3 + Math.floor(L / 10); start();
  } });
})();
