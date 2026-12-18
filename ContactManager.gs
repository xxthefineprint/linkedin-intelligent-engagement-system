
/**
 * PROJECT: LinkedIn Intelligent Engagement System
 * DEVELOPER: Jenniffer Balasa
 * VERSION: 1.0.0
 * MODULE: Contact & Conversation Management
 */

function processLinkedInContacts() {

  const lock = LockService.getScriptLock();
  lock.waitLock(30000);

  try {

    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const messages = ss.getSheetByName("Messages");
    const contacts = ss.getSheetByName("Contacts");
    const log = ss.getSheetByName("Activity_Log");

    const messageRows = messages.getDataRange().getValues();
    const contactRows = contacts.getDataRange().getValues();

    const contactMap = new Map();

    let created = 0;
    let linked = 0;
    let review = 0;

    // Load existing conversation-to-contact mappings.

    for (let i = 1; i < contactRows.length; i++) {

      const row = contactRows[i];

      const match = String(row[8] || "")
        .match(/Conversation Key: ([^\s]+)/);

      if (match) {

        contactMap.set(match[1], {
          id: row[0],
          row: i + 1,
          name: row[1]
        });

      }

    }

    // Process imported notifications.

    for (let i = 1; i < messageRows.length; i++) {

      const row = messageRows[i];

      const messageId = row[0];
      const existingContactId = row[3];
      const received = row[4];
      const senderName = String(row[5] || "").trim();
      const headline = row[6];
      const messageUrl = row[8];

      if (!messageId || existingContactId) {
        continue;
      }

      const conversationKey =
        extractConversationKey(messageUrl);

      if (!conversationKey || !senderName) {

        review++;
        continue;

      }

      const conversationId = "CNV-" +
        conversationKey;

      let contact = contactMap.get(conversationKey);

      // Avoid merging different senders in one thread.

      if (contact && contact.name !== senderName) {

        review++;
        continue;

      }

      if (!contact) {

        const contactId =
          "CON-" + Utilities.getUuid().substring(0, 12);

        contacts.appendRow([

          contactId,
          safeIntakeText(senderName),
          safeIntakeText(headline),
          "",
          "",
          received,
          received,
          0,
          "Conversation Key: " + conversationKey +
          "\nProvisional contact; identity not verified."

        ]);

        contact = {
          id: contactId,
          row: contacts.getLastRow(),
          name: senderName
        };

        contactMap.set(conversationKey, contact);

        created++;

      }

      messages.getRange(i + 1, 3, 1, 2)
        .setValues([[
          conversationId,
          contact.id
        ]]);

      linked++;

    }

    // Recalculate interaction history from linked records.

    const updatedRows = messages.getDataRange().getValues();
    const stats = new Map();

    for (let i = 1; i < updatedRows.length; i++) {

      const row = updatedRows[i];
      const contactId = row[3];
      const date = new Date(row[4]);

      if (!contactId || isNaN(date.getTime())) {
        continue;
      }

      if (!stats.has(contactId)) {

        stats.set(contactId, {
          first: date,
          last: date,
          count: 0
        });

      }

      const entry = stats.get(contactId);

      entry.count++;

      if (date < entry.first) entry.first = date;
      if (date > entry.last) entry.last = date;

    }

    const allContacts = contacts.getDataRange().getValues();

    for (let i = 1; i < allContacts.length; i++) {

      const entry = stats.get(allContacts[i][0]);

      if (!entry) continue;

      contacts.getRange(i + 1, 6, 1, 3)
        .setValues([[
          entry.first,
          entry.last,
          entry.count
        ]]);

    }

    log.appendRow([
      new Date(),
      "ContactManager",
      "Process Contacts and Conversations",
      "",
      "Success",
      "Contacts created: " + created +
      " | Messages linked: " + linked +
      " | Requires review: " + review
    ]);

    SpreadsheetApp.flush();

    console.log("Contacts created: " + created);
    console.log("Messages linked: " + linked);
    console.log("Requires review: " + review);

  } catch (error) {

    console.error(error.message);
    throw error;

  } finally {

    lock.releaseLock();

  }

}


function extractConversationKey(url) {

  const value = String(url || "").trim();

  const match = value.match(
    /^https:\/\/(?:[a-z0-9-]+\.)*linkedin\.com\/(?:comm\/)?messaging\/thread\/([^/?#]+)/i
  );

  return match ? match[1] : "";

}
