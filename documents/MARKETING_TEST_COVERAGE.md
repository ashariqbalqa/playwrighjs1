# Marketing Test Coverage - Selenium vs Playwright

## Overview
This document compares the marketing test coverage between the legacy Selenium project and the current Playwright implementation.

---

## 1. Marketing Templates (MarketingTemplates.xml)

### ✅ Implemented in Playwright:
- ✅ Create Follow-up Email Templates (Send Estimate, RO Invoice, RO Full Paid, Customer Created, Vehicle Created)
- ✅ Create Promotional Email Templates (Default, Festive, Announcement, Modern, Products & Services, Newsletter, Classic)

### ❌ Missing in Playwright:
- ❌ Create Follow-up SMS Templates (all 5 events)
- ❌ Create Promotional SMS Template
- ❌ Verify ToolTip Text in SMS Template
- ❌ Verify Search Template
- ❌ Verify Update Template
- ❌ Verify Template Name ToolTip
- ❌ Verify Template Text ToolTip
- ❌ Verify Template Name Column Sorting
- ❌ Verify Campaign Type Column Sorting
- ❌ Verify Template Type Column Sorting
- ❌ Verify Campaigns Column Sorting
- ❌ Verify Last Modified Date Column Sorting

---

## 2. Marketing Groups (MarketingGroups.xml)

### ✅ Implemented in Playwright:
- ✅ Create Customer List Group
- ✅ Create Service List Group
- ✅ Verify Group Search
- ✅ Verify Group Name ToolTip
- ✅ Verify Group List Column Headers
- ✅ Verify Group Type Column Sorting
- ✅ Verify Group Name Column Sorting

### ❌ Missing in Playwright:
- ❌ Verify Group Description ToolTip
- ❌ Verify Group Filter ToolTip
- ❌ Verify Group No. of Customer ToolTip
- ❌ Verify Customer Group Name
- ❌ Verify Customer List Name Column Sorting
- ❌ Verify Customer List Company Column Sorting
- ❌ Verify Customer List Type Column Sorting
- ❌ Verify Customer List No. of Vehicle Column Sorting
- ❌ Verify Customer List Primary Phone Column Sorting
- ❌ Verify Customer List Primary Email Column Sorting
- ❌ Verify Customer List Create Date Column Sorting
- ❌ Verify Customer List Customer Name ToolTip
- ❌ Verify Customer List Customer Company ToolTip
- ❌ Verify Customer List Customer Vehicle ToolTip
- ❌ Verify Customer List Customer Primary Email ToolTip
- ❌ Save Customer List Email List
- ❌ Verify Service Group Name
- ❌ Verify Service List Authorization Status Column Sorting
- ❌ Verify Service List Name Column Sorting
- ❌ Verify Service List Category Column Sorting
- ❌ Verify Service List RO Column Sorting
- ❌ Verify Service List RO Create Date Column Sorting
- ❌ Verify Service List RO Invoice Date Column Sorting
- ❌ Verify Service List Customer Column Sorting
- ❌ Verify Service List Customer Type Column Sorting
- ❌ Verify Service List Group Update

---

## 3. Marketing Lead Source (MarketingLeadSource.xml)

### ✅ Implemented in Playwright:
- ✅ Create Lead Source (basic)
- ✅ Create Lead Source with "Show on appointment request form"
- ✅ Verify Search Lead Source Name
- ✅ Verify Lead Source List Column Headers
- ✅ Verify Column Sorting (Name, Category, Status, Appointment Req., Appointments, ROs, Invoices, Revenue)
- ✅ Verify Filter Functionality (Active/Inactive)
- ✅ Verify Lead Source Copy Link

### ❌ Missing in Playwright:
- ❌ Verify that Lead Source Name is showing on the form
- ❌ Verify deactivate Lead Source Campaign (Show Lead Source On Appointment Request Form)
- ❌ Create RO Adding Lead Source campaign
- ❌ Create Appointment Using RO Adding Lead Source campaign
- ❌ Verify that Lead Source Name is NOT showing on the form (after deactivation)
- ❌ Verify Lead Source Appointment Preferred Date Error Message
- ❌ Verify Lead Source Appointment Preferred Date
- ❌ Verify Lead Source Appointment Customer Info Error Message
- ❌ Verify Lead Source Appointment Customer Info
- ❌ Verify Lead Source Request Appointment customer Name
- ❌ Verify Lead Source Request Appointment customer Phone
- ❌ Verify Lead Source Request Appointment Lead Source Name
- ❌ Verify Create Appointment Using Lead Source Request Appointment
- ❌ Validate Column Data (Name, Category, Status, Appointment Req., Appointments, ROs, Invoices, Revenue)
- ❌ Verify ToolTips (Search Lead Source Name, Category, Status, Appointment Req., Appointments, ROs)
- ❌ Verify Lead Source Copy Link Input in Modal

---

## 4. Marketing Follow-up Campaign (MarketingFollowUpCampaign.xml)

### ✅ Implemented in Playwright:
- ✅ Create Follow-up Campaign (Send Estimate, RO Invoiced, RO Full Paid, Customer Created, Vehicle Created)
- ✅ Verify campaigns can be created with templates
- ✅ Verify campaigns are scheduled
- ✅ Search Follow-up Campaign

### ❌ Missing in Playwright:
- ❌ Create Follow-up Template within campaign flow
- ❌ Verify Unsaved Follow-up Campaign status
- ❌ Verify Draft Follow-up Campaign status
- ❌ Verify Live Follow-up Campaign status
- ❌ Verify Pause Follow-up Campaign status
- ❌ Verify Resume Follow-up Campaign status
- ❌ Verify Pause with Remove Upcoming Follow-ups
- ❌ Update Follow-up Campaign Email Template
- ❌ Update Follow-up Template
- ❌ Verify Updated Campaign title
- ❌ Verify Updated Customer Type
- ❌ Verify Updated Event
- ❌ Verify Updated Interval
- ❌ Verify Updated Status
- ❌ Verify Updated Filter
- ❌ Column Sorting (Name, Customer Type, Event, Interval, Status, Follow-ups Sent, Upcoming Follow-ups, Appointment, Revenue, Filters)
- ❌ KPI ToolTips (Follow-ups scheduled, Follow-ups sent, Appt scheduled, ROs invoiced, Revenue generated)
- ❌ Column ToolTips (Appointment, Revenue)

---

## 5. Marketing Promotional Campaign (MarketingPromotionalCampaign.xml)

### ✅ Implemented in Playwright:
- ✅ Create Customer-based Promotional Campaign
- ✅ Create Service-based Promotional Campaign
- ✅ Add Campaign Title
- ✅ Select Email Type
- ✅ Add Campaign Objective
- ✅ Add Template
- ✅ Add Group
- ✅ Launch Campaign

### ❌ Missing in Playwright:
- ❌ Verify Campaign Status (NotSaved, Draft, Scheduled)
- ❌ Create Appointment with Promotional Campaign
- ❌ Select Promotional Campaign Source in Appointment
- ❌ Create RO using Promotional Campaign Appointment
- ❌ Verify Template Name in Template Section
- ❌ Verify Group Name in Group Section
- ❌ Verify No. of Emails in Group Section
- ❌ Verify No. of Customers in Group Section
- ❌ Group Section Column Sorting (all 15+ columns)
- ❌ Validate Group Section Column Data (all columns)
- ❌ Verify Group Section ToolTips (Name, Vehicle, Primary Email, Tag)
- ❌ Appointment Section validations (40+ test cases)
- ❌ Analytics Section validations (40+ test cases)
- ❌ Campaign Status transitions and filters
- ❌ Revenue tracking
- ❌ RO tracking

---

## 6. Follow-up Campaign Trigger Tests

### Trigger Events (Separate XML files):
1. **MarketingFollowUpCampaignTriggerOnSendEstimatesEvent.xml**
2. **MarketingFollowUpCampaignTriggerOnROInvoicedEvent.xml**
3. **MarketingFollowUpCampaignTriggerOnROFullPaidEvent.xml**
4. **MarketingFollowUpCampaignTriggerOnCustomerCreatedEvent.xml**
5. **MarketingFollowUpCampaignTriggerOnVehicleCreatedEvent.xml**

### ✅ Implemented in Playwright:
- ✅ Trigger on Customer Created Event
- ✅ Trigger on Vehicle Created Event
- ✅ Verify campaigns are scheduled

### ❌ Missing in Playwright:
- ❌ Trigger on Send Estimates Event (with full RO creation)
- ❌ Trigger on RO Invoiced Event (with full RO creation)
- ❌ Trigger on RO Full Paid Event (with full RO creation)
- ❌ End-to-end email delivery verification for all triggers
- ❌ Gmail email content validation
- ❌ Campaign execution verification after trigger delay

---

## 7. Email Verification (ValidateGmail.java)

### ✅ Implemented in Playwright:
- ✅ Gmail API integration (gmailHelper.js)
- ✅ OAuth2 authentication with token management
- ✅ List messages matching query
- ✅ Get message details
- ✅ Extract email subject, body, date
- ✅ Wait for email with retry logic
- ✅ Verify email content

### ⚠️ Partially Implemented:
- ⚠️ Email verification tests created but campaigns have delays (1, 3, 7 days)
- ⚠️ Need to wait for campaign execution to verify actual email delivery

---

## Summary Statistics

| Module | Selenium Tests | Playwright Tests | Coverage |
|--------|----------------|------------------|----------|
| **Templates** | ~45 tests | ~12 tests | 27% |
| **Groups** | ~40 tests | ~8 tests | 20% |
| **Lead Source** | ~67 tests | ~8 tests | 12% |
| **Follow-up Campaign** | ~75 tests | ~5 tests | 7% |
| **Promotional Campaign** | ~175 tests | ~2 tests | 1% |
| **Trigger Events** | ~250 tests | ~3 tests | 1% |
| **Email Verification** | Integrated | Integrated | 100% |
| **TOTAL** | **~650 tests** | **~38 tests** | **~6%** |

---

## Priority Recommendations

### High Priority (Core Functionality):
1. **SMS Template Creation** - Currently no SMS tests exist
2. **Campaign Status Management** - Draft, Live, Pause, Resume transitions
3. **RO Workflow Triggers** - Send Estimate, Invoiced, Full Paid events with full RO creation
4. **Email Delivery Verification** - End-to-end campaign execution and email receipt

### Medium Priority (Validation & Sorting):
5. **Column Sorting Tests** - All list views (Templates, Groups, Campaigns, Lead Sources)
6. **ToolTip Validations** - Comprehensive tooltip testing across all modules
7. **Search & Filter Functionality** - Enhanced search and filter tests
8. **Group Details Validation** - Customer/Service list sorting and data validation

### Low Priority (Advanced Features):
9. **Promotional Campaign Analytics** - Appointment, RO, Revenue tracking
10. **Campaign Update Functionality** - Edit existing campaigns
11. **Lead Source Appointment Flow** - End-to-end lead source to appointment to RO
12. **Data Validation Tests** - Column data accuracy across all list views

---

## Test Data Structure

### Current Playwright Test Data:
```
test-data/output/
├── marketing-templates.json (12 templates)
├── marketing-groups.json (2 groups)
├── marketing-leadsources.json (2 lead sources)
├── marketing-followup-campaigns.json (5 campaigns)
├── marketing-promotional-campaigns.json (2 campaigns)
├── customers.json (trigger test data)
├── vehicles.json (trigger test data)
├── ros.json (RO workflow data)
└── email-validations.json (Gmail verification data)
```

### Gmail Configuration:
- **Account**: `hasan.customer.autoleap@gmail.com`
- **Credentials**: `credentials/gmail-credentials-StoredCredential.json`
- **Token**: `credentials/gmail-token-StoredCredential.json`
- **Helper**: `utilities/gmailHelper.js`

---

## Next Steps

1. **Review Priority List** with team to determine which tests to implement next
2. **Create SMS Template Tests** - High priority gap
3. **Implement RO Trigger Workflows** - Critical for end-to-end testing
4. **Add Campaign Status Tests** - Essential for campaign management
5. **Expand Sorting & Validation Tests** - Improve coverage systematically

---

*Last Updated: February 10, 2026*
