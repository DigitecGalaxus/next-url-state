# next-url-state Pages Router Example

This example demonstrates `next-url-state` using the **Next.js Pages Router** (`/pages` directory).

## Running the Example

From the root of the `next-url-state` project:

```bash
# 1. Install the dependencies of the library and the examples
pnpm install

# 2. Build the library, and put the build into the copy in the example
pnpm build
pnpm install

# 3. Run the example
pnpm --filter ./examples/pages-router dev
```

Then open http://localhost:3005

## Updating After Library Changes

Run `pnpm build` and then `pnpm install` in the root after each change in `src/`. The install updates the copy of the library in the example. Restart the example to see the change.

## What's Included

The example page demonstrates all features of `next-url-state`:

1. **Simple String Parameter** - Basic text input synced to URL
2. **Number Parameter** - Parsing and serializing numbers
3. **Boolean Parameter** - Checkbox state in URL
4. **Array Parameter** - Multiple values for the same parameter
5. **Multiple Parameters** - Managing several params at once
6. **Read-Only Parameter** - Getting values without setters
7. **Pagination** - Practical pagination example

## File Structure

```
pages-router/
├── components/
│   └── demoComponents.tsx  # Demo UI components
├── pages/
│   ├── _app.tsx            # UrlParamsProvider setup
│   └── index.tsx           # Example page with all demos
├── package.json            # Dependencies
├── tsconfig.json           # TypeScript config
└── next.config.js          # Next.js config
```

## Notes

- The example is in the pnpm workspace. It gets a copy of the library (`workspace:*` with `injectWorkspacePackages`), not a symlink, so the library uses the React and Next.js versions of the example.
- Runs on port 3005 to avoid conflicts with the App Router example (port 3004)
