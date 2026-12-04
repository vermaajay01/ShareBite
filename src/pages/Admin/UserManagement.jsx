
import React, { useState, useEffect, useMemo } from 'react';
import { db, auth } from '../../firebase-config';
import {
  collection,
  getDocs,
  doc,
  writeBatch,
} from 'firebase/firestore';

import {
  FaUsers,
  FaUserShield,
  FaHandHoldingHeart,
  FaSearch,
  FaEdit,
  FaTrash,
  FaTimes,
  FaCheck,
  FaSyncAlt,
  FaLeaf,
  FaExclamationCircle,
  FaCheckCircle,
  FaEnvelope,
} from 'react-icons/fa';

const UserManagement = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');

  const [editingUserId, setEditingUserId] = useState(null);
  const [selectedRole, setSelectedRole] = useState('');

  const [deletingUserId, setDeletingUserId] = useState(null);
  const [processingId, setProcessingId] = useState(null);

  const currentUser = auth.currentUser;

  const fetchUsers = async (isRefresh = false) => {
    if (isRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }

    setError('');

    try {
      const usersSnapshot = await getDocs(collection(db, 'users'));

      const usersData = usersSnapshot.docs.map((document) => ({
        id: document.id,
        ...document.data(),
      }));

      usersData.sort((a, b) =>
        (a.name || a.email || '').localeCompare(
          b.name || b.email || ''
        )
      );

      setUsers(usersData);
    } catch (err) {
      console.error('Error fetching users:', err);
      setError(
        'Unable to load users. Please check your permissions and try again.'
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const userCounts = useMemo(() => ({
    total: users.length,
    donors: users.filter((item) => item.role === 'donor').length,
    ngos: users.filter((item) => item.role === 'ngo').length,
    admins: users.filter((item) => item.role === 'admin').length,
  }), [users]);

  const filteredUsers = useMemo(() => {
    const search = searchTerm.trim().toLowerCase();

    return users.filter((item) => {
      const matchesRole =
        roleFilter === 'all' || item.role === roleFilter;

      const matchesSearch =
        !search ||
        (item.name || '').toLowerCase().includes(search) ||
        (item.email || '').toLowerCase().includes(search) ||
        item.id.toLowerCase().includes(search);

      return matchesRole && matchesSearch;
    });
  }, [users, searchTerm, roleFilter]);

  const handleStartEditing = (userItem) => {
    if (userItem.id === currentUser?.uid) {
      setError('You cannot change your own administrator role.');
      return;
    }

    setError('');
    setSuccess('');
    setEditingUserId(userItem.id);
    setSelectedRole(userItem.role || 'donor');
    setDeletingUserId(null);
  };

  const handleCancelEditing = () => {
    setEditingUserId(null);
    setSelectedRole('');
  };

  // Update the user profile and notification directory atomically.
  const handleChangeRole = async (userId) => {
    if (!['donor', 'ngo', 'admin'].includes(selectedRole)) {
      setError('Please select a valid role.');
      return;
    }

    if (userId === currentUser?.uid) {
      setError('You cannot change your own role.');
      return;
    }

    const targetUser = users.find((item) => item.id === userId);

    if (!targetUser || targetUser.role === selectedRole) {
      handleCancelEditing();
      return;
    }

    setProcessingId(userId);
    setError('');
    setSuccess('');

    try {
      const batch = writeBatch(db);

      const userRef = doc(db, 'users', userId);
      const recipientRef = doc(
        db,
        'notificationRecipients',
        userId
      );

      batch.update(userRef, {
        role: selectedRole,
      });

      // Creates the directory document if missing, or updates it
      // if it already exists. Firestore rules must authorize both cases.
      batch.set(recipientRef, {
        uid: userId,
        role: selectedRole,
      });

      await batch.commit();

      setUsers((previousUsers) =>
        previousUsers.map((item) =>
          item.id === userId
            ? { ...item, role: selectedRole }
            : item
        )
      );

      setSuccess(
        `${targetUser.name || targetUser.email || 'User'} now has the ${selectedRole} role.`
      );

      handleCancelEditing();
    } catch (err) {
      console.error('Error updating user role:', err);
      setError(
        'Unable to update the user role and notification directory. Check your Firestore rules.'
      );
    } finally {
      setProcessingId(null);
    }
  };

  // Delete both Firestore documents atomically.
  const handleDeleteUser = async (userItem) => {
    if (userItem.id === currentUser?.uid) {
      setError('You cannot delete your own account from this panel.');
      return;
    }

    setProcessingId(userItem.id);
    setError('');
    setSuccess('');

    try {
      const batch = writeBatch(db);

      batch.delete(doc(db, 'users', userItem.id));
      batch.delete(
        doc(db, 'notificationRecipients', userItem.id)
      );

      await batch.commit();

      setUsers((previousUsers) =>
        previousUsers.filter((item) => item.id !== userItem.id)
      );

      setDeletingUserId(null);

      setSuccess(
        `The Firestore profile and notification directory entry for ${userItem.email || userItem.name || 'this user'} were deleted. Their Firebase Authentication account has not been deleted.`
      );
    } catch (err) {
      console.error('Error deleting user:', err);
      setError(
        'Unable to delete this user profile and directory entry. Check your Firestore permissions.'
      );
    } finally {
      setProcessingId(null);
    }
  };

  const getRoleStyle = (role) => {
    switch (role) {
      case 'admin':
        return 'bg-purple-50 text-purple-700 border-purple-100';
      case 'ngo':
        return 'bg-blue-50 text-blue-700 border-blue-100';
      case 'donor':
        return 'bg-emerald-50 text-emerald-700 border-emerald-100';
      default:
        return 'bg-gray-100 text-gray-600 border-gray-200';
    }
  };

  const getInitials = (name, email) => {
    const value = name || email || 'U';

    return value
      .split(/[\s@._-]+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0])
      .join('')
      .toUpperCase();
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center">
        <div className="w-12 h-12 border-4 border-emerald-100 border-t-emerald-700 rounded-full animate-spin" />
        <p className="text-gray-500 mt-4 font-medium">
          Loading user management...
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8 sm:py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">

        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-2 text-emerald-700 text-sm font-semibold uppercase tracking-widest mb-2">
            <FaLeaf />
            ShareBite Administration
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h1 className="text-3xl sm:text-4xl font-bold text-gray-900">
                User Management
              </h1>
              <p className="text-gray-500 mt-2">
                View users and manage their platform roles.
              </p>
            </div>

            <button
              onClick={() => fetchUsers(true)}
              disabled={refreshing}
              className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-white border border-gray-200 text-gray-700 font-semibold hover:bg-gray-50 transition disabled:opacity-60"
            >
              <FaSyncAlt className={refreshing ? 'animate-spin' : ''} />
              {refreshing ? 'Refreshing...' : 'Refresh Users'}
            </button>
          </div>
        </div>

        {/* Feedback */}
        {error && (
          <div className="flex items-start gap-3 bg-red-50 border border-red-100 text-red-700 rounded-xl p-4 mb-6">
            <FaExclamationCircle className="mt-0.5 shrink-0" />
            <p className="text-sm">{error}</p>
            <button
              onClick={() => setError('')}
              className="ml-auto"
              aria-label="Dismiss error"
            >
              <FaTimes />
            </button>
          </div>
        )}

        {success && (
          <div className="flex items-start gap-3 bg-emerald-50 border border-emerald-100 text-emerald-800 rounded-xl p-4 mb-6">
            <FaCheckCircle className="mt-0.5 shrink-0" />
            <p className="text-sm">{success}</p>
            <button
              onClick={() => setSuccess('')}
              className="ml-auto"
              aria-label="Dismiss success"
            >
              <FaTimes />
            </button>
          </div>
        )}

        {/* Statistics */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {[
            {
              label: 'Total Users',
              value: userCounts.total,
              icon: FaUsers,
              style: 'bg-emerald-50 text-emerald-700',
            },
            {
              label: 'Donors',
              value: userCounts.donors,
              icon: FaHandHoldingHeart,
              style: 'bg-blue-50 text-blue-700',
            },
            {
              label: 'NGOs',
              value: userCounts.ngos,
              icon: FaUsers,
              style: 'bg-amber-50 text-amber-700',
            },
            {
              label: 'Administrators',
              value: userCounts.admins,
              icon: FaUserShield,
              style: 'bg-purple-50 text-purple-700',
            },
          ].map((stat) => {
            const Icon = stat.icon;

            return (
              <div
                key={stat.label}
                className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm"
              >
                <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${stat.style}`}>
                  <Icon className="text-lg" />
                </div>

                <p className="text-2xl font-bold text-gray-900 mt-4">
                  {stat.value}
                </p>

                <p className="text-sm text-gray-500 mt-1">
                  {stat.label}
                </p>
              </div>
            );
          })}
        </section>

        {/* User table */}
        <section className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="p-5 sm:p-6 border-b border-gray-100">
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
              <div>
                <h2 className="text-xl font-bold text-gray-900">
                  Registered Users
                </h2>
                <p className="text-sm text-gray-500 mt-1">
                  {filteredUsers.length} of {users.length} users displayed
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1">
                  <FaSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Search name, email or ID..."
                    className="w-full sm:w-64 pl-11 pr-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>

                <select
                  value={roleFilter}
                  onChange={(e) => setRoleFilter(e.target.value)}
                  className="px-4 py-3 rounded-xl border border-gray-200 bg-white text-gray-700 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                >
                  <option value="all">All Roles</option>
                  <option value="donor">Donors</option>
                  <option value="ngo">NGOs</option>
                  <option value="admin">Administrators</option>
                </select>
              </div>
            </div>
          </div>

          {users.length === 0 ? (
            <div className="py-16 px-6 text-center">
              <div className="w-16 h-16 rounded-2xl bg-gray-100 text-gray-500 flex items-center justify-center mx-auto mb-4">
                <FaUsers className="text-2xl" />
              </div>
              <h3 className="text-lg font-bold text-gray-900">
                No users found
              </h3>
              <p className="text-gray-500 mt-2">
                There are currently no registered user profiles.
              </p>
            </div>
          ) : filteredUsers.length === 0 ? (
            <div className="py-16 px-6 text-center">
              <FaSearch className="text-3xl text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-bold text-gray-900">
                No matching users
              </h3>
              <p className="text-gray-500 mt-2">
                Try another search term or role filter.
              </p>
              <button
                onClick={() => {
                  setSearchTerm('');
                  setRoleFilter('all');
                }}
                className="mt-4 text-emerald-700 font-semibold hover:underline"
              >
                Clear filters
              </button>
            </div>
          ) : (
            <>
              {/* Desktop table */}
              <div className="hidden md:block overflow-x-auto">
                <table className="w-full text-left">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">
                        User
                      </th>
                      <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">
                        Email
                      </th>
                      <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">
                        Role
                      </th>
                      <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider text-right">
                        Actions
                      </th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-gray-100">
                    {filteredUsers.map((userItem) => {
                      const isCurrentUser = userItem.id === currentUser?.uid;
                      const isEditing = editingUserId === userItem.id;
                      const isDeleting = deletingUserId === userItem.id;
                      const isProcessing = processingId === userItem.id;

                      return (
                        <tr key={userItem.id} className="hover:bg-gray-50/70">
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-3">
                              <div className="w-11 h-11 rounded-xl bg-emerald-50 text-emerald-800 flex items-center justify-center font-bold shrink-0">
                                {getInitials(userItem.name, userItem.email)}
                              </div>
                              <div>
                                <p className="font-semibold text-gray-900">
                                  {userItem.name || 'Unnamed User'}
                                  {isCurrentUser && (
                                    <span className="ml-2 text-xs text-emerald-700">
                                      You
                                    </span>
                                  )}
                                </p>
                                <p className="text-xs text-gray-400">
                                  ID: {userItem.id}
                                </p>
                              </div>
                            </div>
                          </td>

                          <td className="px-6 py-4 text-sm text-gray-600">
                            {userItem.email || 'No email'}
                          </td>

                          <td className="px-6 py-4">
                            {isEditing ? (
                              <select
                                value={selectedRole}
                                onChange={(e) => setSelectedRole(e.target.value)}
                                className="px-3 py-2 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                              >
                                <option value="donor">Donor</option>
                                <option value="ngo">NGO</option>
                                <option value="admin">Admin</option>
                              </select>
                            ) : (
                              <span className={`inline-flex px-3 py-1.5 rounded-full border text-xs font-bold capitalize ${getRoleStyle(userItem.role)}`}>
                                {userItem.role || 'Unknown'}
                              </span>
                            )}
                          </td>

                          <td className="px-6 py-4">
                            <div className="flex items-center justify-end gap-2">
                              {isEditing ? (
                                <>
                                  <button
                                    onClick={() => handleChangeRole(userItem.id)}
                                    disabled={isProcessing}
                                    title="Save role"
                                    className="w-9 h-9 rounded-lg bg-emerald-50 text-emerald-700 hover:bg-emerald-100 flex items-center justify-center disabled:opacity-50"
                                  >
                                    <FaCheck />
                                  </button>
                                  <button
                                    onClick={handleCancelEditing}
                                    disabled={isProcessing}
                                    title="Cancel"
                                    className="w-9 h-9 rounded-lg bg-gray-100 text-gray-600 hover:bg-gray-200 flex items-center justify-center"
                                  >
                                    <FaTimes />
                                  </button>
                                </>
                              ) : isDeleting ? (
                                <>
                                  <span className="text-xs text-red-600 font-semibold">
                                    Confirm?
                                  </span>
                                  <button
                                    onClick={() => handleDeleteUser(userItem)}
                                    disabled={isProcessing}
                                    className="px-3 py-2 rounded-lg bg-red-600 text-white text-xs font-bold hover:bg-red-700 disabled:opacity-50"
                                  >
                                    {isProcessing ? 'Deleting...' : 'Yes, Delete'}
                                  </button>
                                  <button
                                    onClick={() => setDeletingUserId(null)}
                                    disabled={isProcessing}
                                    className="w-9 h-9 rounded-lg bg-gray-100 text-gray-600 flex items-center justify-center"
                                  >
                                    <FaTimes />
                                  </button>
                                </>
                              ) : (
                                <>
                                  <button
                                    onClick={() => handleStartEditing(userItem)}
                                    disabled={isCurrentUser || isProcessing}
                                    title={isCurrentUser ? 'Cannot change your own role' : 'Change role'}
                                    className="w-9 h-9 rounded-lg bg-emerald-50 text-emerald-700 hover:bg-emerald-100 flex items-center justify-center disabled:opacity-30 disabled:cursor-not-allowed"
                                  >
                                    <FaEdit />
                                  </button>

                                  <button
                                    onClick={() => {
                                      setError('');
                                      setSuccess('');
                                      setEditingUserId(null);
                                      setDeletingUserId(userItem.id);
                                    }}
                                    disabled={isCurrentUser || isProcessing}
                                    title={isCurrentUser ? 'Cannot delete your own account' : 'Delete profile'}
                                    className="w-9 h-9 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 flex items-center justify-center disabled:opacity-30 disabled:cursor-not-allowed"
                                  >
                                    <FaTrash />
                                  </button>
                                </>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Mobile user cards */}
              <div className="md:hidden divide-y divide-gray-100">
                {filteredUsers.map((userItem) => {
                  const isCurrentUser = userItem.id === currentUser?.uid;
                  const isEditing = editingUserId === userItem.id;
                  const isDeleting = deletingUserId === userItem.id;
                  const isProcessing = processingId === userItem.id;

                  return (
                    <div key={userItem.id} className="p-5">
                      <div className="flex items-start gap-3">
                        <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-800 flex items-center justify-center font-bold shrink-0">
                          {getInitials(userItem.name, userItem.email)}
                        </div>

                        <div className="min-w-0 flex-1">
                          <p className="font-bold text-gray-900 break-words">
                            {userItem.name || 'Unnamed User'}
                            {isCurrentUser && (
                              <span className="ml-2 text-xs text-emerald-700">
                                You
                              </span>
                            )}
                          </p>

                          <p className="text-sm text-gray-500 break-all mt-1">
                            <FaEnvelope className="inline mr-1" />
                            {userItem.email || 'No email'}
                          </p>

                          <div className="mt-3">
                            {isEditing ? (
                              <select
                                value={selectedRole}
                                onChange={(e) => setSelectedRole(e.target.value)}
                                className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm"
                              >
                                <option value="donor">Donor</option>
                                <option value="ngo">NGO</option>
                                <option value="admin">Admin</option>
                              </select>
                            ) : (
                              <span className={`inline-flex px-3 py-1.5 rounded-full border text-xs font-bold capitalize ${getRoleStyle(userItem.role)}`}>
                                {userItem.role || 'Unknown'}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      <p className="text-xs text-gray-400 mt-3 break-all">
                        User ID: {userItem.id}
                      </p>

                      <div className="flex flex-wrap gap-2 mt-4">
                        {isEditing ? (
                          <>
                            <button
                              onClick={() => handleChangeRole(userItem.id)}
                              disabled={isProcessing}
                              className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-emerald-700 text-white text-sm font-semibold disabled:opacity-50"
                            >
                              <FaCheck />
                              {isProcessing ? 'Saving...' : 'Save Role'}
                            </button>
                            <button
                              onClick={handleCancelEditing}
                              disabled={isProcessing}
                              className="px-4 py-2.5 rounded-lg bg-gray-100 text-gray-700 text-sm font-semibold"
                            >
                              Cancel
                            </button>
                          </>
                        ) : isDeleting ? (
                          <>
                            <button
                              onClick={() => handleDeleteUser(userItem)}
                              disabled={isProcessing}
                              className="flex-1 px-4 py-2.5 rounded-lg bg-red-600 text-white text-sm font-semibold disabled:opacity-50"
                            >
                              {isProcessing ? 'Deleting...' : 'Confirm Delete'}
                            </button>
                            <button
                              onClick={() => setDeletingUserId(null)}
                              disabled={isProcessing}
                              className="px-4 py-2.5 rounded-lg bg-gray-100 text-gray-700 text-sm font-semibold"
                            >
                              Cancel
                            </button>
                          </>
                        ) : (
                          <>
                            <button
                              onClick={() => handleStartEditing(userItem)}
                              disabled={isCurrentUser || isProcessing}
                              className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-emerald-50 text-emerald-700 text-sm font-semibold disabled:opacity-30"
                            >
                              <FaEdit />
                              Change Role
                            </button>

                            <button
                              onClick={() => {
                                setError('');
                                setSuccess('');
                                setEditingUserId(null);
                                setDeletingUserId(userItem.id);
                              }}
                              disabled={isCurrentUser || isProcessing}
                              className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-red-50 text-red-600 text-sm font-semibold disabled:opacity-30"
                            >
                              <FaTrash />
                              Delete
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </section>

        {/* Security note */}
        <div className="mt-6 flex items-start gap-3 bg-amber-50 border border-amber-100 rounded-xl p-4">
          <FaUserShield className="text-amber-700 mt-0.5 shrink-0" />
          <div>
            <p className="text-sm font-bold text-amber-900">
              Administrator security
            </p>
            <p className="text-xs text-amber-800 mt-1 leading-relaxed">
              Role changes and profile deletions are protected by
              Firestore Security Rules. Deleting a Firestore profile
              does not delete its Firebase Authentication account.
            </p>
          </div>
        </div>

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

export default UserManagement;
