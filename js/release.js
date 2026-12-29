"use strict";
/* Bartender photo release: signature pad, signed-copy PDF download, email. Depends on config.js + main.js + pdf.js. */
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
    contact: $("rContact").value.trim(),
    printedName: $("rPrinted").value.trim(),
    date: $("rDate").value,
    approved: $("rApprove").checked,
    approvedAt: new Date().toISOString()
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
/* Drawn signature as JPEG bytes on white (PDF embeds JPEG directly). */
function signatureJpeg() {
  if (!hasSignature) return null;
  /* Crop to the drawn strokes so the signature isn't tiny in the PDF. */
  const pixels = pctx.getImageData(0, 0, pad.width, pad.height).data;
  let minX = pad.width, minY = pad.height, maxX = -1, maxY = -1;
  for (let y = 0; y < pad.height; y++) {
    for (let x = 0; x < pad.width; x++) {
      if (pixels[(y * pad.width + x) * 4 + 3] > 0) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }
  if (maxX < 0) return null;
  const padPx = 12;
  minX = Math.max(0, minX - padPx); minY = Math.max(0, minY - padPx);
  maxX = Math.min(pad.width - 1, maxX + padPx);
  maxY = Math.min(pad.height - 1, maxY + padPx);
  const c = document.createElement("canvas");
  c.width = maxX - minX + 1; c.height = maxY - minY + 1;
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, c.width, c.height);
  ctx.drawImage(pad, minX, minY, c.width, c.height, 0, 0, c.width, c.height);
  const base64 = c.toDataURL("image/jpeg", 0.92).split(",")[1];
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return {jpegBytes: bytes, width: c.width, height: c.height};
}
/* One button, both actions: download the signed PDF and open the club
   email, so neither step gets forgotten. The compose tab is opened
   first, synchronously inside the click, so popup blockers allow it;
   it is pointed at Gmail after the PDF download is triggered. */
$("downloadEmailRelease").onclick = () => {
  const d = releaseData(), missing = validRelease(d);
  if (missing.length) { $("releaseStatus").textContent = "Almost there — still need: " + missing.join(", ") + "."; return; }
  const composeTab = window.open("", "_blank");
  const pdf = buildReleasePdf(d, signatureJpeg());
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([pdf], {type: "application/pdf"}));
  a.download = "npc-release-" + slug(d.printedName) + ".pdf";
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  const subject = "NPC photo release - " + d.printedName + " (" + d.bar + ")";
  const body = "Hi National Pour Club,\n\nI approved the bartender photo & likeness release for " + d.nameOnCard + " at " + d.bar + ".\n\nIMPORTANT: attach my downloaded signed-copy PDF to this email before sending. It holds my info, approval, and signature.\n\nPrinted name: " + d.printedName + "\nDate: " + d.date + "\nContact: " + d.contact + "\n";
  if (composeTab) {
    composeTab.opener = null;
    composeTab.location.href = gmailComposeUrl(subject, body);
    $("releaseStatus").textContent = "Signed PDF downloaded and email to the club opened — attach the downloaded PDF to that email before sending.";
  } else {
    $("releaseStatus").textContent = "Signed PDF downloaded, but your browser blocked the email tab. Allow popups for this site, then press the button again to open the email — and attach the downloaded PDF before sending.";
  }
};
