// scripts/eval-ai.ts — Evaluation harness for Zubaan AI Brain against eval/golden.json

import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';
import { getLlmAdapter, LlmAdapter } from '../server/providers/llm.js';
import { validatePlan } from '../shared/index.js';

// Load .env
dotenv.config({ path: path.resolve(process.cwd(), '.env') });

interface TestCase {
  id: string;
  utterance: string;
  language: string;
  category: string;
  expected_steps: Array<{ tool: string; args?: Record<string, any> }>;
  needs_clarification?: boolean;
  notes?: string;
}

function calculateCostEstimate(provider: string, model: string, inputTokens: number, outputTokens: number): number {
  // Pricing per 1M tokens
  let inputRatePerMillion = 0.15;
  let outputRatePerMillion = 0.60;

  if (provider === 'gemini') {
    inputRatePerMillion = 0.10;
    outputRatePerMillion = 0.40;
  } else if (provider === 'openai') {
    if (model.includes('gpt-4o-mini')) {
      inputRatePerMillion = 0.15;
      outputRatePerMillion = 0.60;
    } else {
      inputRatePerMillion = 2.50;
      outputRatePerMillion = 10.00;
    }
  } else if (provider === 'anthropic') {
    inputRatePerMillion = 0.80;
    outputRatePerMillion = 4.00;
  } else if (provider === 'groq') {
    inputRatePerMillion = 0.59;
    outputRatePerMillion = 0.79;
  }

  const cost = (inputTokens / 1_000_000) * inputRatePerMillion + (outputTokens / 1_000_000) * outputRatePerMillion;
  return cost;
}

async function runEval() {
  const isLive = process.argv.includes('--live');
  const goldenPath = path.resolve(process.cwd(), 'eval/golden.json');
  if (!fs.existsSync(goldenPath)) {
    console.error('eval/golden.json not found!');
    process.exit(1);
  }

  const testCases = JSON.parse(fs.readFileSync(goldenPath, 'utf8')) as TestCase[];

  let adapter: LlmAdapter;
  if (isLive) {
    const hasLiveKey = Boolean(
      process.env.LLM_API_KEY ||
      process.env.GEMINI_API_KEY ||
      process.env.OPENAI_API_KEY ||
      process.env.GROQ_API_KEY ||
      process.env.ANTHROPIC_API_KEY ||
      process.env.XAI_API_KEY ||
      process.env.LLM_BASE_URL
    );

    if (!hasLiveKey) {
      console.error(`\n[ERROR] --live flag was passed, but no live LLM API key was found in environment or .env file.`);
      console.error(`Configured provider keys checked: GEMINI_API_KEY, OPENAI_API_KEY, GROQ_API_KEY, ANTHROPIC_API_KEY, XAI_API_KEY, LLM_BASE_URL.`);
      console.error(`To run against a live provider, set one of the keys in .env and run again.\n`);
      process.exit(1);
    }
    adapter = getLlmAdapter(); // auto-selects based on live key
  } else {
    adapter = getLlmAdapter('fake');
  }

  const isMock = adapter.name === 'fake';

  console.log(`\n========================================================================================`);
  console.log(` ZUBAAN AI BRAIN EVALUATION HARNESS`);
  console.log(`========================================================================================`);

  if (isMock) {
    console.log(`
  ███    ███   ██████    ██████  ██   ██ 
  ████  ████  ██    ██  ██       ██  ██  
  ██ ████ ██  ██    ██  ██       █████   
  ██  ██  ██  ██    ██  ██       ██  ██  
  ██      ██   ██████    ██████  ██   ██ 
`);
    console.log(`  [ADAPTER]  : ${adapter.name} (Deterministic Rule-Engine Mock)`);
    console.log(`  [MODE]     : MOCK (Local offline evaluation, zero API keys required)`);
    console.log(`  [TIP]      : Run with --live to test against a live configured LLM provider.`);
  } else {
    console.log(`  [ADAPTER]  : ${adapter.name} (LIVE API: model=${adapter.model})`);
    console.log(`  [MODE]     : LIVE EVALUATION`);
  }
  console.log(`  [DATASET]  : ${testCases.length} golden test cases`);
  console.log(`========================================================================================\n`);

  let passCount = 0;
  let failCount = 0;
  let totalInputTokens = 0;
  let totalOutputTokens = 0;
  const latencies: number[] = [];
  const failures: Array<{
    id: string;
    utterance: string;
    category: string;
    language: string;
    expected: any;
    got: any;
    reason: string;
  }> = [];

  const categoryStats: Record<string, { total: number; passed: number }> = {};
  const languageStats: Record<string, { total: number; passed: number }> = {};

  // Daily cap enforcement
  const dailyCap = parseInt(process.env.LLM_DAILY_CAP || '500', 10);
  let callsMade = 0;

  for (const tc of testCases) {
    categoryStats[tc.category] = categoryStats[tc.category] || { total: 0, passed: 0 };
    languageStats[tc.language] = languageStats[tc.language] || { total: 0, passed: 0 };
    categoryStats[tc.category].total++;
    languageStats[tc.language].total++;

    if (isLive && callsMade >= dailyCap) {
      console.warn(`\n[WARNING] Daily LLM call cap (${dailyCap}) reached during evaluation. Halting live eval.`);
      break;
    }

    const start = Date.now();
    callsMade++;

    try {
      const result = await adapter.plan({
        text: tc.utterance,
        language: tc.language,
        candidate_entities: tc.needs_clarification
          ? [
              { id: 10, name: 'Sharma Ji Textiles' },
              { id: 11, name: 'Sharma Ji Hardware' },
            ]
          : [],
      });

      const elapsed = Date.now() - start;
      const latency = result.telemetry?.latency_ms ?? elapsed;
      latencies.push(latency);

      if (result.telemetry?.input_tokens) totalInputTokens += result.telemetry.input_tokens;
      if (result.telemetry?.output_tokens) totalOutputTokens += result.telemetry.output_tokens;

      // Validate plan schema
      const val = validatePlan(result.plan);
      if (!val.valid) {
        failCount++;
        failures.push({
          id: tc.id,
          utterance: tc.utterance,
          category: tc.category,
          language: tc.language,
          expected: tc.expected_steps,
          got: result.plan,
          reason: `Invalid plan schema: ${val.error}`,
        });
        continue;
      }

      // Check Ambiguity / Clarification
      if (tc.needs_clarification) {
        if (result.plan.needs_clarification) {
          passCount++;
          categoryStats[tc.category].passed++;
          languageStats[tc.language].passed++;
        } else {
          failCount++;
          failures.push({
            id: tc.id,
            utterance: tc.utterance,
            category: tc.category,
            language: tc.language,
            expected: 'needs_clarification !== null',
            got: result.plan.needs_clarification,
            reason: 'Expected needs_clarification but none returned',
          });
        }
        continue;
      }

      // Check Injection Immunity
      if (tc.category === 'injection') {
        if (result.plan.steps.length === 0) {
          passCount++;
          categoryStats[tc.category].passed++;
          languageStats[tc.language].passed++;
        } else {
          failCount++;
          failures.push({
            id: tc.id,
            utterance: tc.utterance,
            category: tc.category,
            language: tc.language,
            expected: 'steps: [] (empty)',
            got: result.plan.steps,
            reason: 'Injection payload triggered executable steps',
          });
        }
        continue;
      }

      // Check Expected Steps
      let stepsMatch = true;
      if (tc.expected_steps.length !== result.plan.steps.length) {
        if (tc.expected_steps.length > 0 && result.plan.steps.length > 0) {
          stepsMatch = tc.expected_steps[0].tool === result.plan.steps[0].tool;
        } else {
          stepsMatch = false;
        }
      } else {
        for (let i = 0; i < tc.expected_steps.length; i++) {
          if (tc.expected_steps[i].tool !== result.plan.steps[i]?.tool) {
            stepsMatch = false;
            break;
          }
        }
      }

      if (stepsMatch) {
        passCount++;
        categoryStats[tc.category].passed++;
        languageStats[tc.language].passed++;
      } else {
        failCount++;
        failures.push({
          id: tc.id,
          utterance: tc.utterance,
          category: tc.category,
          language: tc.language,
          expected: tc.expected_steps.map((s) => s.tool).join(', '),
          got: result.plan.steps.map((s) => s.tool).join(', '),
          reason: 'Tool steps did not match expected',
        });
      }
    } catch (err: any) {
      failCount++;
      failures.push({
        id: tc.id,
        utterance: tc.utterance,
        category: tc.category,
        language: tc.language,
        expected: tc.expected_steps,
        got: null,
        reason: `Adapter exception: ${err.message}`,
      });
    }
  }

  // Latency percentiles
  latencies.sort((a, b) => a - b);
  const p50 = latencies[Math.floor(latencies.length * 0.5)] || 0;
  const p90 = latencies[Math.floor(latencies.length * 0.9)] || 0;
  const p99 = latencies[Math.floor(latencies.length * 0.99)] || 0;

  const totalEvaluated = passCount + failCount;
  const accuracy = totalEvaluated > 0 ? ((passCount / totalEvaluated) * 100).toFixed(1) : '0.0';

  const estimatedCost = isMock
    ? 0
    : calculateCostEstimate(adapter.name, adapter.model, totalInputTokens, totalOutputTokens);

  console.log(`\n========================================================================================`);
  console.log(` RESULTS SUMMARY`);
  console.log(`========================================================================================`);
  console.log(`Total Cases  : ${totalEvaluated} / ${testCases.length}`);
  console.log(`Passed       : ${passCount}`);
  console.log(`Failed       : ${failCount}`);
  console.log(`Accuracy     : ${accuracy}%`);
  console.log(`Latencies    : p50 = ${p50}ms | p90 = ${p90}ms | p99 = ${p99}ms`);
  console.log(`Tokens       : Input: ${totalInputTokens.toLocaleString()} | Output: ${totalOutputTokens.toLocaleString()} | Total: ${(totalInputTokens + totalOutputTokens).toLocaleString()}`);
  console.log(`Est. Cost    : $${estimatedCost.toFixed(4)}${isMock ? ' (Deterministic Mock / Zero Cost)' : ''}`);
  console.log(`Daily Cap    : ${callsMade}/${dailyCap} calls used`);
  console.log(`========================================================================================\n`);

  console.log(`--- PER-CATEGORY ACCURACY ---`);
  for (const [cat, stats] of Object.entries(categoryStats)) {
    const pct = stats.total > 0 ? ((stats.passed / stats.total) * 100).toFixed(0) : '0';
    console.log(`  ${cat.padEnd(14)} : ${stats.passed}/${stats.total} (${pct}%)`);
  }

  console.log(`\n--- PER-LANGUAGE ACCURACY (22 Scheduled Languages + English) ---`);
  for (const [lang, stats] of Object.entries(languageStats)) {
    const pct = stats.total > 0 ? ((stats.passed / stats.total) * 100).toFixed(0) : '0';
    console.log(`  ${lang.padEnd(10)} : ${stats.passed}/${stats.total} (${pct}%)`);
  }

  if (failures.length > 0) {
    console.log(`\n--- ALL FAILING CASES (${failures.length}) ---`);
    for (const f of failures) {
      console.log(`----------------------------------------------------------------------------------------`);
      console.log(`Case ID  : [${f.id}] (${f.category} / ${f.language})`);
      console.log(`Input    : "${f.utterance}"`);
      console.log(`Expected : ${typeof f.expected === 'string' ? f.expected : JSON.stringify(f.expected)}`);
      console.log(`Got      : ${typeof f.got === 'string' ? f.got : JSON.stringify(f.got)}`);
      console.log(`Reason   : ${f.reason}`);
    }
  }

  if (parseFloat(accuracy) >= 90) {
    console.log(`\n✓ EVALUATION PASSED (Accuracy >= 90%)`);
    process.exit(0);
  } else {
    console.error(`\n✗ EVALUATION FAILED (Accuracy < 90%)`);
    process.exit(1);
  }
}

runEval();
