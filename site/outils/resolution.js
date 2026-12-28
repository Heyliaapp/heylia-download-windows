// Vérificateur de résolution et de ratio — lecture locale, sans envoi.
// La politique de sécurité du site bloque les URL blob : les images sont lues avec createImageBitmap,
// et les dimensions des vidéos sont lues dans l'en-tête du fichier (MP4/MOV, WebM/MKV).
(function () {
  var en = (document.documentElement.lang || "").slice(0, 2) === "en";
  var L = en ? {
    dims: "Dimensions", ratio: "Aspect ratio", exact: "Exact ratio", mp: "Megapixels", orient: "Orientation",
    land: "Landscape", port: "Portrait", square: "Square", fits: "Common formats", none: "No common format matches exactly.",
    file: "File", kind: "Type", image: "Image", video: "Video", rotated: "Rotation stored in the file taken into account.",
    bad: "Enter a width and a height greater than zero.",
    unreadable: "This file could not be read. Enter its width and height manually.",
    uses: { "16:9": "horizontal video, usual YouTube format", "9:16": "vertical video, usual Shorts, TikTok and Reels format",
      "4:5": "vertical format often used for Instagram feed posts", "1:1": "square", "4:3": "older TV format", "3:2": "common camera photo format",
      "2:3": "vertical photo", "21:9": "very wide format", "5:4": "classic print format", "3:4": "vertical 4:3" }
  } : {
    dims: "Dimensions", ratio: "Ratio", exact: "Ratio exact", mp: "Mégapixels", orient: "Orientation",
    land: "Paysage (horizontale)", port: "Portrait (verticale)", square: "Carré", fits: "Formats courants", none: "Aucun format courant ne correspond exactement.",
    file: "Fichier", kind: "Type", image: "Image", video: "Vidéo", rotated: "Rotation inscrite dans le fichier prise en compte.",
    bad: "Entrez une largeur et une hauteur plus grandes que zéro.",
    unreadable: "Ce fichier n’a pas pu être lu. Entrez sa largeur et sa hauteur à la main.",
    uses: { "16:9": "vidéo horizontale, format habituel de YouTube", "9:16": "vidéo verticale, format habituel des Shorts, de TikTok et des Reels",
      "4:5": "format vertical souvent utilisé pour les publications du fil Instagram", "1:1": "carré", "4:3": "ancien format de télévision", "3:2": "format courant des photos d’appareil photo",
      "2:3": "photo verticale", "21:9": "format très large", "5:4": "format d’impression classique", "3:4": "4:3 vertical" }
  };
  var COMMON = [[16, 9], [9, 16], [4, 5], [1, 1], [4, 3], [3, 4], [3, 2], [2, 3], [21, 9], [5, 4]];
  var wEl = document.getElementById("r-w"), hEl = document.getElementById("r-h"), out = document.getElementById("r-out");
  var drop = document.getElementById("r-drop"), fileEl = document.getElementById("r-file"), clearBtn = document.getElementById("r-clear");
  if (!out) return;
  function gcd(a, b) { a = Math.round(a); b = Math.round(b); while (b) { var t = b; b = a % b; a = t; } return a || 1; }
  function fmt(n, d) { return n.toLocaleString(en ? "en-CA" : "fr-CA", { maximumFractionDigits: d }); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;" }[c]; }); }

  function show(w, h, info) {
    if (!(w > 0) || !(h > 0)) { out.innerHTML = "<p class=\"tool-error\">" + L.bad + "</p>"; return; }
    var g = gcd(w, h), rw = Math.round(w) / g, rh = Math.round(h) / g;
    var r = w / h;
    var matches = [];
    COMMON.forEach(function (c) { if (Math.abs(r - c[0] / c[1]) / (c[0] / c[1]) < 0.01) matches.push(c[0] + ":" + c[1]); });
    var simple = (rw <= 50 && rh <= 50) ? rw + ":" + rh : null;
    var orient = Math.abs(r - 1) < 0.001 ? L.square : (r > 1 ? L.land : L.port);
    var dec = r >= 1 ? fmt(r, 3) + ":1" : "1:" + fmt(1 / r, 3);
    var h1 = "<dl class=\"tool-dl\">";
    if (info && info.name) h1 += "<dt>" + L.file + "</dt><dd>" + esc(info.name) + " (" + (info.video ? L.video : L.image) + ")</dd>";
    h1 += "<dt>" + L.dims + "</dt><dd>" + fmt(w, 0) + " × " + fmt(h, 0) + " px</dd>" +
      "<dt>" + L.ratio + "</dt><dd><strong>" + (matches.length ? matches.join(", ") : (simple || dec)) + "</strong>" + (simple && !matches.length ? "" : "") + "</dd>" +
      "<dt>" + L.exact + "</dt><dd>" + (simple || (rw + ":" + rh)) + " (" + dec + ")</dd>" +
      "<dt>" + L.mp + "</dt><dd>" + fmt(w * h / 1e6, 2) + " MP</dd>" +
      "<dt>" + L.orient + "</dt><dd>" + orient + "</dd></dl>";
    h1 += "<p><strong>" + L.fits + "</strong></p>";
    if (matches.length) h1 += "<ul>" + matches.map(function (m) { return "<li><strong>" + m + "</strong>" + (L.uses[m] ? " : " + L.uses[m] : "") + "</li>"; }).join("") + "</ul>";
    else h1 += "<p>" + L.none + "</p>";
    if (info && info.rotated) h1 += "<p class=\"tool-hint\">" + L.rotated + "</p>";
    out.innerHTML = h1;
  }

  function fromInputs() {
    if (wEl.value === "" && hEl.value === "") { out.innerHTML = ""; return; }
    show(parseFloat(wEl.value), parseFloat(hEl.value));
  }
  wEl.addEventListener("input", fromInputs);
  hEl.addEventListener("input", fromInputs);

  // ---------- MP4 / MOV (ISO BMFF)
  function mp4Dims(buf) {
    var dv = new DataView(buf), n = buf.byteLength;
    function type(o) { return String.fromCharCode(dv.getUint8(o), dv.getUint8(o + 1), dv.getUint8(o + 2), dv.getUint8(o + 3)); }
    function boxes(start, end, cb) {
      var o = start;
      while (o + 8 <= end) {
        var size = dv.getUint32(o), t = type(o + 4), hdr = 8;
        if (size === 1) { if (o + 16 > end) break; size = dv.getUint32(o + 8) * 4294967296 + dv.getUint32(o + 12); hdr = 16; }
        else if (size === 0) size = end - o;
        if (size < hdr || o + size > end) break;
        if (cb(t, o + hdr, o + size) === false) return;
        o += size;
      }
    }
    var found = null;
    boxes(0, n, function (t, s, e) {
      if (t !== "moov") return;
      boxes(s, e, function (t2, s2, e2) {
        if (t2 !== "trak" || found) return;
        var w = 0, h = 0, rot = false, video = false;
        boxes(s2, e2, function (t3, s3) {
          if (t3 === "tkhd") {
            var v = dv.getUint8(s3);
            var m = s3 + (v === 1 ? 4 + 16 + 4 + 4 + 8 : 4 + 8 + 4 + 4 + 4) + 8 + 8;
            var a = dv.getInt32(m) / 65536, b = dv.getInt32(m + 4) / 65536, c = dv.getInt32(m + 12) / 65536, d = dv.getInt32(m + 16) / 65536;
            w = dv.getUint32(m + 36) / 65536; h = dv.getUint32(m + 40) / 65536;
            if (Math.abs(b) > 0.5 && Math.abs(c) > 0.5 && Math.abs(a) < 0.5 && Math.abs(d) < 0.5) rot = true;
          } else if (t3 === "mdia") {
            boxes(s3, e2, function (t4, s4) { if (t4 === "hdlr" && type(s4 + 8) === "vide") video = true; });
          }
        });
        if (video && w > 0 && h > 0) found = { w: rot ? h : w, h: rot ? w : h, rotated: rot };
      });
    });
    return found;
  }

  // ---------- WebM / MKV (EBML)
  function ebmlDims(buf) {
    var u = new Uint8Array(buf), n = u.length;
    function vint(o, keepMarker) {
      var first = u[o]; if (!first) return null;
      var len = 1, mask = 0x80;
      while (len <= 8 && !(first & mask)) { mask >>= 1; len++; }
      if (len > 8 || o + len > n) return null;
      var val = keepMarker ? first : (first & (mask - 1)), unknown = !keepMarker && (first & (mask - 1)) === mask - 1;
      for (var i = 1; i < len; i++) { val = val * 256 + u[o + i]; if (u[o + i] !== 0xff) unknown = false; }
      return { len: len, val: val, unknown: unknown };
    }
    var res = { w: 0, h: 0, dw: 0, dh: 0 };
    function walk(start, end, depth) {
      var o = start;
      while (o < end && depth < 8) {
        var id = vint(o, true); if (!id) return;
        var sz = vint(o + id.len, false); if (!sz) return;
        var ds = o + id.len + sz.len;
        var de = sz.unknown ? end : Math.min(end, ds + sz.val);
        var I = id.val;
        if (I === 0x18538067 || I === 0x1654AE6B || I === 0xAE || I === 0xE0) walk(ds, de, depth + 1);
        else if (I === 0xB0 && !res.w) res.w = readUint(ds, de - ds);
        else if (I === 0xBA && !res.h) res.h = readUint(ds, de - ds);
        else if (I === 0x54B0 && !res.dw) res.dw = readUint(ds, de - ds);
        else if (I === 0x54BA && !res.dh) res.dh = readUint(ds, de - ds);
        if (sz.unknown) return;
        o = de;
      }
    }
    function readUint(o, len) { var v = 0; for (var i = 0; i < len; i++) v = v * 256 + u[o + i]; return v; }
    if (n < 4 || u[0] !== 0x1a || u[1] !== 0x45 || u[2] !== 0xdf || u[3] !== 0xa3) return null;
    walk(0, n, 0);
    var w = res.dw || res.w, h = res.dh || res.h;
    return w > 0 && h > 0 ? { w: w, h: h } : null;
  }

  function handleFile(f) {
    if (!f) return;
    var isVideo = /^video\//.test(f.type) || /\.(mp4|mov|m4v|webm|mkv)$/i.test(f.name);
    if (!isVideo && window.createImageBitmap) {
      createImageBitmap(f).then(function (bm) {
        wEl.value = bm.width; hEl.value = bm.height;
        show(bm.width, bm.height, { name: f.name, video: false });
        if (bm.close) bm.close();
      }, function () { out.innerHTML = "<p class=\"tool-error\">" + L.unreadable + "</p>"; });
      return;
    }
    var fr = new FileReader();
    fr.onload = function () {
      var buf = fr.result, d = null;
      try { d = ebmlDims(buf) || mp4Dims(buf); } catch (e) { d = null; }
      if (!d) { out.innerHTML = "<p class=\"tool-error\">" + L.unreadable + "</p>"; return; }
      wEl.value = Math.round(d.w); hEl.value = Math.round(d.h);
      show(d.w, d.h, { name: f.name, video: true, rotated: d.rotated });
    };
    fr.onerror = function () { out.innerHTML = "<p class=\"tool-error\">" + L.unreadable + "</p>"; };
    fr.readAsArrayBuffer(f);
  }
  fileEl.addEventListener("change", function () { handleFile(fileEl.files[0]); });
  ["dragenter", "dragover"].forEach(function (ev) { drop.addEventListener(ev, function (e) { e.preventDefault(); drop.classList.add("drop-on"); }); });
  ["dragleave", "drop"].forEach(function (ev) { drop.addEventListener(ev, function (e) { e.preventDefault(); drop.classList.remove("drop-on"); }); });
  drop.addEventListener("drop", function (e) { if (e.dataTransfer && e.dataTransfer.files.length) handleFile(e.dataTransfer.files[0]); });
  drop.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); fileEl.click(); } });
  clearBtn.addEventListener("click", function () { wEl.value = ""; hEl.value = ""; fileEl.value = ""; out.innerHTML = ""; wEl.focus(); });
})();
