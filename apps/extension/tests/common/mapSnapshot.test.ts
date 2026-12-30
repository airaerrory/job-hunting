import { expect, test, vi } from 'vitest';
import { loadMapSnapshots } from '../../entrypoints/admin/src/components/map/mapSnapshot';

test('切换分页后旧快照请求不能覆盖新页结果', async () => {
  let resolveOld: (items: string[]) => void;
  const fetchOld = vi.fn(() => new Promise<string[]>((resolve) => { resolveOld = resolve; }));
  const setSnapshots = vi.fn();
  const cancelOld = loadMapSnapshots(['old'], fetchOld, setSnapshots);
  cancelOld();
  const fetchNew = vi.fn(async () => ['new-snapshot']);
  loadMapSnapshots(['new'], fetchNew, setSnapshots);
  await Promise.resolve();
  resolveOld(['old-snapshot']);
  await Promise.resolve();
  expect(setSnapshots).toHaveBeenCalledTimes(1);
  expect(setSnapshots).toHaveBeenCalledWith(['new-snapshot']);
});

test('空页面不请求快照，请求失败不保留旧快照', async () => {
  const fetchSnapshots = vi.fn(async (_ids: string[]) => ['snapshot']);
  const setSnapshots = vi.fn();
  loadMapSnapshots([], fetchSnapshots, setSnapshots);
  expect(fetchSnapshots).not.toHaveBeenCalled();
  loadMapSnapshots(['job'], async () => { throw new Error('offline'); }, setSnapshots);
  await new Promise((resolve) => setTimeout(resolve, 0));
  expect(setSnapshots).toHaveBeenCalledWith([]);
});
