import '@testing-library/jest-dom/vitest';
import { afterEach } from 'vitest';
import { cleanup } from '@testing-library/react';

// Simulate Pages Router environment for all hook tests
(window as unknown as Record<string, unknown>).__NEXT_DATA__ = {};

// Testing Library unmounts after each test only when test globals exist. Vitest has no globals here.
afterEach(() => {
  cleanup();
});
