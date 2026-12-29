import { expect, test } from 'vitest';
import { genIdByCompanyName, getCommentsForCompany, getValidCompanyId } from '../../common/data/domain/company';

test('仅有效公司名参与评论查询和匹配', () => {
  const companyNames = ['测试公司', null, undefined, '', '  ', 123] as unknown[];
  const companyIds = companyNames
    .map(getValidCompanyId)
    .filter((id): id is string => id !== null);

  expect(companyIds).toEqual([genIdByCompanyName('测试公司')]);
  expect(getValidCompanyId(null)).toBeNull();
});

test('空公司名与有效公司名混合时只展示对应评论', () => {
  const comments = [{ companyId: genIdByCompanyName('测试公司'), comment: '评价' }];
  expect(getCommentsForCompany(comments, null)).toEqual([]);
  expect(getCommentsForCompany(comments, '  ')).toEqual([]);
  expect(getCommentsForCompany(comments, '另一家公司')).toEqual([]);
  expect(getCommentsForCompany(comments, '测试公司')).toEqual(comments);
});
