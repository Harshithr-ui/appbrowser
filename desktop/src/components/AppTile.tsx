import React, { useEffect, useState } from 'react';
import type { IndexedApp } from '@nexus/shared/appData';

type AppTileProps = {
  app: IndexedApp;
  onOpen: (appId: string) => void;
  onTogglePin: (appId: string) => void;
  onEdit?: (appId: string) => void;
  onRemove: (appId: string) => void;
};

type ContextState = {
  x: number;
  y: number;
  open: boolean;
};

export function AppTile({ app, onOpen, onTogglePin, onEdit, onRemove }: AppTileProps) {
  const [menu, setMenu] = useState<ContextState>({ x: 0, y: 0, open: false });

  useEffect(() => {
    const close = () => setMenu((prev) => ({ ...prev, open: false }));
    window.addEventListener('click', close);
    return () => window.removeEventListener('click', close);
  }, []);

  const openContext = (x: number, y: number) => {
    setMenu({ x, y, open: true });
  };

  return (
    <>
      <div
        className="desktop-tile"
        onClick={() => onOpen(app.id)}
        onContextMenu={(event) => {
          event.preventDefault();
          openContext(event.clientX, event.clientY);
        }}
      >
        <div className="desktop-icon" style={{ background: app.color }}>
          {app.icon}
        </div>

        {app.pinned ? <span className="dot-pin" /> : null}

        <button
          className="tile-menu-trigger glass-btn-circle tiny"
          onClick={(event) => {
            event.stopPropagation();
            openContext(event.clientX, event.clientY);
          }}
          aria-label="Open app menu"
        >
          ⋯
        </button>

        <div className="desktop-label" title={app.name}>
          {app.name}
        </div>
      </div>

      {menu.open ? (
        <div className="context-menu glass-surface" style={{ left: menu.x, top: menu.y }}>
          <button className="context-item" onClick={() => onOpen(app.id)}>Open</button>
          <button className="context-item" onClick={() => onTogglePin(app.id)}>
            {app.pinned ? 'Unpin' : 'Pin'}
          </button>
          <button className="context-item" onClick={() => onEdit?.(app.id)}>Edit</button>
          <button className="context-item danger" onClick={() => onRemove(app.id)}>Remove</button>
        </div>
      ) : null}
    </>
  );
}
