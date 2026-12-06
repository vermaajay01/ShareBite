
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
  FaHeart,
} from 'react-icons/fa';

const AdminDashboard = ({ user }) => {
  if (!user || user.role !== 'admin') {
    return (
      <div className="max-w-xl mx-auto mt-12 p-8 text-center bg-white rounded-2xl border border-red-100 shadow-sm">
        <h2 className="text-xl font-bold text-red-600 mb-2">
          Access Denied
        </h2>
        <p className="text-gray-600">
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
      description:
        'View platform users and manage donor, NGO, and administrator accounts.',
      icon: FaUsers,
      iconStyle: 'bg-blue-50 text-blue-700',
      link: '/admin/users',
      linkText: 'Manage users',
    },
    {
      title: 'Manage Donations',
      description:
        'Review food donation listings and monitor their current statuses.',
      icon: FaClipboardList,
      iconStyle: 'bg-emerald-50 text-emerald-700',
      link: '/view-donations',
      linkText: 'View donations',
    },
    {
      title: 'Post a Donation',
      description:
        'Contribute surplus food directly to the ShareBite community.',
      icon: FaPlusCircle,
      iconStyle: 'bg-amber-50 text-amber-700',
      link: '/donate',
      linkText: 'Create donation',
    },
  ];

  return (
    <div className="min-h-screen bg-gray-50 py-8 sm:py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">

        {/* Welcome section */}
        <section className="relative overflow-hidden rounded-3xl bg-emerald-800 text-white p-7 sm:p-10 lg:p-12 mb-8">
          <div className="absolute -right-16 -top-20 w-72 h-72 rounded-full bg-emerald-700 opacity-60" />
          <div className="absolute right-24 -bottom-32 w-64 h-64 rounded-full bg-emerald-600 opacity-30" />

          <div className="relative z-10 max-w-3xl">
            <div className="flex items-center gap-4 mb-6">
              <div className="w-16 h-16 rounded-2xl bg-white p-1.5 shadow-md overflow-hidden shrink-0">
                <img
                  src="/sharebite-logo.png"
                  alt="ShareBite logo"
                  className="w-full h-full object-contain"
                />
              </div>
              <div>
                <p className="text-xl font-bold">ShareBite</p>
                <p className="text-sm text-emerald-100">
                  Share Food. Spread Hope.
                </p>
              </div>
            </div>

            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 text-emerald-100 text-sm font-medium mb-6">
              <FaUserShield />
              ShareBite Administration
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold leading-tight">
              Welcome, {displayName}!
            </h1>

            <p className="mt-4 text-emerald-100 text-base sm:text-lg max-w-2xl leading-relaxed">
              Manage the ShareBite platform, oversee community activity,
              and help ensure that food donations reach the people who
              need them.
            </p>

            <div className="flex flex-wrap gap-3 mt-8">
              <Link
                to="/admin/users"
                className="inline-flex items-center justify-center gap-3 px-6 py-3.5 rounded-xl bg-white text-emerald-800 font-bold hover:bg-emerald-50 transition shadow-sm"
              >
                <FaUsers />
                Manage Users
                <FaArrowRight className="text-sm" />
              </Link>

              <Link
                to="/view-donations"
                className="inline-flex items-center justify-center gap-3 px-6 py-3.5 rounded-xl bg-emerald-700 text-white font-bold hover:bg-emerald-600 border border-emerald-600 transition"
              >
                <FaUtensils />
                View Donations
              </Link>
            </div>
          </div>
        </section>

        {/* Overview heading */}
        <section className="mb-6">
          <p className="text-sm font-semibold text-emerald-700 uppercase tracking-widest">
            Platform Overview
          </p>
          <h2 className="text-2xl font-bold text-gray-900 mt-1">
            Administration Center
          </h2>
          <p className="text-gray-500 mt-1">
            Access the main tools for managing your food-sharing community.
          </p>
        </section>

        {/* Admin action cards */}
        <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 mb-10">
          {adminActions.map((action) => {
            const Icon = action.icon;

            return (
              <div
                key={action.title}
                className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm hover:shadow-md hover:border-emerald-200 transition flex flex-col"
              >
                <div className="flex items-start justify-between">
                  <div className={`w-14 h-14 rounded-2xl flex items-center justify-center ${action.iconStyle}`}>
                    <Icon className="text-2xl" />
                  </div>
                  <FaArrowRight className="text-gray-300 mt-2" />
                </div>

                <h3 className="text-xl font-bold text-gray-900 mt-5">
                  {action.title}
                </h3>

                <p className="text-gray-500 mt-2 leading-relaxed flex-grow">
                  {action.description}
                </p>

                <Link
                  to={action.link}
                  className="inline-flex items-center gap-2 text-emerald-700 font-semibold text-sm mt-6 hover:text-emerald-900 transition"
                >
                  {action.linkText}
                  <FaArrowRight />
                </Link>
              </div>
            );
          })}
        </section>

        {/* Analytics placeholder */}
        <section className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 sm:p-8 mb-10">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0">
                <FaChartLine className="text-xl" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-gray-900">
                  Platform Analytics
                </h2>
                <p className="text-sm text-gray-500 mt-1">
                  Donation and user statistics
                </p>
              </div>
            </div>

            <span className="inline-flex items-center w-fit px-3 py-1.5 rounded-full bg-amber-50 text-amber-700 text-xs font-semibold">
              Live data integration pending
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-7">
            <div className="rounded-xl bg-gray-50 border border-gray-100 p-5">
              <FaUtensils className="text-emerald-700 text-xl mb-3" />
              <p className="text-sm text-gray-500">Total Donations</p>
              <p className="text-lg font-bold text-gray-800 mt-1">
                Not available
              </p>
            </div>

            <div className="rounded-xl bg-gray-50 border border-gray-100 p-5">
              <FaHandHoldingHeart className="text-blue-700 text-xl mb-3" />
              <p className="text-sm text-gray-500">Collected Donations</p>
              <p className="text-lg font-bold text-gray-800 mt-1">
                Not available
              </p>
            </div>

            <div className="rounded-xl bg-gray-50 border border-gray-100 p-5">
              <FaUsers className="text-amber-600 text-xl mb-3" />
              <p className="text-sm text-gray-500">Registered NGOs</p>
              <p className="text-lg font-bold text-gray-800 mt-1">
                Not available
              </p>
            </div>
          </div>

          <p className="text-sm text-gray-400 mt-5">
            These figures will be connected to Firestore when analytics
            functionality is implemented.
          </p>
        </section>

        {/* Closing message */}
        <div className="text-center mt-10">
          <img
            src="/sharebite-logo.png"
            alt="ShareBite logo"
            className="w-12 h-12 object-contain mx-auto mb-3"
          />
          <p className="text-gray-600 font-medium">
            Good management helps good food reach good people.
          </p>
          <p className="text-sm text-gray-400 mt-1">
            Share Food. Spread Hope.
          </p>
        </div>

      </div>
    </div>
  );
};

export default AdminDashboard;
