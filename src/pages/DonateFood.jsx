
import React, { useState, useEffect } from 'react';
import { db } from '../firebase-config';
import {
  collection,
  addDoc,
  doc,
  getDoc,
  serverTimestamp,
} from 'firebase/firestore';
import { useNavigate } from 'react-router-dom';
import {
  FaLeaf,
  FaUtensils,
  FaCalendarAlt,
  FaMapMarkerAlt,
  FaPhoneAlt,
  FaStickyNote,
  FaArrowRight,
  FaCheckCircle,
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
    'w-full rounded-xl border border-gray-200 bg-[#fafcfa] px-4 py-3.5 text-sm text-gray-800 outline-none transition placeholder:text-gray-400 focus:border-emerald-500 focus:bg-white focus:ring-4 focus:ring-emerald-50 disabled:opacity-60';

  const labelClass = 'mb-2 block text-sm font-semibold text-gray-700';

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

    const today = new Date();
    const todayLocal = [
      today.getFullYear(),
      String(today.getMonth() + 1).padStart(2, '0'),
      String(today.getDate()).padStart(2, '0'),
    ].join('-');

    if (expiryDate < todayLocal) {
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

      await addDoc(collection(db, 'donations'), donationData);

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
    <div className="min-h-screen bg-[#f7faf7] px-4 py-10 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-5xl">

        <div className="mb-9 text-center">
          <div className="mx-auto mb-5 flex h-20 w-20 items-center justify-center overflow-hidden rounded-2xl bg-white p-2 shadow-md shadow-emerald-900/10">
            <img
              src="/sharebite-logo.png"
              alt="ShareBite logo"
              className="h-full w-full object-contain"
            />
          </div>

          <p className="mb-3 text-sm font-bold uppercase tracking-[0.2em] text-emerald-700">
            Make a Difference
          </p>

          <h1 className="text-4xl font-extrabold tracking-tight text-gray-900 sm:text-5xl">
            Donate Food
          </h1>

          <p className="mx-auto mt-4 max-w-2xl text-base leading-7 text-gray-500">
            Your surplus food can become someone's next meal.
            Share the details below and help us spread hope.
          </p>
        </div>

        <div className="overflow-hidden rounded-3xl border border-gray-100 bg-white shadow-xl shadow-emerald-900/5">

          <div className="flex flex-col gap-3 bg-[#153d2b] px-6 py-7 text-white sm:flex-row sm:items-center sm:justify-between sm:px-9">
            <div>
              <h2 className="text-xl font-bold">Donation Details</h2>
              <p className="mt-1 text-sm text-emerald-100/70">
                Fields marked with * are required.
              </p>
            </div>

            <div className="flex items-center gap-2 text-sm font-medium text-emerald-100">
              <FaLeaf />
              Share Food. Spread Hope.
            </div>
          </div>

          <form onSubmit={handleAddDonation} className="space-y-9 p-6 sm:p-9">

            {error && (
              <div
                role="alert"
                className="rounded-xl border border-red-200 bg-red-50 px-5 py-4 text-sm leading-6 text-red-700"
              >
                <strong className="font-bold">Unable to submit: </strong>
                {error}
              </div>
            )}

            {success && (
              <div
                role="status"
                className="flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-5 py-4 text-sm font-medium text-emerald-700"
              >
                <FaCheckCircle className="shrink-0 text-lg" />
                {success}
              </div>
            )}

            <section>
              <div className="mb-6 flex items-center gap-3 border-b border-gray-100 pb-4">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-100 text-lg text-emerald-700">
                  <FaUtensils />
                </div>

                <div>
                  <h3 className="font-bold text-gray-900">Food Information</h3>
                  <p className="text-xs text-gray-500">
                    Tell us what you would like to donate.
                  </p>
                </div>
              </div>

              <div className="grid gap-6 sm:grid-cols-2">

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
                    <FaCalendarAlt className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />

                    <input
                      id="expiryDate"
                      type="date"
                      value={expiryDate}
                      onChange={(e) => setExpiryDate(e.target.value)}
                      min={new Date().toLocaleDateString('en-CA')}
                      className={`${inputClass} pl-11`}
                      required
                      disabled={loading}
                    />
                  </div>
                </div>
              </div>
            </section>

            <section>
              <div className="mb-6 flex items-center gap-3 border-b border-gray-100 pb-4">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-100 text-lg text-emerald-700">
                  <FaMapMarkerAlt />
                </div>

                <div>
                  <h3 className="font-bold text-gray-900">Pickup Information</h3>
                  <p className="text-xs text-gray-500">
                    Help the receiving organization coordinate collection.
                  </p>
                </div>
              </div>

              <div className="space-y-6">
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
                    <FaPhoneAlt className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />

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
                      className={`${inputClass} pl-11`}
                      required
                      disabled={loading}
                    />
                  </div>

                  <p className="mt-2 text-xs text-gray-400">
                    This information helps coordinate food collection.
                  </p>
                </div>
              </div>
            </section>

            <section>
              <div className="mb-6 flex items-center gap-3 border-b border-gray-100 pb-4">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-100 text-lg text-emerald-700">
                  <FaStickyNote />
                </div>

                <div>
                  <h3 className="font-bold text-gray-900">
                    Additional Information
                  </h3>
                  <p className="text-xs text-gray-500">
                    Optional details about your donation.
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
                  rows={4}
                  placeholder="Dietary information, packaging details, preferred pickup times, etc."
                  className={`${inputClass} resize-y`}
                  disabled={loading}
                />
              </div>
            </section>

            <div className="flex items-start gap-3 rounded-xl border border-emerald-100 bg-[#f4f8f4] p-5">
              <FaCheckCircle className="mt-0.5 shrink-0 text-lg text-emerald-600" />
              <p className="text-sm leading-6 text-gray-600">
                Please ensure that the food is safe to consume,
                properly stored, and accurately described before
                submitting your donation.
              </p>
            </div>

            <div className="border-t border-gray-100 pt-7">
              <button
                type="submit"
                disabled={loading || !user?.uid}
                className="flex w-full items-center justify-center gap-3 rounded-xl bg-emerald-600 px-6 py-4 text-base font-bold text-white shadow-lg shadow-emerald-100 transition duration-300 hover:-translate-y-0.5 hover:bg-emerald-700 hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0"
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

              <p className="mt-4 text-center text-xs text-gray-400">
                Thank you for being part of the ShareBite community.
              </p>
            </div>
          </form>
        </div>

        <div className="mt-7 text-center">
          <p className="text-sm text-gray-500">
            Every contribution matters.
            <span className="ml-1 font-semibold text-emerald-700">
              Thank you for sharing hope.
            </span>
          </p>
        </div>

      </div>
    </div>
  );
};

export default DonateFood;
