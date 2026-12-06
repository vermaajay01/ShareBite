
import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { auth, db } from '../firebase-config';
import { signOut } from 'firebase/auth';
import {
  collection,
  query,
  where,
  onSnapshot,
} from 'firebase/firestore';

const Header = ({ toggleSidebar, user }) => {
  const [showAccountMenu, setShowAccountMenu] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [notificationError, setNotificationError] = useState(false);

  const dropdownRef = useRef(null);
  const navigate = useNavigate();

  // Listen to unread notifications for the logged-in user.
  useEffect(() => {
    if (!user?.uid) {
      setUnreadCount(0);
      setNotificationError(false);
      return;
    }

    const notificationsQuery = query(
      collection(db, 'notifications'),
      where('userId', '==', user.uid),
      where('read', '==', false)
    );

    const unsubscribe = onSnapshot(
      notificationsQuery,
      (snapshot) => {
        setUnreadCount(snapshot.size);
        setNotificationError(false);
      },
      (error) => {
        console.error('Unable to fetch unread notifications:', error);
        setUnreadCount(0);
        setNotificationError(true);
      }
    );

    return () => unsubscribe();
  }, [user?.uid]);

  // Close account menu when clicking outside.
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target)
      ) {
        setShowAccountMenu(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('touchstart', handleClickOutside);

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('touchstart', handleClickOutside);
    };
  }, []);

  const handleLogout = async () => {
    if (loggingOut) return;

    try {
      setLoggingOut(true);
      await signOut(auth);
      setShowAccountMenu(false);
      navigate('/auth', { replace: true });
    } catch (error) {
      console.error('Error signing out:', error);
      alert('Failed to log out. Please try again.');
    } finally {
      setLoggingOut(false);
    }
  };

  const getInitials = () => {
    if (!user) return 'U';

    return (user.name || user.email || 'User')
      .split(/[\s@.]+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part.charAt(0).toUpperCase())
      .join('');
  };

  const dashboardPath = user
    ? user.role === 'admin'
      ? '/admin-dashboard'
      : user.role === 'ngo'
      ? '/ngo-dashboard'
      : '/donor-dashboard'
    : '/';

  return (
    <header className="sticky top-0 z-40 w-full border-b border-gray-100 bg-white">
      <div className="flex h-16 items-center justify-between px-4 sm:px-6 lg:h-[72px] lg:px-8">

        {/* LEFT: BRAND */}
        <div className="flex items-center gap-4">
          {user && (
            <button
              type="button"
              onClick={toggleSidebar}
              aria-label="Toggle sidebar"
              className="hidden h-10 w-10 items-center justify-center rounded-xl text-gray-500 transition hover:bg-green-50 hover:text-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 lg:flex"
            >
              <svg
                className="h-6 w-6"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="1.8"
                  d="M4 6h16M4 12h16M4 18h16"
                />
              </svg>
            </button>
          )}

          <Link
            to={dashboardPath}
            className="flex items-center gap-2.5"
            aria-label="ShareBite Home"
          >
            <img
              src="/sharebite-logo.png"
              alt="ShareBite logo"
              className="h-11 w-11 rounded-lg object-contain sm:h-12 sm:w-12"
            />

            <div>
              <span className="text-xl font-extrabold tracking-tight text-gray-900 sm:text-2xl">
                Share<span className="text-green-700">Bite</span>
              </span>
              <p className="hidden text-[10px] font-medium uppercase tracking-wider text-gray-400 sm:block">
                Share Food. Spread Hope.
              </p>
            </div>
          </Link>
        </div>

        {/* RIGHT: NOTIFICATIONS AND ACCOUNT */}
        <div className="flex items-center gap-2 sm:gap-3">
          {user ? (
            <>
              {/* Notification Bell */}
              <Link
                to="/notifications"
                aria-label={
                  notificationError
                    ? 'Notifications (count unavailable)'
                    : `Notifications${unreadCount > 0 ? `, ${unreadCount} unread` : ''}`
                }
                title="Notifications"
                className="relative flex h-10 w-10 items-center justify-center rounded-xl text-gray-500 transition hover:bg-green-50 hover:text-green-700 focus:outline-none focus:ring-2 focus:ring-green-500"
              >
                <svg
                  className="h-5 w-5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="1.8"
                    d="M18 8a6 6 0 00-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9m-8 12a2 2 0 004 0"
                  />
                </svg>

                {unreadCount > 0 && (
                  <span className="absolute right-1 top-1 flex h-[18px] min-w-[18px] items-center justify-center rounded-full border-2 border-white bg-red-500 px-1 text-[9px] font-bold leading-none text-white">
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </span>
                )}
              </Link>

              {/* Account Menu */}
              <div className="relative" ref={dropdownRef}>
                <button
                  type="button"
                  onClick={() => setShowAccountMenu((previous) => !previous)}
                  aria-expanded={showAccountMenu}
                  aria-haspopup="true"
                  aria-label="Open account menu"
                  className="flex items-center gap-2 rounded-xl p-1.5 transition hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-green-500 sm:gap-3 sm:px-2"
                >
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-green-100 text-sm font-bold text-green-800">
                    {getInitials()}
                  </div>

                  <div className="hidden text-left sm:block">
                    <p className="max-w-[130px] truncate text-sm font-semibold text-gray-800">
                      {user.name || 'Welcome User'}
                    </p>
                    <p className="text-xs capitalize text-gray-500">
                      {user.role || 'Member'}
                    </p>
                  </div>

                  <svg
                    className={`hidden h-4 w-4 text-gray-400 transition-transform sm:block ${showAccountMenu ? 'rotate-180' : ''}`}
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M19 9l-7 7-7-7"
                    />
                  </svg>
                </button>

                {showAccountMenu && (
                  <div className="absolute right-0 top-full z-50 mt-3 w-[min(280px,calc(100vw-24px))] overflow-hidden rounded-xl border border-gray-100 bg-white shadow-xl">
                    <div className="border-b border-gray-100 px-4 py-4">
                      <p className="truncate text-sm font-bold text-gray-900">
                        {user.name || 'User'}
                      </p>
                      <p className="mt-1 truncate text-xs text-gray-500">
                        {user.email || 'No email available'}
                      </p>
                      <span className="mt-3 inline-flex rounded-full bg-green-50 px-3 py-1 text-xs font-semibold capitalize text-green-700">
                        {user.role || 'Member'}
                      </span>
                    </div>

                    <div className="p-2">
                      <Link
                        to="/profile"
                        onClick={() => setShowAccountMenu(false)}
                        className="flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium text-gray-700 transition hover:bg-green-50 hover:text-green-800"
                      >
                        <svg
                          className="h-5 w-5"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth="1.8"
                            d="M12 12a4 4 0 100-8 4 4 0 000 8zm-7 9a7 7 0 0114 0"
                          />
                        </svg>
                        My Profile
                      </Link>

                      <button
                        type="button"
                        onClick={handleLogout}
                        disabled={loggingOut}
                        className="flex w-full items-center gap-3 rounded-lg px-3 py-3 text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:opacity-60"
                      >
                        <svg
                          className="h-5 w-5"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth="1.8"
                            d="M15 17l5-5m0 0l-5-5m5 5H9m4 5v1a2 2 0 01-2 2H5a2 2 0 01-2-2V6a2 2 0 012-2h6a2 2 0 012 2v1"
                          />
                        </svg>
                        {loggingOut ? 'Signing out...' : 'Sign Out'}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </>
          ) : (
            <Link
              to="/auth"
              className="rounded-xl bg-green-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-green-800"
            >
              Login / Sign Up
            </Link>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;
