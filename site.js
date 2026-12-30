/* Removes what the previous version of this site saved in the browser, then handles the video player. */
try { localStorage.clear(); } catch (e) {}
if ("serviceWorker" in navigator) navigator.serviceWorker.getRegistrations().then(function (r) { r.forEach(function (x) { x.unregister(); }); });
if (window.caches) caches.keys().then(function (k) { k.forEach(function (n) { caches.delete(n); }); });
document.addEventListener("click", function (ev) {
  var b = ev.target.closest(".play"); if (!b) return;
  var f = document.createElement("iframe");
  f.src = "https://www.youtube-nocookie.com/embed/" + b.dataset.id + "?autoplay=1&rel=0";
  f.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen"; f.title = b.getAttribute("aria-label");
  var d = document.createElement("div"); d.className = "play"; d.append(f); b.replaceWith(d);
});
