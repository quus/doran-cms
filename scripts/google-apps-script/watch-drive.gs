/**
 * Google Apps Script to watch a Google Drive folder for changes
 * and trigger a Vercel deploy hook when content is modified.
 *
 * Setup:
 * 1. Create a new Google Apps Script project at script.google.com
 * 2. Copy this code into the script editor
 * 3. Set the script properties (File → Project Properties → Script Properties):
 *    - VERCEL_DEPLOY_HOOK_URL: Your Vercel deploy hook URL
 *    - DRIVE_FOLDER_ID: The root MarianqToday folder ID
 * 4. Set up a time-driven trigger:
 *    - Edit → Current project's triggers
 *    - Add trigger → checkForChanges → Time-driven → Minutes timer → Every 5 minutes
 */

// Script properties keys
const PROP_DEPLOY_HOOK = 'VERCEL_DEPLOY_HOOK_URL';
const PROP_FOLDER_ID = 'DRIVE_FOLDER_ID';
const PROP_LAST_CHECK = 'LAST_CHECK_TIME';

/**
 * Main function: Check for changes and trigger deploy if needed
 */
function checkForChanges() {
  const props = PropertiesService.getScriptProperties();
  const folderId = props.getProperty(PROP_FOLDER_ID);
  const deployHookUrl = props.getProperty(PROP_DEPLOY_HOOK);

  if (!folderId || !deployHookUrl) {
    Logger.log('ERROR: Missing script properties. Set DRIVE_FOLDER_ID and VERCEL_DEPLOY_HOOK_URL.');
    return;
  }

  const lastCheck = props.getProperty(PROP_LAST_CHECK);
  const lastCheckDate = lastCheck ? new Date(lastCheck) : new Date(Date.now() - 5 * 60 * 1000);
  const now = new Date();

  try {
    const hasChanges = checkFolderRecursive(folderId, lastCheckDate);

    if (hasChanges) {
      Logger.log('Changes detected! Triggering Vercel deploy...');
      triggerDeploy(deployHookUrl);
    } else {
      Logger.log('No changes detected.');
    }

    // Update last check time
    props.setProperty(PROP_LAST_CHECK, now.toISOString());
  } catch (error) {
    Logger.log('Error checking for changes: ' + error.toString());
  }
}

/**
 * Recursively check a folder and its subfolders for modified files
 */
function checkFolderRecursive(folderId, since) {
  const folder = DriveApp.getFolderById(folderId);

  // Check files in this folder
  const files = folder.getFiles();
  while (files.hasNext()) {
    const file = files.next();
    if (file.getLastUpdated() > since) {
      Logger.log('Modified file: ' + file.getName() + ' at ' + file.getLastUpdated());
      return true;
    }
  }

  // Check subfolders recursively
  const subfolders = folder.getFolders();
  while (subfolders.hasNext()) {
    const subfolder = subfolders.next();
    if (checkFolderRecursive(subfolder.getId(), since)) {
      return true;
    }
  }

  return false;
}

/**
 * Trigger Vercel deployment via deploy hook
 */
function triggerDeploy(hookUrl) {
  try {
    const response = UrlFetchApp.fetch(hookUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    Logger.log('Deploy triggered. Response: ' + response.getResponseCode());
  } catch (error) {
    Logger.log('Failed to trigger deploy: ' + error.toString());
  }
}

/**
 * Manual trigger for testing
 */
function testDeploy() {
  const props = PropertiesService.getScriptProperties();
  const deployHookUrl = props.getProperty(PROP_DEPLOY_HOOK);

  if (!deployHookUrl) {
    Logger.log('ERROR: Set VERCEL_DEPLOY_HOOK_URL in script properties.');
    return;
  }

  triggerDeploy(deployHookUrl);
}

/**
 * Initial setup: Set the last check time to now
 */
function initialize() {
  const props = PropertiesService.getScriptProperties();
  props.setProperty(PROP_LAST_CHECK, new Date().toISOString());
  Logger.log('Initialized. Last check time set to now.');
}
