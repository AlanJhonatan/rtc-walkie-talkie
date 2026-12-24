import type { ReactNode } from 'react';

interface MobileShellProps {
  children: ReactNode;
}

export function MobileShell({ children }: MobileShellProps) {
  return (
    <div className="min-h-dvh w-full bg-[var(--bg-canvas)]">
      <div className="mx-auto min-h-dvh w-full max-w-md border-x-2 border-[#0C0C0C]">
        {children}
      </div>
    </div>
  );
}
