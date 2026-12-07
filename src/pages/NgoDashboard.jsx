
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
  FaClock,
  FaTimesCircle,
  FaCheckCircle,
  FaShieldAlt,
} from 'react-icons/fa';

const NgoDashboard = ({ user }) => {
  if (!user || !['ngo', 'admin'].includes(user.role)) {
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
        className={`mb-8 rounded-2xl border p-6 sm:p-8 ${
          isRejected
            ? 'border-red-200 bg-red-50'
            : 'border-amber-200 bg-amber-50'
        }`}
      >
        <div className="flex items-start gap-4">
          <div
            className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${
              isRejected
                ? 'bg-red-100 text-red-600'
                : 'bg-amber-100 text-amber-700'
            }`}
          >
            {isRejected ? (
              <FaTimesCircle className="text-xl" />
            ) : (
              <FaClock className="text-xl" />
            )}
          </div>

          <div className="min-w-0 flex-1">
            <h2
              className={`text-lg font-bold ${
                isRejected ? 'text-red-800' : 'text-amber-900'
              }`}
            >
              {isRejected
                ? 'NGO Verification Rejected'
                : 'Your NGO Account Is Awaiting Verification'}
            </h2>

            <p
              className={`mt-2 text-sm leading-6 ${
                isRejected ? 'text-red-700' : 'text-amber-800'
              }`}
            >
              {isRejected
                ? 'Your organization verification application was not approved. Please review the reason below and contact ShareBite administration if you need assistance.'
                : 'Thank you for registering with ShareBite. An administrator must verify your organization before you can claim food donations.'}
            </p>

            {isRejected && (
              <div className="mt-5 rounded-xl border border-red-200 bg-white p-4">
                <p className="text-sm font-bold text-red-800">
                  Administrator's rejection reason
                </p>
                <p className="mt-2 text-sm leading-6 text-gray-700">
                  {rejectionReason}
                </p>
              </div>
            )}

            <div className="mt-4 inline-flex items-center gap-2 rounded-full bg-white/80 px-3 py-2 text-sm font-semibold">
              <FaShieldAlt />
              Status: {isRejected ? 'Rejected' : 'Pending Review'}
            </div>
          </div>
        </div>
      </section>
    );
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8 sm:py-10">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <section className="relative mb-8 overflow-hidden rounded-3xl bg-emerald-800 p-7 text-white sm:p-10 lg:p-12">
          <div className="absolute -right-16 -top-20 h-72 w-72 rounded-full bg-emerald-700 opacity-60" />
          <div className="absolute -bottom-32 right-24 h-64 w-64 rounded-full bg-emerald-600 opacity-30" />

          <div className="relative z-10 max-w-3xl">
            <div className="mb-6 flex items-center gap-4">
              <div className="h-16 w-16 shrink-0 overflow-hidden rounded-2xl bg-white p-1.5 shadow-md">
                <img
                  src="/sharebite-logo.png"
                  alt="ShareBite logo"
                  className="h-full w-full object-contain"
                />
              </div>
              <div>
                <p className="text-xl font-bold">ShareBite</p>
                <p className="text-sm text-emerald-100">
                  Share Food. Spread Hope.
                </p>
              </div>
            </div>

            <div className="mb-6 inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-sm font-medium text-emerald-100">
              <FaLeaf />
              ShareBite NGO Community
            </div>

            <h1 className="text-3xl font-bold leading-tight sm:text-4xl lg:text-5xl">
              Welcome, {displayName}!
            </h1>

            <p className="mt-4 max-w-2xl text-base leading-relaxed text-emerald-100 sm:text-lg">
              Your organization can help turn surplus food into meaningful
              support for communities and move us closer to Zero Hunger.
            </p>

            {isVerified && (
              <div className="mt-6 inline-flex items-center gap-2 rounded-full bg-white/15 px-4 py-2 text-sm font-semibold text-white">
                <FaCheckCircle />
                {isAdmin ? 'Administrator Access' : 'Verified Organization'}
              </div>
            )}
          </div>
        </section>

        <StatusNotice />

        {isVerified && (
          <>
            <section className="mb-10 grid grid-cols-1 gap-4 md:grid-cols-3">
              <div className="flex items-center gap-4 rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                  <FaUtensils className="text-xl" />
                </div>
                <div>
                  <h3 className="font-bold text-gray-900">Rescue Food</h3>
                  <p className="text-sm text-gray-500">
                    Find available food donations.
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-4 rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
                  <FaUsers className="text-xl" />
                </div>
                <div>
                  <h3 className="font-bold text-gray-900">Support People</h3>
                  <p className="text-sm text-gray-500">
                    Connect food with those in need.
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-4 rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
                  <FaHeart className="text-xl" />
                </div>
                <div>
                  <h3 className="font-bold text-gray-900">Create Impact</h3>
                  <p className="text-sm text-gray-500">
                    Help reduce food waste.
                  </p>
                </div>
              </div>
            </section>

            <section className="mb-10">
              <div className="mb-5">
                <p className="text-sm font-semibold uppercase tracking-widest text-emerald-700">
                  Your Organization
                </p>
                <h2 className="mt-1 text-2xl font-bold text-gray-900">
                  Quick Actions
                </h2>
              </div>

              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                <Link
                  to="/view-donations"
                  className="group rounded-2xl border border-gray-100 bg-white p-6 shadow-sm transition hover:border-emerald-200 hover:shadow-md sm:p-7"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
                      <FaSearch className="text-2xl" />
                    </div>
                    <FaArrowRight className="text-gray-300 transition group-hover:translate-x-1 group-hover:text-emerald-700" />
                  </div>
                  <h3 className="mt-5 text-xl font-bold text-gray-900">
                    Browse Food Donations
                  </h3>
                  <p className="mt-2 leading-relaxed text-gray-500">
                    Explore food shared by donors and find donations suitable
                    for your organization.
                  </p>
                  <span className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-emerald-700">
                    Explore listings <FaArrowRight />
                  </span>
                </Link>

                <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm sm:p-7">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-700">
                    <FaHandHoldingHeart className="text-2xl" />
                  </div>
                  <h3 className="mt-5 text-xl font-bold text-gray-900">
                    Claim Available Food
                  </h3>
                  <p className="mt-2 leading-relaxed text-gray-500">
                    Claim suitable donations and coordinate collection with
                    the donor.
                  </p>
                  <Link
                    to="/view-donations"
                    className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-emerald-700"
                  >
                    Find donations <FaArrowRight />
                  </Link>
                </div>
              </div>
            </section>

            <section className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm sm:p-6">
              <div className="mb-6">
                <p className="text-sm font-semibold uppercase tracking-widest text-emerald-700">
                  Community Food Listings
                </p>
                <h2 className="mt-1 text-2xl font-bold text-gray-900">
                  Explore Donations
                </h2>
                <p className="mt-1 text-gray-500">
                  Browse donations and claim available food.
                </p>
              </div>

              <ViewDonations user={user} />
            </section>
          </>
        )}

        <div className="mt-10 text-center">
          <img
            src="/sharebite-logo.png"
            alt="ShareBite logo"
            className="mx-auto mb-3 h-12 w-12 object-contain"
          />
          <p className="font-medium text-gray-600">
            Together, we can make food sharing meaningful.
          </p>
          <p className="mt-1 text-sm text-gray-400">
            Share Food. Spread Hope.
          </p>
        </div>
      </div>
    </div>
  );
};

export default NgoDashboard;
