import { BrowserRouter as Router, Routes, Route } from "react-router-dom";

import Sidebar from "./components/Sidebar";

import Dashboard from "./pages/Dashboard";
import Onboarding from "./pages/Onboarding";
import Menu from "./pages/Menu";
import AddMenuItem from "./pages/AddMenuItem";
import Orders from "./pages/Orders";
import Offers from "./pages/Offers";
import Settings from "./pages/Settings";

function App() {
  return (
    <Router>
      <div className="app-shell">
        <Sidebar />
        <main className="app-main">
          <div className="app-content">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/onboarding" element={<Onboarding />} />
            <Route path="/menu" element={<Menu />} />
            <Route path="/add-menu" element={<AddMenuItem />} />
            <Route path="/orders" element={<Orders />} />
            <Route path="/offers" element={<Offers />} />
            <Route path="/settings" element={<Settings />} />
          </Routes>
          </div>
        </main>
      </div>
    </Router>
  );
}

export default App;