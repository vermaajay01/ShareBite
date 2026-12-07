
import React, { useEffect } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { auth } from '../firebase-config';
import { signOut } from 'firebase/auth';

import {
  FaHome,
  FaPlusCircle,
  FaListAlt,
  FaUserCircle,
  FaBoxes,
  FaUsers,
  FaBell,
  FaSignOutAlt,
  FaTimes,
} from 'react-icons/fa';

const Sidebar = ({ isOpen, closeSidebar, user }) => {
  const navigate = useNavigate();

  useEffect(() => {
    const handleEscape = (event) => {
      if (event.key === 'Escape' && isOpen) {
        closeSidebar?.();
      }
    };

    document.addEventListener('keydown', handleEscape);

    return () => {
      document.removeEventListener('keydown', handleEscape);
    };
  }, [isOpen, closeSidebar]);

  const handleLogout = async () => {
    try {
      await signOut(auth);
      closeSidebar?.();
      navigate('/auth', { replace: true });
    } catch (error) {
      console.error('Logout error:', error);
      alert('Unable to sign out. Please try again.');
    }
  };

  const navLinkClass = ({ isActive }) =>
    `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition ${
      isActive
        ? 'bg-[#eaf5ee] font-semibold text-[#16834b]'
        : 'text-gray-600 hover:bg-gray-50 hover:text-[#16834b]'
    }`;

  const renderLink = (to, Icon, label, end = false) => (
    <NavLink
      to={to}
      end={end}
      onClick={closeSidebar}
      className={navLinkClass}
    >
      <Icon className="shrink-0 text-base" />
      <span>{label}</span>
    </NavLink>
  );

  const SectionTitle = ({ children }) => (
    <p className="mb-2 mt-5 px-3 text-[10px] font-bold uppercase tracking-wider text-gray-400">
      {children}
    </p>
  );

  const getInitials = () => {
    const name = user?.name || user?.email || 'User';

    return name
      .split(/[\s@.]+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part.charAt(0).toUpperCase())
      .join('');
  };

  return (
    <>
      {isOpen && (
        <button
          type="button"
          onClick={closeSidebar}
          aria-label="Close navigation"
          className="fixed inset-0 z-40 hidden bg-black/30 lg:block"
        />
      )}

      <aside
        aria-label="Desktop navigation"
        aria-hidden={!isOpen}
        inert={!isOpen}
        className={`fixed inset-y-0 left-0 z-50 hidden w-[260px] flex-col border-r border-gray-100 bg-white shadow-xl transition-transform duration-300 lg:flex ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Drawer header */}
        <div className="flex h-16 shrink-0 items-center justify-between border-b border-gray-100 px-5">
          <div className="flex items-center gap-2.5">
            <img
              src="/sharebite-logo.png"
              alt="ShareBite"
              className="h-9 w-9 object-contain"
            />

            <span className="text-lg font-bold text-[#26352e]">
              Share<span className="text-[#16834b]">Bite</span>
            </span>
          </div>

          <button
            type="button"
            onClick={closeSidebar}
            aria-label="Close sidebar"
            className="flex h-9 w-9 items-center justify-center rounded-lg text-gray-500 hover:bg-gray-100 hover:text-gray-800"
          >
            <FaTimes />
          </button>
        </div>

        {/* User information */}
        {user && (
          <div className="mx-4 mt-4 flex items-center gap-3 rounded-xl bg-gray-50 p-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#e8f3eb] text-sm font-bold text-[#16834b]">
              {getInitials()}
            </div>

            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-gray-800">
                {user.name || 'Welcome'}
              </p>
              <p className="text-xs capitalize text-gray-500">
                {user.role || 'Member'}
              </p>
            </div>
          </div>
        )}

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto px-4 pb-4 pt-2">
          <SectionTitle>General</SectionTitle>

          <div className="space-y-1">
            {renderLink('/', FaHome, 'Home', true)}

            {user?.role === 'donor' &&
              renderLink('/donor-dashboard', FaUserCircle, 'Dashboard')}

            {user?.role === 'ngo' &&
              renderLink('/ngo-dashboard', FaUserCircle, 'Dashboard')}

            {user?.role === 'admin' &&
              renderLink('/admin-dashboard', FaUserCircle, 'Dashboard')}

            {!user && renderLink('/auth', FaUserCircle, 'Login / Sign Up')}
          </div>

          {user && (
            <>
              <SectionTitle>Donations</SectionTitle>

              <div className="space-y-1">
                {renderLink('/donate', FaPlusCircle, 'Donate Food')}
                {renderLink('/view-donations', FaListAlt, 'Explore Donations')}
                {renderLink('/my-donations', FaBoxes, 'My Donations')}
              </div>

              <SectionTitle>Account</SectionTitle>

              <div className="space-y-1">
                {renderLink('/profile', FaUserCircle, 'My Profile')}
                {renderLink('/notifications', FaBell, 'Notifications')}
              </div>
            </>
          )}

          {user?.role === 'admin' && (
            <>
              <SectionTitle>Administration</SectionTitle>

              <div className="space-y-1">
                {renderLink('/admin/users', FaUsers, 'User Management')}
              </div>
            </>
          )}
        </nav>

        {/* Footer */}
        {user && (
          <div className="shrink-0 border-t border-gray-100 p-4">
            <button
              type="button"
              onClick={handleLogout}
              className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-red-600 transition hover:bg-red-50"
            >
              <FaSignOutAlt />
              Sign Out
            </button>
          </div>
        )}
      </aside>
    </>
  );
};

export default Sidebar;
