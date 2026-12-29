---
"next-url-state": patch
---

Fix `useUrlParams` and `useUrlParamsArray` returning the old values for one render after a route change

Both hooks copied the params into a state that an effect updated after the render. `useUrlParam`
reads them while rendering, so on browser back a component using both saw the new value of one
param next to the old value of another. They now read the params while rendering too.
