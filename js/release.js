"use strict";
/* Bartender photo release: signature pad, signed-copy download, email. Depends on config.js + main.js helpers. */
/* ---------- signature pad ---------- */
const pad = $("sigpad"), pctx = pad.getContext("2d");
let drawing = false, hasSignature = false, last = null;
pctx.lineWidth = 4; pctx.lineCap = "round"; pctx.lineJoin = "round"; pctx.strokeStyle = "#16130e";
function padPoint(e) {
  const r = pad.getBoundingClientRect();
  return {x: (e.clientX - r.left) * pad.width / r.width, y: (e.clientY - r.top) * pad.height / r.height};
}
pad.addEventListener("pointerdown", e => { drawing = true; last = padPoint(e); pad.setPointerCapture(e.pointerId); e.preventDefault(); });
pad.addEventListener("pointermove", e => {
  if (!drawing) return;
  const p = padPoint(e);
  pctx.beginPath(); pctx.moveTo(last.x, last.y); pctx.lineTo(p.x, p.y); pctx.stroke();
  last = p; hasSignature = true; e.preventDefault();
});
["pointerup", "pointercancel", "pointerleave"].forEach(ev => pad.addEventListener(ev, () => { drawing = false; }));
$("clearSig").onclick = () => { pctx.clearRect(0, 0, pad.width, pad.height); hasSignature = false; $("releaseStatus").textContent = "Signature cleared. Typed name + checkbox approval still works."; };

/* ---------- release ---------- */
restrictYearInput($("rEst"));
$("rDate").value = new Date().toISOString().slice(0, 10);
function releaseData() {
  return {
    club: "National Pour Club",
    type: "bartender-photo-release",
    contractVersion: CONFIG.contractVersion,
    nameOnCard: $("rName").value.trim(),
    bar: $("rBar").value.trim(),
    role: $("rRole").value.trim(),
    estYear: $("rEst").value.trim(),
    signatureDrinks: [$("rDrink1").value.trim(), $("rDrink2").value.trim()],
    arrangement: $("rArrangement").value.trim() || "none",
    contact: $("rContact").value.trim(),
    printedName: $("rPrinted").value.trim(),
    date: $("rDate").value,
    approved: $("rApprove").checked,
    approvedAt: new Date().toISOString(),
    signatureImage: hasSignature ? pad.toDataURL("image/png") : null
  };
}
function validRelease(d) {
  const missing = [];
  if (!d.nameOnCard) missing.push("name on card");
  if (!d.bar) missing.push("bar");
  if (!d.contact) missing.push("phone or email");
  if (!d.printedName) missing.push("printed name");
  if (!d.date) missing.push("date");
  if (!d.approved) missing.push("approval checkbox");
  if (d.estYear && !isValidYear(d.estYear)) missing.push("a 4-digit Est. year");
  return missing;
}
$("downloadRelease").onclick = () => {
  const d = releaseData(), missing = validRelease(d);
  if (missing.length) { $("releaseStatus").textContent = "Almost there — still need: " + missing.join(", ") + "."; return; }
  downloadJSON(slug(d.printedName) + "-npc-release.json", d);
  $("releaseStatus").textContent = "Signed copy downloaded. Now email it to the club and attach that file before sending.";
};
$("emailRelease").onclick = () => {
  const d = releaseData(), missing = validRelease(d);
  if (missing.length) { $("releaseStatus").textContent = "Almost there — still need: " + missing.join(", ") + "."; return; }
  emailClub("NPC photo release - " + d.printedName + " (" + d.bar + ")",
    "Hi National Pour Club,\n\nI approved the bartender photo & likeness release for " + d.nameOnCard + " at " + d.bar + ".\n\nIMPORTANT: attach my downloaded signed-copy .json file to this email before sending. It holds my info, approval, and signature.\n\nPrinted name: " + d.printedName + "\nDate: " + d.date + "\nContact: " + d.contact + "\n");
};
