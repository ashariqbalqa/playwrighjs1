# Marketing Test Implementation Plan

## Goal: Achieve 100% Test Coverage (~650 tests)

---

## Phase 1: Foundation & SMS Support (Week 1-2)
**Priority: CRITICAL** | **Tests: ~50** | **Current: 0%**

### 1.1 SMS Template Support
- [ ] Add SMS template creation methods to MarketingTemplatePage.js
- [ ] Create Follow-up SMS Templates (5 events)
- [ ] Create Promotional SMS Template
- [ ] Verify SMS character limit and merge fields
- [ ] Verify SMS ToolTip functionality

**Files to Create:**
- `tests/marketing/AddMarketingSMSTemplate.spec.js`
- `tests/marketing/ValidateSMSTemplate.spec.js`

---

## Phase 2: Template Validations (Week 2-3)
**Priority: HIGH** | **Tests: ~30** | **Current: 0%**

### 2.1 Template Search & Update
- [ ] Verify Search Template functionality
- [ ] Verify Update Template (edit existing templates)
- [ ] Verify Template Name ToolTip
- [ ] Verify Template Text ToolTip

### 2.2 Template Column Sorting
- [ ] Verify Template Name Column Sorting
- [ ] Verify Campaign Type Column Sorting
- [ ] Verify Template Type Column Sorting
- [ ] Verify Campaigns Column Sorting
- [ ] Verify Last Modified Date Column Sorting

**Files to Update:**
- `tests/marketing/ValidateMarketingTemplate.spec.js` (NEW)

---

## Phase 3: Groups Deep Dive (Week 3-4)
**Priority: HIGH** | **Tests: ~70** | **Current: 20%**

### 3.1 Customer List Group Validations
- [ ] Verify Customer List Name Column Sorting (15+ columns)
- [ ] Verify Customer List Column Data (15+ columns)
- [ ] Verify Customer List ToolTips (5+ tooltips)
- [ ] Save Customer List Email List export
- [ ] Group update functionality

### 3.2 Service List Group Validations
- [ ] Verify Service List Column Sorting (10+ columns)
- [ ] Verify Service List Column Data validation
- [ ] Service list filtering and search

**Files to Update:**
- `tests/marketing/ValidateMarketingGroup.spec.js` (EXPAND)
- `pages/MarketingGroupPage.js` (EXPAND)

---

## Phase 4: Lead Source Complete (Week 4-5)
**Priority: HIGH** | **Tests: ~60** | **Current: 12%**

### 4.1 Lead Source Appointment Flow
- [ ] Create RO with Lead Source
- [ ] Create Appointment with Lead Source
- [ ] Verify Lead Source on Appointment Request Form
- [ ] Verify Lead Source deactivation workflow
- [ ] Verify Lead Source appointment validation

### 4.2 Lead Source Validations
- [ ] Validate all column data (8 columns)
- [ ] Verify all ToolTips (6+ tooltips)
- [ ] Lead Source Request Appointment flow (customer name, phone, validation)
- [ ] Create RO from Lead Source Appointment

**Files to Create:**
- `tests/marketing/LeadSourceAppointmentFlow.spec.js`
- `tests/marketing/LeadSourceROCreation.spec.js`

---

## Phase 5: Campaign Status Management (Week 5-6)
**Priority: CRITICAL** | **Tests: ~40** | **Current: 0%**

### 5.1 Follow-up Campaign Status
- [ ] Verify Unsaved status
- [ ] Verify Draft status (save without launching)
- [ ] Verify Live status (after launch)
- [ ] Verify Pause status
- [ ] Verify Resume functionality
- [ ] Verify Pause with Remove Upcoming Follow-ups

### 5.2 Campaign Updates
- [ ] Update campaign title
- [ ] Update customer type
- [ ] Update event trigger
- [ ] Update interval/delay
- [ ] Update filter criteria
- [ ] Update template

**Files to Create:**
- `tests/marketing/CampaignStatusManagement.spec.js`
- `tests/marketing/UpdateFollowupCampaign.spec.js`

---

## Phase 6: Campaign Column Sorting & KPIs (Week 6-7)
**Priority: MEDIUM** | **Tests: ~50** | **Current: 0%**

### 6.1 Follow-up Campaign Sorting
- [ ] Name column sorting
- [ ] Customer Type column sorting
- [ ] Event column sorting
- [ ] Interval column sorting
- [ ] Status column sorting
- [ ] Follow-ups Sent column sorting
- [ ] Upcoming Follow-ups column sorting
- [ ] Appointment column sorting
- [ ] Revenue column sorting
- [ ] Filters column sorting

### 6.2 KPI ToolTips
- [ ] Follow-ups scheduled KPI
- [ ] Follow-ups sent KPI
- [ ] Appointments scheduled KPI
- [ ] ROs invoiced KPI
- [ ] Revenue generated KPI
- [ ] Appointment column ToolTip
- [ ] Revenue column ToolTip

**Files to Create:**
- `tests/marketing/ValidateFollowupCampaignSorting.spec.js`
- `tests/marketing/ValidateFollowupCampaignKPIs.spec.js`

---

## Phase 7: RO Trigger Workflows (Week 7-9)
**Priority: CRITICAL** | **Tests: ~80** | **Current: 0%**

### 7.1 Send Estimate Event Trigger
- [ ] Create RO with customer and vehicle
- [ ] Add canned service
- [ ] Authorize service
- [ ] Send estimate
- [ ] Verify campaign triggered
- [ ] Wait for email delivery (1 day)
- [ ] Verify email received and content

### 7.2 RO Invoiced Event Trigger
- [ ] Create RO workflow
- [ ] Invoice RO
- [ ] Verify campaign triggered
- [ ] Wait for email delivery (3 days)
- [ ] Verify email content

### 7.3 RO Full Paid Event Trigger
- [ ] Create RO workflow
- [ ] Full payment
- [ ] Verify campaign triggered
- [ ] Wait for email delivery (7 days)
- [ ] Verify email content

**Files to Create:**
- `tests/marketing/TriggerSendEstimateEvent.spec.js`
- `tests/marketing/TriggerROInvoicedEvent.spec.js`
- `tests/marketing/TriggerROFullPaidEvent.spec.js`
- `tests/marketing/ValidateROTriggerEmails.spec.js`

---

## Phase 8: Promotional Campaign Analytics (Week 9-12)
**Priority: MEDIUM** | **Tests: ~175** | **Current: 1%**

### 8.1 Campaign Status & Template Section
- [ ] Verify NotSaved status
- [ ] Verify Draft status
- [ ] Verify Scheduled status
- [ ] Verify Template Name display
- [ ] Verify Group Name display

### 8.2 Group Section Validations
- [ ] Verify No. of Emails
- [ ] Verify No. of Customers
- [ ] Column Sorting (15+ columns):
  - Primary Contact, Name, No. of Vehicle, Vehicles, Primary Email
  - Created Date, Last Invoice Date, No. of ROs, No. of Invoices
  - Total Sales, Total Profit, Total Payments, Outstanding Balance
  - Tags, Send Status
- [ ] Validate all column data (15+ validations)
- [ ] Verify all ToolTips (4+ tooltips)

### 8.3 Appointment Section Validations
- [ ] Create Appointment with Promotional Campaign
- [ ] Select Campaign Source in Appointment
- [ ] Create RO from Campaign Appointment
- [ ] Verify Appointment ToolTip
- [ ] Verify No. of Confirmed Appointments
- [ ] Verify Total Appointments Scheduled
- [ ] Column Sorting (6 columns):
  - Name, Customer, Vehicle, Order, Date & Time, Confirmation Status
- [ ] Validate all appointment column data (6 validations)

### 8.4 Analytics Section Validations (Customer-based)
- [ ] Verify Total ROs KPI
- [ ] Verify Total Invoices KPI
- [ ] Verify Total Revenue KPI
- [ ] Verify Analytics column sorting (15+ columns)
- [ ] Validate analytics column data (15+ validations)
- [ ] Verify analytics ToolTips

### 8.5 Analytics Section Validations (Service-based)
- [ ] Same as 8.4 but for service-based campaigns

**Files to Create:**
- `tests/marketing/PromotionalCampaignStatus.spec.js`
- `tests/marketing/PromotionalCampaignGroupSection.spec.js`
- `tests/marketing/PromotionalCampaignAppointmentSection.spec.js`
- `tests/marketing/PromotionalCampaignAnalytics.spec.js`
- `tests/marketing/PromotionalCampaignAppointmentFlow.spec.js`

---

## Phase 9: Email Verification Integration (Week 12-13)
**Priority: HIGH** | **Tests: ~30** | **Current: 50%**

### 9.1 Campaign Execution Verification
- [ ] Wait for Customer Created campaign (1 day)
- [ ] Wait for Vehicle Created campaign (1 day)
- [ ] Wait for Send Estimate campaign (1 day)
- [ ] Wait for RO Invoiced campaign (3 days)
- [ ] Wait for RO Full Paid campaign (7 days)

### 9.2 Email Content Validation
- [ ] Verify email subject line
- [ ] Verify merge fields (customer name, RO#, vehicle)
- [ ] Verify email links
- [ ] Verify unsubscribe link
- [ ] Verify email formatting

**Files to Create:**
- `tests/marketing/ValidateEmailDelivery.spec.js`
- `tests/marketing/ValidateEmailContent.spec.js`

---

## Phase 10: Advanced Validations (Week 13-14)
**Priority: LOW** | **Tests: ~65** | **Current: 0%**

### 10.1 Data Accuracy Tests
- [ ] Validate revenue calculations
- [ ] Validate appointment counts
- [ ] Validate RO counts
- [ ] Validate invoice counts
- [ ] Validate outstanding balance calculations

### 10.2 Filter & Search Tests
- [ ] Advanced search across all modules
- [ ] Complex filter combinations
- [ ] Date range filters
- [ ] Multi-select filters

### 10.3 Edge Cases
- [ ] Empty states
- [ ] Maximum character limits
- [ ] Special characters in names
- [ ] Duplicate prevention
- [ ] Concurrent operations

**Files to Create:**
- `tests/marketing/DataAccuracyValidations.spec.js`
- `tests/marketing/AdvancedSearchFilters.spec.js`
- `tests/marketing/EdgeCaseScenarios.spec.js`

---

## Implementation Strategy

### Week-by-Week Breakdown:
- **Week 1-2**: SMS templates + foundation
- **Week 3-4**: Template & Group validations
- **Week 4-5**: Lead Source complete
- **Week 5-6**: Campaign status management
- **Week 6-7**: Sorting & KPIs
- **Week 7-9**: RO trigger workflows (critical path)
- **Week 9-12**: Promotional campaign analytics (largest section)
- **Week 12-13**: Email verification integration
- **Week 13-14**: Advanced validations & cleanup

### Estimated Timeline: **14 weeks** (3.5 months)

---

## Test File Structure

```
tests/marketing/
├── templates/
│   ├── AddMarketingEmailTemplate.spec.js ✅
│   ├── AddMarketingSMSTemplate.spec.js (NEW)
│   ├── ValidateMarketingTemplate.spec.js (NEW)
│   └── UpdateMarketingTemplate.spec.js (NEW)
├── groups/
│   ├── AddMarketingGroup.spec.js ✅
│   ├── ValidateMarketingGroup.spec.js (EXPAND)
│   ├── ValidateCustomerListGroup.spec.js (NEW)
│   └── ValidateServiceListGroup.spec.js (NEW)
├── leadsource/
│   ├── AddMarketingLeadSource.spec.js ✅
│   ├── ValidateMarketingLeadSource.spec.js ✅
│   ├── LeadSourceAppointmentFlow.spec.js (NEW)
│   └── LeadSourceROCreation.spec.js (NEW)
├── followup/
│   ├── AddMarketingFollowupCampaign.spec.js ✅
│   ├── CampaignStatusManagement.spec.js (NEW)
│   ├── UpdateFollowupCampaign.spec.js (NEW)
│   ├── ValidateFollowupCampaignSorting.spec.js (NEW)
│   └── ValidateFollowupCampaignKPIs.spec.js (NEW)
├── promotional/
│   ├── AddMarketingPromotionalCampaign.spec.js ✅
│   ├── PromotionalCampaignStatus.spec.js (NEW)
│   ├── PromotionalCampaignGroupSection.spec.js (NEW)
│   ├── PromotionalCampaignAppointmentSection.spec.js (NEW)
│   ├── PromotionalCampaignAnalytics.spec.js (NEW)
│   └── PromotionalCampaignAppointmentFlow.spec.js (NEW)
├── triggers/
│   ├── ValidateCustomerCreatedTrigger.spec.js ✅
│   ├── ValidateVehicleCreatedTrigger.spec.js ✅
│   ├── TriggerSendEstimateEvent.spec.js (NEW)
│   ├── TriggerROInvoicedEvent.spec.js (NEW)
│   ├── TriggerROFullPaidEvent.spec.js (NEW)
│   └── ValidateScheduledCampaigns.spec.js ✅
├── email/
│   ├── CheckGmailEmails.spec.js ✅
│   ├── InspectAutoleapEmails.spec.js ✅
│   ├── VerifyGmailConnection.spec.js ✅
│   ├── ValidateEmailDelivery.spec.js (NEW)
│   └── ValidateEmailContent.spec.js (NEW)
└── advanced/
    ├── DataAccuracyValidations.spec.js (NEW)
    ├── AdvancedSearchFilters.spec.js (NEW)
    └── EdgeCaseScenarios.spec.js (NEW)
```

---

## Success Metrics

| Phase | Target Tests | Target Coverage | Completion Criteria |
|-------|-------------|-----------------|-------------------|
| Phase 1 | 50 | 14% | All SMS tests passing |
| Phase 2 | 30 | 19% | Template validations complete |
| Phase 3 | 70 | 30% | Group deep dive complete |
| Phase 4 | 60 | 39% | Lead Source 100% |
| Phase 5 | 40 | 45% | Campaign status working |
| Phase 6 | 50 | 53% | All sorting tests passing |
| Phase 7 | 80 | 65% | RO triggers + emails verified |
| Phase 8 | 175 | 92% | Promotional analytics complete |
| Phase 9 | 30 | 97% | Email integration complete |
| Phase 10 | 65 | 100% | All edge cases covered |

---

## Dependencies & Prerequisites

### Required:
- ✅ Gmail API integration (complete)
- ✅ Base page objects (MarketingTemplatePage, MarketingGroupPage, etc.)
- ✅ RO creation workflow
- ✅ Customer/Vehicle creation
- ⚠️ SMS service integration (need to identify service)
- ⚠️ Appointment creation page object
- ⚠️ Payment processing helpers

### To Research:
- SMS service provider (Twilio? Mailgun?)
- SMS validation approach
- Campaign analytics data sources
- Revenue calculation logic

---

## Next Steps

1. **Confirm approach** with team
2. **Start Phase 1** - SMS templates (highest priority gap)
3. **Set up continuous integration** for running marketing test suite
4. **Create test data management** strategy for 650+ tests
5. **Document patterns** for future test creation

---

*Created: February 10, 2026*
*Target Completion: May 31, 2026*
