/* eslint-env node */
const { setGlobalOptions } = require("firebase-functions");
const {
  onDocumentCreated,
  onDocumentUpdated,
} = require("firebase-functions/v2/firestore");

const admin = require("firebase-admin");

admin.initializeApp();

const db = admin.firestore();
const FieldValue = admin.firestore.FieldValue;

setGlobalOptions({
  maxInstances: 10,
});

// Get all users with a particular role.
async function getUsersByRole(role) {
  const snapshot = await db
    .collection("users")
    .where("role", "==", role)
    .get();

  return snapshot.docs.map((doc) => ({
    uid: doc.id,
    ...doc.data(),
  }));
}

// Create notifications using deterministic IDs.
// This prevents duplicate notifications if Firebase retries an event.
async function sendNotifications(recipients, notification) {
  const uniqueRecipients = [
    ...new Map(
      recipients
        .filter((user) => user && user.uid)
        .map((user) => [user.uid, user]),
    ).values(),
  ];

  await Promise.all(
    uniqueRecipients.map(async (user) => {
      const notificationId =
        `${notification.type}_${notification.donationId}_${user.uid}`;

      try {
        await db.collection("notifications").doc(notificationId).create({
          userId: user.uid,
          title: notification.title,
          message: notification.message,
          read: false,
          createdAt: FieldValue.serverTimestamp(),
          type: notification.type,
          relatedDonationId: notification.donationId,
        });
      } catch (error) {
        // Ignore an already-created notification during event retries.
        if (error.code !== 6 && error.code !== "already-exists") {
          throw error;
        }
      }
    }),
  );
}

// 1. A donor posts a new donation.
// Notify all NGOs and admins.
exports.notifyNewDonation = onDocumentCreated(
  "donations/{donationId}",
  async (event) => {
    const donation = event.data.data();
    const donationId = event.params.donationId;

    if (!donation || !donation.donorId) {
      return;
    }

    const [ngos, admins] = await Promise.all([
      getUsersByRole("ngo"),
      getUsersByRole("admin"),
    ]);

    const recipients = [...ngos, ...admins].filter(
      (user) => user.uid !== donation.donorId,
    );

    await sendNotifications(recipients, {
      type: "new_donation",
      donationId,
      title: "New food donation available",
      message: `${donation.donorName || "A donor"} has donated ${
        donation.foodItem || "food"
      }. Check it out on ShareBite.`,
    });
  },
);

// 2. An NGO or admin claims a donation.
// Notify the original donor and all admins.
exports.notifyDonationClaimed = onDocumentUpdated(
  "donations/{donationId}",
  async (event) => {
    const before = event.data.before.data();
    const after = event.data.after.data();
    const donationId = event.params.donationId;

    if (
      before.status === "available" &&
      after.status === "claimed" &&
      after.donorId
    ) {
      const admins = await getUsersByRole("admin");

      const recipients = [
        { uid: after.donorId },
        ...admins.filter((user) => user.uid !== after.claimedBy),
      ];

      await sendNotifications(recipients, {
        type: "donation_claimed",
        donationId,
        title: "Your donation has been claimed",
        message: `${
          after.claimedByName || "An NGO"
        } has claimed your ${after.foodItem || "food"} donation.`,
      });
    }

    // 3. A claimed donation is marked as collected.
    // Notify the donor, claiming NGO, and all admins.
    if (
      before.status === "claimed" &&
      after.status === "collected" &&
      after.donorId
    ) {
      const admins = await getUsersByRole("admin");

      const recipients = [
        { uid: after.donorId },
        ...(after.claimedBy ? [{ uid: after.claimedBy }] : []),
        ...admins.filter((user) => user.uid !== after.collectedBy),
      ];

      await sendNotifications(recipients, {
        type: "donation_collected",
        donationId,
        title: "Food donation collected",
        message: `${
          after.foodItem || "Your donated food"
        } has been marked as collected. Thank you for helping reduce food waste!`,
      });
    }
  },
);
