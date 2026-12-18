/**
 * PROJECT: LinkedIn Intelligent Engagement System
 * DEVELOPER: Jenniffer Balasa
 * VERSION: 1.0.0
 * MODULE: Background Automation Manager
 */

function runLinkedInAutomation() {

  const lock = LockService.getUserLock();

  if (!lock.tryLock(1000)) {
    console.log("Automation already running.");
    return;
  }

  const startedAt = Date.now();
  let stage = "Initialisation";
  let log;

  try {

    const spreadsheetId = PropertiesService
      .getScriptProperties()
      .getProperty("AUTOMATION_SPREADSHEET_ID");

    if (!spreadsheetId) {
      throw new Error("Run enableLinkedInAutomation first.");
    }

    const ss = SpreadsheetApp.openById(spreadsheetId);
    SpreadsheetApp.setActiveSpreadsheet(ss);

    log = ss.getSheetByName("Activity_Log");

    stage = "Message Intake";

    console.log("Starting message intake...");
    importLinkedInMessages();

    stage = "Contact Management";

    console.log("Synchronising contacts...");
    processLinkedInContacts();

    stage = "Profile Enrichment";

    console.log("Enriching profiles...");
    enrichLinkedInProfiles();

    SpreadsheetApp.flush();

    const duration =
      ((Date.now() - startedAt) / 1000).toFixed(2);

    log.appendRow([
      new Date(),
      "AutomationManager",
      "Background Automation",
      "",
      "Success",
      "All modules completed in " + duration + " seconds."
    ]);

    console.log("LinkedIn automation successful.");
    console.log("Duration: " + duration + " seconds.");

  } catch (error) {

    if (log) {
      log.appendRow([
        new Date(),
        "AutomationManager",
        "Background Automation",
        "",
        "Failed",
        safeIntakeText(stage + ": " + error.message)
      ]);
    }

    console.error(stage + ": " + error.message);

    throw error;

  } finally {

    lock.releaseLock();

  }

}


function enableLinkedInAutomation() {

  const lock = LockService.getUserLock();
  lock.waitLock(30000);

  try {

    const ss = SpreadsheetApp.getActiveSpreadsheet();

    if (!ss) {
      throw new Error("Active spreadsheet not found.");
    }

    PropertiesService.getScriptProperties()
      .setProperty(
        "AUTOMATION_SPREADSHEET_ID",
        ss.getId()
      );

    const triggers = ScriptApp.getProjectTriggers();

    triggers.forEach(trigger => {

      if (
        trigger.getHandlerFunction() ===
        "runLinkedInAutomation"
      ) {
        ScriptApp.deleteTrigger(trigger);
      }

    });

    ScriptApp.newTrigger("runLinkedInAutomation")
      .timeBased()
      .everyMinutes(5)
      .create();

    console.log("LinkedIn automation enabled.");
    console.log("Execution interval: Every 5 minutes.");

  } finally {

    lock.releaseLock();

  }

}


function disableLinkedInAutomation() {

  const lock = LockService.getUserLock();
  lock.waitLock(30000);

  try {

    let removed = 0;

    ScriptApp.getProjectTriggers()
      .forEach(trigger => {

        if (
          trigger.getHandlerFunction() ===
          "runLinkedInAutomation"
        ) {

          ScriptApp.deleteTrigger(trigger);
          removed++;

        }

      });

    console.log("LinkedIn automation disabled.");
    console.log("Triggers removed: " + removed);

  } finally {

    lock.releaseLock();

  }

}


function checkLinkedInAutomation() {

  const triggers = ScriptApp.getProjectTriggers()
    .filter(trigger =>
      trigger.getHandlerFunction() ===
      "runLinkedInAutomation"
    );

  console.log(
    "Automation status: " +
    (triggers.length ? "ENABLED" : "DISABLED")
  );

  console.log("Active triggers: " + triggers.length);

}