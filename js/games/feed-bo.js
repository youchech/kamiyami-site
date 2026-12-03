/* Feed Bo: count the right number of snacks onto Bo's plate. */
(function () {
  var stage = document.getElementById("play");
  var NUM = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"];
  var FOOD = [["🍎", "apples"], ["🍌", "bananas"], ["🍓", "strawberries"], ["🥕", "carrots"], ["🍪", "cookies"], ["🍉", "watermelons"], ["🧁", "cupcakes"], ["🍇", "grapes"], ["🥦", "broccoli"], ["🍊", "oranges"]];
  var max = 5, min = 1, round = 0, ROUNDS = 5, want, have, food, busy = false, hide = false;
  KY.setGuide("bo", 2);

  stage.innerHTML = '<div class="fb-bo"><img src="/img/friends/bo-2.webp" alt="Bo the hippo"><div class="fb-plate" aria-live="polite"></div><div class="fb-num"></div></div><div class="fb-basket"></div>';
  var plate = stage.querySelector(".fb-plate"), basket = stage.querySelector(".fb-basket"), num = stage.querySelector(".fb-num"), bo = stage.querySelector(".fb-bo img");
  document.querySelector(".guide").style.display = "none";
  KY.guide = "bo";

  function start() { round = 0; next(); }
  KY.game({ id: "feed-bo", friend: "bo", start: function (L) {
    max = Math.min(10, 2 + Math.ceil(L / 3)); min = L > 15 ? max - 4 : 1;
    ROUNDS = 3 + Math.floor(L / 10); hide = L >= 20;
    start();
  } });
  function next() {
    busy = false; have = 0; plate.innerHTML = ""; num.textContent = "";
    var last = want; do { want = min + KY.rand(max - min + 1); } while (want === last && max > min);
    food = KY.pick(FOOD);
    KY.progress(round, ROUNDS);
    basket.innerHTML = "";
    for (var i = 0; i < Math.max(want + 2, Math.min(10, max + 2)); i++) {
      var b = KY.el("button", { class: "fb-food", "aria-label": food[1] }, food[0]);
      b.addEventListener("click", give);
      basket.appendChild(b);
    }
    var word = want === 1 ? food[1].replace(/ies$/, "y").replace(/oes$/, "o").replace(/s$/, "") : food[1];
    KY.line('Bo wants <span class="hl">' + want + "</span> " + food[0], "Yum! Can I have " + NUM[want] + " " + word + ", please?");
  }
  function give(e) {
    var b = e.currentTarget;
    if (busy || b.disabled) return;
    if (have >= want) { KY.sfx("oops"); KY.say("That's enough! I only want " + NUM[want] + ".", "bo"); bo.classList.remove("shake"); void bo.offsetWidth; bo.classList.add("shake"); return; }
    b.disabled = true; b.style.visibility = "hidden";
    have++;
    var f = KY.el("span", { class: "fb-on" }, food[0]); plate.appendChild(f);
    num.textContent = hide ? "" : have; num.classList.remove("yay"); void num.offsetWidth; num.classList.add("yay");
    KY.tone(392 + have * 40, 0.25, "triangle", 0.2);
    KY.say(NUM[have], "bo");
    if (have === want) {
      busy = true;
      setTimeout(function () {
        bo.classList.add("chomp"); KY.sfx("ding");
        KY.line(want + "! Yum yum, thank you!", NUM[want] + "! Yum, yum, yum! Thank you!");
        plate.innerHTML = "";
        round++; KY.progress(round, ROUNDS);
        setTimeout(function () {
          bo.classList.remove("chomp");
          if (round >= ROUNDS) KY.win("feed-bo", { friend: "bo", say: "My tummy is full! You are a great counter!" });
          else next();
        }, 2300);
      }, 700);
    }
  }
  var css = document.createElement("style");
  css.textContent = ".fb-bo{position:absolute;left:50%;top:16%;transform:translateX(-50%);display:flex;flex-direction:column;align-items:center;z-index:2}" +
    ".fb-bo img{height:clamp(150px,30vh,260px);filter:drop-shadow(0 8px 10px rgba(0,0,0,.2))}" +
    ".fb-bo img.chomp{animation:chomp .3s 4}@keyframes chomp{50%{transform:scale(1.08,.94)}}" +
    ".fb-plate{margin-top:-14px;min-width:200px;max-width:min(92vw,520px);min-height:66px;background:#fff;border-radius:50%;box-shadow:inset 0 -6px 0 #e9e3f5,0 6px 14px rgba(0,0,0,.12);display:flex;flex-wrap:wrap;justify-content:center;align-items:center;padding:8px 26px;font-size:34px;gap:2px}" +
    ".fb-on{animation:pop .3s}" +
    ".fb-num{position:absolute;right:-70px;top:10px;font:700 64px Fredoka;color:var(--purple);text-shadow:0 4px 0 #fff}" +
    ".fb-basket{position:absolute;left:0;right:0;bottom:12px;display:flex;flex-wrap:wrap;justify-content:center;gap:10px;padding:0 12px;z-index:3}" +
    ".fb-food{width:clamp(62px,13vw,86px);height:clamp(62px,13vw,86px);border:0;border-radius:22px;background:rgba(255,255,255,.92);font-size:clamp(36px,8vw,52px);cursor:pointer;box-shadow:0 5px 0 rgba(0,0,0,.12);touch-action:manipulation}" +
    ".fb-food:active{transform:scale(.9)}";
  document.head.appendChild(css);
})();
