import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  DEFAULT_FOLDERS,
  cloneFolders,
  flattenApps,
  getPinnedApps,
  mergePinnedState,
  type AppDefinition,
  type FolderDefinition,
  type IndexedApp
} from '@nexus/shared/appData';
import { buildSearchIndex, groupedSearchResults } from '@nexus/shared/searchEngine';
import { useStorage } from '@nexus/shared/useStorage';

type NewAppPayload = {
  name: string;
  icon: string;
  url: string;
  color: string;
  folderId: string;
};

type AppContextValue = {
  folders: FolderDefinition[];
  allApps: IndexedApp[];
  pinnedApps: IndexedApp[];
  recentApps: IndexedApp[];
  loading: boolean;
  selectedFolderId: string | null;
  setSelectedFolderId: (folderId: string | null) => void;
  openApp: (appId: string) => Promise<void>;
  togglePin: (appId: string) => void;
  reorderPinned: (ids: string[]) => void;
  addApp: (payload: NewAppPayload) => void;
  removeApp: (appId: string) => void;
  createFolder: (name: string, icon: string) => void;
  renameFolder: (folderId: string, name: string) => void;
  deleteFolder: (folderId: string) => void;
  exportConfig: () => string;
  importConfig: (raw: string) => { ok: boolean; message: string };
  searchByFolder: (query: string) => Record<string, IndexedApp[]>;
};

const AppContext = createContext<AppContextValue | null>(null);

const normalizeId = (text: string): string =>
  text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');

const updateAppInFolders = (
  folders: FolderDefinition[],
  appId: string,
  updater: (app: AppDefinition) => AppDefinition
): FolderDefinition[] =>
  folders.map((folder) => ({
    ...folder,
    apps: folder.apps.map((app) => (app.id === appId ? updater(app) : app))
  }));

export function AppProvider({ children }: { children: React.ReactNode }) {
  const storage = useStorage();
  const [folders, setFolders] = useState<FolderDefinition[]>(() => cloneFolders(DEFAULT_FOLDERS));
  const [pinnedOrder, setPinnedOrder] = useState<string[]>([]);
  const [recentAppIds, setRecentAppIds] = useState<string[]>([]);
  const [selectedFolderId, setSelectedFolderId] = useState<string | null>(DEFAULT_FOLDERS[0]?.id ?? null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [storedFolders, storedPinned] = await Promise.all([
          storage.getFolders(),
          storage.getPinned()
        ]);

        const localFirstFolders = storedFolders.length
          ? cloneFolders(storedFolders)
          : cloneFolders(DEFAULT_FOLDERS);

        const nextFolders = storedPinned.length
          ? mergePinnedState(localFirstFolders, storedPinned)
          : localFirstFolders;

        setFolders(nextFolders);
        setPinnedOrder(storedPinned);
        setSelectedFolderId(nextFolders[0]?.id ?? null);
        buildSearchIndex(nextFolders);
      } finally {
        setLoading(false);
      }
    };

    void load();
  }, []);

  useEffect(() => {
    if (loading) {
      return;
    }

    const persist = async () => {
      await Promise.all([
        storage.setFolders(folders),
        storage.setPinned(pinnedOrder)
      ]);
    };

    buildSearchIndex(folders);
    void persist();
  }, [folders, pinnedOrder, loading]);

  const allApps = useMemo(() => flattenApps(folders), [folders]);

  const pinnedApps = useMemo(() => {
    const pinned = getPinnedApps(folders);
    if (!pinnedOrder.length) {
      return pinned;
    }

    const appMap = new Map(pinned.map((app) => [app.id, app]));
    const ordered = pinnedOrder
      .map((id) => appMap.get(id))
      .filter((app): app is IndexedApp => Boolean(app));
    const missing = pinned.filter((app) => !pinnedOrder.includes(app.id));

    return [...ordered, ...missing];
  }, [folders, pinnedOrder]);

  const recentApps = useMemo(() => {
    const appMap = new Map(allApps.map((app) => [app.id, app]));
    return recentAppIds
      .map((id) => appMap.get(id))
      .filter((app): app is IndexedApp => Boolean(app));
  }, [allApps, recentAppIds]);

  const openApp = async (appId: string) => {
    const app = allApps.find((entry) => entry.id === appId);
    if (!app) {
      return;
    }

    try {
      const { open } = await import('@tauri-apps/plugin-shell');
      await open(app.url);
    } catch {
      window.open(app.url, '_blank', 'noopener,noreferrer');
    }

    setRecentAppIds((prev) => {
      const next = [appId, ...prev.filter((id) => id !== appId)];
      return next.slice(0, 12);
    });

    setFolders((prev) =>
      updateAppInFolders(prev, appId, (item) => ({
        ...item,
        lastOpenedAt: new Date().toISOString()
      }))
    );
  };

  const togglePin = (appId: string) => {
    setFolders((prev) =>
      updateAppInFolders(prev, appId, (item) => ({
        ...item,
        pinned: !item.pinned
      }))
    );

    setPinnedOrder((prev) => {
      if (prev.includes(appId)) {
        return prev.filter((id) => id !== appId);
      }
      return [appId, ...prev];
    });
  };

  const reorderPinned = (ids: string[]) => setPinnedOrder(ids);

  const addApp = (payload: NewAppPayload) => {
    const id = normalizeId(payload.name);
    if (!id || !payload.folderId) {
      return;
    }

    setFolders((prev) =>
      prev.map((folder) => {
        if (folder.id !== payload.folderId) {
          return folder;
        }

        return {
          ...folder,
          apps: [
            ...folder.apps,
            {
              id,
              name: payload.name,
              icon: payload.icon,
              url: payload.url,
              color: payload.color,
              pinned: false
            }
          ]
        };
      })
    );
  };

  const removeApp = (appId: string) => {
    setFolders((prev) =>
      prev.map((folder) => ({
        ...folder,
        apps: folder.apps.filter((app) => app.id !== appId)
      }))
    );
    setPinnedOrder((prev) => prev.filter((id) => id !== appId));
    setRecentAppIds((prev) => prev.filter((id) => id !== appId));
  };

  const createFolder = (name: string, icon: string) => {
    const id = normalizeId(name);
    if (!id) {
      return;
    }

    setFolders((prev) => {
      if (prev.some((folder) => folder.id === id)) {
        return prev;
      }

      return [
        ...prev,
        {
          id,
          name,
          icon: icon || '📁',
          color: 'rgba(255,255,255,0.04)',
          apps: []
        }
      ];
    });
  };

  const renameFolder = (folderId: string, name: string) => {
    setFolders((prev) =>
      prev.map((folder) =>
        folder.id === folderId
          ? {
              ...folder,
              name
            }
          : folder
      )
    );
  };

  const deleteFolder = (folderId: string) => {
    setFolders((prev) => prev.filter((folder) => folder.id !== folderId));
    if (selectedFolderId === folderId) {
      setSelectedFolderId(null);
    }
  };

  const exportConfig = () =>
    JSON.stringify(
      {
        folders,
        pinnedOrder,
        exportedAt: new Date().toISOString()
      },
      null,
      2
    );

  const importConfig = (raw: string) => {
    try {
      const parsed = JSON.parse(raw) as { folders?: FolderDefinition[]; pinnedOrder?: string[] };
      if (!Array.isArray(parsed.folders)) {
        return { ok: false, message: 'Invalid config format.' };
      }

      setFolders(cloneFolders(parsed.folders));
      setPinnedOrder(Array.isArray(parsed.pinnedOrder) ? parsed.pinnedOrder : []);
      setSelectedFolderId(parsed.folders[0]?.id ?? null);
      return { ok: true, message: 'Imported config successfully.' };
    } catch {
      return { ok: false, message: 'Invalid JSON input.' };
    }
  };

  const searchByFolder = (query: string) => groupedSearchResults(query);

  const value = useMemo<AppContextValue>(
    () => ({
      folders,
      allApps,
      pinnedApps,
      recentApps,
      loading,
      selectedFolderId,
      setSelectedFolderId,
      openApp,
      togglePin,
      reorderPinned,
      addApp,
      removeApp,
      createFolder,
      renameFolder,
      deleteFolder,
      exportConfig,
      importConfig,
      searchByFolder
    }),
    [folders, allApps, pinnedApps, recentApps, loading, selectedFolderId]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export const useAppContext = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useAppContext must be used inside AppProvider');
  }
  return context;
};
