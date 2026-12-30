import fs from "node:fs";
import { runIntegratedResearchAssessment } from "@fenotipe/scientific-engine";
import type { EchocardiographicInput } from "@fenotipe/data-schema";

const inputPath = process.argv[2];
if (!inputPath) {
  console.error("Usage: tsx tests/parity/ts_parity_runner.ts <fixtures.json>");
  process.exit(1);
}

const fixtures = JSON.parse(fs.readFileSync(inputPath, "utf-8")) as Array<{
  id: string;
  input: EchocardiographicInput;
}>;

const results = fixtures.map((f) => {
  const out = runIntegratedResearchAssessment(f.input);
  return {
    id: f.id,
    wallMotion: out.wallMotion,
    study1: {
      eligible: out.study1.eligible,
      calibratedLvefPct: out.study1.calibratedLvefPct,
      probLvefLt40: out.study1.probLvefLt40,
      predLvefLt40: out.study1.predLvefLt40AtDevThreshold,
    },
    study2: {
      eligible: out.study2.eligible,
      probMrGe3: out.study2.probMrGe3,
      predMrGe3: out.study2.predMrGe3AtDevThreshold,
    },
    study3: {
      eligible: out.study3.eligible,
      scores: out.study3.scores,
    },
  };
});

process.stdout.write(JSON.stringify(results));
