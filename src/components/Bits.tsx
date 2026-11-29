import React from "react";

export function Index({ n, label }: { n: string; label: string }) {
  return (
    <div className="flex items-center gap-4">
      <span className="section-index">{n}</span>
      <span className="h-px w-10 bg-gradient-to-r from-crimson/80 to-white/10" />
      <span className="eyebrow">{label}</span>
    </div>
  );
}

export function Shell({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <div className={`shell ${className}`}>{children}</div>;
}

export function Chip({ children }: { children: React.ReactNode }) {
  return <span className="chip">{children}</span>;
}
