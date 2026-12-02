(function () {
  var root = document.documentElement;
  try {
    var saved = localStorage.getItem("theme");
    if (saved === "light" || saved === "dark") root.setAttribute("data-theme", saved);
  } catch (e) {}

  var toggle = document.querySelector(".theme-toggle");
  if (toggle) toggle.addEventListener("click", function () {
    var current = root.getAttribute("data-theme") ||
      (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
    var next = current === "dark" ? "light" : "dark";
    root.setAttribute("data-theme", next);
    try { localStorage.setItem("theme", next); } catch (e) {}
  });

  var year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();
})();

(function () {
  // Open a connector's section when the address points at it, and all of them for printing.
  function openTarget() {
    var id = decodeURIComponent(location.hash.slice(1));
    var el = id && document.getElementById(id);
    if (el && el.tagName === "DETAILS") { el.open = true; el.scrollIntoView(); }
  }
  openTarget();
  window.addEventListener("hashchange", openTarget);
  window.addEventListener("beforeprint", function () {
    var all = document.querySelectorAll("details.service");
    for (var i = 0; i < all.length; i++) all[i].open = true;
  });
})();

(function () {
  // Waiting list: load the Tally form only when asked, so the page contacts no third party before then.
  var box = document.querySelector(".waitlist[data-form]");
  if (!box) return;
  var button = box.querySelector(".waitlist-open");
  var frame = null;

  // Where the visitor came from (?ref=linkedin or ?utm_source=...), passed to the form as a hidden field.
  function source() {
    var params = new URLSearchParams(location.search);
    var value = (params.get("ref") || params.get("utm_source") || "").toLowerCase();
    return /^[a-z0-9_-]{1,40}$/.test(value) ? value : "";
  }

  function open() {
    if (frame) return;
    var src = "https://tally.so/embed/" + encodeURIComponent(box.getAttribute("data-form")) +
      "?alignLeft=1&hideTitle=1&dynamicHeight=1";
    var from = source();
    if (from) src += "&source=" + encodeURIComponent(from);
    frame = document.createElement("iframe");
    frame.className = "waitlist-frame";
    frame.src = src;
    frame.title = box.getAttribute("data-title") || "";
    box.replaceChild(frame, button);
  }

  if (button) button.addEventListener("click", function () { open(); frame.focus(); });

  // A "join the waiting list" link is already a request: open the form as well as scrolling to it.
  var links = document.querySelectorAll("a.waitlist-link");
  for (var i = 0; i < links.length; i++) links[i].addEventListener("click", open);

  // Tally reports the form's height through postMessage; follow it to avoid an inner scrollbar.
  window.addEventListener("message", function (event) {
    if (!frame || event.origin !== "https://tally.so" || event.source !== frame.contentWindow) return;
    var data = event.data;
    try { if (typeof data === "string") data = JSON.parse(data); } catch (e) { return; }
    if (data && data.event === "Tally.FormResized" && data.payload && data.payload.height > 0) {
      frame.style.height = (data.payload.height + 16) + "px";
    }
  });
})();
