import type { LibraryDoc } from '../types/library';
import { CodeBlock } from './CodeBlock';

interface LibraryViewProps {
  library: LibraryDoc;
  allLibraries: LibraryDoc[];
  onSelectLibrary: (id: string) => void;
  onBackHome: () => void;
}

export function LibraryView({
  library,
  allLibraries,
  onSelectLibrary,
  onBackHome,
}: LibraryViewProps) {
  const scrollToSection = (sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="docs-layout">
      <aside className="docs-sidebar" aria-label="แถบนำทางเอกสาร">
        <button type="button" className="sidebar-back" onClick={onBackHome}>
          ← กลับหน้าคลัง Library
        </button>

        <div className="sidebar-group">
          <div className="sidebar-heading">Libraries</div>
          {allLibraries.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`sidebar-link ${item.id === library.id ? 'active' : ''}`}
              onClick={() => onSelectLibrary(item.id)}
            >
              <span>{item.name}</span>
              <span className="sidebar-version">v{item.version}</span>
            </button>
          ))}
        </div>

        <div className="sidebar-group">
          <div className="sidebar-heading">เนื้อหาในหน้านี้</div>
          <button
            type="button"
            className="sidebar-link"
            onClick={() => scrollToSection('overview')}
          >
            ภาพรวมและจุดเด่น
          </button>
          <button
            type="button"
            className="sidebar-link"
            onClick={() => scrollToSection('installation')}
          >
            การติดตั้ง (Rojo)
          </button>
          <button
            type="button"
            className="sidebar-link"
            onClick={() => scrollToSection('quickstart')}
          >
            ตัวอย่างเริ่มต้น (Quick Start)
          </button>
          <button
            type="button"
            className="sidebar-link"
            onClick={() => scrollToSection('api')}
          >
            API Reference
          </button>
          {library.comparison && (
            <button
              type="button"
              className="sidebar-link"
              onClick={() => scrollToSection('comparison')}
            >
              เปรียบเทียบกับ Community
            </button>
          )}
        </div>
      </aside>

      <article className="docs-content">
        <header id="overview" className="docs-header">
          <div className="badge-row">
            <span className="badge badge-primary">{library.category}</span>
            <span className="badge badge-status">{library.status}</span>
            <span className="badge badge-muted">v{library.version}</span>
          </div>
          <h1>{library.name}</h1>
          <p className="docs-tagline">{library.tagline}</p>
          <p className="docs-description">{library.description}</p>
          <div className="source-pill">
            Source: <code>{library.sourcePath}</code>
          </div>
        </header>

        <section className="docs-section">
          <h2>จุดเด่นหลัก</h2>
          <div className="feature-grid">
            {library.features.map((feat) => (
              <div key={feat.title} className="feature-card">
                <h3>{feat.title}</h3>
                <p>{feat.description}</p>
              </div>
            ))}
          </div>
        </section>

        <section id="installation" className="docs-section">
          <h2>การติดตั้งและใช้งานกับ Rojo</h2>
          <div className="stack-md">
            {library.installSteps.map((step) => (
              <CodeBlock
                key={step.label}
                label={step.label}
                language={step.language}
                code={step.code}
              />
            ))}
          </div>
        </section>

        <section id="quickstart" className="docs-section">
          <h2>ตัวอย่างเริ่มต้น (Quick Start)</h2>
          <p className="section-lead">{library.quickStart.description}</p>
          <CodeBlock
            label={`${library.name} Usage`}
            language="luau"
            code={library.quickStart.code}
          />
        </section>

        <section id="api" className="docs-section">
          <h2>API Reference</h2>
          {library.apiSections.map((section) => (
            <div key={section.title} className="api-group">
              <h3>{section.title}</h3>
              <p className="section-lead">{section.description}</p>
              <div className="api-list">
                {section.methods.map((method) => (
                  <div key={method.name} className="api-card">
                    <div className="api-card-head">
                      <h4>{method.name}</h4>
                      {method.returns && (
                        <span className="return-badge">→ {method.returns}</span>
                      )}
                    </div>
                    <pre className="api-signature">
                      <code>{method.signature}</code>
                    </pre>
                    <p className="api-summary">{method.summary}</p>
                    {method.params && method.params.length > 0 && (
                      <div className="api-params">
                        <div className="api-params-title">Parameters</div>
                        <ul>
                          {method.params.map((p) => (
                            <li key={p.name}>
                              <code>{p.name}</code>{' '}
                              <span className="param-type">({p.type})</span> — {p.description}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                    {method.example && (
                      <CodeBlock
                        label="Example"
                        language="luau"
                        code={method.example}
                      />
                    )}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </section>

        {library.comparison && (
          <section id="comparison" className="docs-section">
            <h2>เปรียบเทียบกับ Community Libraries</h2>
            <p className="section-lead">{library.comparison.intro}</p>
            <div className="table-wrap">
              <table className="comparison-table">
                <thead>
                  <tr>
                    <th>Library</th>
                    <th>จุดเด่นหลัก</th>
                    <th>Thread Model</th>
                    <th>ฟีเจอร์สำคัญ</th>
                    <th>เหมาะกับงานแบบไหน</th>
                  </tr>
                </thead>
                <tbody>
                  {library.comparison.rows.map((row) => (
                    <tr key={row.name}>
                      <td>
                        {row.url ? (
                          <a href={row.url} target="_blank" rel="noreferrer">
                            {row.name}
                          </a>
                        ) : (
                          <strong>{row.name}</strong>
                        )}
                      </td>
                      <td>{row.highlight}</td>
                      <td>{row.threadModel}</td>
                      <td>{row.features}</td>
                      <td>{row.bestFor}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}
      </article>
    </div>
  );
}
