import assert from 'node:assert/strict';
import test from 'node:test';
import { computeVotingInfluenceScore } from '../lib/influenceScore.js';

const health = [{ sector: 'Health', pct: 100 }];
const yes = { category: 'Healthcare', vote: 'Yes' };
const no = { category: 'Healthcare', vote: 'No' };

test('missing votes or donor data leave the score unavailable', () => {
  assert.equal(computeVotingInfluenceScore([], health), null);
  assert.equal(computeVotingInfluenceScore([yes], []), null);
});

test('unrelated votes and donor sectors provide no basis for a score', () => {
  const votes = [{ category: 'Energy', vote: 'Yes' }];
  assert.equal(computeVotingInfluenceScore(votes, health), null);
});

test('present and missed votes supply no directional evidence', () => {
  const votes = ['Present', 'Not Voting'].map(vote => ({ category: 'Healthcare', vote }));
  assert.equal(computeVotingInfluenceScore(votes, health), null);
  assert.equal(computeVotingInfluenceScore([...votes, yes], health), 100);
});

test('opposing votes in a matched category produce a midpoint score', () => {
  assert.equal(computeVotingInfluenceScore([yes, no], health), 50);
});

test('only matched sectors contribute to the weighted average', () => {
  const sectors = [
    { sector: 'Health', pct: 60 },
    { sector: 'Energy', pct: 20 },
    { sector: 'Defense', pct: 20 },
  ];
  const votes = [yes, { category: 'Energy', vote: 'No' }];
  // Healthcare accounts for 60 of the 80 percentage points with matching votes.
  assert.equal(computeVotingInfluenceScore(votes, sectors), 75);
});
