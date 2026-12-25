import test from 'node:test';
import assert from 'node:assert/strict';
import { INITIAL_CHALLENGES } from './curriculumData';
import { createInitialFS, createNode, moveNode, renameNode } from './filesystem';
import { evaluateChallenge, getCompetencyLevel } from './evaluator';
import { escapeCsvCell } from './csv';

test('evaluateChallenge scores completed Organize Your Documents challenge accurately', () => {
  const challenge = INITIAL_CHALLENGES[0];
  let fs = createInitialFS(challenge.initialNodes);

  fs = createNode(fs, 'folder', 'My Documents', null, 'd1').fs;
  fs = createNode(fs, 'folder', 'Projects', 'd1', 'p1').fs;
  fs = createNode(fs, 'file', 'Introduction', null, 't1').fs;
  fs = moveNode(fs, 't1', 'p1').fs;
  fs = renameNode(fs, 't1', 'Introduction.txt').fs;

  const result = evaluateChallenge(
    challenge,
    fs,
    [
      {
        id: 'e1',
        action: 'move',
        targetName: 'Introduction',
        detail: 'Moved into /My Documents/Projects',
        timestamp: Date.now(),
      },
    ],
    {
      language: 'en',
      hintsUsed: 0,
      attempts: 1,
      durationSeconds: 45,
    },
  );

  assert.equal(result.stepsCompleted, challenge.steps.length);
  assert.equal(result.accuracy, 100);
  assert.equal(result.score, 100);
  assert.equal(result.status, 'Completed');
  assert.equal(result.mistakes.length, 0);
});

test('evaluateChallenge detects missed steps and operation errors without inventing completion', () => {
  const challenge = INITIAL_CHALLENGES[0];
  const fs = createInitialFS(challenge.initialNodes);

  const result = evaluateChallenge(
    challenge,
    fs,
    [
      {
        id: 'err1',
        action: 'error',
        targetName: 'bad/folder',
        detail: 'Invalid characters in name',
        timestamp: Date.now(),
        isError: true,
      },
    ],
    {
      language: 'en',
      hintsUsed: 2,
      attempts: 1,
      durationSeconds: 30,
    },
  );

  assert.equal(result.stepsCompleted, 0);
  assert.equal(result.status, 'Needs Improvement');
  assert.equal(result.errorCount, 1);
  assert.ok(result.mistakes.length >= 4);
  assert.ok(result.score < 50);
});

test('getCompetencyLevel maps scores deterministically and CSV neutralizes formulas', () => {
  assert.equal(getCompetencyLevel(95), 'Master');
  assert.equal(getCompetencyLevel(80), 'Proficient');
  assert.equal(getCompetencyLevel(60), 'Developing');
  assert.equal(getCompetencyLevel(30), 'Novice');
  assert.equal(escapeCsvCell('=SUM(A1:A2)'), "'=SUM(A1:A2)");
  assert.equal(escapeCsvCell('Normal, text'), '"Normal, text"');
});
