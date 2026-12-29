"use strict";
/* Participating bars. Adding a bar = one entry here.
   logo: path under assets/ (upload the image file to the repo).
   link: optional URL for the bar (website/social); omit for no link. */
const PARTICIPATING_BARS = [
  {
    name: "The Rusty Nail",
    city: "Hermitage, Nashville, TN",
    logo: "assets/rusty-nail-logo.png",
    link: "https://www.instagram.com/therustynailtn"
  }
];

function renderBars() {
  const rotor = $("orbitRotor");
  const list = $("barList");
  if (!rotor || !list) return;
  const bars = PARTICIPATING_BARS;
  /* Orbit radius as % of container; nodes sit on the ring. First bar
     starts at the top, the rest spread evenly. Works 1..~12 bars. */
  bars.forEach((bar, i) => {
    const angle = (-90 + (360 / Math.max(bars.length, 1)) * i) * Math.PI / 180;
    const x = 50 + 42 * Math.cos(angle);
    const y = 50 + 42 * Math.sin(angle);
    const node = document.createElement(bar.link ? "a" : "div");
    node.className = "bar-node";
    node.style.left = x + "%";
    node.style.top = y + "%";
    if (bar.link) {
      node.href = bar.link;
      node.target = "_blank";
      node.rel = "noopener";
      node.setAttribute("aria-label", bar.name + ", " + bar.city);
    }
    const badge = document.createElement("span");
    badge.className = "bar-badge";
    const img = document.createElement("img");
    img.src = bar.logo;
    img.alt = bar.name + " logo";
    img.loading = "lazy";
    badge.appendChild(img);
    const label = document.createElement("span");
    label.className = "bar-label";
    label.textContent = bar.name;
    const inner = document.createElement("span");
    inner.className = "bar-inner";
    inner.appendChild(badge);
    inner.appendChild(label);
    node.appendChild(inner);
    rotor.appendChild(node);
  });
  bars.forEach(bar => {
    const li = document.createElement("li");
    const strong = document.createElement("strong");
    strong.textContent = bar.name;
    li.appendChild(strong);
    li.appendChild(document.createTextNode(" — " + bar.city));
    list.appendChild(li);
  });
}
renderBars();

const joinBtn = $("joinBtn");
if (joinBtn) {
  joinBtn.addEventListener("click", () => {
    emailClub(
      "National Pour Club — my bar wants in",
      "Hi National Pour Club,\n\nI run a bar and want to sell bartender trading card packs.\n\nBar name:\nCity:\nNumber of bartenders:\n\nThanks!"
    );
  });
}
