import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { SocketProvider } from './context/SocketContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import AssistantDrawer from './components/AssistantDrawer';
import ProtectedRoute from './components/ProtectedRoute';

import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import DashboardPage from './pages/DashboardPage';
import BudgetBitePage from './pages/BudgetBitePage';
import GroupSaverPage from './pages/GroupSaverPage';
import GroupOrderDetailsPage from './pages/GroupOrderDetailsPage';
import LunchSyncPage from './pages/LunchSyncPage';
import AiAssistantPage from './pages/AiAssistantPage';
import ProfilePage from './pages/ProfilePage';

export default function App() {
  return (
    <AuthProvider>
      <SocketProvider>
        <BrowserRouter>
          <div className="min-h-screen flex flex-col bg-[#FFFBF7]">
            <Navbar />
            <main className="flex-1">
              <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/login" element={<LoginPage />} />
                <Route path="/register" element={<RegisterPage />} />
                <Route path="/budgetbite" element={<BudgetBitePage />} />
                <Route path="/groupsaver" element={<GroupSaverPage />} />
                <Route path="/groupsaver/:code" element={<GroupOrderDetailsPage />} />
                <Route path="/lunchsync" element={<LunchSyncPage />} />
                <Route path="/assistant" element={<AiAssistantPage />} />
                <Route
                  path="/dashboard"
                  element={
                    <ProtectedRoute>
                      <DashboardPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/profile"
                  element={
                    <ProtectedRoute>
                      <ProfilePage />
                    </ProtectedRoute>
                  }
                />
              </Routes>
            </main>
            <Footer />
            <AssistantDrawer />
          </div>
        </BrowserRouter>
      </SocketProvider>
    </AuthProvider>
  );
}
