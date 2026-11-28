import { ShieldAlert } from 'lucide-react';

export default function AuthShell({ title, subtitle, children, footer }) {
  return (
    <div className="auth-page">
      <aside className="auth-aside">
        <div className="auth-brand">
          <ShieldAlert size={28} />
          <span>LifeLineX</span>
        </div>
        <h1>Coordinate every response from one place.</h1>
        <p>Track incidents, manage resources and keep response teams informed as a situation develops.</p>
      </aside>
      <main className="auth-main">
        <div className="auth-card">
          <h2>{title}</h2>
          <p className="muted">{subtitle}</p>
          {children}
          <p className="auth-foot">{footer}</p>
        </div>
      </main>
    </div>
  );
}
