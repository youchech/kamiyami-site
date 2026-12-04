/* Home and games hub: say-hi friends, game filters, video list, earned-star badges. */
(function () {
  var HI = { juno: "Hi! I'm Juno. Let's go!", bo: "Hello! I'm Bo. Yum yum!", kiki: "Tweet tweet! I'm Kiki. Let's sing!", tumble: "Hi, I'm Tumble. Big hug!", dot: "Beep boop! I'm Dot. Let's learn!" };
  document.addEventListener("click", function (e) {
    var b = e.target.closest("[data-hi]"); if (!b) return;
    var id = b.dataset.hi; b.classList.remove("boing"); void b.offsetWidth; b.classList.add("boing");
    KY.sfx("pop"); KY.say(HI[id], id);
    var img = b.querySelector("img"); if (img) { var r = img.getBoundingClientRect(); KY.confetti(r.left + r.width / 2, r.top + 20, 18, [KY.FRIENDS[id].color]); }
  });
  var fb = document.querySelectorAll(".filters button");
  fb.forEach(function (b) {
    b.addEventListener("click", function () {
      fb.forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
      document.querySelectorAll(".gcard").forEach(function (c) { c.hidden = !(b.dataset.f === "all" || c.dataset.skill === b.dataset.f); });
    });
  });
  document.querySelectorAll(".gcard").forEach(function (c) {
    var slug = c.getAttribute("href").split("/")[2], p = KY.prog(slug), done = Object.keys(p.st).length;
    if (done) c.querySelector(".body").insertAdjacentHTML("beforeend", '<span class="won" title="Levels done">⭐ ' + done + "/30</span>");
  });
  KY.videoCards(document.getElementById("vids"), window.KY_VIDEOS);
})();
