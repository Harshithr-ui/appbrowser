import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Sidebar } from './components/Sidebar';
import { TopBar } from './components/TopBar';
import { useAppContext } from './state/AppContext';
import type { PageKey } from './types';
import { HomePage } from './pages/Home';
import { PinnedPage } from './pages/Pinned';
import { SearchPage } from './pages/Search';
import { SettingsPage } from './pages/Settings';

const titleMap: Record<PageKey, string> = {
  home: 'Home',
  pinned: 'Pinned',
  search: 'Search',
  settings: 'Settings'
};

export default function App() {
  const {
    folders,
    allApps,
    pinnedApps,
    recentApps,
    selectedFolderId,
    setSelectedFolderId,
    openApp,
    togglePin,
    addApp,
    removeApp,
    createFolder,
    renameFolder,
    deleteFolder,
    exportConfig,
    importConfig,
    searchByFolder
  } = useAppContext();

  const [activePage, setActivePage] = useState<PageKey>('home');
  const [searchQuery, setSearchQuery] = useState('');
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const isMod = event.metaKey || event.ctrlKey;

      if (isMod && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setActivePage('search');
        searchInputRef.current?.focus();
        return;
      }

      if (isMod && /^[1-9]$/.test(event.key)) {
        const index = Number(event.key) - 1;
        const app = pinnedApps[index];
        if (app) {
          event.preventDefault();
          void openApp(app.id);
        }
        return;
      }

      if (event.key === 'Escape') {
        if (activePage === 'search') {
          setSearchQuery('');
          setActivePage('home');
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activePage, pinnedApps, openApp]);

  useEffect(() => {
    let unlisten: (() => void) | undefined;

    const bindTauriShortcuts = async () => {
      try {
        const { listen } = await import('@tauri-apps/api/event');
        unlisten = await listen<string>('nexus://shortcut', (event) => {
          const payload = event.payload.toLowerCase();

          if (payload.includes('keyk')) {
            setActivePage('search');
            searchInputRef.current?.focus();
            return;
          }

          const digitMatch = payload.match(/digit([1-9])/);
          if (digitMatch) {
            const app = pinnedApps[Number(digitMatch[1]) - 1];
            if (app) {
              void openApp(app.id);
            }
            return;
          }

          if (payload.includes('escape') && activePage === 'search') {
            setSearchQuery('');
            setActivePage('home');
          }
        });
      } catch {
        // Desktop web preview can run without Tauri runtime.
      }
    };

    void bindTauriShortcuts();

    return () => {
      if (unlisten) {
        void unlisten();
      }
    };
  }, [activePage, pinnedApps, openApp]);

  const groupedResults = useMemo(() => searchByFolder(searchQuery), [searchQuery, searchByFolder]);

  return (
    <div className="app-shell">
      <div className="titlebar" data-tauri-drag-region />

      <Sidebar
        activePage={activePage}
        pinnedCount={pinnedApps.length}
        folders={folders}
        selectedFolderId={selectedFolderId}
        onNavigate={setActivePage}
        onSelectFolder={setSelectedFolderId}
        onAddFolder={() => setActivePage('settings')}
      />

      <div className="main-wrap">
        <TopBar
          title={titleMap[activePage]}
          searchQuery={searchQuery}
          onSearchQueryChange={(value) => {
            setSearchQuery(value);
            if (value.trim()) {
              setActivePage('search');
            }
          }}
          inputRef={searchInputRef}
        />

        <main className="content">
          {activePage === 'home' ? (
            <HomePage
              folders={folders}
              allApps={allApps}
              pinnedCount={pinnedApps.length}
              recentApps={recentApps}
              selectedFolderId={selectedFolderId}
              onSelectFolder={setSelectedFolderId}
              onCreateFolder={() => {
                createFolder('New Folder', '📁');
                setActivePage('settings');
              }}
              onOpenApp={(appId) => void openApp(appId)}
              onTogglePin={togglePin}
              onRemoveApp={removeApp}
            />
          ) : null}

          {activePage === 'search' ? (
            <SearchPage
              query={searchQuery}
              groupedResults={groupedResults}
              onOpenApp={(appId) => void openApp(appId)}
              onTogglePin={togglePin}
              onRemoveApp={removeApp}
            />
          ) : null}

          {activePage === 'pinned' ? (
            <PinnedPage
              pinnedApps={pinnedApps}
              onOpenApp={(appId) => void openApp(appId)}
              onTogglePin={togglePin}
              onRemoveApp={removeApp}
            />
          ) : null}

          {activePage === 'settings' ? (
            <SettingsPage
              folders={folders}
              addApp={addApp}
              createFolder={createFolder}
              renameFolder={renameFolder}
              deleteFolder={deleteFolder}
              exportConfig={exportConfig}
              importConfig={importConfig}
            />
          ) : null}
        </main>
      </div>
    </div>
  );
}
