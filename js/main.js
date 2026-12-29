"use strict";
/* Shared helpers + nav. Loaded after config.js, before release.js/builder.js. */
const $ = id => document.getElementById(id);
const slug = s => (s || "national-pour-club").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "national-pour-club";
function downloadJSON(filename, obj) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([JSON.stringify(obj, null, 2)], {type: "application/json"}));
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}
/* Open Gmail web compose in a new tab (a plain email link does nothing
   useful when no desktop mail client is set up). The sender still
   attaches the downloaded file by hand — browsers can't do it. */
function gmailComposeUrl(subject, body) {
  return "https://mail.google.com/mail/?view=cm&fs=1" +
    "&to=" + encodeURIComponent(CONFIG.clubEmail) +
    "&su=" + encodeURIComponent(subject) +
    "&body=" + encodeURIComponent(body);
}
function emailClub(subject, body) {
  window.open(gmailComposeUrl(subject, body), "_blank", "noopener");
}
/* Est. year: digits only, max 4. */
function restrictYearInput(el) {
  if (!el) return;
  el.addEventListener("input", () => {
    el.value = el.value.replace(/\D/g, "").slice(0, 4);
  });
}
const isValidYear = v => /^\d{4}$/.test(String(v || "").trim());

/* ---------- nav highlight (by page) ---------- */
function markNav() {
  const page = location.pathname.split("/").pop() || "index.html";
  const key = page === "release.html" ? "release" : page === "builder.html" ? "builder" : page === "bars.html" ? "bars" : "home";
  document.querySelectorAll("[data-nav]").forEach(a => a.classList.toggle("active", a.dataset.nav === key));
}
markNav();
