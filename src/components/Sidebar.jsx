
import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { auth } from '../firebase-config';
import { signOut } from 'firebase/auth';

import {
  FaHome,
  FaPlusCircle,
  FaListAlt,
  FaUserCircle,
  FaBoxes,
  FaHandshake,
  FaUserCog,
  FaUsers,
  FaBell,
  FaLeaf,
  FaSignOutAlt,
  FaTimes,
  FaChevronRight
} from 'react-icons/fa';

const Sidebar = ({ isOpen, closeSidebar, user }) => {
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await signOut(auth);
      closeSidebar?.();
      navigate('/auth');
    } catch (error) {
      console.error('Error logging out:', error);
      alert('Failed to log out. Please try again.');
    }
  };

  const handleLinkClick = () => {
    closeSidebar?.();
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

  const navLinkClass = ({ isActive }) =>
    `group flex items-center justify-between px-4 py-3 rounded-xl transition-all duration-200 ${
      isActive
        ? 'bg-green-50 text-green-800 font-bold shadow-sm border border-green-100'
        : 'text-gray-600 hover:bg-gray-50 hover:text-green-700'
    }`;

  const renderLink = (to, Icon, label) => (
    <NavLink
      to={to}
      onClick={handleLinkClick}
      className={navLinkClass}
    >
      {({ isActive }) => (
        <>
          <div className="flex items-center gap-3">
            <Icon
              className={`text-lg ${
                isActive
                  ? 'text-green-700'
                  : 'text-gray-400 group-hover:text-green-600'
              }`}
            />

            <span className="text-sm">{label}</span>
          </div>

          {isActive && (
            <FaChevronRight className="text-xs text-green-600" />
          )}
        </>
      )}
    </NavLink>
  );

  const SectionTitle = ({ children }) => (
    <p className="px-4 pt-6 pb-2 text-[10px] font-extrabold uppercase tracking-[0.16em] text-gray-400">
      {children}
    </p>
  );

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <button
          type="button"
          onClick={closeSidebar}
          className="fixed inset-0 bg-gray-950/40 backdrop-blur-sm z-40 lg:hidden"
          aria-label="Close navigation"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 w-72 bg-white border-r border-gray-100 flex flex-col transform transition-transform duration-300 ease-in-out z-50 shadow-xl shadow-gray-900/5 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >

        {/* BRAND HEADER */}
        <div className="px-5 pt-6 pb-5 border-b border-gray-100">

          <div className="flex items-center justify-between">

            <div className="flex items-center gap-3">

              <div className="w-12 h-12 bg-green-700 rounded-2xl flex items-center justify-center shadow-lg shadow-green-900/15">
                <FaLeaf className="text-white text-2xl" />
              </div>

              <div>
                <h2 className="text-2xl font-extrabold tracking-tight text-gray-900">
                  Share<span className="text-green-700">Bite</span>
                </h2>

                <p className="text-[10px] uppercase tracking-wider font-bold text-gray-400 mt-0.5">
                  Share Food. Spread Hope.
                </p>
              </div>

            </div>

            {/* Close Button */}
            <button
              type="button"
              onClick={closeSidebar}
              className="p-2 rounded-xl text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors lg:hidden"
              aria-label="Close sidebar"
            >
              <FaTimes />
            </button>

          </div>

          {/* User Welcome Card */}
          <div className="mt-6 p-4 rounded-2xl bg-gradient-to-br from-green-50 to-emerald-50 border border-green-100">

            <div className="flex items-center gap-3">

              <div className="w-11 h-11 rounded-xl bg-green-700 text-white flex items-center justify-center font-bold text-sm shadow-sm">
                {user ? getInitials() : 'G'}
              </div>

              <div className="min-w-0 flex-1">

                <p className="text-xs text-green-700 font-semibold">
                  {user ? 'Welcome back,' : 'Welcome to'}
                </p>

                <p className="text-sm font-bold text-gray-900 truncate mt-0.5">
                  {user?.name || 'Guest User'}
                </p>

                <p className="text-[11px] text-gray-500 capitalize mt-0.5">
                  {user?.role || 'Explore ShareBite'}
                </p>

              </div>

            </div>

          </div>

        </div>

        {/* NAVIGATION */}
        <nav className="flex-1 overflow-y-auto px-4 py-3">

          {/* General */}
          <SectionTitle>General</SectionTitle>

          <div className="space-y-1">

            {renderLink('/', FaHome, 'Home')}

            {user ? (
              <>
                {renderLink('/profile', FaUserCircle, 'My Profile')}

                {renderLink('/notifications', FaBell, 'Notifications')}
              </>
            ) : (
              renderLink('/auth', FaUserCircle, 'Login / Sign Up')
            )}

          </div>

          {/* Donations */}
          {user && (
            <>
              <SectionTitle>Food Donations</SectionTitle>

              <div className="space-y-1">

                {renderLink('/donate', FaPlusCircle, 'Donate Food')}

                {renderLink('/view-donations', FaListAlt, 'View All Donations')}

                {renderLink('/my-donations', FaBoxes, 'My Donations')}

              </div>
            </>
          )}

          {/* Dashboards */}
          {user && (
            <>
              <SectionTitle>My Workspace</SectionTitle>

              <div className="space-y-1">

                {user.role === 'donor' &&
                  renderLink(
                    '/donor-dashboard',
                    FaUserCircle,
                    'Donor Dashboard'
                  )
                }

                {user.role === 'ngo' &&
                  renderLink(
                    '/ngo-dashboard',
                    FaHandshake,
                    'NGO Dashboard'
                  )
                }

                {user.role === 'admin' &&
                  renderLink(
                    '/admin-dashboard',
                    FaUserCog,
                    'Admin Dashboard'
                  )
                }

              </div>
            </>
          )}

          {/* Admin Tools */}
          {user?.role === 'admin' && (
            <>
              <SectionTitle>Administration</SectionTitle>

              <div className="space-y-1">

                {renderLink(
                  '/admin/users',
                  FaUsers,
                  'User Management'
                )}

              </div>
            </>
          )}

          {/* Guest Message */}
          {!user && (
            <div className="mt-8 p-4 rounded-2xl bg-orange-50 border border-orange-100">

              <div className="flex items-center gap-2 mb-2">
                <FaLeaf className="text-orange-500" />
                <p className="text-sm font-bold text-gray-800">
                  Make a difference
                </p>
              </div>

              <p className="text-xs text-gray-600 leading-relaxed">
                Join ShareBite and help connect surplus food with people who need it.
              </p>

            </div>
          )}

        </nav>

        {/* SIDEBAR FOOTER */}
        <div className="p-4 border-t border-gray-100 bg-gray-50/70">

          {user && (
            <button
              type="button"
              onClick={handleLogout}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-red-600 font-semibold text-sm hover:bg-red-50 transition-all duration-200"
            >
              <FaSignOutAlt className="text-base" />
              Sign Out
            </button>
          )}

          <div className="mt-3 text-center">
            <p className="text-[10px] text-gray-400 font-medium">
              © {new Date().getFullYear()} ShareBite
            </p>

            <p className="text-[10px] text-gray-400 mt-1">
              Together against food waste.
            </p>
          </div>

        </div>

      </aside>
    </>
  );
};

export default Sidebar;
