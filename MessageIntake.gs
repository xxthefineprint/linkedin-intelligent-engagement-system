
/**
 * PROJECT: LinkedIn Intelligent Engagement System
 * DEVELOPER: Jenniffer Balasa
 * VERSION: 1.0.0
 * MODULE: Message Intake Engine
 */

function importLinkedInMessages() {

  const lock = LockService.getScriptLock();
  lock.waitLock(30000);

  try {

    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const sheet = ss.getSheetByName("Messages");
    const log = ss.getSheetByName("Activity_Log");

    const label = GmailApp.getUserLabelByName(
      "LinkedIn_Engagement"
    );

    if (!label) {
      throw new Error("LinkedIn_Engagement label not found.");
    }

    const lastRow = sheet.getLastRow();

    const existingIds = new Set(
      lastRow > 1
        ? sheet.getRange(2, 2, lastRow - 1, 1)
            .getDisplayValues().flat()
        : []
    );

    // Initial pilot: latest 100 labelled threads.
    const threads = label.getThreads(0, 100);

    let imported = 0;
    let skipped = 0;

    threads.forEach(thread => {

      thread.getMessages().forEach(email => {

        const gmailId = email.getId();
        const sender = email.getFrom();
        const subject = email.getSubject();

        // Only process matching LinkedIn notifications.
        if (
          !/^(?:[^<>]*<)?messaging-digest-noreply@linkedin\.com>?$/i.test(sender.trim()) ||
          !/just messaged you/i.test(subject)
        ) {
          return;
        }

        if (existingIds.has(gmailId)) {
          skipped++;
          return;
        }

        const received = email.getDate();

        const senderName = sender
          .replace(/<[^>]*>/g, "")
          .replace(/via LinkedIn/gi, "")
          .replace(/"/g, "")
          .trim();

        const messageId =
          "MSG-" +
          Utilities.formatDate(
            received,
            "Asia/Dubai",
            "yyyyMMdd"
          ) +
          "-" +
          Utilities.getUuid().substring(0, 8);

        const messageUrl = extractLinkedInMessageUrl(
          email.getBody()
        );

        sheet.appendRow([

          messageId,
          gmailId,
          "",
          "",
          received,
          safeIntakeText(senderName),
          "",
          safeIntakeText(subject),
          messageUrl,
          "",
          "",
          "",
          "Awaiting Message Content",
          new Date(),
          "",
          "Imported from LinkedIn email notification"

        ]);

        existingIds.add(gmailId);
        imported++;

      });

    });

    log.appendRow([
      new Date(),
      "MessageIntake",
      "Import LinkedIn Notifications",
      "",
      "Success",
      "Imported: " + imported +
      " | Duplicates skipped: " + skipped
    ]);

    console.log("Messages imported: " + imported);
    console.log("Duplicates skipped: " + skipped);

  } catch (error) {

    console.error(error.message);
    throw error;

  } finally {

    lock.releaseLock();

  }

}

function extractLinkedInMessageUrl(html) {

  const links = html.matchAll(
    /<a\b[^>]*href\s*=\s*["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi
  );

  for (const link of links) {

    const text = link[2]
      .replace(/<[^>]*>/g, " ")
      .replace(/\s+/g, " ")
      .trim();

    const url = link[1].replace(/&amp;/g, "&");

    if (
      /view message/i.test(text) &&
      /^https:\/\/(?:[a-z0-9-]+\.)*linkedin\.com\//i.test(url)
    ) {
      return url;
    }

  }

  return "";

}

function safeIntakeText(value) {

  const text = String(value || "");

  return /^[=+\-@\t\r]/.test(text)
    ? "'" + text
    : text;

}
