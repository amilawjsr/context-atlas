import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource/young-serif';
import '@fontsource-variable/instrument-sans';
import './styles.css';
import App from './App';
import { armMusic } from './engine/music';

armMusic();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
