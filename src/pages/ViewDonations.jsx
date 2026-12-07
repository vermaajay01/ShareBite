
import React, { useEffect, useMemo, useState } from 'react';
import { db } from '../firebase-config';
import {
  collection,
  query,
  where,
  onSnapshot,
  doc,
  updateDoc,
  orderBy,
} from 'firebase/firestore';
import {
  FaSearch,
  FaFilter,
  FaSortAmountDown,
  FaMapMarkerAlt,
  FaCalendarAlt,
  FaPhoneAlt,
  FaCheckCircle,
  FaClock,
  FaUtensils,
  FaExclamationCircle,
  FaTimes,
} from 'react-icons/fa';

const categoryOptions = [
  { value: 'cooked', label: 'Cooked Food' },
  { value: 'raw_produce', label: 'Raw Produce' },
  { value: 'packaged', label: 'Packaged Food' },
  { value: 'baked', label: 'Baked Goods' },
  { value: 'dairy', label: 'Dairy' },
  { value: 'meat', label: 'Meat' },
  { value: 'other', label: 'Other' },
];

const formatDate = (value) => {
  if (!value) return 'Not available';

  try {
    const date =
      typeof value?.toDate === 'function'
        ? value.toDate()
        : new Date(value);

    if (Number.isNaN(date.getTime())) return 'Not available';

    return date.toLocaleString();
  } catch {
    return 'Not available';
  }
};

const formatExpiryDate = (value) => {
  if (!value) return 'Not specified';

  const date = new Date(`${value}T00:00:00`);

  if (Number.isNaN(date.getTime())) return value;

  return date.toLocaleDateString(undefined, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
};

const ViewDonations = ({ user }) => {
  const [donations, setDonations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionLoading, setActionLoading] = useState(null);
  const [actionError, setActionError] = useState('');

  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterCategory, setFilterCategory] = useState('all');
  const [sortBy, setSortBy] = useState('createdAt_desc');

  // NGO verification permissions
  const isVerifiedNgo =
    user?.role === 'ngo' &&
    user?.verificationStatus === 'verified';

  const canClaimDonations =
    user?.role === 'admin' || isVerifiedNgo;

  useEffect(() => {
    if (!user) {
      setDonations([]);
      setLoading(false);
      setError('Please log in to view available donations.');
      return;
    }

    setLoading(true);
    setError('');

    const constraints = [];

    if (filterStatus !== 'all') {
      constraints.push(where('status', '==', filterStatus));
    }

    if (filterCategory !== 'all') {
      constraints.push(where('category', '==', filterCategory));
    }

    switch (sortBy) {
      case 'createdAt_asc':
        constraints.push(orderBy('createdAt', 'asc'));
        break;
      case 'expiryDate_asc':
        constraints.push(orderBy('expiryDate', 'asc'));
        break;
      case 'expiryDate_desc':
        constraints.push(orderBy('expiryDate', 'desc'));
        break;
      case 'createdAt_desc':
      default:
        constraints.push(orderBy('createdAt', 'desc'));
        break;
    }

    const donationsQuery = query(
      collection(db, 'donations'),
      ...constraints
    );

    const unsubscribe = onSnapshot(
      donationsQuery,
      (snapshot) => {
        const donationsData = snapshot.docs.map((donationDoc) => ({
          id: donationDoc.id,
          ...donationDoc.data(),
        }));

        setDonations(donationsData);
        setLoading(false);
        setError('');
      },
      (err) => {
        console.error('Error fetching donations:', err);
        setError(
          'Unable to load donations. Please check your connection and Firebase permissions.'
        );
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [user, filterStatus, filterCategory, sortBy]);

  const filteredDonations = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();

    if (!term) return donations;

    return donations.filter((donation) => {
      const searchableFields = [
        donation.foodItem,
        donation.notes,
        donation.category,
        donation.pickupLocation,
        donation.donorName,
      ];

      return searchableFields.some((field) =>
        String(field || '').toLowerCase().includes(term)
      );
    });
  }, [donations, searchTerm]);

  const handleClaimDonation = async (donation) => {
    if (!user?.uid) {
      setActionError('Please log in to claim a donation.');
      return;
    }

    if (!canClaimDonations) {
      setActionError(
        user.role === 'ngo'
          ? 'Your NGO must be verified before you can claim donations.'
          : 'Only verified NGOs or admins can claim donations.'
      );
      return;
    }

    if (user.uid === donation.donorId) {
      setActionError('You cannot claim your own donation.');
      return;
    }

    if (donation.status !== 'available') {
      setActionError('This donation is no longer available.');
      return;
    }

    const confirmed = window.confirm(
      'Are you sure you want to claim this donation?'
    );

    if (!confirmed) return;

    setActionLoading(donation.id);
    setActionError('');

    try {
      await updateDoc(doc(db, 'donations', donation.id), {
        status: 'claimed',
        claimedBy: user.uid,
        claimedByEmail: user.email || '',
        claimedByName: user.name || user.displayName || 'NGO',
        claimedAt: new Date().toISOString(),
      });
    } catch (err) {
      console.error('Error claiming donation:', err);
      setActionError(
        'Could not claim this donation. It may already have been claimed, or your Firebase permissions may not allow this action.'
      );
    } finally {
      setActionLoading(null);
    }
  };

  const handleMarkCollected = async (donation) => {
    if (!user?.uid) {
      setActionError('Please log in to continue.');
      return;
    }

    if (
      user.uid !== donation.donorId &&
      user.role !== 'admin'
    ) {
      setActionError(
        'Only the donor or an admin can mark this donation as collected.'
      );
      return;
    }

    if (donation.status !== 'claimed') {
      setActionError('Only claimed donations can be marked as collected.');
      return;
    }

    const confirmed = window.confirm(
      'Are you sure you want to mark this donation as collected?'
    );

    if (!confirmed) return;

    setActionLoading(donation.id);
    setActionError('');

    try {
      await updateDoc(doc(db, 'donations', donation.id), {
        status: 'collected',
        collectedBy: user.uid,
        collectedByEmail: user.email || '',
        collectedByName: user.name || user.displayName || 'User',
        collectedAt: new Date().toISOString(),
      });
    } catch (err) {
      console.error('Error marking donation as collected:', err);
      setActionError(
        'Could not update the donation. Please check your Firebase permissions and try again.'
      );
    } finally {
      setActionLoading(null);
    }
  };

  const getStatusStyle = (status) => {
    switch (status) {
      case 'available':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'claimed':
        return 'bg-blue-50 text-blue-700 border-blue-200';
      case 'collected':
        return 'bg-gray-100 text-gray-600 border-gray-200';
      default:
        return 'bg-gray-100 text-gray-600 border-gray-200';
    }
  };

  const getCategoryLabel = (category) => {
    return (
      categoryOptions.find((item) => item.value === category)?.label ||
      category ||
      'Other'
    );
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center">
        <div className="w-12 h-12 border-4 border-emerald-100 border-t-emerald-600 rounded-full animate-spin" />
        <p className="mt-4 text-gray-500 font-medium">
          Loading food donations...
        </p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-2xl mx-auto mt-12 p-8 bg-white rounded-2xl border border-red-100 text-center shadow-sm">
        <FaExclamationCircle className="text-red-500 text-3xl mx-auto mb-4" />
        <h2 className="text-xl font-bold text-gray-800 mb-2">
          Unable to load donations
        </h2>
        <p className="text-gray-600">{error}</p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      {/* Page heading */}
      <div className="text-center mb-10">
        <div className="inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-white p-2 shadow-md shadow-emerald-900/10 mb-4 overflow-hidden">
          <img
            src="/sharebite-logo.png"
            alt="ShareBite logo"
            className="w-full h-full object-contain"
          />
        </div>

        <p className="text-sm font-semibold tracking-widest uppercase text-emerald-700 mb-2">
          Make a Difference
        </p>

        <h1 className="text-3xl sm:text-4xl font-bold text-gray-900">
          Explore Food Donations
        </h1>

        <p className="mt-3 max-w-2xl mx-auto text-gray-500">
          Discover food shared by generous donors and help make sure it reaches
          people who need it.
        </p>
      </div>

      {/* NGO verification notice */}
      {user?.role === 'ngo' && !isVerifiedNgo && (
        <div className="mb-8 p-5 rounded-2xl border border-amber-200 bg-amber-50">
          <div className="flex items-start gap-3">
            <FaExclamationCircle className="text-amber-600 text-xl mt-1 shrink-0" />

            <div>
              <h2 className="font-bold text-amber-900">
                NGO Verification Required
              </h2>

              <p className="text-sm text-amber-800 mt-1">
                {user?.verificationStatus === 'rejected'
                  ? 'Your NGO verification was rejected. Please contact the administrator for clarification.'
                  : 'Your NGO account is awaiting verification. You can browse donations, but claiming donations will be available after approval.'}
              </p>

              {user?.verificationStatus === 'rejected' &&
                user?.verificationRejectionReason && (
                  <p className="text-sm text-amber-900 mt-2">
                    <strong>Reason:</strong>{' '}
                    {user.verificationRejectionReason}
                  </p>
                )}

              <p className="text-xs text-amber-700 mt-2 font-medium">
                Status:{' '}
                {user?.verificationStatus || 'Pending'}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        <div className="bg-white border border-gray-100 rounded-2xl p-5 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
              <FaUtensils />
            </div>
            <div>
              <p className="text-sm text-gray-500">Total Matching</p>
              <p className="text-2xl font-bold text-gray-900">
                {filteredDonations.length}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white border border-gray-100 rounded-2xl p-5 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-blue-50 text-blue-700 flex items-center justify-center">
              <FaClock />
            </div>
            <div>
              <p className="text-sm text-gray-500">Available</p>
              <p className="text-2xl font-bold text-gray-900">
                {donations.filter((item) => item.status === 'available').length}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white border border-gray-100 rounded-2xl p-5 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-purple-50 text-purple-700 flex items-center justify-center">
              <FaCheckCircle />
            </div>
            <div>
              <p className="text-sm text-gray-500">Collected</p>
              <p className="text-2xl font-bold text-gray-900">
                {donations.filter((item) => item.status === 'collected').length}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 sm:p-6 mb-8">
        <div className="flex items-center gap-2 mb-5">
          <FaFilter className="text-emerald-700" />
          <h2 className="text-lg font-bold text-gray-900">
            Find the Right Donation
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="lg:col-span-1">
            <label
              htmlFor="donation-search"
              className="block text-sm font-semibold text-gray-700 mb-2"
            >
              Search
            </label>
            <div className="relative">
              <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                id="donation-search"
                type="text"
                placeholder="Food, notes, location..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-10 py-3 rounded-xl border border-gray-200 bg-gray-50 text-gray-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
              />
              {searchTerm && (
                <button
                  type="button"
                  onClick={() => setSearchTerm('')}
                  aria-label="Clear search"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700"
                >
                  <FaTimes />
                </button>
              )}
            </div>
          </div>

          <div>
            <label
              htmlFor="filter-status"
              className="block text-sm font-semibold text-gray-700 mb-2"
            >
              Status
            </label>
            <select
              id="filter-status"
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="w-full py-3 px-3 rounded-xl border border-gray-200 bg-gray-50 text-gray-800 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            >
              <option value="all">All Statuses</option>
              <option value="available">Available</option>
              <option value="claimed">Claimed</option>
              <option value="collected">Collected</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="filter-category"
              className="block text-sm font-semibold text-gray-700 mb-2"
            >
              Food Category
            </label>
            <select
              id="filter-category"
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
              className="w-full py-3 px-3 rounded-xl border border-gray-200 bg-gray-50 text-gray-800 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            >
              <option value="all">All Categories</option>
              {categoryOptions.map((category) => (
                <option key={category.value} value={category.value}>
                  {category.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="sort-donations"
              className="flex items-center gap-2 text-sm font-semibold text-gray-700 mb-2"
            >
              <FaSortAmountDown className="text-gray-400" />
              Sort By
            </label>
            <select
              id="sort-donations"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="w-full py-3 px-3 rounded-xl border border-gray-200 bg-gray-50 text-gray-800 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            >
              <option value="createdAt_desc">Most Recent</option>
              <option value="createdAt_asc">Oldest First</option>
              <option value="expiryDate_asc">Expiring Soon</option>
              <option value="expiryDate_desc">Latest Expiry</option>
            </select>
          </div>
        </div>
      </div>

      {/* Action feedback */}
      {actionError && (
        <div className="flex items-start justify-between gap-3 mb-6 p-4 rounded-xl bg-red-50 border border-red-100 text-red-700">
          <div className="flex items-start gap-2">
            <FaExclamationCircle className="mt-1 shrink-0" />
            <p className="text-sm">{actionError}</p>
          </div>
          <button
            type="button"
            onClick={() => setActionError('')}
            aria-label="Dismiss error"
            className="text-red-500 hover:text-red-700"
          >
            <FaTimes />
          </button>
        </div>
      )}

      {/* Donation cards */}
      {filteredDonations.length === 0 ? (
        <div className="bg-white border border-gray-100 rounded-2xl p-10 text-center shadow-sm">
          <div className="w-20 h-20 rounded-2xl bg-white p-2 shadow-md shadow-emerald-900/10 flex items-center justify-center mx-auto mb-4 overflow-hidden">
            <img
              src="/sharebite-logo.png"
              alt="ShareBite logo"
              className="w-full h-full object-contain"
            />
          </div>

          <h3 className="text-xl font-bold text-gray-900 mb-2">
            No donations found
          </h3>

          <p className="text-gray-500 max-w-md mx-auto">
            We couldn't find any donations matching your current search or
            filters. Try changing your filters or check back later.
          </p>

          <button
            type="button"
            onClick={() => {
              setSearchTerm('');
              setFilterStatus('all');
              setFilterCategory('all');
              setSortBy('createdAt_desc');
            }}
            className="mt-5 px-5 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-semibold transition"
          >
            Clear All Filters
          </button>
        </div>
      ) : (
        <>
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-xl font-bold text-gray-900">
              Available Listings
            </h2>
            <span className="text-sm text-gray-500">
              {filteredDonations.length} result
              {filteredDonations.length !== 1 ? 's' : ''}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {filteredDonations.map((donation) => (
              <article
                key={donation.id}
                className="bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow overflow-hidden flex flex-col"
              >
                <div className="h-2 bg-emerald-600" />

                <div className="p-5 sm:p-6 flex flex-col flex-1">
                  <div className="flex items-start justify-between gap-3 mb-4">
                    <div className="min-w-0">
                      <span className="inline-block text-xs font-semibold uppercase tracking-wide text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full mb-3">
                        {getCategoryLabel(donation.category)}
                      </span>

                      <h3 className="text-xl font-bold text-gray-900 break-words">
                        {donation.foodItem || 'Food Donation'}
                      </h3>
                    </div>

                    <span
                      className={`shrink-0 text-xs font-bold px-3 py-1.5 rounded-full border capitalize ${getStatusStyle(
                        donation.status
                      )}`}
                    >
                      {donation.status || 'Unknown'}
                    </span>
                  </div>

                  <div className="space-y-3 text-sm text-gray-600">
                    <div className="flex items-start gap-3">
                      <FaUtensils className="mt-1 text-emerald-600 shrink-0" />
                      <p>
                        <span className="font-semibold text-gray-800">
                          Quantity:
                        </span>{' '}
                        {donation.quantity || 'Not specified'}
                      </p>
                    </div>

                    <div className="flex items-start gap-3">
                      <FaCalendarAlt className="mt-1 text-emerald-600 shrink-0" />
                      <p>
                        <span className="font-semibold text-gray-800">
                          Expiry:
                        </span>{' '}
                        {formatExpiryDate(donation.expiryDate)}
                      </p>
                    </div>

                    <div className="flex items-start gap-3">
                      <FaMapMarkerAlt className="mt-1 text-emerald-600 shrink-0" />
                      <p className="break-words">
                        <span className="font-semibold text-gray-800">
                          Pickup:
                        </span>{' '}
                        {donation.pickupLocation || 'Not specified'}
                      </p>
                    </div>

                    <div className="flex items-start gap-3">
                      <FaPhoneAlt className="mt-1 text-emerald-600 shrink-0" />
                      <p className="break-words">
                        <span className="font-semibold text-gray-800">
                          Contact:
                        </span>{' '}
                        {donation.contactInfo || 'Not provided'}
                      </p>
                    </div>
                  </div>

                  {donation.notes && (
                    <div className="mt-4 p-3 rounded-xl bg-gray-50 border border-gray-100">
                      <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">
                        Additional Notes
                      </p>
                      <p className="text-sm text-gray-600 break-words">
                        {donation.notes}
                      </p>
                    </div>
                  )}

                  <div className="mt-5 pt-4 border-t border-gray-100">
                    <p className="text-sm text-gray-700">
                      Shared by{' '}
                      <span className="font-semibold">
                        {donation.donorName || 'Anonymous Donor'}
                      </span>
                    </p>
                    <p className="text-xs text-gray-400 mt-1">
                      Posted {formatDate(donation.createdAt)}
                    </p>
                  </div>

                  {donation.status === 'claimed' && (
                    <div className="mt-4 p-3 rounded-xl bg-blue-50 border border-blue-100">
                      <p className="text-sm font-semibold text-blue-800">
                        Claimed by: {donation.claimedByName || 'An NGO'}
                      </p>
                      <p className="text-xs text-blue-600 mt-1">
                        {formatDate(donation.claimedAt)}
                      </p>
                    </div>
                  )}

                  {donation.status === 'collected' && (
                    <div className="mt-4 p-3 rounded-xl bg-gray-50 border border-gray-200">
                      <p className="text-sm font-semibold text-gray-700">
                        Collected by: {donation.collectedByName || 'A user'}
                      </p>
                      <p className="text-xs text-gray-500 mt-1">
                        {formatDate(donation.collectedAt)}
                      </p>
                    </div>
                  )}

                  <div className="mt-auto pt-5">
                    {canClaimDonations &&
                      donation.status === 'available' &&
                      user?.uid !== donation.donorId && (
                        <button
                          type="button"
                          onClick={() => handleClaimDonation(donation)}
                          disabled={actionLoading === donation.id}
                          className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-emerald-700 hover:bg-emerald-800 disabled:bg-emerald-400 text-white font-semibold transition"
                        >
                          <FaUtensils />
                          {actionLoading === donation.id
                            ? 'Claiming...'
                            : 'Claim Donation'}
                        </button>
                      )}

                    {(user?.uid === donation.donorId ||
                      user?.role === 'admin') &&
                      donation.status === 'claimed' && (
                        <button
                          type="button"
                          onClick={() => handleMarkCollected(donation)}
                          disabled={actionLoading === donation.id}
                          className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-gray-800 hover:bg-gray-900 disabled:bg-gray-400 text-white font-semibold transition"
                        >
                          <FaCheckCircle />
                          {actionLoading === donation.id
                            ? 'Updating...'
                            : 'Mark as Collected'}
                        </button>
                      )}
                  </div>
                </div>
              </article>
            ))}
          </div>
        </>
      )}
    </div>
  );
};

export default ViewDonations;
