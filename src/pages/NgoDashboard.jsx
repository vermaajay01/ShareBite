
import React from 'react';
import { Link } from 'react-router-dom';
import ViewDonations from './ViewDonations';
import {
  FaLeaf,
  FaSearch,
  FaHandHoldingHeart,
  FaArrowRight,
  FaUsers,
  FaUtensils,
  FaHeart,
} from 'react-icons/fa';

const NgoDashboard = ({ user }) => {
  if (!user || (user.role !== 'ngo' && user.role !== 'admin')) {
    return (
      <div className="max-w-xl mx-auto mt-12 p-8 text-center bg-white rounded-2xl border border-red-100 shadow-sm">
        <h2 className="text-xl font-bold text-red-600 mb-2">
          Access Denied
        </h2>
        <p className="text-gray-600">
          You must be an NGO or admin to view this dashboard.
        </p>
      </div>
    );
  }

  const displayName =
    user.name || user.displayName || user.email || 'Partner';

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
              <FaLeaf />
              ShareBite NGO Community
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold leading-tight">
              Welcome, {displayName}!
            </h1>

            <p className="mt-4 text-emerald-100 text-base sm:text-lg max-w-2xl leading-relaxed">
              Your organization can help turn surplus food into meaningful
              support for communities. Explore donations, claim available
              food, and help move us closer to Zero Hunger.
            </p>

            <div className="flex flex-col sm:flex-row gap-3 mt-8">
              <Link
                to="/view-donations"
                className="inline-flex items-center justify-center gap-3 px-6 py-3.5 rounded-xl bg-white text-emerald-800 font-bold hover:bg-emerald-50 transition shadow-sm"
              >
                <FaSearch />
                Browse Donations
                <FaArrowRight className="text-sm" />
              </Link>
            </div>
          </div>
        </section>

        {/* Mission highlights */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-10">
          <div className="bg-white rounded-2xl border border-gray-100 p-5 flex items-center gap-4 shadow-sm">
            <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0">
              <FaUtensils className="text-xl" />
            </div>
            <div>
              <h3 className="font-bold text-gray-900">Rescue Food</h3>
              <p className="text-sm text-gray-500">
                Find surplus food available nearby.
              </p>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-gray-100 p-5 flex items-center gap-4 shadow-sm">
            <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-700 flex items-center justify-center shrink-0">
              <FaUsers className="text-xl" />
            </div>
            <div>
              <h3 className="font-bold text-gray-900">Support People</h3>
              <p className="text-sm text-gray-500">
                Connect food with those who need it.
              </p>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-gray-100 p-5 flex items-center gap-4 shadow-sm">
            <div className="w-12 h-12 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
              <FaHeart className="text-xl" />
            </div>
            <div>
              <h3 className="font-bold text-gray-900">Create Impact</h3>
              <p className="text-sm text-gray-500">
                Help reduce food waste in your community.
              </p>
            </div>
          </div>
        </section>

        {/* Quick actions */}
        <section className="mb-10">
          <div className="mb-5">
            <p className="text-sm font-semibold text-emerald-700 uppercase tracking-widest">
              Your Organization
            </p>
            <h2 className="text-2xl font-bold text-gray-900 mt-1">
              Quick Actions
            </h2>
            <p className="text-gray-500 mt-1">
              Find and manage opportunities to help your community.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <Link
              to="/view-donations"
              className="group bg-white rounded-2xl border border-gray-100 p-6 sm:p-7 shadow-sm hover:shadow-md hover:border-emerald-200 transition"
            >
              <div className="flex items-start justify-between">
                <div className="w-14 h-14 rounded-2xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
                  <FaSearch className="text-2xl" />
                </div>
                <FaArrowRight className="text-gray-300 group-hover:text-emerald-700 group-hover:translate-x-1 transition" />
              </div>

              <h3 className="text-xl font-bold text-gray-900 mt-5">
                Browse Food Donations
              </h3>

              <p className="text-gray-500 mt-2 leading-relaxed">
                Explore food shared by donors. Use the available filters to
                find donations that suit your organization's needs.
              </p>

              <span className="inline-flex items-center gap-2 text-emerald-700 font-semibold text-sm mt-5">
                Explore listings <FaArrowRight />
              </span>
            </Link>

            <div className="bg-white rounded-2xl border border-gray-100 p-6 sm:p-7 shadow-sm">
              <div className="w-14 h-14 rounded-2xl bg-blue-50 text-blue-700 flex items-center justify-center">
                <FaHandHoldingHeart className="text-2xl" />
              </div>

              <h3 className="text-xl font-bold text-gray-900 mt-5">
                Claim Available Food
              </h3>

              <p className="text-gray-500 mt-2 leading-relaxed">
                When you find a suitable available donation, open its listing
                and use the claim action to coordinate with the donor.
              </p>

              <Link
                to="/view-donations"
                className="inline-flex items-center gap-2 text-emerald-700 font-semibold text-sm mt-5"
              >
                Find donations <FaArrowRight />
              </Link>
            </div>
          </div>
        </section>

        {/* Donation listings */}
        <section className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 sm:p-6">
          <div className="mb-6">
            <p className="text-sm font-semibold text-emerald-700 uppercase tracking-widest">
              Community Food Listings
            </p>
            <h2 className="text-2xl font-bold text-gray-900 mt-1">
              Explore Donations
            </h2>
            <p className="text-gray-500 mt-1">
              Browse donations and claim available food for your organization.
            </p>
          </div>

          <ViewDonations user={user} />
        </section>

        {/* Closing message */}
        <div className="text-center mt-10">
          <img
            src="/sharebite-logo.png"
            alt="ShareBite logo"
            className="w-12 h-12 object-contain mx-auto mb-3"
          />
          <p className="text-gray-600 font-medium">
            Together, we can make food sharing meaningful.
          </p>
          <p className="text-sm text-gray-400 mt-1">
            Share Food. Spread Hope.
          </p>
        </div>

      </div>
    </div>
  );
};

export default NgoDashboard;
