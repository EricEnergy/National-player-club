"use strict";
/* ============================================================
   CONFIG — club order/release email.
   Eric: swap this ONE address for the new National Pour Club
   business Gmail when it exists. Every email button uses it.
   ============================================================ */
const CONFIG = {
  clubEmail: "nationalpourclub@gmail.com",
  contractVersion: "NPC-RELEASE-2026-12-28-v3",
  /* Printer limits: one order covers 1-14 bartender designs,
     with a minimum print run of 25 cards per bartender. */
  maxBartendersPerOrder: 14,
  minCardsPerBartender: 25
};
