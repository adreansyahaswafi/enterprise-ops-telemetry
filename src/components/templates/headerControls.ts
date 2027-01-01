import { createContext, type ReactNode } from 'react';

/** Controls that every page header shows, provided once by the layout. */
export const HeaderControls = createContext<{ menu: ReactNode; controls: ReactNode }>({
  menu: null,
  controls: null,
});
