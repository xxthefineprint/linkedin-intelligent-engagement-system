
/**
 * PROJECT: LinkedIn Intelligent Engagement System
 * DEVELOPER: Jenniffer Balasa
 * VERSION: 1.0.0
 * MODULE: Message Capture Engine
 */

function onOpen() {

  SpreadsheetApp.getUi()
    .createMenu("LinkedIn Engagement")
    .addItem("Open Engagement Console", "openEngagementConsole")
    .addToUi();

}


function openEngagementConsole() {

  const html = HtmlService
    .createHtmlOutputFromFile("EngagementConsole")
    .setTitle("Engagement Console");

  SpreadsheetApp.getUi().showSidebar(html);

}


function getPendingLinkedInMessages() {

  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName("Messages");
  const rows = sheet.getDataRange().getDisplayValues();

  const pending = [];

  for (let i = 1; i < rows.length; i++) {

    const row = rows[i];

    if (
      !row[0] ||
      !row[2] ||
      !row[3] ||
      row[9] ||
      row[12] !== "Awaiting Message Content"
    ) {
      continue;
    }

    pending.push({
      messageId: row[0],
      conversationId: row[2],
      contactId: row[3],
      received: row[4],
      senderName: row[5],
      headline: row[6],
      messageUrl: row[8],
      status: row[12]
    });

  }

  return pending;

}


function saveLinkedInMessage(messageId, content) {

  const lock = LockService.getScriptLock();
  lock.waitLock(30000);

  try {

    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const sheet = ss.getSheetByName("Messages");
    const log = ss.getSheetByName("Activity_Log");

    const text = String(content || "").trim();

    if (!messageId || !text) {
      throw new Error("Message content is required.");
    }

    if (text.length > 20000) {
      throw new Error("Message exceeds the allowed length.");
    }

    const rows = sheet.getDataRange().getValues();

    for (let i = 1; i < rows.length; i++) {

      if (String(rows[i][0]) !== String(messageId)) {
        continue;
      }

      if (rows[i][9]) {
        throw new Error("Message content already exists.");
      }

      if (
        !rows[i][2] ||
        !rows[i][3] ||
        rows[i][12] !== "Awaiting Message Content"
      ) {
        throw new Error("Record is not ready for capture.");
      }

      sheet.getRange(i + 1, 10)
        .setNumberFormat("@")
        .setValue(safeIntakeText(text));
sheet.getRange(i + 1, 13)
  .setValue("Ready for AI");
      log.appendRow([
        new Date(),
        "MessageCapture",
        "Capture Message Content",
        messageId,
        "Success",
        "Message captured manually through Engagement Console."
      ]);

      SpreadsheetApp.flush();

      return {
        success: true,
        message: "Message captured successfully."
      };

    }

    throw new Error("Message record not found.");

  } finally {

    lock.releaseLock();

  }

}

function repairCapturedMessageStatuses() {

  const lock = LockService.getScriptLock();
  lock.waitLock(30000);

  try {

    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const sheet = ss.getSheetByName("Messages");
    const log = ss.getSheetByName("Activity_Log");
    const rows = sheet.getDataRange().getValues();

    let repaired = 0;

    for (let i = 1; i < rows.length; i++) {

      const row = rows[i];

      if (
        row[0] &&
        row[2] &&
        row[3] &&
        String(row[9] || "").trim() &&
        row[12] === "Awaiting Message Content"
      ) {

        sheet.getRange(i + 1, 13)
          .setValue("Ready for AI");

        log.appendRow([
          new Date(),
          "MessageCapture",
          "Repair Message Status",
          row[0],
          "Success",
          "Existing captured message marked Ready for AI."
        ]);

        repaired++;
      }
    }

    SpreadsheetApp.flush();

    console.log("Message statuses repaired: " + repaired);

  } finally {

    lock.releaseLock();

  }

}
