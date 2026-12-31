# How I test an AI model before I use it

[Breadchaser](https://chromewebstore.google.com/detail/mgbijplmiommnaannjomlaiinkhhjblb) grades how well a job posting fits a candidate. This is a small sample of the test behind that feature. The product itself is private.

```
node score.mjs     # score the recorded answers
node --test        # test the scorer
```

It needs Node 20 or later. There is nothing to install and no API key, because the model's answers are recorded in `answers.json`.

## What is here

| File | Holds |
|---|---|
| `cases.json` | 12 invented postings and candidates, each with the grades I expect and why |
| `answers.json` | One recorded run of an open model (DeepSeek V4.1 Flash) on those cases, with its reasons |
| `score.mjs` | The scorer |
| `score.test.mjs` | Tests for the scorer |

## Result

| | This sample (12 cases) | Full set (34 cases) |
|---|---|---|
| Exact grade | 8 | 22 |
| Within one grade | 11 | 33 |
| Hard blockers caught | 5 of 5 | 10 of 10 |
| False alarms | 0 | 0 |

I picked the 12 cases to cover different kinds of work and at least one bad miss. In `overqualified-junior`, a senior engineer applies for a junior role. I expect an A+ and the model gives a C, because the profile never names Node or SQL. That is a fair objection, so the next fix may be to my label.

## Choices

- **Code computes the overall grade.** The model grades four parts, and fixed weights combine them.
- **A hard blocker is scored apart from the grade.** A nurse without the state license can still be a strong nurse. The app must show both facts.
- **A run passes only if 90% of cases land within one grade and no blocker is missed.** A missed blocker would send someone to apply for a job they cannot get.
- **No answer counts as a miss.**

## Limits

- The labels are judgment calls, and this is a single run.
- The set is too small to rank two models that score close together.
- The scorer checks that a blocker was reported. It does not check that the reported reason is the right one.
- These cases are easier than real postings. On a separate set of 50 cases, the one behind the benchmark on my profile, two similar models each missed 11 hard blockers.
- The production prompt is not included.
