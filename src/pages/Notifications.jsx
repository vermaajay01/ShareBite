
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
  writeBatch,
} from 'firebase/firestore';

import {
  FaBell,
  FaCheckCircle,
  FaCheckDouble,
  FaInbox,
  FaLeaf,
  FaExclamationCircle,
  FaClock,
} from 'react-icons/fa';

const Notifications = ({ user }) => {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [updatingId, setUpdatingId] = useState(null);
  const [markingAll, setMarkingAll] = useState(false);

  useEffect(() => {
    if (!user?.uid) {
      setNotifications([]);
      setLoading(false);
      setError('Please log in to view your notifications.');
      return;
    }

    setLoading(true);
    setError('');

    const notificationsQuery = query(
      collection(db, 'notifications'),
      where('userId', '==', user.uid),
      orderBy('createdAt', 'desc')
    );

    const unsubscribe = onSnapshot(
      notificationsQuery,
      (snapshot) => {
        const data = snapshot.docs.map((item) => ({
          id: item.id,
          ...item.data(),
        }));

        setNotifications(data);
        setLoading(false);
        setError('');
      },
      (err) => {
        console.error('Notifications error:', err);
        setError(
          'Unable to load notifications. Please check your connection or Firestore index.'
        );
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [user?.uid]);

  const unreadCount = notifications.filter(
    (notification) => notification.read !== true
  ).length;

  const readCount = notifications.length - unreadCount;

  const formatDate = (timestamp) => {
    if (!timestamp) return 'Date unavailable';

    try {
      const date =
        typeof timestamp.toDate === 'function'
          ? timestamp.toDate()
          : new Date(timestamp);

      if (Number.isNaN(date.getTime())) return 'Date unavailable';

      return date.toLocaleString(undefined, {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
      });
    } catch {
      return 'Date unavailable';
    }
  };

  const handleMarkAsRead = async (notificationId) => {
    setUpdatingId(notificationId);
    setError('');
    setSuccess('');

    try {
      await updateDoc(doc(db, 'notifications', notificationId), {
        read: true,
      });

      setSuccess('Notification marked as read.');
    } catch (err) {
      console.error('Error updating notification:', err);
      setError('Unable to update notification. Please try again.');
    } finally {
      setUpdatingId(null);
    }
  };

  const handleMarkAllAsRead = async () => {
    const unreadNotifications = notifications.filter(
      (notification) => notification.read !== true
    );

    if (!unreadNotifications.length) return;

    setMarkingAll(true);
    setError('');
    setSuccess('');

    try {
      for (let i = 0; i < unreadNotifications.length; i += 500) {
        const batch = writeBatch(db);
        const chunk = unreadNotifications.slice(i, i + 500);

        chunk.forEach((notification) => {
          batch.update(doc(db, 'notifications', notification.id), {
            read: true,
          });
        });

        await batch.commit();
      }

      setSuccess('All notifications marked as read.');
    } catch (err) {
      console.error('Error marking all notifications as read:', err);
      setError('Unable to update all notifications. Please try again.');
    } finally {
      setMarkingAll(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center">
        <img
          src="/sharebite-logo.png"
          alt="ShareBite"
          className="mb-5 h-20 w-20 object-contain"
        />
        <p className="text-sm font-medium text-gray-500">
          Loading notifications...
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f7f9f7] px-4 py-7 sm:px-6 sm:py-10">
      <div className="mx-auto max-w-4xl">

        <div className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div className="flex items-center gap-4">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border border-gray-100 bg-white p-2 shadow-sm">
              <img
                src="/sharebite-logo.png"
                alt="ShareBite logo"
                className="h-full w-full object-contain"
              />
            </div>

            <div>
              <div className="mb-1 flex items-center gap-2 text-sm font-semibold text-emerald-700">
                <FaLeaf />
                ShareBite Updates
              </div>

              <h1 className="text-2xl font-extrabold tracking-tight text-gray-900 sm:text-3xl">
                Notifications
              </h1>

              <p className="mt-1 text-sm text-gray-500">
                Stay updated on your ShareBite activity.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 rounded-xl border border-gray-100 bg-white px-4 py-3 shadow-sm">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
              <FaBell className="text-lg" />
            </div>
            <div>
              <p className="text-xl font-bold text-gray-900">
                {unreadCount}
              </p>
              <p className="text-xs text-gray-500">Unread</p>
            </div>
          </div>
        </div>

        <div className="mb-6 grid grid-cols-2 gap-3">
          <div className="rounded-xl border border-gray-100 bg-white p-4 shadow-sm sm:p-5">
            <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-lg bg-blue-50 text-blue-700">
              <FaInbox />
            </div>
            <p className="text-2xl font-bold text-gray-900">
              {notifications.length}
            </p>
            <p className="mt-1 text-xs text-gray-500 sm:text-sm">
              Total notifications
            </p>
          </div>

          <div className="rounded-xl border border-gray-100 bg-white p-4 shadow-sm sm:p-5">
            <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
              <FaCheckDouble />
            </div>
            <p className="text-2xl font-bold text-gray-900">
              {readCount}
            </p>
            <p className="mt-1 text-xs text-gray-500 sm:text-sm">
              Read notifications
            </p>
          </div>
        </div>

        {error && (
          <div className="mb-5 flex items-start gap-3 rounded-xl border border-red-100 bg-red-50 p-4 text-sm text-red-700">
            <FaExclamationCircle className="mt-0.5 shrink-0" />
            <p>{error}</p>
          </div>
        )}

        {success && (
          <div className="mb-5 flex items-start gap-3 rounded-xl border border-emerald-100 bg-emerald-50 p-4 text-sm text-emerald-800">
            <FaCheckCircle className="mt-0.5 shrink-0" />
            <p>{success}</p>
          </div>
        )}

        <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
          <div className="flex flex-col justify-between gap-3 border-b border-gray-100 p-5 sm:flex-row sm:items-center sm:p-6">
            <div>
              <h2 className="font-bold text-gray-900">
                Recent Activity
              </h2>
              <p className="mt-1 text-xs text-gray-500 sm:text-sm">
                Your latest notifications appear here.
              </p>
            </div>

            {unreadCount > 0 && (
              <button
                type="button"
                onClick={handleMarkAllAsRead}
                disabled={markingAll}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <FaCheckDouble />
                {markingAll ? 'Updating...' : 'Mark all as read'}
              </button>
            )}
          </div>

          {notifications.length === 0 ? (
            <div className="px-6 py-16 text-center">
              <img
                src="/sharebite-logo.png"
                alt="ShareBite logo"
                className="mx-auto mb-5 h-16 w-16 object-contain"
              />

              <h3 className="text-lg font-bold text-gray-900">
                You're all caught up!
              </h3>

              <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-gray-500">
                You don't have any notifications yet. Updates about your
                food-sharing activity will appear here.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-gray-100">
              {notifications.map((notification) => {
                const isUnread = notification.read !== true;

                return (
                  <article
                    key={notification.id}
                    className={`flex flex-col gap-4 p-5 transition sm:flex-row sm:items-start sm:p-6 ${
                      isUnread ? 'bg-emerald-50/40' : 'bg-white'
                    }`}
                  >
                    <div
                      className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${
                        isUnread
                          ? 'bg-emerald-100 text-emerald-700'
                          : 'bg-gray-100 text-gray-500'
                      }`}
                    >
                      {isUnread ? <FaBell /> : <FaCheckCircle />}
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="mb-2 flex flex-wrap items-center gap-2">
                        <h3 className="text-sm font-bold text-gray-900">
                          {notification.title || 'ShareBite Notification'}
                        </h3>

                        {isUnread && (
                          <span className="rounded-full bg-emerald-100 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-emerald-800">
                            New
                          </span>
                        )}
                      </div>

                      <p className="break-words text-sm leading-6 text-gray-600">
                        {notification.message || 'You have a new notification.'}
                      </p>

                      <div className="mt-3 flex items-center gap-2 text-xs text-gray-400">
                        <FaClock />
                        {formatDate(notification.createdAt)}
                      </div>
                    </div>

                    {isUnread && (
                      <button
                        type="button"
                        onClick={() => handleMarkAsRead(notification.id)}
                        disabled={
                          updatingId === notification.id || markingAll
                        }
                        className="inline-flex shrink-0 items-center justify-center gap-2 self-start rounded-lg border border-emerald-200 px-3 py-2 text-xs font-semibold text-emerald-700 transition hover:bg-emerald-50 disabled:opacity-50"
                      >
                        <FaCheckCircle />
                        {updatingId === notification.id
                          ? 'Updating...'
                          : 'Mark as read'}
                      </button>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </section>

        <div className="mt-7 flex items-center justify-center gap-2 text-xs text-gray-400">
          <FaLeaf className="text-emerald-600" />
          Share Food. Spread Hope.
        </div>
      </div>
    </div>
  );
};

export default Notifications;
