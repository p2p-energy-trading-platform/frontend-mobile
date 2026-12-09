import type { ReadinessItem } from './types';
import { getReadinessItems, getReadinessProgress } from './utils';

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

describe('getReadinessItems', () => {
  const kycItem = (kycStatus?: 'PENDING' | 'VERIFIED' | 'REJECTED') =>
    getReadinessItems('ACTIVE', kycStatus).find((entry) => entry.title === 'Identity / KYC');

  it('shows the real KYC status', () => {
    expect(kycItem()).toMatchObject({ status: 'Not submitted', done: false });
    expect(kycItem('PENDING')).toMatchObject({ status: 'Pending', done: false });
    expect(kycItem('REJECTED')).toMatchObject({ status: 'Rejected', done: false });
    expect(kycItem('VERIFIED')).toMatchObject({ status: 'Approved', done: true });
  });

  it('only counts an ACTIVE account as email-verified', () => {
    const [active] = getReadinessItems('ACTIVE', undefined);
    const [suspended] = getReadinessItems('SUSPENDED', undefined);

    expect(active).toMatchObject({ title: 'Email', done: true });
    expect(suspended).toMatchObject({ title: 'Email', done: false });
  });
});
