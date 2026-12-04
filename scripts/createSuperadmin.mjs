/**
 * =========================================================================
 * ASYNEX SIKSHA - SUPERADMIN PROVISIONING SCRIPT (FIREBASE ADMIN SDK)
 * =========================================================================
 * 
 * Why this method is 100% Hacker-Proof:
 * 1. Passwords are never bundled or exposed in client-side JavaScript.
 * 2. Google Firebase Auth hashes passwords with modified Scrypt on Google's
 *    secure infrastructure.
 * 3. The `role: 'asynex_admin'` custom claim is cryptographically signed
 *    by Firebase Private Keys inside the JWT token.
 * 4. Firestore Security Rules inspect `request.auth.token.role == 'asynex_admin'`.
 *    A hacker in the browser cannot fake or tamper with this claim.
 *
 * HOW TO RUN THIS SCRIPT:
 * -----------------------
 * 1. Go to Firebase Console -> Project Settings -> Service accounts
 * 2. Click "Generate new private key" and download the JSON file.
 * 3. Set the path in environment variable or save as `serviceAccountKey.json`.
 * 4. Run:
 *      node scripts/createSuperadmin.mjs
 */

import admin from 'firebase-admin';
import fs from 'fs';
import path from 'path';

const SUPERADMIN_EMAIL = process.env.SUPERADMIN_EMAIL || 'asynex.catalyst@gmail.com';
const SUPERADMIN_PASSWORD = process.env.SUPERADMIN_PASSWORD || '';
const SUPERADMIN_NAME = 'Asynex Superadmin';

async function setupSuperadmin() {
  if (!SUPERADMIN_PASSWORD) {
    console.error('ERROR: SUPERADMIN_PASSWORD environment variable is required.');
    console.error('Run: SUPERADMIN_PASSWORD="your-secure-password" node scripts/createSuperadmin.mjs');
    process.exit(1);
  }
  const serviceAccountPath = path.resolve('serviceAccountKey.json');

  if (fs.existsSync(serviceAccountPath)) {
    const serviceAccount = JSON.parse(fs.readFileSync(serviceAccountPath, 'utf8'));
    admin.initializeApp({
      credential: admin.credential.cert(serviceAccount)
    });
  } else {
    // If running in Google Cloud or Firebase CLI environment
    admin.initializeApp();
  }

  const auth = admin.auth();
  const db = admin.firestore();

  console.log(`Checking if superadmin user exists: ${SUPERADMIN_EMAIL}...`);

  let userRecord;
  try {
    userRecord = await auth.getUserByEmail(SUPERADMIN_EMAIL);
    console.log(`Existing user found (UID: ${userRecord.uid}). Updating password and claims...`);
    await auth.updateUser(userRecord.uid, {
      password: SUPERADMIN_PASSWORD,
      displayName: SUPERADMIN_NAME,
    });
  } catch (err) {
    if (err.code === 'auth/user-not-found') {
      console.log(`Creating new Firebase Auth user for ${SUPERADMIN_EMAIL}...`);
      userRecord = await auth.createUser({
        email: SUPERADMIN_EMAIL,
        password: SUPERADMIN_PASSWORD,
        displayName: SUPERADMIN_NAME,
        emailVerified: true,
      });
      console.log(`User created successfully with UID: ${userRecord.uid}`);
    } else {
      throw err;
    }
  }

  // Set the cryptographic custom claim: role = 'asynex_admin'
  console.log('Setting cryptographically signed custom claims: { role: "asynex_admin" }...');
  await auth.setCustomUserClaims(userRecord.uid, {
    role: 'asynex_admin',
    schoolId: 'asynex-hq'
  });

  // Also record in central superadmin audit directory in Firestore
  await db.collection('platform').doc('superadmins').collection('admins').doc(userRecord.uid).set({
    uid: userRecord.uid,
    email: SUPERADMIN_EMAIL,
    name: SUPERADMIN_NAME,
    role: 'asynex_admin',
    schoolId: 'asynex-hq',
    updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    active: true
  }, { merge: true });

  console.log('====================================================');
  console.log('SUCCESS: Asynex Superadmin provisioned securely!');
  console.log(`Email:    ${SUPERADMIN_EMAIL}`);
  console.log('Role:     asynex_admin (Protected by Firebase Rules)');
  console.log('====================================================');
}

setupSuperadmin().catch(console.error);
