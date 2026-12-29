import { expect, test } from 'vitest';
import { getJobPopupFields } from '../../entrypoints/admin/src/components/map/jobPopupFields';
import type { JobData } from '../../entrypoints/admin/src/data/JobData';

test('猎聘地图弹窗区分刷新时间并沿用月薪币种', () => {
  const fields = getJobPopupFields({
    platform: 'LIEPIN', publishDatetime: new Date('2026-12-15T12:00:00'),
    salaryMin: 10000, salaryMax: 15000, salaryTotalMonth: 13, demandYear: 3,
  } as JobData);
  expect(fields).toEqual({
    date: '最近刷新：2026-12-15',
    monthlySalary: '10,000–15,000 元',
    annualSalary: '约 13–19.5 万元/年（13 薪）',
    experience: '3 年以上经验',
    degree: '未注明', address: '地址未注明', company: '公司未注明',
  });
});

test('缺失日期和薪资不会在弹窗中显示虚构数值', () => {
  expect(getJobPopupFields({ platform: 'LIEPIN', publishDatetime: null } as JobData))
    .toEqual({ date: '刷新时间未知', monthlySalary: '未注明', annualSalary: '年薪未知', experience: null, degree: '未注明', address: '地址未注明', company: '公司未注明' });
  expect(getJobPopupFields({ platform: 'JOBSDB', publishDatetime: null, salaryMin: 20000 } as JobData))
    .toEqual({ date: '发布时间未知', monthlySalary: '20,000 起 港元', annualSalary: '约 24 万港元/年起（按 12 薪估算）', experience: null, degree: '未注明', address: '地址未注明', company: '公司未注明' });
});

test('地图弹窗缺少详细地址时展示工作地区，空白公司和学历明确标注', () => {
  const fields = getJobPopupFields({
    address: '  ', location: '深圳 南山', degree: ' ', company: { name: '   ' },
  } as JobData);
  expect(fields.address).toBe('深圳 南山');
  expect(fields.degree).toBe('未注明');
  expect(fields.company).toBe('公司未注明');
});
