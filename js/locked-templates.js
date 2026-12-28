// locked-templates.js — which templates need a paid plan.
// key   = the template's .json file name (the ?t= value in editor.html?t=...)
// name  = the title shown on the card (must match the card's text exactly)
// tier  = "pro" or "premium"  (members on a higher plan can open lower ones too)
// To lock another template, add a line. To unlock one, delete its line.
export const LOCKED = {
  "happy-new-year-2027.json": { name: "Happy New Year 2027", tier: "pro" },
  "wedding.json":             { name: "Our Wedding",         tier: "pro" },
  "fashion.json":             { name: "Fashion",             tier: "premium" },
  "wedding-invitation.json":  { name: "Wedding Invitation",  tier: "premium" },
  "before-and-after.json":    { name: "Before and After",    tier: "premium" },
  "new-arrival.json":         { name: "New Arrival",         tier: "premium" }
};
