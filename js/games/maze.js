/* Maze Adventure: slide your finger along the path to help a friend reach their treat. */
(function () {
  var stage = document.getElementById("play");
  var TRIPS = [["juno", "🏡", "home"], ["bo", "🛁", "the bath"], ["kiki", "🎸", "her ukulele"], ["tumble", "🍯", "the honey"], ["dot", "🔋", "the battery"]];
  var C = 3, R = 3, walls, pos, trail, trip, cell, ox, oy, done;
  KY.setGuide("juno", 2);
  stage.innerHTML = '<canvas class="mz-c"></canvas><img class="mz-hero" alt=""><div class="mz-goal"></div>';
  var cv = stage.querySelector(".mz-c"), g = cv.getContext("2d"), hero = stage.querySelector(".mz-hero"), goal = stage.querySelector(".mz-goal");
  document.querySelector(".guide").style.display = "none";

  function build() {
    /* walls[y][x] = [top,right,bottom,left] ; recursive backtracker */
    walls = []; var seen = [];
    for (var y = 0; y < R; y++) { walls.push([]); seen.push([]); for (var x = 0; x < C; x++) { walls[y].push([1, 1, 1, 1]); seen[y].push(0); } }
    var st = [[0, 0]]; seen[0][0] = 1;
    var D = [[0, -1, 0, 2], [1, 0, 1, 3], [0, 1, 2, 0], [-1, 0, 3, 1]];
    while (st.length) {
      var c = st[st.length - 1], nb = D.filter(function (d) { var nx = c[0] + d[0], ny = c[1] + d[1]; return nx >= 0 && ny >= 0 && nx < C && ny < R && !seen[ny][nx]; });
      if (!nb.length) { st.pop(); continue; }
      var d = KY.pick(nb), nx = c[0] + d[0], ny = c[1] + d[1];
      walls[c[1]][c[0]][d[2]] = 0; walls[ny][nx][d[3]] = 0; seen[ny][nx] = 1; st.push([nx, ny]);
    }
  }
  function layout() {
    var W = stage.clientWidth - 24, H = stage.clientHeight - 90;
    cell = Math.floor(Math.min(W / C, H / R, 120));
    var dpr = Math.min(2, window.devicePixelRatio || 1);
    cv.width = C * cell * dpr; cv.height = R * cell * dpr; cv.style.width = C * cell + "px"; cv.style.height = R * cell + "px";
    ox = (stage.clientWidth - C * cell) / 2; oy = 74 + (H - R * cell) / 2;
    cv.style.left = ox + "px"; cv.style.top = oy + "px";
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    hero.style.width = hero.style.height = goal.style.width = goal.style.height = cell * 0.9 + "px";
    goal.style.fontSize = cell * 0.62 + "px";
    goal.style.left = ox + (C - 1) * cell + cell * 0.05 + "px"; goal.style.top = oy + (R - 1) * cell + cell * 0.05 + "px";
    draw();
  }
  function draw() {
    g.clearRect(0, 0, C * cell, R * cell);
    g.fillStyle = "rgba(255,255,255,.88)"; g.beginPath(); g.roundRect ? g.roundRect(0, 0, C * cell, R * cell, 16) : g.rect(0, 0, C * cell, R * cell); g.fill();
    /* trail */
    g.strokeStyle = KY.FRIENDS[trip[0]].color; g.lineWidth = Math.max(6, cell * 0.28); g.lineCap = g.lineJoin = "round"; g.globalAlpha = 0.55;
    g.beginPath(); trail.forEach(function (p, i) { var x = (p[0] + 0.5) * cell, y = (p[1] + 0.5) * cell; if (i) g.lineTo(x, y); else g.moveTo(x, y); }); g.stroke(); g.globalAlpha = 1;
    g.strokeStyle = "#7B4FD6"; g.lineWidth = Math.max(4, cell * 0.09);
    g.beginPath();
    for (var y = 0; y < R; y++) for (var x = 0; x < C; x++) {
      var w = walls[y][x], X = x * cell, Y = y * cell;
      if (w[0]) { g.moveTo(X, Y); g.lineTo(X + cell, Y); }
      if (w[1]) { g.moveTo(X + cell, Y); g.lineTo(X + cell, Y + cell); }
      if (w[2]) { g.moveTo(X, Y + cell); g.lineTo(X + cell, Y + cell); }
      if (w[3]) { g.moveTo(X, Y); g.lineTo(X, Y + cell); }
    }
    g.stroke();
    hero.style.left = ox + pos[0] * cell + cell * 0.05 + "px"; hero.style.top = oy + pos[1] * cell + cell * 0.05 + "px";
  }
  function canGo(a, b) {
    var dx = b[0] - a[0], dy = b[1] - a[1];
    if (Math.abs(dx) + Math.abs(dy) !== 1) return false;
    var w = walls[a[1]][a[0]];
    return !(dy === -1 && w[0] || dx === 1 && w[1] || dy === 1 && w[2] || dx === -1 && w[3]);
  }
  function step(t) {
    if (done || !canGo(pos, t)) return false;
    var back = trail.length > 1 && trail[trail.length - 2][0] === t[0] && trail[trail.length - 2][1] === t[1];
    if (back) trail.pop(); else trail.push(t);
    pos = t; KY.tone(500 + trail.length * 12, 0.06, "triangle", 0.1); draw();
    if (pos[0] === C - 1 && pos[1] === R - 1) {
      done = true; KY.sfx("ding"); goal.classList.add("yay");
      KY.say("Yay! I found " + trip[2] + "!", trip[0]);
      setTimeout(function () { KY.win("maze", { friend: trip[0], stars: trail.length <= shortest() + 2 ? 3 : 2, say: "Thank you for helping me find " + trip[2] + "!" }); }, 1200);
    }
    return true;
  }
  function shortest() { /* BFS */
    var q = [[0, 0, 1]], seen = {}; seen["0,0"] = 1;
    while (q.length) { var c = q.shift(); if (c[0] === C - 1 && c[1] === R - 1) return c[2];
      [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (d) { var n = [c[0] + d[0], c[1] + d[1]]; if (n[0] >= 0 && n[1] >= 0 && n[0] < C && n[1] < R && !seen[n] && canGo(c, n)) { seen[n] = 1; q.push([n[0], n[1], c[2] + 1]); } }); }
    return 99;
  }
  function cellAt(e) { return [Math.floor((e.clientX - cv.getBoundingClientRect().left) / cell), Math.floor((e.clientY - cv.getBoundingClientRect().top) / cell)]; }
  var down = false;
  stage.style.touchAction = "none";
  stage.addEventListener("pointerdown", function (e) { down = true; move(e); });
  stage.addEventListener("pointermove", function (e) { if (down) move(e); });
  ["pointerup", "pointercancel", "pointerleave"].forEach(function (ev) { stage.addEventListener(ev, function () { down = false; }); });
  function move(e) {
    var t = cellAt(e); if (t[0] < 0 || t[1] < 0 || t[0] >= C || t[1] >= R) return;
    /* walk toward the finger one cell at a time along straight lines */
    var guard = 0;
    while ((t[0] !== pos[0] || t[1] !== pos[1]) && guard++ < 30) {
      var dx = Math.sign(t[0] - pos[0]), dy = Math.sign(t[1] - pos[1]);
      if (!(dx && step([pos[0] + dx, pos[1]])) && !(dy && step([pos[0], pos[1] + dy]))) break;
    }
  }
  document.addEventListener("keydown", function (e) {
    var k = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }[e.key];
    if (k) { e.preventDefault(); step([pos[0] + k[0], pos[1] + k[1]]); }
  });
  window.addEventListener("resize", function () { if (walls) layout(); });
  var css = document.createElement("style");
  css.textContent = ".mz-c{position:absolute;filter:drop-shadow(0 6px 10px rgba(0,0,0,.15))}" +
    ".mz-hero{position:absolute;object-fit:contain;transition:left .12s,top .12s;z-index:3;pointer-events:none;filter:drop-shadow(0 3px 3px rgba(0,0,0,.25))}" +
    ".mz-goal{position:absolute;display:grid;place-items:center;z-index:2;pointer-events:none;animation:bob 1.4s ease-in-out infinite}" +
    "@keyframes bob{50%{transform:translateY(-5px) scale(1.06)}}";
  document.head.appendChild(css);
  KY.game({ id: "maze", friend: "juno", start: function (L) {
    C = 3 + Math.floor((L - 1) / 2.5); C = Math.min(C, 14);
    var portrait = stage.clientHeight > stage.clientWidth;
    R = Math.max(3, Math.round(C * (portrait ? 1.3 : 0.7)));
    trip = TRIPS[(L - 1) % TRIPS.length]; KY.guide = trip[0];
    hero.src = "/img/friends/" + trip[0] + "-1.webp"; goal.textContent = trip[1]; goal.classList.remove("yay");
    build(); pos = [0, 0]; trail = [[0, 0]]; done = false; layout();
    KY.line("Help " + KY.FRIENDS[trip[0]].name + " find " + trip[2] + "! " + trip[1], "Can you help me find " + trip[2] + "? Slide your finger along the path!");
  } });
})();
