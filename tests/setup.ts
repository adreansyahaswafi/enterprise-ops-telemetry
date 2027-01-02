import '@testing-library/jest-dom/vitest';
import { cleanup, configure } from '@testing-library/react';
import { afterEach, beforeEach } from 'vitest';
import { useMonitoringStore } from '@/stores/monitoringStore';

// The first render of a lazy page also has to import it.
configure({ asyncUtilTimeout: 5000 });

// Component tests do not open the live connection.
beforeEach(() => useMonitoringStore.setState({ paused: true }));

afterEach(() => {
  cleanup();
  if (typeof localStorage !== 'undefined') localStorage.clear();
});

// Browser APIs that jsdom lacks and Base UI or TanStack Virtual call.
if (typeof window !== 'undefined') {
  window.ResizeObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
  Element.prototype.hasPointerCapture ??= () => false;
  Element.prototype.releasePointerCapture ??= () => {};
  Element.prototype.scrollIntoView ??= () => {};
}
