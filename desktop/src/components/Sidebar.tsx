import React from 'react';
import type { FolderDefinition } from '@nexus/shared/appData';
import type { PageKey } from '../types';

type SidebarProps = {
  activePage: PageKey;
  pinnedCount: number;
  folders: FolderDefinition[];
  selectedFolderId: string | null;
  onNavigate: (page: PageKey) => void;
  onSelectFolder: (folderId: string) => void;
  onAddFolder: () => void;
};

export function Sidebar({
  activePage,
  pinnedCount,
  folders,
  selectedFolderId,
  onNavigate,
  onSelectFolder,
  onAddFolder
}: SidebarProps) {
  return (
    <header className="nav-frame">
      <div className="floating-nav glass-surface">
        <div className="logo">
          NEXUS<span className="logo-accent">2.0</span>
        </div>

        <nav className="nav-list">
          <button className={`nav-item ${activePage === 'home' ? 'active' : ''}`} onClick={() => onNavigate('home')}>
            <span className="nav-left">Home</span>
          </button>

          <button className={`nav-item ${activePage === 'pinned' ? 'active' : ''}`} onClick={() => onNavigate('pinned')}>
            <span className="nav-left">Pinned</span>
            <span className="nav-badge">{pinnedCount}</span>
          </button>

          <button className={`nav-item ${activePage === 'search' ? 'active' : ''}`} onClick={() => onNavigate('search')}>
            <span className="nav-left">Search</span>
          </button>

          <button className={`nav-item ${activePage === 'settings' ? 'active' : ''}`} onClick={() => onNavigate('settings')}>
            <span className="nav-left">Settings</span>
          </button>
        </nav>

        <button className="glass-btn-circle nav-profile-btn" type="button" aria-label="Profile">
          HS
        </button>
      </div>

      <div className="folder-strip glass-surface">
        {folders.map((folder) => (
          <button
            key={folder.id}
            className={`folder-chip ${activePage === 'home' && selectedFolderId === folder.id ? 'active' : ''}`}
            onClick={() => {
              onSelectFolder(folder.id);
              onNavigate('home');
            }}
          >
            {folder.icon} {folder.name}
          </button>
        ))}

        <button className="folder-chip add" onClick={onAddFolder}>
          + Add Folder
        </button>
      </div>
    </header>
  );
}
