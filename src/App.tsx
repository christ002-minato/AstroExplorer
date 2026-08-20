import { lazy, Suspense, useEffect } from "react"
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom"
import Header from "@/components/layout/Header"
import MobileNavigation from "@/components/layout/MobileNavigation"
import Starfield from "@/components/layout/Starfield"
import Loading from "@/components/ui/Loading"

const loadHome = () => import("@/pages/Home")
const loadExplorer = () => import("@/pages/Explorer")
const loadStars = () => import("@/pages/Stars")
const loadPlanets = () => import("@/pages/Planets")
const loadGalaxies = () => import("@/pages/Galaxies")
const loadObjectDetailsPage = () => import("@/pages/ObjectDetailsPage")
const loadStatistics = () => import("@/pages/Statistics")
const loadSolarSystem = () => import("@/pages/SolarSystem")
const loadGallery = () => import("@/pages/Gallery")

const Home = lazy(loadHome)
const Explorer = lazy(loadExplorer)
const Stars = lazy(loadStars)
const Planets = lazy(loadPlanets)
const Galaxies = lazy(loadGalaxies)
const ObjectDetailsPage = lazy(loadObjectDetailsPage)
const Statistics = lazy(loadStatistics)
const SolarSystem = lazy(loadSolarSystem)
const Gallery = lazy(loadGallery)

// Preload every route chunk shortly after first paint so navigation
// between pages feels instant (no wait on the loading spinner).
const PRELOAD_ROUTES = [
  loadHome,
  loadExplorer,
  loadStars,
  loadPlanets,
  loadGalaxies,
  loadObjectDetailsPage,
  loadStatistics,
  loadSolarSystem,
  loadGallery,
]

function preloadRoutes() {
  PRELOAD_ROUTES.forEach((load) => load().catch(() => {}))
}

function PageFallback() {
  return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <Loading size="lg" />
    </div>
  )
}

export default function App() {
  useEffect(() => {
    const t = window.setTimeout(preloadRoutes, 300)
    return () => window.clearTimeout(t)
  }, [])

  return (
    <BrowserRouter>
      {/* Fixed starfield behind everything */}
      <Starfield />

      <div
        className="relative flex flex-col h-screen overflow-hidden"
        style={{ zIndex: 1 }}
      >
        <Header />
        <main className="flex-1 overflow-y-auto">
          <Suspense fallback={<PageFallback />}>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/solar-system" element={<SolarSystem />} />
              <Route path="/gallery" element={<Gallery />} />
              <Route path="/explorer" element={<Explorer />} />
              <Route path="/stars" element={<Stars />} />
              <Route path="/planets" element={<Planets />} />
              <Route path="/galaxies" element={<Galaxies />} />
              <Route path="/object/:id" element={<ObjectDetailsPage />} />
              <Route path="/statistics" element={<Statistics />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Suspense>
        </main>
        <MobileNavigation />
      </div>
    </BrowserRouter>
  )
}
