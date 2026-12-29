import { useContext, useEffect, useRef, useState } from "react";
import type { NonNullableUrlParams, UrlParam } from "./utils/parseUrl";
import {
  type UrlChangeOptions,
  UrlParamsContext,
} from "./UrlParamsContext";

type GenericUrlParams<TKeys extends string> = [TKeys] extends [string]
  ? { [key in TKeys]: Readonly<UrlParam> }
  : Record<string, Readonly<UrlParam>>;

type GenericUrlParamsArray<TKeys extends string> = [TKeys] extends [string]
  ? { [key in TKeys]: Readonly<string[]> }
  : Record<string, Readonly<string[] | undefined>>;

type GenericUrlParamsString<TKeys extends string> = [TKeys] extends [string]
  ? { [key in TKeys]: string | undefined }
  : Record<string, string | undefined>;

/**
 * Returns the params of the given keys and re-renders when one of them changes.
 *
 * The params are read while rendering, not copied into a state by an effect: after a
 * route change such a copy is one render behind `useUrlParam`, so a component using both
 * would see the new value of one param next to the old value of another.
 */
const useFilteredUrlParams = <TKeys extends string, TParams extends object>(
  keys: TKeys[],
  filter: (urlParams: NonNullableUrlParams, keys: TKeys[]) => TParams,
): TParams => {
  const { urlParams, addParamsCallback } = useContext(UrlParamsContext);
  const [, triggerRender] = useState({});

  // Keep the object as long as its values are the same, e.g. for dependency arrays
  const currentRef = useRef<TParams>(undefined);
  const latest = filter(urlParams.sync, keys);
  if (!currentRef.current || !hasSameParams(currentRef.current, latest)) {
    currentRef.current = latest;
  }

  useEffect(
    () =>
      addParamsCallback((_, changedKeys) => {
        // Subscribe to all params if no specific keys are provided
        // or to specific keys if they have changed
        if (keys.length === 0 || keys.some((key) => changedKeys.has(key))) {
          triggerRender({});
        }
      }),
    [
      // join keys re-subscribe only if the value of keys changes
      // use null value not allowed in urls to prevent conflicts with actual key separators
      keys.join("\0"),
      addParamsCallback,
    ],
  );

  return currentRef.current;
};

const hasSameParams = (a: object, b: object): boolean => {
  const entriesOfA = Object.entries(a);
  return (
    entriesOfA.length === Object.keys(b).length &&
    entriesOfA.every(
      ([key, value]) =>
        key in b && hasSameValue(value, (b as Record<string, UrlParam>)[key]),
    )
  );
};

const hasSameValue = (a: UrlParam, b: UrlParam): boolean =>
  Array.isArray(a) && Array.isArray(b)
    ? a.length === b.length && a.every((value, index) => value === b[index])
    : a === b;

/**
 * Hook to subscribe to ALL url params or to a subsest of them
 *
 * Any update to SOME or ALL url param will trigger a re-render
 *
 * @param keys (Optional) Array of specific url param keys to subscribe to
 * @example
 * ```tsx
 * const [urlParams, setUrlParams] = useUrlParams();
 *
 * // Subscribe only to specific params
 * const [urlParams, setUrlParams] = useUrlParams(["param1", "param2"]);
 * ```
 */
export const useUrlParams = <TKeys extends string>(
  keys: TKeys[] = [],
): [
  Readonly<GenericUrlParamsString<TKeys>>,
  (
    newValue: Partial<GenericUrlParamsString<TKeys>>,
    options?: UrlChangeOptions,
  ) => void,
] => {
  const { setUrlParams } = useContext(UrlParamsContext);
  const currentUrlParams = useFilteredUrlParams(keys, filterByKeys);

  return [
    currentUrlParams,
    setUrlParams as (
      newValue: Partial<GenericUrlParamsString<TKeys>>,
      options?: UrlChangeOptions,
    ) => void,
  ] as const;
};

const filterByKeys = <TKeys extends string>(
  urlParams: NonNullableUrlParams,
  keys: TKeys[],
) => {
  const newKeys = keys.length === 0 ? Object.keys(urlParams) : keys;
  const filteredParams: GenericUrlParamsString<string> = {};
  for (const key of newKeys) {
    const value = urlParams[key];
    filteredParams[key] = Array.isArray(value) ? value[0] : value;
  }
  return filteredParams as GenericUrlParamsString<TKeys>;
};

/**
 * Hook to subscribe to ALL url params or to a subsest of them
 *
 * Any update to SOME or ALL url param will trigger a re-render
 *
 * @param keys (Optional) Array of specific url param keys to subscribe to
 * @example
 * ```tsx
 * const [urlParams, setUrlParams] = useUrlParams();
 *
 * // Subscribe only to specific params
 * const [urlParams, setUrlParams] = useUrlParams(["param1", "param2"]);
 * ```
 */
export const useUrlParamsArray = <TKeys extends string>(
  keys: TKeys[] = [],
): [
  Readonly<GenericUrlParamsArray<TKeys>>,
  (
    newValue: Partial<GenericUrlParams<TKeys>>,
    options?: UrlChangeOptions,
  ) => void,
] => {
  const { setUrlParams } = useContext(UrlParamsContext);
  const currentUrlParams = useFilteredUrlParams(keys, filterByKeysArray);

  return [
    currentUrlParams,
    setUrlParams as (
      newValue: Partial<GenericUrlParams<TKeys>>,
      options?: UrlChangeOptions,
    ) => void,
  ] as const;
};

const filterByKeysArray = <TKeys extends string>(
  urlParams: NonNullableUrlParams,
  keys: TKeys[],
) => {
  const newKeys = keys.length === 0 ? Object.keys(urlParams) : keys;
  const filteredParams: GenericUrlParamsArray<string> = {};
  for (const key of newKeys) {
    const value = urlParams[key] || [];
    filteredParams[key] = Array.isArray(value) ? value : [value];
  }
  return filteredParams as GenericUrlParamsArray<TKeys>;
};
