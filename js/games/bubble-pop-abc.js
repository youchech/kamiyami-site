/* Bubble Pop ABC: pop the bubbles that show the letter Kiki asks for. */
(function () {
  var stage = document.getElementById("play"), ABC = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");
  var WORDS = { A: "apple 🍎", B: "ball ⚽", C: "cat 🐱", D: "dog 🐶", E: "egg 🥚", F: "fish 🐟", G: "grapes 🍇", H: "hat 🎩", I: "ice cream 🍦", J: "juice 🧃", K: "kite 🪁", L: "lion 🦁", M: "moon 🌙", N: "nest 🪺", O: "orange 🍊", P: "pig 🐷", Q: "queen 👑", R: "rainbow 🌈", S: "sun ☀️", T: "train 🚂", U: "umbrella ☂️", V: "van 🚐", W: "whale 🐳", X: "xylophone 🎶", Y: "yo-yo 🪀", Z: "zebra 🦓" };
  var COLORS = ["#FF7A6B", "#5BB8F5", "#FFC93C", "#2EC4B6", "#7B4FD6", "#FF8FC7", "#6CCB5F"];
  var mode = 0, L = 1, targets, target, got, round, timer, alive = false, ROUNDS = 1, NEED = 4, small = false, speed = 7, share = 0.45;

  KY.setGuide("kiki", 2);
  KY.game({ id: "bubble-pop-abc", friend: "kiki", free: "🫧 Free pop", start: function (lv) {
    L = lv; mode = lv ? 1 : 0;
    small = lv > 26;
    targets = !lv ? [] : lv <= 26 ? [ABC[lv - 1]] : KY.shuffle(ABC).slice(0, 3);
    ROUNDS = targets.length; NEED = 3 + Math.floor(lv / 8);
    speed = Math.max(4.2, 8 - lv * 0.12); share = Math.max(0.28, 0.5 - lv * 0.008);
    start(lv ? Math.max(450, 900 - lv * 15) : 650);
  } });

  function letterOf(l) { return small ? l.toLowerCase() : l; }
  function start(every) {
    alive = true; round = 0; got = 0; clearInterval(timer);
    stage.querySelectorAll(".bub").forEach(function (b) { b.remove(); });
    nextLetter();
    timer = setInterval(spawn, every);
  }
  function nextLetter() {
    got = 0;
    if (mode === 0) { KY.line("Pop the bubbles!", "Pop, pop, pop the bubbles! What letters can you find?"); KY.progress(0, 0); return; }
    target = targets[round];
    KY.progress(0, NEED);
    KY.line('Pop the letter <span class="hl">' + letterOf(target) + "</span>!", "Pop the letter " + target + "!");
  }
  function spawn() {
    if (!alive || document.hidden) return;
    if (stage.querySelectorAll(".bub").length > 9) return;
    var isT = mode !== 0 && Math.random() < share;
    var l = isT ? target : KY.pick(ABC);
    var size = 78 + KY.rand(40), W = stage.clientWidth;
    var b = KY.el("button", { class: "bub", "aria-label": "Bubble " + l, style: "width:" + size + "px;height:" + size + "px;left:" + (8 + KY.rand(Math.max(10, W - size - 16))) + "px;--c:" + KY.pick(COLORS) + ";animation-duration:" + (speed + Math.random() * 2) + "s" }, "<span>" + letterOf(l) + "</span>");
    b.dataset.l = l;
    b.addEventListener("pointerdown", function (e) { e.preventDefault(); pop(b, e); });
    b.addEventListener("animationend", function () { b.remove(); });
    stage.appendChild(b);
  }
  function pop(b, e) {
    if (b.classList.contains("popped")) return;
    var l = b.dataset.l;
    var tr = getComputedStyle(b).transform; if (tr === "none") tr = "";
    b.classList.add("popped"); b.style.animation = "none"; b.style.transform = tr;
    b.style.transition = "transform .25s, opacity .25s";
    requestAnimationFrame(function () { b.style.transform = tr + " scale(1.7)"; b.style.opacity = 0; });
    KY.sfx("pop");
    setTimeout(function () { b.remove(); }, 260);
    if (mode === 0) { KY.say(l + "! " + WORDS[l].split(" ")[0], "kiki"); KY.confetti(e.clientX, e.clientY, 14, [b.style.getPropertyValue("--c")]); return; }
    if (l === target) {
      got++; KY.sfx("ding"); KY.confetti(e.clientX, e.clientY, 20); KY.progress(got, NEED);
      if (got >= NEED) {
        round++;
        var w = WORDS[target];
        KY.line('<span class="hl">' + letterOf(target) + "</span> is for " + w + "!", target + " is for " + w.split(" ")[0] + "!");
        if (round >= ROUNDS) { alive = false; clearInterval(timer); setTimeout(function () { KY.win("bubble-pop-abc", { friend: "kiki", say: "You know the letter " + targets.join(", ") + "! Great job!" }); }, 1600); }
        else setTimeout(nextLetter, 2200);
        if (round >= ROUNDS) stage.querySelectorAll(".bub").forEach(function (x) { x.remove(); });
      } else KY.say(target, "kiki");
    } else { KY.say(l, "kiki"); }
  }
  var css = document.createElement("style");
  css.textContent = ".bub{position:absolute;bottom:-130px;border:0;border-radius:50%;padding:0;cursor:pointer;background:radial-gradient(circle at 30% 28%,#fff 0 12%,transparent 13%),radial-gradient(circle at 50% 50%,color-mix(in srgb,var(--c) 35%,transparent),color-mix(in srgb,var(--c) 70%,#fff 10%));box-shadow:inset 0 0 0 4px rgba(255,255,255,.7),0 6px 18px rgba(0,0,0,.12);animation:rise linear forwards;z-index:3;touch-action:manipulation}" +
    ".bub span{font:700 clamp(34px,6vw,48px) Fredoka;color:#fff;text-shadow:0 3px 0 rgba(0,0,0,.25)}" +
    "@keyframes rise{0%{transform:translateY(0)}25%{transform:translate(14px,-30vh)}50%{transform:translate(-12px,-60vh)}100%{transform:translate(10px,-110vh)}}" ;
  document.head.appendChild(css);
})();
