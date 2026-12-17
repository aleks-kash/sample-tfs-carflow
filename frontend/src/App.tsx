import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import './App.css';
import { Layout } from './components/Layout';
import { CarsPage } from './pages/CarsPage';
import { DealersPage } from './pages/DealersPage';
import { ManufacturersPage } from './pages/ManufacturersPage';

/**
 * Root application component configuring client-side routes.
 *
 * @returns Rendered router tree.
 */
export function App() {
  return (
    <BrowserRouter>
      <Layout>
        <Routes>
          <Route path="/" element={<Navigate to="/cars" replace />} />
          <Route path="/cars" element={<CarsPage />} />
          <Route path="/dealers" element={<DealersPage />} />
          <Route path="/manufacturers" element={<ManufacturersPage />} />
          <Route path="*" element={<Navigate to="/cars" replace />} />
        </Routes>
      </Layout>
    </BrowserRouter>
  );
}

export default App;
