import type { ReactNode } from 'react';

interface DetailLayoutProps {
  back: ReactNode;
  title: ReactNode;
  actions: ReactNode;
  sections: { title: string; content: ReactNode }[];
  /** Page-level messages and dialogs. */
  children?: ReactNode;
}

export function DetailLayout({ back, title, actions, sections, children }: DetailLayoutProps) {
  return (
    <div className="space-y-4">
      {back}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">{title}</div>
        <div className="flex gap-2">{actions}</div>
      </div>
      {children}
      {sections.map((section) => (
        <section
          key={section.title}
          className="space-y-3 rounded-lg border border-border bg-surface p-4"
        >
          <h2 className="font-semibold">{section.title}</h2>
          {section.content}
        </section>
      ))}
    </div>
  );
}
