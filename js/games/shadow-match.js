/* Shadow Match: which shadow belongs to the friend? */
(function () {
  var stage = document.getElementById("play");
  var IDS = ["juno", "bo", "kiki", "tumble", "dot", "mama-hippo"];
  var NAMES = { juno: "Juno", bo: "Bo", kiki: "Kiki", tumble: "Tumble", dot: "Dot", "mama-hippo": "Mama Hippo" };
  var hard = 0, round, ROUNDS = 6, busy, last;
  KY.setGuide("dot", 1);
  var nOpt = 3;
  stage.innerHTML = '<div class="sh-wrap"><div class="sh-hero"></div><div class="sh-opts"></div></div>';
  var hero = stage.querySelector(".sh-hero"), opts = stage.querySelector(".sh-opts");
  function src(o) { return "/img/friends/" + o.id + "-" + o.pose + ".webp"; }
  function start() { round = 0; next(); }
  function next() {
    busy = false; KY.progress(round, ROUNDS);
    var id; do { id = KY.pick(IDS); } while (id === last); last = id;
    var pose = 1 + KY.rand(2), ans = { id: id, pose: pose, flip: hard === 2 && Math.random() < 0.5 };
    var wrong = [];
    if (hard >= 1) wrong.push({ id: id, pose: 3 - pose, flip: false });
    var others = KY.shuffle(IDS.filter(function (x) { return x !== id; }));
    while (wrong.length < nOpt - 1) { var o = others.pop(); wrong.push({ id: o, pose: 1 + KY.rand(2), flip: false }); }
    if (hard === 2) wrong[0].flip = ans.flip; /* same pose family is the trap */
    hero.innerHTML = '<img alt="' + NAMES[id] + '" src="' + src(ans) + '"' + (ans.flip ? ' style="transform:scaleX(-1)"' : "") + ">";
    opts.innerHTML = "";
    KY.shuffle([ans].concat(wrong)).forEach(function (o) {
      var b = KY.el("button", { class: "sh-opt big-choice", "aria-label": "Shadow" }, '<img alt="" src="' + src(o) + '"' + (o.flip ? ' style="transform:scaleX(-1)"' : "") + ">");
      b.onclick = function () { pick(b, o === ans); };
      opts.appendChild(b);
    });
    KY.line("Which shadow is " + NAMES[id] + "?", "Beep boop! Which shadow belongs to " + NAMES[id] + "?");
  }
  function pick(b, ok) {
    if (busy) return;
    if (ok) {
      busy = true; b.classList.add("lit"); KY.sfx("ding");
      var r = b.getBoundingClientRect(); KY.confetti(r.left + r.width / 2, r.top + r.height / 2, 40);
      round++; KY.progress(round, ROUNDS); KY.say(KY.praise(), "dot");
      setTimeout(function () { if (round >= ROUNDS) KY.win("shadow-match", { friend: "dot", say: "Beep boop! Super shadow detective!" }); else next(); }, 1600);
    } else { KY.sfx("oops"); b.classList.remove("shake"); void b.offsetWidth; b.classList.add("shake"); KY.say("Look closely. Try again!", "dot"); }
  }
  var css = document.createElement("style");
  css.textContent = ".sh-wrap{position:absolute;inset:70px 12px 12px;display:flex;flex-direction:column;align-items:center;justify-content:space-around;gap:10px}" +
    ".sh-hero img{height:clamp(130px,26vh,240px);filter:drop-shadow(0 8px 10px rgba(0,0,0,.2));animation:yay .5s}" +
    ".sh-opts{display:flex;gap:clamp(8px,2.5vw,22px);flex-wrap:wrap;justify-content:center}" +
    ".sh-opt{width:clamp(96px,22vw,170px);height:clamp(110px,24vw,190px);padding:10px;background:rgba(255,255,255,.75)}" +
    ".sh-opt img{max-width:100%;max-height:100%;object-fit:contain;filter:brightness(0) opacity(.75);transition:filter .5s}" +
    ".sh-opt.lit img{filter:none}.sh-opt.lit{background:#fff3b0}";
  document.head.appendChild(css);
  KY.game({ id: "shadow-match", friend: "dot", start: function (L) {
    nOpt = Math.min(5, 2 + Math.floor((L + 2) / 6)); hard = L >= 18 ? 2 : L >= 8 ? 1 : 0;
    ROUNDS = 4 + Math.floor(L / 10); start();
  } });
})();
