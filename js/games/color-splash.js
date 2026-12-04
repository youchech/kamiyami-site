/* Color Splash: Dot asks for a color, tap the matching paint balloon. */
(function () {
  var stage = document.getElementById("play");
  var ALL = [["red", "#F2453D", "🍓"], ["blue", "#3D8BF2", "🐳"], ["yellow", "#FFD23C", "🍌"], ["green", "#4CBF4C", "🐸"], ["orange", "#FF9A2E", "🍊"], ["purple", "#8E5BE8", "🍇"], ["pink", "#FF8FC7", "🌸"], ["brown", "#9A6234", "🐻"], ["black", "#2b2b2b", "🐧"], ["white", "#FFFFFF", "☁️"]];
  var n = 3, pool = 4, round, ROUNDS = 8, target, busy;
  KY.setGuide("dot", 2);
  var dance = false;
  stage.innerHTML = '<div class="cs-row"></div>';
  var row = stage.querySelector(".cs-row");
  function start() { round = 0; next(); }
  KY.game({ id: "color-splash", friend: "dot", start: function (L) {
    n = Math.min(8, 2 + Math.floor(L / 4)); pool = Math.min(10, 3 + Math.ceil(L / 3)); n = Math.min(n, pool);
    ROUNDS = 4 + Math.floor(L / 8); dance = L >= 18;
    start();
  } });
  function next() {
    busy = false; KY.progress(round, ROUNDS);
    var opts = KY.shuffle(ALL.slice(0, pool)).slice(0, n);
    target = KY.pick(opts);
    row.innerHTML = ""; row.classList.toggle("dance", dance);
    opts.forEach(function (c, i) {
      var b = KY.el("button", { class: "cs-bal", "aria-label": c[0], style: "--c:" + c[1] + ";animation-delay:" + (i * 0.25) + "s" }, "<i></i>");
      b.onclick = function (e) { pick(b, c, e); };
      row.appendChild(b);
    });
    KY.line('Find <span class="hl" style="color:' + (target[0] === "white" ? "#999" : target[1]) + '">' + target[0].toUpperCase() + "</span> " + target[2], "Beep boop! Can you find " + target[0] + "?");
  }
  function pick(b, c, e) {
    if (busy) return;
    if (c === target) {
      busy = true; KY.sfx("pop"); b.classList.add("splat");
      KY.confetti(e.clientX, e.clientY, 60, [c[1], c[1], "#fff"]);
      round++; KY.progress(round, ROUNDS);
      KY.line(KY.pick(["Yes! ", "Beep beep, yes! ", "Great! "]) + c[0] + " " + c[2], "Yes! " + c[0] + "! Like a " + ({ red: "strawberry", blue: "whale", yellow: "banana", green: "frog", orange: "orange", purple: "bunch of grapes", pink: "flower", brown: "bear", black: "penguin", white: "cloud" })[c[0]] + "!");
      setTimeout(function () { if (round >= ROUNDS) KY.win("color-splash", { friend: "dot", say: "Beep boop! You know all your colors!" }); else next(); }, 2000);
    } else {
      KY.sfx("oops"); b.classList.remove("shake"); void b.offsetWidth; b.classList.add("shake");
      KY.say("That's " + c[0] + ". Find " + target[0] + "!", "dot");
    }
  }
  var css = document.createElement("style");
  css.textContent = ".cs-row{position:absolute;inset:80px 12px 20px;display:flex;flex-wrap:wrap;gap:clamp(10px,3vw,30px);justify-content:center;align-content:center}" +
    ".cs-bal{position:relative;width:clamp(96px,22vw,150px);height:clamp(118px,27vw,184px);border:0;cursor:pointer;background:none;padding:0;animation:bob 2.4s ease-in-out infinite;touch-action:manipulation}" +
    ".cs-bal:before{content:'';position:absolute;inset:0 0 18% 0;border-radius:50% 50% 48% 48%;background:radial-gradient(circle at 32% 28%,rgba(255,255,255,.75) 0 10%,transparent 24%),var(--c);box-shadow:inset -10px -14px 0 rgba(0,0,0,.12),0 8px 16px rgba(0,0,0,.15)}" +
    ".cs-bal:after{content:'';position:absolute;left:50%;bottom:0;width:2px;height:20%;background:#888;transform:translateX(-50%)}" +
    ".cs-bal i{position:absolute;left:50%;bottom:17%;width:16px;height:12px;transform:translateX(-50%);background:var(--c);clip-path:polygon(50% 0,100% 100%,0 100%);filter:brightness(.85)}" +
    
    ".cs-row.dance .cs-bal{animation:wander 3s ease-in-out infinite}@keyframes wander{25%{transform:translate(18px,-16px)}50%{transform:translate(-6px,-26px)}75%{transform:translate(-18px,-8px)}}" +
    ".cs-row .cs-bal.splat,.cs-row.dance .cs-bal.splat{animation:splat .4s forwards}@keyframes splat{to{transform:scale(1.6);opacity:0}}" +
    "@keyframes bob{50%{transform:translateY(-12px)}}";
  document.head.appendChild(css);
})();
