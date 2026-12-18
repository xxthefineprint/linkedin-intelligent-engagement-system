
/**
 * PROJECT: LinkedIn Intelligent Engagement System
 * DEVELOPER: Jenniffer Balasa
 * VERSION: 1.0.0
 * MODULE: Profile Enrichment Engine
 */

function enrichLinkedInProfiles() {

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

    let messagesUpdated = 0;
    let contactsUpdated = 0;
    let skipped = 0;
    let review = 0;

    // Build contact lookup.

    for (let i = 1; i < contactRows.length; i++) {

      if (!contactRows[i][0]) continue;

      contactMap.set(contactRows[i][0], {
        row: i + 1,
        headline: contactRows[i][2]
      });

    }

    // Process imported notifications.

    for (let i = 1; i < messageRows.length; i++) {

      const row = messageRows[i];

      const messageId = row[0];
      const gmailId = row[1];
      const contactId = row[3];
      const senderName = row[5];

      let headline = String(row[6] || "").trim();

      if (!messageId || !gmailId || !senderName) {
        continue;
      }

      const contact = contactMap.get(contactId);

      if (headline && (!contact || contact.headline)) {

        skipped++;
        continue;

      }

      try {

        if (!headline) {

          const email = GmailApp.getMessageById(
            String(gmailId)
          );

          if (!email) {
            review++;
            continue;
          }

          headline = extractProfessionalHeadline(
            email.getPlainBody(),
            senderName
          );

          if (!headline) {
            review++;
            continue;
          }

          messages.getRange(i + 1, 7)
            .setValue(safeIntakeText(headline));

          messagesUpdated++;

        }

        // Preserve existing contact information.

        if (contact && !contact.headline) {

          contacts.getRange(contact.row, 3)
            .setValue(safeIntakeText(headline));

          contact.headline = headline;

          contactsUpdated++;

        }

      } catch (error) {

        review++;

        console.warn(
          "Enrichment requires review: " + messageId
        );

      }

    }

    log.appendRow([
      new Date(),
      "ProfileEnrichment",
      "Enrich Professional Headlines",
      "",
      review ? "Partial" : "Success",
      "Messages updated: " + messagesUpdated +
      " | Contacts updated: " + contactsUpdated +
      " | Skipped: " + skipped +
      " | Requires review: " + review
    ]);

    SpreadsheetApp.flush();

    console.log("Messages updated: " + messagesUpdated);
    console.log("Contacts updated: " + contactsUpdated);
    console.log("Already enriched: " + skipped);
    console.log("Requires review: " + review);

  } finally {

    lock.releaseLock();

  }

}



function extractProfessionalHeadline(body, senderName) {

  const lines = String(body || "")
    .split(/\r?\n/)
    .map(line => line.replace(/\s+/g, " ").trim())
    .filter(Boolean);

  const name = String(senderName || "")
    .replace(/\s+/g, " ")
    .trim();

  if (!name) return "";

  const prefix = name + " (";

  // Search the notification before the message link.

  for (const line of lines) {

    if (/^view message\b/i.test(line)) {
      break;
    }

    if (
      line.toLowerCase().startsWith(
        prefix.toLowerCase()
      ) &&
      line.endsWith(")")
    ) {

      const headline = line
        .substring(prefix.length, line.length - 1)
        .trim();

      if (
        headline.length >= 3 &&
        headline.length <= 500
      ) {
        return headline;
      }

    }

  }

  return "";

}

