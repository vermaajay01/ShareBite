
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
  FaBuilding,
  FaShieldAlt,
  FaClock,
  FaTimesCircle,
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
  const [selectedRole, setSelectedRole] = useState('');
  const [deletingUserId, setDeletingUserId] = useState(null);
  const [processingId, setProcessingId] = useState(null);

  const currentUser = auth.currentUser;

  const fetchUsers = async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);

    setError('');

    try {
      const snapshot = await getDocs(collection(db, 'users'));

      const data = snapshot.docs.map((document) => ({
        id: document.id,
        ...document.data(),
      }));

      data.sort((a, b) =>
        (a.name || a.email || '').localeCompare(
          b.name || b.email || ''
        )
      );

      setUsers(data);
    } catch (err) {
      console.error('Error fetching users:', err);
      setError('Unable to load users. Check your permissions and try again.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const verificationStatus = (user) =>
    user.verificationStatus || 'not_submitted';

  const counts = useMemo(() => ({
    total: users.length,
    donors: users.filter((u) => u.role === 'donor').length,
    ngos: users.filter((u) => u.role === 'ngo').length,
    admins: users.filter((u) => u.role === 'admin').length,
    pending: users.filter(
      (u) => u.role === 'ngo' && verificationStatus(u) === 'pending'
    ).length,
    verified: users.filter(
      (u) => u.role === 'ngo' && verificationStatus(u) === 'verified'
    ).length,
    rejected: users.filter(
      (u) => u.role === 'ngo' && verificationStatus(u) === 'rejected'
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
          verificationStatus(user) === verificationFilter);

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

  const handleCancelEditing = () => {
    setEditingUserId(null);
    setSelectedRole('');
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
      handleCancelEditing();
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
        { uid: userId, role: selectedRole }
      );

      await batch.commit();

      setUsers((previous) =>
        previous.map((u) =>
          u.id === userId ? { ...u, role: selectedRole } : u
        )
      );

      setSuccess(
        `${target.name || target.email || 'User'} now has the ${selectedRole} role.`
      );

      handleCancelEditing();
    } catch (err) {
      console.error('Role update error:', err);
      setError('Unable to update the role. Check your Firestore rules.');
    } finally {
      setProcessingId(null);
    }
  };

  // NGO verification with automatic notification
  const handleVerification = async (user, decision) => {
    if (user.id === currentUser?.uid) {
      setError('You cannot review your own account.');
      return;
    }

    if (user.role !== 'ngo') {
      setError('Only NGO accounts can be reviewed.');
      return;
    }

    if (!['verified', 'rejected'].includes(decision)) {
      setError('Invalid verification decision.');
      return;
    }

    let rejectionReason = '';

    if (decision === 'rejected') {
      rejectionReason = window.prompt(
        'Enter a reason for rejecting this NGO application:'
      );

      if (rejectionReason === null) return;

      rejectionReason = rejectionReason.trim();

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

      const userRef = doc(db, 'users', user.id);
      const notificationRef = doc(collection(db, 'notifications'));

      const updates = {
        verificationStatus: decision,
        verificationReviewedAt: serverTimestamp(),
        verificationRejectionReason:
          decision === 'rejected' ? rejectionReason : '',
      };

      const notification = {
        userId: user.id,
        title:
          decision === 'verified'
            ? 'NGO Verification Approved'
            : 'NGO Verification Rejected',
        message:
          decision === 'verified'
            ? 'Congratulations! Your NGO has been verified. You can now access NGO features and claim available food donations.'
            : `Your NGO verification application has been rejected. Reason: ${rejectionReason}. Please review the reason and contact ShareBite administration if you need assistance.`,
        read: false,
        type:
          decision === 'verified'
            ? 'ngo_verification_approved'
            : 'ngo_verification_rejected',
        createdAt: serverTimestamp(),
      };

      batch.update(userRef, updates);
      batch.set(notificationRef, notification);

      await batch.commit();

      setUsers((previous) =>
        previous.map((item) =>
          item.id === user.id
            ? {
                ...item,
                ...updates,
                verificationReviewedAt: new Date(),
              }
            : item
        )
      );

      setSuccess(
        `${user.organizationName || user.name || 'NGO'} has been ${
          decision === 'verified' ? 'approved' : 'rejected'
        }. Notification sent successfully.`
      );
    } catch (err) {
      console.error('NGO verification notification error:', err);
      setError(
        'Unable to complete verification or send notification. Check your Firestore rules.'
      );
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
        `Firestore profile for ${user.email || user.name || 'this user'} deleted. Their Firebase Authentication account has not been deleted.`
      );
    } catch (err) {
      console.error('Delete user error:', err);
      setError('Unable to delete this user. Check your Firestore permissions.');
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

  const getVerificationStyle = (status) => {
    switch (status) {
      case 'verified':
        return 'bg-emerald-50 text-emerald-700 border-emerald-100';
      case 'rejected':
        return 'bg-red-50 text-red-700 border-red-100';
      case 'pending':
        return 'bg-amber-50 text-amber-700 border-amber-100';
      default:
        return 'bg-gray-100 text-gray-600 border-gray-200';
    }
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
      <div className="min-h-[60vh] flex flex-col items-center justify-center">
        <div className="w-12 h-12 border-4 border-emerald-100 border-t-emerald-700 rounded-full animate-spin" />
        <p className="text-gray-500 mt-4 font-medium">
          Loading user management...
        </p>
      </div>
    );
  }

  const stats = [
    { label: 'Total Users', value: counts.total, icon: FaUsers, style: 'bg-emerald-50 text-emerald-700' },
    { label: 'Donors', value: counts.donors, icon: FaHandHoldingHeart, style: 'bg-blue-50 text-blue-700' },
    { label: 'NGOs', value: counts.ngos, icon: FaUsers, style: 'bg-amber-50 text-amber-700' },
    { label: 'Administrators', value: counts.admins, icon: FaUserShield, style: 'bg-purple-50 text-purple-700' },
    { label: 'Pending Review', value: counts.pending, icon: FaClock, style: 'bg-amber-50 text-amber-700' },
    { label: 'Verified NGOs', value: counts.verified, icon: FaCheckCircle, style: 'bg-emerald-50 text-emerald-700' },
    { label: 'Rejected NGOs', value: counts.rejected, icon: FaTimesCircle, style: 'bg-red-50 text-red-700' },
  ];

  return (
    <div className="min-h-screen bg-gray-50 py-8 sm:py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">

        <div className="mb-8">
          <div className="flex items-center gap-2 text-emerald-700 text-sm font-semibold uppercase tracking-widest mb-2">
            <FaLeaf /> ShareBite Administration
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h1 className="text-3xl sm:text-4xl font-bold text-gray-900">
                User Management
              </h1>
              <p className="text-gray-500 mt-2">
                Manage users, platform roles, and NGO verification applications.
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

        {error && (
          <div className="flex items-start gap-3 bg-red-50 border border-red-100 text-red-700 rounded-xl p-4 mb-6">
            <FaExclamationCircle className="mt-0.5 shrink-0" />
            <p className="text-sm">{error}</p>
            <button onClick={() => setError('')} className="ml-auto" aria-label="Dismiss error">
              <FaTimes />
            </button>
          </div>
        )}

        {success && (
          <div className="flex items-start gap-3 bg-emerald-50 border border-emerald-100 text-emerald-800 rounded-xl p-4 mb-6">
            <FaCheckCircle className="mt-0.5 shrink-0" />
            <p className="text-sm">{success}</p>
            <button onClick={() => setSuccess('')} className="ml-auto" aria-label="Dismiss success">
              <FaTimes />
            </button>
          </div>
        )}

        <section className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {stats.map((stat) => {
            const Icon = stat.icon;

            return (
              <div key={stat.label} className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm">
                <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${stat.style}`}>
                  <Icon className="text-lg" />
                </div>
                <p className="text-2xl font-bold text-gray-900 mt-4">
                  {stat.value}
                </p>
                <p className="text-sm text-gray-500 mt-1">{stat.label}</p>
              </div>
            );
          })}
        </section>

        <section className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="p-5 sm:p-6 border-b border-gray-100">
            <div className="flex flex-col gap-4">
              <div>
                <h2 className="text-xl font-bold text-gray-900">
                  Registered Users
                </h2>
                <p className="text-sm text-gray-500 mt-1">
                  {filteredUsers.length} of {users.length} users displayed
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="relative">
                  <FaSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Search name, email, organization..."
                    className="w-full pl-11 pr-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>

                <select
                  value={roleFilter}
                  onChange={(e) => setRoleFilter(e.target.value)}
                  className="px-4 py-3 rounded-xl border border-gray-200 bg-white"
                >
                  <option value="all">All Roles</option>
                  <option value="donor">Donors</option>
                  <option value="ngo">NGOs</option>
                  <option value="admin">Administrators</option>
                </select>

                <select
                  value={verificationFilter}
                  onChange={(e) => setVerificationFilter(e.target.value)}
                  className="px-4 py-3 rounded-xl border border-gray-200 bg-white"
                >
                  <option value="all">All Verification Statuses</option>
                  <option value="pending">Pending</option>
                  <option value="verified">Verified</option>
                  <option value="rejected">Rejected</option>
                  <option value="not_submitted">Not Submitted</option>
                </select>
              </div>
            </div>
          </div>

          {filteredUsers.length === 0 ? (
            <div className="py-16 px-6 text-center">
              <FaSearch className="text-3xl text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-bold text-gray-900">
                No matching users
              </h3>
              <p className="text-gray-500 mt-2">
                Try changing your search or filters.
              </p>
              <button
                onClick={() => {
                  setSearchTerm('');
                  setRoleFilter('all');
                  setVerificationFilter('all');
                }}
                className="mt-4 text-emerald-700 font-semibold hover:underline"
              >
                Clear filters
              </button>
            </div>
          ) : (
            <div className="divide-y divide-gray-100">
              {filteredUsers.map((user) => {
                const isCurrentUser = user.id === currentUser?.uid;
                const isEditing = editingUserId === user.id;
                const isDeleting = deletingUserId === user.id;
                const busy = processingId === user.id;
                const status = verificationStatus(user);
                const isReviewable = user.role === 'ngo' && status === 'pending';

                return (
                  <article key={user.id} className="p-5 sm:p-6 hover:bg-gray-50/50">
                    <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-5">

                      <div className="flex items-start gap-3 min-w-0">
                        <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-800 flex items-center justify-center font-bold shrink-0">
                          {getInitials(user.name, user.email)}
                        </div>

                        <div className="min-w-0">
                          <p className="font-bold text-gray-900 break-words">
                            {user.name || 'Unnamed User'}
                            {isCurrentUser && (
                              <span className="ml-2 text-xs text-emerald-700">You</span>
                            )}
                          </p>

                          <p className="text-sm text-gray-500 break-all mt-1">
                            <FaEnvelope className="inline mr-1" />
                            {user.email || 'No email'}
                          </p>

                          <p className="text-xs text-gray-400 mt-1 break-all">
                            ID: {user.id}
                          </p>

                          <div className="flex flex-wrap gap-2 mt-3">
                            {isEditing ? (
                              <select
                                value={selectedRole}
                                onChange={(e) => setSelectedRole(e.target.value)}
                                className="px-3 py-2 rounded-lg border border-gray-200 text-sm"
                              >
                                <option value="donor">Donor</option>
                                <option value="ngo">NGO</option>
                                <option value="admin">Admin</option>
                              </select>
                            ) : (
                              <span className={`inline-flex px-3 py-1.5 rounded-full border text-xs font-bold capitalize ${getRoleStyle(user.role)}`}>
                                {user.role || 'Unknown'}
                              </span>
                            )}

                            {user.role === 'ngo' && (
                              <span className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-full border text-xs font-bold capitalize ${getVerificationStyle(status)}`}>
                                {status === 'verified' && <FaCheckCircle />}
                                {status === 'pending' && <FaClock />}
                                {status === 'rejected' && <FaTimesCircle />}
                                {status.replace('_', ' ')}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      {user.role === 'ngo' && (
                        <div className="lg:max-w-sm w-full rounded-xl border border-gray-100 bg-gray-50 p-4">
                          <p className="text-xs font-bold uppercase tracking-wider text-gray-500 mb-3">
                            <FaBuilding className="inline mr-1" />
                            Organization Details
                          </p>

                          <p className="text-sm font-semibold text-gray-900">
                            {user.organizationName || 'Organization name not provided'}
                          </p>

                          <p className="text-sm text-gray-600 mt-2">
                            Registration: {user.registrationNumber || 'Not provided'}
                          </p>

                          <p className="text-sm text-gray-600 mt-1">
                            Address: {user.organizationAddress || 'Not provided'}
                          </p>

                          {user.verificationRejectionReason && (
                            <p className="mt-3 rounded-lg bg-red-50 p-3 text-xs leading-5 text-red-700">
                              <strong>Rejection reason:</strong>{' '}
                              {user.verificationRejectionReason}
                            </p>
                          )}
                        </div>
                      )}

                      <div className="flex flex-wrap items-center gap-2 lg:justify-end lg:min-w-[210px]">
                        {isReviewable && (
                          <>
                            <button
                              onClick={() => handleVerification(user, 'verified')}
                              disabled={busy}
                              className="inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-700 disabled:opacity-50"
                            >
                              <FaCheck /> Approve
                            </button>

                            <button
                              onClick={() => handleVerification(user, 'rejected')}
                              disabled={busy}
                              className="inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-red-50 text-red-700 text-sm font-semibold hover:bg-red-100 disabled:opacity-50"
                            >
                              <FaTimes /> Reject
                            </button>
                          </>
                        )}

                        {isEditing ? (
                          <>
                            <button
                              onClick={() => handleChangeRole(user.id)}
                              disabled={busy}
                              className="px-3 py-2 rounded-lg bg-emerald-600 text-white text-sm font-semibold"
                            >
                              <FaCheck className="inline mr-1" /> Save
                            </button>
                            <button
                              onClick={handleCancelEditing}
                              disabled={busy}
                              className="px-3 py-2 rounded-lg bg-gray-100 text-gray-700 text-sm font-semibold"
                            >
                              Cancel
                            </button>
                          </>
                        ) : isDeleting ? (
                          <>
                            <button
                              onClick={() => handleDeleteUser(user)}
                              disabled={busy}
                              className="px-3 py-2 rounded-lg bg-red-600 text-white text-sm font-semibold"
                            >
                              {busy ? 'Deleting...' : 'Confirm Delete'}
                            </button>
                            <button
                              onClick={() => setDeletingUserId(null)}
                              disabled={busy}
                              className="px-3 py-2 rounded-lg bg-gray-100 text-gray-700 text-sm font-semibold"
                            >
                              Cancel
                            </button>
                          </>
                        ) : (
                          <>
                            <button
                              onClick={() => handleStartEditing(user)}
                              disabled={isCurrentUser || busy}
                              title="Change role"
                              className="w-10 h-10 rounded-lg bg-emerald-50 text-emerald-700 hover:bg-emerald-100 flex items-center justify-center disabled:opacity-30"
                            >
                              <FaEdit />
                            </button>

                            <button
                              onClick={() => {
                                setError('');
                                setSuccess('');
                                setEditingUserId(null);
                                setDeletingUserId(user.id);
                              }}
                              disabled={isCurrentUser || busy}
                              title="Delete profile"
                              className="w-10 h-10 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 flex items-center justify-center disabled:opacity-30"
                            >
                              <FaTrash />
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        <div className="mt-6 flex items-start gap-3 bg-amber-50 border border-amber-100 rounded-xl p-4">
          <FaShieldAlt className="text-amber-700 mt-0.5 shrink-0" />
          <div>
            <p className="text-sm font-bold text-amber-900">
              Administrator security
            </p>
            <p className="text-xs text-amber-800 mt-1 leading-relaxed">
              NGO approval changes verification status only. Verified access
              is enforced separately through Firestore Security Rules.
              Deleting a Firestore profile does not delete its Firebase
              Authentication account.
            </p>
          </div>
        </div>

        <div className="text-center mt-8">
          <FaLeaf className="inline-block text-emerald-600 mb-2" />
          <p className="text-sm text-gray-500">Share Food. Spread Hope.</p>
        </div>
      </div>
    </div>
  );
};

export default UserManagement;
