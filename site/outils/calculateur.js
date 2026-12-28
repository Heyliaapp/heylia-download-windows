// Calculateur de poids de vidéo — calcul 100 % dans le navigateur.
(function () {
  var en = (document.documentElement.lang || "").slice(0, 2) === "en";
  var L = en ? {
    mo: "MB", go: "GB", total: "Estimated size", rate: "Total bitrate", dur: "Length",
    perMin: "Per minute", detail: "Decimal units: 1 MB = 1,000,000 bytes, 1 GB = 1,000,000,000 bytes.",
    mib: "In Windows (MiB)", bad: "Enter a length and bitrates of zero or more.", zero: "Enter a length greater than zero."
  } : {
    mo: "Mo", go: "Go", total: "Poids estimé", rate: "Débit total", dur: "Durée",
    perMin: "Par minute", detail: "Unités décimales : 1 Mo = 1 000 000 octets, 1 Go = 1 000 000 000 octets.",
    mib: "Dans Windows (Mio)", bad: "Entrez une durée et des débits de zéro ou plus.", zero: "Entrez une durée plus grande que zéro."
  };
  var ids = ["c-h", "c-m", "c-s", "c-vb", "c-ab"];
  var el = {}; ids.forEach(function (i) { el[i] = document.getElementById(i); });
  var out = document.getElementById("c-out");
  if (!out) return;
  function num(i) { var v = parseFloat(String(el[i].value).replace(",", ".")); return v; }
  function fmt(n, d) { return n.toLocaleString(en ? "en-CA" : "fr-CA", { maximumFractionDigits: d, minimumFractionDigits: 0 }); }
  function hms(sec) {
    sec = Math.round(sec);
    var h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60), s = sec % 60;
    return (h ? h + " h " : "") + m + " min " + s + " s";
  }
  function calc() {
    var h = num("c-h") || 0, m = num("c-m") || 0, s = num("c-s") || 0, vb = num("c-vb") || 0, ab = num("c-ab") || 0;
    if ([h, m, s, vb, ab].some(function (v) { return isNaN(v) || v < 0; })) { out.innerHTML = "<p class=\"tool-error\">" + L.bad + "</p>"; return; }
    var sec = h * 3600 + m * 60 + s;
    if (sec <= 0) { out.innerHTML = "<p class=\"tool-error\">" + L.zero + "</p>"; return; }
    var bps = vb * 1e6 + ab * 1e3;
    var bytes = sec * bps / 8;
    var mo = bytes / 1e6, go = bytes / 1e9, mib = bytes / 1048576;
    var perMin = 60 * bps / 8 / 1e6;
    out.innerHTML = "<p class=\"tool-big\"><span>" + L.total + "</span><strong>" + fmt(mo, 2) + " " + L.mo + "</strong> <span class=\"tool-sub\">(" + fmt(go, 3) + " " + L.go + ")</span></p>" +
      "<dl class=\"tool-dl\">" +
      "<dt>" + L.dur + "</dt><dd>" + hms(sec) + "</dd>" +
      "<dt>" + L.rate + "</dt><dd>" + fmt(bps / 1e6, 3) + (en ? " Mbps" : " Mb/s") + "</dd>" +
      "<dt>" + L.perMin + "</dt><dd>" + fmt(perMin, 2) + " " + L.mo + "</dd>" +
      "<dt>" + L.mib + "</dt><dd>" + fmt(mib, 2) + " " + (en ? "MiB" : "Mio") + "</dd>" +
      "</dl><p class=\"tool-hint\">" + L.detail + "</p>";
  }
  ids.forEach(function (i) { el[i].addEventListener("input", calc); });
  Array.prototype.forEach.call(document.querySelectorAll(".presets .chip[data-vb]"), function (b) {
    b.addEventListener("click", function () {
      el["c-vb"].value = b.getAttribute("data-vb");
      el["c-ab"].value = b.getAttribute("data-ab");
      Array.prototype.forEach.call(document.querySelectorAll(".presets .chip[data-vb]"), function (x) { x.classList.remove("chip-on"); x.removeAttribute("aria-pressed"); });
      b.classList.add("chip-on"); b.setAttribute("aria-pressed", "true");
      calc();
    });
  });
  var reset = document.getElementById("c-reset");
  if (reset) reset.addEventListener("click", function () {
    el["c-h"].value = 0; el["c-m"].value = 1; el["c-s"].value = 0; el["c-vb"].value = 8; el["c-ab"].value = 192;
    Array.prototype.forEach.call(document.querySelectorAll(".presets .chip"), function (x) { x.classList.remove("chip-on"); x.removeAttribute("aria-pressed"); });
    calc();
  });
  var form = document.getElementById("calc");
  if (form) form.addEventListener("submit", function (e) { e.preventDefault(); calc(); });
  calc();
})();
