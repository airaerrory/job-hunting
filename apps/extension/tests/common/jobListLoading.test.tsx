import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { expect, test, vi } from 'vitest';
import HistoryJobView from '../../entrypoints/admin/src/pages/assistant/HistoryJobView';
import FavoriteJobView from '../../entrypoints/admin/src/pages/assistant/FavoriteJobView';

vi.mock('../../entrypoints/admin/src/components/BasicMap', () => ({ default: () => null }));
vi.stubGlobal('useState', React.useState);
vi.stubGlobal('useEffect', React.useEffect);
vi.stubGlobal('useRef', React.useRef);

test('历史职位首次查询期间显示加载状态，不显示零条记录或空结果', () => {
  const html = renderToStaticMarkup(<HistoryJobView />);
  expect(html).toContain('正在加载浏览历史');
  expect(html).not.toContain('共 0 条记录');
  expect(html).not.toContain('暂无数据');
});

test('职位偏好首次查询期间不显示暂无职位或零条结果', () => {
  const html = renderToStaticMarkup(<FavoriteJobView />);
  expect(html).toContain('查询中');
  expect(html).not.toContain('暂无符合偏好的职位');
  expect(html).not.toContain('全部地区 · 0 个职位');
});
