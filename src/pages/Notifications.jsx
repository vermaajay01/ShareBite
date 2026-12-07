
import React, { useEffect, useState } from 'react';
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
  FaExclamationCircle,
  FaClock,
  FaTimes,
} from 'react-icons/fa';

const formatDate = (timestamp) => {
  if (!timestamp) return 'Date unavailable';

  try {
    const date =
      typeof timestamp?.toDate === 'function'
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
      return undefined;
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
        setNotifications(
          snapshot.docs.map((item) => ({
            id: item.id,
            ...item.data(),
          }))
        );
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

  const handleMarkAsRead = async (notificationId) => {
    if (!user?.uid) {
      setError('Please log in to update notifications.');
      return;
    }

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
    if (!user?.uid || markingAll) return;

    const unreadNotifications = notifications.filter(
      (notification) => notification.read !== true
    );

    if (!unreadNotifications.length) return;

    setMarkingAll(true);
    setError('');
    setSuccess('');

    try {
      // Firestore batches support up to 500 write operations.
      for (let index = 0; index < unreadNotifications.length; index += 500) {
        const batch = writeBatch(db);
        const chunk = unreadNotifications.slice(index, index + 500);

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
      <div className="flex min-h-[40vh] flex-col items-center justify-center px-4">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-emerald-100 border-t-emerald-600" />
        <p className="mt-3 text-sm font-medium text-gray-500">
          Loading notifications...
        </p>
      </div>
    );
  }

  if (error && notifications.length === 0) {
    return (
      <main className="mx-auto w-full max-w-3xl px-3 py-6 sm:px-6">
        <div className="rounded-2xl border border-red-100 bg-white p-6 text-center shadow-sm">
          <FaExclamationCircle className="mx-auto mb-3 text-2xl text-red-500" />
          <h1 className="font-bold text-gray-900">
            Unable to load notifications
          </h1>
          <p className="mt-2 text-sm text-gray-600">{error}</p>
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto min-h-[60vh] w-full max-w-4xl px-3 py-4 sm:px-6 sm:py-7">
      <header className="mb-5">
        <p className="text-xs font-bold uppercase tracking-wider text-emerald-700">
          Your activity
        </p>

        <div className="mt-1 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <h1 className="text-2xl font-extrabold tracking-tight text-gray-900 sm:text-3xl">
              Notifications
            </h1>
            <p className="mt-1 text-sm text-gray-500">
              Updates about your food-sharing activity.
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-2 rounded-xl border border-emerald-100 bg-white px-3 py-2 shadow-sm">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
              <FaBell />
            </div>
            <div>
              <p className="text-lg font-extrabold leading-tight text-gray-900">
                {unreadCount}
              </p>
              <p className="text-[10px] text-gray-500">Unread</p>
            </div>
          </div>
        </div>
      </header>

      <section className="mb-5 grid grid-cols-2 gap-2 sm:gap-3">
        <div className="rounded-xl border border-gray-100 bg-white p-3 shadow-sm sm:p-4">
          <div className="mb-2 flex h-9 w-9 items-center justify-center rounded-lg bg-blue-50 text-blue-700">
            <FaInbox />
          </div>
          <p className="text-xl font-extrabold text-gray-900 sm:text-2xl">
            {notifications.length}
          </p>
          <p className="text-[11px] text-gray-500 sm:text-xs">
            Total notifications
          </p>
        </div>

        <div className="rounded-xl border border-gray-100 bg-white p-3 shadow-sm sm:p-4">
          <div className="mb-2 flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
            <FaCheckDouble />
          </div>
          <p className="text-xl font-extrabold text-gray-900 sm:text-2xl">
            {readCount}
          </p>
          <p className="text-[11px] text-gray-500 sm:text-xs">
            Read notifications
          </p>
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

      <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 p-4 sm:p-5">
          <div>
            <h2 className="text-sm font-bold text-gray-900">
              Recent activity
            </h2>
            <p className="mt-1 text-xs text-gray-500">
              Your latest updates appear here.
            </p>
          </div>

          {unreadCount > 0 && (
            <button
              type="button"
              onClick={handleMarkAllAsRead}
              disabled={markingAll || Boolean(updatingId)}
              className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl bg-emerald-700 px-3 py-2 text-xs font-semibold text-white transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-60 sm:text-sm"
            >
              <FaCheckDouble />
              {markingAll ? 'Updating...' : 'Mark all as read'}
            </button>
          )}
        </div>

        {notifications.length === 0 ? (
          <div className="px-5 py-12 text-center sm:py-16">
            <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
              <FaBell className="text-xl" />
            </div>
            <h3 className="font-bold text-gray-900">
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
              const isUpdating = updatingId === notification.id;

              return (
                <article
                  key={notification.id}
                  className={`flex gap-3 p-4 transition sm:gap-4 sm:p-5 ${
                    isUnread ? 'bg-emerald-50/50' : 'bg-white'
                  }`}
                >
                  <div
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                      isUnread
                        ? 'bg-emerald-100 text-emerald-700'
                        : 'bg-gray-100 text-gray-500'
                    }`}
                  >
                    {isUnread ? <FaBell /> : <FaCheckCircle />}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="mb-1 flex flex-wrap items-center gap-2">
                      <h3 className="break-words text-sm font-bold text-gray-900">
                        {notification.title || 'ShareBite Notification'}
                      </h3>

                      {isUnread && (
                        <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wide text-emerald-800">
                          New
                        </span>
                      )}
                    </div>

                    <p className="break-words text-sm leading-5 text-gray-600">
                      {notification.message || 'You have a new notification.'}
                    </p>

                    <div className="mt-2 flex items-center gap-1.5 text-[11px] text-gray-400">
                      <FaClock />
                      <span>{formatDate(notification.createdAt)}</span>
                    </div>

                    {isUnread && (
                      <button
                        type="button"
                        onClick={() => handleMarkAsRead(notification.id)}
                        disabled={isUpdating || markingAll}
                        className="mt-3 inline-flex min-h-9 items-center justify-center gap-2 rounded-lg border border-emerald-200 px-3 py-1.5 text-xs font-semibold text-emerald-700 transition hover:bg-emerald-50 disabled:opacity-50"
                      >
                        <FaCheckCircle />
                        {isUpdating ? 'Updating...' : 'Mark as read'}
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </main>
  );
};

export default Notifications;
