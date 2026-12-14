import type { ReactNode } from 'react';

const ICONS: Record<string, ReactNode> = {
  home: <path d="M3.5 10.5 12 3.5l8.5 7V20.5h-6v-6h-5v6h-6Z" />,
  users: (
    <>
      <circle cx="9" cy="8" r="3.2" />
      <path d="M3.5 20c0-3.2 2.5-5.8 5.5-5.8s5.5 2.6 5.5 5.8" />
      <circle cx="17" cy="9" r="2.4" />
      <path d="M15.6 14.6c2.4.4 4.2 2.5 4.4 5" />
    </>
  ),
  link: (
    <>
      <path d="M10 13.8 8.4 15.4a3.2 3.2 0 0 1-4.5-4.5l3-3a3.2 3.2 0 0 1 4.5 0" />
      <path d="m14 10.2 1.6-1.6a3.2 3.2 0 0 1 4.5 4.5l-3 3a3.2 3.2 0 0 1-4.5 0" />
    </>
  ),
  book: (
    <>
      <path d="M4.5 4.5h9a2.5 2.5 0 0 1 2.5 2.5v12.5H7a2.5 2.5 0 0 0-2.5 2.5Z" />
      <path d="M16 6.5h3.5v12.5H16" />
    </>
  ),
  calendar: (
    <>
      <rect x="3.8" y="5.2" width="16.4" height="15" rx="2.2" />
      <path d="M3.8 9.6h16.4M8.2 3.2v4M15.8 3.2v4" />
    </>
  ),
  chart: (
    <>
      <path d="M4 20.2V4.2M4 20.2h16" />
      <path d="M8 16.6V11M12 16.6V7.4M16 16.6v-3.4" />
    </>
  ),
  settings: (
    <>
      <circle cx="12" cy="12" r="3.2" />
      <path d="M12 2.8v2.6M12 18.6v2.6M2.8 12h2.6M18.6 12h2.6M5.5 5.5l1.8 1.8M16.7 16.7l1.8 1.8M18.5 5.5l-1.8 1.8M7.3 16.7l-1.8 1.8" />
    </>
  ),
};

export function MenuIcon({ name }: { name?: string }) {
  if (!name) return null;
  const content = ICONS[name];
  if (!content) return null;
  return (
    <svg
      className="wb-icon"
      viewBox="0 0 24 24"
      width="18"
      height="18"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {content}
    </svg>
  );
}
