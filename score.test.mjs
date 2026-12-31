import assert from "node:assert/strict";
import test from "node:test";
import { overall, passes, score } from "./score.mjs";

const strong = { skills: "A", experience: "A", requirements: "A", logistics: "A" };
const cases = [{ id: "x", expected: { ...strong, requirements: "F", blocker: true } }];

test("a missing license lowers the grade but does not hide a strong candidate", () => {
  assert.equal(overall(strong), "A");
  assert.equal(overall({ ...strong, requirements: "F" }), "B");
});

test("missing a hard blocker fails the run even when the grade is right", () => {
  const r = score(cases, { x: { ...strong, requirements: "F", blockers: [] } });
  assert.equal(r.exact, 1);
  assert.equal(passes(r), false);
});

test("no answer counts as a miss", () => {
  const r = score(cases, {});
  assert.equal(r.unanswered, 1);
  assert.equal(r.missed, 1);
  assert.equal(passes(r), false);
});

test("an unknown grade is an error, not a zero", () => {
  assert.throws(() => overall({ ...strong, skills: "Z" }));
});

test("an exact half rounds up", () => {
  assert.equal(overall({ skills: "D", experience: "B", requirements: "D", logistics: "F" }), "C");
});
