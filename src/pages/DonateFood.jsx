
import React, { useState, useEffect } from 'react';
import { db } from '../firebase-config';
import {
  collection,
  addDoc,
  doc,
  getDoc,
  getDocs,
  query,
  where,
  serverTimestamp,
} from 'firebase/firestore';
import { useNavigate } from 'react-router-dom';
import {
  FaUtensils,
  FaCalendarAlt,
  FaMapMarkerAlt,
  FaPhoneAlt,
  FaStickyNote,
  FaArrowRight,
  FaCheckCircle,
  FaLeaf,
} from 'react-icons/fa';

const DonateFood = ({ user }) => {
  const navigate = useNavigate();

  const [foodItem, setFoodItem] = useState('');
  const [customFoodItem, setCustomFoodItem] = useState('');
  const [category, setCategory] = useState('');
  const [quantity, setQuantity] = useState('');
  const [quantityUnit, setQuantityUnit] = useState('');
  const [expiryDate, setExpiryDate] = useState('');
  const [pickupLocation, setPickupLocation] = useState('');
  const [contactInfo, setContactInfo] = useState('');
  const [notes, setNotes] = useState('');

  const [loading, setLoading] = useState(false);
  const [profileLoading, setProfileLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    let active = true;

    const fetchUserData = async () => {
      if (!user?.uid) return;

      setProfileLoading(true);

      try {
        const userDocRef = doc(db, 'users', user.uid);
        const userDocSnap = await getDoc(userDocRef);

        if (active && userDocSnap.exists()) {
          setContactInfo(userDocSnap.data().contactInfo || '');
        }
      } catch (err) {
        console.error('Error fetching donor profile:', err);
      } finally {
        if (active) setProfileLoading(false);
      }
    };

    fetchUserData();

    return () => {
      active = false;
    };
  }, [user?.uid]);

  const foodItems = [
    'Rice',
    'Roti / Chapati',
    'Dal',
    'Vegetable Curry',
    'Paneer',
    'Biryani',
    'Pulao',
    'Bread',
    'Sandwich',
    'Fruits',
    'Vegetables',
    'Milk',
    'Curd / Yogurt',
    'Eggs',
    'Snacks',
    'Biscuits',
    'Packaged Food',
    'Other',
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

  const categories = [
    { value: 'cooked', label: 'Cooked Food' },
    { value: 'raw_produce', label: 'Raw Produce (Fruits/Vegetables)' },
    { value: 'packaged', label: 'Packaged / Canned Goods' },
    { value: 'baked', label: 'Baked Goods' },
    { value: 'dairy', label: 'Dairy & Eggs' },
    { value: 'meat', label: 'Meat & Poultry' },
    { value: 'other', label: 'Other' },
  ];

  const inputClass =
    'w-full min-w-0 rounded-xl border border-gray-200 bg-gray-50 px-3.5 py-3 text-sm text-gray-800 outline-none transition placeholder:text-gray-400 focus:border-emerald-500 focus:bg-white focus:ring-4 focus:ring-emerald-50 disabled:opacity-60 sm:px-4 sm:py-3.5';

  const labelClass =
    'mb-1.5 block text-xs font-semibold text-gray-700 sm:mb-2 sm:text-sm';

  const today = new Date();

  const todayLocal = [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, '0'),
    String(today.getDate()).padStart(2, '0'),
  ].join('-');

  const resetForm = () => {
    setFoodItem('');
    setCustomFoodItem('');
    setCategory('');
    setQuantity('');
    setQuantityUnit('');
    setExpiryDate('');
    setPickupLocation('');
    setNotes('');
    setError('');
  };

  // Notify all registered NGOs and admins.
  const notifyDonationRecipients = async (donationId, foodName) => {
    const recipientsQuery = query(
      collection(db, 'notificationRecipients'),
      where('role', 'in', ['ngo', 'admin'])
    );

    const recipientsSnapshot = await getDocs(recipientsQuery);

    const notificationPromises = recipientsSnapshot.docs.map((recipient) =>
      addDoc(collection(db, 'notifications'), {
        userId: recipient.id,
        title: 'New Food Donation',
        message: `A new food donation (${foodName}) has been posted. Check it out on ShareBite.`,
        read: false,
        type: 'new_donation',
        relatedDonationId: donationId,
        createdAt: serverTimestamp(),
      })
    );

    const results = await Promise.allSettled(notificationPromises);

    const failed = results.filter(
      (result) => result.status === 'rejected'
    );

    if (failed.length > 0) {
      console.error('Some donation notifications failed:', failed);
    }
  };

  const handleAddDonation = async (e) => {
    e.preventDefault();

    setError('');
    setSuccess('');

    if (!user?.uid) {
      setError('Please log in before submitting a food donation.');
      return;
    }

    const trimmedFoodItem =
      foodItem === 'Other' ? customFoodItem.trim() : foodItem;

    const trimmedQuantity = quantity.trim();
    const trimmedLocation = pickupLocation.trim();
    const trimmedContact = contactInfo.trim();
    const trimmedNotes = notes.trim();

    if (
      !trimmedFoodItem ||
      !category ||
      !trimmedQuantity ||
      !quantityUnit ||
      !expiryDate ||
      !trimmedLocation ||
      !trimmedContact
    ) {
      setError('Please complete all required fields.');
      return;
    }

    const quantityNumber = Number(trimmedQuantity);

    if (!Number.isFinite(quantityNumber) || quantityNumber <= 0) {
      setError('Please enter a valid quantity greater than zero.');
      return;
    }

    const currentDate = new Date();

    const currentLocalDate = [
      currentDate.getFullYear(),
      String(currentDate.getMonth() + 1).padStart(2, '0'),
      String(currentDate.getDate()).padStart(2, '0'),
    ].join('-');

    if (expiryDate < currentLocalDate) {
      setError('The expiry or best-before date cannot be in the past.');
      return;
    }

    setLoading(true);

    try {
      const userDoc = await getDoc(doc(db, 'users', user.uid));

      if (!userDoc.exists()) {
        throw new Error(
          'Your user profile could not be found. Please contact support.'
        );
      }

      const userData = userDoc.data();

      const donorName =
        userData.name || user.name || 'Anonymous Donor';

      const donorEmail =
        userData.email || user.email || '';

      const donationData = {
        donorId: user.uid,
        donorName,
        donorEmail,
        foodItem: trimmedFoodItem,
        category,
        quantity: `${quantityNumber} ${quantityUnit}`,
        expiryDate,
        pickupLocation: trimmedLocation,
        contactInfo: trimmedContact,
        notes: trimmedNotes,
        status: 'available',
        createdAt: serverTimestamp(),
      };

      // Save donation first.
      const donationRef = await addDoc(
        collection(db, 'donations'),
        donationData
      );

      // Notification errors must not undo a successful donation.
      try {
        await notifyDonationRecipients(
          donationRef.id,
          trimmedFoodItem
        );
      } catch (notificationError) {
        console.error(
          'Donation saved, but notifications failed:',
          notificationError
        );
      }

      setSuccess('Your food donation has been successfully submitted!');

      resetForm();

      setTimeout(() => {
        navigate('/my-donations');
      }, 1000);
    } catch (err) {
      console.error('Error adding donation:', err);

      setError(
        err.message || 'Unable to submit your donation. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 px-3 py-4 sm:px-6 sm:py-8">
      <div className="mx-auto max-w-4xl">

        <div className="mb-5 sm:mb-8">
          <div className="mb-2 inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700">
            <FaLeaf />
            Make a Difference
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-gray-900 sm:text-4xl">
            Donate Food
          </h1>

          <p className="mt-1.5 max-w-2xl text-sm leading-6 text-gray-500 sm:mt-3 sm:text-base">
            Your surplus food can become someone's next meal. Share the
            details below and help us spread hope.
          </p>
        </div>

        <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm sm:rounded-3xl">

          <div className="flex items-center justify-between gap-3 bg-emerald-800 px-4 py-4 text-white sm:px-7 sm:py-6">
            <div>
              <h2 className="text-base font-bold sm:text-xl">
                Donation Details
              </h2>
              <p className="mt-1 text-xs text-emerald-100">
                Fields marked with * are required.
              </p>
            </div>

            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/10 sm:h-12 sm:w-12">
              <FaUtensils className="text-lg sm:text-xl" />
            </div>
          </div>

          <form
            onSubmit={handleAddDonation}
            className="space-y-6 p-4 sm:space-y-8 sm:p-7"
          >
            {error && (
              <div
                role="alert"
                className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm leading-6 text-red-700"
              >
                <strong>Unable to submit: </strong>
                {error}
              </div>
            )}

            {success && (
              <div
                role="status"
                className="flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700"
              >
                <FaCheckCircle className="shrink-0 text-lg" />
                {success}
              </div>
            )}

            <section>
              <div className="mb-4 flex items-center gap-3 border-b border-gray-100 pb-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700 sm:h-11 sm:w-11">
                  <FaUtensils />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-gray-900 sm:text-base">
                    Food Information
                  </h3>
                  <p className="text-xs text-gray-500">
                    What would you like to donate?
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5">
                <div>
                  <label htmlFor="foodItem" className={labelClass}>
                    Food Item <span className="text-red-500">*</span>
                  </label>
                  <select
                    id="foodItem"
                    value={foodItem}
                    onChange={(e) => {
                      setFoodItem(e.target.value);
                      if (e.target.value !== 'Other') {
                        setCustomFoodItem('');
                      }
                    }}
                    className={inputClass}
                    required
                    disabled={loading}
                  >
                    <option value="">Select food item</option>
                    {foodItems.map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </select>
                </div>

                {foodItem === 'Other' && (
                  <div>
                    <label htmlFor="customFoodItem" className={labelClass}>
                      Enter Food Item <span className="text-red-500">*</span>
                    </label>
                    <input
                      id="customFoodItem"
                      type="text"
                      value={customFoodItem}
                      onChange={(e) => setCustomFoodItem(e.target.value)}
                      placeholder="Enter food name"
                      className={inputClass}
                      required
                      disabled={loading}
                    />
                  </div>
                )}

                <div>
                  <label htmlFor="category" className={labelClass}>
                    Food Category <span className="text-red-500">*</span>
                  </label>
                  <select
                    id="category"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className={inputClass}
                    required
                    disabled={loading}
                  >
                    <option value="">Select a category</option>
                    {categories.map((item) => (
                      <option key={item.value} value={item.value}>
                        {item.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="quantity" className={labelClass}>
                    Quantity <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="quantity"
                    type="number"
                    min="0.01"
                    step="any"
                    value={quantity}
                    onChange={(e) => setQuantity(e.target.value)}
                    placeholder="Enter quantity"
                    className={inputClass}
                    required
                    disabled={loading}
                  />
                </div>

                <div>
                  <label htmlFor="quantityUnit" className={labelClass}>
                    Quantity Unit <span className="text-red-500">*</span>
                  </label>
                  <select
                    id="quantityUnit"
                    value={quantityUnit}
                    onChange={(e) => setQuantityUnit(e.target.value)}
                    className={inputClass}
                    required
                    disabled={loading}
                  >
                    <option value="">Select unit</option>
                    {quantityUnits.map((unit) => (
                      <option key={unit} value={unit}>
                        {unit}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="expiryDate" className={labelClass}>
                    Expiry / Best Before Date{' '}
                    <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <FaCalendarAlt className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input
                      id="expiryDate"
                      type="date"
                      value={expiryDate}
                      onChange={(e) => setExpiryDate(e.target.value)}
                      min={todayLocal}
                      className={`${inputClass} pl-10`}
                      required
                      disabled={loading}
                    />
                  </div>
                </div>
              </div>
            </section>

            <section>
              <div className="mb-4 flex items-center gap-3 border-b border-gray-100 pb-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700 sm:h-11 sm:w-11">
                  <FaMapMarkerAlt />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-gray-900 sm:text-base">
                    Pickup Information
                  </h3>
                  <p className="text-xs text-gray-500">
                    Help coordinate collection.
                  </p>
                </div>
              </div>

              <div className="space-y-4 sm:space-y-5">
                <div>
                  <label htmlFor="pickupLocation" className={labelClass}>
                    Pickup Location <span className="text-red-500">*</span>
                  </label>
                  <textarea
                    id="pickupLocation"
                    value={pickupLocation}
                    onChange={(e) => setPickupLocation(e.target.value)}
                    rows={3}
                    placeholder="Enter the complete pickup address"
                    className={`${inputClass} resize-y`}
                    required
                    disabled={loading}
                  />
                </div>

                <div>
                  <label htmlFor="contactInfo" className={labelClass}>
                    Contact Information <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <FaPhoneAlt className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input
                      id="contactInfo"
                      type="text"
                      value={contactInfo}
                      onChange={(e) => setContactInfo(e.target.value)}
                      placeholder={
                        profileLoading
                          ? 'Loading saved contact information...'
                          : 'Phone number or email'
                      }
                      className={`${inputClass} pl-10`}
                      required
                      disabled={loading}
                    />
                  </div>
                  <p className="mt-1.5 text-xs text-gray-400">
                    Your saved contact information is filled in automatically
                    when available.
                  </p>
                </div>
              </div>
            </section>

            <section>
              <div className="mb-4 flex items-center gap-3 border-b border-gray-100 pb-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700 sm:h-11 sm:w-11">
                  <FaStickyNote />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-gray-900 sm:text-base">
                    Additional Information
                  </h3>
                  <p className="text-xs text-gray-500">
                    Optional donation details.
                  </p>
                </div>
              </div>

              <div>
                <label htmlFor="notes" className={labelClass}>
                  Additional Notes
                </label>
                <textarea
                  id="notes"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  rows={3}
                  placeholder="Dietary information, packaging details, preferred pickup times, etc."
                  className={`${inputClass} resize-y`}
                  disabled={loading}
                />
              </div>
            </section>

            <div className="flex items-start gap-3 rounded-xl border border-emerald-100 bg-emerald-50/70 p-3.5 sm:p-4">
              <FaCheckCircle className="mt-0.5 shrink-0 text-emerald-600" />
              <p className="text-xs leading-5 text-gray-600 sm:text-sm sm:leading-6">
                Please ensure that the food is safe to consume, properly stored,
                and accurately described before submitting your donation.
              </p>
            </div>

            <div className="border-t border-gray-100 pt-5 sm:pt-6">
              <button
                type="submit"
                disabled={loading || !user?.uid}
                className="flex min-h-12 w-full items-center justify-center gap-3 rounded-xl bg-emerald-600 px-5 py-3.5 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-700 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60 sm:text-base"
              >
                {loading ? (
                  <>
                    <span className="h-5 w-5 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                    Submitting Donation...
                  </>
                ) : (
                  <>
                    Submit Food Donation
                    <FaArrowRight />
                  </>
                )}
              </button>

              <p className="mt-3 text-center text-xs text-gray-400">
                Thank you for being part of the ShareBite community.
              </p>
            </div>
          </form>
        </div>

        <p className="mt-5 pb-2 text-center text-xs font-medium text-gray-500">
          Every contribution matters. Thank you for sharing hope.
        </p>
      </div>
    </div>
  );
};

export default DonateFood;
