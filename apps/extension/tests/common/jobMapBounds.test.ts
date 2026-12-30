import { expect, test } from 'vitest';
import { getJobCoordinates, getJobMapBounds, getMapFitPadding, getMapLocateOffset } from '../../entrypoints/admin/src/components/jobMapBounds';

test('地图边界覆盖本页所有有效职位坐标', () => {
  expect(getJobMapBounds([
    { longitude: 114.05, latitude: 22.55 },
    { longitude: 113.93, latitude: 22.54 },
  ])).toEqual([[113.93, 22.54], [114.05, 22.55]]);
});

test('忽略缺失坐标，无坐标时不调整到无效边界', () => {
  expect(getJobMapBounds([
    { longitude: null, latitude: 22.5 },
    { longitude: 114, latitude: undefined },
    { longitude: NaN, latitude: 22 },
  ])).toBeNull();
  expect(getJobMapBounds([{ longitude: 113.9, latitude: 22.5 }]))
    .toEqual([[113.9, 22.5], [113.9, 22.5]]);
});

test('保留数据库返回的数字字符串坐标并转换为数字边界', () => {
  expect(getJobMapBounds([
    { longitude: '114.05', latitude: '22.55' },
    { longitude: '113.93', latitude: '22.54' },
    { longitude: '', latitude: 22.5 },
  ])).toEqual([[113.93, 22.54], [114.05, 22.55]]);
});

test('仅将有效坐标纳入地图点位和覆盖率', () => {
  expect(getJobCoordinates({ longitude: '114.05', latitude: '22.55' })).toEqual([114.05, 22.55]);
  expect(getJobCoordinates({ longitude: '', latitude: '22.55' })).toBeNull();
  expect(getJobCoordinates({ longitude: 'unknown', latitude: 22.55 })).toBeNull();
});

test('超出经纬度范围的坐标不显示在地图或覆盖率中', () => {
  expect(getJobCoordinates({ longitude: 181, latitude: 22.55 })).toBeNull();
  expect(getJobCoordinates({ longitude: -181, latitude: 22.55 })).toBeNull();
  expect(getJobCoordinates({ longitude: 114, latitude: '90.1' })).toBeNull();
  expect(getJobCoordinates({ longitude: 114, latitude: -91 })).toBeNull();
  expect(getJobCoordinates({ longitude: -180, latitude: 90 })).toEqual([-180, 90]);
  expect(getJobMapBounds([
    { longitude: 114.05, latitude: 22.55 },
    { longitude: 999, latitude: 22.55 },
  ])).toEqual([[114.05, 22.55], [114.05, 22.55]]);
});

test('地图面板变窄时调整自动适配留白', () => {
  expect(getMapFitPadding(1024, 768)).toBe(64);
  expect(getMapFitPadding(96, 160)).toBe(24);
  expect(getMapFitPadding(160, 96)).toBe(24);
  expect(getMapFitPadding(0, 160)).toBe(0);
});

test('定位时职位下移，为顶部弹窗保留空间', () => {
  expect(getMapLocateOffset(412)).toBeCloseTo(144.2);
  expect(getMapLocateOffset(800)).toBe(180);
  expect(getMapLocateOffset(0)).toBe(0);
});
