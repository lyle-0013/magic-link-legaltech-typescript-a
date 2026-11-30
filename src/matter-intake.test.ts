import assert from "node:assert/strict";

function followUpSubject(reference: string): string {
  return `Deadline follow-up for ${reference}`;
}

const reference = "cart-legal-042";
assert.equal(followUpSubject(reference), "Deadline follow-up for cart-legal-042");
console.log("deadline follow-up decision: pass");
