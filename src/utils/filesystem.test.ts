import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createInitialFS,
  createNode,
  deleteNodeToTrash,
  findNodeByPath,
  moveNode,
  renameNode,
  restoreNodeFromTrash,
  validateNodeName,
} from './filesystem';

test('validateNodeName rejects empty and illegal characters', () => {
  assert.equal(validateNodeName('').valid, false);
  assert.equal(validateNodeName('bad/name').valid, false);
  assert.equal(validateNodeName('Projects').valid, true);
  assert.equal(validateNodeName('Introduction.txt').valid, true);
});

test('create, nest, move, rename, trash, and restore work accurately', () => {
  let fs = createInitialFS([]);

  const folderRes = createNode(fs, 'folder', 'My Documents', null, 'f1');
  assert.equal(folderRes.ok, true);
  fs = folderRes.fs;

  const subRes = createNode(fs, 'folder', 'Projects', 'f1', 'f2');
  assert.equal(subRes.ok, true);
  fs = subRes.fs;

  const fileRes = createNode(fs, 'file', 'Introduction', null, 'file1', 'Hello');
  assert.equal(fileRes.ok, true);
  fs = fileRes.fs;

  // Prevent moving folder inside itself
  const illegalMove = moveNode(fs, 'f1', 'f2');
  assert.equal(illegalMove.ok, false);

  const moveRes = moveNode(fs, 'file1', 'f2');
  assert.equal(moveRes.ok, true);
  fs = moveRes.fs;

  const renameRes = renameNode(fs, 'file1', 'Introduction.txt');
  assert.equal(renameRes.ok, true);
  fs = renameRes.fs;

  assert.ok(findNodeByPath(fs, '/My Documents/Projects/Introduction.txt'));

  const trashRes = deleteNodeToTrash(fs, 'file1');
  assert.equal(trashRes.ok, true);
  fs = trashRes.fs;
  assert.equal(findNodeByPath(fs, '/My Documents/Projects/Introduction.txt'), undefined);

  const restoreRes = restoreNodeFromTrash(fs, 'file1');
  assert.equal(restoreRes.ok, true);
  fs = restoreRes.fs;
  assert.ok(findNodeByPath(fs, '/My Documents/Projects/Introduction.txt'));
});
