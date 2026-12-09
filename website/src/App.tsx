import { useEffect, useMemo, useState } from 'react';
import { LIBRARIES, getLibraryById } from './data/libraries';
import { LibraryView } from './components/LibraryView';
import { CodeBlock } from './components/CodeBlock';

function parseHashRoute(): { view: 'home' } | { view: 'library'; id: string } {
  const hash = window.location.hash.replace(/^#\/?/, '');
  if (hash.startsWith('libraries/')) {
    const id = hash.slice('libraries/'.length).split('/')[0];
    if (id && getLibraryById(id)) {
      return { view: 'library', id };
    }
  }
  return { view: 'home' };
}

export function App() {
  const [route, setRoute] = useState(parseHashRoute);
  const [query, setQuery] = useState('');
  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    const saved = window.localStorage.getItem('luau-docs-theme');
    return saved === 'light' ? 'light' : 'dark';
  });

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    window.localStorage.setItem('luau-docs-theme', theme);
  }, [theme]);

  useEffect(() => {
    const onHashChange = () => {
      setRoute(parseHashRoute());
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigateHome = () => {
    window.location.hash = '#/';
  };

  const navigateLibrary = (id: string) => {
    window.location.hash = `#/libraries/${id}`;
  };

  const filteredLibraries = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return LIBRARIES;
    return LIBRARIES.filter((lib) => {
      const inMeta =
        lib.name.toLowerCase().includes(q) ||
        lib.tagline.toLowerCase().includes(q) ||
        lib.category.toLowerCase().includes(q);
      const inApi = lib.apiSections.some((sec) =>
        sec.methods.some(
          (m) =>
            m.name.toLowerCase().includes(q) ||
            m.summary.toLowerCase().includes(q),
        ),
      );
      return inMeta || inApi;
    });
  }, [query]);

  const activeLibrary =
    route.view === 'library' ? getLibraryById(route.id) : undefined;

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="topbar-inner">
          <button type="button" className="brand" onClick={navigateHome}>
            <span className="brand-dot" aria-hidden="true" />
            <span>Luau Packages</span>
          </button>

          <div className="topbar-actions">
            <input
              type="search"
              className="search-input"
              placeholder="ค้นหา Library หรือ API..."
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                if (route.view !== 'home') {
                  navigateHome();
                }
              }}
              aria-label="ค้นหา Library หรือ API"
            />
            <button
              type="button"
              className="theme-toggle"
              onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
              aria-label="สลับโหมดสี"
            >
              {theme === 'dark' ? '☀ Light' : '☾ Dark'}
            </button>
          </div>
        </div>
      </header>

      <main className="main-container">
        {activeLibrary ? (
          <LibraryView
            library={activeLibrary}
            allLibraries={LIBRARIES}
            onSelectLibrary={navigateLibrary}
            onBackHome={navigateHome}
          />
        ) : (
          <div className="home-view">
            <section className="hero">
              <span className="badge badge-primary">Roblox Luau Monorepo</span>
              <h1>คลัง Library สำหรับ Roblox Studio &amp; Rojo</h1>
              <p className="hero-lead">
                ศูนย์รวมเอกสาร API และคู่มือติดตั้งสำหรับไลบรารี Luau แบบ Modular
                ออกแบบให้ขยายเพิ่มแพ็กเกจใหม่ได้ตลอดเวลา เริ่มต้นด้วยโมดูล{' '}
                <strong>Signal</strong>
              </p>
              <div className="hero-actions">
                <button
                  type="button"
                  className="btn-primary"
                  onClick={() => navigateLibrary('signal')}
                >
                  เปิดเอกสาร Signal →
                </button>
              </div>
            </section>

            <section className="catalog-section">
              <div className="section-header-row">
                <h2>Libraries ทั้งหมด ({filteredLibraries.length})</h2>
              </div>

              {filteredLibraries.length === 0 ? (
                <div className="empty-state">
                  ไม่พบไลบรารีที่ตรงกับ &ldquo;{query}&rdquo;
                </div>
              ) : (
                <div className="library-grid">
                  {filteredLibraries.map((lib) => (
                    <button
                      key={lib.id}
                      type="button"
                      className="library-card"
                      onClick={() => navigateLibrary(lib.id)}
                    >
                      <div className="badge-row">
                        <span className="badge badge-primary">{lib.category}</span>
                        <span className="badge badge-status">{lib.status}</span>
                        <span className="badge badge-muted">v{lib.version}</span>
                      </div>
                      <h3>{lib.name}</h3>
                      <p>{lib.tagline}</p>
                      <div className="library-card-footer">
                        <span>{lib.sourcePath}</span>
                        <span className="card-cta">อ่านเอกสาร →</span>
                      </div>
                    </button>
                  ))}

                  <div className="library-card library-card-placeholder">
                    <div className="badge-row">
                      <span className="badge badge-muted">Extensible Hub</span>
                    </div>
                    <h3>พร้อมเพิ่ม Library ถัดไป</h3>
                    <p>
                      โครงสร้างเว็บรองรับหลายไลบรารีอัตโนมัติ แค่เพิ่มไฟล์ข้อมูลใน{' '}
                      <code>src/data/libraries/</code> แล้วลงทะเบียนใน{' '}
                      <code>LIBRARIES</code>
                    </p>
                  </div>
                </div>
              )}
            </section>

            <section className="extend-section">
              <h2>วิธีเพิ่ม Library ใหม่เข้าเว็บในอนาคต</h2>
              <p className="section-lead">
                เมื่อสร้างแพ็กเกจใหม่ (เช่น <code>Trove</code> หรือ <code>State</code>)
                ให้เพิ่มไฟล์นิยามเอกสารแล้วลงทะเบียนใน <code>website/src/data/libraries.ts</code>
              </p>
              <CodeBlock
                label="website/src/data/libraries.ts"
                language="typescript"
                code={`import { signalLibrary } from './libraries/signal';
import { troveLibrary } from './libraries/trove';

export const LIBRARIES = [signalLibrary, troveLibrary];`}
              />
            </section>
          </div>
        )}
      </main>

      <footer className="footer">
        <div className="footer-inner">
          <span>Luau Packages Documentation Hub · Built with React + Vite</span>
          <span>Ready for GitHub Pages</span>
        </div>
      </footer>
    </div>
  );
}
