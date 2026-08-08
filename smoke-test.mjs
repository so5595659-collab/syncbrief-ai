import assert from 'node:assert/strict';
import { analyzeAlignment, formatHandoff } from './alignment-engine.js';

const brief = analyzeAlignment({ topic: 'Private research workspace', updates: 'Progress: The local prototype is ready for a first internal review.\nDecision: We will keep the first release private and exportable.\nBlocker: The product team is waiting for a clear owner on the research taxonomy.\nAsk: Can someone review the onboarding flow before Friday?\nRisk: Customer notes may contain sensitive data and should not leave the local workspace.\nContext: The team wants a faster weekly product sync with fewer repeated updates.' });
assert.equal(brief.topic, 'Private research workspace');
assert.equal(brief.items.length, 6);
assert.ok(brief.score >= 90);
assert.equal(brief.counts.blocker, 1);
assert.ok(brief.themes.some((theme) => theme.label === 'Dependencies'));
assert.match(formatHandoff(brief), /Team signals|Next action|Alignment readiness/);
assert.throws(() => analyzeAlignment({ topic: 'Short', updates: 'one\ntwo' }), /three team updates/);
console.log('SyncBrief smoke test passed');
