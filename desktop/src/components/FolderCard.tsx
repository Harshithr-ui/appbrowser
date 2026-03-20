import React from 'react';
import type { FolderDefinition } from '@nexus/shared/appData';
import { pinCountForFolder } from '@nexus/shared/appData';

type FolderCardProps = {
  folder: FolderDefinition;
  selected: boolean;
  onClick: () => void;
};

export function FolderCard({ folder, selected, onClick }: FolderCardProps) {
  return (
    <article
      className="folder-card reveal-card"
      onClick={onClick}
      style={selected ? { borderColor: 'var(--border-active)' } : undefined}
    >
      <div className="folder-icon">{folder.icon}</div>
      <div className="folder-name">{folder.name}</div>
      <div className="folder-meta">
        {folder.apps.length} apps · {pinCountForFolder(folder)} pinned
      </div>
    </article>
  );
}
