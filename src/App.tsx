import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Header from "@/components/layout/Header";
import MobileNavigation from "@/components/layout/MobileNavigation";
import Starfield from "@/components/layout/Starfield";
import Home from "@/pages/Home";
import Explorer from "@/pages/Explorer";
import Stars from "@/pages/Stars";
import Planets from "@/pages/Planets";
import Galaxies from "@/pages/Galaxies";
import ObjectDetailsPage from "@/pages/ObjectDetailsPage";
import Statistics from "@/pages/Statistics";
import SolarSystem from "@/pages/SolarSystem";
import Gallery from "@/pages/Gallery";

export default function App() {
  return (
    <BrowserRouter>
      {/* Fixed starfield behind everything */}
      <Starfield />

      <div className="relative flex flex-col h-screen overflow-hidden" style={{ zIndex: 1 }}>
        <Header />
        <main className="flex-1 overflow-y-auto">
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
        </main>
        <MobileNavigation />
      </div>
    </BrowserRouter>
  );
}
