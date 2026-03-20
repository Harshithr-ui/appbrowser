import React from 'react';

type TopBarProps = {
  title: string;
  searchQuery: string;
  onSearchQueryChange: (value: string) => void;
  inputRef: React.RefObject<HTMLInputElement>;
};

export function TopBar({ title, searchQuery, onSearchQueryChange, inputRef }: TopBarProps) {
  return (
    <header className="topbar glass-surface">
      <div className="page-title-wrap">
        <div className="page-eyebrow">Nexus Control Deck</div>
        <div className="page-title">{title}</div>
      </div>

      <div className="topbar-right">
        <div className="search-input-wrap">
          <span aria-hidden>🔍</span>
          <input
            ref={inputRef}
            className="search-input"
            placeholder="Search all apps..."
            value={searchQuery}
            onChange={(event) => onSearchQueryChange(event.target.value)}
          />
        </div>

        <div className="kbd-pill">Ctrl K</div>
        <button className="glass-btn-circle topbar-circle" type="button" aria-label="Quick Action">
          ⚡
        </button>
      </div>
    </header>
  );
}
