import { lazy, Suspense } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Header from "@/components/layout/Header";
import MobileNavigation from "@/components/layout/MobileNavigation";
import Starfield from "@/components/layout/Starfield";
import Loading from "@/components/ui/Loading";

const Home = lazy(() => import("@/pages/Home"));
const Explorer = lazy(() => import("@/pages/Explorer"));
const Stars = lazy(() => import("@/pages/Stars"));
const Planets = lazy(() => import("@/pages/Planets"));
const Galaxies = lazy(() => import("@/pages/Galaxies"));
const ObjectDetailsPage = lazy(() => import("@/pages/ObjectDetailsPage"));
const Statistics = lazy(() => import("@/pages/Statistics"));
const SolarSystem = lazy(() => import("@/pages/SolarSystem"));
const Gallery = lazy(() => import("@/pages/Gallery"));

function PageFallback() {
  return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <Loading size="lg" />
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      {/* Fixed starfield behind everything */}
      <Starfield />

      <div className="relative flex flex-col h-screen overflow-hidden" style={{ zIndex: 1 }}>
        <Header />
        <main className="flex-1 overflow-y-auto">
          <Suspense fallback={<PageFallback />}>
            <Routes>
              <Route path="/"             element={<Home />} />
              <Route path="/solar-system" element={<SolarSystem />} />
              <Route path="/gallery"      element={<Gallery />} />
              <Route path="/explorer"     element={<Explorer />} />
              <Route path="/stars"        element={<Stars />} />
              <Route path="/planets"      element={<Planets />} />
              <Route path="/galaxies"     element={<Galaxies />} />
              <Route path="/object/:id"   element={<ObjectDetailsPage />} />
              <Route path="/statistics"   element={<Statistics />} />
              <Route path="*"             element={<Navigate to="/" replace />} />
            </Routes>
          </Suspense>
        </main>
        <MobileNavigation />
      </div>
    </BrowserRouter>
  );
}