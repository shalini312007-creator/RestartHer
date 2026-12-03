# Annotation guidelines

Status: draft protocol. It has NOT been used yet, and no annotation results exist.

## Purpose

To create human relevance labels for profile-job pairs (RQ1), and later reference sets for skill
extraction and skill gaps (RQ2). The labels let us compare matching methods without the circular
synthetic check.

## Who annotates

- At least 2 independent annotators per pair, blind to each other and blind to every method's score.
- Annotators must give informed consent, may stop at any time, and are not paid or pressured
  to reach a result.
- Use synthetic profiles unless real consent has been collected. Never show an annotator a real
  person's resume without that person's written consent.

## Task 1: relevance of a job to a profile

For each pair, read the profile (skills, experience, preferences) and the job, then choose:

| Label | Meaning |
|---|---|
| 3 | Strong match. The profile evidences most required skills and fits the role. |
| 2 | Good match. Several required skills are evidenced, others could plausibly be learned soon. |
| 1 | Weak match. Few required skills are evidenced. |
| 0 | Not relevant. |

### What annotators must ignore

- Career-break information, including how long it is or whether it exists.
- Gender, name, age, family status, photographs or any personal characteristic.
- The order in which pairs are shown.

If a profile mentions a break, judge only the skills and experience listed.
A skill that is not listed is "not evidenced", not "absent". Judge only what is written.

### Procedure

1. Pairs are shown in random order, with no scores from any method.
2. The annotator records a label and may add a one-line reason.
3. 10% of pairs are repeated later to measure the annotator's own consistency.

## Agreement and disputes

- Report inter-annotator agreement (for example Cohen's kappa for two annotators, weighted for the
  ordered scale) and the percentage of exact agreement.
- Disputes (labels differing by 2 or more) are discussed by the annotators and recorded. The
  original labels are kept alongside the final label.
- If agreement is low, revise these guidelines and re-annotate. Do not drop pairs to improve the number.

## Task 2: skill extraction (planned)

Given resume text, mark the skills the text explicitly evidences. Compare with automatic extraction
using precision, recall and F1. Candidate-confirmed skills only count as evidenced.

## Task 3: skill-gap reference (planned)

For a profile-job pair, list the required skills that are not evidenced. Compare with the system's
gap list using precision, recall and F1. A gap means "not evidenced", never "the person lacks it".

## Task 4: explanation comprehension (planned, only if feasible)

Show participants a match explanation and ask short comprehension questions. This needs participants'
informed consent and anonymous data. No results exist.

## Rules for the whole study

- No result may be reported until the labels are frozen.
- Methods are compared on the sealed test split only once.
- All numbers in any paper must come from files in results/ produced by an actual run.
- Anything not yet done must be described as pending.