# ReStartHer research module

Status: work in progress. Nothing in this folder is a validated finding about real hiring.

This folder holds the reproducible evaluation code and documents for the study
"Explainable skill-aware job matching and skill-gap recommendation for women's career re-entry".
It is kept separate from the production application. It uses the same matching code
(`server/services/matching/`) but never touches the database or real user data.

## Research questions and status

| # | Question | Status |
|---|---|---|
| RQ1 | Does skill-aware matching improve recommendation relevance compared with keyword matching? | PENDING. Needs human relevance labels (see annotation-guidelines.md). The synthetic accuracy check is circular and does not answer this. |
| RQ2 | Can the framework identify missing or unconfirmed skills and suggest useful learning activities? | PENDING. Needs annotated skill-gap data. |
| RQ3 | Does the matching method avoid unjustified ranking changes when career-break information changes but qualifications stay equivalent? | PARTIAL. A synthetic pilot benchmark has been run (results/benchmark-career-break.json). It shows the audit works and that the current matcher ignores break information by design. It does not show anything about real resumes or real jobs. |

## Contents

| Path | What it is | Status |
|---|---|---|
| audit-career-break.js | Small first pilot (3 profiles, 8 jobs) | Done, superseded by the benchmark |
| benchmark-career-break.js | Synthetic career-break benchmark, version 2 | Done |
| data/synthetic-benchmark.json | The generated synthetic profiles and jobs | Generated |
| results/benchmark-career-break.json | Results of the benchmark | Generated from an actual run |
| results/audit-career-break.json | Results of the first pilot | Generated from an actual run |
| dataset-documentation.md | Dataset schema, splits and limitations | Draft |
| annotation-guidelines.md | Protocol for human labelling | Draft, not yet used |
| experiment-config.json | Settings used by the benchmark | Matches the script |
| evaluate-ranking.js, evaluate-skill-gaps.js | Precision@K, Recall@K, NDCG@K and skill-gap F1 scripts | NOT WRITTEN YET |

## Methods compared

- Method A, keyword baseline: rule-based word overlap. Not an AI model.
- Method B, weighted skill matching: rule-based weighted score. Not an AI model.
- Method C, hybrid: weighted factors plus TF-IDF cosine similarity of structured fields
  (skills, past job titles, skills used, target roles). TF-IDF is a statistical method, not a
  pretrained model. It measures word overlap, not meaning.

Research-only comparison methods (never used in the application):
- hybrid_before_fix_free_text: the hybrid as it was before free text was removed from its input.
- a rule-based sentence filter (experimental, overfits to known wordings).
- a recency baseline whose penalty (10% per year, minimum 40%) was chosen by the author. Its size is
  by construction and is not evidence about any real product.

Career-break duration is not an input to any scoring method.

## How to reproduce

Requires Node.js (the results file records the version used; the author used v14.21.3).
From the project root:

```
node research\benchmark-career-break.js
```

The run is deterministic: the same seed and fixed reference date give the same data and numbers.

## Known limitations

- All data in the benchmark is synthetic and template-based. Real resumes and jobs will behave differently.
- The author wrote the data generator, the break wordings and the sentence filter. "Held-out"
  wordings were unseen by the filter, not independent of the author.
- The synthetic accuracy check is circular: relevance is defined from the same occupations used
  to generate the data.
- The matcher is rule-based plus TF-IDF. No pretrained semantic model has been evaluated yet.
- No human labels, user study or real job data have been collected yet.

## Ethics and privacy

- Synthetic profiles are labelled synthetic. No real participant data is stored in this folder.
- If real people are ever involved (annotators or a user study), their informed consent is required
  and data must be anonymised. See annotation-guidelines.md.
- No results here may be described as validated until the pending items are completed.