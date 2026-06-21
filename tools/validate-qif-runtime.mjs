#!/usr/bin/env node

import fs from "node:fs";
import path from "node:path";
import process from "node:process";

const defaultPackages = [
  "examples/discovery-session-package.json",
  "examples/organizational-quality-culture-package.json",
  "examples/evaluation-target-package.json",
  "examples/review-run-package.json"
];

const packagePaths = process.argv.slice(2);
const inputs = packagePaths.length > 0 ? packagePaths : defaultPackages;
const projectRoot = process.cwd();

const errors = [];
const warnings = [];
const results = [];

function readJson(filePath) {
  try {
    return JSON.parse(fs.readFileSync(filePath, "utf8"));
  } catch (error) {
    errors.push(`Cannot read JSON at ${filePath}: ${error.message}`);
    return null;
  }
}

function checkRequiredString(item, field, ownerId) {
  if (typeof item[field] !== "string" || item[field].trim() === "") {
    errors.push(`${ownerId} must include non-empty string ${field}.`);
  }
}

function checkScore(value, field, ownerId) {
  if (typeof value !== "number" || value < 0 || value > 1) {
    errors.push(`${ownerId} ${field} must be a number from 0 to 1.`);
  }
}

function requireArray(pkg, key, owner = "package") {
  if (!Array.isArray(pkg[key])) {
    errors.push(`${owner} ${key} must be an array.`);
    return [];
  }
  return pkg[key];
}

function indexById(items, label) {
  const index = new Map();
  for (const item of items) {
    if (!item || typeof item !== "object") {
      errors.push(`${label} contains a non-object item.`);
      continue;
    }
    if (typeof item.id !== "string" || item.id.trim() === "") {
      errors.push(`${label} item is missing string id.`);
      continue;
    }
    if (index.has(item.id)) {
      errors.push(`Duplicate id ${item.id} in ${label}.`);
      continue;
    }
    index.set(item.id, item);
  }
  return index;
}

function checkRefs(refs, index, label, ownerId) {
  if (!Array.isArray(refs) || refs.length === 0) {
    errors.push(`${ownerId} must include at least one ${label}.`);
    return;
  }
  for (const ref of refs) {
    if (!index.has(ref)) {
      errors.push(`${ownerId} references missing ${label}: ${ref}`);
    }
  }
}

function validateDiscoveryPackage(pkg, packagePath) {
  const experts = requireArray(pkg, "experts");
  const cases = requireArray(pkg, "cases");
  const expertJudgments = requireArray(pkg, "expertJudgments");
  const cues = requireArray(pkg, "cues");
  const concerns = requireArray(pkg, "concerns");
  const lossBoundaries = requireArray(pkg, "lossBoundaries");
  const decisionPatterns = requireArray(pkg, "decisionPatterns");
  const discoverySessions = requireArray(pkg, "discoverySessions");

  const expertIndex = indexById(experts, `${packagePath}:experts`);
  const caseIndex = indexById(cases, `${packagePath}:cases`);
  const judgmentIndex = indexById(expertJudgments, `${packagePath}:expertJudgments`);
  const cueIndex = indexById(cues, `${packagePath}:cues`);
  const concernIndex = indexById(concerns, `${packagePath}:concerns`);
  const boundaryIndex = indexById(lossBoundaries, `${packagePath}:lossBoundaries`);
  const patternIndex = indexById(decisionPatterns, `${packagePath}:decisionPatterns`);

  for (const cue of cues) {
    checkRequiredString(cue, "statement", cue.id);
    checkRefs([cue.concernRef], concernIndex, "concern", cue.id);
  }
  for (const concern of concerns) {
    checkRequiredString(concern, "statement", concern.id);
    checkRefs([concern.lossBoundaryRef], boundaryIndex, "loss boundary", concern.id);
  }
  for (const judgment of expertJudgments) {
    checkRefs([judgment.caseRef], caseIndex, "case", judgment.id);
    checkRefs([judgment.expertRef], expertIndex, "expert", judgment.id);
    checkRefs(judgment.cueRefs, cueIndex, "cue", judgment.id);
    checkRefs([judgment.concernRef], concernIndex, "concern", judgment.id);
    checkRefs([judgment.lossBoundaryRef], boundaryIndex, "loss boundary", judgment.id);
    checkScore(judgment.confidence, "confidence", judgment.id);
  }
  for (const pattern of decisionPatterns) {
    checkRefs(pattern.sourceJudgmentRefs, judgmentIndex, "source judgment", pattern.id);
    checkScore(pattern.confidence, "confidence", pattern.id);
  }
  for (const session of discoverySessions) {
    checkRefs([session.expertRef], expertIndex, "expert", session.id);
    checkRefs(session.caseRefs, caseIndex, "case", session.id);
    checkRefs(session.judgmentRefs, judgmentIndex, "expert judgment", session.id);
    checkRefs(session.extractedCueRefs, cueIndex, "cue", session.id);
    checkRefs(session.extractedConcernRefs, concernIndex, "concern", session.id);
    checkRefs(session.mappedLossBoundaryRefs, boundaryIndex, "loss boundary", session.id);
    checkRefs(session.derivedDecisionPatternRefs, patternIndex, "decision pattern", session.id);
    checkScore(session.confidence, "confidence", session.id);
    if (!Array.isArray(session.questionLog) || session.questionLog.length === 0) {
      errors.push(`${session.id} must include questionLog.`);
    }
    if (!Array.isArray(session.unresolvedAmbiguity)) {
      errors.push(`${session.id} must include unresolvedAmbiguity array.`);
    }
  }

  results.push({
    package: packagePath,
    packageType: pkg.packageType,
    counts: {
      experts: experts.length,
      cases: cases.length,
      expertJudgments: expertJudgments.length,
      cues: cues.length,
      concerns: concerns.length,
      lossBoundaries: lossBoundaries.length,
      decisionPatterns: decisionPatterns.length,
      discoverySessions: discoverySessions.length
    }
  });
}

function validateCulturePackage(pkg, packagePath) {
  const lossBoundaries = requireArray(pkg, "lossBoundaries");
  const decisionPatterns = requireArray(pkg, "decisionPatterns");
  const cultures = requireArray(pkg, "organizationalQualityCultures");

  const boundaryIndex = indexById(lossBoundaries, `${packagePath}:lossBoundaries`);
  const patternIndex = indexById(decisionPatterns, `${packagePath}:decisionPatterns`);

  for (const culture of cultures) {
    checkRefs(culture.nonNegotiableLossBoundaryRefs, boundaryIndex, "loss boundary", culture.id);
    checkRefs(culture.patternRefs, patternIndex, "decision pattern", culture.id);
    checkRequiredString(culture, "riskAppetite", culture.id);
    for (const field of ["recurringFears", "preferredEvidence", "escalationNorms", "waiverPractices", "qualityTradeoffs", "departmentOrRoleDifferences"]) {
      if (!Array.isArray(culture[field]) || culture[field].length === 0) {
        errors.push(`${culture.id} must include ${field}.`);
      }
    }
    if (culture.patternRefs.length < 2 && culture.provisional !== true) {
      errors.push(`${culture.id} must reference multiple patterns or be explicitly provisional.`);
    }
  }

  results.push({
    package: packagePath,
    packageType: pkg.packageType,
    counts: {
      lossBoundaries: lossBoundaries.length,
      decisionPatterns: decisionPatterns.length,
      organizationalQualityCultures: cultures.length
    }
  });
}

function validateTargetPackage(pkg, packagePath) {
  const targets = requireArray(pkg, "evaluationTargets");
  for (const target of targets) {
    for (const field of ["title", "domain", "targetType", "artifactType", "context", "operationalImpact", "riskSummary"]) {
      checkRequiredString(target, field, target.id);
    }
    if (!Array.isArray(target.stakeholderImpact) || target.stakeholderImpact.length === 0) {
      errors.push(`${target.id} must include stakeholderImpact.`);
    }
    if (!Array.isArray(target.sourceEvidence) || target.sourceEvidence.length === 0) {
      errors.push(`${target.id} must include sourceEvidence.`);
    }
  }

  results.push({
    package: packagePath,
    packageType: pkg.packageType,
    counts: {
      evaluationTargets: targets.length
    }
  });
}

function validateReviewRunPackage(pkg, packagePath) {
  const targets = requireArray(pkg, "evaluationTargets");
  const qualityIntents = requireArray(pkg, "qualityIntents");
  const decisionPatterns = requireArray(pkg, "decisionPatterns");
  const applicabilityRules = requireArray(pkg, "applicabilityRules");
  const evidenceItems = requireArray(pkg, "evidenceItems");
  const indicators = requireArray(pkg, "indicators");
  const governanceTriggers = requireArray(pkg, "governanceTriggers");
  const reviewRuns = requireArray(pkg, "reviewRuns");

  const targetIndex = indexById(targets, `${packagePath}:evaluationTargets`);
  const intentIndex = indexById(qualityIntents, `${packagePath}:qualityIntents`);
  const patternIndex = indexById(decisionPatterns, `${packagePath}:decisionPatterns`);
  const applicabilityIndex = indexById(applicabilityRules, `${packagePath}:applicabilityRules`);
  const evidenceIndex = indexById(evidenceItems, `${packagePath}:evidenceItems`);
  const governanceIndex = indexById(governanceTriggers, `${packagePath}:governanceTriggers`);

  for (const target of targets) {
    for (const field of ["title", "domain", "artifactType", "context", "operationalImpact"]) {
      checkRequiredString(target, field, target.id);
    }
    if (!Array.isArray(target.stakeholderImpact) || target.stakeholderImpact.length === 0) {
      errors.push(`${target.id} must include stakeholderImpact.`);
    }
  }
  for (const rule of applicabilityRules) {
    checkRefs([rule.targetRef], targetIndex, "evaluation target", rule.id);
    checkRefs(rule.selectedIntentRefs, intentIndex, "quality intent", rule.id);
    checkRefs(rule.selectedDecisionPatternRefs, patternIndex, "decision pattern", rule.id);
    checkRequiredString(rule, "selectionRationale", rule.id);
    for (const field of ["matchedStakeholderRefs", "matchedRiskRefs", "matchedLossBoundaryRefs", "matchedArtifactTypes", "matchedOperationalImpacts"]) {
      if (!Array.isArray(rule[field]) || rule[field].length === 0) {
        errors.push(`${rule.id} must include ${field}.`);
      }
    }
  }
  for (const evidence of evidenceItems) {
    checkRefs([evidence.targetRef], targetIndex, "evaluation target", evidence.id);
    checkRequiredString(evidence, "finding", evidence.id);
    checkScore(evidence.confidence, "confidence", evidence.id);
  }
  for (const indicator of indicators) {
    checkRefs([indicator.linkedIntentRef], intentIndex, "quality intent", indicator.id);
    if (indicator.metricKind === "activity-count" && indicator.interpretation !== "evidence-only") {
      errors.push(`${indicator.id} is an activity-count metric but is not evidence-only.`);
    }
    if (indicator.interpretation === "quality-itself") {
      errors.push(`${indicator.id} treats an indicator as quality itself.`);
    }
  }
  for (const run of reviewRuns) {
    checkRefs([run.targetRef], targetIndex, "evaluation target", run.id);
    checkRefs(run.applicabilityRuleRefs, applicabilityIndex, "applicability rule", run.id);
    checkRefs(run.selectedIntentRefs, intentIndex, "quality intent", run.id);
    checkRefs(run.selectedDecisionPatternRefs, patternIndex, "decision pattern", run.id);
    checkRefs(run.collectedEvidenceRefs, evidenceIndex, "evidence", run.id);
    checkScore(run.confidence, "confidence", run.id);
    if (!Array.isArray(run.verdicts) || run.verdicts.length === 0) {
      errors.push(`${run.id} must include verdicts.`);
    } else {
      let hasLowConfidence = false;
      let hasConflict = false;
      for (const verdict of run.verdicts) {
        checkRefs([verdict.intentRef], intentIndex, "quality intent", `${run.id}/verdict`);
        checkRefs(verdict.evidenceRefs, evidenceIndex, "evidence", `${run.id}/verdict`);
        checkScore(verdict.confidence, "confidence", `${run.id}/verdict`);
        const verdictEvidence = verdict.evidenceRefs.map((ref) => evidenceIndex.get(ref)).filter(Boolean);
        if (verdict.confidence < 0.55) {
          hasLowConfidence = true;
        }
        const polarities = new Set(verdictEvidence.map((item) => item.polarity));
        if (polarities.has("supports") && (polarities.has("contradicts") || polarities.has("mixed"))) {
          hasConflict = true;
        }
      }
      if ((hasLowConfidence || hasConflict) && (!Array.isArray(run.governanceTriggerRefs) || run.governanceTriggerRefs.length === 0)) {
        errors.push(`${run.id} must trigger governance review when confidence is low or evidence conflicts.`);
      }
    }
    if (!Array.isArray(run.residualRisks) || run.residualRisks.length === 0) {
      errors.push(`${run.id} must include residualRisks.`);
    }
    if (!Array.isArray(run.recommendations) || run.recommendations.length === 0) {
      errors.push(`${run.id} must include recommendations.`);
    }
    checkRefs(run.governanceTriggerRefs, governanceIndex, "governance trigger", run.id);
  }

  results.push({
    package: packagePath,
    packageType: pkg.packageType,
    counts: {
      evaluationTargets: targets.length,
      qualityIntents: qualityIntents.length,
      decisionPatterns: decisionPatterns.length,
      applicabilityRules: applicabilityRules.length,
      evidenceItems: evidenceItems.length,
      indicators: indicators.length,
      governanceTriggers: governanceTriggers.length,
      reviewRuns: reviewRuns.length
    }
  });
}

for (const relativePath of inputs) {
  const absolutePath = path.resolve(projectRoot, relativePath);
  const pkg = readJson(absolutePath);
  if (!pkg) {
    continue;
  }
  checkRequiredString(pkg, "packageType", relativePath);
  checkRequiredString(pkg, "runtimeVersion", relativePath);
  checkRequiredString(pkg, "packageId", relativePath);
  switch (pkg.packageType) {
    case "discovery-session":
      validateDiscoveryPackage(pkg, relativePath);
      break;
    case "organizational-quality-culture":
      validateCulturePackage(pkg, relativePath);
      break;
    case "evaluation-target":
      validateTargetPackage(pkg, relativePath);
      break;
    case "review-run":
      validateReviewRunPackage(pkg, relativePath);
      break;
    default:
      errors.push(`${relativePath} has unknown packageType ${pkg.packageType}.`);
      break;
  }
}

const summary = {
  packages: results,
  warnings,
  errors
};

if (errors.length > 0) {
  console.error(JSON.stringify(summary, null, 2));
  process.exit(1);
}

console.log(JSON.stringify({
  ok: true,
  message: "QIF runtime package validation passed.",
  ...summary
}, null, 2));
