import type { ReadinessItem } from './types';
import { getReadinessProgress } from './utils';

const item = (title: string, done: boolean): ReadinessItem => ({
  title,
  status: '',
  hint: '',
  icon: 'mail',
  tone: 'success',
  done,
});

describe('getReadinessProgress', () => {
  it('counts the finished steps and finds the next one', () => {
    expect(
      getReadinessProgress([item('Email', true), item('KYC', false), item('Meter', false)]),
    ).toEqual({ done: 1, total: 3, percent: 33, next: expect.objectContaining({ title: 'KYC' }) });
  });

  it('has no next step when everything is done', () => {
    expect(getReadinessProgress([item('Email', true)])).toMatchObject({
      done: 1,
      total: 1,
      percent: 100,
      next: undefined,
    });
  });

  it('is 0% for an empty list', () => {
    expect(getReadinessProgress([])).toMatchObject({ done: 0, total: 0, percent: 0 });
  });
});
