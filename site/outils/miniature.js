// Extracteur de miniature YouTube — prépare les liens i.ytimg.com, sans serveur.
(function () {
  var en = (document.documentElement.lang || "").slice(0, 2) === "en";
  var L = en ? {
    bad: "This does not look like a YouTube link or an 11-character video ID.",
    id: "Video ID", open: "Open", copy: "Copy link", copied: "Copied", size: "Usual size",
    sizes: { maxresdefault: "1280 × 720 (not available for every video)", sddefault: "640 × 480", hqdefault: "480 × 360", mqdefault: "320 × 180" }
  } : {
    bad: "Ce texte ne ressemble pas à un lien YouTube ni à un ID de vidéo de 11 caractères.",
    id: "ID de la vidéo", open: "Ouvrir", copy: "Copier le lien", copied: "Copié", size: "Taille habituelle",
    sizes: { maxresdefault: "1280 × 720 (pas disponible pour toutes les vidéos)", sddefault: "640 × 480", hqdefault: "480 × 360", mqdefault: "320 × 180" }
  };
  var form = document.getElementById("thumb"), input = document.getElementById("t-in"), out = document.getElementById("t-out");
  if (!form) return;
  var ID = /^[A-Za-z0-9_-]{11}$/;
  function extract(raw) {
    var s = String(raw || "").trim();
    if (!s) return null;
    if (ID.test(s)) return s;
    var u;
    try { u = new URL(/^https?:\/\//i.test(s) ? s : "https://" + s); } catch (e) { return null; }
    var host = u.hostname.toLowerCase().replace(/^(www|m|music)\./, "");
    var cand = null;
    if (host === "youtu.be") cand = u.pathname.split("/")[1];
    else if (host === "youtube.com" || host === "youtube-nocookie.com") {
      if (u.pathname === "/watch") cand = u.searchParams.get("v");
      else {
        var m = u.pathname.match(/^\/(?:shorts|embed|live|v|e)\/([^\/?#]+)/);
        if (m) cand = m[1];
        else if (u.searchParams.get("v")) cand = u.searchParams.get("v");
      }
    } else if (host === "i.ytimg.com" || host === "img.youtube.com") {
      var m2 = u.pathname.match(/^\/vi(?:_webp)?\/([^\/]+)\//);
      if (m2) cand = m2[1];
    }
    return cand && ID.test(cand) ? cand : null;
  }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;" }[c]; }); }
  function run() {
    var id = extract(input.value);
    if (!id) { out.innerHTML = input.value.trim() ? "<p class=\"tool-error\">" + L.bad + "</p>" : ""; return; }
    var names = ["maxresdefault", "sddefault", "hqdefault", "mqdefault"];
    var h = "<p><strong>" + L.id + " :</strong> <code>" + esc(id) + "</code></p><ul class=\"thumb-list\">";
    names.forEach(function (n) {
      var url = "https://i.ytimg.com/vi/" + id + "/" + n + ".jpg";
      h += "<li><p class=\"thumb-name\"><strong>" + n + "</strong> <span class=\"tool-sub\">" + L.sizes[n] + "</span></p>" +
        "<p class=\"thumb-url\"><a href=\"" + url + "\" target=\"_blank\" rel=\"noopener noreferrer\">" + url + "</a></p>" +
        "<p class=\"thumb-actions\"><a class=\"chip\" href=\"" + url + "\" target=\"_blank\" rel=\"noopener noreferrer\">" + L.open + "</a> " +
        "<button type=\"button\" class=\"chip chip-ghost\" data-copy=\"" + url + "\">" + L.copy + "</button></p></li>";
    });
    out.innerHTML = h + "</ul>";
  }
  form.addEventListener("submit", function (e) { e.preventDefault(); run(); });
  input.addEventListener("input", function () { if (extract(input.value)) run(); });
  input.addEventListener("paste", function () { setTimeout(run, 0); });
  out.addEventListener("click", function (e) {
    var b = e.target.closest("button[data-copy]");
    if (!b) return;
    var url = b.getAttribute("data-copy");
    function done() { var old = b.textContent; b.textContent = L.copied; setTimeout(function () { b.textContent = old; }, 1500); }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(url).then(done, function () {});
    else { var t = document.createElement("textarea"); t.value = url; document.body.appendChild(t); t.select(); try { document.execCommand("copy"); done(); } catch (x) {} document.body.removeChild(t); }
  });
})();
