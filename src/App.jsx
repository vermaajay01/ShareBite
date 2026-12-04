
import React, { useState, useEffect } from 'react';
import {
  Routes,
  Route,
  useNavigate,
  Navigate,
  NavLink,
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

// Components
import Header from './components/Header';
import Sidebar from './components/Sidebar';
import Footer from './components/Footer';

// Pages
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

// Firebase
import { auth, db } from './firebase-config';
import { onAuthStateChanged } from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';

// Mobile bottom navigation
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
    { label: 'My Profile', path: '/profile', icon: FaUserCircle },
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
                    className={`text-xl ${
                      isActive ? 'scale-110' : ''
                    } transition-transform`}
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

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  const navigate = useNavigate();

  // Firebase authentication listener
  useEffect(() => {
    let isActive = true;
    let authCheckId = 0;

    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      const currentCheckId = ++authCheckId;

      const isCurrentCheck = () =>
        isActive && currentCheckId === authCheckId;

      if (!currentUser) {
        if (!isCurrentCheck()) return;

        setUser(null);

        if (
          window.location.pathname !== '/auth' &&
          window.location.pathname !== '/'
        ) {
          navigate('/auth', { replace: true });
        }

        setLoading(false);
        return;
      }

      try {
        const userDocRef = doc(db, 'users', currentUser.uid);
        const userDocSnap = await getDoc(userDocRef);

        if (!isCurrentCheck()) return;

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

          if (!isCurrentCheck()) return;

          console.log(
            'Created default ShareBite profile:',
            currentUser.uid
          );
        }

        const authenticatedUser = {
          uid: currentUser.uid,
          email: currentUser.email || '',
          name:
            userData.name ||
            currentUser.displayName ||
            currentUser.email?.split('@')[0] ||
            'User',
          role: userData.role || 'donor',
        };

        setUser(authenticatedUser);

        if (
          window.location.pathname === '/' ||
          window.location.pathname === '/auth'
        ) {
          switch (authenticatedUser.role) {
            case 'donor':
              navigate('/donor-dashboard', { replace: true });
              break;

            case 'ngo':
              navigate('/ngo-dashboard', { replace: true });
              break;

            case 'admin':
              navigate('/admin-dashboard', { replace: true });
              break;

            default:
              navigate('/', { replace: true });
          }
        }
      } catch (error) {
        if (!isCurrentCheck()) return;

        console.error(
          'ShareBite authentication/profile error:',
          error
        );

        setUser(null);
        navigate('/auth', { replace: true });
      } finally {
        if (isCurrentCheck()) {
          setLoading(false);
        }
      }
    });

    return () => {
      isActive = false;
      unsubscribe();
    };
  }, [navigate]);

  const toggleSidebar = () => {
    setIsSidebarOpen((previous) => !previous);
  };

  const closeSidebar = () => {
    setIsSidebarOpen(false);
  };

  // Protected routes
  const ProtectedRoute = ({ children, allowedRoles }) => {
    if (loading) {
      return (
        <div className="flex min-h-[60vh] items-center justify-center">
          <div className="text-center">
            <div className="mx-auto mb-4 h-12 w-12 animate-spin rounded-full border-4 border-emerald-100 border-t-emerald-600" />
            <p className="text-sm font-medium text-gray-500">
              Loading your ShareBite experience...
            </p>
          </div>
        </div>
      );
    }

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
            className="rounded-xl bg-emerald-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-emerald-700"
          >
            Return to Home
          </button>
        </div>
      );
    }

    return React.cloneElement(children, { user });
  };

  // Initial loading screen
  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f7faf7]">
        <div className="text-center">
          <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-600 text-3xl text-white shadow-lg shadow-emerald-100">
            <span>🍃</span>
          </div>

          <h1 className="text-2xl font-extrabold tracking-tight text-gray-900">
            Share<span className="text-emerald-600">Bite</span>
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            Share Food. Spread Hope.
          </p>

          <div className="mx-auto mt-6 h-1.5 w-32 overflow-hidden rounded-full bg-emerald-100">
            <div className="h-full w-1/2 animate-pulse rounded-full bg-emerald-600" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#f7faf7]">

      {/* Desktop sidebar only */}
      <div className="hidden lg:block">
        <Sidebar
          isOpen={isSidebarOpen}
          closeSidebar={closeSidebar}
          user={user}
        />
      </div>

      {/* Main layout */}
      <div
        className={`
          flex min-h-screen flex-1 flex-col
          transition-all duration-300 ease-in-out
          ${isSidebarOpen ? 'lg:ml-72' : 'lg:ml-0'}
        `}
      >
        <Header
          toggleSidebar={toggleSidebar}
          user={user}
        />

        {/* Page content */}
        <main
          className={`mx-auto w-full max-w-[1600px] flex-1 px-4 py-5 sm:px-6 sm:py-6 lg:px-8 ${
            user ? 'pb-28 lg:pb-6' : ''
          }`}
        >
          <Routes>
            {/* Public routes */}
            <Route path="/" element={<HomePage />} />
            <Route path="/auth" element={<AuthPage />} />

            {/* Donation routes */}
            <Route
              path="/donate"
              element={
                <ProtectedRoute allowedRoles={['donor', 'admin']}>
                  <DonateFood />
                </ProtectedRoute>
              }
            />

            <Route
              path="/view-donations"
              element={
                <ProtectedRoute allowedRoles={['donor', 'ngo', 'admin']}>
                  <ViewDonations />
                </ProtectedRoute>
              }
            />

            <Route
              path="/my-donations"
              element={
                <ProtectedRoute allowedRoles={['donor', 'admin']}>
                  <MyDonations />
                </ProtectedRoute>
              }
            />

            {/* User routes */}
            <Route
              path="/profile"
              element={
                <ProtectedRoute allowedRoles={['donor', 'ngo', 'admin']}>
                  <UserProfile />
                </ProtectedRoute>
              }
            />

            <Route
              path="/notifications"
              element={
                <ProtectedRoute allowedRoles={['donor', 'ngo', 'admin']}>
                  <Notifications />
                </ProtectedRoute>
              }
            />

            {/* Dashboards */}
            <Route
              path="/donor-dashboard"
              element={
                <ProtectedRoute allowedRoles={['donor', 'admin']}>
                  <DonorDashboard />
                </ProtectedRoute>
              }
            />

            <Route
              path="/ngo-dashboard"
              element={
                <ProtectedRoute allowedRoles={['ngo', 'admin']}>
                  <NgoDashboard />
                </ProtectedRoute>
              }
            />

            <Route
              path="/admin-dashboard"
              element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <AdminDashboard />
                </ProtectedRoute>
              }
            />

            {/* Admin routes */}
            <Route
              path="/admin/users"
              element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <UserManagement />
                </ProtectedRoute>
              }
            />

            {/* 404 */}
            <Route
              path="*"
              element={
                <div className="flex min-h-[60vh] flex-col items-center justify-center text-center">
                  <h1 className="text-8xl font-extrabold tracking-tight text-emerald-100">
                    404
                  </h1>

                  <h2 className="mt-2 text-2xl font-bold text-gray-900">
                    Page Not Found
                  </h2>

                  <p className="mt-2 text-gray-500">
                    Sorry, we couldn't find the page you're looking for.
                  </p>

                  <button
                    onClick={() => navigate('/')}
                    className="mt-6 rounded-xl bg-emerald-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-emerald-700"
                  >
                    Back to Home
                  </button>
                </div>
              }
            />
          </Routes>
        </main>

        <div className={user ? 'pb-20 lg:pb-0' : ''}>
          <Footer />
        </div>
      </div>

      {/* Mobile bottom navigation */}
      <MobileNavigation user={user} />
    </div>
  );
}

export default App;
