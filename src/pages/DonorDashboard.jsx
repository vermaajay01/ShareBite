
import React from 'react';
import { Link } from 'react-router-dom';
import MyDonations from './MyDonations';
import {
  FaHandHoldingHeart,
  FaSearch,
  FaLeaf,
  FaArrowRight,
  FaHeart,
  FaUtensils,
} from 'react-icons/fa';

const DonorDashboard = ({ user }) => {
  if (!user || (user.role !== 'donor' && user.role !== 'admin')) {
    return (
      <div className="max-w-xl mx-auto mt-12 p-8 text-center bg-white rounded-2xl border border-red-100 shadow-sm">
        <h2 className="text-xl font-bold text-red-600 mb-2">
          Access Denied
        </h2>
        <p className="text-gray-600">
          You must be a donor or admin to view this dashboard.
        </p>
      </div>
    );
  }

  const displayName = user.name || user.displayName || user.email || 'Donor';

  return (
    <div className="min-h-screen bg-gray-50 py-8 sm:py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">

        {/* Welcome Section */}
        <section className="relative overflow-hidden rounded-3xl bg-emerald-800 text-white p-7 sm:p-10 lg:p-12 mb-8">
          <div className="absolute -right-16 -top-20 w-72 h-72 rounded-full bg-emerald-700 opacity-60" />
          <div className="absolute right-24 -bottom-32 w-64 h-64 rounded-full bg-emerald-600 opacity-30" />

          <div className="relative z-10 max-w-3xl">

            {/* ShareBite Branding */}
            <div className="flex items-center gap-3 mb-7">
              <div className="w-14 h-14 rounded-2xl bg-white p-1.5 shadow-md overflow-hidden">
                <img
                  src="/sharebite-logo.png"
                  alt="ShareBite logo"
                  className="w-full h-full object-contain"
                />
              </div>

              <div>
                <p className="text-xl font-extrabold tracking-tight">
                  Share<span className="text-emerald-200">Bite</span>
                </p>
                <p className="text-xs text-emerald-100 font-medium tracking-wide">
                  Share Food. Spread Hope.
                </p>
              </div>
            </div>

            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 text-emerald-100 text-sm font-medium mb-6">
              <FaLeaf />
              ShareBite Community
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold leading-tight">
              Welcome back, {displayName}!
            </h1>

            <p className="mt-4 text-emerald-100 text-base sm:text-lg max-w-2xl leading-relaxed">
              Every meal you share makes a difference. Manage your donations,
              connect with your community, and help create a world with less
              food waste.
            </p>

            <div className="flex flex-col sm:flex-row gap-3 mt-8">
              <Link
                to="/donate"
                className="inline-flex items-center justify-center gap-3 px-6 py-3.5 rounded-xl bg-white text-emerald-800 font-bold hover:bg-emerald-50 transition shadow-sm"
              >
                <FaHandHoldingHeart />
                Donate Food
                <FaArrowRight className="text-sm" />
              </Link>

              <Link
                to="/view-donations"
                className="inline-flex items-center justify-center gap-3 px-6 py-3.5 rounded-xl border border-white/30 text-white font-semibold hover:bg-white/10 transition"
              >
                <FaSearch />
                Explore Donations
              </Link>
            </div>
          </div>
        </section>

        {/* Mission Message */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-10">
          <div className="bg-white rounded-2xl border border-gray-100 p-5 flex items-center gap-4 shadow-sm">
            <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0">
              <FaUtensils className="text-xl" />
            </div>
            <div>
              <h3 className="font-bold text-gray-900">Share Food</h3>
              <p className="text-sm text-gray-500">
                Give surplus food a purpose.
              </p>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-gray-100 p-5 flex items-center gap-4 shadow-sm">
            <div className="w-12 h-12 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
              <FaHeart className="text-xl" />
            </div>
            <div>
              <h3 className="font-bold text-gray-900">Spread Hope</h3>
              <p className="text-sm text-gray-500">
                Support people in your community.
              </p>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-gray-100 p-5 flex items-center gap-4 shadow-sm">
            <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
              <FaLeaf className="text-xl" />
            </div>
            <div>
              <h3 className="font-bold text-gray-900">Reduce Waste</h3>
              <p className="text-sm text-gray-500">
                Help build a sustainable future.
              </p>
            </div>
          </div>
        </section>

        {/* Quick Actions */}
        <section className="mb-10">
          <div className="mb-5">
            <p className="text-sm font-semibold text-emerald-700 uppercase tracking-widest">
              Get Started
            </p>
            <h2 className="text-2xl font-bold text-gray-900 mt-1">
              Quick Actions
            </h2>
            <p className="text-gray-500 mt-1">
              Everything you need to manage your food donations.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <Link
              to="/donate"
              className="group bg-white rounded-2xl border border-gray-100 p-6 sm:p-7 shadow-sm hover:shadow-md hover:border-emerald-200 transition"
            >
              <div className="flex items-start justify-between">
                <div className="w-14 h-14 rounded-2xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
                  <FaHandHoldingHeart className="text-2xl" />
                </div>
                <FaArrowRight className="text-gray-300 group-hover:text-emerald-700 group-hover:translate-x-1 transition" />
              </div>

              <h3 className="text-xl font-bold text-gray-900 mt-5">
                Make a New Donation
              </h3>

              <p className="text-gray-500 mt-2 leading-relaxed">
                Share your surplus food with people who need it. Create a
                donation listing in just a few steps.
              </p>

              <span className="inline-flex items-center gap-2 text-emerald-700 font-semibold text-sm mt-5">
                Start donating <FaArrowRight />
              </span>
            </Link>

            <Link
              to="/view-donations"
              className="group bg-white rounded-2xl border border-gray-100 p-6 sm:p-7 shadow-sm hover:shadow-md hover:border-emerald-200 transition"
            >
              <div className="flex items-start justify-between">
                <div className="w-14 h-14 rounded-2xl bg-blue-50 text-blue-700 flex items-center justify-center">
                  <FaSearch className="text-2xl" />
                </div>
                <FaArrowRight className="text-gray-300 group-hover:text-emerald-700 group-hover:translate-x-1 transition" />
              </div>

              <h3 className="text-xl font-bold text-gray-900 mt-5">
                View All Donations
              </h3>

              <p className="text-gray-500 mt-2 leading-relaxed">
                Explore food listings shared by the community and discover
                opportunities to help.
              </p>

              <span className="inline-flex items-center gap-2 text-emerald-700 font-semibold text-sm mt-5">
                Explore donations <FaArrowRight />
              </span>
            </Link>
          </div>
        </section>

        {/* My Donations */}
        <section className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 sm:p-6">
          <div className="mb-6">
            <p className="text-sm font-semibold text-emerald-700 uppercase tracking-widest">
              Your Activity
            </p>
            <h2 className="text-2xl font-bold text-gray-900 mt-1">
              Manage Your Donations
            </h2>
            <p className="text-gray-500 mt-1">
              Track, edit, and manage the food you have shared.
            </p>
          </div>

          <MyDonations user={user} />
        </section>

        {/* Closing Message */}
        <div className="text-center mt-10">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-white border border-emerald-100 shadow-sm p-1 mb-3">
            <img
              src="/sharebite-logo.png"
              alt="ShareBite"
              className="w-full h-full object-contain"
            />
          </div>

          <p className="text-gray-600 font-medium">
            Thank you for being part of ShareBite.
          </p>
          <p className="text-sm text-gray-400 mt-1">
            Share Food. Spread Hope.
          </p>
        </div>

      </div>
    </div>
  );
};

export default DonorDashboard;
