import { describe, it, expect, vi, beforeEach } from 'vitest';
import { act, render } from '@testing-library/react';
import React, { useReducer } from 'react';
import { useUrlParam } from '../useUrlParam';
import { useUrlParams, useUrlParamsArray } from '../useUrlParams';
import { UrlParamsProvider } from '../UrlParamsContext';

// Variables prefixed with 'mock' are accessible in vi.mock factories despite hoisting
let mockAsPath = '/';

vi.mock('next/router', () => ({
  useRouter: () => ({
    isReady: true,
    asPath: mockAsPath,
    push: vi.fn<() => Promise<boolean>>().mockResolvedValue(true),
    replace: vi.fn<() => Promise<boolean>>().mockResolvedValue(true),
  }),
}));

vi.mock('next/navigation', () => ({
  usePathname: vi.fn().mockReturnValue('/'),
  useSearchParams: vi.fn().mockReturnValue(new URLSearchParams()),
  useRouter: vi.fn().mockReturnValue({}),
}));

describe('route change, such as browser back', () => {
  beforeEach(() => {
    mockAsPath = '/';
  });

  const renderAndNavigate = <T,>(useValue: () => T, from: string, to: string) => {
    const renders: T[] = [];
    const Component = () => {
      renders.push(useValue());
      return null;
    };
    const App = () => (
      <UrlParamsProvider>
        <Component />
      </UrlParamsProvider>
    );

    mockAsPath = from;
    const { rerender } = render(<App />);
    const rendersBefore = renders.length;
    mockAsPath = to;
    rerender(<App />);

    return { before: renders[rendersBefore - 1], after: renders.slice(rendersBefore) };
  };

  it('never renders the new value of useUrlParam next to the old one of useUrlParams', () => {
    const { after } = renderAndNavigate(
      () => {
        const [step] = useUrlParam('step');
        const [{ plan }] = useUrlParams(['plan']);
        return `${step}/${plan}`;
      },
      '/?step=selection&plan=cable',
      '/?step=check&plan=fiber',
    );

    expect(new Set(after)).toEqual(new Set(['check/fiber']));
  });

  it('never renders the new value of useUrlParam next to the old one of useUrlParamsArray', () => {
    const { after } = renderAndNavigate(
      () => {
        const [step] = useUrlParam('step');
        const [{ tag }] = useUrlParamsArray(['tag']);
        return `${step}/${tag.join()}`;
      },
      '/?step=selection&tag=a',
      '/?step=check&tag=b&tag=c',
    );

    expect(new Set(after)).toEqual(new Set(['check/b,c']));
  });

  it.each([
    ['useUrlParams', () => useUrlParams(['tag'])[0]],
    ['useUrlParamsArray', () => useUrlParamsArray(['tag'])[0]],
  ])('keeps the object of %s when only other params change', (_, useValue) => {
    const { before, after } = renderAndNavigate<object>(
      useValue,
      '/?tag=a&tag=b&page=1',
      '/?tag=a&tag=b&page=2',
    );

    expect(after.length).toBeGreaterThan(0);
    for (const value of after) {
      expect(value).toBe(before);
    }
  });

  it.each([
    ['useUrlParams', () => Object.keys(useUrlParams()[0])],
    ['useUrlParamsArray', () => Object.keys(useUrlParamsArray()[0])],
  ])('returns a param that %s without keys did not have before', (_, useValue) => {
    const { after } = renderAndNavigate(useValue, '/?page=1', '/?page=1&tag=a');

    expect(after.at(-1)).toEqual(['page', 'tag']);
  });

  // React calls the component for the no-op update, but throws that render away
  it.each([
    ['useUrlParams', () => useUrlParams(['plan'])[0].plan],
    ['useUrlParamsArray', () => useUrlParamsArray(['plan'])[0].plan.join()],
  ])('updates a memoised component using %s after a discarded render', (_, useValue) => {
    let dispatchNoop: () => void = () => {};
    const Memoised = React.memo(() => {
      const plan = useValue();
      [, dispatchNoop] = useReducer((state: number) => state, 0);
      return <div>{plan}</div>;
    });
    const App = () => (
      <UrlParamsProvider>
        <Memoised />
      </UrlParamsProvider>
    );

    mockAsPath = '/?plan=cable';
    const { rerender, container } = render(<App />);
    mockAsPath = '/?plan=fiber';
    act(() => {
      dispatchNoop();
      rerender(<App />);
    });

    expect(container).toHaveTextContent('fiber');
  });
});
