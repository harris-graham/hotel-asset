import { Route, Routes } from 'react-router-dom';
import { LoginPage } from '../features/auth/LoginPage';
import { DashboardPage } from '../features/dashboard/DashboardPage';
import { EntitiesPage } from '../features/entities/EntitiesPage';
import { InventoryPage } from '../features/inventory/InventoryPage';
import { LocationsPage } from '../features/locations/LocationsPage';
import { MaterialsPage } from '../features/materials/MaterialsPage';
import { TransfersPage } from '../features/transfers/TransfersPage';
import { UsersPage } from '../features/users/UsersPage';
import { WriteOffsPage } from '../features/write-offs/WriteOffsPage';
import { ProtectedRoute } from './guards';
import { Layout } from './Layout';

export function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route element={<ProtectedRoute />}>
        <Route element={<Layout />}>
          <Route index element={<DashboardPage />} />
          <Route path="entities" element={<EntitiesPage />} />
          <Route path="locations" element={<LocationsPage />} />
          <Route path="materials" element={<MaterialsPage />} />
          <Route path="inventory" element={<InventoryPage />} />
          <Route path="transfers" element={<TransfersPage />} />
          <Route path="write-offs" element={<WriteOffsPage />} />
          <Route element={<ProtectedRoute role="admin" />}>
            <Route path="users" element={<UsersPage />} />
          </Route>
        </Route>
      </Route>
    </Routes>
  );
}
