import React from 'react';
import type { IndexedApp } from '@nexus/shared/appData';
import { AppTile } from '../components/AppTile';

type PinnedProps = {
  pinnedApps: IndexedApp[];
  onOpenApp: (appId: string) => void;
  onTogglePin: (appId: string) => void;
  onRemoveApp: (appId: string) => void;
};

export function PinnedPage({ pinnedApps, onOpenApp, onTogglePin, onRemoveApp }: PinnedProps) {
  return (
    <section>
      <div className="section-title">Pinned Apps</div>
      <div className="app-grid">
        {pinnedApps.map((app) => (
          <AppTile key={app.id} app={app} onOpen={onOpenApp} onTogglePin={onTogglePin} onRemove={onRemoveApp} />
        ))}
      </div>
    </section>
  );
}
