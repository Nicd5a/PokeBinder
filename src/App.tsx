import { lazy, Suspense } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Home } from './pages/Home';

const PokeBinder = lazy(() =>
  import('./pages/PokeBinder').then((m) => ({ default: m.PokeBinder })),
);
const Dca = lazy(() =>
  import('./pages/Dca').then((m) => ({ default: m.Dca })),
);
const Pau = lazy(() =>
  import('./pages/Pau').then((m) => ({ default: m.Pau })),
);
const VideoCompress = lazy(() =>
  import('./pages/VideoCompress').then((m) => ({ default: m.VideoCompress })),
);

function FullPageLoader() {
  return (
    <div className="flex min-h-screen items-center justify-center">
      <div className="h-9 w-9 animate-spin rounded-full border-4 border-lemon border-t-transparent" />
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Suspense fallback={<FullPageLoader />}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/pokebinder" element={<PokeBinder />} />
          <Route path="/dca" element={<Dca />} />
          <Route path="/pau" element={<Pau />} />
          <Route path="/video-compress" element={<VideoCompress />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}
