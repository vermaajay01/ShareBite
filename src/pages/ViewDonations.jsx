
import React, { useEffect, useMemo, useState } from 'react';
import { db } from '../firebase-config';
import {
  collection,
  query,
  where,
  onSnapshot,
  doc,
  orderBy,
  runTransaction,
  addDoc,
  getDoc,
  getDocs,
  serverTimestamp,
} from 'firebase/firestore';

import {
  FaSearch,
  FaFilter,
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

    return date.toLocaleString(undefined, {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    });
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

const formatQuantity = (donation) => {
  if (!donation.quantity) return 'Not specified';

  const quantity = String(donation.quantity).trim();
  const unit = donation.quantityUnit;

  if (!unit || quantity.toLowerCase().includes(String(unit).toLowerCase())) {
    return quantity;
  }

  return `${quantity} ${unit}`;
};

const getCategoryLabel = (category) =>
  categoryOptions.find((item) => item.value === category)?.label ||
  category ||
  'Other';

const getStatusStyle = (status) => {
  switch (status) {
    case 'available':
      return 'bg-emerald-50 text-emerald-700 border-emerald-100';
    case 'claimed':
      return 'bg-blue-50 text-blue-700 border-blue-100';
    case 'collected':
      return 'bg-gray-100 text-gray-600 border-gray-200';
    default:
      return 'bg-gray-100 text-gray-600 border-gray-200';
  }
};

// Send a notification to a registered recipient.
const sendDonationNotification = async ({
  userId,
  title,
  message,
  type,
  donationId,
}) => {
  if (!userId) return;

  const recipientRef = doc(db, 'notificationRecipients', userId);
  const recipientSnapshot = await getDoc(recipientRef);

  if (!recipientSnapshot.exists()) return;

  await addDoc(collection(db, 'notifications'), {
    userId,
    title,
    message,
    read: false,
    type,
    relatedDonationId: donationId,
    createdAt: serverTimestamp(),
  });
};

// Get all registered admin recipients.
const getAdminRecipientIds = async () => {
  const adminQuery = query(
    collection(db, 'notificationRecipients'),
    where('role', '==', 'admin')
  );

  const snapshot = await getDocs(adminQuery);

  return snapshot.docs.map((item) => item.id);
};

// Run notifications independently so one failure does not stop the others.
const sendNotificationsSafely = async (notificationTasks) => {
  const results = await Promise.allSettled(notificationTasks);

  const failed = results.filter(
    (result) => result.status === 'rejected'
  );

  if (failed.length > 0) {
    console.error('Some donation notifications failed:', failed);
    return false;
  }

  return true;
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

  const isVerifiedNgo =
    user?.role === 'ngo' &&
    user?.verificationStatus === 'verified';

  const canClaimDonations =
    user?.role === 'admin' || isVerifiedNgo;

  useEffect(() => {
    if (!user?.uid) {
      setDonations([]);
      setLoading(false);
      setError('Please log in to view available donations.');
      return undefined;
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
      default:
        constraints.push(orderBy('createdAt', 'desc'));
    }

    const donationsQuery = query(
      collection(db, 'donations'),
      ...constraints
    );

    const unsubscribe = onSnapshot(
      donationsQuery,
      (snapshot) => {
        setDonations(
          snapshot.docs.map((item) => ({
            id: item.id,
            ...item.data(),
          }))
        );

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
  }, [user?.uid, filterStatus, filterCategory, sortBy]);

  const filteredDonations = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();

    if (!term) return donations;

    return donations.filter((donation) => {
      const fields = [
        donation.foodItem,
        donation.notes,
        donation.category,
        donation.pickupLocation,
        donation.donorName,
        donation.quantity,
        donation.quantityUnit,
      ];

      return fields.some((field) =>
        String(field || '').toLowerCase().includes(term)
      );
    });
  }, [donations, searchTerm]);

  // Claim donation and notify donor/admins.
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

    if (!window.confirm('Are you sure you want to claim this donation?')) {
      return;
    }

    setActionLoading(donation.id);
    setActionError('');

    try {
      await runTransaction(db, async (transaction) => {
        const donationRef = doc(db, 'donations', donation.id);
        const donationSnapshot = await transaction.get(donationRef);

        if (!donationSnapshot.exists()) {
          throw new Error('This donation no longer exists.');
        }

        if (donationSnapshot.data().status !== 'available') {
          throw new Error('This donation has already been claimed.');
        }

        transaction.update(donationRef, {
          status: 'claimed',
          claimedBy: user.uid,
          claimedByEmail: user.email || '',
          claimedByName: user.name || user.displayName || 'NGO',
          claimedAt: new Date().toISOString(),
        });
      });

      // The claim is committed. Now send notifications.
      try {
        const adminIds = await getAdminRecipientIds();

        const recipientIds = [
          ...new Set([donation.donorId, ...adminIds]),
        ];

        const notificationTasks = recipientIds.map((userId) =>
          sendDonationNotification({
            userId,
            title: 'Your Donation Has Been Claimed',
            message: `${donation.foodItem || 'Your food donation'} has been claimed by ${user.name || user.displayName || 'an NGO'}.`,
            type: 'donation_claimed',
            donationId: donation.id,
          })
        );

        await sendNotificationsSafely(notificationTasks);
      } catch (notificationError) {
        console.error(
          'Claim succeeded, but notifications failed:',
          notificationError
        );
      }
    } catch (err) {
      console.error('Error claiming donation:', err);

      setActionError(
        err.message === 'This donation has already been claimed.' ||
          err.message === 'This donation no longer exists.'
          ? err.message
          : 'Could not claim this donation. Please check your Firebase permissions and try again.'
      );
    } finally {
      setActionLoading(null);
    }
  };

  // Mark donation collected and notify donor, NGO and admins.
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

    if (
      !window.confirm(
        'Are you sure you want to mark this donation as collected?'
      )
    ) {
      return;
    }

    setActionLoading(donation.id);
    setActionError('');

    try {
      await runTransaction(db, async (transaction) => {
        const donationRef = doc(db, 'donations', donation.id);
        const donationSnapshot = await transaction.get(donationRef);

        if (!donationSnapshot.exists()) {
          throw new Error('This donation no longer exists.');
        }

        if (donationSnapshot.data().status !== 'claimed') {
          throw new Error('This donation is no longer in the claimed state.');
        }

        transaction.update(donationRef, {
          status: 'collected',
          collectedBy: user.uid,
          collectedByEmail: user.email || '',
          collectedByName: user.name || user.displayName || 'User',
          collectedAt: new Date().toISOString(),
        });
      });

      // The collection update is committed. Now send notifications.
      try {
        const adminIds = await getAdminRecipientIds();

        const recipientIds = [
          ...new Set([
            donation.donorId,
            donation.claimedBy,
            ...adminIds,
          ].filter(Boolean)),
        ];

        const notificationTasks = recipientIds.map((userId) =>
          sendDonationNotification({
            userId,
            title: 'Food Donation Collected',
            message: `${donation.foodItem || 'The food donation'} has been marked as collected.`,
            type: 'donation_collected',
            donationId: donation.id,
          })
        );

        await sendNotificationsSafely(notificationTasks);
      } catch (notificationError) {
        console.error(
          'Collection succeeded, but notifications failed:',
          notificationError
        );
      }
    } catch (err) {
      console.error('Error marking donation as collected:', err);

      setActionError(
        err.message.includes('donation')
          ? err.message
          : 'Could not update the donation. Please check your Firebase permissions and try again.'
      );
    } finally {
      setActionLoading(null);
    }
  };

  const clearFilters = () => {
    setSearchTerm('');
    setFilterStatus('all');
    setFilterCategory('all');
    setSortBy('createdAt_desc');
  };

  if (loading) {
    return (
      <div className="flex min-h-[45vh] flex-col items-center justify-center px-4">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-emerald-100 border-t-emerald-600" />
        <p className="mt-3 text-sm font-medium text-gray-500">
          Loading food donations...
        </p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="mx-auto mt-8 max-w-xl rounded-2xl border border-red-100 bg-white p-6 text-center shadow-sm">
        <FaExclamationCircle className="mx-auto mb-3 text-2xl text-red-500" />
        <h2 className="font-bold text-gray-900">Unable to load donations</h2>
        <p className="mt-2 text-sm text-gray-600">{error}</p>
      </div>
    );
  }

  return (
    <main className="mx-auto w-full max-w-7xl px-3 py-4 sm:px-6 sm:py-7">
      <header className="mb-5">
        <p className="text-xs font-bold uppercase tracking-wider text-emerald-700">
          Discover and help
        </p>

        <div className="mt-1 flex flex-wrap items-end justify-between gap-2">
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight text-gray-900 sm:text-3xl">
              Explore Donations
            </h1>

            <p className="mt-1 max-w-2xl text-sm text-gray-500">
              Find shared food and help it reach people who need it.
            </p>
          </div>

          <span className="rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-800">
            {filteredDonations.length} found
          </span>
        </div>
      </header>

      {user?.role === 'ngo' && !isVerifiedNgo && (
        <div className="mb-5 flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-3 sm:p-4">
          <FaExclamationCircle className="mt-0.5 shrink-0 text-amber-600" />

          <div className="min-w-0">
            <h2 className="text-sm font-bold text-amber-900">
              NGO verification required
            </h2>

            <p className="mt-1 text-xs leading-5 text-amber-800 sm:text-sm">
              {user.verificationStatus === 'rejected'
                ? 'Your NGO verification was rejected. Please contact the administrator for clarification.'
                : 'Your account is awaiting verification. You can browse donations, but claiming is available after approval.'}
            </p>

            {user.verificationStatus === 'rejected' &&
              user.verificationRejectionReason && (
                <p className="mt-2 text-xs text-amber-900">
                  <strong>Reason:</strong> {user.verificationRejectionReason}
                </p>
              )}

            <p className="mt-2 text-xs font-semibold capitalize text-amber-700">
              Status: {user.verificationStatus || 'Pending'}
            </p>
          </div>
        </div>
      )}

      <section className="mb-5 grid grid-cols-3 gap-2 sm:gap-3">
        <div className="rounded-xl border border-gray-100 bg-white p-3 shadow-sm sm:p-4">
          <FaUtensils className="mb-2 text-emerald-600" />
          <p className="text-xl font-extrabold text-gray-900 sm:text-2xl">
            {filteredDonations.length}
          </p>
          <p className="text-[11px] text-gray-500 sm:text-xs">Matching</p>
        </div>

        <div className="rounded-xl border border-gray-100 bg-white p-3 shadow-sm sm:p-4">
          <FaClock className="mb-2 text-blue-600" />
          <p className="text-xl font-extrabold text-gray-900 sm:text-2xl">
            {donations.filter((item) => item.status === 'available').length}
          </p>
          <p className="text-[11px] text-gray-500 sm:text-xs">Available</p>
        </div>

        <div className="rounded-xl border border-gray-100 bg-white p-3 shadow-sm sm:p-4">
          <FaCheckCircle className="mb-2 text-gray-500" />
          <p className="text-xl font-extrabold text-gray-900 sm:text-2xl">
            {donations.filter((item) => item.status === 'collected').length}
          </p>
          <p className="text-[11px] text-gray-500 sm:text-xs">Collected</p>
        </div>
      </section>

      <section className="mb-5 rounded-2xl border border-gray-100 bg-white p-3 shadow-sm sm:p-5">
        <div className="mb-3 flex items-center gap-2">
          <FaFilter className="text-emerald-700" />
          <h2 className="text-sm font-bold text-gray-900">
            Search and filters
          </h2>
        </div>

        <div className="relative mb-3">
          <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />

          <input
            id="donation-search"
            type="search"
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
            placeholder="Search food, location or donor..."
            className="min-h-11 w-full rounded-xl border border-gray-200 bg-gray-50 py-2.5 pl-10 pr-10 text-sm outline-none transition focus:border-emerald-500 focus:bg-white focus:ring-2 focus:ring-emerald-100"
          />

          {searchTerm && (
            <button
              type="button"
              onClick={() => setSearchTerm('')}
              aria-label="Clear search"
              className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-gray-400"
            >
              <FaTimes />
            </button>
          )}
        </div>

        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          <select
            aria-label="Filter by status"
            value={filterStatus}
            onChange={(event) => setFilterStatus(event.target.value)}
            className="min-h-11 min-w-0 rounded-xl border border-gray-200 bg-gray-50 px-2 text-xs text-gray-700 outline-none focus:border-emerald-500 sm:px-3 sm:text-sm"
          >
            <option value="all">All statuses</option>
            <option value="available">Available</option>
            <option value="claimed">Claimed</option>
            <option value="collected">Collected</option>
          </select>

          <select
            aria-label="Filter by category"
            value={filterCategory}
            onChange={(event) => setFilterCategory(event.target.value)}
            className="min-h-11 min-w-0 rounded-xl border border-gray-200 bg-gray-50 px-2 text-xs text-gray-700 outline-none focus:border-emerald-500 sm:px-3 sm:text-sm"
          >
            <option value="all">All categories</option>
            {categoryOptions.map((category) => (
              <option key={category.value} value={category.value}>
                {category.label}
              </option>
            ))}
          </select>

          <select
            aria-label="Sort donations"
            value={sortBy}
            onChange={(event) => setSortBy(event.target.value)}
            className="col-span-2 min-h-11 min-w-0 rounded-xl border border-gray-200 bg-gray-50 px-2 text-xs text-gray-700 outline-none focus:border-emerald-500 sm:col-span-1 sm:px-3 sm:text-sm"
          >
            <option value="createdAt_desc">Most recent</option>
            <option value="createdAt_asc">Oldest first</option>
            <option value="expiryDate_asc">Expiring soon</option>
            <option value="expiryDate_desc">Latest expiry</option>
          </select>
        </div>

        {(searchTerm ||
          filterStatus !== 'all' ||
          filterCategory !== 'all' ||
          sortBy !== 'createdAt_desc') && (
          <button
            type="button"
            onClick={clearFilters}
            className="mt-3 text-xs font-semibold text-emerald-700 hover:text-emerald-800"
          >
            Clear search and filters
          </button>
        )}
      </section>

      {actionError && (
        <div
          role="alert"
          className="mb-4 flex items-start justify-between gap-3 rounded-xl border border-red-100 bg-red-50 p-3 text-sm text-red-700"
        >
          <div className="flex items-start gap-2">
            <FaExclamationCircle className="mt-0.5 shrink-0" />
            <p>{actionError}</p>
          </div>

          <button
            type="button"
            onClick={() => setActionError('')}
            aria-label="Dismiss error"
            className="p-1"
          >
            <FaTimes />
          </button>
        </div>
      )}

      {filteredDonations.length === 0 ? (
        <div className="rounded-2xl border border-gray-100 bg-white px-5 py-12 text-center shadow-sm">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
            <FaSearch className="text-lg" />
          </div>

          <h3 className="font-bold text-gray-900">No donations found</h3>

          <p className="mx-auto mt-2 max-w-sm text-sm text-gray-500">
            Try changing your search or filters. New food listings will appear
            here when donors share them.
          </p>

          <button
            type="button"
            onClick={clearFilters}
            className="mt-4 min-h-11 rounded-xl bg-emerald-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800"
          >
            Clear filters
          </button>
        </div>
      ) : (
        <>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-base font-bold text-gray-900">
              Food listings
            </h2>

            <span className="text-xs text-gray-500">
              {filteredDonations.length} result
              {filteredDonations.length !== 1 ? 's' : ''}
            </span>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 xl:grid-cols-3">
            {filteredDonations.map((donation) => (
              <article
                key={donation.id}
                className="flex min-w-0 flex-col overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm"
              >
                <div className="h-1 bg-emerald-600" />

                <div className="flex flex-1 flex-col p-4 sm:p-5">
                  <div className="mb-3 flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <span className="inline-block rounded-full bg-emerald-50 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-emerald-700">
                        {getCategoryLabel(donation.category)}
                      </span>

                      <h3 className="mt-2 break-words text-lg font-bold leading-snug text-gray-900">
                        {donation.foodItem || 'Food Donation'}
                      </h3>
                    </div>

                    <span
                      className={`shrink-0 rounded-full border px-2.5 py-1 text-[10px] font-bold capitalize ${getStatusStyle(
                        donation.status
                      )}`}
                    >
                      {donation.status || 'Unknown'}
                    </span>
                  </div>

                  <div className="space-y-2.5 text-sm text-gray-600">
                    <div className="flex items-start gap-2.5">
                      <FaUtensils className="mt-0.5 shrink-0 text-emerald-600" />
                      <p className="break-words">
                        <strong className="text-gray-800">Quantity:</strong>{' '}
                        {formatQuantity(donation)}
                      </p>
                    </div>

                    <div className="flex items-start gap-2.5">
                      <FaCalendarAlt className="mt-0.5 shrink-0 text-emerald-600" />
                      <p>
                        <strong className="text-gray-800">Expiry:</strong>{' '}
                        {formatExpiryDate(donation.expiryDate)}
                      </p>
                    </div>

                    <div className="flex items-start gap-2.5">
                      <FaMapMarkerAlt className="mt-0.5 shrink-0 text-emerald-600" />
                      <p className="break-words">
                        <strong className="text-gray-800">Pickup:</strong>{' '}
                        {donation.pickupLocation || 'Not specified'}
                      </p>
                    </div>

                    <div className="flex items-start gap-2.5">
                      <FaPhoneAlt className="mt-0.5 shrink-0 text-emerald-600" />
                      <p className="break-words">
                        <strong className="text-gray-800">Contact:</strong>{' '}
                        {donation.contactInfo || 'Not provided'}
                      </p>
                    </div>
                  </div>

                  {donation.notes && (
                    <div className="mt-3 rounded-xl bg-gray-50 p-3">
                      <p className="mb-1 text-[10px] font-bold uppercase tracking-wide text-gray-500">
                        Additional notes
                      </p>

                      <p className="break-words text-xs leading-5 text-gray-600">
                        {donation.notes}
                      </p>
                    </div>
                  )}

                  <div className="mt-4 border-t border-gray-100 pt-3">
                    <p className="text-xs text-gray-600">
                      Shared by{' '}
                      <strong className="text-gray-800">
                        {donation.donorName || 'Anonymous Donor'}
                      </strong>
                    </p>

                    <p className="mt-1 text-[11px] text-gray-400">
                      Posted {formatDate(donation.createdAt)}
                    </p>
                  </div>

                  {donation.status === 'claimed' && (
                    <div className="mt-3 rounded-xl border border-blue-100 bg-blue-50 p-3">
                      <p className="text-xs font-semibold text-blue-800">
                        Claimed by: {donation.claimedByName || 'An NGO'}
                      </p>

                      <p className="mt-1 text-[11px] text-blue-600">
                        {formatDate(donation.claimedAt)}
                      </p>
                    </div>
                  )}

                  {donation.status === 'collected' && (
                    <div className="mt-3 rounded-xl border border-gray-200 bg-gray-50 p-3">
                      <p className="text-xs font-semibold text-gray-700">
                        Collected by: {donation.collectedByName || 'A user'}
                      </p>

                      <p className="mt-1 text-[11px] text-gray-500">
                        {formatDate(donation.collectedAt)}
                      </p>
                    </div>
                  )}

                  <div className="mt-auto pt-4">
                    {canClaimDonations &&
                      donation.status === 'available' &&
                      user?.uid !== donation.donorId && (
                        <button
                          type="button"
                          onClick={() => handleClaimDonation(donation)}
                          disabled={actionLoading === donation.id}
                          className="flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                          <FaUtensils />
                          {actionLoading === donation.id
                            ? 'Claiming...'
                            : 'Claim donation'}
                        </button>
                      )}

                    {(user?.uid === donation.donorId ||
                      user?.role === 'admin') &&
                      donation.status === 'claimed' && (
                        <button
                          type="button"
                          onClick={() => handleMarkCollected(donation)}
                          disabled={actionLoading === donation.id}
                          className="flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-gray-800 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-gray-900 disabled:opacity-60"
                        >
                          <FaCheckCircle />
                          {actionLoading === donation.id
                            ? 'Updating...'
                            : 'Mark as collected'}
                        </button>
                      )}
                  </div>
                </div>
              </article>
            ))}
          </div>
        </>
      )}
    </main>
  );
};

export default ViewDonations;
