"use strict";
/* Roster builder: staff stack state, preview, photo handling, roster download/load, order email. Depends on config.js + main.js helpers. */
/* Printer limits (config.js): 1-14 bartender designs per order,
   minimum print run 25 cards per bartender. */
const MAX_BARTENDERS = CONFIG.maxBartendersPerOrder || 14;
const MIN_CARDS_PER_BARTENDER = CONFIG.minCardsPerBartender || 25;
/* ---------- roster builder ---------- */
function blankBartender(n) {
  return {name: "", role: "BARTENDER", est: "", bar: "", num: String(n).padStart(3, "0"), rarity: "COMMON",
    drinks: [{name: "", power: 50, flavor: ""}, {name: "", power: 50, flavor: ""}], photo: null};
}
let roster = [{
  name: "NAME HERE", role: "BARTENDER", est: "2026", bar: "YOUR BAR NAME", num: "001", rarity: "COMMON",
  drinks: [
    {name: "Signature Drink One", power: 80, flavor: "Your first signature pour."},
    {name: "Signature Drink Two", power: 60, flavor: "Your second signature pour."}
  ],
  photo: null
}];
let selected = 0;
const fields = ["name", "role", "est", "bar", "num", "rarity"];
function current() { return roster[selected]; }
function syncFormFromCurrent() {
  const b = current();
  fields.forEach(f => { $(f).value = b[f] || ""; });
  $("d1").value = b.drinks[0].name; $("p1").value = b.drinks[0].power; $("f1").value = b.drinks[0].flavor;
  $("d2").value = b.drinks[1].name; $("p2").value = b.drinks[1].power; $("f2").value = b.drinks[1].flavor;
  $("photo").value = "";
}
function syncCurrentFromForm() {
  const b = current();
  fields.forEach(f => { b[f] = $(f).value; });
  b.drinks = [
    {name: $("d1").value, power: +$("p1").value || 0, flavor: $("f1").value},
    {name: $("d2").value, power: +$("p2").value || 0, flavor: $("f2").value}
  ];
}
function renderRosterList() {
  const list = $("rosterList");
  list.innerHTML = "";
  roster.forEach((b, i) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.textContent = (b.num || String(i + 1).padStart(3, "0")) + " · " + (b.name || "New bartender");
    btn.className = i === selected ? "selected" : "";
    btn.onclick = () => { syncCurrentFromForm(); selected = i; syncFormFromCurrent(); renderAll(); };
    list.appendChild(btn);
  });
  $("removeBartender").disabled = roster.length <= 1;
  const atMax = roster.length >= MAX_BARTENDERS;
  $("addBartender").disabled = atMax;
  $("addBartender").title = atMax
    ? "Maximum " + MAX_BARTENDERS + " bartenders per order — start a second order for more."
    : "";
  $("rosterCount").textContent = "Roster: " + roster.length + " of " + MAX_BARTENDERS + " bartenders" +
    (atMax ? " — maximum reached; a larger staff needs a second order." : ".");
}
function renderPreview() {
  const b = current();
  $("cname").textContent = b.name || "YOUR NAME";
  $("csub").textContent = (b.role || "BARTENDER") + " - " + (b.bar || "YOUR BAR");
  $("cest").textContent = b.est ? "Est. " + b.est : "";
  $("cnum").textContent = b.num || "";
  $("cd1").textContent = b.drinks[0].name; $("cp1").textContent = b.drinks[0].power; $("cf1").textContent = b.drinks[0].flavor;
  $("cd2").textContent = b.drinks[1].name; $("cp2").textContent = b.drinks[1].power; $("cf2").textContent = b.drinks[1].flavor;
  $("cfoot").textContent = "Series 1 - No. " + b.num + " - " + b.rarity;
  $("cphoto").src = b.photo || "assets/logo-transparent.png";
}
function renderAll() { renderRosterList(); renderPreview(); }
["name","role","est","bar","num","rarity","d1","p1","f1","d2","p2","f2"].forEach(id =>
  $(id).addEventListener("input", () => { syncCurrentFromForm(); renderAll(); }));
$("addBartender").onclick = () => {
  if (roster.length >= MAX_BARTENDERS) {
    $("builderStatus").textContent = "Maximum " + MAX_BARTENDERS + " bartenders per order (printer limit). " +
      "Send this roster as one order and start a second roster for the rest of the staff.";
    return;
  }
  syncCurrentFromForm();
  const next = blankBartender(roster.length + 1);
  next.bar = current().bar;
  roster.push(next);
  selected = roster.length - 1;
  syncFormFromCurrent(); renderAll();
  $("builderStatus").textContent = "Added bartender " + roster.length + " of " + MAX_BARTENDERS + ". Fill in their card on the left." +
    (roster.length >= MAX_BARTENDERS ? " That's the per-order maximum — a larger staff needs a second order." : "");
  $("name").focus();
};
$("removeBartender").onclick = () => {
  if (roster.length <= 1) return;
  const removed = current().name || "that bartender";
  roster.splice(selected, 1);
  selected = Math.max(0, selected - 1);
  syncFormFromCurrent(); renderAll();
  $("builderStatus").textContent = "Removed " + removed + ". Roster now has " + roster.length + ".";
};
$("photo").addEventListener("change", e => {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(1, 1000 / img.width);
      const c = document.createElement("canvas");
      c.width = Math.round(img.width * scale); c.height = Math.round(img.height * scale);
      c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
      current().photo = c.toDataURL("image/jpeg", 0.88);
      renderPreview();
      $("builderStatus").textContent = "Photo added for " + (current().name || "selected bartender") + " and resized for the roster file.";
    };
    img.src = reader.result;
  };
  reader.readAsDataURL(file);
});
function rosterFile() {
  syncCurrentFromForm();
  return {
    club: "National Pour Club",
    type: "bar-roster",
    version: 2,
    exportedAt: new Date().toISOString(),
    bartenders: roster.map(b => ({
      name: b.name, role: b.role, est: b.est, bar: b.bar, num: b.num, rarity: b.rarity,
      drinks: b.drinks, photo: b.photo || null
    }))
  };
}
function invalidYears(data) {
  return data.bartenders.filter(b => !isValidYear(b.est))
    .map(b => (b.name || "a bartender") + " needs a 4-digit Est. year");
}
function rosterWarnings(data) {
  const warnings = [];
  data.bartenders.forEach((b, i) => {
    if (!b.name) warnings.push("bartender " + (i + 1) + " has no name");
    if (!b.photo) warnings.push((b.name || "bartender " + (i + 1)) + " has no uploaded photo");
  });
  return warnings;
}
$("saveRoster").onclick = () => {
  const data = rosterFile(), warnings = rosterWarnings(data);
  const badYears = invalidYears(data);
  if (badYears.length) { $("builderStatus").textContent = "Fix the Est. year first: " + badYears.join("; ") + "."; return; }
  const barName = data.bartenders[0] && data.bartenders[0].bar;
  downloadJSON(slug(barName) + "-npc-roster.json", data);
  $("builderStatus").textContent = "Roster downloaded: " + data.bartenders.length + " bartender(s) in one file." +
    (warnings.length ? " Heads up: " + warnings.join("; ") + "." : " Every card has a photo.");
};
$("loadRoster").addEventListener("change", e => {
  const file = e.target.files[0];
  if (!file) return;
  file.text().then(t => {
    const d = JSON.parse(t);
    let list = null;
    if (Array.isArray(d.bartenders)) list = d.bartenders;
    else if (d.name) list = [d]; /* old single-card file */
    if (!list || !list.length) throw new Error("No bartenders found in that file.");
    if (list.length > MAX_BARTENDERS) throw new Error("That roster has " + list.length + " bartenders, over the " +
      MAX_BARTENDERS + "-per-order printer maximum. Split it into two orders of " + MAX_BARTENDERS + " or fewer.");
    roster = list.map((b, i) => ({
      name: b.name || "", role: b.role || "BARTENDER", est: String(b.est || "").replace(/\D/g, "").slice(0, 4), bar: b.bar || "",
      num: b.num || String(i + 1).padStart(3, "0"), rarity: b.rarity || "COMMON",
      drinks: [
        {name: (b.drinks && b.drinks[0] && b.drinks[0].name) || "", power: (b.drinks && b.drinks[0] && b.drinks[0].power) || 0, flavor: (b.drinks && b.drinks[0] && b.drinks[0].flavor) || ""},
        {name: (b.drinks && b.drinks[1] && b.drinks[1].name) || "", power: (b.drinks && b.drinks[1] && b.drinks[1].power) || 0, flavor: (b.drinks && b.drinks[1] && b.drinks[1].flavor) || ""}
      ],
      photo: b.photo || null
    }));
    selected = 0;
    syncFormFromCurrent(); renderAll();
    $("builderStatus").textContent = "Loaded roster with " + roster.length + " bartender(s). Edit anything, then download again to reorder.";
  }).catch(err => { $("builderStatus").textContent = "Could not load that file: " + err.message; });
});
$("orderRoster").onclick = () => {
  const data = rosterFile(), warnings = rosterWarnings(data);
  const badYears = invalidYears(data);
  if (badYears.length) { $("builderStatus").textContent = "Fix the Est. year first: " + badYears.join("; ") + "."; return; }
  const barName = (data.bartenders[0] && data.bartenders[0].bar) || "our bar";
  const names = data.bartenders.map(b => "- " + (b.num || "?") + " " + (b.name || "(unnamed)") + " (" + b.rarity + ")").join("\n");
  emailClub("NPC roster order - " + barName + " (" + data.bartenders.length + " bartenders)",
    "Hi National Pour Club,\n\nHere is our full staff roster for " + barName + ":\n\n" + names +
    "\n\nOrder limits noted: 1-" + MAX_BARTENDERS + " bartenders per order, minimum print run " + MIN_CARDS_PER_BARTENDER + " cards per bartender." +
    "\n\nIMPORTANT: attach the downloaded roster .json file to this email before sending. It holds every bartender's info and photo.\n" +
    (warnings.length ? "\nNote: " + warnings.join("; ") + ".\n" : ""));
};
restrictYearInput($("est"));
syncFormFromCurrent();
renderAll();
