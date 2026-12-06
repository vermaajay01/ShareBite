
import React, { useState, useEffect } from 'react';
import { db } from '../firebase-config';
import {
  collection,
  query,
  where,
  orderBy,
  onSnapshot,
  doc,
  updateDoc,
  deleteDoc,
} from 'firebase/firestore';
import {
  FaLeaf,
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

const initialFormData = {
  foodItem: '',
  category: '',
  quantity: '',
  expiryDate: '',
  pickupLocation: '',
  contactInfo: '',
  notes: '',
};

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

const getCategoryLabel = (category) => {
  return (
    categoryOptions.find((item) => item.value === category)?.label ||
    category ||
    'Other'
  );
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
      return;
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
        const donationsData = snapshot.docs.map((donationDoc) => ({
          id: donationDoc.id,
          ...donationDoc.data(),
        }));

        setDonations(donationsData);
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

    setFormData({
      foodItem: donation.foodItem || '',
      category: donation.category || '',
      quantity: donation.quantity || '',
      expiryDate: donation.expiryDate || '',
      pickupLocation: donation.pickupLocation || '',
      contactInfo: donation.contactInfo || '',
      notes: donation.notes || '',
    });

    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    });
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;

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

  const handleSaveEdit = async (e) => {
    e.preventDefault();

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
      !formData.quantity.trim() ||
      !formData.expiryDate ||
      !formData.pickupLocation.trim() ||
      !formData.contactInfo.trim()
    ) {
      setError('Please complete all required fields.');
      return;
    }

    if (formData.expiryDate < new Date().toLocaleDateString('en-CA')) {
      setError('Expiry date cannot be in the past.');
      return;
    }

    setSaving(true);
    setError('');
    setSuccess('');

    try {
      await updateDoc(doc(db, 'donations', editingDonationId), {
        foodItem: formData.foodItem.trim(),
        category: formData.category,
        quantity: formData.quantity.trim(),
        expiryDate: formData.expiryDate,
        pickupLocation: formData.pickupLocation.trim(),
        contactInfo: formData.contactInfo.trim(),
        notes: formData.notes.trim(),
      });

      setEditingDonationId(null);
      setFormData(initialFormData);
      setSuccess('Your donation has been updated successfully.');
    } catch (err) {
      console.error('Error updating donation:', err);
      setError(
        'Could not update your donation. Please check your Firebase permissions and try again.'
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

    const confirmed = window.confirm(
      'Are you sure you want to delete this donation? This action cannot be undone.'
    );

    if (!confirmed) return;

    setActionLoading(donation.id);
    setError('');
    setSuccess('');

    try {
      await deleteDoc(doc(db, 'donations', donation.id));

      if (editingDonationId === donation.id) {
        handleCancelEdit();
      }

      setSuccess('Your donation has been deleted successfully.');
    } catch (err) {
      console.error('Error deleting donation:', err);
      setError(
        'Could not delete your donation. Please check your Firebase permissions and try again.'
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

    const confirmed = window.confirm(
      'Are you sure you want to mark this donation as collected?'
    );

    if (!confirmed) return;

    setActionLoading(donation.id);
    setError('');
    setSuccess('');

    try {
      await updateDoc(doc(db, 'donations', donation.id), {
        status: 'collected',
        collectedBy: user.uid,
        collectedByEmail: user.email || '',
        collectedByName: user.name || user.displayName || 'Donor',
        collectedAt: new Date().toISOString(),
      });

      setSuccess('Donation successfully marked as collected.');
    } catch (err) {
      console.error('Error marking donation as collected:', err);
      setError(
        'Could not update the donation. Please check your Firebase permissions and try again.'
      );
    } finally {
      setActionLoading(null);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center">
        <div className="w-12 h-12 border-4 border-emerald-100 border-t-emerald-600 rounded-full animate-spin" />
        <p className="mt-4 text-gray-500 font-medium">
          Loading your donations...
        </p>
      </div>
    );
  }

  if (error && donations.length === 0) {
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

  const availableCount = donations.filter(
    (item) => item.status === 'available'
  ).length;

  const claimedCount = donations.filter(
    (item) => item.status === 'claimed'
  ).length;

  const collectedCount = donations.filter(
    (item) => item.status === 'collected'
  ).length;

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
          Your Contribution Matters
        </p>

        <h1 className="text-3xl sm:text-4xl font-bold text-gray-900">
          My Donations
        </h1>

        <p className="mt-3 max-w-2xl mx-auto text-gray-500">
          Manage your shared food, track its progress, and see the difference
          your generosity can make.
        </p>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <div className="bg-white border border-gray-100 rounded-2xl p-5 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
              <FaUtensils />
            </div>
            <div>
              <p className="text-sm text-gray-500">Total Donations</p>
              <p className="text-2xl font-bold text-gray-900">
                {donations.length}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white border border-gray-100 rounded-2xl p-5 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-green-50 text-green-700 flex items-center justify-center">
              <FaLeaf />
            </div>
            <div>
              <p className="text-sm text-gray-500">Available</p>
              <p className="text-2xl font-bold text-gray-900">
                {availableCount}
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
              <p className="text-sm text-gray-500">Claimed</p>
              <p className="text-2xl font-bold text-gray-900">
                {claimedCount}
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
                {collectedCount}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Feedback messages */}
      {error && (
        <div className="flex items-start justify-between gap-3 mb-6 p-4 rounded-xl bg-red-50 border border-red-100 text-red-700">
          <div className="flex items-start gap-2">
            <FaExclamationCircle className="mt-1 shrink-0" />
            <p className="text-sm">{error}</p>
          </div>
          <button
            type="button"
            onClick={() => setError('')}
            aria-label="Dismiss error"
            className="text-red-500 hover:text-red-700"
          >
            <FaTimes />
          </button>
        </div>
      )}

      {success && (
        <div className="flex items-start justify-between gap-3 mb-6 p-4 rounded-xl bg-emerald-50 border border-emerald-100 text-emerald-800">
          <div className="flex items-start gap-2">
            <FaCheckCircle className="mt-1 shrink-0" />
            <p className="text-sm">{success}</p>
          </div>
          <button
            type="button"
            onClick={() => setSuccess('')}
            aria-label="Dismiss success message"
            className="text-emerald-600 hover:text-emerald-800"
          >
            <FaTimes />
          </button>
        </div>
      )}

      {/* Edit form */}
      {editingDonationId && (
        <div className="bg-white rounded-2xl border border-emerald-100 shadow-sm p-5 sm:p-7 mb-8">
          <div className="flex items-center justify-between gap-4 mb-6">
            <div>
              <p className="text-sm font-semibold text-emerald-700 uppercase tracking-wide">
                Manage Listing
              </p>
              <h2 className="text-2xl font-bold text-gray-900 mt-1">
                Edit Donation
              </h2>
            </div>

            <button
              type="button"
              onClick={handleCancelEdit}
              disabled={saving}
              className="p-2 rounded-lg text-gray-400 hover:bg-gray-100 hover:text-gray-700 disabled:opacity-50"
              aria-label="Close edit form"
            >
              <FaTimes />
            </button>
          </div>

          <form onSubmit={handleSaveEdit}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label
                  htmlFor="foodItem"
                  className="block text-sm font-semibold text-gray-700 mb-2"
                >
                  Food Item *
                </label>
                <input
                  id="foodItem"
                  name="foodItem"
                  type="text"
                  value={formData.foodItem}
                  onChange={handleInputChange}
                  required
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  placeholder="e.g. Fresh vegetable meals"
                />
              </div>

              <div>
                <label
                  htmlFor="category"
                  className="block text-sm font-semibold text-gray-700 mb-2"
                >
                  Food Category *
                </label>
                <select
                  id="category"
                  name="category"
                  value={formData.category}
                  onChange={handleInputChange}
                  required
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                >
                  <option value="">Select a category</option>
                  {categoryOptions.map((category) => (
                    <option
                      key={category.value}
                      value={category.value}
                    >
                      {category.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="quantity"
                  className="block text-sm font-semibold text-gray-700 mb-2"
                >
                  Quantity *
                </label>
                <input
                  id="quantity"
                  name="quantity"
                  type="text"
                  value={formData.quantity}
                  onChange={handleInputChange}
                  required
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  placeholder="e.g. 10 meal boxes"
                />
              </div>

              <div>
                <label
                  htmlFor="expiryDate"
                  className="block text-sm font-semibold text-gray-700 mb-2"
                >
                  Expiry Date *
                </label>
                <input
                  id="expiryDate"
                  name="expiryDate"
                  type="date"
                  min={new Date().toLocaleDateString('en-CA')}
                  value={formData.expiryDate}
                  onChange={handleInputChange}
                  required
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label
                  htmlFor="pickupLocation"
                  className="block text-sm font-semibold text-gray-700 mb-2"
                >
                  Pickup Location *
                </label>
                <input
                  id="pickupLocation"
                  name="pickupLocation"
                  type="text"
                  value={formData.pickupLocation}
                  onChange={handleInputChange}
                  required
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  placeholder="Enter pickup address"
                />
              </div>

              <div>
                <label
                  htmlFor="contactInfo"
                  className="block text-sm font-semibold text-gray-700 mb-2"
                >
                  Contact Information *
                </label>
                <input
                  id="contactInfo"
                  name="contactInfo"
                  type="text"
                  value={formData.contactInfo}
                  onChange={handleInputChange}
                  required
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  placeholder="Phone number or contact details"
                />
              </div>

              <div className="md:col-span-2">
                <label
                  htmlFor="notes"
                  className="block text-sm font-semibold text-gray-700 mb-2"
                >
                  Additional Notes
                </label>
                <textarea
                  id="notes"
                  name="notes"
                  rows={3}
                  value={formData.notes}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500 resize-y"
                  placeholder="Add any useful details about the food..."
                />
              </div>
            </div>

            <div className="flex flex-col-reverse sm:flex-row justify-end gap-3 mt-7">
              <button
                type="button"
                onClick={handleCancelEdit}
                disabled={saving}
                className="flex items-center justify-center gap-2 px-5 py-3 rounded-xl border border-gray-200 text-gray-700 hover:bg-gray-50 font-semibold transition disabled:opacity-50"
              >
                <FaArrowLeft />
                Cancel
              </button>

              <button
                type="submit"
                disabled={saving}
                className="flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-emerald-700 hover:bg-emerald-800 disabled:bg-emerald-400 text-white font-semibold transition"
              >
                <FaSave />
                {saving ? 'Saving Changes...' : 'Save Changes'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Donation listings */}
      {donations.length === 0 ? (
        <div className="bg-white border border-gray-100 rounded-2xl p-10 text-center shadow-sm">
          <div className="w-20 h-20 rounded-2xl bg-white p-2 shadow-md shadow-emerald-900/10 flex items-center justify-center mx-auto mb-4 overflow-hidden">
            <img
              src="/sharebite-logo.png"
              alt="ShareBite logo"
              className="w-full h-full object-contain"
            />
          </div>

          <h3 className="text-xl font-bold text-gray-900 mb-2">
            Your donation journey starts here
          </h3>

          <p className="text-gray-500 max-w-md mx-auto">
            You haven't shared any food yet. Your first donation can help
            reduce food waste and support someone in your community.
          </p>

          <a
            href="/donate"
            className="inline-flex items-center justify-center gap-2 mt-6 px-6 py-3 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-semibold transition"
          >
            Donate Food
          </a>
        </div>
      ) : (
        <>
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-xl font-bold text-gray-900">
              Your Food Listings
            </h2>
            <span className="text-sm text-gray-500">
              {donations.length} donation
              {donations.length !== 1 ? 's' : ''}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {donations.map((donation) => (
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
                    <p className="text-xs text-gray-400">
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
                        Collected by:{' '}
                        {donation.collectedByName || 'A user'}
                      </p>
                      <p className="text-xs text-gray-500 mt-1">
                        {formatDate(donation.collectedAt)}
                      </p>
                    </div>
                  )}

                  <div className="mt-auto pt-5">
                    {donation.status === 'available' && (
                      <div className="grid grid-cols-2 gap-3">
                        <button
                          type="button"
                          onClick={() => handleEditClick(donation)}
                          disabled={Boolean(actionLoading) || saving}
                          className="flex items-center justify-center gap-2 py-3 px-3 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-semibold text-sm transition disabled:opacity-50"
                        >
                          <FaEdit />
                          Edit
                        </button>

                        <button
                          type="button"
                          onClick={() => handleDeleteDonation(donation)}
                          disabled={actionLoading === donation.id || saving}
                          className="flex items-center justify-center gap-2 py-3 px-3 rounded-xl bg-red-50 hover:bg-red-100 text-red-700 font-semibold text-sm transition disabled:opacity-50"
                        >
                          <FaTrash />
                          {actionLoading === donation.id
                            ? 'Deleting...'
                            : 'Delete'}
                        </button>
                      </div>
                    )}

                    {donation.status === 'claimed' && (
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

export default MyDonations;
