import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { expect, test, vi } from 'vitest';
import JobItemCard from '../../entrypoints/admin/src/components/JobItemCard';
import type { JobData } from '../../entrypoints/admin/src/data/JobData';

vi.stubGlobal('useState', React.useState);

const job = {
  id: 'job-1', name: '前端工程师', url: 'https://example.com',
  company: { name: '测试公司', companyTagList: [] },
  platform: 'BOSS', skillTagList: [], welfareTagList: [], jobTagList: [],
  desc: '', location: '深圳', address: '南山区',
} as JobData;

test('空公司名只显示缺省提示，不生成空搜索链接', () => {
  const html = renderToStaticMarkup(<JobItemCard
    data={{ ...job, company: { name: '   ', companyTagList: [] } as JobData['company'] }}
  />);
  expect(html).toContain('公司未注明');
  expect(html).not.toContain('aiqicha.baidu.com/s?q=');
});

test('有公司名时保留公司搜索链接', () => {
  const html = renderToStaticMarkup(<JobItemCard data={job} />);
  expect(html).toContain('aiqicha.baidu.com/s?q=');
  expect(html).toContain('测试公司');
});
