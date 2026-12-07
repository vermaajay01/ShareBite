
import React, { useState, useEffect } from 'react';
import { db } from '../firebase-config';
import { doc, getDoc, updateDoc } from 'firebase/firestore';
import { useNavigate } from 'react-router-dom';

import {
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

    const fetchProfile = async () => {
      setLoading(true);
      setError('');

      try {
        const snapshot = await getDoc(doc(db, 'users', user.uid));

        if (snapshot.exists()) {
          const data = snapshot.data();

          setUserData(data);
          setFormData({
            name: data.name || '',
            email: data.email || user.email || '',
            contactInfo: data.contactInfo || '',
            organizationName: data.organizationName || '',
          });
        } else {
          setError('Your profile could not be found.');
        }
      } catch (err) {
        console.error('Profile loading error:', err);
        setError('Unable to load your profile. Please try again.');
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [user, navigate]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleCancel = () => {
    setFormData({
      name: userData?.name || '',
      email: userData?.email || user?.email || '',
      contactInfo: userData?.contactInfo || '',
      organizationName: userData?.organizationName || '',
    });

    setIsEditing(false);
    setError('');
    setSuccess('');
  };

  const handleSave = async (e) => {
    e.preventDefault();

    if (!user?.uid) {
      setError('Please log in to update your profile.');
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
      const updateData = {
        name: formData.name.trim(),
        contactInfo: formData.contactInfo.trim(),
      };

      if (user.role === 'ngo') {
        updateData.organizationName = formData.organizationName.trim();
      }

      await updateDoc(doc(db, 'users', user.uid), updateData);

      setUserData((previous) => ({
        ...previous,
        ...updateData,
      }));

      setFormData((previous) => ({
        ...previous,
        ...updateData,
      }));

      setIsEditing(false);
      setSuccess('Profile updated successfully.');
    } catch (err) {
      console.error('Profile update error:', err);
      setError('Unable to update your profile. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const displayName =
    userData?.name || user?.name || user?.email || 'ShareBite Member';

  const role = userData?.role || user?.role || 'member';

  const initials = displayName
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase();

  if (loading) {
    return (
      <div className="min-h-[50vh] flex items-center justify-center">
        <div className="w-9 h-9 border-4 border-emerald-100 border-t-emerald-700 rounded-full animate-spin" />
      </div>
    );
  }

  if (!userData) {
    return (
      <div className="max-w-md mx-auto px-4 py-12 text-center">
        <FaExclamationCircle className="text-red-500 text-3xl mx-auto mb-3" />
        <h2 className="font-bold text-gray-900">Profile unavailable</h2>
        <p className="text-sm text-gray-500 mt-2">
          {error || 'No profile information is available.'}
        </p>
        <button
          onClick={() => navigate('/')}
          className="mt-5 px-5 py-2.5 rounded-xl bg-emerald-700 text-white font-semibold"
        >
          Back to Home
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-5 sm:py-8">
      <div className="max-w-3xl mx-auto px-3 sm:px-6">

        {/* Heading */}
        <div className="mb-5">
          <h1 className="text-2xl font-bold text-gray-900">
            My Profile
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            View and update your account information.
          </p>
        </div>

        {/* Profile summary */}
        <section className="bg-white border border-gray-100 rounded-2xl p-4 sm:p-5 mb-4">
          <div className="flex items-center gap-3">
            <div className="w-14 h-14 rounded-full bg-emerald-50 text-emerald-800 flex items-center justify-center text-lg font-bold shrink-0">
              {initials || <FaUser />}
            </div>

            <div className="min-w-0 flex-1">
              <h2 className="font-bold text-gray-900 break-words">
                {displayName}
              </h2>
              <p className="text-sm text-gray-500 break-all mt-0.5">
                {userData.email || user?.email || 'No email available'}
              </p>
              <span className="inline-flex items-center gap-1.5 mt-2 text-xs font-semibold text-emerald-700 capitalize">
                <FaShieldAlt />
                {role} account
              </span>
            </div>
          </div>
        </section>

        {/* Feedback */}
        {error && (
          <div className="flex items-start gap-2 p-3 mb-3 rounded-xl bg-red-50 text-red-700 text-sm">
            <FaExclamationCircle className="mt-0.5 shrink-0" />
            <p>{error}</p>
          </div>
        )}

        {success && (
          <div className="flex items-start gap-2 p-3 mb-3 rounded-xl bg-emerald-50 text-emerald-700 text-sm">
            <FaCheckCircle className="mt-0.5 shrink-0" />
            <p>{success}</p>
          </div>
        )}

        {/* Profile details */}
        <section className="bg-white border border-gray-100 rounded-2xl p-4 sm:p-6">
          <div className="flex items-center justify-between gap-3 mb-5">
            <div>
              <h2 className="font-bold text-gray-900">
                Personal Information
              </h2>
              <p className="text-xs text-gray-500 mt-1">
                Your registered account details.
              </p>
            </div>

            {!isEditing && (
              <button
                onClick={() => {
                  setError('');
                  setSuccess('');
                  setIsEditing(true);
                }}
                className="flex items-center gap-2 px-3 py-2.5 rounded-lg bg-emerald-50 text-emerald-700 text-sm font-semibold"
              >
                <FaEdit />
                Edit
              </button>
            )}
          </div>

          {isEditing ? (
            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  Full Name
                </label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  placeholder="Enter your name"
                  required
                  className="w-full p-3 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  Email Address
                </label>
                <input
                  type="email"
                  value={formData.email}
                  readOnly
                  className="w-full p-3 rounded-lg border border-gray-200 bg-gray-50 text-sm text-gray-500"
                />
                <p className="text-xs text-gray-400 mt-1">
                  Email cannot be changed here.
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  Contact Information
                </label>
                <input
                  type="text"
                  name="contactInfo"
                  value={formData.contactInfo}
                  onChange={handleInputChange}
                  placeholder="Enter your phone number"
                  className="w-full p-3 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              {user.role === 'ngo' && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">
                    Organization Name
                  </label>
                  <input
                    type="text"
                    name="organizationName"
                    value={formData.organizationName}
                    onChange={handleInputChange}
                    placeholder="Enter organization name"
                    className="w-full p-3 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              )}

              <div className="flex flex-col-reverse sm:flex-row gap-2 pt-3 border-t border-gray-100">
                <button
                  type="button"
                  onClick={handleCancel}
                  disabled={saving}
                  className="flex-1 py-3 rounded-lg border border-gray-200 text-gray-700 text-sm font-semibold disabled:opacity-50"
                >
                  <FaTimes className="inline mr-2" />
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="flex-1 py-3 rounded-lg bg-emerald-700 text-white text-sm font-semibold disabled:opacity-50"
                >
                  <FaSave className="inline mr-2" />
                  {saving ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          ) : (
            <div className="divide-y divide-gray-100">
              <div className="py-3 flex items-start gap-3">
                <FaUser className="text-emerald-700 mt-1 shrink-0" />
                <div className="min-w-0">
                  <p className="text-xs text-gray-500">Full Name</p>
                  <p className="text-sm font-medium text-gray-900 mt-1 break-words">
                    {userData.name || 'Not provided'}
                  </p>
                </div>
              </div>

              <div className="py-3 flex items-start gap-3">
                <FaEnvelope className="text-emerald-700 mt-1 shrink-0" />
                <div className="min-w-0">
                  <p className="text-xs text-gray-500">Email Address</p>
                  <p className="text-sm font-medium text-gray-900 mt-1 break-all">
                    {userData.email || user?.email || 'Not provided'}
                  </p>
                </div>
              </div>

              <div className="py-3 flex items-start gap-3">
                <FaPhone className="text-emerald-700 mt-1 shrink-0" />
                <div className="min-w-0">
                  <p className="text-xs text-gray-500">Contact Information</p>
                  <p className="text-sm font-medium text-gray-900 mt-1 break-words">
                    {userData.contactInfo || 'Not provided'}
                  </p>
                </div>
              </div>

              <div className="py-3 flex items-start gap-3">
                <FaShieldAlt className="text-emerald-700 mt-1 shrink-0" />
                <div>
                  <p className="text-xs text-gray-500">Account Role</p>
                  <p className="text-sm font-medium text-gray-900 mt-1 capitalize">
                    {role}
                  </p>
                </div>
              </div>

              {user.role === 'ngo' && (
                <div className="py-3 flex items-start gap-3">
                  <FaBuilding className="text-emerald-700 mt-1 shrink-0" />
                  <div className="min-w-0">
                    <p className="text-xs text-gray-500">Organization Name</p>
                    <p className="text-sm font-medium text-gray-900 mt-1 break-words">
                      {userData.organizationName || 'Not provided'}
                    </p>
                  </div>
                </div>
              )}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

export default UserProfile;
