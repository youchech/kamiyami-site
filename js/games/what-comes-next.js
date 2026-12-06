/* What Comes Next? Finish the pattern. */
(function () {
  var stage = document.getElementById("play");
  var SETS = [["🍎", "🍌", "🍇", "🍓", "🍊"], ["🔴", "🔵", "🟡", "🟢", "🟣"], ["🐶", "🐱", "🐸", "🐵", "🐰"], ["⭐", "🌙", "☀️", "☁️", "❄️"], ["🚗", "🚂", "✈️", "🚀", "⛵"], ["🟥", "🟦", "🟨", "🟩", "🟪"]];
  var PATS = ["AB", "AB", "AAB", "ABB", "ABC", "AABB", "ABAC", "AABC", "ABCB", "ABBC"];
  var pats = ["AB"], nCh = 2, round, ROUNDS = 5, busy;
  KY.setGuide("juno", 2);
  stage.innerHTML = '<div class="wn-wrap"><div class="wn-row"></div><div class="wn-opts"></div></div>';
  var row = stage.querySelector(".wn-row"), optBox = stage.querySelector(".wn-opts");
  function start() { round = 0; next(); }
  function next() {
    busy = false; KY.progress(round, ROUNDS);
    var pat = KY.pick(pats), set = KY.shuffle(KY.pick(SETS)), map = {};
    "ABC".split("").forEach(function (k, i) { map[k] = set[i]; });
    var len = pat.length >= 4 ? 7 : pat.length === 3 ? 6 : 5;
    var seq = []; for (var i = 0; i <= len; i++) seq.push(map[pat[i % pat.length]]);
    var ans = seq.pop();
    row.innerHTML = seq.map(function (s, i) { return '<span style="animation-delay:' + i * 0.08 + 's">' + s + "</span>"; }).join("") + '<span class="q">?</span>';
    var choices = KY.shuffle(Array.from(new Set([ans, map.A, map.B, map.C || set[3], set[4]])).slice(0, nCh));
    if (choices.indexOf(ans) < 0) choices[0] = ans;
    optBox.innerHTML = "";
    KY.shuffle(choices).forEach(function (c) {
      var b = KY.el("button", { class: "wn-opt big-choice", "aria-label": "Choice" }, c);
      b.onclick = function () { pick(b, c === ans, c); };
      optBox.appendChild(b);
    });
    KY.line("What comes next?", "Look at the pattern. What comes next?");
  }
  function pick(b, ok, c) {
    if (busy) return;
    if (ok) {
      busy = true; KY.sfx("ding");
      var q = row.querySelector(".q"); q.textContent = c; q.classList.add("got");
      var r = b.getBoundingClientRect(); KY.confetti(r.left + r.width / 2, r.top, 40);
      row.querySelectorAll("span").forEach(function (s, i) { setTimeout(function () { s.classList.remove("yay"); void s.offsetWidth; s.classList.add("yay"); KY.tone(392 + (i % 5) * 60, 0.15, "triangle", 0.15); }, i * 120); });
      round++; KY.progress(round, ROUNDS); KY.say(KY.praise(), "juno");
      setTimeout(function () { if (round >= ROUNDS) KY.win("what-comes-next", { friend: "juno", say: "Let's go! You are a pattern pro!" }); else next(); }, 2000);
    } else { KY.sfx("oops"); b.classList.remove("shake"); void b.offsetWidth; b.classList.add("shake"); KY.say("Hmm, try again!", "juno"); }
  }
  var css = document.createElement("style");
  css.textContent = ".wn-wrap{position:absolute;inset:76px 12px 12px;display:flex;flex-direction:column;align-items:center;justify-content:space-around}" +
    ".wn-row{display:flex;flex-wrap:wrap;justify-content:center;gap:6px;background:rgba(255,255,255,.85);border-radius:26px;padding:12px 16px;max-width:100%}" +
    ".wn-row span{font-size:clamp(34px,7.5vw,64px);line-height:1.2;animation:pop .35s both}" +
    ".wn-row .q{display:inline-grid;place-items:center;width:1.2em;border-radius:16px;border:4px dashed #7B4FD6;color:#7B4FD6;font-family:Fredoka}" +
    ".wn-row .q.got{border-style:solid;background:#fff3b0}" +
    ".wn-opts{display:flex;gap:clamp(12px,3vw,24px);margin-bottom:clamp(60px,12vh,140px);padding-left:clamp(0px,14vw,120px)}" +
    ".wn-opt{width:clamp(88px,20vw,130px);height:clamp(88px,20vw,130px);font-size:clamp(46px,10vw,72px)}";
  document.head.appendChild(css);
  KY.game({ id: "what-comes-next", friend: "juno", start: function (L) {
    pats = PATS.slice(0, Math.min(PATS.length, 1 + Math.ceil(L / 3)));
    nCh = L <= 4 ? 2 : L <= 14 ? 3 : 4; ROUNDS = 4 + Math.floor(L / 10); start();
  } });
})();
