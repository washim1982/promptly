import { Suspense, lazy, useState } from 'react';
import { Route, Routes } from 'react-router-dom';
import Background from './components/shell/Background';
import TopNav from './components/shell/TopNav';
import Footer from './components/shell/Footer';
import Chat from './components/chat/Chat';
import SettingsPanel from './components/SettingsPanel';
import { Notebook, RagSearch } from './routes/sections';
import About from './routes/About';
import Privacy from './routes/Privacy';
import Research from './routes/Research';
import Home from './routes/Home';

// pdf.js is heavy; only load it when the PDF Tools route is visited.
const PdfTools = lazy(() => import('./routes/PdfTools'));

export default function App() {
  const [settingsOpen, setSettingsOpen] = useState(false);

  return (
    <div className="flex h-full flex-col">
      <Background />
      <TopNav onOpenSettings={() => setSettingsOpen(true)} />

      <main className="min-h-0 flex-1">
        {/* Routes always render — About/Privacy must be reachable by crawlers and
            corporate filter scanners that have no WebGPU. The WebGPU gate lives
            inside the feature pages (Chat shows it when unsupported). */}
        <Suspense
          fallback={
            <div className="mono flex h-full items-center justify-center text-sm text-white/40">
              Loading…
            </div>
          }
        >
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/chat" element={<Chat />} />
            <Route path="/research" element={<Research />} />
            <Route path="/notebook" element={<Notebook />} />
            <Route path="/pdf" element={<PdfTools />} />
            <Route path="/rag" element={<RagSearch />} />
            <Route path="/about" element={<About />} />
            <Route path="/privacy" element={<Privacy />} />
          </Routes>
        </Suspense>
      </main>

      <Footer />

      {settingsOpen && <SettingsPanel onClose={() => setSettingsOpen(false)} />}
    </div>
  );
}
