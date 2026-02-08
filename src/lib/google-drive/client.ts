import { google } from 'googleapis';
import type { drive_v3 } from 'googleapis';

let driveClientInstance: drive_v3.Drive | null = null;

export function getDriveClient(): drive_v3.Drive {
  if (driveClientInstance) {
    return driveClientInstance;
  }

  const email = process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL;
  const privateKey = process.env.GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY;

  if (!email || !privateKey) {
    throw new Error(
      'Missing Google Service Account credentials. Please set GOOGLE_SERVICE_ACCOUNT_EMAIL and GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY environment variables.'
    );
  }

  // Handle escaped newlines in private key
  const formattedPrivateKey = privateKey.replace(/\\n/g, '\n');

  const auth = new google.auth.JWT({
    email,
    key: formattedPrivateKey,
    scopes: ['https://www.googleapis.com/auth/drive.readonly'],
  });

  driveClientInstance = google.drive({ version: 'v3', auth });

  return driveClientInstance;
}
