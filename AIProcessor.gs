
/**
 * PROJECT: LinkedIn Intelligent Engagement System
 * DEVELOPER: Jenniffer Balasa
 * VERSION: 1.0.0
 * MODULE: AI Processing Pipeline
 */

function processAIMessage_(messageId, approvedInput) {

  const lock = LockService.getScriptLock();
  lock.waitLock(30000);

  try {

    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const messages = ss.getSheetByName("Messages");
    const responses = ss.getSheetByName("AI_Responses");
    const log = ss.getSheetByName("Activity_Log");

    const rows = messages.getDataRange().getValues();
    const responseRows = responses.getDataRange().getValues();

    const index = rows.findIndex((row, i) =>
      i > 0 && String(row[0]) === String(messageId)
    );

    if (index === -1) {
      throw new Error("Message record not found.");
    }

    const row = rows[index];
    const rowNumber = index + 1;

    if (row[12] !== "Ready for AI") {
      throw new Error("Message is not ready for AI.");
    }

    if (!row[9]) {
      throw new Error("Message content is missing.");
    }

    const existing = responseRows.some((r, i) =>
      i > 0 && String(r[1]) === String(messageId)
    );

    if (existing) {
      throw new Error("AI response already exists. Review record.");
    }

    if (!approvedInput || !approvedInput.message) {
      throw new Error("Approved AI input is required.");
    }

    const result = analyseLinkedInMessage(
      approvedInput.message,
      approvedInput.headline || ""
    );

    const responseId =
      "RES-" + Utilities.getUuid();

    const generatedAt = new Date();

    const intelligence = {
      intent: result.intent,
      summary: result.summary,
      relevance: result.relevance,
      recommendedAction: result.recommendedAction
    };

    responses.appendRow([
      responseId,
      messageId,
      safeIntakeText(result.suggestedResponse),
      "",
      "Pending",
      generatedAt,
      "",
      ""
    ]);

    messages.getRange(rowNumber, 11, 1, 2)
      .setValues([[
        result.category,
        result.priority
      ]]);

    const existingNotes = String(row[15] || "");

    messages.getRange(rowNumber, 16)
      .setValue(safeIntakeText(
        existingNotes +
        "\n\nAI INTELLIGENCE:\n" +
        JSON.stringify(intelligence, null, 2)
      ));

    messages.getRange(rowNumber, 13)
      .setValue("Draft Generated");

    messages.getRange(rowNumber, 14)
      .setValue(generatedAt);

    log.appendRow([
      generatedAt,
      "AIProcessor",
      "Generate AI Intelligence",
      messageId,
      "Success",
      "Response generated. Human approval required."
    ]);

    SpreadsheetApp.flush();

    console.log("AI processing successful.");
    console.log("Message ID: " + messageId);
    console.log("Response ID: " + responseId);
    console.log("Category: " + result.category);
    console.log("Priority: " + result.priority);

    return {
      success: true,
      responseId: responseId
    };

  } catch (error) {

    const log = SpreadsheetApp
      .getActiveSpreadsheet()
      .getSheetByName("Activity_Log");

    if (log) {
      log.appendRow([
        new Date(),
        "AIProcessor",
        "Generate AI Intelligence",
        messageId,
        "Failed",
        safeIntakeText(error.message)
      ]);
    }

    throw error;

  } finally {

    lock.releaseLock();

  }

}


function testAIProcessor() {

  // Synthetic data only.
  // Does not process existing private messages.

  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName("Messages");

  const messageId =
    "TEST-MSG-" + Utilities.getUuid();

  const headline = "Technology Company Founder";

  const message =
    "Hi, we are exploring recruitment automation " +
    "and would like to discuss a potential business " +
    "collaboration with you.";

  sheet.appendRow([
    messageId,
    "",
    "TEST-CONVERSATION",
    "TEST-CONTACT",
    new Date(),
    "Synthetic Test Contact",
    headline,
    "Synthetic AI Integration Test",
    "",
    message,
    "",
    "",
    "Ready for AI",
    "",
    "",
    "SYNTHETIC TEST RECORD"
  ]);

  SpreadsheetApp.flush();

  processAIMessage_(messageId, {
    message: message,
    headline: headline
  });

}

function getReadyForAIMessages() {

  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName("Messages");

  const rows = sheet.getDataRange().getDisplayValues();

  return rows.slice(1)
    .filter(row =>
      row[0] &&
      !row[0].startsWith("TEST-MSG-") &&
      row[9] &&
      row[12] === "Ready for AI"
    )
    .map(row => ({
      messageId: row[0],
      senderName: row[5],
      headline: row[6],
      messageUrl: row[8],
      messageContent: row[9],
      received: row[4],
      status: row[12]
    }));

}


function processApprovedLinkedInMessage(
  messageId,
  approvedInput
) {

  if (
    !messageId ||
    String(messageId).startsWith("TEST-MSG-")
  ) {
    throw new Error("Invalid production message.");
  }

  if (
    !approvedInput ||
    approvedInput.confirmed !== true ||
    !String(approvedInput.message || "").trim()
  ) {
    throw new Error("AI input approval is required.");
  }

  const message = String(
    approvedInput.message
  ).trim();

  const headline = String(
    approvedInput.headline || ""
  ).trim();

  if (
    message.length > 20000 ||
    headline.length > 1000
  ) {
    throw new Error("AI input exceeds allowed length.");
  }

  return processAIMessage_(messageId, {
    message: message,
    headline: headline
  });

}


function testReadyForAIQueue() {

  const records = getReadyForAIMessages();

  console.log("AI processing queue successful.");
  console.log("Messages ready for AI: " + records.length);
  console.log("External AI requests: 0");

}
