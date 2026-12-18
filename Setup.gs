
/**
 * PROJECT: LinkedIn Intelligent Engagement System
 * DEVELOPER: Jenniffer Balasa
 * VERSION: 1.0.0
 * MODULE: System Initialisation
 * DATE: 18 December 2026
 */

function initialiseSystem() {

  const ss = SpreadsheetApp.getActiveSpreadsheet();

  if (!ss) {
    throw new Error("Open Apps Script from the master spreadsheet.");
  }

  const structure = {

    Dashboard: [
      "Metric",
      "Value"
    ],

    Messages: [
      "Message ID",
      "Gmail Message ID",
      "Conversation ID",
      "Contact ID",
      "Notification Received",
      "Sender Name",
      "Professional Headline",
      "Email Subject",
      "LinkedIn Message URL",
      "Message Content",
      "Category",
      "Priority",
      "Status",
      "Processed At",
      "Responded At",
      "Notes"
    ],

    Contacts: [
      "Contact ID",
      "Full Name",
      "Professional Headline",
      "Company",
      "LinkedIn Profile URL",
      "First Interaction",
      "Last Interaction",
      "Total Interactions",
      "Notes"
    ],

    AI_Responses: [
      "Response ID",
      "Message ID",
      "Generated Response",
      "Final Response",
      "Approval Status",
      "Generated At",
      "Approved At",
      "Sent At"
    ],

    Knowledge_Base: [
      "Knowledge ID",
      "Topic",
      "Content",
      "Active",
      "Last Updated"
    ],

    Categories: [
      "Category",
      "Description",
      "Default Priority"
    ],

    Settings: [
      "Setting",
      "Value",
      "Description"
    ],

    Activity_Log: [
      "Timestamp",
      "Module",
      "Action",
      "Reference ID",
      "Status",
      "Details"
    ]

  };

  Object.keys(structure).forEach(name => {

    let sheet = ss.getSheetByName(name);

    if (!sheet) {
      sheet = ss.insertSheet(name);
    }

    const headers = structure[name];

    if (sheet.getLastRow() === 0) {

      sheet.getRange(1, 1, 1, headers.length)
        .setValues([headers]);

    }

    sheet.getRange(1, 1, 1, headers.length)
      .setBackground("#1F2937")
      .setFontColor("#FFFFFF")
      .setFontWeight("bold")
      .setVerticalAlignment("middle");

    sheet.setFrozenRows(1);
    sheet.setRowHeight(1, 36);
    sheet.setColumnWidths(1, headers.length, 180);
    sheet.setTabColor("#374151");

  });

  const categories = ss.getSheetByName("Categories");

  if (categories.getLastRow() === 1) {

    categories.getRange(2, 1, 8, 3).setValues([

      ["Career Advice", "Career guidance requests", "Medium"],
      ["CV Review", "CV and LinkedIn review requests", "Medium"],
      ["Job Enquiry", "Employment enquiries", "Medium"],
      ["Recruiter Outreach", "Recruitment opportunities", "High"],
      ["Business Opportunity", "Partnerships and proposals", "High"],
      ["Networking", "Professional networking", "Medium"],
      ["Sales Pitch", "Unsolicited sales messages", "Low"],
      ["Other", "Unclassified messages", "Medium"]

    ]);

  }

  const settings = ss.getSheetByName("Settings");

  if (settings.getLastRow() === 1) {

    settings.getRange(2, 1, 5, 3).setValues([

      ["SYSTEM_VERSION", "1.0.0", "Current version"],
      ["GMAIL_LABEL", "LinkedIn_Engagement", "Notification source"],
      ["TIMEZONE", "Asia/Dubai", "System timezone"],
      ["OWNER", "Jenniffer Balasa", "System owner"],
      ["RESPONSE_MODE", "Manual Approval", "Human oversight"]

    ]);

  }

  ss.setSpreadsheetTimeZone("Asia/Dubai");

  const messages = ss.getSheetByName("Messages");

  applyDropdown(messages, 11, [
    "Career Advice",
    "CV Review",
    "Job Enquiry",
    "Recruiter Outreach",
    "Business Opportunity",
    "Networking",
    "Sales Pitch",
    "Other"
  ]);

  applyDropdown(messages, 12, [
    "High",
    "Medium",
    "Low"
  ]);

  applyDropdown(messages, 13, [
    "New",
    "Awaiting Message Content",
    "Ready for AI",
    "Draft Generated",
    "Awaiting Approval",
    "Approved",
    "Responded",
    "Archived"
  ]);

  applyDropdown(ss.getSheetByName("AI_Responses"), 5, [
    "Pending",
    "Approved",
    "Rejected",
    "Sent"
  ]);

  messages.setColumnWidth(7, 300);
  messages.setColumnWidth(10, 400);

  const responses = ss.getSheetByName("AI_Responses");

  responses.setColumnWidth(3, 400);
  responses.setColumnWidth(4, 400);

  ss.getSheetByName("Activity_Log").appendRow([
    new Date(),
    "Setup",
    "System Initialisation",
    "",
    "Success",
    "Database structure initialised."
  ]);

  ss.setActiveSheet(ss.getSheetByName("Dashboard"));

  SpreadsheetApp.flush();

  console.log("System initialisation completed successfully.");

}

function applyDropdown(sheet, column, options) {

  const rule = SpreadsheetApp.newDataValidation()
    .requireValueInList(options, true)
    .setAllowInvalid(false)
    .build();

  sheet.getRange(
    2,
    column,
    sheet.getMaxRows() - 1,
    1
  ).setDataValidation(rule);

}
