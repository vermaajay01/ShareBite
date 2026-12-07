
import React from 'react';
import { Link } from 'react-router-dom';
import ViewDonations from './ViewDonations';
import {
  FaSearch,
  FaHandHoldingHeart,
  FaArrowRight,
  FaUsers,
  FaUtensils,
  FaHeart,
  FaClock,
  FaTimesCircle,
  FaCheckCircle,
  FaShieldAlt,
} from 'react-icons/fa';

const NgoDashboard = ({ user }) => {
  if (!user || !['ngo', 'admin'].includes(user.role)) {
    return (
      <div className="mx-auto mt-8 max-w-xl rounded-2xl border border-red-100 bg-white p-6 text-center shadow-sm sm:mt-12 sm:p-8">
        <FaShieldAlt className="mx-auto mb-3 text-3xl text-red-500" />
        <h2 className="text-lg font-bold text-red-600 sm:text-xl">
          Access Denied
        </h2>
        <p className="mt-2 text-sm text-gray-600">
          You must be an NGO or admin to view this dashboard.
        </p>
      </div>
    );
  }

  const isAdmin = user.role === 'admin';
  const verificationStatus = user.verificationStatus || 'pending';
  const isRejected = verificationStatus === 'rejected';
  const isVerified = isAdmin || verificationStatus === 'verified';

  const displayName =
    user.organizationName ||
    user.name ||
    user.displayName ||
    user.email ||
    'Partner';

  const rejectionReason =
    user.verificationRejectionReason ||
    'No specific reason was provided. Please contact ShareBite administration.';

  const StatusNotice = () => {
    if (isVerified) return null;

    return (
      <section
        className={`mb-5 rounded-2xl border p-4 sm:mb-8 sm:p-6 ${
          isRejected
            ? 'border-red-200 bg-red-50'
            : 'border-amber-200 bg-amber-50'
        }`}
      >
        <div className="flex items-start gap-3 sm:gap-4">
          <div
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl sm:h-12 sm:w-12 ${
              isRejected
                ? 'bg-red-100 text-red-600'
                : 'bg-amber-100 text-amber-700'
            }`}
          >
            {isRejected ? (
              <FaTimesCircle className="text-lg sm:text-xl" />
            ) : (
              <FaClock className="text-lg sm:text-xl" />
            )}
          </div>

          <div className="min-w-0 flex-1">
            <h2
              className={`text-base font-bold sm:text-lg ${
                isRejected ? 'text-red-800' : 'text-amber-900'
              }`}
            >
              {isRejected
                ? 'NGO Verification Rejected'
                : 'Verification Pending'}
            </h2>

            <p
              className={`mt-2 text-sm leading-6 ${
                isRejected ? 'text-red-700' : 'text-amber-800'
              }`}
            >
              {isRejected
                ? 'Your organization verification was not approved. Review the reason below and contact ShareBite administration if you need assistance.'
                : 'Thank you for registering. An administrator must verify your organization before you can claim food donations.'}
            </p>

            {isRejected && (
              <div className="mt-4 rounded-xl border border-red-200 bg-white p-3 sm:p-4">
                <p className="text-sm font-bold text-red-800">
                  Rejection reason
                </p>
                <p className="mt-2 text-sm leading-6 text-gray-700">
                  {rejectionReason}
                </p>
              </div>
            )}

            <div
              className={`mt-4 inline-flex items-center gap-2 rounded-full bg-white/80 px-3 py-2 text-xs font-semibold sm:text-sm ${
                isRejected ? 'text-red-700' : 'text-amber-800'
              }`}
            >
              <FaShieldAlt />
              Status: {isRejected ? 'Rejected' : 'Pending Review'}
            </div>
          </div>
        </div>
      </section>
    );
  };

  return (
    <div className="min-h-screen bg-gray-50 py-4 sm:py-8">
      <div className="mx-auto max-w-7xl px-3 sm:px-6">

        {/* Welcome */}
        <section className="relative mb-5 overflow-hidden rounded-2xl bg-emerald-800 p-5 text-white sm:mb-8 sm:rounded-3xl sm:p-8 lg:p-10">
          <div className="pointer-events-none absolute -right-16 -top-20 h-48 w-48 rounded-full bg-emerald-700 opacity-60 sm:h-72 sm:w-72" />
          <div className="pointer-events-none absolute -bottom-24 right-20 h-48 w-48 rounded-full bg-emerald-600 opacity-30 sm:h-64 sm:w-64" />

          <div className="relative z-10 max-w-3xl">
            <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-xs font-medium text-emerald-100 sm:mb-5 sm:px-4 sm:py-2 sm:text-sm">
              <FaHandHoldingHeart />
              NGO Partner Dashboard
            </div>

            <h1 className="break-words text-2xl font-bold leading-tight sm:text-4xl lg:text-5xl">
              Welcome, {displayName}!
            </h1>

            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-emerald-100 sm:mt-4 sm:text-base lg:text-lg">
              Help turn surplus food into meaningful support for communities
              and move us closer to Zero Hunger.
            </p>

            {isVerified && (
              <div className="mt-4 inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-2 text-xs font-semibold text-white sm:mt-6 sm:px-4 sm:text-sm">
                <FaCheckCircle />
                {isAdmin ? 'Administrator Access' : 'Verified Organization'}
              </div>
            )}
          </div>
        </section>

        <StatusNotice />

        {isVerified && (
          <>
            {/* Impact highlights */}
            <section className="mb-6 grid grid-cols-3 gap-2 sm:mb-8 sm:gap-4">
              <div className="rounded-xl border border-gray-100 bg-white p-3 shadow-sm sm:flex sm:items-center sm:gap-3 sm:rounded-2xl sm:p-5">
                <div className="mx-auto mb-2 flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700 sm:mx-0 sm:mb-0 sm:h-12 sm:w-12">
                  <FaUtensils className="text-base sm:text-xl" />
                </div>
                <div className="text-center sm:text-left">
                  <h3 className="text-xs font-bold text-gray-900 sm:text-base">
                    Rescue Food
                  </h3>
                  <p className="mt-1 hidden text-xs text-gray-500 sm:block">
                    Find available donations.
                  </p>
                </div>
              </div>

              <div className="rounded-xl border border-gray-100 bg-white p-3 shadow-sm sm:flex sm:items-center sm:gap-3 sm:rounded-2xl sm:p-5">
                <div className="mx-auto mb-2 flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-blue-700 sm:mx-0 sm:mb-0 sm:h-12 sm:w-12">
                  <FaUsers className="text-base sm:text-xl" />
                </div>
                <div className="text-center sm:text-left">
                  <h3 className="text-xs font-bold text-gray-900 sm:text-base">
                    Support People
                  </h3>
                  <p className="mt-1 hidden text-xs text-gray-500 sm:block">
                    Connect food with people.
                  </p>
                </div>
              </div>

              <div className="rounded-xl border border-gray-100 bg-white p-3 shadow-sm sm:flex sm:items-center sm:gap-3 sm:rounded-2xl sm:p-5">
                <div className="mx-auto mb-2 flex h-9 w-9 items-center justify-center rounded-xl bg-amber-50 text-amber-600 sm:mx-0 sm:mb-0 sm:h-12 sm:w-12">
                  <FaHeart className="text-base sm:text-xl" />
                </div>
                <div className="text-center sm:text-left">
                  <h3 className="text-xs font-bold text-gray-900 sm:text-base">
                    Create Impact
                  </h3>
                  <p className="mt-1 hidden text-xs text-gray-500 sm:block">
                    Help reduce food waste.
                  </p>
                </div>
              </div>
            </section>

            {/* Quick actions */}
            <section className="mb-6 sm:mb-8">
              <div className="mb-3 sm:mb-5">
                <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700">
                  Your Organization
                </p>
                <h2 className="mt-1 text-xl font-bold text-gray-900 sm:text-2xl">
                  Quick Actions
                </h2>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-5">
                <Link
                  to="/view-donations"
                  className="group flex items-center gap-4 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm transition active:scale-[0.99] hover:border-emerald-200 hover:shadow-md sm:block sm:p-6"
                >
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700 sm:h-14 sm:w-14 sm:rounded-2xl">
                    <FaSearch className="text-xl sm:text-2xl" />
                  </div>

                  <div className="min-w-0 flex-1">
                    <h3 className="text-sm font-bold text-gray-900 sm:mt-5 sm:text-xl">
                      Browse Food Donations
                    </h3>
                    <p className="mt-1 text-xs leading-5 text-gray-500 sm:mt-2 sm:text-sm sm:leading-relaxed">
                      Explore food shared by donors and find suitable
                      donations.
                    </p>
                    <span className="mt-2 inline-flex items-center gap-2 text-xs font-semibold text-emerald-700 sm:mt-5 sm:text-sm">
                      Explore listings <FaArrowRight />
                    </span>
                  </div>

                  <FaArrowRight className="shrink-0 text-gray-300 sm:hidden" />
                </Link>

                <Link
                  to="/view-donations"
                  className="group flex items-center gap-4 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm transition active:scale-[0.99] hover:border-blue-200 hover:shadow-md sm:block sm:p-6"
                >
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-700 sm:h-14 sm:w-14 sm:rounded-2xl">
                    <FaHandHoldingHeart className="text-xl sm:text-2xl" />
                  </div>

                  <div className="min-w-0 flex-1">
                    <h3 className="text-sm font-bold text-gray-900 sm:mt-5 sm:text-xl">
                      Claim Available Food
                    </h3>
                    <p className="mt-1 text-xs leading-5 text-gray-500 sm:mt-2 sm:text-sm sm:leading-relaxed">
                      Claim suitable donations and coordinate collection
                      with donors.
                    </p>
                    <span className="mt-2 inline-flex items-center gap-2 text-xs font-semibold text-emerald-700 sm:mt-5 sm:text-sm">
                      Find donations <FaArrowRight />
                    </span>
                  </div>

                  <FaArrowRight className="shrink-0 text-gray-300 sm:hidden" />
                </Link>
              </div>
            </section>

            {/* Donations */}
            <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white p-3 shadow-sm sm:p-6">
              <div className="mb-4 sm:mb-6">
                <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700">
                  Community Food Listings
                </p>
                <h2 className="mt-1 text-xl font-bold text-gray-900 sm:text-2xl">
                  Explore Donations
                </h2>
                <p className="mt-1 text-xs text-gray-500 sm:text-sm">
                  Browse donations and claim available food.
                </p>
              </div>

              <ViewDonations user={user} />
            </section>
          </>
        )}

        <p className="mt-6 pb-2 text-center text-xs font-medium text-gray-500 sm:mt-10 sm:text-sm">
          Together, we can make food sharing meaningful.
        </p>
      </div>
    </div>
  );
};

export default NgoDashboard;
