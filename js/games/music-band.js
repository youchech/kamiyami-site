/* Kiki's Music Band: a rainbow xylophone, friend sounds and a "copy my tune" game. */
(function () {
  var stage = document.getElementById("play");
  var KEYS = [["C", 523.25, "#F2453D"], ["D", 587.33, "#FF9A2E"], ["E", 659.25, "#FFD23C"], ["F", 698.46, "#4CBF4C"], ["G", 783.99, "#2EC4B6"], ["A", 880, "#3D8BF2"], ["B", 987.77, "#8E5BE8"], ["C", 1046.5, "#FF5FA2"]];
  /* little original tunes (key indexes) */
  var TUNES = { juno: [0, 2, 4, 7, 4, 7], bo: [0, 0, 4, 4, 2, 0], kiki: [7, 6, 5, 4, 5, 6, 7], tumble: [4, 2, 0, 2, 4, 4, 4], dot: [0, 4, 0, 4, 7, 7] };
  var mode = 0, seq = [], pos = 0, listening = false, goal = 3, keys = 3;
  KY.setGuide("kiki", 2);
  stage.innerHTML = '<div class="mb-wrap"><div class="mb-friends"></div><div class="mb-xylo"></div></div>';
  var xylo = stage.querySelector(".mb-xylo"), fr = stage.querySelector(".mb-friends");
  KEYS.forEach(function (k, i) {
    var b = KY.el("button", { class: "mb-key", "aria-label": "Note " + k[0], style: "--c:" + k[2] + ";--h:" + (100 - i * 6) + "%" }, "<span>" + k[0] + "</span>");
    b.addEventListener("pointerdown", function (e) { e.preventDefault(); hit(i, true); });
    xylo.appendChild(b);
  });
  ["juno", "bo", "kiki", "tumble", "dot"].forEach(function (id) {
    var b = KY.el("button", { class: "mb-f", "aria-label": "Play " + KY.FRIENDS[id].name + "'s tune" }, '<img alt="" src="/img/friends/' + id + '-1.webp"><span>' + KY.FRIENDS[id].name + "</span>");
    b.onclick = function () { if (mode === 0 && !listening) { b.classList.remove("boing"); void b.offsetWidth; b.classList.add("boing"); play(TUNES[id], 330); } };
    fr.appendChild(b);
  });
  function light(i) { var k = xylo.children[i]; k.classList.remove("on"); void k.offsetWidth; k.classList.add("on"); }
  function hit(i, byKid) {
    KY.note(KEYS[i][1]); light(i);
    if (!byKid || mode !== 1 || !listening) return;
    if (i === seq[pos]) {
      pos++;
      if (pos === seq.length) {
        listening = false;
        KY.progress(seq.length, goal);
        if (seq.length >= goal) { setTimeout(function () { KY.win("music-band", { friend: "kiki", say: "What a musician! You played " + goal + " notes!" }); }, 700); return; }
        setTimeout(function () { KY.line("Yay! One more note…", "Yay! Now one more note!").then(round); }, 600);
      }
    } else {
      listening = false; KY.sfx("oops");
      setTimeout(function () { KY.line("Oops! Listen again…", "Oops! Listen again.").then(function () { pos = 0; replay(); }); }, 400);
    }
  }
  function play(list, gap) {
    return new Promise(function (res) {
      list.forEach(function (n, j) { setTimeout(function () { KY.note(KEYS[n][1]); light(n); }, j * gap); });
      setTimeout(res, list.length * gap + 200);
    });
  }
  function replay() { listening = false; play(seq, 600).then(function () { pos = 0; listening = true; KY.line("Your turn!"); }); }
  function round() { var n; do { n = KY.rand(keys); } while (keys > 2 && seq.length && n === seq[seq.length - 1] && Math.random() < 0.6); seq.push(n); replay(); }
  function reset() {
    seq = []; pos = 0; listening = false;
    fr.style.display = mode === 0 ? "" : "none";
    if (mode === 0) { KY.progress(0, 0); KY.line("Tap the colors to play music!", "Tap the rainbow to make music! Or tap a friend to hear their song."); }
    else { KY.progress(0, goal); KY.line("Listen, then copy Kiki!", "Listen to my tune, then play it back!").then(round); }
  }
  var css = document.createElement("style");
  css.textContent = ".mb-wrap{position:absolute;inset:72px 12px 12px;display:flex;flex-direction:column;justify-content:flex-end;gap:12px}" +
    ".mb-friends{display:flex;justify-content:center;gap:clamp(4px,2vw,16px)}" +
    ".mb-f{border:0;background:rgba(255,255,255,.75);border-radius:20px;padding:6px 6px 2px;cursor:pointer;display:flex;flex-direction:column;align-items:center;font:700 14px Fredoka;color:#2b2340;width:clamp(58px,15vw,100px)}" +
    ".mb-f img{height:clamp(52px,11vw,80px);object-fit:contain}.mb-f.boing img{animation:boing .6s}" +
    ".mb-xylo{display:flex;align-items:center;gap:clamp(4px,1.2vw,10px);height:clamp(200px,42vh,330px);padding:12px;background:linear-gradient(#c8935a,#a8743f);border-radius:24px;box-shadow:0 8px 0 rgba(0,0,0,.15);margin-left:clamp(0px,16vw,150px)}" +
    ".mb-key{flex:1;height:var(--h);border:0;border-radius:14px;background:var(--c);box-shadow:inset 0 -8px 0 rgba(0,0,0,.18),inset 0 6px 0 rgba(255,255,255,.35);cursor:pointer;display:flex;align-items:flex-end;justify-content:center;padding-bottom:10px;touch-action:none}" +
    ".mb-key span{font:700 clamp(16px,3vw,24px) Fredoka;color:rgba(255,255,255,.95)}" +
    ".mb-key.on{animation:keyon .35s}@keyframes keyon{40%{transform:scale(.94) translateY(6px);filter:brightness(1.3)}}" +
    "@media (max-width:700px){.mb-xylo{margin-left:0}}";
  document.head.appendChild(css);
  KY.game({ id: "music-band", friend: "kiki", free: "🎹 Free play", start: function (L) {
    mode = L ? 1 : 0; goal = 2 + Math.floor(L / 3); keys = L < 8 ? 3 : L < 16 ? 5 : 8; reset();
  } });
})();
