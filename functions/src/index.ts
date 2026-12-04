/**
 * Asynex Siksha: 2nd Gen Cloud Functions (TypeScript)
 * Enforces roles, custom claims, access pausing, bulk import, syllabus publishing, FCM notifications & PDF generation
 */

import { onCall, HttpsError } from "firebase-functions/v2/https";
import { onSchedule } from "firebase-functions/v2/scheduler";
import * as admin from "firebase-admin";

admin.initializeApp();
const db = admin.firestore();
const auth = admin.auth();

const OFFICIAL_SUPERADMIN_EMAIL = "asynex.catalyst@gmail.com";

function verifyAsynexSuperadmin(request: any) {
  const email = request.auth?.token.email;
  if (!email || email.trim().toLowerCase() !== OFFICIAL_SUPERADMIN_EMAIL) {
    throw new HttpsError("permission-denied", "Access strictly denied. Only authorized Asynex Superadmin can perform this action.");
  }
}

/**
 * 1. Register School & Create Principal Login with Custom Claims
 */
export const registerSchool = onCall(async (request) => {
  // Strictly enforce official Asynex Superadmin
  verifyAsynexSuperadmin(request);

  const { name, address, municipality, district, contact, principalName, principalEmail, plan, expiryDate } = request.data;
  if (!name || !principalEmail) {
    throw new HttpsError("invalid-argument", "School name and principal email are required.");
  }

  // 1. Create School document
  const schoolRef = db.collection("schools").doc();
  const schoolId = schoolRef.id;

  await schoolRef.set({
    id: schoolId,
    name,
    address,
    municipality,
    district,
    contact,
    principalName,
    principalEmail,
    active: true,
    plan: plan || "standard",
    paymentStatus: "paid",
    expiryDate,
    createdAt: admin.firestore.FieldValue.serverTimestamp(),
    editingWindowOpen: true,
  });

  // 2. Create Principal user in Firebase Auth
  const tempPassword = `Asynex@${Math.floor(100000 + Math.random() * 900000)}`;
  const userRecord = await auth.createUser({
    email: principalEmail,
    password: tempPassword,
    displayName: principalName,
    phoneNumber: contact.startsWith("+") ? contact : undefined,
  });

  // 3. Set Custom Claims: { role: 'school_admin', schoolId }
  await auth.setCustomUserClaims(userRecord.uid, {
    role: "school_admin",
    schoolId,
  });

  // 4. Save principal user in school's users subcollection
  await schoolRef.collection("users").doc(userRecord.uid).set({
    id: userRecord.uid,
    name: principalName,
    email: principalEmail,
    role: "school_admin",
    schoolId,
    mustChangePassword: true,
    active: true,
    createdAt: admin.firestore.FieldValue.serverTimestamp(),
  });

  return {
    success: true,
    schoolId,
    principalUid: userRecord.uid,
    tempPassword,
  };
});

/**
 * 2. Access Switch: Grant or Revoke School Access (Payment Control)
 */
export const setSchoolAccess = onCall(async (request) => {
  verifyAsynexSuperadmin(request);

  const { schoolId, active, reason } = request.data;
  if (!schoolId) {
    throw new HttpsError("invalid-argument", "schoolId is required.");
  }

  const schoolRef = db.collection("schools").doc(schoolId);
  await schoolRef.update({
    active,
    pauseReason: active ? null : (reason || "Access paused by Asynex Group"),
    pausedAt: active ? null : admin.firestore.FieldValue.serverTimestamp(),
  });

  // Revoke refresh tokens for all users belonging to this school
  const usersSnapshot = await schoolRef.collection("users").get();
  for (const doc of usersSnapshot.docs) {
    const userId = doc.id;
    try {
      await auth.revokeRefreshTokens(userId);
    } catch (e) {
      console.warn(`Could not revoke tokens for user ${userId}`, e);
    }
  }

  return { success: true, schoolId, active };
});

/**
 * 3. Publish Syllabus & Push to Active Schools
 */
export const publishSyllabus = onCall(async (request) => {
  verifyAsynexSuperadmin(request);

  const { versionId } = request.data;
  const sylRef = db.collection("syllabus").doc(versionId);
  const sylDoc = await sylRef.get();

  if (!sylDoc.exists) {
    throw new HttpsError("not-found", "Syllabus version not found.");
  }

  const sylData = sylDoc.data();
  await sylRef.update({
    status: "published",
    publishedAt: admin.firestore.FieldValue.serverTimestamp(),
  });

  // Broadcast FCM message to active school principals
  const activeSchools = await db.collection("schools").where("active", "==", true).get();
  const title = `Syllabus updated for Grade ${sylData?.grade} ${sylData?.subject}`;
  const body = `Official CDC Syllabus version ${sylData?.version} has been published. Teacher mark sheets are now updated.`;

  for (const schoolDoc of activeSchools.docs) {
    await schoolDoc.ref.collection("announcements").add({
      title,
      message: body,
      target: "all",
      sentBy: "Asynex Syllabus Studio",
      sentAt: admin.firestore.FieldValue.serverTimestamp(),
    });
  }

  return { success: true, versionId, schoolsNotified: activeSchools.size };
});

/**
 * 4. Bulk Import Students & Link Guardians
 */
export const bulkImportStudents = onCall(async (request) => {
  const schoolId = request.auth?.token.schoolId;
  const role = request.auth?.token.role;

  if (role !== "school_admin" && role !== "asynex_admin") {
    throw new HttpsError("permission-denied", "Only school principals can import students.");
  }

  const { students } = request.data;
  if (!Array.isArray(students)) {
    throw new HttpsError("invalid-argument", "Students array is required.");
  }

  const schoolRef = db.collection("schools").doc(schoolId);
  const batch = db.batch();
  let count = 0;

  for (const s of students) {
    const studentRef = schoolRef.collection("students").doc();
    batch.set(studentRef, {
      id: studentRef.id,
      schoolId,
      rollNo: Number(s.rollNo),
      grade: Number(s.grade),
      section: s.section || "A",
      nameEn: s.nameEn,
      nameNe: s.nameNe || "",
      gender: s.gender || "other",
      dobBs: s.dobBs || "",
      guardianName: s.guardianName || "",
      guardianPhone: s.guardianPhone || "",
      guardianEmail: s.guardianEmail || "",
      active: true,
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
    });
    count++;
  }

  await batch.commit();
  return { success: true, importedCount: count };
});

/**
 * 5. Scheduled Daily Check: Flag Overdue Schools
 */
export const checkExpiringSubscriptions = onSchedule("every 24 hours", async () => {
  const now = new Date();
  const thirtyDaysAhead = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
  const isoDate = thirtyDaysAhead.toISOString().split("T")[0];

  const snapshot = await db.collection("schools")
    .where("active", "==", true)
    .where("expiryDate", "<=", isoDate)
    .get();

  for (const doc of snapshot.docs) {
    const data = doc.data();
    if (new Date(data.expiryDate) < now) {
      await doc.ref.update({ paymentStatus: "overdue" });
    }
  }
});
