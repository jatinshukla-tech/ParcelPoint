const test = require("node:test");
const assert = require("node:assert/strict");

test("Section 9 controlled failure demonstration", () => {
  assert.equal(1, 1, "Intentional failure for CI recovery exercise");
});
