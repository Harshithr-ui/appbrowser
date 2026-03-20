import React from 'react';
import ReactDOM from 'react-dom/client';
import '@fontsource/syne/700.css';
import '@fontsource/syne-mono/400.css';
import '@fontsource/dm-sans/400.css';
import '@fontsource/dm-sans/500.css';
import '@fontsource/jetbrains-mono/400.css';
import './styles.css';
import App from './App';
import { AppProvider } from './state/AppContext';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <AppProvider>
      <App />
    </AppProvider>
  </React.StrictMode>
);
