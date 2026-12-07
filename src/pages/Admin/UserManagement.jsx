
import React, { useState, useEffect, useMemo } from 'react';
import { db, auth } from '../../firebase-config';
import {
  collection,
  getDocs,
  doc,
  writeBatch,
  serverTimestamp,
} from 'firebase/firestore';

import {
  FaUsers,
  FaSearch,
  FaEdit,
  FaTrash,
  FaCheck,
  FaTimes,
  FaSyncAlt,
  FaClock,
  FaCheckCircle,
  FaEnvelope,
  FaBuilding,
  FaExclamationCircle,
} from 'react-icons/fa';

const UserManagement = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [verificationFilter, setVerificationFilter] = useState('all');

  const [editingUserId, setEditingUserId] = useState(null);
  const [selectedRole, setSelectedRole] = useState('donor');
  const [deletingUserId, setDeletingUserId] = useState(null);
  const [processingId, setProcessingId] = useState(null);

  const currentUser = auth.currentUser;

  const getVerificationStatus = (user) =>
    user.verificationStatus || 'not_submitted';

  const fetchUsers = async (refresh = false) => {
    if (refresh) setRefreshing(true);
    else setLoading(true);

    setError('');

    try {
      const snapshot = await getDocs(collection(db, 'users'));

      const data = snapshot.docs.map((item) => ({
        id: item.id,
        ...item.data(),
      }));

      data.sort((a, b) =>
        (a.name || a.email || '').localeCompare(b.name || b.email || '')
      );

      setUsers(data);
    } catch (err) {
      console.error('Error fetching users:', err);
      setError('Unable to load users. Please check your permissions.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const counts = useMemo(() => ({
    total: users.length,
    donors: users.filter((u) => u.role === 'donor').length,
    ngos: users.filter((u) => u.role === 'ngo').length,
    pending: users.filter(
      (u) => u.role === 'ngo' && getVerificationStatus(u) === 'pending'
    ).length,
  }), [users]);

  const filteredUsers = useMemo(() => {
    const search = searchTerm.trim().toLowerCase();

    return users.filter((user) => {
      const matchesRole =
        roleFilter === 'all' || user.role === roleFilter;

      const matchesVerification =
        verificationFilter === 'all' ||
        (user.role === 'ngo' &&
          getVerificationStatus(user) === verificationFilter);

      const matchesSearch =
        !search ||
        (user.name || '').toLowerCase().includes(search) ||
        (user.email || '').toLowerCase().includes(search) ||
        (user.organizationName || '').toLowerCase().includes(search) ||
        (user.registrationNumber || '').toLowerCase().includes(search) ||
        user.id.toLowerCase().includes(search);

      return matchesRole && matchesVerification && matchesSearch;
    });
  }, [users, searchTerm, roleFilter, verificationFilter]);

  const handleStartEditing = (user) => {
    if (user.id === currentUser?.uid) {
      setError('You cannot change your own administrator role.');
      return;
    }

    setError('');
    setSuccess('');
    setEditingUserId(user.id);
    setSelectedRole(user.role || 'donor');
    setDeletingUserId(null);
  };

  const handleChangeRole = async (userId) => {
    if (!['donor', 'ngo', 'admin'].includes(selectedRole)) {
      setError('Please select a valid role.');
      return;
    }

    if (userId === currentUser?.uid) {
      setError('You cannot change your own role.');
      return;
    }

    const target = users.find((u) => u.id === userId);

    if (!target || target.role === selectedRole) {
      setEditingUserId(null);
      return;
    }

    setProcessingId(userId);
    setError('');
    setSuccess('');

    try {
      const batch = writeBatch(db);

      batch.update(doc(db, 'users', userId), {
        role: selectedRole,
      });

      batch.set(
        doc(db, 'notificationRecipients', userId),
        { uid: userId, role: selectedRole },
        { merge: true }
      );

      await batch.commit();

      setUsers((previous) =>
        previous.map((u) =>
          u.id === userId ? { ...u, role: selectedRole } : u
        )
      );

      setSuccess(
        `${target.name || target.email || 'User'} role updated to ${selectedRole}.`
      );

      setEditingUserId(null);
    } catch (err) {
      console.error('Role update error:', err);
      setError('Unable to update the user role. Check Firestore rules.');
    } finally {
      setProcessingId(null);
    }
  };

  const handleVerification = async (user, decision) => {
    if (user.id === currentUser?.uid) {
      setError('You cannot review your own account.');
      return;
    }

    if (user.role !== 'ngo') {
      setError('Only NGO accounts can be reviewed.');
      return;
    }

    let rejectionReason = '';

    if (decision === 'rejected') {
      const response = window.prompt(
        'Enter a reason for rejecting this NGO application:'
      );

      if (response === null) return;

      rejectionReason = response.trim();

      if (!rejectionReason) {
        setError('Please provide a rejection reason.');
        return;
      }
    }

    setProcessingId(user.id);
    setError('');
    setSuccess('');

    try {
      const batch = writeBatch(db);

      const updates = {
        verificationStatus: decision,
        verificationReviewedAt: serverTimestamp(),
        verificationRejectionReason:
          decision === 'rejected' ? rejectionReason : '',
      };

      const notificationRef = doc(collection(db, 'notifications'));

      batch.update(doc(db, 'users', user.id), updates);

      batch.set(notificationRef, {
        userId: user.id,
        title:
          decision === 'verified'
            ? 'NGO Verification Approved'
            : 'NGO Verification Rejected',
        message:
          decision === 'verified'
            ? 'Congratulations! Your NGO has been verified. You can now access NGO features and claim available food donations.'
            : `Your NGO verification application has been rejected. Reason: ${rejectionReason}. Please contact ShareBite administration if you need assistance.`,
        read: false,
        type:
          decision === 'verified'
            ? 'ngo_verification_approved'
            : 'ngo_verification_rejected',
        createdAt: serverTimestamp(),
      });

      await batch.commit();

      setUsers((previous) =>
        previous.map((item) =>
          item.id === user.id
            ? {
                ...item,
                verificationStatus: decision,
                verificationReviewedAt: new Date(),
                verificationRejectionReason: rejectionReason,
              }
            : item
        )
      );

      setSuccess(
        `${user.organizationName || user.name || 'NGO'} has been ${
          decision === 'verified' ? 'approved' : 'rejected'
        }.`
      );
    } catch (err) {
      console.error('NGO verification error:', err);
      setError('Unable to complete verification. Check Firestore rules.');
    } finally {
      setProcessingId(null);
    }
  };

  const handleDeleteUser = async (user) => {
    if (user.id === currentUser?.uid) {
      setError('You cannot delete your own account.');
      return;
    }

    setProcessingId(user.id);
    setError('');
    setSuccess('');

    try {
      const batch = writeBatch(db);

      batch.delete(doc(db, 'users', user.id));
      batch.delete(doc(db, 'notificationRecipients', user.id));

      await batch.commit();

      setUsers((previous) =>
        previous.filter((item) => item.id !== user.id)
      );

      setDeletingUserId(null);

      setSuccess(
        `Firestore profile for ${user.email || user.name || 'this user'} deleted. Their Firebase Authentication account remains unchanged.`
      );
    } catch (err) {
      console.error('Delete user error:', err);
      setError('Unable to delete this user. Check Firestore permissions.');
    } finally {
      setProcessingId(null);
    }
  };

  const getStatusStyle = (status) => {
    const styles = {
      verified: 'bg-emerald-50 text-emerald-700',
      pending: 'bg-amber-50 text-amber-700',
      rejected: 'bg-red-50 text-red-700',
      not_submitted: 'bg-gray-100 text-gray-600',
    };

    return styles[status] || styles.not_submitted;
  };

  const getRoleStyle = (role) => {
    const styles = {
      admin: 'bg-purple-50 text-purple-700',
      ngo: 'bg-blue-50 text-blue-700',
      donor: 'bg-emerald-50 text-emerald-700',
    };

    return styles[role] || 'bg-gray-100 text-gray-600';
  };

  const getInitials = (name, email) =>
    (name || email || 'U')
      .split(/[\s@._-]+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0])
      .join('')
      .toUpperCase();

  if (loading) {
    return (
      <div className="min-h-[50vh] flex flex-col items-center justify-center">
        <div className="w-9 h-9 border-4 border-emerald-100 border-t-emerald-700 rounded-full animate-spin" />
        <p className="text-sm text-gray-500 mt-3">Loading users...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-5 sm:py-8">
      <div className="max-w-6xl mx-auto px-3 sm:px-6">

        {/* Heading */}
        <div className="flex items-center justify-between gap-3 mb-5">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              User Management
            </h1>
            <p className="text-sm text-gray-500 mt-1">
              Manage users and NGO applications.
            </p>
          </div>

          <button
            onClick={() => fetchUsers(true)}
            disabled={refreshing}
            className="flex items-center gap-2 px-3 py-2.5 bg-white border border-gray-200 rounded-xl text-sm font-semibold text-gray-700 disabled:opacity-50"
          >
            <FaSyncAlt className={refreshing ? 'animate-spin' : ''} />
            <span className="hidden sm:inline">Refresh</span>
          </button>
        </div>

        {/* Feedback */}
        {error && (
          <div className="flex items-start gap-2 p-3 mb-4 rounded-xl bg-red-50 text-red-700 text-sm">
            <FaExclamationCircle className="mt-0.5 shrink-0" />
            <span className="flex-1">{error}</span>
            <button onClick={() => setError('')} aria-label="Dismiss error">
              <FaTimes />
            </button>
          </div>
        )}

        {success && (
          <div className="flex items-start gap-2 p-3 mb-4 rounded-xl bg-emerald-50 text-emerald-700 text-sm">
            <FaCheckCircle className="mt-0.5 shrink-0" />
            <span className="flex-1">{success}</span>
            <button onClick={() => setSuccess('')} aria-label="Dismiss success">
              <FaTimes />
            </button>
          </div>
        )}

        {/* Summary */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-5">
          {[
            { label: 'Total Users', value: counts.total },
            { label: 'Donors', value: counts.donors },
            { label: 'NGOs', value: counts.ngos },
            { label: 'Pending NGOs', value: counts.pending },
          ].map((item) => (
            <div
              key={item.label}
              className="bg-white border border-gray-100 rounded-xl p-3 sm:p-4"
            >
              <p className="text-xl sm:text-2xl font-bold text-gray-900">
                {item.value}
              </p>
              <p className="text-xs text-gray-500 mt-1">{item.label}</p>
            </div>
          ))}
        </div>

        {/* Search and filters */}
        <div className="bg-white border border-gray-100 rounded-xl p-3 mb-4">
          <div className="relative mb-3">
            <FaSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by name, email or organization..."
              className="w-full pl-10 pr-3 py-3 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              className="w-full p-3 rounded-lg border border-gray-200 bg-white text-sm"
            >
              <option value="all">All Roles</option>
              <option value="donor">Donors</option>
              <option value="ngo">NGOs</option>
              <option value="admin">Admins</option>
            </select>

            <select
              value={verificationFilter}
              onChange={(e) => setVerificationFilter(e.target.value)}
              className="w-full p-3 rounded-lg border border-gray-200 bg-white text-sm"
            >
              <option value="all">All Statuses</option>
              <option value="pending">Pending</option>
              <option value="verified">Verified</option>
              <option value="rejected">Rejected</option>
              <option value="not_submitted">Not Submitted</option>
            </select>
          </div>

          <p className="text-xs text-gray-500 mt-3">
            Showing {filteredUsers.length} of {users.length} users
          </p>
        </div>

        {/* User list */}
        <div className="space-y-3">
          {filteredUsers.length === 0 ? (
            <div className="bg-white rounded-xl border border-gray-100 p-8 text-center">
              <FaUsers className="text-3xl text-gray-300 mx-auto mb-3" />
              <p className="font-semibold text-gray-800">No users found</p>
              <p className="text-sm text-gray-500 mt-1">
                Try changing your search or filters.
              </p>
              <button
                onClick={() => {
                  setSearchTerm('');
                  setRoleFilter('all');
                  setVerificationFilter('all');
                }}
                className="text-sm font-semibold text-emerald-700 mt-3"
              >
                Clear filters
              </button>
            </div>
          ) : (
            filteredUsers.map((user) => {
              const isCurrentUser = user.id === currentUser?.uid;
              const isEditing = editingUserId === user.id;
              const isDeleting = deletingUserId === user.id;
              const busy = processingId === user.id;
              const status = getVerificationStatus(user);

              return (
                <article
                  key={user.id}
                  className="bg-white border border-gray-100 rounded-xl p-3 sm:p-4"
                >
                  {/* User information */}
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-full bg-emerald-50 text-emerald-800 flex items-center justify-center font-bold text-sm shrink-0">
                      {getInitials(user.name, user.email)}
                    </div>

                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-gray-900 text-sm">
                        {user.name || 'Unnamed User'}
                        {isCurrentUser && (
                          <span className="text-emerald-700 text-xs ml-2">
                            (You)
                          </span>
                        )}
                      </p>

                      <p className="text-xs text-gray-500 mt-1 break-all">
                        <FaEnvelope className="inline mr-1" />
                        {user.email || 'No email'}
                      </p>

                      <div className="flex flex-wrap gap-2 mt-2">
                        <span className={`px-2.5 py-1 rounded-full text-xs font-semibold capitalize ${getRoleStyle(user.role)}`}>
                          {user.role || 'Unknown'}
                        </span>

                        {user.role === 'ngo' && (
                          <span className={`px-2.5 py-1 rounded-full text-xs font-semibold capitalize ${getStatusStyle(status)}`}>
                            {status.replace('_', ' ')}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* NGO details */}
                  {user.role === 'ngo' && (
                    <div className="mt-3 p-3 bg-gray-50 rounded-lg text-xs text-gray-600 space-y-1">
                      <p className="font-semibold text-gray-800">
                        <FaBuilding className="inline mr-1" />
                        {user.organizationName || 'Organization not provided'}
                      </p>
                      <p>
                        Registration: {user.registrationNumber || 'Not provided'}
                      </p>
                      <p>
                        Address: {user.organizationAddress || 'Not provided'}
                      </p>

                      {user.verificationRejectionReason && (
                        <p className="text-red-600 pt-1">
                          Rejection reason: {user.verificationRejectionReason}
                        </p>
                      )}
                    </div>
                  )}

                  {/* Role editing */}
                  {isEditing && (
                    <div className="flex gap-2 mt-3">
                      <select
                        value={selectedRole}
                        onChange={(e) => setSelectedRole(e.target.value)}
                        className="flex-1 p-2.5 rounded-lg border border-gray-200 text-sm bg-white"
                      >
                        <option value="donor">Donor</option>
                        <option value="ngo">NGO</option>
                        <option value="admin">Admin</option>
                      </select>

                      <button
                        onClick={() => handleChangeRole(user.id)}
                        disabled={busy}
                        className="px-4 rounded-lg bg-emerald-700 text-white text-sm font-semibold disabled:opacity-50"
                      >
                        Save
                      </button>

                      <button
                        onClick={() => setEditingUserId(null)}
                        disabled={busy}
                        className="px-3 rounded-lg bg-gray-100 text-gray-700"
                      >
                        <FaTimes />
                      </button>
                    </div>
                  )}

                  {/* Delete confirmation */}
                  {isDeleting && (
                    <div className="mt-3 p-3 bg-red-50 rounded-lg">
                      <p className="text-sm text-red-700 font-medium">
                        Delete this user's Firestore profile?
                      </p>
                      <div className="flex gap-2 mt-3">
                        <button
                          onClick={() => handleDeleteUser(user)}
                          disabled={busy}
                          className="flex-1 py-2.5 rounded-lg bg-red-600 text-white text-sm font-semibold disabled:opacity-50"
                        >
                          {busy ? 'Deleting...' : 'Confirm Delete'}
                        </button>
                        <button
                          onClick={() => setDeletingUserId(null)}
                          disabled={busy}
                          className="flex-1 py-2.5 rounded-lg bg-white text-gray-700 text-sm font-semibold"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Actions */}
                  {!isEditing && !isDeleting && (
                    <div className="flex flex-wrap gap-2 mt-3 pt-3 border-t border-gray-100">
                      {user.role === 'ngo' && status === 'pending' && (
                        <>
                          <button
                            onClick={() => handleVerification(user, 'verified')}
                            disabled={busy}
                            className="flex-1 min-h-10 flex items-center justify-center gap-2 rounded-lg bg-emerald-600 text-white text-xs font-semibold disabled:opacity-50"
                          >
                            <FaCheck /> Approve
                          </button>

                          <button
                            onClick={() => handleVerification(user, 'rejected')}
                            disabled={busy}
                            className="flex-1 min-h-10 flex items-center justify-center gap-2 rounded-lg bg-red-50 text-red-700 text-xs font-semibold disabled:opacity-50"
                          >
                            <FaTimes /> Reject
                          </button>
                        </>
                      )}

                      <button
                        onClick={() => handleStartEditing(user)}
                        disabled={isCurrentUser || busy}
                        className="min-h-10 px-3 flex items-center justify-center gap-2 rounded-lg bg-gray-100 text-gray-700 text-xs font-semibold disabled:opacity-30"
                      >
                        <FaEdit /> Edit Role
                      </button>

                      <button
                        onClick={() => {
                          setError('');
                          setSuccess('');
                          setDeletingUserId(user.id);
                          setEditingUserId(null);
                        }}
                        disabled={isCurrentUser || busy}
                        className="min-h-10 px-3 flex items-center justify-center gap-2 rounded-lg bg-red-50 text-red-600 text-xs font-semibold disabled:opacity-30"
                      >
                        <FaTrash /> Delete
                      </button>
                    </div>
                  )}
                </article>
              );
            })
          )}
        </div>

        <p className="text-xs text-gray-400 text-center mt-5">
          Deleting a profile does not delete its Firebase Authentication account.
        </p>
      </div>
    </div>
  );
};

export default UserManagement;
