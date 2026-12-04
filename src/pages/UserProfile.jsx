
import React, { useState, useEffect } from 'react';
import { db } from '../firebase-config';
import { doc, getDoc, updateDoc } from 'firebase/firestore';
import { useNavigate } from 'react-router-dom';
import {
  FaLeaf,
  FaUser,
  FaEnvelope,
  FaPhone,
  FaBuilding,
  FaEdit,
  FaSave,
  FaTimes,
  FaShieldAlt,
  FaCheckCircle,
  FaExclamationCircle,
} from 'react-icons/fa';

const UserProfile = ({ user }) => {
  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [isEditing, setIsEditing] = useState(false);

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    contactInfo: '',
    organizationName: '',
  });

  const navigate = useNavigate();

  useEffect(() => {
    if (!user) {
      setLoading(false);
      navigate('/auth');
      return;
    }

    const fetchUserProfile = async () => {
      setLoading(true);
      setError('');

      try {
        const userDocRef = doc(db, 'users', user.uid);
        const docSnap = await getDoc(userDocRef);

        if (docSnap.exists()) {
          const fetchedData = docSnap.data();

          setUserData(fetchedData);
          setFormData({
            name: fetchedData.name || '',
            email: fetchedData.email || user.email || '',
            contactInfo: fetchedData.contactInfo || '',
            organizationName: fetchedData.organizationName || '',
          });
        } else {
          setError('Your profile could not be found. Please contact support.');
        }
      } catch (err) {
        console.error('Error fetching user profile:', err);
        setError('Unable to load your profile. Please try again.');
      } finally {
        setLoading(false);
      }
    };

    fetchUserProfile();
  }, [user, navigate]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const resetForm = () => {
    setFormData({
      name: userData?.name || '',
      email: userData?.email || user?.email || '',
      contactInfo: userData?.contactInfo || '',
      organizationName: userData?.organizationName || '',
    });
  };

  const handleCancel = () => {
    resetForm();
    setIsEditing(false);
    setError('');
    setSuccess('');
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();

    if (!user?.uid) {
      setError('You must be logged in to update your profile.');
      return;
    }

    if (!formData.name.trim()) {
      setError('Please enter your name.');
      return;
    }

    setSaving(true);
    setError('');
    setSuccess('');

    try {
      const userDocRef = doc(db, 'users', user.uid);

      const updateData = {
        name: formData.name.trim(),
        contactInfo: formData.contactInfo.trim(),
      };

      if (user.role === 'ngo') {
        updateData.organizationName = formData.organizationName.trim();
      }

      await updateDoc(userDocRef, updateData);

      setUserData((prev) => ({
        ...prev,
        ...updateData,
      }));

      setFormData((prev) => ({
        ...prev,
        ...updateData,
      }));

      setIsEditing(false);
      setSuccess('Your profile has been updated successfully.');
    } catch (err) {
      console.error('Error updating user profile:', err);
      setError('Unable to update your profile. Please check your permissions and try again.');
    } finally {
      setSaving(false);
    }
  };

  const displayName =
    userData?.name || user?.name || user?.email || 'ShareBite Member';

  const roleLabel = userData?.role || user?.role || 'member';

  const initials = displayName
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase();

  if (loading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center">
        <div className="w-12 h-12 border-4 border-emerald-100 border-t-emerald-700 rounded-full animate-spin" />
        <p className="text-gray-500 mt-4 font-medium">
          Loading your profile...
        </p>
      </div>
    );
  }

  if (error && !userData) {
    return (
      <div className="max-w-xl mx-auto mt-12 px-4">
        <div className="bg-white rounded-2xl border border-red-100 p-8 text-center shadow-sm">
          <FaExclamationCircle className="text-red-500 text-3xl mx-auto mb-4" />
          <h2 className="text-xl font-bold text-gray-900 mb-2">
            Profile unavailable
          </h2>
          <p className="text-red-600">{error}</p>
          <button
            onClick={() => navigate('/')}
            className="mt-6 px-5 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl font-semibold transition"
          >
            Back to Home
          </button>
        </div>
      </div>
    );
  }

  if (!userData) {
    return (
      <div className="text-center mt-12 text-gray-600">
        No profile data available.
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8 sm:py-12">
      <div className="max-w-4xl mx-auto px-4 sm:px-6">

        {/* Page heading */}
        <div className="mb-8">
          <div className="flex items-center gap-2 text-emerald-700 text-sm font-semibold uppercase tracking-widest mb-2">
            <FaLeaf />
            ShareBite Account
          </div>

          <h1 className="text-3xl sm:text-4xl font-bold text-gray-900">
            My Profile
          </h1>

          <p className="text-gray-500 mt-2">
            Manage your personal information and account details.
          </p>
        </div>

        {/* Profile header */}
        <section className="bg-emerald-800 rounded-3xl p-6 sm:p-8 text-white mb-6 relative overflow-hidden">
          <div className="absolute -right-12 -top-16 w-56 h-56 rounded-full bg-emerald-700 opacity-60" />

          <div className="relative z-10 flex flex-col sm:flex-row sm:items-center gap-5">
            <div className="w-20 h-20 rounded-2xl bg-white text-emerald-800 flex items-center justify-center text-2xl font-bold shadow-sm shrink-0">
              {initials || <FaUser />}
            </div>

            <div className="flex-1">
              <h2 className="text-2xl font-bold">{displayName}</h2>
              <p className="text-emerald-100 mt-1">{userData.email || user?.email || 'No email available'}</p>

              <span className="inline-flex items-center gap-2 mt-3 px-3 py-1 rounded-full bg-white/10 text-emerald-50 text-xs font-semibold capitalize">
                <FaShieldAlt />
                {roleLabel} Account
              </span>
            </div>

            {!isEditing && (
              <button
                onClick={() => {
                  setError('');
                  setSuccess('');
                  setIsEditing(true);
                }}
                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-white text-emerald-800 font-bold hover:bg-emerald-50 transition"
              >
                <FaEdit />
                Edit Profile
              </button>
            )}
          </div>
        </section>

        {/* Feedback messages */}
        {error && (
          <div className="flex items-start gap-3 bg-red-50 border border-red-100 text-red-700 rounded-xl p-4 mb-6">
            <FaExclamationCircle className="mt-0.5 shrink-0" />
            <p className="text-sm">{error}</p>
          </div>
        )}

        {success && (
          <div className="flex items-start gap-3 bg-emerald-50 border border-emerald-100 text-emerald-800 rounded-xl p-4 mb-6">
            <FaCheckCircle className="mt-0.5 shrink-0" />
            <p className="text-sm">{success}</p>
          </div>
        )}

        {/* Profile details */}
        <section className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 sm:p-8">
          <div className="flex items-center justify-between mb-7">
            <div>
              <h2 className="text-xl font-bold text-gray-900">
                Personal Information
              </h2>
              <p className="text-sm text-gray-500 mt-1">
                Your registered ShareBite account details.
              </p>
            </div>

            <div className="w-11 h-11 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
              <FaUser className="text-lg" />
            </div>
          </div>

          {isEditing ? (
            <form onSubmit={handleSaveProfile} className="space-y-6">
              <div>
                <label htmlFor="name" className="block text-sm font-semibold text-gray-700 mb-2">
                  Full Name
                </label>

                <div className="relative">
                  <FaUser className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input
                    type="text"
                    id="name"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    placeholder="Enter your full name"
                    required
                    className="w-full pl-11 pr-4 py-3 rounded-xl border border-gray-200 bg-white text-gray-800 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="email" className="block text-sm font-semibold text-gray-700 mb-2">
                  Email Address
                </label>

                <div className="relative">
                  <FaEnvelope className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input
                    type="email"
                    id="email"
                    name="email"
                    value={formData.email}
                    readOnly
                    className="w-full pl-11 pr-4 py-3 rounded-xl border border-gray-200 bg-gray-50 text-gray-500 cursor-not-allowed"
                  />
                </div>

                <p className="text-xs text-gray-400 mt-2">
                  Your email is linked to your Firebase authentication account and cannot be changed here.
                </p>
              </div>

              <div>
                <label htmlFor="contactInfo" className="block text-sm font-semibold text-gray-700 mb-2">
                  Contact Information
                </label>

                <div className="relative">
                  <FaPhone className="absolute left-4 top-4 text-gray-400" />
                  <textarea
                    id="contactInfo"
                    name="contactInfo"
                    value={formData.contactInfo}
                    onChange={handleInputChange}
                    rows="3"
                    placeholder="Enter your phone number or contact details"
                    className="w-full pl-11 pr-4 py-3 rounded-xl border border-gray-200 bg-white text-gray-800 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition resize-y"
                  />
                </div>
              </div>

              {user.role === 'ngo' && (
                <div>
                  <label htmlFor="organizationName" className="block text-sm font-semibold text-gray-700 mb-2">
                    Organization Name
                  </label>

                  <div className="relative">
                    <FaBuilding className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input
                      type="text"
                      id="organizationName"
                      name="organizationName"
                      value={formData.organizationName}
                      onChange={handleInputChange}
                      placeholder="Enter your organization name"
                      className="w-full pl-11 pr-4 py-3 rounded-xl border border-gray-200 bg-white text-gray-800 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition"
                    />
                  </div>
                </div>
              )}

              <div className="flex flex-col-reverse sm:flex-row justify-end gap-3 pt-4 border-t border-gray-100">
                <button
                  type="button"
                  onClick={handleCancel}
                  disabled={saving}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl border border-gray-200 text-gray-600 font-semibold hover:bg-gray-50 transition disabled:opacity-50"
                >
                  <FaTimes />
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold transition disabled:opacity-60"
                >
                  <FaSave />
                  {saving ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          ) : (
            <div className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div className="p-4 rounded-xl bg-gray-50 border border-gray-100">
                  <div className="flex items-center gap-2 text-sm text-gray-500 mb-2">
                    <FaUser className="text-emerald-700" />
                    Full Name
                  </div>
                  <p className="font-semibold text-gray-900 break-words">
                    {userData.name || 'Not provided'}
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-gray-50 border border-gray-100">
                  <div className="flex items-center gap-2 text-sm text-gray-500 mb-2">
                    <FaEnvelope className="text-emerald-700" />
                    Email Address
                  </div>
                  <p className="font-semibold text-gray-900 break-all">
                    {userData.email || user?.email || 'Not provided'}
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-gray-50 border border-gray-100">
                  <div className="flex items-center gap-2 text-sm text-gray-500 mb-2">
                    <FaPhone className="text-emerald-700" />
                    Contact Information
                  </div>
                  <p className="font-semibold text-gray-900 break-words">
                    {userData.contactInfo || 'Not provided'}
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-gray-50 border border-gray-100">
                  <div className="flex items-center gap-2 text-sm text-gray-500 mb-2">
                    <FaShieldAlt className="text-emerald-700" />
                    Account Role
                  </div>
                  <p className="font-semibold text-gray-900 capitalize">
                    {roleLabel}
                  </p>
                </div>

                {user.role === 'ngo' && (
                  <div className="p-4 rounded-xl bg-gray-50 border border-gray-100 sm:col-span-2">
                    <div className="flex items-center gap-2 text-sm text-gray-500 mb-2">
                      <FaBuilding className="text-emerald-700" />
                      Organization Name
                    </div>
                    <p className="font-semibold text-gray-900 break-words">
                      {userData.organizationName || 'Not provided'}
                    </p>
                  </div>
                )}
              </div>

              <div className="pt-5 border-t border-gray-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <p className="text-sm text-gray-400">
                  Keep your contact information up to date.
                </p>

                <button
                  onClick={() => {
                    setError('');
                    setSuccess('');
                    setIsEditing(true);
                  }}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold transition"
                >
                  <FaEdit />
                  Edit Profile
                </button>
              </div>
            </div>
          )}
        </section>

        {/* Brand footer */}
        <div className="text-center mt-8">
          <FaLeaf className="inline-block text-emerald-600 mb-2" />
          <p className="text-sm text-gray-500">
            Share Food. Spread Hope.
          </p>
        </div>

      </div>
    </div>
  );
};

export default UserProfile;
