import React from 'react';
import type { IndexedApp } from '@nexus/shared/appData';
import { AppTile } from '../components/AppTile';

type SearchProps = {
  query: string;
  groupedResults: Record<string, IndexedApp[]>;
  onOpenApp: (appId: string) => void;
  onTogglePin: (appId: string) => void;
  onRemoveApp: (appId: string) => void;
};

export function SearchPage({
  query,
  groupedResults,
  onOpenApp,
  onTogglePin,
  onRemoveApp
}: SearchProps) {
  const groups = Object.entries(groupedResults);

  if (!query.trim()) {
    return <div className="folder-meta">Start typing to search across folders.</div>;
  }

  if (groups.length === 0) {
    return (
      <div className="search-empty">
        <div className="search-empty-inner">
          <div className="search-empty-icon">👻</div>
          <div>No apps found</div>
        </div>
      </div>
    );
  }

  return (
    <div className="search-groups">
      {groups.map(([folderName, apps]) => (
        <section key={folderName}>
          <div className="section-title">{folderName}</div>
          <div className="app-grid">
            {apps.map((app) => (
              <AppTile key={app.id} app={app} onOpen={onOpenApp} onTogglePin={onTogglePin} onRemove={onRemoveApp} />
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
