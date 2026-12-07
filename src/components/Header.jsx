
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

  const dropdownRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (!user?.uid) {
      setUnreadCount(0);
      return;
    }

    const notificationsQuery = query(
      collection(db, 'notifications'),
      where('userId', '==', user.uid),
      where('read', '==', false)
    );

    const unsubscribe = onSnapshot(
      notificationsQuery,
      (snapshot) => setUnreadCount(snapshot.size),
      (error) => {
        console.error('Notification error:', error);
        setUnreadCount(0);
      }
    );

    return () => unsubscribe();
  }, [user?.uid]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target)
      ) {
        setShowAccountMenu(false);
      }
    };

    const handleEscape = (event) => {
      if (event.key === 'Escape') {
        setShowAccountMenu(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('touchstart', handleClickOutside);
    document.addEventListener('keydown', handleEscape);

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('touchstart', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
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
      console.error('Logout error:', error);
      alert('Unable to sign out. Please try again.');
    } finally {
      setLoggingOut(false);
    }
  };

  const getInitials = () => {
    const name = user?.name || user?.email || 'User';

    return name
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
    <header className="sticky top-0 z-40 w-full border-b border-[#e8eee9] bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-[1600px] items-center justify-between px-3 sm:h-16 sm:px-6 lg:h-[72px] lg:px-8">

        {/* Brand */}
        <div className="flex min-w-0 items-center gap-2 sm:gap-3">

          {user && (
            <button
              type="button"
              onClick={toggleSidebar}
              aria-label="Open sidebar"
              title="Menu"
              className="hidden h-10 w-10 shrink-0 items-center justify-center rounded-xl text-gray-600 transition hover:bg-[#edf5ef] hover:text-[#16834b] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#16834b] lg:flex"
            >
              <svg
                className="h-5 w-5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                aria-hidden="true"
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
            className="flex min-w-0 items-center gap-2"
            aria-label="ShareBite Home"
          >
            <img
              src="/sharebite-logo.png"
              alt="ShareBite"
              className="h-8 w-8 shrink-0 object-contain sm:h-10 sm:w-10"
            />

            <div className="min-w-0">
              <p className="text-[17px] font-extrabold tracking-tight text-[#26352e] sm:text-xl">
                Share<span className="text-[#16834b]">Bite</span>
              </p>

              <p className="hidden text-[10px] font-medium tracking-wide text-gray-400 sm:block">
                Share Food. Spread Hope.
              </p>
            </div>
          </Link>
        </div>

        {/* Right actions */}
        <div className="flex shrink-0 items-center gap-1 sm:gap-3">
          {user ? (
            <>
              {/* Notifications */}
              <Link
                to="/notifications"
                aria-label={`Notifications${unreadCount > 0 ? `, ${unreadCount} unread` : ''}`}
                title="Notifications"
                className="relative flex h-10 w-10 items-center justify-center rounded-xl text-gray-600 transition hover:bg-[#edf5ef] hover:text-[#16834b] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#16834b]"
              >
                <svg
                  className="h-5 w-5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="1.7"
                    d="M18 8a6 6 0 00-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9m-8 12a2 2 0 004 0"
                  />
                </svg>

                {unreadCount > 0 && (
                  <span className="absolute right-1 top-1 flex h-[17px] min-w-[17px] items-center justify-center rounded-full border-2 border-white bg-red-500 px-1 text-[9px] font-bold text-white">
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </span>
                )}
              </Link>

              {/* Account menu */}
              <div className="relative" ref={dropdownRef}>
                <button
                  type="button"
                  onClick={() =>
                    setShowAccountMenu((previous) => !previous)
                  }
                  aria-expanded={showAccountMenu}
                  aria-haspopup="true"
                  aria-label="Open account menu"
                  className="flex min-h-10 items-center gap-2 rounded-xl p-1.5 transition hover:bg-[#f5f8f5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#16834b] sm:px-2"
                >
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#e8f3eb] text-xs font-bold text-[#16834b] sm:h-9 sm:w-9 sm:text-sm">
                    {getInitials()}
                  </div>

                  <div className="hidden text-left sm:block">
                    <p className="max-w-[120px] truncate text-sm font-semibold text-[#26352e]">
                      {user.name || 'Welcome'}
                    </p>

                    <p className="text-[11px] capitalize text-gray-500">
                      {user.role || 'Member'}
                    </p>
                  </div>

                  <svg
                    className={`hidden h-4 w-4 text-gray-400 transition-transform sm:block ${
                      showAccountMenu ? 'rotate-180' : ''
                    }`}
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                    aria-hidden="true"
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
                  <div className="absolute right-0 top-full z-50 mt-2 w-[min(260px,calc(100vw-20px))] overflow-hidden rounded-2xl border border-[#e8eee9] bg-white shadow-xl">

                    <div className="border-b border-[#edf1ed] px-4 py-3">
                      <p className="truncate text-sm font-bold text-[#26352e]">
                        {user.name || 'User'}
                      </p>

                      <p className="mt-1 truncate text-xs text-gray-500">
                        {user.email || ''}
                      </p>

                      <span className="mt-2 inline-flex rounded-full bg-[#edf5ef] px-3 py-1 text-xs font-semibold capitalize text-[#16834b]">
                        {user.role || 'Member'}
                      </span>
                    </div>

                    <div className="p-2">
                      <Link
                        to="/profile"
                        onClick={() => setShowAccountMenu(false)}
                        className="flex min-h-11 items-center gap-3 rounded-xl px-3 text-sm font-medium text-gray-700 transition hover:bg-[#f0f6f1] hover:text-[#16834b]"
                      >
                        <svg
                          className="h-5 w-5"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                          aria-hidden="true"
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
                        className="flex min-h-11 w-full items-center gap-3 rounded-xl px-3 text-sm font-medium text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                      >
                        <svg
                          className="h-5 w-5"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                          aria-hidden="true"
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
              className="rounded-xl bg-[#16834b] px-3.5 py-2.5 text-xs font-semibold text-white transition hover:bg-[#11663b] sm:px-4 sm:text-sm"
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
