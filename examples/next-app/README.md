# next-url-state Example App

This is a test/example application for the `next-url-state` package.

## Running the Example

From the root of the `next-url-state` project:

```bash
# 1. Install the dependencies of the library and the examples
pnpm install

# 2. Build the library, and put the build into the copy in the example
pnpm build
pnpm install

# 3. Run the example
pnpm --filter ./examples/next-app dev
```

Then open http://localhost:3004

## What's Included

The example page demonstrates all features of `next-url-state`:

1. **Simple String Parameter** - Basic text input synced to URL
2. **Number Parameter** - Parsing and serializing numbers
3. **Boolean Parameter** - Checkbox state in URL
4. **Array Parameter** - Multiple values for the same parameter
5. **Multiple Parameters** - Managing several params at once
6. **Read-Only Parameter** - Getting values without setters
7. **Pagination** - Practical pagination example

## Testing Checklist

- [ ] Type in search box → URL updates
- [ ] Increment counter → URL updates (hidden when 0)
- [ ] Toggle checkbox → URL param appears/disappears
- [ ] Add tags → Multiple param values in URL
- [ ] Change filters → Multiple params update together
- [ ] Use pagination → Page number in URL
- [ ] Browser back/forward → State syncs correctly
- [ ] Refresh page → State persists from URL
- [ ] No console errors

## File Structure

```
next-app/
├── app/
│   ├── components/
│   │   └── demoComponents.tsx  # Demo UI components
│   ├── layout.tsx              # Root layout
│   └── page.tsx                # Example page with all tests
├── package.json                # Dependencies
├── tsconfig.json               # TypeScript config
└── next.config.js              # Next.js config
```

## Notes

- The example is in the pnpm workspace. It gets a copy of the library (`workspace:*` with `injectWorkspacePackages`), not a symlink, so the library uses the React and Next.js versions of the example.
- Run `pnpm build` and then `pnpm install` in the root after each change in `src/`. The install updates the copy of the library in the example.