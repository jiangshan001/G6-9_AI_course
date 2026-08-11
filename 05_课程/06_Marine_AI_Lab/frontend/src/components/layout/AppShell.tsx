import type { PropsWithChildren } from "react";
import { Cpu } from "lucide-react";

import { Sidebar } from "./Sidebar";

type Props = PropsWithChildren<{ title?: string; eyebrow?: string }>;

export function AppShell({ title, eyebrow, children }: Props) {
  return (
    <div className="app-shell">
      <Sidebar />
      <main className="main-content">
        <header className="topbar">
          <div>
            {eyebrow ? <span className="eyebrow">{eyebrow}</span> : null}
            {title ? <h1>{title}</h1> : null}
          </div>
          <div className="topbar__mode"><Cpu size={16} aria-hidden="true" /> Local Mode</div>
        </header>
        <div className="page-content">{children}</div>
      </main>
    </div>
  );
}
