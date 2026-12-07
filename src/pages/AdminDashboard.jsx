
import React from 'react';
import { Link } from 'react-router-dom';
import {
  FaUsers,
  FaUtensils,
  FaChartLine,
  FaHandHoldingHeart,
  FaArrowRight,
  FaUserShield,
  FaClipboardList,
  FaPlusCircle,
} from 'react-icons/fa';

const AdminDashboard = ({ user }) => {
  if (!user || user.role !== 'admin') {
    return (
      <div className="mx-auto mt-8 max-w-xl rounded-2xl border border-red-100 bg-white p-6 text-center shadow-sm sm:mt-12 sm:p-8">
        <FaUserShield className="mx-auto mb-3 text-3xl text-red-500" />
        <h2 className="text-lg font-bold text-red-600 sm:text-xl">
          Access Denied
        </h2>
        <p className="mt-2 text-sm text-gray-600">
          You must be an administrator to view this dashboard.
        </p>
      </div>
    );
  }

  const displayName =
    user.name || user.displayName || user.email || 'Administrator';

  const adminActions = [
    {
      title: 'Manage Users',
      description: 'Manage donor, NGO, and administrator accounts.',
      icon: FaUsers,
      iconStyle: 'bg-blue-50 text-blue-700',
      link: '/admin/users',
      linkText: 'Manage users',
    },
    {
      title: 'Manage Donations',
      description: 'Review food listings and monitor donation statuses.',
      icon: FaClipboardList,
      iconStyle: 'bg-emerald-50 text-emerald-700',
      link: '/view-donations',
      linkText: 'View donations',
    },
    {
      title: 'Post a Donation',
      description: 'Contribute surplus food to the ShareBite community.',
      icon: FaPlusCircle,
      iconStyle: 'bg-amber-50 text-amber-700',
      link: '/donate',
      linkText: 'Create donation',
    },
  ];

  return (
    <div className="min-h-screen bg-gray-50 py-4 sm:py-8">
      <div className="mx-auto max-w-7xl px-3 sm:px-6">

        {/* Welcome */}
        <section className="relative mb-6 overflow-hidden rounded-2xl bg-emerald-800 p-5 text-white sm:mb-8 sm:rounded-3xl sm:p-8 lg:p-10">
          <div className="pointer-events-none absolute -right-16 -top-20 h-48 w-48 rounded-full bg-emerald-700 opacity-60 sm:h-72 sm:w-72" />
          <div className="pointer-events-none absolute -bottom-24 right-20 h-48 w-48 rounded-full bg-emerald-600 opacity-30 sm:h-64 sm:w-64" />

          <div className="relative z-10 max-w-3xl">
            <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-xs font-medium text-emerald-100 sm:mb-5 sm:px-4 sm:py-2 sm:text-sm">
              <FaUserShield />
              Administration Center
            </div>

            <h1 className="break-words text-2xl font-bold leading-tight sm:text-4xl lg:text-5xl">
              Welcome, {displayName}!
            </h1>

            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-emerald-100 sm:mt-4 sm:text-base lg:text-lg">
              Manage platform activity, oversee community members, and help
              ensure food donations reach the people who need them.
            </p>

            <div className="mt-5 grid grid-cols-2 gap-2 sm:mt-7 sm:flex sm:flex-wrap sm:gap-3">
              <Link
                to="/admin/users"
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-white px-3 py-3 text-center text-xs font-bold text-emerald-800 shadow-sm transition hover:bg-emerald-50 sm:px-5 sm:text-sm"
              >
                <FaUsers />
                Manage Users
                <FaArrowRight className="hidden text-xs sm:block" />
              </Link>

              <Link
                to="/view-donations"
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-emerald-600 bg-emerald-700 px-3 py-3 text-center text-xs font-bold text-white transition hover:bg-emerald-600 sm:px-5 sm:text-sm"
              >
                <FaUtensils />
                View Donations
              </Link>
            </div>
          </div>
        </section>

        {/* Overview */}
        <section className="mb-4 sm:mb-6">
          <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700">
            Platform Overview
          </p>
          <h2 className="mt-1 text-xl font-bold text-gray-900 sm:text-2xl">
            Administration Tools
          </h2>
          <p className="mt-1 text-xs text-gray-500 sm:text-sm">
            Access the main tools for managing your food-sharing community.
          </p>
        </section>

        {/* Admin actions */}
        <section className="mb-7 grid grid-cols-1 gap-3 sm:mb-10 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3">
          {adminActions.map((action) => {
            const Icon = action.icon;

            return (
              <Link
                key={action.title}
                to={action.link}
                className="group flex items-center gap-3 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm transition active:scale-[0.99] hover:border-emerald-200 hover:shadow-md sm:block sm:p-6"
              >
                <div
                  className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl sm:h-14 sm:w-14 sm:rounded-2xl ${action.iconStyle}`}
                >
                  <Icon className="text-xl sm:text-2xl" />
                </div>

                <div className="min-w-0 flex-1">
                  <h3 className="text-sm font-bold text-gray-900 sm:mt-5 sm:text-xl">
                    {action.title}
                  </h3>

                  <p className="mt-1 text-xs leading-5 text-gray-500 sm:mt-2 sm:text-sm sm:leading-relaxed">
                    {action.description}
                  </p>

                  <span className="mt-2 inline-flex items-center gap-2 text-xs font-semibold text-emerald-700 sm:mt-5 sm:text-sm">
                    {action.linkText}
                    <FaArrowRight className="transition group-hover:translate-x-1" />
                  </span>
                </div>

                <FaArrowRight className="shrink-0 text-gray-300 sm:hidden" />
              </Link>
            );
          })}
        </section>

        {/* Analytics */}
        <section className="mb-7 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm sm:mb-10 sm:p-6">
          <div className="flex items-start gap-3 sm:items-center sm:justify-between">
            <div className="flex min-w-0 items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700 sm:h-12 sm:w-12">
                <FaChartLine className="text-lg sm:text-xl" />
              </div>

              <div className="min-w-0">
                <h2 className="text-base font-bold text-gray-900 sm:text-xl">
                  Platform Analytics
                </h2>
                <p className="mt-1 text-xs text-gray-500 sm:text-sm">
                  Donation and user statistics
                </p>
              </div>
            </div>

            <span className="shrink-0 rounded-full bg-amber-50 px-2.5 py-1.5 text-[10px] font-semibold text-amber-700 sm:text-xs">
              Coming soon
            </span>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-2 sm:mt-7 sm:grid-cols-3 sm:gap-4">
            <div className="flex items-center gap-3 rounded-xl border border-gray-100 bg-gray-50 p-3 sm:block sm:p-5">
              <FaUtensils className="text-lg text-emerald-700 sm:mb-3 sm:text-xl" />
              <div>
                <p className="text-xs text-gray-500 sm:text-sm">
                  Total Donations
                </p>
                <p className="text-sm font-bold text-gray-800 sm:mt-1">
                  Not available
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 rounded-xl border border-gray-100 bg-gray-50 p-3 sm:block sm:p-5">
              <FaHandHoldingHeart className="text-lg text-blue-700 sm:mb-3 sm:text-xl" />
              <div>
                <p className="text-xs text-gray-500 sm:text-sm">
                  Collected Donations
                </p>
                <p className="text-sm font-bold text-gray-800 sm:mt-1">
                  Not available
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 rounded-xl border border-gray-100 bg-gray-50 p-3 sm:block sm:p-5">
              <FaUsers className="text-lg text-amber-600 sm:mb-3 sm:text-xl" />
              <div>
                <p className="text-xs text-gray-500 sm:text-sm">
                  Registered NGOs
                </p>
                <p className="text-sm font-bold text-gray-800 sm:mt-1">
                  Not available
                </p>
              </div>
            </div>
          </div>

          <p className="mt-4 text-xs leading-5 text-gray-400">
            These figures will be connected to Firestore when analytics
            functionality is implemented.
          </p>
        </section>

        <p className="pb-3 text-center text-xs font-medium text-gray-500 sm:pb-0 sm:text-sm">
          Good management helps good food reach good people.
        </p>
      </div>
    </div>
  );
};

export default AdminDashboard;
