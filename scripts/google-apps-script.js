/**
 * Google Apps Script — deploy to connect contact form to your spreadsheet + email.
 *
 * SETUP:
 * 1. Open https://docs.google.com/spreadsheets/d/12e7OMbkcRxl0k5IqDBIcU7zSCuhX5YdcpySeifb77qE/edit
 * 2. Extensions → Apps Script
 * 3. Paste this entire file, save
 * 4. Run setupSheet() once (authorize when prompted)
 * 5. Deploy → New deployment → Web app
 *    - Execute as: Me
 *    - Who has access: Anyone
 * 6. Copy the Web App URL into src/config.js → CONTACT_FORM_URL
 */

const SPREADSHEET_ID = '12e7OMbkcRxl0k5IqDBIcU7zSCuhX5YdcpySeifb77qE';
const NOTIFY_EMAIL = 'saifijaved648@gmail.com';

function setupSheet() {
  const sheet = SpreadsheetApp.openById(SPREADSHEET_ID).getActiveSheet();
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(['Timestamp', 'Name', 'Email', 'Subject', 'Message']);
    sheet.getRange(1, 1, 1, 5).setFontWeight('bold');
  }
}

function doPost(e) {
  try {
    const data = JSON.parse(e.postData.contents);
    const name = String(data.name || '').trim();
    const email = String(data.email || '').trim();
    const subject = String(data.subject || '').trim();
    const message = String(data.message || '').trim();

    if (!name || !email || !subject || !message) {
      return jsonResponse({ success: false, error: 'All fields are required.' });
    }

    const sheet = SpreadsheetApp.openById(SPREADSHEET_ID).getActiveSheet();
    if (sheet.getLastRow() === 0) {
      sheet.appendRow(['Timestamp', 'Name', 'Email', 'Subject', 'Message']);
    }

    const timestamp = new Date();
    sheet.appendRow([timestamp, name, email, subject, message]);

    const body =
      'New portfolio contact form submission\n\n' +
      'Name: ' + name + '\n' +
      'Email: ' + email + '\n' +
      'Subject: ' + subject + '\n\n' +
      'Message:\n' + message;

    MailApp.sendEmail({
      to: NOTIFY_EMAIL,
      replyTo: email,
      subject: 'Portfolio Contact: ' + subject,
      body: body,
    });

    return jsonResponse({ success: true });
  } catch (err) {
    return jsonResponse({ success: false, error: String(err) });
  }
}

function doGet() {
  return jsonResponse({ success: true, message: 'Contact form endpoint is active.' });
}

function jsonResponse(payload) {
  return ContentService.createTextOutput(JSON.stringify(payload)).setMimeType(
    ContentService.MimeType.JSON
  );
}
