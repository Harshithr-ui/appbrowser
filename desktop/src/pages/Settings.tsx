import React, { useMemo, useState } from 'react';
import type { FolderDefinition } from '@nexus/shared/appData';

type SettingsProps = {
  folders: FolderDefinition[];
  addApp: (payload: { name: string; icon: string; url: string; color: string; folderId: string }) => void;
  createFolder: (name: string, icon: string) => void;
  renameFolder: (folderId: string, name: string) => void;
  deleteFolder: (folderId: string) => void;
  exportConfig: () => string;
  importConfig: (raw: string) => { ok: boolean; message: string };
};

export function SettingsPage({
  folders,
  addApp,
  createFolder,
  renameFolder,
  deleteFolder,
  exportConfig,
  importConfig
}: SettingsProps) {
  const [name, setName] = useState('');
  const [url, setUrl] = useState('https://');
  const [icon, setIcon] = useState('📦');
  const [color, setColor] = useState('#1C1C1F');
  const [folderId, setFolderId] = useState(() => folders[0]?.id ?? '');

  const [newFolderName, setNewFolderName] = useState('');
  const [newFolderIcon, setNewFolderIcon] = useState('📁');
  const [importText, setImportText] = useState('');

  const exportText = useMemo(() => exportConfig(), [folders]);

  return (
    <div className="settings-stack">
      <section className="apps-panel reveal-card">
        <div className="section-title">Add New App</div>
        <div className="two-col">
          <input className="field" value={name} onChange={(event) => setName(event.target.value)} placeholder="Name" />
          <input className="field" value={url} onChange={(event) => setUrl(event.target.value)} placeholder="URL / deeplink" />
          <input className="field" value={icon} onChange={(event) => setIcon(event.target.value)} placeholder="Emoji" />
          <input className="field" value={color} onChange={(event) => setColor(event.target.value)} placeholder="#1C1C1F" />
          <select className="field" value={folderId} onChange={(event) => setFolderId(event.target.value)}>
            {folders.map((folder) => (
              <option key={folder.id} value={folder.id}>
                {folder.icon} {folder.name}
              </option>
            ))}
          </select>
        </div>

        <div className="settings-action-row">
          <button
            className="btn primary"
            onClick={() => {
              addApp({ name, url, icon, color, folderId });
              setName('');
              setUrl('https://');
            }}
          >
            Add App
          </button>
        </div>
      </section>

      <section className="apps-panel reveal-card">
        <div className="section-title">Manage Folders</div>
        <div className="two-col settings-gap-sm">
          <input
            className="field"
            value={newFolderName}
            onChange={(event) => setNewFolderName(event.target.value)}
            placeholder="Folder name"
          />
          <input
            className="field"
            value={newFolderIcon}
            onChange={(event) => setNewFolderIcon(event.target.value)}
            placeholder="Folder icon"
          />
        </div>

        <button
          className="btn primary"
          onClick={() => {
            createFolder(newFolderName, newFolderIcon);
            setNewFolderName('');
          }}
        >
          Create Folder
        </button>

        <div className="settings-list">
          {folders.map((folder) => (
            <div key={folder.id} className="settings-row">
              <input
                className="field"
                value={folder.name}
                onChange={(event) => renameFolder(folder.id, event.target.value)}
              />
              <button className="btn danger" onClick={() => deleteFolder(folder.id)}>
                Delete
              </button>
            </div>
          ))}
        </div>
      </section>

      <section className="apps-panel reveal-card">
        <div className="section-title">Export / Import JSON</div>
        <textarea className="field code-block" value={exportText} readOnly />
        <textarea
          className="field code-block"
          value={importText}
          onChange={(event) => setImportText(event.target.value)}
          placeholder="Paste config JSON"
        />

        <button
          className="btn primary"
          onClick={() => {
            const result = importConfig(importText);
            alert(result.message);
          }}
        >
          Import Config
        </button>
      </section>
    </div>
  );
}
