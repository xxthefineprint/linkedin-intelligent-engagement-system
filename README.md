
# LinkedIn Intelligent Engagement System

**AI-Powered Professional Engagement | Workflow Automation | Human-in-the-Loop Governance**

Version 1.0.0 | December 2026

Designed and developed by **Jenniffer Balasa**

---

## 1. Project Overview

The LinkedIn Intelligent Engagement System is an AI-assisted workflow management solution designed to streamline professional networking, recruitment-related communication and business engagement.

The system transforms incoming LinkedIn email notifications into structured, actionable records through automated message intake, contact management, contextual intelligence, response generation and human-controlled approval.

Built using Google Apps Script, Google Sheets and the Gemini API, the project demonstrates the practical application of artificial intelligence, process automation and digital transformation within professional relationship management.

## 2. Business Problem

Managing professional conversations across LinkedIn can become increasingly time-consuming as the volume and diversity of interactions grow.

Key challenges include:

- Fragmented professional communication.
- Manual tracking of incoming messages.
- Difficulty identifying high-value opportunities.
- Repetitive response preparation.
- Inconsistent follow-up and engagement.
- Limited visibility into conversation status.
- Lack of structured engagement records.

The system addresses these challenges through a centralised, AI-assisted engagement workflow while retaining human control over external communication.

## 3. Project Objectives

- Automate the intake of LinkedIn email notifications.
- Centralise message and contact information.
- Reduce repetitive administrative activities.
- Classify and prioritise professional conversations.
- Generate contextually relevant response drafts.
- Maintain human oversight of AI-generated content.
- Establish traceable engagement and approval records.
- Demonstrate a modular, low-cost automation architecture.

## 4. Core Features

| Feature | Description |
|---|---|
| Automated Message Intake | Retrieves LinkedIn notifications from Gmail and creates structured message records. |
| Duplicate Prevention | Identifies previously imported notifications to reduce duplicate records. |
| Contact Management | Creates and associates contact records with incoming messages. |
| Profile Enrichment | Extracts available professional information from notification data. |
| Message Capture | Allows the user to capture the actual LinkedIn conversation content. |
| AI Classification | Categorises messages according to professional intent. |
| Priority Assessment | Assigns High, Medium or Low priority. |
| Contextual Intelligence | Generates summaries, relevance assessments and recommended actions. |
| Response Generation | Produces contextually relevant professional response drafts. |
| Response Regeneration | Generates alternative drafts following explicit user confirmation. |
| Human Approval | Supports manual editing, approval and rejection of generated responses. |
| Engagement Tracking | Maintains response status and activity history. |
| Scheduled Automation | Runs background intake and contact processing every five minutes when enabled. |
| API Resilience | Implements bounded retry handling for transient Gemini API failures. |
| Quality Assurance | Supports synthetic test record creation and targeted cleanup. |

## 5. System Architecture

```mermaid
flowchart TD
    A[LinkedIn Email Notifications] --> B[Gmail]
    B --> C[Automated Message Intake]
    C --> D[Duplicate Validation]
    D --> E[Google Sheets Database]
    E --> F[Contact Management]
    F --> G[Profile Enrichment]
    G --> H[Engagement Console]
    H --> I[Manual Message Capture]
    I --> J[User Consent]
    J --> K[Gemini Intelligence Engine]
    K --> L[Classification and Prioritisation]
    K --> M[Contextual Response Generation]
    L --> N[Human Review]
    M --> N
    N --> O{Approval Decision}
    O -->|Regenerate| J
    O -->|Reject| P[Rejected Draft]
    O -->|Approve| Q[Approved Response]
    Q --> R[Manual LinkedIn Sending]
    R --> S[User Confirmation]
    S --> T[Engagement Status Update]
    T --> U[Activity Log]
```

## 6. Technology Stack

| Technology | Purpose |
|---|---|
| Google Apps Script | Backend logic and workflow automation |
| JavaScript | Business logic and system functionality |
| Google Sheets | Structured data storage and operational tracking |
| Gmail | Notification intake |
| Google Gemini API | Contextual intelligence and response generation |
| HTML and CSS | Engagement Console interface |
| Apps Script Triggers | Scheduled background automation |
| GitHub | Source code management and version control |

## 7. Modular System Design

The system follows a modular architecture separating intake, data management, intelligence, interface and response operations.

| Module | Responsibility |
|---|---|
| Setup.gs | System initialisation and configuration |
| MessageIntake.gs | Notification retrieval and duplicate prevention |
| ContactManager.gs | Contact creation and association |
| ProfileEnrichment.gs | Available professional information extraction |
| MessageCapture.gs | Conversation content capture |
| IntelligenceEngine.gs | Gemini integration and API reliability |
| AIProcessor.gs | Message intelligence and response processing |
| ResponseManager.gs | Response approval, regeneration and status management |
| AutomationManager.gs | Scheduled background operations |
| TestManager.gs | Synthetic quality assurance and cleanup |
| EngagementConsole.html | Interactive user interface |
| appsscript.json | Apps Script project manifest |

## 8. Message Classification

The intelligence engine supports the following professional engagement categories:

- Career Advice
- CV Review
- Job Enquiry
- Recruiter Outreach
- Business Opportunity
- Networking
- Sales Pitch
- Other

Each message receives a priority assessment of High, Medium or Low.

Classification and prioritisation support decision-making but remain subject to human judgement.

## 9. Engagement Console

The Engagement Console provides a centralised interface for managing professional conversations.

Current interface version: **v3.1**

### Inbox

Displays incoming messages requiring conversation content capture.

### Process

Allows the user to review message content, provide explicit confirmation and initiate AI processing.

### AI Review

Displays contextual intelligence and suggested responses.

Available actions include:

- Edit response.
- Approve response.
- Regenerate response.
- Reject response.

### Approved

Displays approved responses awaiting manual sending and confirmation.

## 10. Data Management

Google Sheets serves as the operational data layer.

The principal data structures include:

| Data Structure | Purpose |
|---|---|
| Messages | Incoming messages, classifications, priorities and engagement status |
| Contacts | Professional contact information |
| AI_Responses | Generated drafts, final responses and approval records |
| Activity_Log | Operational events and processing history |

Unique identifiers associate messages, contacts and generated responses.

## 11. Responsible AI and Human Governance

The system is designed around human-in-the-loop principles.

AI assists with interpretation, classification and response preparation but does not independently communicate with LinkedIn users.

Governance controls include:

- Explicit user confirmation before AI processing.
- Editable message content before submission.
- Manual review of generated responses.
- Human-controlled approval and rejection.
- Explicit confirmation before response regeneration.
- Manual sending through LinkedIn.
- User confirmation of completed sending.
- Activity logging for operational traceability.
- API credential management through Script Properties.

The system does not automatically send LinkedIn messages or scrape LinkedIn profiles.

Users remain responsible for reviewing information before submitting it to external AI services and for ensuring appropriate data handling.

## 12. Automation and Reliability

Background automation performs notification intake, contact processing and available profile enrichment.

The scheduled workflow does not independently initiate AI processing or send external messages.

Reliability mechanisms include:

- Duplicate notification prevention.
- Execution locking.
- Structured status management.
- Activity and error logging.
- Bounded API retry attempts.
- Retry handling for transient service failures.
- AI response validation.

## 13. Installation and Configuration

1. Create a Google Sheets spreadsheet.
2. Open its associated Google Apps Script project.
3. Add the source files from this repository.
4. Configure the project manifest.
5. Configure required Google service access.
6. Add the required Script Properties.
7. Initialise the system using the setup module.
8. Authorise the necessary Google permissions.
9. Open the Engagement Console.
10. Enable scheduled automation when required.

### Script Properties

| Property | Purpose |
|---|---|
| GEMINI_API_KEY | Gemini API authentication |
| GEMINI_MODEL | Configured Gemini model |
| AUTOMATION_SPREADSHEET_ID | Spreadsheet reference for scheduled automation |

Actual API credentials must not be committed to the repository.

Service availability, API quotas and authorisation requirements depend on the deployment environment.

## 14. Quality Assurance

The initial release was developed through iterative functional testing.

Validation activities included:

- Message intake and duplicate handling.
- Contact processing.
- Message capture.
- AI classification and response generation.
- Human editing and approval.
- Manual sending confirmation.
- Scheduled background execution.
- Simulated Gemini API failure and retry scenarios.
- Alternative response generation.
- Synthetic test record creation and cleanup.

Five synthetic engagement scenarios were prepared to support quality assurance. Response regeneration was functionally tested, and synthetic records were subsequently removed.

The initial release has not undergone independent security auditing, comprehensive automated regression testing or production-scale load testing.

## 15. Known Limitations

- Actual LinkedIn conversation content requires manual capture.
- Available profile information depends on email notification content.
- AI classifications and generated responses may contain inaccuracies.
- External API quotas and availability may affect processing.
- LinkedIn sending remains manual by design.
- Sending confirmation records the user's confirmation rather than independently verifying delivery.
- Rejected responses may require additional recovery functionality.
- Google Sheets is intended for lightweight operational workloads rather than enterprise-scale transactional processing.

## 16. Business Value

The project demonstrates how accessible technologies can be combined to support intelligent professional engagement.

Potential operational benefits include:

- Reduced repetitive administrative work.
- Improved visibility into professional conversations.
- More structured opportunity management.
- Consistent response preparation.
- Better engagement traceability.
- Controlled adoption of generative AI.
- Reduced dependency on complex software infrastructure.

Quantitative efficiency improvements have not yet been formally measured.

## 17. Future Development

Potential enhancements include:

- Engagement analytics and reporting.
- Follow-up reminders.
- Enhanced rejected-response recovery.
- Conversation history intelligence.
- Configurable prioritisation rules.
- Advanced data retention controls.
- Expanded automated regression testing.
- Improved deployment documentation.

## 18. Version History

| Component | Version |
|---|---|
| System | 1.0.0 |
| Engagement Console | 3.1 |
| Intelligence Engine | 1.1.1 |
| Initial Source Code Commit | December 2026 |

## 19. About the Developer

**Jenniffer Balasa**

HR Professional | Global Talent Acquisition | HR Digital Transformation

This project represents the intersection of human resources, technology, artificial intelligence and process optimisation.

It demonstrates a practical approach to identifying operational challenges, designing structured workflows, integrating accessible technologies and implementing responsible AI-assisted solutions.

---

**Technology should enhance human judgement, not replace it.**

Designed and developed by Jenniffer Balasa.
