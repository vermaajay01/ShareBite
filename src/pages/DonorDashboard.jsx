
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
      <div className="mx-auto mt-8 max-w-xl rounded-2xl border border-red-100 bg-white p-6 text-center shadow-sm sm:mt-12 sm:p-8">
        <h2 className="mb-2 text-lg font-bold text-red-600">
          Access Denied
        </h2>
        <p className="text-sm text-gray-600">
          You must be a donor or admin to view this dashboard.
        </p>
      </div>
    );
  }

  const displayName = user.name || user.displayName || user.email || 'Donor';

  return (
    <main className="min-h-screen bg-[#f5f8f5] px-3 py-4 sm:px-6 sm:py-8">
      <div className="mx-auto max-w-7xl space-y-5 sm:space-y-8">

        {/* Welcome */}
        <section className="relative overflow-hidden rounded-2xl bg-[#153d2b] p-5 text-white sm:rounded-3xl sm:p-9 lg:p-12">
          <div className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full bg-emerald-400/10 sm:h-72 sm:w-72" />
          <div className="pointer-events-none absolute -bottom-24 right-20 h-48 w-48 rounded-full bg-lime-300/10 sm:h-64 sm:w-64" />

          <div className="relative z-10 max-w-3xl">
            <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-[11px] font-medium text-emerald-100 sm:mb-5 sm:text-sm">
              <FaLeaf />
              Donor Dashboard
            </div>

            <h1 className="text-2xl font-extrabold leading-tight sm:text-4xl lg:text-5xl">
              Welcome back, {displayName}!
            </h1>

            <p className="mt-2 max-w-2xl text-xs leading-5 text-emerald-100/80 sm:mt-4 sm:text-base sm:leading-7">
              Every meal you share makes a difference. Manage your donations
              and help create a community with less food waste.
            </p>

            <div className="mt-5 grid grid-cols-2 gap-2.5 sm:mt-7 sm:flex sm:gap-3">
              <Link
                to="/donate"
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-white px-3 py-3 text-xs font-bold text-emerald-900 transition hover:bg-emerald-50 sm:px-6 sm:text-sm"
              >
                <FaHandHoldingHeart />
                Donate Food
                <FaArrowRight className="text-[10px]" />
              </Link>

              <Link
                to="/view-donations"
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-white/25 bg-white/5 px-3 py-3 text-xs font-semibold text-white transition hover:bg-white/10 sm:px-6 sm:text-sm"
              >
                <FaSearch />
                Explore Food
              </Link>
            </div>
          </div>
        </section>

        {/* Mission highlights */}
        <section className="grid grid-cols-3 gap-2.5 sm:gap-4">
          <div className="rounded-xl border border-gray-100 bg-white p-3 text-center shadow-sm sm:flex sm:items-center sm:gap-3 sm:p-5 sm:text-left">
            <div className="mx-auto mb-2 flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700 sm:mx-0 sm:mb-0 sm:h-11 sm:w-11 sm:rounded-xl">
              <FaUtensils />
            </div>
            <div>
              <h3 className="text-[11px] font-bold text-gray-900 sm:text-sm">
                Share Food
              </h3>
              <p className="hidden text-xs text-gray-500 sm:block">
                Give surplus food a purpose.
              </p>
            </div>
          </div>

          <div className="rounded-xl border border-gray-100 bg-white p-3 text-center shadow-sm sm:flex sm:items-center sm:gap-3 sm:p-5 sm:text-left">
            <div className="mx-auto mb-2 flex h-9 w-9 items-center justify-center rounded-lg bg-amber-50 text-amber-600 sm:mx-0 sm:mb-0 sm:h-11 sm:w-11 sm:rounded-xl">
              <FaHeart />
            </div>
            <div>
              <h3 className="text-[11px] font-bold text-gray-900 sm:text-sm">
                Spread Hope
              </h3>
              <p className="hidden text-xs text-gray-500 sm:block">
                Support your community.
              </p>
            </div>
          </div>

          <div className="rounded-xl border border-gray-100 bg-white p-3 text-center shadow-sm sm:flex sm:items-center sm:gap-3 sm:p-5 sm:text-left">
            <div className="mx-auto mb-2 flex h-9 w-9 items-center justify-center rounded-lg bg-blue-50 text-blue-600 sm:mx-0 sm:mb-0 sm:h-11 sm:w-11 sm:rounded-xl">
              <FaLeaf />
            </div>
            <div>
              <h3 className="text-[11px] font-bold text-gray-900 sm:text-sm">
                Reduce Waste
              </h3>
              <p className="hidden text-xs text-gray-500 sm:block">
                Build a better future.
              </p>
            </div>
          </div>
        </section>

        {/* Quick Actions */}
        <section>
          <div className="mb-3 sm:mb-5">
            <p className="text-[10px] font-bold uppercase tracking-widest text-emerald-700 sm:text-xs">
              Get Started
            </p>
            <h2 className="mt-1 text-xl font-extrabold text-gray-900 sm:text-2xl">
              Quick Actions
            </h2>
            <p className="mt-1 text-xs text-gray-500 sm:text-sm">
              Choose what you'd like to do next.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:gap-5">
            <Link
              to="/donate"
              className="group rounded-xl border border-gray-100 bg-white p-3 shadow-sm transition hover:border-emerald-200 hover:shadow-md sm:rounded-2xl sm:p-6"
            >
              <div className="flex items-center justify-between">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-lg text-emerald-700 sm:h-12 sm:w-12 sm:text-xl">
                  <FaHandHoldingHeart />
                </div>
                <FaArrowRight className="text-xs text-gray-300 transition group-hover:translate-x-1 group-hover:text-emerald-600" />
              </div>

              <h3 className="mt-3 text-sm font-bold text-gray-900 sm:mt-5 sm:text-lg">
                New Donation
              </h3>

              <p className="mt-1 text-[11px] leading-5 text-gray-500 sm:text-sm">
                Share surplus food with people who need it.
              </p>

              <span className="mt-3 inline-flex items-center gap-1.5 text-[11px] font-bold text-emerald-700 sm:mt-5 sm:text-sm">
                Donate now <FaArrowRight />
              </span>
            </Link>

            <Link
              to="/view-donations"
              className="group rounded-xl border border-gray-100 bg-white p-3 shadow-sm transition hover:border-emerald-200 hover:shadow-md sm:rounded-2xl sm:p-6"
            >
              <div className="flex items-center justify-between">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-lg text-blue-700 sm:h-12 sm:w-12 sm:text-xl">
                  <FaSearch />
                </div>
                <FaArrowRight className="text-xs text-gray-300 transition group-hover:translate-x-1 group-hover:text-emerald-600" />
              </div>

              <h3 className="mt-3 text-sm font-bold text-gray-900 sm:mt-5 sm:text-lg">
                Explore Food
              </h3>

              <p className="mt-1 text-[11px] leading-5 text-gray-500 sm:text-sm">
                Browse available food donations.
              </p>

              <span className="mt-3 inline-flex items-center gap-1.5 text-[11px] font-bold text-emerald-700 sm:mt-5 sm:text-sm">
                Explore <FaArrowRight />
              </span>
            </Link>
          </div>
        </section>

        {/* My Donations */}
        <section className="overflow-hidden rounded-xl border border-gray-100 bg-white p-3 shadow-sm sm:rounded-2xl sm:p-6">
          <div className="mb-4 sm:mb-6">
            <p className="text-[10px] font-bold uppercase tracking-widest text-emerald-700 sm:text-xs">
              Your Activity
            </p>
            <h2 className="mt-1 text-xl font-extrabold text-gray-900 sm:text-2xl">
              My Donations
            </h2>
            <p className="mt-1 text-xs text-gray-500 sm:text-sm">
              Track and manage the food you have shared.
            </p>
          </div>

          <MyDonations user={user} />
        </section>

        {/* Closing message */}
        <p className="pb-2 text-center text-xs font-medium text-gray-400 sm:text-sm">
          Thank you for helping make a difference.
        </p>

      </div>
    </main>
  );
};

export default DonorDashboard;
