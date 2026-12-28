"use strict";
/* Shared helpers + nav. Loaded after config.js, before release.js/builder.js. */
const $ = id => document.getElementById(id);
const slug = s => (s || "national-player-club").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "national-player-club";
function downloadJSON(filename, obj) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([JSON.stringify(obj, null, 2)], {type: "application/json"}));
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}
function mailto(subject, body) {
  location.href = "mailto:" + CONFIG.clubEmail + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);
}

/* ---------- nav highlight ---------- */
function markNav() {
  const hash = (location.hash || "#home").slice(1);
  document.querySelectorAll("[data-nav]").forEach(a => a.classList.toggle("active", a.dataset.nav === hash));
}
addEventListener("hashchange", markNav);
markNav();
