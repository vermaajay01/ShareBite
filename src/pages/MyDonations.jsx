
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { db } from '../firebase-config';
import {
  collection,
  query,
  where,
  orderBy,
  onSnapshot,
  doc,
  runTransaction,
} from 'firebase/firestore';
import {
  FaUtensils,
  FaCalendarAlt,
  FaMapMarkerAlt,
  FaPhoneAlt,
  FaEdit,
  FaTrash,
  FaCheckCircle,
  FaClock,
  FaTimes,
  FaExclamationCircle,
  FaSave,
  FaArrowLeft,
  FaLeaf,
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

const quantityUnits = [
  'kg',
  'grams',
  'litres',
  'ml',
  'pieces',
  'packets',
  'boxes',
  'servings',
  'plates',
  'bottles',
];

const initialFormData = {
  foodItem: '',
  category: '',
  quantity: '',
  quantityUnit: '',
  expiryDate: '',
  pickupLocation: '',
  contactInfo: '',
  notes: '',
};

const getLocalDate = () => {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
};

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
  if (
    donation.quantity === undefined ||
    donation.quantity === null ||
    donation.quantity === ''
  ) {
    return 'Not specified';
  }

  const quantity = String(donation.quantity).trim();
  const unit = donation.quantityUnit;

  if (!unit || quantity.toLowerCase().includes(String(unit).toLowerCase())) {
    return quantity;
  }

  return `${quantity} ${unit}`;
};

// Supports older records where quantity and unit were stored together,
// such as "10 kg".
const parseQuantity = (quantity, quantityUnit = '') => {
  const value = String(quantity ?? '').trim();

  if (!value) {
    return { quantity: '', quantityUnit };
  }

  const match = value.match(/^(\d+(?:\.\d+)?)\s*(.*)$/);

  if (match) {
    return {
      quantity: match[1],
      quantityUnit: quantityUnit || match[2].trim(),
    };
  }

  return {
    quantity: value,
    quantityUnit,
  };
};

const getCategoryLabel = (category) =>
  categoryOptions.find((item) => item.value === category)?.label ||
  category ||
  'Other';

const getStatusStyle = (status) => {
  switch (status) {
    case 'available':
      return 'border-emerald-100 bg-emerald-50 text-emerald-700';
    case 'claimed':
      return 'border-blue-100 bg-blue-50 text-blue-700';
    case 'collected':
      return 'border-gray-200 bg-gray-100 text-gray-600';
    default:
      return 'border-gray-200 bg-gray-100 text-gray-600';
  }
};

const MyDonations = ({ user }) => {
  const [donations, setDonations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [actionLoading, setActionLoading] = useState(null);

  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [editingDonationId, setEditingDonationId] = useState(null);
  const [formData, setFormData] = useState(initialFormData);

  useEffect(() => {
    if (!user?.uid) {
      setDonations([]);
      setLoading(false);
      setError('Please log in to view your donations.');
      return undefined;
    }

    setLoading(true);
    setError('');

    const donationsQuery = query(
      collection(db, 'donations'),
      where('donorId', '==', user.uid),
      orderBy('createdAt', 'desc')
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
        console.error('Error fetching my donations:', err);

        setError(
          'Unable to load your donations. Please check your connection and Firebase permissions.'
        );

        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [user?.uid]);

  const handleEditClick = (donation) => {
    setError('');
    setSuccess('');
    setEditingDonationId(donation.id);

    const parsedQuantity = parseQuantity(
      donation.quantity,
      donation.quantityUnit || ''
    );

    setFormData({
      foodItem: donation.foodItem || '',
      category: donation.category || '',
      quantity: parsedQuantity.quantity,
      quantityUnit: parsedQuantity.quantityUnit,
      expiryDate: donation.expiryDate || '',
      pickupLocation: donation.pickupLocation || '',
      contactInfo: donation.contactInfo || '',
      notes: donation.notes || '',
    });

    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleInputChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleCancelEdit = () => {
    setEditingDonationId(null);
    setFormData(initialFormData);
    setError('');
  };

  const handleSaveEdit = async (event) => {
    event.preventDefault();

    if (!user?.uid || !editingDonationId) {
      setError('You must be logged in to edit donations.');
      return;
    }

    const donation = donations.find(
      (item) => item.id === editingDonationId
    );

    if (!donation || donation.donorId !== user.uid) {
      setError('You are not authorized to edit this donation.');
      return;
    }

    if (donation.status !== 'available') {
      setError('Only available donations can be edited.');
      return;
    }

    if (
      !formData.foodItem.trim() ||
      !formData.category ||
      !String(formData.quantity).trim() ||
      !formData.expiryDate ||
      !formData.pickupLocation.trim() ||
      !formData.contactInfo.trim()
    ) {
      setError('Please complete all required fields.');
      return;
    }

    if (formData.expiryDate < getLocalDate()) {
      setError('Expiry date cannot be in the past.');
      return;
    }

    const numericQuantity = Number(formData.quantity);

    if (
      !String(formData.quantity).trim() ||
      !Number.isFinite(numericQuantity) ||
      numericQuantity <= 0
    ) {
      setError('Please enter a valid quantity greater than zero.');
      return;
    }

    setSaving(true);
    setError('');
    setSuccess('');

    try {
      await runTransaction(db, async (transaction) => {
        const donationRef = doc(db, 'donations', editingDonationId);
        const donationSnapshot = await transaction.get(donationRef);

        if (!donationSnapshot.exists()) {
          throw new Error('This donation no longer exists.');
        }

        const latestDonation = donationSnapshot.data();

        if (latestDonation.donorId !== user.uid) {
          throw new Error('You are not authorized to edit this donation.');
        }

        if (latestDonation.status !== 'available') {
          throw new Error('Only available donations can be edited.');
        }

        transaction.update(donationRef, {
          foodItem: formData.foodItem.trim(),
          category: formData.category,
          quantity: numericQuantity,
          quantityUnit: formData.quantityUnit,
          expiryDate: formData.expiryDate,
          pickupLocation: formData.pickupLocation.trim(),
          contactInfo: formData.contactInfo.trim(),
          notes: formData.notes.trim(),
        });
      });

      setEditingDonationId(null);
      setFormData(initialFormData);
      setSuccess('Your donation has been updated successfully.');
    } catch (err) {
      console.error('Error updating donation:', err);

      setError(
        err.message?.includes('donation') ||
          err.message?.includes('authorized')
          ? err.message
          : 'Could not update your donation. Please check your Firebase permissions and try again.'
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteDonation = async (donation) => {
    if (!user?.uid) {
      setError('Please log in to delete donations.');
      return;
    }

    if (donation.donorId !== user.uid) {
      setError('You are not authorized to delete this donation.');
      return;
    }

    if (donation.status !== 'available') {
      setError('Only available donations can be deleted.');
      return;
    }

    if (
      !window.confirm(
        'Are you sure you want to delete this donation? This action cannot be undone.'
      )
    ) {
      return;
    }

    setActionLoading(donation.id);
    setError('');
    setSuccess('');

    try {
      await runTransaction(db, async (transaction) => {
        const donationRef = doc(db, 'donations', donation.id);
        const donationSnapshot = await transaction.get(donationRef);

        if (!donationSnapshot.exists()) {
          throw new Error('This donation no longer exists.');
        }

        const latestDonation = donationSnapshot.data();

        if (latestDonation.donorId !== user.uid) {
          throw new Error('You are not authorized to delete this donation.');
        }

        if (latestDonation.status !== 'available') {
          throw new Error('Only available donations can be deleted.');
        }

        transaction.delete(donationRef);
      });

      if (editingDonationId === donation.id) {
        setEditingDonationId(null);
        setFormData(initialFormData);
      }

      setSuccess('Your donation has been deleted successfully.');
    } catch (err) {
      console.error('Error deleting donation:', err);

      setError(
        err.message?.includes('donation') ||
          err.message?.includes('authorized')
          ? err.message
          : 'Could not delete your donation. Please check your Firebase permissions and try again.'
      );
    } finally {
      setActionLoading(null);
    }
  };

  const handleMarkCollected = async (donation) => {
    if (!user?.uid) {
      setError('Please log in to continue.');
      return;
    }

    if (donation.donorId !== user.uid) {
      setError('Only the donor can mark this donation as collected.');
      return;
    }

    if (donation.status !== 'claimed') {
      setError('Only claimed donations can be marked as collected.');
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
    setError('');
    setSuccess('');

    try {
      await runTransaction(db, async (transaction) => {
        const donationRef = doc(db, 'donations', donation.id);
        const donationSnapshot = await transaction.get(donationRef);

        if (!donationSnapshot.exists()) {
          throw new Error('This donation no longer exists.');
        }

        const latestDonation = donationSnapshot.data();

        if (latestDonation.donorId !== user.uid) {
          throw new Error('Only the donor can mark this donation as collected.');
        }

        if (latestDonation.status !== 'claimed') {
          throw new Error('Only claimed donations can be marked as collected.');
        }

        transaction.update(donationRef, {
          status: 'collected',
          collectedBy: user.uid,
          collectedByEmail: user.email || '',
          collectedByName: user.name || user.displayName || 'Donor',
          collectedAt: new Date().toISOString(),
        });
      });

      setSuccess('Donation successfully marked as collected.');
    } catch (err) {
      console.error('Error marking donation as collected:', err);

      setError(
        err.message?.includes('donation') || err.message?.includes('Only')
          ? err.message
          : 'Could not update the donation. Please check your Firebase permissions and try again.'
      );
    } finally {
      setActionLoading(null);
    }
  };

  const availableCount = donations.filter(
    (item) => item.status === 'available'
  ).length;

  const claimedCount = donations.filter(
    (item) => item.status === 'claimed'
  ).length;

  const collectedCount = donations.filter(
    (item) => item.status === 'collected'
  ).length;

  if (loading) {
    return (
      <div className="flex min-h-[40vh] flex-col items-center justify-center px-4">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-emerald-100 border-t-emerald-600" />
        <p className="mt-3 text-sm font-medium text-gray-500">
          Loading your donations...
        </p>
      </div>
    );
  }

  if (error && donations.length === 0) {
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
          Your contribution matters
        </p>

        <div className="mt-1 flex flex-wrap items-end justify-between gap-2">
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight text-gray-900 sm:text-3xl">
              My Donations
            </h1>
            <p className="mt-1 text-sm text-gray-500">
              Manage your listings and track their progress.
            </p>
          </div>

          <Link
            to="/donate"
            className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl bg-emerald-700 px-3 py-2 text-xs font-semibold text-white transition hover:bg-emerald-800 sm:px-4 sm:text-sm"
          >
            <FaLeaf />
            Donate food
          </Link>
        </div>
      </header>

      <section className="mb-5 grid grid-cols-2 gap-2 sm:grid-cols-4 sm:gap-3">
        <div className="rounded-xl border border-gray-100 bg-white p-3 shadow-sm sm:p-4">
          <FaUtensils className="mb-2 text-emerald-600" />
          <p className="text-xl font-extrabold text-gray-900 sm:text-2xl">
            {donations.length}
          </p>
          <p className="text-[11px] text-gray-500 sm:text-xs">Total</p>
        </div>

        <div className="rounded-xl border border-gray-100 bg-white p-3 shadow-sm sm:p-4">
          <FaLeaf className="mb-2 text-emerald-600" />
          <p className="text-xl font-extrabold text-gray-900 sm:text-2xl">
            {availableCount}
          </p>
          <p className="text-[11px] text-gray-500 sm:text-xs">Available</p>
        </div>

        <div className="rounded-xl border border-gray-100 bg-white p-3 shadow-sm sm:p-4">
          <FaClock className="mb-2 text-blue-600" />
          <p className="text-xl font-extrabold text-gray-900 sm:text-2xl">
            {claimedCount}
          </p>
          <p className="text-[11px] text-gray-500 sm:text-xs">Claimed</p>
        </div>

        <div className="rounded-xl border border-gray-100 bg-white p-3 shadow-sm sm:p-4">
          <FaCheckCircle className="mb-2 text-gray-500" />
          <p className="text-xl font-extrabold text-gray-900 sm:text-2xl">
            {collectedCount}
          </p>
          <p className="text-[11px] text-gray-500 sm:text-xs">Collected</p>
        </div>
      </section>

      {error && (
        <div
          role="alert"
          className="mb-4 flex items-start justify-between gap-3 rounded-xl border border-red-100 bg-red-50 p-3 text-sm text-red-700"
        >
          <div className="flex items-start gap-2">
            <FaExclamationCircle className="mt-0.5 shrink-0" />
            <p>{error}</p>
          </div>

          <button
            type="button"
            onClick={() => setError('')}
            aria-label="Dismiss error"
            className="p-1"
          >
            <FaTimes />
          </button>
        </div>
      )}

      {success && (
        <div
          role="status"
          className="mb-4 flex items-start justify-between gap-3 rounded-xl border border-emerald-100 bg-emerald-50 p-3 text-sm text-emerald-800"
        >
          <div className="flex items-start gap-2">
            <FaCheckCircle className="mt-0.5 shrink-0" />
            <p>{success}</p>
          </div>

          <button
            type="button"
            onClick={() => setSuccess('')}
            aria-label="Dismiss success message"
            className="p-1"
          >
            <FaTimes />
          </button>
        </div>
      )}

      {editingDonationId && (
        <section className="mb-5 rounded-2xl border border-emerald-100 bg-white p-4 shadow-sm sm:p-6">
          <div className="mb-4 flex items-center justify-between gap-3">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-700">
                Manage listing
              </p>
              <h2 className="mt-1 text-lg font-bold text-gray-900">
                Edit donation
              </h2>
            </div>

            <button
              type="button"
              onClick={handleCancelEdit}
              disabled={saving}
              aria-label="Close edit form"
              className="flex h-10 w-10 items-center justify-center rounded-xl bg-gray-100 text-gray-500 hover:bg-gray-200 disabled:opacity-50"
            >
              <FaTimes />
            </button>
          </div>

          <form onSubmit={handleSaveEdit}>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="foodItem"
                  className="mb-1.5 block text-xs font-semibold text-gray-700"
                >
                  Food item *
                </label>
                <input
                  id="foodItem"
                  name="foodItem"
                  type="text"
                  value={formData.foodItem}
                  onChange={handleInputChange}
                  required
                  className="min-h-11 w-full rounded-xl border border-gray-200 bg-gray-50 px-3 py-2.5 text-sm outline-none focus:border-emerald-500 focus:bg-white focus:ring-2 focus:ring-emerald-100"
                  placeholder="e.g. Fresh vegetable meals"
                />
              </div>

              <div>
                <label
                  htmlFor="category"
                  className="mb-1.5 block text-xs font-semibold text-gray-700"
                >
                  Food category *
                </label>
                <select
                  id="category"
                  name="category"
                  value={formData.category}
                  onChange={handleInputChange}
                  required
                  className="min-h-11 w-full rounded-xl border border-gray-200 bg-gray-50 px-3 py-2.5 text-sm outline-none focus:border-emerald-500 focus:bg-white"
                >
                  <option value="">Select a category</option>
                  {categoryOptions.map((category) => (
                    <option key={category.value} value={category.value}>
                      {category.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="quantity"
                  className="mb-1.5 block text-xs font-semibold text-gray-700"
                >
                  Quantity *
                </label>
                <input
                  id="quantity"
                  name="quantity"
                  type="number"
                  min="0.01"
                  step="any"
                  inputMode="decimal"
                  value={formData.quantity}
                  onChange={handleInputChange}
                  required
                  className="min-h-11 w-full rounded-xl border border-gray-200 bg-gray-50 px-3 py-2.5 text-sm outline-none focus:border-emerald-500 focus:bg-white"
                  placeholder="e.g. 10"
                />
              </div>

              <div>
                <label
                  htmlFor="quantityUnit"
                  className="mb-1.5 block text-xs font-semibold text-gray-700"
                >
                  Quantity unit
                </label>
                <select
                  id="quantityUnit"
                  name="quantityUnit"
                  value={formData.quantityUnit}
                  onChange={handleInputChange}
                  className="min-h-11 w-full rounded-xl border border-gray-200 bg-gray-50 px-3 py-2.5 text-sm outline-none focus:border-emerald-500 focus:bg-white"
                >
                  <option value="">Select unit (optional)</option>
                  {quantityUnits.map((unit) => (
                    <option key={unit} value={unit}>
                      {unit}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="expiryDate"
                  className="mb-1.5 block text-xs font-semibold text-gray-700"
                >
                  Expiry date *
                </label>
                <input
                  id="expiryDate"
                  name="expiryDate"
                  type="date"
                  min={getLocalDate()}
                  value={formData.expiryDate}
                  onChange={handleInputChange}
                  required
                  className="min-h-11 w-full rounded-xl border border-gray-200 bg-gray-50 px-3 py-2.5 text-sm outline-none focus:border-emerald-500 focus:bg-white"
                />
              </div>

              <div>
                <label
                  htmlFor="pickupLocation"
                  className="mb-1.5 block text-xs font-semibold text-gray-700"
                >
                  Pickup location *
                </label>
                <input
                  id="pickupLocation"
                  name="pickupLocation"
                  type="text"
                  value={formData.pickupLocation}
                  onChange={handleInputChange}
                  required
                  className="min-h-11 w-full rounded-xl border border-gray-200 bg-gray-50 px-3 py-2.5 text-sm outline-none focus:border-emerald-500 focus:bg-white"
                  placeholder="Enter pickup address"
                />
              </div>

              <div className="sm:col-span-2">
                <label
                  htmlFor="contactInfo"
                  className="mb-1.5 block text-xs font-semibold text-gray-700"
                >
                  Contact information *
                </label>
                <input
                  id="contactInfo"
                  name="contactInfo"
                  type="text"
                  value={formData.contactInfo}
                  onChange={handleInputChange}
                  required
                  className="min-h-11 w-full rounded-xl border border-gray-200 bg-gray-50 px-3 py-2.5 text-sm outline-none focus:border-emerald-500 focus:bg-white"
                  placeholder="Phone number or contact details"
                />
              </div>

              <div className="sm:col-span-2">
                <label
                  htmlFor="notes"
                  className="mb-1.5 block text-xs font-semibold text-gray-700"
                >
                  Additional notes
                </label>
                <textarea
                  id="notes"
                  name="notes"
                  rows={3}
                  value={formData.notes}
                  onChange={handleInputChange}
                  className="w-full resize-y rounded-xl border border-gray-200 bg-gray-50 px-3 py-2.5 text-sm outline-none focus:border-emerald-500 focus:bg-white"
                  placeholder="Add useful details about the food..."
                />
              </div>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={handleCancelEdit}
                disabled={saving}
                className="flex min-h-11 items-center justify-center gap-2 rounded-xl border border-gray-200 px-3 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-50"
              >
                <FaArrowLeft />
                Cancel
              </button>

              <button
                type="submit"
                disabled={saving}
                className="flex min-h-11 items-center justify-center gap-2 rounded-xl bg-emerald-700 px-3 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800 disabled:opacity-60"
              >
                <FaSave />
                {saving ? 'Saving...' : 'Save changes'}
              </button>
            </div>
          </form>
        </section>
      )}

      {donations.length === 0 ? (
        <section className="rounded-2xl border border-gray-100 bg-white px-5 py-12 text-center shadow-sm">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
            <FaLeaf className="text-xl" />
          </div>

          <h3 className="font-bold text-gray-900">
            Your donation journey starts here
          </h3>

          <p className="mx-auto mt-2 max-w-sm text-sm text-gray-500">
            You haven't shared any food yet. Your first donation can help
            reduce food waste and support someone in your community.
          </p>

          <Link
            to="/donate"
            className="mt-4 inline-flex min-h-11 items-center justify-center rounded-xl bg-emerald-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800"
          >
            Donate food
          </Link>
        </section>
      ) : (
        <>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-base font-bold text-gray-900">
              Your food listings
            </h2>

            <span className="text-xs text-gray-500">
              {donations.length} donation
              {donations.length !== 1 ? 's' : ''}
            </span>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 xl:grid-cols-3">
            {donations.map((donation) => (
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
                    <p className="text-[11px] text-gray-400">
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
                    {donation.status === 'available' && (
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => handleEditClick(donation)}
                          disabled={Boolean(actionLoading) || saving}
                          className="flex min-h-11 items-center justify-center gap-2 rounded-xl bg-emerald-50 px-2 py-2.5 text-xs font-semibold text-emerald-800 hover:bg-emerald-100 disabled:opacity-50 sm:text-sm"
                        >
                          <FaEdit />
                          Edit
                        </button>

                        <button
                          type="button"
                          onClick={() => handleDeleteDonation(donation)}
                          disabled={actionLoading === donation.id || saving}
                          className="flex min-h-11 items-center justify-center gap-2 rounded-xl bg-red-50 px-2 py-2.5 text-xs font-semibold text-red-700 hover:bg-red-100 disabled:opacity-50 sm:text-sm"
                        >
                          <FaTrash />
                          {actionLoading === donation.id ? 'Deleting...' : 'Delete'}
                        </button>
                      </div>
                    )}

                    {donation.status === 'claimed' && (
                      <button
                        type="button"
                        onClick={() => handleMarkCollected(donation)}
                        disabled={actionLoading === donation.id}
                        className="flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-gray-800 px-3 py-2.5 text-sm font-semibold text-white hover:bg-gray-900 disabled:opacity-60"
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

export default MyDonations;
