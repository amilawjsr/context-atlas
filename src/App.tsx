import { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import { Heart, Mark, Star } from './components/Icons';
import { Journey } from './components/Journey';
import { Myths } from './components/Myths';
import { Volume } from './components/Volume';
import { LINKS } from './data/links';

const Atlas = lazy(() => import('./map/Atlas'));

const parse = () => {
  const [page = '', id] = location.hash.replace(/^#\/?/, '').split('/');
  return { page: ['journey', 'myths', 'map'].includes(page) ? page : 'journey', id };
};

export default function App() {
  const [route, setRoute] = useState(parse);
  const [dark, setDark] = useState(false);

  useEffect(() => {
    const on = () => setRoute(parse());
    addEventListener('hashchange', on);
    return () => removeEventListener('hashchange', on);
  }, []);

  const go = useCallback((r: string) => {
    if (location.hash === `#/${r}`) setRoute(parse());
    else location.hash = `#/${r}`;
  }, []);
  const ink = useCallback((d: boolean) => setDark(d), []);
  const day = route.page === 'map' || dark;

  return (
    <div className="app" data-day={day || undefined}>
      <header className="top">
        <a href="#/journey/hero" className="brand" aria-label="Context Atlas, start again"><Mark /></a>
        <nav aria-label="Main">
          {[['journey', 'Journey'], ['myths', 'Myths'], ['map', 'Map']].map(([id, name]) => (
            <a key={id} href={`#/${id}`} aria-current={route.page === id ? 'page' : undefined}>{name}</a>
          ))}
        </nav>
        <div className="top-end">
          <Volume />
          <a className="icon" href={LINKS.repo} target="_blank" rel="noopener noreferrer" aria-label="Star on GitHub"><Star /></a>
          <a className="icon" href={LINKS.donate} target="_blank" rel="noopener noreferrer" aria-label="Donate with PayPal"><Heart /></a>
        </div>
      </header>
      <main>
        {route.page === 'journey' && <Journey beat={route.id} onRoute={go} onInk={ink} />}
        {route.page === 'myths' && <Myths onRoute={go} onInk={ink} />}
        {route.page === 'map' && <Suspense fallback={<div className="map-wait" />}><Atlas id={route.id} onRoute={go} /></Suspense>}
      </main>
    </div>
  );
}
