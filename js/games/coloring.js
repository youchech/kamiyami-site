/* Coloring Fun: pick a color, tap a part of the picture to fill it. */
(function () {
  var stage = document.getElementById("play");
  var S = 'stroke="#2b2340" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"';
  var PICS = [
    ["house", "a happy house",
      '<rect class="r" x="0" y="300" width="600" height="120" fill="#fff"/>' +
      '<circle class="r" cx="510" cy="80" r="48" fill="#fff"/>' +
      '<path class="r" d="M150 200 L300 80 L450 200 Z" fill="#fff"/>' +
      '<rect class="r" x="170" y="200" width="260" height="170" fill="#fff"/>' +
      '<rect class="r" x="270" y="270" width="60" height="100" rx="30" fill="#fff"/>' +
      '<rect class="r" x="190" y="225" width="56" height="50" rx="6" fill="#fff"/>' +
      '<rect class="r" x="354" y="225" width="56" height="50" rx="6" fill="#fff"/>' +
      '<path class="r" d="M40 300 c0-60 70-60 70 0 Z" fill="#fff"/><path class="r" d="M500 300 c0-50 60-50 60 0 Z" fill="#fff"/>' +
      '<path class="r" d="M60 90 c-30 0-30-40 0-40 c10-25 60-25 70 0 c30 0 30 40 0 40 Z" fill="#fff"/>'],
    ["fish", "a silly fish",
      '<rect class="r" x="0" y="0" width="600" height="420" fill="#fff"/>' +
      '<path class="r" d="M420 210 L540 130 L520 210 L540 290 Z" fill="#fff"/>' +
      '<ellipse class="r" cx="280" cy="210" rx="170" ry="115" fill="#fff"/>' +
      '<path class="r" d="M240 110 Q300 40 360 115 Z" fill="#fff"/>' +
      '<path class="r" d="M260 230 Q300 280 330 230 Q300 250 260 230 Z" fill="#fff"/>' +
      '<path class="r" d="M300 150 Q330 210 300 270" fill="none"/>' +
      '<circle class="r" cx="190" cy="180" r="26" fill="#fff"/><circle cx="196" cy="182" r="10" fill="#2b2340"/>' +
      '<path class="r" d="M120 225 Q140 240 160 228" fill="none"/>' +
      '<circle class="r" cx="80" cy="90" r="22" fill="#fff"/><circle class="r" cx="120" cy="50" r="14" fill="#fff"/><circle class="r" cx="560" cy="380" r="18" fill="#fff"/>'],
    ["flower", "a sunny flower",
      '<rect class="r" x="0" y="0" width="600" height="420" fill="#fff"/>' +
      '<path class="r" d="M290 230 L290 360 L310 360 L310 230 Z" fill="#fff"/>' +
      '<path class="r" d="M300 320 Q230 260 200 300 Q240 340 300 320 Z" fill="#fff"/><path class="r" d="M300 300 Q370 240 400 280 Q360 320 300 300 Z" fill="#fff"/>' +
      '<path class="r" d="M220 350 L380 350 L360 415 L240 415 Z" fill="#fff"/>' +
      [0, 60, 120, 180, 240, 300].map(function (a) { return '<ellipse class="r" cx="300" cy="105" rx="34" ry="58" fill="#fff" transform="rotate(' + a + ' 300 160)"/>'; }).join("") +
      '<circle class="r" cx="300" cy="160" r="42" fill="#fff"/>' +
      '<path d="M285 165 Q300 180 315 165" ' + 'fill="none"/><circle cx="288" cy="150" r="5" fill="#2b2340"/><circle cx="312" cy="150" r="5" fill="#2b2340"/>' +
      '<path class="r" d="M70 80 l12 26 28 3-21 19 6 28-25-15-25 15 6-28-21-19 28-3z" fill="#fff"/><path class="r" d="M520 60 l10 20 22 3-16 15 4 22-20-11-20 11 4-22-16-15 22-3z" fill="#fff"/>'],
    ["rocket", "a zooming rocket",
      '<rect class="r" x="0" y="0" width="600" height="420" fill="#fff"/>' +
      '<path class="r" d="M260 330 Q300 420 340 330 Z" fill="#fff"/>' +
      '<path class="r" d="M250 270 L200 330 L250 320 Z" fill="#fff"/><path class="r" d="M350 270 L400 330 L350 320 Z" fill="#fff"/>' +
      '<path class="r" d="M300 40 Q380 120 360 330 L240 330 Q220 120 300 40 Z" fill="#fff"/>' +
      '<path class="r" d="M262 100 Q300 30 338 100 Z" fill="#fff"/>' +
      '<circle class="r" cx="300" cy="190" r="38" fill="#fff"/>' +
      '<circle class="r" cx="90" cy="100" r="40" fill="#fff"/><path class="r" d="M40 110 Q90 80 140 100" fill="none"/>' +
      '<path class="r" d="M500 80 l10 20 22 3-16 15 4 22-20-11-20 11 4-22-16-15 22-3z" fill="#fff"/><path class="r" d="M480 300 l8 16 18 2-13 12 3 18-16-9-16 9 3-18-13-12 18-2z" fill="#fff"/>'],
    ["ice", "a big ice cream",
      '<rect class="r" x="0" y="0" width="600" height="420" fill="#fff"/>' +
      '<path class="r" d="M230 230 L300 410 L370 230 Z" fill="#fff"/>' +
      '<circle class="r" cx="250" cy="205" r="58" fill="#fff"/><circle class="r" cx="350" cy="205" r="58" fill="#fff"/>' +
      '<circle class="r" cx="300" cy="140" r="64" fill="#fff"/>' +
      '<circle class="r" cx="300" cy="62" r="20" fill="#fff"/><path d="M300 42 Q310 20 330 18" fill="none"/>' +
      '<rect class="r" x="40" y="320" width="120" height="60" rx="30" fill="#fff"/><rect class="r" x="450" y="60" width="110" height="50" rx="25" fill="#fff"/>']
  ];
  var COLORS = ["#F2453D", "#FF9A2E", "#FFD23C", "#4CBF4C", "#2EC4B6", "#3D8BF2", "#8E5BE8", "#FF8FC7", "#9A6234", "#2b2340", "#ffffff", "#bfe6ff"];
  var cur = COLORS[0], idx = 0, filled;
  KY.setGuide("tumble", 2);
  KY.levels("#lv", PICS.map(function (p) { return ({ house: "🏠", fish: "🐟", flower: "🌼", rocket: "🚀", ice: "🍦" })[p[0]] + " " + p[0].replace("ice", "ice cream"); }), 0, function (i) { idx = i; draw(); });
  stage.innerHTML = '<div class="cl-wrap"><div class="cl-pic"></div><div class="cl-pal"></div><div class="cl-act"><button class="btn small white" data-clear>🧽 Clear</button><button class="btn small purple" data-save>💾 Save picture</button></div></div>';
  var pic = stage.querySelector(".cl-pic"), pal = stage.querySelector(".cl-pal");
  COLORS.forEach(function (c, i) {
    var b = KY.el("button", { class: "cl-c" + (i === 0 ? " on" : ""), "aria-label": "Color " + (i + 1), style: "background:" + c });
    b.onclick = function () { cur = c; pal.querySelectorAll(".cl-c").forEach(function (x) { x.classList.remove("on"); }); b.classList.add("on"); KY.sfx("tap"); };
    pal.appendChild(b);
  });
  function draw() {
    filled = 0;
    var p = PICS[idx];
    pic.innerHTML = '<svg viewBox="0 0 600 420" xmlns="http://www.w3.org/2000/svg"><g ' + S + ">" + p[2] + "</g></svg>";
    pic.querySelectorAll(".r").forEach(function (r) {
      r.addEventListener("click", function () {
        if (r.getAttribute("fill") === "#fff") filled++;
        r.setAttribute("fill", cur); KY.sfx("pop");
        var total = pic.querySelectorAll(".r").length;
        if (filled === total) { filled = -999; KY.addStar("coloring"); KY.sfx("win"); KY.confetti(null, null, 80); KY.line("Beautiful! ⭐", "Wow! What a beautiful picture!"); }
      });
    });
    KY.line("Color " + p[1] + "!", "Pick a color, then tap the picture. Let's color " + p[1] + "!");
  }
  stage.querySelector("[data-clear]").onclick = function () { draw(); };
  stage.querySelector("[data-save]").onclick = function () {
    var svg = pic.querySelector("svg"), xml = new XMLSerializer().serializeToString(svg);
    var img = new Image(), c = document.createElement("canvas"); c.width = 1200; c.height = 840;
    img.onload = function () {
      var g = c.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, 1200, 840); g.drawImage(img, 0, 0, 1200, 840);
      g.font = "700 34px Fredoka, sans-serif"; g.fillStyle = "#7B4FD6"; g.fillText("kamiyami.com", 960, 820);
      var a = document.createElement("a"); a.download = "kamiyami-kids-coloring.png"; a.href = c.toDataURL("image/png"); a.click();
    };
    img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(xml);
  };
  var css = document.createElement("style");
  css.textContent = ".cl-wrap{position:absolute;inset:70px 12px 12px;display:flex;flex-direction:column;align-items:center;gap:10px}" +
    ".cl-pic{flex:1;min-height:0;width:100%;display:flex;justify-content:center}" +
    ".cl-pic svg{height:100%;max-width:100%;background:#fff;border-radius:20px;box-shadow:0 6px 16px rgba(0,0,0,.12)}" +
    ".cl-pic .r{cursor:pointer;transition:fill .2s}" +
    ".cl-pal{display:flex;flex-wrap:wrap;justify-content:center;gap:8px;max-width:640px}" +
    ".cl-c{width:clamp(40px,9vw,52px);height:clamp(40px,9vw,52px);border-radius:50%;border:4px solid #fff;box-shadow:0 3px 0 rgba(0,0,0,.15);cursor:pointer}" +
    ".cl-c.on{transform:scale(1.18);box-shadow:0 0 0 4px #2b2340}" +
    ".cl-act{display:flex;gap:10px}";
  document.head.appendChild(css);
  draw();
})();
