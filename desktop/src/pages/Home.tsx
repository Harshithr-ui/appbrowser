import React, { useEffect, useMemo, useRef, useState } from 'react';
import { FixedSizeGrid as Grid, type GridChildComponentProps } from 'react-window';
import type { FolderDefinition, IndexedApp } from '@nexus/shared/appData';
import { AppTile } from '../components/AppTile';
import { FolderCard } from '../components/FolderCard';
import { StatsRow } from '../components/StatsRow';

type HomeProps = {
  folders: FolderDefinition[];
  allApps: IndexedApp[];
  pinnedCount: number;
  recentApps: IndexedApp[];
  selectedFolderId: string | null;
  onSelectFolder: (folderId: string) => void;
  onCreateFolder: () => void;
  onOpenApp: (appId: string) => void;
  onTogglePin: (appId: string) => void;
  onRemoveApp: (appId: string) => void;
};

export function HomePage({
  folders,
  allApps,
  pinnedCount,
  recentApps,
  selectedFolderId,
  onSelectFolder,
  onCreateFolder,
  onOpenApp,
  onTogglePin,
  onRemoveApp
}: HomeProps) {
  const selectedFolder = folders.find((folder) => folder.id === selectedFolderId) ?? folders[0] ?? null;
  const selectedApps = useMemo(
    () => allApps.filter((app) => app.folderId === selectedFolder?.id),
    [allApps, selectedFolder]
  );

  const [countdownLabel, setCountdownLabel] = useState('00:00:00');

  const panelRef = useRef<HTMLDivElement>(null);
  const [gridWidth, setGridWidth] = useState(840);

  useEffect(() => {
    const updateCountdown = () => {
      const now = new Date();
      const target = new Date(now);
      target.setHours(23, 59, 59, 999);
      const diff = Math.max(0, target.getTime() - now.getTime());

      const hours = Math.floor(diff / 1000 / 60 / 60);
      const minutes = Math.floor((diff / 1000 / 60) % 60);
      const seconds = Math.floor((diff / 1000) % 60);
      setCountdownLabel(
        `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
      );
    };

    updateCountdown();
    const timer = window.setInterval(updateCountdown, 1000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!panelRef.current) {
      return;
    }

    const observer = new ResizeObserver((entries) => {
      const nextWidth = entries[0]?.contentRect.width;
      if (nextWidth) {
        setGridWidth(Math.max(180, Math.floor(nextWidth - 10)));
      }
    });

    observer.observe(panelRef.current);
    return () => observer.disconnect();
  }, []);

  const columnWidth = 84;
  const rowHeight = 98;
  const colCount = Math.max(1, Math.floor(gridWidth / columnWidth));
  const rowCount = Math.ceil(selectedApps.length / colCount);
  const gridHeight = Math.min(420, rowCount * rowHeight || rowHeight);

  const lastOpened = recentApps[0]?.name ?? 'None';
  const spotlightApps = selectedApps.slice(0, 3);
  const timelineApps = (recentApps.length ? recentApps : selectedApps).slice(0, 4);

  const Cell = ({ columnIndex, rowIndex, style }: GridChildComponentProps) => {
    const index = rowIndex * colCount + columnIndex;
    const app = selectedApps[index];

    if (!app) {
      return <div style={style} />;
    }

    return (
      <div style={style}>
        <AppTile app={app} onOpen={onOpenApp} onTogglePin={onTogglePin} onRemove={onRemoveApp} />
      </div>
    );
  };

  return (
    <>
      <section className="hero glass-surface reveal-card">
        <div className="hero-copy">
          <div className="hero-kicker">NEXUS 2.0</div>
          <h1 className="hero-title">WHERE CODERS CHEAT BETTER</h1>
          <p className="hero-subtitle">
            Frosted launcher command center for your stack, shortcuts, and flow state.
          </p>

          <div className="hero-actions">
            <button
              className="glass-btn-pill"
              onClick={() => {
                const app = selectedApps[0] ?? allApps[0];
                if (app) {
                  onOpenApp(app.id);
                }
              }}
            >
              Register Now
            </button>

            <button
              className="glass-btn-circle hero-arrow"
              onClick={() => {
                const app = selectedApps[1] ?? selectedApps[0] ?? allApps[0];
                if (app) {
                  onOpenApp(app.id);
                }
              }}
              aria-label="Open next app"
            >
              →
            </button>
          </div>
        </div>

        <article className="countdown-card">
          <div className="countdown-label">Live event sync</div>
          <div className="countdown-value">{countdownLabel}</div>
          <div className="countdown-subtle">until daily reset</div>
        </article>
      </section>

      <StatsRow
        totalApps={allApps.length}
        pinned={pinnedCount}
        folders={folders.length}
        lastOpened={lastOpened}
      />

      <section className="section">
        <div className="section-title">Event Spotlight</div>
        <div className="event-grid">
          {spotlightApps.length === 0 ? (
            <span className="folder-meta">Add apps to this folder to generate spotlight cards.</span>
          ) : (
            spotlightApps.map((app, index) => (
              <article key={app.id} className="event-card reveal-card">
                <span className={`event-chip ${index === 0 ? 'warm' : ''}`}>{selectedFolder?.name ?? 'Track'}</span>
                <h3 className="event-title">{app.name}</h3>
                <p className="event-description">Launch-ready integration node with glass controls and focus shortcuts.</p>
                <div className="event-actions">
                  <button className="glass-btn-pill compact" onClick={() => onOpenApp(app.id)}>
                    View Details
                  </button>
                  <button className="glass-btn-circle small" onClick={() => onTogglePin(app.id)} aria-label="Pin app">
                    {app.pinned ? '✓' : '+'}
                  </button>
                </div>
              </article>
            ))
          )}
        </div>
      </section>

      <section className="section">
        <div className="section-title">Timeline</div>
        <div className="timeline-list">
          {timelineApps.length === 0 ? (
            <span className="folder-meta">Open an app to populate your timeline.</span>
          ) : (
            timelineApps.map((app, index) => (
              <div key={app.id} className={`timeline-row ${index === 0 ? 'active' : ''}`}>
                <div className="timeline-node" />
                <article className="timeline-card">
                  <div className="timeline-title">{app.name}</div>
                  <div className="timeline-meta">{selectedFolder?.name ?? 'Main Track'} · {index === 0 ? 'Live' : 'Queued'}</div>
                </article>
              </div>
            ))
          )}
        </div>
      </section>

      <section className="section">
        <div className="section-title">Recently opened</div>
        <div className="chip-row">
          {recentApps.length === 0 ? (
            <span className="folder-meta">No recent apps yet</span>
          ) : (
            recentApps.map((app) => (
              <button key={app.id} className="recent-chip" onClick={() => onOpenApp(app.id)}>
                {app.icon} {app.name}
              </button>
            ))
          )}
        </div>
      </section>

      <section className="section">
        <div className="section-title">Folders</div>
        <div className="folder-grid">
          {folders.map((folder) => (
            <FolderCard
              key={folder.id}
              folder={folder}
              selected={selectedFolder?.id === folder.id}
              onClick={() => onSelectFolder(folder.id)}
            />
          ))}

          <article className="folder-card new" onClick={onCreateFolder}>
            + New folder
          </article>
        </div>
      </section>

      <section className="section">
        <div className="section-title">All Apps</div>
        <div className="apps-panel" ref={panelRef}>
          <Grid
            columnCount={colCount}
            columnWidth={columnWidth}
            height={gridHeight}
            rowCount={rowCount}
            rowHeight={rowHeight}
            width={gridWidth}
          >
            {Cell}
          </Grid>
        </div>
      </section>
    </>
  );
}
