import admin from 'firebase-admin';
import fs from 'fs';
import env from './env';

function getFirebaseCredentials(): admin.ServiceAccount {
	// Railway production environment
	const serviceAccountJson = env.FIREBASE_SERVICE_ACCOUNT_JSON;

	if (serviceAccountJson !== 'false' && serviceAccountJson) {
		return JSON.parse(serviceAccountJson) as admin.ServiceAccount;
	}

	// Local development environment
	const serviceAccountPath = process.env.FIREBASE_SERVICE_ACCOUNT_PATH;

	if (serviceAccountPath) {
		const file = fs.readFileSync(serviceAccountPath, 'utf8');
		return JSON.parse(file) as admin.ServiceAccount;
	}

	throw new Error('Firebase credentials are not configured');
}

if (!admin.apps.length) {
	admin.initializeApp({
		credential: admin.credential.cert(getFirebaseCredentials()),
	});
}
console.log('Firebase initialized:', admin.apps.length > 0);

export default admin;
