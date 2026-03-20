import React from 'react';

type StatsRowProps = {
  totalApps: number;
  pinned: number;
  folders: number;
  lastOpened: string;
};

export function StatsRow({ totalApps, pinned, folders, lastOpened }: StatsRowProps) {
  return (
    <section className="stats-grid">
      <article className="stat-card reveal-card">
        <div className="stat-label">Total Apps</div>
        <div className="stat-value">{totalApps}</div>
      </article>

      <article className="stat-card reveal-card">
        <div className="stat-label">Pinned</div>
        <div className="stat-value">{pinned}</div>
      </article>

      <article className="stat-card reveal-card">
        <div className="stat-label">Folders</div>
        <div className="stat-value">{folders}</div>
      </article>

      <article className="stat-card reveal-card">
        <div className="stat-label">Last Opened</div>
        <div className="stat-value" style={{ fontSize: 16 }}>{lastOpened}</div>
      </article>
    </section>
  );
}
