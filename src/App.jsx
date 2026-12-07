
import React, { useState, useEffect } from 'react';
import {
  Routes,
  Route,
  useNavigate,
  Navigate,
  NavLink,
  useLocation,
} from 'react-router-dom';

import {
  FaHome,
  FaSearch,
  FaPlusCircle,
  FaHeart,
  FaUserCircle,
  FaBell,
  FaUsers,
  FaClipboardList,
} from 'react-icons/fa';

import Header from './components/Header';
import Sidebar from './components/Sidebar';
import Footer from './components/Footer';

import HomePage from './pages/HomePage';
import AuthPage from './pages/AuthPage';
import DonateFood from './pages/DonateFood';
import ViewDonations from './pages/ViewDonations';
import MyDonations from './pages/MyDonations';
import DonorDashboard from './pages/DonorDashboard';
import NgoDashboard from './pages/NgoDashboard';
import AdminDashboard from './pages/AdminDashboard';
import UserProfile from './pages/UserProfile';
import Notifications from './pages/Notifications';
import UserManagement from './pages/Admin/UserManagement';

import { auth, db } from './firebase-config';
import { onAuthStateChanged } from 'firebase/auth';
import { doc, onSnapshot, setDoc } from 'firebase/firestore';

// -------------------------
// LOADING SCREEN
// -------------------------

function LoadingScreen() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-[#f7f9f7]">
      <img
        src="/sharebite-logo.png"
        alt="ShareBite"
        className="h-16 w-16 rounded-2xl object-contain"
      />

      <div className="h-7 w-7 animate-spin rounded-full border-[3px] border-emerald-100 border-t-emerald-700" />

      <p className="text-sm font-medium text-gray-500">
        Loading ShareBite...
      </p>
    </div>
  );
}

// -------------------------
// MOBILE NAVIGATION
// -------------------------

function MobileNavigation({ user }) {
  if (!user) return null;

  const donorLinks = [
    { label: 'Home', path: '/donor-dashboard', icon: FaHome },
    { label: 'Explore', path: '/view-donations', icon: FaSearch },
    { label: 'Donate', path: '/donate', icon: FaPlusCircle },
    { label: 'My Food', path: '/my-donations', icon: FaHeart },
    { label: 'Profile', path: '/profile', icon: FaUserCircle },
  ];

  const ngoLinks = [
    { label: 'Home', path: '/ngo-dashboard', icon: FaHome },
    { label: 'Explore', path: '/view-donations', icon: FaSearch },
    { label: 'Alerts', path: '/notifications', icon: FaBell },
    { label: 'Profile', path: '/profile', icon: FaUserCircle },
  ];

  const adminLinks = [
    { label: 'Home', path: '/admin-dashboard', icon: FaHome },
    { label: 'Donations', path: '/view-donations', icon: FaClipboardList },
    { label: 'Users', path: '/admin/users', icon: FaUsers },
    { label: 'Alerts', path: '/notifications', icon: FaBell },
    { label: 'Profile', path: '/profile', icon: FaUserCircle },
  ];

  const links =
    user.role === 'admin'
      ? adminLinks
      : user.role === 'ngo'
        ? ngoLinks
        : donorLinks;

  return (
    <nav
      aria-label="Mobile navigation"
      className="fixed bottom-0 left-0 right-0 z-50 border-t border-gray-200 bg-white shadow-[0_-4px_18px_rgba(0,0,0,0.06)] lg:hidden"
    >
      <div
        className="mx-auto flex max-w-xl items-stretch justify-around px-1 pt-2"
        style={{
          paddingBottom: 'max(8px, env(safe-area-inset-bottom))',
        }}
      >
        {links.map((item) => {
          const Icon = item.icon;

          return (
            <NavLink
              key={item.path}
              to={item.path}
              end
              className={({ isActive }) =>
                `flex min-w-0 flex-1 flex-col items-center justify-center gap-1 rounded-xl px-1 py-1.5 transition-colors ${
                  isActive
                    ? 'text-emerald-700'
                    : 'text-gray-400 hover:text-emerald-600'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <Icon
                    className={`text-xl transition-transform ${
                      isActive ? 'scale-110' : ''
                    }`}
                  />

                  <span
                    className={`max-w-full truncate text-[10px] ${
                      isActive ? 'font-bold' : 'font-medium'
                    }`}
                  >
                    {item.label}
                  </span>

                  {isActive && (
                    <span className="h-1 w-1 rounded-full bg-emerald-600" />
                  )}
                </>
              )}
            </NavLink>
          );
        })}
      </div>
    </nav>
  );
}

// -------------------------
// PROTECTED ROUTE
// -------------------------

function ProtectedRoute({ children, allowedRoles, user, loading, navigate }) {
  if (loading) return <LoadingScreen />;

  if (!user) {
    return <Navigate to="/auth" replace />;
  }

  if (!allowedRoles.includes(user.role)) {
    return (
      <div className="mx-auto mt-12 max-w-lg rounded-2xl border border-red-100 bg-white p-8 text-center shadow-sm">
        <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-red-50 text-3xl text-red-500">
          !
        </div>

        <h2 className="mb-2 text-2xl font-bold text-gray-900">
          Access Denied
        </h2>

        <p className="mb-6 text-sm leading-6 text-gray-500">
          You do not have permission to access this page.
          Please contact an administrator if you think this is a mistake.
        </p>

        <button
          onClick={() => navigate('/')}
          className="min-h-11 rounded-xl bg-emerald-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-emerald-700"
        >
          Return to Home
        </button>
      </div>
    );
  }

  return React.cloneElement(children, { user });
}

// -------------------------
// MAIN APP
// -------------------------

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const navigate = useNavigate();
  const location = useLocation();

  // -------------------------
  // AUTHENTICATION
  // -------------------------

  useEffect(() => {
    let profileUnsubscribe = null;
    let isActive = true;
    let authCheckId = 0;

    const unsubscribeAuth = onAuthStateChanged(
      auth,
      async (currentUser) => {
        const currentCheckId = ++authCheckId;

        if (profileUnsubscribe) {
          profileUnsubscribe();
          profileUnsubscribe = null;
        }

        if (!currentUser) {
          if (!isActive || currentCheckId !== authCheckId) return;

          setUser(null);
          setLoading(false);

          if (
            window.location.pathname !== '/auth' &&
            window.location.pathname !== '/'
          ) {
            navigate('/auth', { replace: true });
          }

          return;
        }

        setLoading(true);

        const userDocRef = doc(db, 'users', currentUser.uid);

        try {
          profileUnsubscribe = onSnapshot(
            userDocRef,
            async (userDocSnap) => {
              if (!isActive || currentCheckId !== authCheckId) return;

              try {
                let userData;

                if (userDocSnap.exists()) {
                  userData = userDocSnap.data();
                } else {
                  const defaultName =
                    currentUser.displayName ||
                    currentUser.email?.split('@')[0] ||
                    'User';

                  userData = {
                    email: currentUser.email || '',
                    name: defaultName,
                    role: 'donor',
                    createdAt: new Date().toISOString(),
                  };

                  await setDoc(userDocRef, userData);
                }

                if (!isActive || currentCheckId !== authCheckId) return;

                const authenticatedUser = {
                  uid: currentUser.uid,
                  email: currentUser.email || '',
                  ...userData,
                  name:
                    userData.name ||
                    currentUser.displayName ||
                    currentUser.email?.split('@')[0] ||
                    'User',
                  role: userData.role || 'donor',
                  verificationStatus:
                    userData.verificationStatus || 'pending',
                  verificationRejectionReason:
                    userData.verificationRejectionReason || '',
                };

                setUser(authenticatedUser);
                setLoading(false);

                if (
                  window.location.pathname === '/' ||
                  window.location.pathname === '/auth'
                ) {
                  const dashboardRoutes = {
                    donor: '/donor-dashboard',
                    ngo: '/ngo-dashboard',
                    admin: '/admin-dashboard',
                  };

                  navigate(
                    dashboardRoutes[authenticatedUser.role] || '/',
                    { replace: true }
                  );
                }
              } catch (error) {
                console.error('ShareBite profile processing error:', error);

                if (isActive && currentCheckId === authCheckId) {
                  setLoading(false);
                }
              }
            },
            (error) => {
              console.error('ShareBite profile listener error:', error);

              if (isActive && currentCheckId === authCheckId) {
                setUser(null);
                setLoading(false);
                navigate('/auth', { replace: true });
              }
            }
          );
        } catch (error) {
          console.error('ShareBite authentication/profile error:', error);

          if (isActive && currentCheckId === authCheckId) {
            setUser(null);
            setLoading(false);
            navigate('/auth', { replace: true });
          }
        }
      }
    );

    return () => {
      isActive = false;
      unsubscribeAuth();

      if (profileUnsubscribe) {
        profileUnsubscribe();
      }
    };
  }, [navigate]);

  // -------------------------
  // SIDEBAR CONTROLS
  // -------------------------

  const toggleSidebar = () => {
    setIsSidebarOpen((previous) => !previous);
  };

  const closeSidebar = () => {
    setIsSidebarOpen(false);
  };

  useEffect(() => {
    setIsSidebarOpen(false);
  }, [location.pathname]);

  // -------------------------
  // LOADING
  // -------------------------

  if (loading) {
    return <LoadingScreen />;
  }

  // -------------------------
  // APP LAYOUT
  // -------------------------

  return (
    <div className="flex min-h-screen flex-col bg-[#f7f9f7]">

      {user && (
        <div className="hidden lg:block">
          <Sidebar
            isOpen={isSidebarOpen}
            closeSidebar={closeSidebar}
            user={user}
          />
        </div>
      )}

      <div className="flex min-h-screen flex-1 flex-col">
        <Header toggleSidebar={toggleSidebar} user={user} />

        <main className="mx-auto w-full max-w-[1600px] flex-1 px-4 py-5 pb-6 sm:px-6 sm:py-6 lg:px-8">
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/auth" element={<AuthPage />} />

            <Route
              path="/donate"
              element={
                <ProtectedRoute
                  allowedRoles={['donor', 'admin']}
                  user={user}
                  loading={loading}
                  navigate={navigate}
                >
                  <DonateFood />
                </ProtectedRoute>
              }
            />

            <Route
              path="/view-donations"
              element={
                <ProtectedRoute
                  allowedRoles={['donor', 'ngo', 'admin']}
                  user={user}
                  loading={loading}
                  navigate={navigate}
                >
                  <ViewDonations />
                </ProtectedRoute>
              }
            />

            <Route
              path="/my-donations"
              element={
                <ProtectedRoute
                  allowedRoles={['donor', 'admin']}
                  user={user}
                  loading={loading}
                  navigate={navigate}
                >
                  <MyDonations />
                </ProtectedRoute>
              }
            />

            <Route
              path="/profile"
              element={
                <ProtectedRoute
                  allowedRoles={['donor', 'ngo', 'admin']}
                  user={user}
                  loading={loading}
                  navigate={navigate}
                >
                  <UserProfile />
                </ProtectedRoute>
              }
            />

            <Route
              path="/notifications"
              element={
                <ProtectedRoute
                  allowedRoles={['donor', 'ngo', 'admin']}
                  user={user}
                  loading={loading}
                  navigate={navigate}
                >
                  <Notifications />
                </ProtectedRoute>
              }
            />

            <Route
              path="/donor-dashboard"
              element={
                <ProtectedRoute
                  allowedRoles={['donor', 'admin']}
                  user={user}
                  loading={loading}
                  navigate={navigate}
                >
                  <DonorDashboard />
                </ProtectedRoute>
              }
            />

            <Route
              path="/ngo-dashboard"
              element={
                <ProtectedRoute
                  allowedRoles={['ngo', 'admin']}
                  user={user}
                  loading={loading}
                  navigate={navigate}
                >
                  <NgoDashboard />
                </ProtectedRoute>
              }
            />

            <Route
              path="/admin-dashboard"
              element={
                <ProtectedRoute
                  allowedRoles={['admin']}
                  user={user}
                  loading={loading}
                  navigate={navigate}
                >
                  <AdminDashboard />
                </ProtectedRoute>
              }
            />

            <Route
              path="/admin/users"
              element={
                <ProtectedRoute
                  allowedRoles={['admin']}
                  user={user}
                  loading={loading}
                  navigate={navigate}
                >
                  <UserManagement />
                </ProtectedRoute>
              }
            />

            <Route
              path="*"
              element={
                <div className="flex min-h-[60vh] flex-col items-center justify-center px-4 text-center">
                  <h1 className="text-7xl font-extrabold tracking-tight text-emerald-100 sm:text-8xl">
                    404
                  </h1>

                  <h2 className="mt-2 text-xl font-bold text-gray-900 sm:text-2xl">
                    Page Not Found
                  </h2>

                  <p className="mt-2 text-sm text-gray-500">
                    Sorry, we couldn't find the page you're looking for.
                  </p>

                  <button
                    onClick={() => navigate('/')}
                    className="mt-6 min-h-11 rounded-xl bg-emerald-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-emerald-700"
                  >
                    Back to Home
                  </button>
                </div>
              }
            />
          </Routes>
        </main>

        <div className={user ? 'pb-24 lg:pb-0' : ''}>
          <Footer />
        </div>
      </div>

      <MobileNavigation user={user} />
    </div>
  );
}

export default App;
