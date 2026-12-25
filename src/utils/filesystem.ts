import type { FsNode, VirtualFS } from '../types';

export const INVALID_NAME_CHARS = /[\\/:*?"<>|]/;

export function sanitizeNodeName(name: string): string {
  return name.trim().replace(/\s+/g, ' ');
}

export function validateNodeName(name: string): { valid: boolean; reason?: string } {
  const cleaned = sanitizeNodeName(name);
  if (!cleaned) {
    return { valid: false, reason: 'Name cannot be empty.' };
  }
  if (cleaned.length > 64) {
    return { valid: false, reason: 'Name must be 64 characters or fewer.' };
  }
  if (cleaned === '.' || cleaned === '..') {
    return { valid: false, reason: 'Reserved name is not allowed.' };
  }
  if (INVALID_NAME_CHARS.test(cleaned)) {
    return { valid: false, reason: 'Avoid characters \\ / : * ? " < > |' };
  }
  return { valid: true };
}

export function createInitialFS(
  initialNodes: Omit<FsNode, 'createdAt' | 'updatedAt'>[],
  now = Date.now(),
): VirtualFS {
  const nodes: Record<string, FsNode> = {};
  for (const item of initialNodes) {
    nodes[item.id] = {
      ...item,
      createdAt: now,
      updatedAt: now,
    };
  }
  return { nodes };
}

export function getChildren(
  fs: VirtualFS,
  parentId: string | null,
  includeTrashed = false,
): FsNode[] {
  return Object.values(fs.nodes)
    .filter((node) => {
      if (includeTrashed) return Boolean(node.trashed);
      return !node.trashed && node.parentId === parentId;
    })
    .sort((a, b) => {
      if (a.type !== b.type) return a.type === 'folder' ? -1 : 1;
      return a.name.localeCompare(b.name);
    });
}

export function getNodePath(fs: VirtualFS, nodeId: string | null): string {
  if (!nodeId) return '/';
  const parts: string[] = [];
  let cursor: FsNode | undefined = fs.nodes[nodeId];
  let guard = 0;
  while (cursor && guard < 32) {
    parts.unshift(cursor.name);
    cursor = cursor.parentId ? fs.nodes[cursor.parentId] : undefined;
    guard += 1;
  }
  return '/' + parts.join('/');
}

export function normalizePath(p: string): string {
  return (
    '/' +
    p
      .split('/')
      .map((seg) => seg.trim())
      .filter(Boolean)
      .join('/')
  );
}

export function findNodeByPath(
  fs: VirtualFS,
  targetPath: string,
  caseInsensitive = false,
): FsNode | undefined {
  const normalized = normalizePath(targetPath);
  if (normalized === '/') return undefined;
  return Object.values(fs.nodes).find((node) => {
    if (node.trashed) return false;
    const nodePath = normalizePath(getNodePath(fs, node.id));
    return caseInsensitive
      ? nodePath.toLowerCase() === normalized.toLowerCase()
      : nodePath === normalized;
  });
}

export function hasNameConflict(
  fs: VirtualFS,
  parentId: string | null,
  name: string,
  excludeId?: string,
): boolean {
  const cleaned = sanitizeNodeName(name).toLowerCase();
  return Object.values(fs.nodes).some(
    (node) =>
      !node.trashed &&
      node.id !== excludeId &&
      node.parentId === parentId &&
      node.name.toLowerCase() === cleaned,
  );
}

export function isDescendant(fs: VirtualFS, candidateId: string, ancestorId: string): boolean {
  let cursor: FsNode | undefined = fs.nodes[candidateId];
  let guard = 0;
  while (cursor && guard < 32) {
    if (cursor.id === ancestorId) return true;
    cursor = cursor.parentId ? fs.nodes[cursor.parentId] : undefined;
    guard += 1;
  }
  return false;
}

export interface FsMutationResult {
  fs: VirtualFS;
  ok: boolean;
  error?: string;
  node?: FsNode;
}

export function createNode(
  fs: VirtualFS,
  type: 'folder' | 'file',
  name: string,
  parentId: string | null,
  id: string,
  content = '',
  now = Date.now(),
): FsMutationResult {
  const check = validateNodeName(name);
  if (!check.valid) return { fs, ok: false, error: check.reason };
  if (parentId !== null && (!fs.nodes[parentId] || fs.nodes[parentId].type !== 'folder' || fs.nodes[parentId].trashed)) {
    return { fs, ok: false, error: 'Destination folder does not exist.' };
  }
  const cleaned = sanitizeNodeName(name);
  if (hasNameConflict(fs, parentId, cleaned)) {
    return { fs, ok: false, error: `An item named "${cleaned}" already exists here.` };
  }
  const node: FsNode = {
    id,
    name: cleaned,
    type,
    parentId,
    content: type === 'file' ? content : undefined,
    trashed: false,
    createdAt: now,
    updatedAt: now,
  };
  return {
    fs: { nodes: { ...fs.nodes, [id]: node } },
    ok: true,
    node,
  };
}

export function renameNode(
  fs: VirtualFS,
  nodeId: string,
  newName: string,
  now = Date.now(),
): FsMutationResult {
  const target = fs.nodes[nodeId];
  if (!target || target.trashed) return { fs, ok: false, error: 'Item not found.' };
  const check = validateNodeName(newName);
  if (!check.valid) return { fs, ok: false, error: check.reason };
  const cleaned = sanitizeNodeName(newName);
  if (hasNameConflict(fs, target.parentId, cleaned, nodeId)) {
    return { fs, ok: false, error: `An item named "${cleaned}" already exists in this folder.` };
  }
  const updated: FsNode = { ...target, name: cleaned, updatedAt: now };
  return {
    fs: { nodes: { ...fs.nodes, [nodeId]: updated } },
    ok: true,
    node: updated,
  };
}

export function moveNode(
  fs: VirtualFS,
  nodeId: string,
  destinationFolderId: string | null,
  now = Date.now(),
): FsMutationResult {
  const target = fs.nodes[nodeId];
  if (!target || target.trashed) return { fs, ok: false, error: 'Item not found.' };
  if (destinationFolderId !== null) {
    const dest = fs.nodes[destinationFolderId];
    if (!dest || dest.type !== 'folder' || dest.trashed) {
      return { fs, ok: false, error: 'Target must be an active folder.' };
    }
    if (target.type === 'folder' && isDescendant(fs, destinationFolderId, nodeId)) {
      return { fs, ok: false, error: 'Cannot move a folder inside itself.' };
    }
  }
  if (target.parentId === destinationFolderId) {
    return { fs, ok: false, error: 'Item is already in that folder.' };
  }
  if (hasNameConflict(fs, destinationFolderId, target.name, nodeId)) {
    return { fs, ok: false, error: `A file or folder named "${target.name}" already exists there.` };
  }
  const updated: FsNode = { ...target, parentId: destinationFolderId, updatedAt: now };
  return {
    fs: { nodes: { ...fs.nodes, [nodeId]: updated } },
    ok: true,
    node: updated,
  };
}

export function deleteNodeToTrash(
  fs: VirtualFS,
  nodeId: string,
  now = Date.now(),
): FsMutationResult {
  const target = fs.nodes[nodeId];
  if (!target || target.trashed) return { fs, ok: false, error: 'Item not found.' };
  const nextNodes = { ...fs.nodes };
  const markIds: string[] = [nodeId];
  const stack = [nodeId];
  while (stack.length) {
    const current = stack.pop()!;
    for (const node of Object.values(nextNodes)) {
      if (node.parentId === current && !node.trashed) {
        markIds.push(node.id);
        if (node.type === 'folder') stack.push(node.id);
      }
    }
  }
  for (const id of markIds) {
    nextNodes[id] = { ...nextNodes[id], trashed: true, updatedAt: now };
  }
  return { fs: { nodes: nextNodes }, ok: true, node: nextNodes[nodeId] };
}

export function restoreNodeFromTrash(
  fs: VirtualFS,
  nodeId: string,
  now = Date.now(),
): FsMutationResult {
  const target = fs.nodes[nodeId];
  if (!target || !target.trashed) return { fs, ok: false, error: 'Item is not in Recycle Bin.' };
  const parentAlive =
    target.parentId === null ||
    (fs.nodes[target.parentId] && !fs.nodes[target.parentId].trashed && fs.nodes[target.parentId].type === 'folder');
  const updated: FsNode = {
    ...target,
    parentId: parentAlive ? target.parentId : null,
    trashed: false,
    updatedAt: now,
  };
  return {
    fs: { nodes: { ...fs.nodes, [nodeId]: updated } },
    ok: true,
    node: updated,
  };
}

export function getAllFolders(fs: VirtualFS): Array<{ id: string | null; label: string; path: string }> {
  const folders = Object.values(fs.nodes)
    .filter((n) => n.type === 'folder' && !n.trashed)
    .map((n) => ({
      id: n.id,
      label: n.name,
      path: getNodePath(fs, n.id),
    }))
    .sort((a, b) => a.path.localeCompare(b.path));
  return [{ id: null, label: 'Desktop (Root)', path: '/' }, ...folders];
}
