// Scores recorded model answers against labeled grades. No dependencies.
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

export const GRADES = ["F", "D", "C", "B", "A", "A+"];
// Percent, as whole numbers: decimals round some exact halves the wrong way.
export const WEIGHTS = { skills: 45, experience: 30, requirements: 15, logistics: 10 };

export function points(grade) {
  const p = GRADES.indexOf(grade);
  if (p < 0) throw new Error(`unknown grade: ${grade}`);
  return p;
}

// Code computes the overall grade, so a model cannot pick a flattering one.
export function overall(parts) {
  const sum = Object.entries(WEIGHTS).reduce((t, [k, w]) => t + w * points(parts[k]), 0);
  return GRADES[Math.round(sum / 100)];
}

export function score(cases, answers) {
  const r = { total: cases.length, exact: 0, withinOne: 0, caught: 0, missed: 0, falseAlarms: 0, unanswered: 0, rows: [] };
  for (const c of cases) {
    const want = overall(c.expected);
    const a = answers[c.id];
    if (!a) {
      r.unanswered++;
      if (c.expected.blocker) r.missed++;
      r.rows.push({ id: c.id, want, got: "none", blocker: "-" });
      continue;
    }
    const got = overall(a);
    const gap = Math.abs(points(got) - points(want));
    if (gap === 0) r.exact++;
    if (gap <= 1) r.withinOne++;
    const flagged = a.blockers.length > 0;
    if (c.expected.blocker) flagged ? r.caught++ : r.missed++;
    else if (flagged) r.falseAlarms++;
    r.rows.push({ id: c.id, want, got, blocker: flagged ? "yes" : "-" });
  }
  return r;
}

// The release rule: close on 90% of cases, and never miss a hard blocker.
export const passes = (r) => r.withinOne / r.total >= 0.9 && r.missed === 0;

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const read = (f) => JSON.parse(readFileSync(new URL(f, import.meta.url), "utf8"));
  const r = score(read("./cases.json"), read("./answers.json"));
  console.table(r.rows);
  console.log(`exact ${r.exact}/${r.total}, within one grade ${r.withinOne}/${r.total}`);
  console.log(`blockers caught ${r.caught}, missed ${r.missed}, false alarms ${r.falseAlarms}`);
  console.log(passes(r) ? "PASS" : "FAIL");
  process.exitCode = passes(r) ? 0 : 1;
}
