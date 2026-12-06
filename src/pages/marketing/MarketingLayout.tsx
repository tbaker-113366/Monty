import { useEffect, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Monty } from '../../components/Monty';
import '../../components/ui.css';
import '../../components/visuals.css';
import './marketing.css';

export function MarketingLayout({ children, title }: { children: ReactNode; title?: string }) {
  useEffect(() => {
    document.title = title ? `${title} · Monty` : 'Monty · Maths that talks your child through it';
  }, [title]);
  return (
    <div className="mk">
      <header className="mk-nav">
        <Link to="/" className="mk-logo">
          <Monty size={44} title="" /> Monty
        </Link>
        <nav>
          <a href="/#how" className="mk-nav-hide">How it works</a>
          <Link to="/schools">Schools</Link>
          <Link to="/sponsors" className="mk-nav-hide">Sponsors</Link>
          <Link to="/donate" className="btn btn-primary mk-nav-btn">
            Donate
          </Link>
          <Link to="/app" className="btn btn-outline mk-nav-btn">
            Sign in
          </Link>
        </nav>
      </header>
      <main>{children}</main>
      <footer className="mk-foot">
        <span>© {new Date().getFullYear()} Monty</span>
        <Link to="/schools">Schools</Link>
        <Link to="/sponsors">Sponsors</Link>
        <Link to="/donate">Donate</Link>
        <Link to="/privacy">Privacy</Link>
        <Link to="/terms">Terms</Link>
        <Link to="/delete-account">Delete your account</Link>
      </footer>
    </div>
  );
}
