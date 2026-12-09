import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import ts from "typescript";

const source = readFileSync(new URL("../src/lib/scoring-spec.ts", import.meta.url), "utf8");
const { outputText } = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.ESNext } });
const {
  calculateSimulatedScore,
  formatPoints,
  scoreFactors,
} = await import(`data:text/javascript;base64,${Buffer.from(outputText).toString("base64")}`);

test("proposed MVP component maxima sum to 10.0 points", () => {
  const sum = scoreFactors.reduce((total, factor) => total + factor.maximum, 0);
  assert.equal(sum, 100);
  assert.equal(formatPoints(sum), "10.0");
});

test("enforces self-merge and external repository eligibility gates", () => {
  const maxEvidence = {
    repository: 15,
    scope: 10,
    issue: 15,
    tests: 10,
    approval: 10,
  };

  const selfMerged = calculateSimulatedScore({
    independentMerger: false,
    publicExternalRepo: true,
    evidence: maxEvidence,
  });
  assert.equal(selfMerged.eligible, false);
  assert.equal(selfMerged.totalTenths, 0);

  const ownRepo = calculateSimulatedScore({
    independentMerger: true,
    publicExternalRepo: false,
    evidence: maxEvidence,
  });
  assert.equal(ownRepo.eligible, false);
  assert.equal(ownRepo.totalTenths, 0);

  const eligibleMax = calculateSimulatedScore({
    independentMerger: true,
    publicExternalRepo: true,
    evidence: maxEvidence,
  });
  assert.equal(eligibleMax.eligible, true);
  assert.equal(eligibleMax.totalTenths, 100);
  assert.equal(formatPoints(eligibleMax.totalTenths), "10.0");
});

test("clamps out-of-range evidence inputs to factor caps", () => {
  const result = calculateSimulatedScore({
    independentMerger: true,
    publicExternalRepo: true,
    evidence: {
      repository: 99,
      scope: -5,
      issue: 15,
      tests: 10,
      approval: 10,
    },
  });
  assert.equal(result.breakdown.repository, 15);
  assert.equal(result.breakdown.scope, 0);
  assert.equal(result.totalTenths, 90);
});
