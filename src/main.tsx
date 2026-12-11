import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { HashRouter } from 'react-router-dom';
// global styles first, so page styles (and mobile.css, imported by App) can override them
import './styles/tokens.css';
import App from './App';
import { ContentProvider } from './content';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <HashRouter>
      <ContentProvider>
        <App />
      </ContentProvider>
    </HashRouter>
  </StrictMode>,
);
