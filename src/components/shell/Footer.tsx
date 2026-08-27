import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="mono flex items-center justify-center gap-3 py-5 text-[10px] text-white/30">
      <span>Imaginarium v1.0.4</span>
      <span>·</span>
      <Link to="/about" className="hover:text-white/60">
        About
      </Link>
      <span>·</span>
      <Link to="/privacy" className="hover:text-white/60">
        Privacy
      </Link>
    </footer>
  );
}
