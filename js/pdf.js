"use strict";
/* ============================================================
   Minimal hand-rolled PDF writer for the signed release copy.
   No libraries/CDN: works on GitHub Pages and file://.
   buildReleasePdf(data, signature) -> Uint8Array (PDF bytes)
     data: release fields (see release.js releaseData)
     signature: {jpegBytes: Uint8Array, width, height} or null
   ============================================================ */

function pdfEscapeText(s) {
  return String(s == null ? "" : s)
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[\u2013\u2014]/g, "-")
    .replace(/\u2026/g, "...")
    .replace(/\u2022/g, "-")
    .replace(/[^\x20-\x7E]/g, "?")
    .replace(/\\/g, "\\\\")
    .replace(/\(/g, "\\(")
    .replace(/\)/g, "\\)");
}

/* Rough Helvetica advance widths (fractions of font size) for wrapping. */
function pdfTextWidth(text, size) {
  let w = 0;
  for (const ch of String(text)) {
    if (ch === " ") w += 0.278;
    else if ("iljtf.,:;'!|".indexOf(ch) >= 0) w += 0.30;
    else if ("mwMW".indexOf(ch) >= 0) w += 0.86;
    else if (ch >= "A" && ch <= "Z") w += 0.68;
    else if (ch >= "0" && ch <= "9") w += 0.556;
    else w += 0.52;
  }
  return w * size;
}

function pdfWrap(text, size, maxWidth) {
  const words = String(text).split(/\s+/).filter(Boolean);
  const lines = [];
  let line = "";
  for (const word of words) {
    const candidate = line ? line + " " + word : word;
    if (pdfTextWidth(candidate, size) <= maxWidth || !line) {
      line = candidate;
    } else {
      lines.push(line);
      line = word;
    }
  }
  if (line) lines.push(line);
  return lines.length ? lines : [""];
}

function buildReleasePdf(d, signature) {
  const PAGE_W = 612, PAGE_H = 792, MARGIN = 48;
  const TEXT_W = PAGE_W - MARGIN * 2;
  const TOP = PAGE_H - MARGIN, BOTTOM = MARGIN + 8;

  /* ---- document outline: blocks of styled lines ---- */
  const blocks = [];
  const add = (text, opts) => blocks.push(Object.assign(
    {text: text, size: 10, font: "F1", leading: 12.5, before: 0, indent: 0}, opts || {}));
  const para = (text, opts) => {
    const o = Object.assign({size: 10, font: "F1", leading: 12.5, before: 4, indent: 0}, opts || {});
    pdfWrap(text, o.size, TEXT_W - o.indent).forEach((ln, i) =>
      add(ln, Object.assign({}, o, {before: i === 0 ? o.before : 0})));
  };
  const field = (label, value) => para(label + " " + (value || "-"), {before: 3, indent: 14});

  add("National Pour Club", {size: 20, font: "F2", leading: 23});
  add("Bartender Photo & Likeness Release", {size: 13, font: "F2", leading: 16, before: 2});
  para("One form per bartender, per bar. Keep a signed copy.", {font: "F3", before: 4});

  add("Bartender information", {size: 11.5, font: "F2", leading: 15, before: 9});
  field("Name on card:", d.nameOnCard);
  field("Bar:", d.bar);
  field("Role:", d.role);
  field("Est. year:", d.estYear);
  field("Phone or email:", d.contact);
  field("Printed name:", d.printedName);
  field("Date:", d.date);

  add("Permission", {size: 11.5, font: "F2", leading: 15, before: 9});
  para("I give National Pour Club permission to use the photo I provide, along with my name, bar, role, and Est. year listed in this form, to:");
  para("1. Design, print, and sell collectible trading cards featuring me, including in multi-card packs sold at bars and through National Pour Club channels;", {indent: 18});
  para("2. Show my card in promotion for the cards - social media, the National Pour Club website, in-bar displays, and pack packaging;", {indent: 18});
  para("3. Crop, resize, and lightly edit my photo for card layout (no edits that change how I look or put me in a false situation).", {indent: 18});

  add("Terms", {size: 11.5, font: "F2", leading: 15, before: 9});
  para("Payment: I understand National Pour Club is not paying me for this permission. Any compensation arrangement - free packs, a cut, or anything else - is a separate agreement between me and my bar/business, not National Pour Club.");
  para("How long: This permission covers cards printed while it is in effect. I can revoke it in writing (email is fine) at any time; revocation stops future printings, but cards already printed or sold stay out there.");
  para("One bar, one card: This form covers my card for the bar named in this form. A card at another bar needs its own form.");
  para("My photo: The photo I provide is mine to share, and I am over 18.");
  para("No endorsement games: My card does not mean I endorse any product beyond the bar listed in this form.");

  add("Approval", {size: 11.5, font: "F2", leading: 15, before: 9});
  para("I have read the contract on this page and I approve it. Typing my printed name and checking the approval box is my approval, with or without a drawn signature.");
  field("Approved at:", d.approvedAt);
  field("Contract version:", d.contractVersion);

  /* ---- paginate ---- */
  const pages = [[]];
  let y = TOP;
  const newPage = () => { pages.push([]); y = TOP; };
  for (const b of blocks) {
    if (y - b.before - b.leading < BOTTOM) newPage();
    y -= b.before + b.leading;
    pages[pages.length - 1].push(
      "BT /" + b.font + " " + b.size + " Tf " + (MARGIN + b.indent) + " " + y.toFixed(1) +
      " Td (" + pdfEscapeText(b.text) + ") Tj ET");
  }

  /* ---- signature block (image or typed name), kept together ---- */
  const sigW = 150;
  const sigH = signature ? Math.round(sigW * signature.height / signature.width) : 34;
  const blockH = 18 + sigH + 4 + 6 + 15;
  if (y - blockH < BOTTOM) newPage();
  y -= 18;
  const ops = pages[pages.length - 1];
  ops.push("BT /F2 11 Tf " + MARGIN + " " + y.toFixed(1) + " Td (Signature:) Tj ET");
  y -= sigH + 4;
  if (signature) {
    ops.push("q " + sigW + " 0 0 " + sigH + " " + MARGIN + " " + y.toFixed(1) + " cm /Im1 Do Q");
  } else {
    ops.push("BT /F3 16 Tf " + MARGIN + " " + (y + 8).toFixed(1) + " Td (" +
      pdfEscapeText(d.printedName) + ") Tj ET");
  }
  y -= 6;
  ops.push("0.7 w " + MARGIN + " " + y.toFixed(1) + " m " + (MARGIN + sigW) + " " + y.toFixed(1) + " S");
  y -= 15;
  ops.push("BT /F1 11 Tf " + MARGIN + " " + y.toFixed(1) + " Td (" +
    pdfEscapeText(d.printedName + "    Date: " + d.date) + ") Tj ET");

  /* ---- footers ---- */
  pages.forEach((opsForPage, i) => {
    opsForPage.push("BT /F1 8 Tf " + MARGIN + " " + (MARGIN - 22) + " Td (" +
      pdfEscapeText("National Pour Club - Bartender Photo & Likeness Release - " +
        d.contractVersion + " - Page " + (i + 1) + " of " + pages.length) + ") Tj ET");
  });

  /* ---- assemble objects ---- */
  const objects = []; /* {body: string} or {streamHead, streamBytes} */
  const FONT_REG = 3, FONT_BOLD = 4, FONT_OBL = 5;
  const imageObj = signature ? 6 : 0;
  const firstPageObj = signature ? 7 : 6;
  const pageObjNums = pages.map((_, i) => firstPageObj + i * 2);

  objects[1] = {body: "<< /Type /Catalog /Pages 2 0 R >>"};
  objects[2] = {body: "<< /Type /Pages /Kids [" +
    pageObjNums.map(n => n + " 0 R").join(" ") + "] /Count " + pages.length + " >>"};
  objects[FONT_REG] = {body: "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>"};
  objects[FONT_BOLD] = {body: "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>"};
  objects[FONT_OBL] = {body: "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Oblique /Encoding /WinAnsiEncoding >>"};
  if (signature) {
    objects[imageObj] = {
      streamHead: "<< /Type /XObject /Subtype /Image /Width " + signature.width +
        " /Height " + signature.height +
        " /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length " +
        signature.jpegBytes.length + " >>",
      streamBytes: signature.jpegBytes
    };
  }
  pages.forEach((opsForPage, i) => {
    const content = opsForPage.join("\n");
    const resources = "<< /Font << /F1 " + FONT_REG + " 0 R /F2 " + FONT_BOLD +
      " 0 R /F3 " + FONT_OBL + " 0 R >>" +
      (signature ? " /XObject << /Im1 " + imageObj + " 0 R >>" : "") + " >>";
    objects[pageObjNums[i]] = {body: "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 " +
      PAGE_W + " " + PAGE_H + "] /Resources " + resources +
      " /Contents " + (pageObjNums[i] + 1) + " 0 R >>"};
    objects[pageObjNums[i] + 1] = {
      streamHead: "<< /Length " + content.length + " >>",
      streamBytes: pdfAsciiBytes(content)
    };
  });

  const chunks = [];
  let length = 0;
  const push = bytes => { chunks.push(bytes); length += bytes.length; };
  const pushText = s => push(pdfAsciiBytes(s));

  pushText("%PDF-1.4\n");
  const offsets = [];
  const maxObj = objects.length - 1;
  for (let n = 1; n <= maxObj; n++) {
    offsets[n] = length;
    pushText(n + " 0 obj\n");
    if (objects[n].streamBytes) {
      pushText(objects[n].streamHead + "\nstream\n");
      push(objects[n].streamBytes);
      pushText("\nendstream\nendobj\n");
    } else {
      pushText(objects[n].body + "\nendobj\n");
    }
  }
  const xrefAt = length;
  let xref = "xref\n0 " + (maxObj + 1) + "\n0000000000 65535 f \n";
  for (let n = 1; n <= maxObj; n++) {
    xref += String(offsets[n]).padStart(10, "0") + " 00000 n \n";
  }
  xref += "trailer\n<< /Size " + (maxObj + 1) + " /Root 1 0 R >>\nstartxref\n" +
    xrefAt + "\n%%EOF\n";
  pushText(xref);

  const out = new Uint8Array(length);
  let pos = 0;
  for (const c of chunks) { out.set(c, pos); pos += c.length; }
  return out;
}

function pdfAsciiBytes(s) {
  const bytes = new Uint8Array(s.length);
  for (let i = 0; i < s.length; i++) bytes[i] = s.charCodeAt(i) & 0xff;
  return bytes;
}
