# QIF v0.2 Discovery And Application Runtime

## Mission

QIF v0.2 extends the current executable baseline into a discovery and application runtime.

The goal is to show, in inspectable artifacts, how:

1. expert judgment was extracted,
2. judgment became reusable quality knowledge,
3. quality knowledge was selected for a real target,
4. evidence was evaluated,
5. and the final verdict was reached.

QIF v0.2 remains domain-general. It supports software development, product development, service operations, accounting, administration, maintenance, and customer support without assuming software artifacts or external tools.

## Runtime Layers

QIF v0.2 is organized into five runtime layers:

1. Discovery Session:
   how tacit judgment is elicited and structured
2. Organizational Quality Culture:
   how repeated patterns become organization-level quality character
3. Evaluation Target:
   what object is currently being evaluated
4. Applicability:
   why specific Quality Intents and Decision Patterns apply to that target
5. Review Run:
   how evidence is collected, confidence is judged, verdicts are produced, and governance is triggered

## Discovery Session Model

### Purpose

The Discovery Session captures how expert judgment is elicited from concrete cases.

It is not just an interview transcript. It is a structured extraction artifact that connects raw answers to reusable quality knowledge.

### Required fields

- `expert`
- `case`
- `questionsAsked`
- `rawAnswers`
- `judgment`
- `extractedCues`
- `extractedConcerns`
- `mappedLossBoundaries`
- `derivedDecisionPatterns`
- `confidence`
- `unresolvedAmbiguity`

### Entity definition

#### Discovery Session

Purpose: Captures one bounded elicitation session in which an expert reviews one or more concrete cases and externalizes decision logic.

Attributes:

- `id`
- `expertRef`
- `caseRefs`
- `questionLog`
- `judgmentRefs`
- `extractedCueRefs`
- `extractedConcernRefs`
- `mappedLossBoundaryRefs`
- `derivedDecisionPatternRefs`
- `confidence`
- `unresolvedAmbiguity`
- `sessionVerdict`

Lifecycle:

- opened
- eliciting
- structured
- pattern-derived
- reviewed
- archived

Relationships:

- A Discovery Session must link to at least one Case and one Expert Judgment.
- Discovery Sessions produce candidate Decision Patterns and Quality Intent Derivations.

### Runtime workflow

1. Select representative cases:
   include pass, fail, and borderline cases.
2. Ask concrete questions:
   start with acceptability, not abstract quality definitions.
3. Capture raw answers verbatim:
   preserve ambiguity before structuring.
4. Extract cues:
   identify which observation changed the judgment.
5. Extract concerns:
   identify what failure or harm the expert was trying to avoid.
6. Map loss boundaries:
   define the unacceptable line behind the concern.
7. Derive candidate patterns:
   synthesize repeated judgment logic from multiple cases.
8. Record unresolved ambiguity:
   preserve what still needs comparison, counterexamples, or follow-up evidence.

## Organizational Quality Culture Model

### Purpose

Organizational Quality Culture aggregates multiple Decision Patterns into organization-level quality character.

It is not a values poster. It is a runtime artifact grounded in repeated patterns, waivers, escalations, and tradeoffs.

### Required fields

- `nonNegotiableLossBoundaries`
- `recurringFears`
- `preferredEvidence`
- `riskAppetite`
- `escalationNorms`
- `waiverPractices`
- `qualityTradeoffs`
- `departmentOrRoleDifferences`

### Runtime rules

1. A culture entry must be grounded in multiple patterns, or explicitly marked `provisional`.
2. Universal boundaries and subgroup differences must not be flattened together.
3. Repeated fears are modeled as recurring concerns, not as personality claims about staff.
4. Waiver practices must identify who may waive, under what evidence, and with what follow-up accountability.

## Evaluation Target Model

### Purpose

The Evaluation Target defines the real object QIF is reviewing.

It must support:

- software development
- product development
- service operations
- accounting
- administration
- maintenance
- customer support

### Entity definition

#### Evaluation Target

Purpose: Represents the object, activity, release, transaction, process, event, or service instance currently being evaluated.

Attributes:

- `id`
- `title`
- `domain`
- `targetType`
- `artifactType`
- `context`
- `stakeholderImpact`
- `operationalImpact`
- `riskSummary`
- `sourceEvidence`

Lifecycle:

- proposed
- prepared
- under-review
- reviewed
- superseded
- archived

Relationships:

- Evaluation Targets are reviewed through Review Runs.
- Applicability Rules determine which Quality Intents and Decision Patterns apply to them.

### Modeling principle

The target is not assumed to be code.

A target may be:

- a code change
- a product launch decision
- an operating shift procedure
- an accounting booking
- an administrative approval path
- a maintenance restart decision
- a customer-support exception process

## Applicability Model

### Purpose

Applicability determines why specific Quality Intents and Decision Patterns apply to a given Evaluation Target.

### Required factors

- context
- stakeholder
- risk
- domain
- loss boundary
- artifact type
- operational impact

### Entity definition

#### Applicability Rule

Purpose: Records the explicit selection logic that binds quality knowledge to a target.

Attributes:

- `id`
- `targetRef`
- `matchedContext`
- `matchedStakeholderRefs`
- `matchedRiskRefs`
- `matchedDomain`
- `matchedLossBoundaryRefs`
- `matchedArtifactTypes`
- `matchedOperationalImpacts`
- `selectedIntentRefs`
- `selectedDecisionPatternRefs`
- `selectionRationale`

Lifecycle:

- drafted
- applied
- reviewed
- revised
- retired

Relationships:

- Every Review Run must cite at least one Applicability Rule.
- Applicability Rules connect target properties to the selected Quality Intents and Decision Patterns.

### Runtime workflow

1. Read target context and domain.
2. Identify affected stakeholders and operational impact.
3. Identify risks and loss boundaries exposed by the target.
4. Compare those conditions to pattern boundaries and Quality Intent scope.
5. Select intents and patterns only through explicit applicability rules.
6. Record why other candidate patterns were excluded.

## Review Run Model

### Purpose

The Review Run is the execution record of an actual QIF review.

### Required fields

- `target`
- `selectedIntents`
- `selectedDecisionPatterns`
- `collectedEvidence`
- `confidence`
- `verdicts`
- `residualRisks`
- `recommendations`
- `governanceTriggers`

### Entity definition

#### Review Run

Purpose: Captures one bounded QIF evaluation against a real target.

Attributes:

- `id`
- `targetRef`
- `applicabilityRuleRefs`
- `selectedIntentRefs`
- `selectedDecisionPatternRefs`
- `collectedEvidenceRefs`
- `confidence`
- `verdicts`
- `residualRisks`
- `recommendations`
- `governanceTriggerRefs`

Lifecycle:

- opened
- scoped
- evidence-collected
- judged
- reviewed
- closed

Relationships:

- Review Runs apply Quality Intents and Decision Patterns to Evaluation Targets.
- Review Runs trigger governance when confidence is low, evidence conflicts, or waivers are needed.

### Governance trigger rules

Governance review is required when:

- verdict confidence is low
- evidence materially conflicts
- an activity-count indicator is being misused as quality itself
- a waiver is needed
- a selected pattern does not cleanly fit the target context

## End-To-End Runtime

Canonical v0.2 flow:

```text
Discovery Session
  -> Expert Judgment
  -> Cue
  -> Concern
  -> Loss Boundary
  -> Decision Pattern
  -> Organizational Quality Culture
  -> Quality Intent Derivation
  -> Evaluation Target
  -> Applicability Rule
  -> Review Run
  -> Verdict
  -> Governance Trigger
```

## Verifier Intent

The runtime verifier checks that:

1. discovery is grounded in cases and judgments
2. cues map to concerns
3. concerns map to loss boundaries
4. derived patterns remain traceable to source judgments
5. quality culture is grounded in pattern evidence
6. targets are explicitly modeled
7. applicability selection is explicit
8. verdicts remain evidence-backed
9. activity counts are not treated as quality itself
10. low-confidence or conflicting results trigger governance review

## Example Runtime Story

The v0.2 examples are intentionally separated by package type:

- discovery session package:
  shows how a veteran reviewer and operations lead were interviewed on concrete cases
- organizational quality culture package:
  shows how repeated patterns became a culture hypothesis, including one provisional subgroup
- evaluation target package:
  shows targets across seven supported domains
- review run package:
  shows a real maintenance restart review where applicability rules select the relevant intent and pattern, evidence is collected, and low confidence conflict triggers governance review

## North Star

QIF v0.2 succeeds when another person or AI agent can inspect the runtime artifacts and answer:

- which case taught this judgment
- which cue changed the decision
- which concern and loss boundary mattered
- which pattern and intent were selected for this target
- what evidence supported the verdict
- and why governance was or was not triggered
