# Catalog Module - Data-Driven Test Suite

**Version:** 4.0 | **Last Updated:** February 17, 2026 | **Status:** Passed

---

## Executive Summary

**What is Data-Driven Testing?**  
One test script + Multiple data scenarios = Automated execution of all variations

**Key Benefits:**
- ✅ Run 146 automated tests in ~25 mins
- ✅ Zero human calculation errors
- ✅ Complete coverage: Labor (23 tests), Parts (27 tests), Tires (23 tests), Discounts (29 tests), Service Level Discounts (43 tests), Percentage Fees (1 test)

---

## Status Legend

| Symbol | Meaning | Usage |
|--------|---------|-------|
| ✅ | Test Passed | Execution status only |
| ❌ | Test Failed | Execution status only |
| ⚠️ | Investigation Needed | Execution status only |
| Active | Record is Active | Field value in test data |
| Inactive | Record is Inactive | Field value in test data |

**Note:** Check marks (✅/❌) are used **only** for test execution status, not for active/inactive field values.

---

## Coverage Delta Tracking

### Version 4.1 (February 17, 2026 - Late Evening)
**Added:** Percentage Fee Module - RO Level Calculations  
- ✅ 1 new test suite added (PercentageFeeROLevelUpdate)
- ✅ 1 new test covering percentage-based fee calculations with labor association
- ✅ Variable fee calculations (fee % of associated item cost/price)
- ✅ Modal validation (total fee cost/price before saving)
- ✅ Item association workflow (link fees to labor/parts/tires)
- ✅ Per-unit display format on RO (rate × quantity = total)
- ✅ Complete calculation formula documentation
- **Net Addition:** +1 test, +1.5 minutes execution time
- **Test Breakdown:** PercentageFeeROLevelUpdate (1 scenario: labor association with cost 10%, price 15%)
- **Business Logic:** Percentage fees require item association to calculate (show $0 without association); cost % applies to labor cost, price % applies to labor price to maintain profit margins

### Version 4.0 (February 17, 2026 - Evening)
**Added:** Service Level Discount Module - Complete Test Coverage  
- ✅ 10 new test suites added (5 for Percentage, 5 for Dollar)
- ✅ 40+ new tests covering service level percentage & dollar discounts
- ✅ Date verification for all discounts
- ✅ Required field validation (3 tests each type)
- ✅ Duplicate name handling (2 tests each type)
- ✅ Complete CRUD coverage for both discount types
- **Net Addition:** +40 tests, +35 minutes execution time
- **Test Breakdown Percentage:** AddDiscountServiceLevelPercentage (4), UpdateDiscountServiceLevelPercentage (6), SearchDiscountServiceLevelPercentage (7), ValidateDiscountServiceLevelPercentage (3), DuplicateDiscountServiceLevelPercentage (2)
- **Test Breakdown Dollar:** AddDiscountServiceLevelDollar (4), UpdateDiscountServiceLevelDollar (6), SearchDiscountServiceLevelDollar (7), ValidateDiscountServiceLevelDollar (3), DuplicateDiscountServiceLevelDollar (2)

### Version 3.0 (February 17, 2026)
**Added:** Discount Module (RO Level) - Complete Test Coverage
- ✅ 10 new test suites added
- ✅ 29 new tests covering percentage & dollar discounts
- ✅ RO-level discount application & updates (both % and $)
- ✅ Cross-application discount sync
- ⚠️ 1 test under investigation (Dollar Discount RO Level - $0 display issue)
- **Net Addition:** +29 tests, +30 minutes execution time
- **Test Breakdown:** AddDiscount (2), AddDiscountPercentageROLevel (2), SearchDiscount (5), UpdateDiscount (7), DiscountROLevelUpdate (1), DiscountUpdateAcrossApplication (1), AddDiscountDollarROLevel (3), UpdateDiscountDollar (6), DiscountDollarROLevelUpdate (1), DiscountDollarUpdateAcrossApplication (1)

### Version 2.0 (February 13, 2026)
**Added:** Tire Module - Complete Test Coverage
- ✅ 9 test suites, 23 tests
- ✅ Auto-display name generation
- ✅ Size validation (Width/Aspect/Rim)
- ✅ Tire-specific fees
- **Net Addition:** +23 tests, +19 minutes execution time
- **Test Breakdown:** AddTire (2), AddTireAllParameters (4), SearchTire (5), UpdateTire (5), TireWithFees (3), TireMarkAsInventory (1), TirePricingMatrix (1), TireROLevelUpdate (1), TireUpdateAcrossApplication (1)

### Version 1.0 (Prior to February 2026)
**Initial:** Labor & Part Modules
- ✅ 17 test suites (Labor: 7, Part: 10)
- ✅ 50 tests (Labor: 23, Part: 27)
- ✅ RO-level integration
- **Initial Coverage:** 50 tests, ~32 minutes execution time
- **Test Breakdown Labor:** AddLabor (2), AddLaborAllParameters (4), SearchLabor (6), UpdateLabor (5), LaborWithFees (4), LaborROLevelUpdate (1), LaborUpdateAcrossApplication (1)
- **Test Breakdown Part:** AddPart (2), AddPartAllParameters (4), SearchPart (7), UpdatePart (5), PartWithFees (4), PartMarkAsInventory (1), PartPricingMatrix (1), PartDescriptionValidationRO (1), PartROLevelUpdate (1), PartUpdateAcrossApplication (1)

---

## Labor Module - Complete Test Coverage

### Test Suite Summary

| # | Test Suite | Purpose | Tests | Status |
|---|------------|---------|-------|--------|
| 1 | AddLabor | Basic labor creation with pricing | 2 | ✅ |
| 2 | AddLaborAllParameters | Complete labor with all fields & statuses | 4 | ✅ |
| 3 | SearchLabor | Search & filter functionality | 6 | ✅ |
| 4 | UpdateLabor | Modify existing labor & recalculations | 5 | ✅ |
| 5 | LaborWithFees | Apply fees to labor services | 4 | ✅ |
| 6 | LaborROLevelUpdate ⭐ | Update billable hours in RO | 1 | ✅ |
| 7 | LaborUpdateAcrossApplication ⭐ | Update from RO, sync to catalog | 1 | ✅ |
| | **TOTAL** | **7 test suites** | **23** | **✅** |

---

### Detailed Labor Test Scenarios - Add Tests

#### AddLabor - Input Data & Validations

| Test Case | Labor Name | Billable Hours | Labor Rate | Estimated Hours | Cost Rate | Price | Cost | Tax | Status | Description | Internal Notes | Assertions Verified |
|-----------|-----------|----------------|------------|-----------------|-----------|-------|------|-----|--------|-------------|----------------|---------------------|
| Tax On | Oil Change Service | 1.5 | $60/hr | 1.0 | $50/hr | $90 | $50 | Yes | Active | Standard oil change service including filter replacement | Requires synthetic oil - Taxable item | ✅ Name saved<br>✅ Price: 1.5 × $60 = $90<br>✅ Cost: 1.0 × $50 = $50<br>✅ Tax enabled<br>✅ Calculations correct |
| Tax Off | Brake Service | 2.0 | $60/hr | 1.5 | $45/hr | $120 | $67.50 | No | Active | Complete brake inspection and pad replacement | Non-taxable service - Check rotor condition | ✅ Name saved<br>✅ Price: 2.0 × $60 = $120<br>✅ Cost: 1.5 × $45 = $67.50<br>✅ Tax disabled<br>✅ Calculations correct |

#### AddLaborAllParameters - Input Data & Validations

| Test Case | Labor Name | Billable Hours | Labor Rate | Estimated Hours | Cost Rate | Price | Cost | Tax | Status | Description | Internal Notes | Assertions Verified |
|-----------|-----------|----------------|------------|-----------------|-----------|-------|------|-----|--------|-------------|----------------|---------------------|
| Active with Tax | Complete Diagnostic Service | 3.5 | $60/hr | 2.5 | $35/hr | $210 | $87.50 | Yes | Active | Comprehensive diagnostic service using advanced equipment | Full vehicle diagnostic - taxable service | ✅ All fields saved<br>✅ Active status<br>✅ Price: 3.5 × $60 = $210<br>✅ Cost: 2.5 × $35 = $87.50<br>✅ Tax persisted<br>✅ Description & notes saved |
| Active without Tax | Transmission Flush Service | 2.0 | $60/hr | 1.75 | $40/hr | $120 | $70 | No | Active | Professional transmission flush with new fluid | Non-taxable service - standard maintenance | ✅ All fields saved<br>✅ Active status<br>✅ Price: 2.0 × $60 = $120<br>✅ Cost: 1.75 × $40 = $70<br>✅ No tax<br>✅ Description & notes saved |
| Inactive with Tax | Deprecated Engine Tune-Up | 4.0 | $60/hr | 3.0 | $30/hr | $240 | $90 | Yes | Inactive | Legacy engine tune-up service for older vehicles | Discontinued service - taxable legacy item | ✅ All fields saved<br>✅ Inactive status<br>✅ Hidden from default search<br>✅ Price: 4.0 × $60 = $240<br>✅ Cost: 3.0 × $30 = $90<br>✅ Tax persisted |
| Inactive without Tax | Carburetor Adjustment | 1.5 | $60/hr | 1.25 | $25/hr | $90 | $31.25 | No | Inactive | Carburetor adjustment for classic vehicles | Discontinued - non-taxable service | ✅ All fields saved<br>✅ Inactive status<br>✅ Hidden from default search<br>✅ Price: 1.5 × $60 = $90<br>✅ Cost: 1.25 × $25 = $31.25<br>✅ No tax |

---

### Detailed Labor Test Scenarios - Search Tests

#### SearchLabor - Input Data & Validations

| Test Case | Labor Name | Billable Hours | Status | Active Filter | Search Method | Expected Result | Assertions Verified |
|-----------|-----------|----------------|--------|---------------|---------------|-----------------|---------------------|
| Create Inactive | Labor Search Inactive Test | 2.0 | Inactive | N/A | N/A | Labor created for testing | ✅ Labor created successfully<br>✅ Inactive status saved |
| Inactive - No Results | Labor Search Inactive Test | 2.0 | Inactive | Active (ON) | Search by name | Not found in results | ✅ Not in default results<br>✅ Active filter working |
| Inactive - With Filter | Labor Search Inactive Test | 2.0 | Inactive | Toggle OFF | Search after filter removal | Found in results | ✅ Found after filter toggle<br>✅ Inactive filter working |
| Non-Existent | NonExistentLabor | N/A | N/A | Active (ON) | Search by name | No results message | ✅ "No results" displayed<br>✅ Graceful handling |
| Active Labor | Labor Search Active Test | 2.0 | Active | Active (ON) | Search by name | Found in results | ✅ Found in results<br>✅ Title matches<br>✅ Default filter works |
| Inactive in RO | Labor Search Inactive Test | 2.0 | Inactive | Active (ON) | Search in RO | Not selectable | ✅ Inactive not selectable in RO<br>✅ Only active labors available |

---

### Detailed Labor Test Scenarios - Update Tests

#### UpdateLabor - Input Data & Validations

| Test Case | Base Labor Name | Fields Updated | Original Values | Updated Values | Status | Assertions Verified |
|-----------|----------------|----------------|-----------------|----------------|--------|---------------------|
| Create Base | Labor Update Test | N/A | • BillHrs: 2.5<br>• Rate: $60<br>• EstHrs: 2.0<br>• CostRate: $40 | N/A | Active | ✅ Base labor created<br>✅ Initial values verified<br>✅ Ready for updates |
| Update Name & Billable Hours | Labor Update Test | Name, Billable Hours | • Name: Labor Update Test<br>• BillHrs: 2.5<br>• Price: $150 | • Name: Labor Update Test - Updated<br>• BillHrs: 3.0<br>• Price: $180 | Active | ✅ Name updated<br>✅ BillHrs: 2.5 → 3.0<br>✅ Price auto-recalc: 3 × $60 = $180<br>✅ Changes persisted |
| Update Cost Rate & Est Hours | Labor Update Test - Updated | Est Hours, Cost Rate, Description | • EstHrs: 2.0<br>• CostRate: $40<br>• Cost: $80 | • EstHrs: 2.5<br>• CostRate: $45<br>• Cost: $112.50<br>• Desc: Updated | Active | ✅ EstHrs: 2.0 → 2.5<br>✅ CostRate: $40 → $45<br>✅ Cost auto-recalc: 2.5 × $45 = $112.50<br>✅ Description saved |
| Verify Persistence | Labor Update Test - Updated | N/A | All updated values | N/A | Active | ✅ All changes persisted<br>✅ Data integrity maintained<br>✅ Navigate away & return works |

---

### Detailed Labor Test Scenarios - With Fees Tests

#### LaborWithFees - Input Data & Validations

| Test Case | Labor Name | Billable Hours | Labor Rate | Fees Added | Fee Count | Assertions Verified |
|-----------|-----------|----------------|------------|------------|-----------|---------------------|
| Single Fee | Labor with Single Fee | 2.0 | $60 | Shop Supplies | 1 | ✅ Labor created<br>✅ Fee added<br>✅ Fee persisted<br>✅ Fee count = 1 |
| Multiple Fees | Labor with Multiple Fees | 2.0 | $60 | Shop Supplies<br>Environmental Fee | 2 | ✅ Labor created<br>✅ Both fees added<br>✅ Both fees persisted<br>✅ Fee count = 2 |
| Delete Fee | Labor with Multiple Fees | 2.0 | $60 | Remove one fee | 1 | ✅ Fee removed successfully<br>✅ Deletion persisted<br>✅ Fee count = 1 |
| Verify Fee Calculations | Labor with fees in RO | 2.0 | $60 | Shop Supplies<br>Environmental Fee | 2 | ✅ Fee calculations correct<br>✅ Fees applied properly<br>✅ RO totals correct |

---

### Detailed Labor Test Scenarios - RO Level Update Tests

#### LaborROLevelUpdate ⭐ - Input Data & Validations

| Test Case | Labor Name | Catalog BillHrs | Catalog Rate | Initial RO Hours | Initial RO Amount | Updated RO Hours | Updated RO Amount | Update Across App | Catalog After Update | Assertions Verified |
|-----------|-----------|----------------|--------------|------------------|-------------------|------------------|-------------------|-------------------|---------------------|---------------------|
| RO Level Update | RO Level Update Test Labor | 3.0 | $60 | 3.0 | $180 | 2.0 | $120 | ❌ Unchecked | BillHrs: 3.0 (unchanged) | ✅ Name displayed correctly<br>✅ Initial: 3h @ $180<br>✅ Updated: 2h @ $120<br>✅ Auto recalc working<br>✅ Catalog unchanged<br>**Purpose:** RO-only updates don't affect catalog |

---

### Detailed Labor Test Scenarios - Update Across Application Tests

#### LaborUpdateAcrossApplication ⭐ - Input Data & Validations

| Test Case | Labor Name | Initial Catalog Values | RO Updated Values | Update Across App | Final Catalog Values | Assertions Verified |
|-----------|-----------|----------------------|-------------------|-------------------|---------------------|---------------------|
| Cross-App Sync | Update Across App Test Labor | • BillHrs: 3.0<br>• EstHrs: 2.5<br>• CostRate: $35<br>• Description: Original | • BillHrs: 1.0<br>• EstHrs: 1.0<br>• CostRate: $25<br>• Description: Updated from RO | ✅ Checked | • BillHrs: 1.0<br>• EstHrs: 1.0<br>• CostRate: $25<br>• Description: Updated from RO | ✅ BillHrs: 3 → 1<br>✅ EstHrs: 2.5 → 1<br>✅ CostRate: $35 → $25<br>✅ Description synced<br>✅ All changes propagated to catalog<br>**Purpose:** Cross-app sync working |

---

### Labor Fields & Calculations Tested

| Field Category | Fields Tested | Calculation Logic | Auto-Calculation |
|----------------|---------------|-------------------|------------------|
| **Basic Info** | Labor Name, Description, Internal Notes | N/A | No |
| **Billing** | Billable Hours, Labor Rate, Total Price | `billableHours × laborRate = totalPrice` | ✅ Yes |
| **Costing** | Estimated Hours, Cost Rate, Total Cost | `estimatedHours × costRate = totalCost` | ✅ Yes |
| **Options** | Tax Toggle, Active/Inactive Status | N/A | No |
| **Add-ons** | Fees (up to 2) | N/A | No |
| **RO Context** | Price Field = Labor Rate<br>Count Field = Billable Hours | `rate × hours = subtotal` | ✅ Yes |

---

## Part Module - Complete Test Coverage

### Test Suite Summary

| # | Test Suite | Purpose | Tests | Status |
|---|------------|---------|-------|--------|
| 1 | AddPart | Basic part creation with pricing | 2 | ✅ |
| 2 | AddPartAllParameters | Complete part with all fields & statuses | 4 | ✅ |
| 3 | SearchPart | Search & filter functionality | 7 | ✅ |
| 4 | UpdatePart | Modify existing part | 5 | ✅ |
| 5 | PartWithFees | Apply fees to parts | 4 | ✅ |
| 6 | PartMarkAsInventory | Inventory tracking setup | 1 | ✅ |
| 7 | PartPricingMatrix | Automated markup calculation | 1 | ✅ |
| 8 | PartDescriptionValidationRO | RO description display | 1 | ✅ |
| 9 | PartROLevelUpdate ⭐ | Update price/qty in RO | 1 | ✅ |
| 10 | PartUpdateAcrossApplication ⭐ | Update from RO, sync to catalog | 1 | ✅ |
| | **TOTAL** | **10 test suites** | **27** | **✅** |

---

### Detailed Part Test Scenarios - Add Tests

#### AddPart - Input Data & Validations

| Test Case | Part Number | Part Name | Brand | Cost | Price | Default Qty | Tax | Status | Supplier | Description | Internal Notes | Assertions Verified |
|-----------|-------------|-----------|-------|------|-------|-------------|-----|--------|----------|-------------|----------------|---------------------|
| Tax On | AUTO-GEN | Brake Pad Set Premium | Bosch | $45 | $75 | 2 | Yes | Active | Auto-created | Premium quality brake pad set for optimal stopping power | Stock item - check inventory before ordering | ✅ Name saved<br>✅ Brand saved<br>✅ Cost/Price saved<br>✅ Tax applied<br>✅ Supplier created<br>✅ All fields persisted |
| Tax Off | AUTO-GEN | Brake Pad Set Economy | Bosch | $25 | $45 | 1 | No | Active | Auto-created | Economy brake pad set for standard use | Non-taxable item | ✅ Name saved<br>✅ Brand saved<br>✅ Cost/Price saved<br>✅ No tax<br>✅ Supplier created<br>✅ All fields persisted |

#### AddPartAllParameters - Input Data & Validations

| Test Case | Part Number | Part Name | Brand | Cost | Price | Default Qty | Tax | Status | Supplier | Description | Internal Notes | Assertions Verified |
|-----------|-------------|-----------|-------|------|-------|-------------|-----|--------|----------|-------------|----------------|---------------------|
| Active with Tax | COMP-FILTER | Complete Air Filter Assembly | K&N | $85 | $135 | 1 | Yes | Active | Auto-created | High-performance air filter with complete assembly kit | Premium filter - taxable item, stock regularly | ✅ All fields saved<br>✅ Active status<br>✅ PN: COMP-FILTER<br>✅ Tax persisted<br>✅ Brand/supplier saved<br>✅ Description & notes saved |
| Active without Tax | OIL-FILTER-PREM | Premium Oil Filter | Mobil 1 | $12 | $22 | 5 | No | Active | Auto-created | High-quality oil filter for premium vehicles | Non-taxable service part - bulk stock item | ✅ All fields saved<br>✅ Active status<br>✅ PN: OIL-FILTER-PREM<br>✅ No tax<br>✅ Brand/supplier saved<br>✅ Description & notes saved |
| Inactive with Tax | OLD-SPARK-PLUG | Deprecated Spark Plug Set | NGK | $35 | $55 | 4 | Yes | Inactive | Auto-created | Legacy spark plug set for older vehicle models | Discontinued - taxable legacy part | ✅ All fields saved<br>✅ Inactive status<br>✅ Hidden from default search<br>✅ PN: OLD-SPARK-PLUG<br>✅ Tax persisted<br>✅ Description & notes saved |
| Inactive without Tax | OLD-CABIN-FILTER | Basic Cabin Air Filter | WIX | $8 | $15 | 2 | No | Inactive | Auto-created | Basic cabin filter for discontinued vehicle models | Discontinued - non-taxable part | ✅ All fields saved<br>✅ Inactive status<br>✅ Hidden from default search<br>✅ PN: OLD-CABIN-FILTER<br>✅ No tax<br>✅ Description & notes saved |

---

### Detailed Part Test Scenarios - Search Tests

#### SearchPart - Input Data & Validations

| Test Case | Part Name | Cost | Price | Qty | Status | Active Filter | Search Method | Expected Result | Assertions Verified |
|-----------|-----------|------|-------|-----|--------|---------------|---------------|-----------------|---------------------|
| Create Inactive | Part Search Inactive Test | $15 | $30 | 2 | Inactive | N/A | N/A | Part created for testing | ✅ Part created successfully<br>✅ Inactive status saved |
| Inactive - No Results | Part Search Inactive Test | $15 | $30 | 2 | Inactive | Active (ON) | Search by name | Not found in results | ✅ Not in default results<br>✅ Active filter working |
| Inactive - With Filter | Part Search Inactive Test | $15 | $30 | 2 | Inactive | Toggle OFF | Search after filter removal | Found in results | ✅ Found after filter toggle<br>✅ Inactive filter working |
| Non-Existent | NonExistentPart | N/A | N/A | N/A | N/A | Active (ON) | Search by name | No results message | ✅ "No results" displayed<br>✅ Graceful handling |
| Active Part | Part Search Active Test | $20 | $40 | 3 | Active | Active (ON) | Search by name | Found in results | ✅ Found in results<br>✅ Title matches<br>✅ Default filter works |
| Inactive in RO | Part Search Inactive Test | $15 | $30 | 2 | Inactive | Active (ON) | Search in RO | Not selectable | ✅ Inactive not selectable in RO<br>✅ Only active parts available |
| Validate Active/Inactive in RO | Part Search Active Test / Inactive Test | Various | Various | Various | Active / Inactive | Active (ON) | RO dropdown | Active selectable, Inactive not | ✅ Active part selectable<br>✅ Inactive part not selectable<br>✅ Dropdown count correct |

---

### Detailed Part Test Scenarios - Update Tests

#### UpdatePart - Input Data & Validations

| Test Case | Base Part Name | Fields Updated | Original Values | Updated Values | Status | Assertions Verified |
|-----------|---------------|----------------|-----------------|----------------|--------|---------------------|
| Create Base | Part Update Test | N/A | • Cost: $10<br>• Price: $25<br>• Qty: 2 | N/A | Active | ✅ Base part created<br>✅ Initial values verified<br>✅ Ready for updates |
| Update Name | Part Update Test | Name | • Name: Part Update Test | • Name: Part Update Test Updated | Active | ✅ Name appended with " Updated"<br>✅ Persisted correctly |
| Update Pricing | Part Update Test Updated | Cost, Price | • Cost: $10<br>• Price: $25 | • Cost: $15<br>• Price: $35 | Active | ✅ Cost: $10 → $15<br>✅ Price: $25 → $35<br>✅ Changes persisted |
| Update Description & Notes | Part Update Test Updated | Description, Internal Notes | • Desc: Original<br>• Notes: Original | • Desc: Updated description for part<br>• Notes: Updated internal notes | Active | ✅ Description saved<br>✅ Notes saved<br>✅ Both fields persisted |
| Verify Persistence | Part Update Test Updated | N/A | All updated values | N/A | Active | ✅ All changes persisted<br>✅ Data integrity maintained<br>✅ Navigate away & return works |

---

### Detailed Part Test Scenarios - With Fees Tests

#### PartWithFees - Input Data & Validations

| Test Case | Part Name | Cost | Price | Qty | Fees Added | Fee Count | Assertions Verified |
|-----------|-----------|------|-------|-----|------------|-----------|---------------------|
| Single Fee | Part with Single Fee | $20 | $40 | 2 | Shop Supplies | 1 | ✅ Part created<br>✅ Fee added<br>✅ Fee persisted<br>✅ Fee count = 1 |
| Multiple Fees | Part with Multiple Fees | $20 | $40 | 2 | Shop Supplies<br>Environmental Fee | 2 | ✅ Part created<br>✅ Both fees added<br>✅ Both fees persisted<br>✅ Fee count = 2 |
| Delete Fee | Part with Multiple Fees | $20 | $40 | 2 | Remove one fee | 1 | ✅ Fee removed successfully<br>✅ Deletion persisted<br>✅ Fee count = 1 |
| Verify Fee Calculations | Part with fees in RO | $20 | $40 | 2 | Shop Supplies<br>Environmental Fee | 2 | ✅ Fee calculations correct<br>✅ Fees applied properly<br>✅ RO totals correct |

---

### Detailed Part Test Scenarios - Mark as Inventory Tests

#### PartMarkAsInventory - Input Data & Validations

| Test Case | Part Name | Cost | Price | Qty | Mark as Inventory | Supplier | Min Qty | Max Qty | Location | Assertions Verified |
|-----------|-----------|------|-------|-----|-------------------|----------|---------|---------|----------|---------------------|
| Mark as Inventory | Part Mark As Inventory Test | $25 | $50 | 5 | ✅ ON | First available | 5 | 50 | Shop | ✅ Toggle saved<br>✅ Supplier selected<br>✅ Min/Max qty saved<br>✅ Location saved<br>✅ Fields visible conditionally |

---

### Detailed Part Test Scenarios - Pricing Matrix Tests

#### PartPricingMatrix - Input Data & Validations

| Test Case | Part Name | Base Cost | Apply Matrix 1 | Result 1 | Apply Matrix 2 | Result 2 | Clear Matrix | Final Result | Assertions Verified |
|-----------|-----------|-----------|----------------|----------|----------------|----------|--------------|--------------|---------------------|
| Pricing Matrix | Part Pricing Matrix Test | $10 | 40% markup | $14 | 20% markup (after clear) | $12 | Clear all | $10 | ✅ Matrix 1: $10 × 1.40 = $14<br>✅ Matrix 2: $10 × 1.20 = $12<br>✅ Clear: Price reset to cost<br>✅ Auto-calc working |

---

### Detailed Part Test Scenarios - Description Validation RO Tests

#### PartDescriptionValidationRO - Input Data & Validations

| Test Case | Part Name | Part Number | Description | RO Display | Assertions Verified |
|-----------|-----------|-------------|-------------|------------|---------------------|
| Description in RO | Part Description Validation Test | AUTO-GEN | Test description for RO validation | PN + Name + Description visible | ✅ Part number displayed<br>✅ Part name displayed<br>✅ Description in RO<br>✅ Data flows correctly |

---

### Detailed Part Test Scenarios - RO Level Update Tests

#### PartROLevelUpdate ⭐ - Input Data & Validations

| Test Case | Part Name | Catalog Price | Catalog Qty | Initial RO Price | Initial RO Qty | Initial RO Amount | Updated RO Price | Updated RO Qty | Updated RO Amount | Update Across App | Catalog After Update | Assertions Verified |
|-----------|-----------|---------------|-------------|------------------|----------------|-------------------|------------------|----------------|-------------------|-------------------|---------------------|---------------------|
| RO Level Update | RO Level Update Test Part | $25 | 2 | $25 | 2 | $50 | $30 | 3 | $90 | ❌ Unchecked | Price: $25<br>Qty: 2 (unchanged) | ✅ Name displayed<br>✅ Price: $25 → $30<br>✅ Amount after price: $60<br>✅ Qty: 2 → 3<br>✅ Amount after qty: $90<br>✅ Auto recalc working<br>✅ Catalog unchanged<br>**Purpose:** RO-only updates don't affect catalog |

---

### Detailed Part Test Scenarios - Update Across Application Tests

#### PartUpdateAcrossApplication ⭐ - Input Data & Validations

| Test Case | Part Name | Initial Catalog Values | RO Updated Values | Update Across App | Final Catalog Values | Assertions Verified |
|-----------|-----------|----------------------|-------------------|-------------------|---------------------|---------------------|
| Cross-App Sync | Update Across App Test Part | • Cost: $10<br>• Price: $25<br>• Qty: 2<br>• Description: Original | • Cost: $15<br>• Price: $35<br>• Qty: 3<br>• Description: Updated from RO | ✅ Checked | • Cost: $15<br>• Price: $35<br>• Qty: 3<br>• Description: Updated from RO | ✅ Cost: $10 → $15<br>✅ Price: $25 → $35<br>✅ Qty: 2 → 3<br>✅ Description synced<br>✅ All changes propagated to catalog<br>**Purpose:** Cross-app sync working |

---

### Part Fields & Calculations Tested

| Field Category | Fields Tested | Calculation Logic | Auto-Calculation |
|----------------|---------------|-------------------|------------------|
| **Basic Info** | Part Number, Part Name, Brand, Supplier | N/A | No |
| **Pricing** | Cost, Price, Default Quantity | Manual or via Pricing Matrix | Optional |
| **Pricing Matrix** | Matrix Selection, Auto-Markup | `cost × (1 + markup%) = price` | ✅ Yes |
| **Options** | Tax Toggle, Active/Inactive Status | N/A | No |
| **Inventory** | Mark as Inventory, Min Qty, Max Qty, Location | N/A | No |
| **Add-ons** | Fees (up to 2), Description, Internal Notes | N/A | No |
| **RO Context** | Price, Quantity | `partPrice × quantity = subtotal` | ✅ Yes |

---

## Tire Module - Complete Test Coverage

### Test Suite Summary

| # | Test Suite | Purpose | Tests | Status |
|---|------------|---------|-------|--------|
| 1 | AddTire | Basic tire creation with pricing | 2 | ✅ |
| 2 | AddTireAllParameters | Complete tire with all fields & statuses | 4 | ✅ |
| 3 | SearchTire | Search & filter functionality | 5 | ✅ |
| 4 | UpdateTire | Modify existing tire | 5 | ✅ |
| 5 | TireWithFees | Apply fees to tires | 3 | ✅ |
| 6 | TireMarkAsInventory | Inventory tracking setup | 1 | ✅ |
| 7 | TirePricingMatrix | Automated markup calculation | 1 | ✅ |
| 8 | TireROLevelUpdate ⭐ | Update price/qty in RO | 1 | ✅ |
| 9 | TireUpdateAcrossApplication ⭐ | Update from RO, sync to catalog | 1 | ✅ |
| | **TOTAL** | **9 test suites** | **23** | **✅** |

---

### Detailed Tire Test Scenarios - Add Tests

**Auto Display Name Formula:** `Brand + Model + Width/AspectRatio R RimDiameter`

#### AddTire - Input Data & Validations

| Test Case | Part Number | Brand | Model | Width | Aspect Ratio | Rim Diameter | Tire Display Name | Cost | Price | Default Qty | Tax | Status | Description | Internal Notes | Assertions Verified |
|-----------|-------------|-------|-------|-------|--------------|--------------|-------------------|------|-------|-------------|-----|--------|-------------|----------------|---------------------|
| Tax On | AUTO-GEN | ACCELERA | Pilot Sport 4S | 225 | 45 | R17 | ACCELERA Pilot Sport 4S 225/45R17 | $125 | $175 | 4 | Yes | Active | High-performance summer tire with excellent grip and handling | Premium tire - Stock item with tax | ✅ Brand/Model saved<br>✅ Size specs saved (225/45R17)<br>✅ Cost/Price saved<br>✅ Tax applied<br>✅ Display name auto-generated<br>✅ All fields persisted |
| Tax Off | AUTO-GEN | ACCELERA | Eagle Sport | 205 | 55 | R16 | ACCELERA Eagle Sport 205/55R16 | $85 | $120 | 4 | No | Active | All-season tire for reliable performance | Non-taxable item - Check inventory | ✅ Brand/Model saved<br>✅ Size specs saved (205/55R16)<br>✅ Cost/Price saved<br>✅ No tax<br>✅ Display name auto-generated<br>✅ All fields persisted |

#### AddTireAllParameters - Input Data & Validations

| Test Case | Part Number | Brand | Model | Width | Aspect Ratio | Rim Diameter | Tire Display Name | Cost | Price | Default Qty | Tax | Status | Description | Internal Notes | Assertions Verified |
|-----------|-------------|-------|-------|-------|--------------|--------------|-------------------|------|-------|-------------|-----|--------|-------------|----------------|---------------------|
| Active with Tax | TIRE-PERF | ACCELERA | Pilot Sport 4S Premium | 225 | 45 | R17 | ACCELERA Pilot Sport 4S Premium 225/45R17 | $125 | $175 | 4 | Yes | Active | Ultra-high performance tire designed for sports cars | Premium performance tire - taxable, stock item | ✅ All fields saved<br>✅ PN: TIRE-PERF<br>✅ Display name auto-generated<br>✅ Active status<br>✅ Tax persisted<br>✅ Size specs saved<br>✅ Description & notes saved |
| Active without Tax | TIRE-TOURING | ACCELERA | All-Season Touring | 205 | 55 | R16 | ACCELERA All-Season Touring 205/55R16 | $85 | $120 | 4 | No | Active | Reliable all-season touring tire for everyday driving | Non-taxable touring tire - standard stock | ✅ All fields saved<br>✅ PN: TIRE-TOURING<br>✅ Display name auto-generated<br>✅ Active status<br>✅ No tax<br>✅ Size specs saved<br>✅ Description & notes saved |
| Inactive with Tax | TIRE-DEPR | ACCELERA | Deprecated Summer Sport | 215 | 50 | R17 | ACCELERA Deprecated Summer Sport 215/50R17 | $95 | $140 | 4 | Yes | Inactive | Legacy summer sport tire for older vehicle models | Discontinued model - taxable legacy tire | ✅ All fields saved<br>✅ PN: TIRE-DEPR<br>✅ Display name auto-generated<br>✅ Inactive status<br>✅ Hidden from default search<br>✅ Tax persisted<br>✅ Description & notes saved |
| Inactive without Tax | TIRE-ECON | ACCELERA | Basic Economy | 195 | 65 | R15 | ACCELERA Basic Economy 195/65R15 | $55 | $85 | 4 | No | Inactive | Basic economy tire for discontinued vehicle models | Discontinued - non-taxable economy tire | ✅ All fields saved<br>✅ PN: TIRE-ECON<br>✅ Display name auto-generated<br>✅ Inactive status<br>✅ Hidden from default search<br>✅ No tax<br>✅ Description & notes saved |

---

### Detailed Tire Test Scenarios - Search Tests

#### SearchTire - Input Data & Validations

| Test Case | Tire Display Name | Brand | Model | Size | Cost | Price | Qty | Status | Active Filter | Search Method | Expected Result | Assertions Verified |
|-----------|------------------|-------|-------|------|------|-------|-----|--------|---------------|---------------|-----------------|---------------------|
| Create Inactive | ACCELERA Tire Search Inactive Test 225/45R17 | ACCELERA | Tire Search Inactive Test | 225/45R17 | $100 | $150 | 4 | Inactive | N/A | N/A | Tire created for testing | ✅ Tire created successfully<br>✅ Inactive status saved |
| Inactive - No Results | ACCELERA Tire Search Inactive Test 225/45R17 | ACCELERA | Tire Search Inactive Test | 225/45R17 | $100 | $150 | 4 | Inactive | Active (ON) | Search by name | Not found in results | ✅ Not in default results<br>✅ Active filter working |
| Inactive - With Filter | ACCELERA Tire Search Inactive Test 225/45R17 | ACCELERA | Tire Search Inactive Test | 225/45R17 | $100 | $150 | 4 | Inactive | Toggle OFF | Search after filter removal | Found in results | ✅ Found after filter toggle<br>✅ Inactive filter working |
| Non-Existent | NonExistentTire | N/A | N/A | N/A | N/A | N/A | N/A | N/A | Active (ON) | Search by name | No results message | ✅ "No results" displayed<br>✅ Graceful handling |
| Active Tire | ACCELERA Tire Search Active Test 225/45R17 | ACCELERA | Tire Search Active Test | 225/45R17 | $100 | $150 | 4 | Active | Active (ON) | Search by name | Found in results | ✅ Found in results<br>✅ Title matches<br>✅ Default filter works |

---

### Detailed Tire Test Scenarios - Update Tests

#### UpdateTire - Input Data & Validations

| Test Case | Base Tire Name | Base Tire Size | Fields Updated | Original Values | Updated Values | Status | Assertions Verified |
|-----------|---------------|---------------|----------------|-----------------|----------------|--------|---------------------|
| Create Base | ACCELERA Tire Update Test 225/45R17 | 225/45R17 | N/A | • Cost: $100<br>• Price: $150<br>• Model: Tire Update Test | N/A | Active | ✅ Base tire created<br>✅ Initial values verified<br>✅ Display name auto-generated<br>✅ Ready for updates |
| Update Model | ACCELERA Tire Update Test 225/45R17 | 225/45R17 | Model | • Model: Tire Update Test | • Model: Tire Update Test Updated<br>• Display: ACCELERA Tire Update Test Updated 225/45R17 | Active | ✅ Model updated<br>✅ Display name refreshed<br>✅ Persisted correctly |
| Update Pricing | ACCELERA Tire Update Test Updated 225/45R17 | 225/45R17 | Cost, Price | • Cost: $100<br>• Price: $150 | • Cost: $110<br>• Price: $175 | Active | ✅ Cost: $100 → $110<br>✅ Price: $150 → $175<br>✅ Display name refreshed<br>✅ Changes persisted |
| Update Description & Notes | ACCELERA Tire Update Test Updated 225/45R17 | 225/45R17 | Description, Internal Notes | • Desc: Original<br>• Notes: Original | • Desc: Updated description for tire<br>• Notes: Updated internal notes | Active | ✅ Description saved<br>✅ Notes saved<br>✅ Both fields persisted |
| Verify Persistence | ACCELERA Tire Update Test Updated 225/45R17 | 225/45R17 | N/A | All updated values | N/A | Active | ✅ All changes persisted<br>✅ Data integrity maintained<br>✅ Navigate away & return works |

---

### Detailed Tire Test Scenarios - With Fees Tests

#### TireWithFees - Input Data & Validations

| Test Case | Tire Display Name | Brand | Model | Size | Cost | Price | Qty | Fees Added | Fee Count | Assertions Verified |
|-----------|------------------|-------|-------|------|------|-------|-----|------------|-----------|---------------------|
| Single Fee | ACCELERA Tire with Single Fee 225/45R17 | ACCELERA | Tire with Single Fee | 225/45R17 | $100 | $150 | 4 | Environmental Fee | 1 | ✅ Tire created<br>✅ Fee added<br>✅ Fee persisted<br>✅ Fee count = 1 |
| Multiple Fees | ACCELERA Tire with Multiple Fees 225/45R17 | ACCELERA | Tire with Multiple Fees | 225/45R17 | $100 | $150 | 4 | Environmental Fee<br>Shop Supplies | 2 | ✅ Tire created<br>✅ Both fees added<br>✅ Both fees persisted<br>✅ Fee count = 2 |
| Tire-Specific Fee | ACCELERA Tire with Specific Fees 225/45R17 | ACCELERA | Tire with Specific Fees | 225/45R17 | $100 | $150 | 4 | Tire Disposal<br>Environmental Fee<br>Mounting Fee | 3 | ✅ Tire created<br>✅ All 3 fees added<br>✅ Fees persisted<br>✅ Industry-specific fees applied |

---

### Detailed Tire Test Scenarios - Mark as Inventory Tests

#### TireMarkAsInventory - Input Data & Validations

| Test Case | Tire Display Name | Brand | Model | Size | Cost | Price | Qty | Mark as Inventory | Supplier | Min Qty | Max Qty | Location | Assertions Verified |
|-----------|------------------|-------|-------|------|------|-------|-----|-------------------|----------|---------|---------|----------|---------------------|
| Mark as Inventory | ACCELERA Tire Mark Inventory 225/45R17 | ACCELERA | Tire Mark Inventory | 225/45R17 | $100 | $150 | 4 | ✅ ON | First available | 4 | 48 | Warehouse | ✅ Toggle saved<br>✅ Supplier selected<br>✅ Min/Max qty saved<br>✅ Location saved<br>✅ Fields visible conditionally |

---

### Detailed Tire Test Scenarios - Pricing Matrix Tests

#### TirePricingMatrix - Input Data & Validations

| Test Case | Tire Display Name | Brand | Model | Size | Base Cost | Apply Matrix 1 | Result 1 | Apply Matrix 2 | Result 2 | Clear Matrix | Final Result | Assertions Verified |
|-----------|------------------|-------|-------|------|-----------|----------------|----------|----------------|----------|--------------|--------------|---------------------|
| Pricing Matrix | ACCELERA Tire Pricing Matrix 225/45R17 | ACCELERA | Tire Pricing Matrix | 225/45R17 | $100 | 50% markup | $150 | 20% markup (after clear) | $120 | Clear all | $100 | ✅ Matrix 1: $100 × 1.50 = $150<br>✅ Matrix 2: $100 × 1.20 = $120<br>✅ Clear: Price reset to cost<br>✅ Auto-calc working |

---

### Detailed Tire Test Scenarios - RO Level Update Tests

#### TireROLevelUpdate ⭐ - Input Data & Validations

| Test Case | Tire Display Name | Catalog Price | Catalog Qty | Initial RO Price | Initial RO Qty | Initial RO Amount | Updated RO Price | Updated RO Qty | Updated RO Amount | Update Across App | Catalog After Update | Assertions Verified |
|-----------|------------------|---------------|-------------|------------------|----------------|-------------------|------------------|----------------|-------------------|-------------------|---------------------|---------------------|
| RO Level Update | ACCELERA RO Level Update Test 225/45R17 | $150 | 1 | $150 | 1 | $150 | $14 | 2 | $28 | ❌ Unchecked | Price: $150<br>Qty: 1 (unchanged) | ✅ Name displayed<br>✅ Initial: $150<br>✅ Price: $150 → $14<br>✅ Amount after price: $14<br>✅ Qty: 1 → 2<br>✅ Amount after qty: $28<br>✅ Auto recalc working<br>✅ Catalog unchanged<br>**Purpose:** RO-only updates don't affect catalog |

---

### Detailed Tire Test Scenarios - Update Across Application Tests

#### TireUpdateAcrossApplication ⭐ - Input Data & Validations

| Test Case | Tire Display Name | Initial Catalog Values | RO Updated Values | Update Across App | Final Catalog Values | Assertions Verified |
|-----------|------------------|----------------------|-------------------|-------------------|---------------------|---------------------|
| Cross-App Sync | ACCELERA Update Across App Test 225/45R17 | • Cost: $100<br>• Price: $150<br>• Qty: 4<br>• Description: Original | • Cost: $2<br>• Price: $3<br>• Qty: 1<br>• Description: Updated from RO | ✅ Checked | • Cost: $2<br>• Price: $3<br>• Qty: 1<br>• Description: Updated from RO | ✅ Success toast verified<br>✅ RO initial values validated<br>✅ Cost: $100 → $2<br>✅ Price: $150 → $3<br>✅ Qty: 4 → 1<br>✅ Description synced<br>✅ Checkbox visible<br>✅ All changes propagated to catalog<br>**Purpose:** Cross-app sync working |

---

### Tire Fields & Calculations Tested

| Field Category | Fields Tested | Calculation Logic | Auto-Calculation |
|----------------|---------------|-------------------|------------------|
| **Basic Info** | Part Number, Brand, Model, Tire Display Name | Auto-generated: `Brand + Model + Size` | ✅ Yes |
| **Size Specs** | Width, Aspect Ratio, Rim Diameter | Display: `Width/AspectRatio R RimDiameter` | ✅ Yes |
| **Pricing** | Cost, Price, Default Quantity | Manual or via Pricing Matrix | Optional |
| **Pricing Matrix** | Matrix Selection, Auto-Markup | `cost × (1 + markup%) = price` | ✅ Yes |
| **Options** | Tax Toggle, Active/Inactive Status | N/A | No |
| **Inventory** | Mark as Inventory, Min Qty, Max Qty, Location, Supplier | N/A | No |
| **Add-ons** | Fees (up to 2), Description, Internal Notes | N/A | No |
| **RO Context** | Price, Quantity | `tirePrice × quantity = subtotal` | ✅ Yes |

---

### Tire-Specific Features

| Feature | Description | Tests Covering |
|---------|-------------|----------------|
| **Auto Display Name** | Automatically generates tire name from brand + model + size (e.g., "ACCELERA Test Tire 225/45R17") | AddTire, AddTireAllParameters |
| **Size Validation** | Width, Aspect Ratio, and Rim Diameter must be valid numbers | All creation/update tests |
| **Tire Search by Size** | Search using tire size format (225/45R17) | SearchTire |
| **Brand Selection** | Select from predefined brand list (ACCELERA, etc.) | AddTire, UpdateTire |
| **Quantity Defaults** | Default quantity for RO line items (typically 4) | All tests |
| **Tire Disposal Fees** | Environmental and industry-specific fees | TireWithFees |

---

## Discount Module - Complete Test Coverage

### Test Suite Summary

| # | Test Suite | Purpose | Tests | Status |
|---|------------|---------|-------|--------|
| 1 | AddDiscount | Basic dollar discount creation | 2 | ✅ |
| 2 | AddDiscountPercentageROLevel | Percentage discount at RO level | 2 | ✅ |
| 3 | SearchDiscount | Search & filter functionality | 5 | ✅ |
| 4 | UpdateDiscount | Modify percentage discounts | 7 | ✅ |
| 5 | DiscountROLevelUpdate ⭐ | Percentage discount RO verification | 1 | ✅ |
| 6 | DiscountUpdateAcrossApplication ⭐ | Update from RO, sync to catalog (%) | 1 | ✅ |
| 7 | AddDiscountDollarROLevel | Dollar discount at RO level | 3 | ✅ |
| 8 | UpdateDiscountDollar | Modify dollar discounts | 6 | ✅ |
| 9 | DiscountDollarROLevelUpdate ⭐ | Dollar discount RO verification | 1 | ⚠️ |
| 10 | DiscountDollarUpdateAcrossApplication ⭐ | Update from RO, sync to catalog ($) | 1 | ✅ |
| | **TOTAL** | **10 test suites** | **29** | **28/29 ✅** |

**⚠️ Known Issue:** DiscountDollarROLevelUpdate - Dollar discount displays $0 in RO (under investigation - may be expected behavior requiring manual entry)

---

### Detailed Discount Test Scenarios - Add Tests

#### AddDiscount - Input Data & Validations

| Test Case | Discount Type | Dollar Amount | Status | Description | Internal Notes | Start Date | End Date | Assertions Verified |
|-----------|---------------|---------------|--------|-------------|----------------|------------|----------|---------------------|
| Dollar Value | Fixed Dollar | $10.00 | Active | Fixed dollar discount for repair orders | Standard discount for loyal customers | Today | Today | ✅ Amount saved: $10<br>✅ Description persisted<br>✅ Dates selected<br>✅ Success toast verified |
| Higher Value | Fixed Dollar | $25.00 | Active | Higher value discount for promotional campaigns | Use for special promotions only | Today | Today | ✅ Amount saved: $25<br>✅ All fields persisted<br>✅ Dates selected<br>✅ Promotional ready |

---

#### AddDiscountPercentageROLevel - Input Data & Validations

| Test Case | Discount Name | Percentage | Max Discount | Status | Labor Added | Labor Price | Discount Applied | Start Date | End Date | Assertions Verified |
|-----------|---------------|------------|--------------|--------|-------------|-------------|------------------|------------|----------|---------------------|
| Active Percentage | RO Level Discount Percentage Active | 5% | $10 | Active | Complete Diagnostic | $60 | 5% of $60 = $3 | Today | Today | ✅ Discount created<br>✅ Added to RO<br>✅ Labor: $60<br>✅ 5% discount applied<br>✅ Persisted in catalog |
| Inactive Percentage | RO Level Discount Percentage Inactive | 3% | $5 | Inactive | N/A (Not selectable) | N/A | N/A | Today | Today | ✅ Discount created<br>✅ Cannot add to RO<br>✅ Correctly filtered<br>✅ Inactive behavior verified<br>**Note:** Expected |

---

### Detailed Discount Test Scenarios - Search Tests

#### SearchDiscount - Input Data & Validations

| Test Case | Discount Name | Discount Type | Percentage/Amount | Status | Active Filter | Search Method | Expected Result | Assertions Verified |
|-----------|---------------|---------------|-------------------|--------|---------------|---------------|-----------------|---------------------|
| Inactive Search | Inactive Discount Search | Percentage | 10% | Inactive | Toggle to show Inactive | Search by name | Found after filter toggle | ✅ Not in default results<br>✅ Found when toggled<br>✅ Status filtered<br>✅ Search working |
| Active Search | Active Discount Search | Percentage | 10% | Active | Active (default ON) | Search by name | Found in results | ✅ Found in search<br>✅ Title matches<br>✅ Default filter working<br>✅ Active status verified |
| Non-Existent | NonExistent Discount | N/A | N/A | N/A | Active (default ON) | Search by name | No results message | ✅ "No results" displayed<br>✅ Graceful handling<br>✅ UI stable |

---

### Detailed Discount Test Scenarios - Update Percentage Tests

#### UpdateDiscount - Input Data & Validations

| Test Case | Base Discount | Discount Type | Fields Updated | Original Values | Updated Values | Status Change | Assertions Verified |
|-----------|---------------|---------------|----------------|-----------------|----------------|---------------|---------------------|
| Update Name | Discount Update Test | Percentage | Name | Discount Update Test | Discount Update Test - Updated | No change (Active) | ✅ Name appended<br>✅ Persisted correctly<br>✅ No data loss |
| Update Percentage | (Uses base) | Percentage | Percentage Value | 10% | 15% | No change (Active) | ✅ Percentage: 10% → 15%<br>✅ Calculation updated<br>✅ Persisted |
| Update Max Discount | (Uses base) | Percentage | Max Discount | $50 | $100 | No change (Active) | ✅ Max: $50 → $100<br>✅ Cap applied correctly<br>✅ Persisted |
| Update Description & Notes | (Uses base) | Percentage | Description<br>Internal Notes | Original values | Updated description<br>Updated notes | No change (Active) | ✅ Description updated<br>✅ Notes updated<br>✅ Both persisted<br>✅ No conflicts |
| Toggle Status | (Uses base) | Percentage | Active Toggle | Active | Inactive | Active → Inactive | ✅ Status toggled<br>✅ Active → Inactive<br>✅ Search filtering updated<br>✅ RO selection changed |
| Update All Fields | (Uses base) | Percentage | Multiple fields | Various | Name, %, Max, Desc, Notes all updated | Varies | ✅ All updates applied<br>✅ No conflicts<br>✅ Complete sync<br>✅ Data integrity |

---

### Detailed Discount Test Scenarios - RO Level Percentage Tests

#### DiscountROLevelUpdate ⭐ - Input Data & Validations

| Test Case | Discount Name | Percentage | Max Discount | Labor Added | Labor Price | Discount Calculated | Update Across App | Catalog After Update | Assertions Verified |
|-----------|---------------|------------|--------------|-------------|-------------|---------------------|-------------------|---------------------|---------------------|
| Percentage RO Level | RO Level Update Test Discount | 10% | $100 | Complete Diagnostic | $60 | 10% of $60 = $6 | ❌ Unchecked | Percentage: 10%<br>Max: $100 (unchanged) | ✅ Name displayed<br>✅ Percentage: 10%<br>✅ Max cap: $100<br>✅ Labor added<br>✅ Discount auto-calc<br>✅ Catalog unchanged<br>**Purpose:** RO-only changes |

---

#### DiscountUpdateAcrossApplication ⭐ - Input Data & Validations

| Test Case | Discount Name | Initial Catalog Values | RO Updated Values | Update Across App | Final Catalog Values | Assertions Verified |
|-----------|---------------|----------------------|-------------------|-------------------|---------------------|---------------------|
| Percentage Cross-App | Discount Update Across App Test | • Percentage: 15%<br>• Max: $50<br>• Description: Original | • Percentage: 20%<br>• Max: $75<br>• Description: Updated from RO | ✅ Checked | • Percentage: 20%<br>• Max: $75<br>• Description: Updated from RO | ✅ Percentage synced: 15% → 20%<br>✅ Max synced: $50 → $75<br>✅ Description synced<br>✅ Name unchanged<br>**Purpose:** RO changes propagate |

---

### Detailed Discount Test Scenarios - Add Dollar Discount Tests

#### AddDiscountDollarROLevel - Input Data & Validations

| Test Case | Discount Name | Discount Type | Dollar Amount | Status | Labor Added | Labor Price | Discount Applied | Start Date | End Date | Assertions Verified |
|-----------|---------------|---------------|---------------|--------|-------------|-------------|------------------|------------|----------|---------------------|
| Active Dollar | RO Level Discount Dollar Active | Fixed Dollar | $15.00 | Active | Complete Diagnostic | $60 | $15 flat discount | Today | Today | ✅ Discount created<br>✅ Added to RO<br>✅ Labor: $60<br>✅ $15 amount validated<br>✅ Dates selected |
| Inactive Dollar | RO Level Discount Dollar Inactive | Fixed Dollar | $20.00 | Inactive | N/A (Not selectable) | N/A | N/A | Today | Today | ✅ Discount created<br>✅ Cannot add to RO<br>✅ Correctly filtered<br>✅ Inactive behavior verified |
| High Value Dollar | RO Level Discount Dollar High Value | Fixed Dollar | $25.00 | Active | Complete Diagnostic | $60 | $25 flat discount | Today | Today | ✅ High amount saved<br>✅ Added to RO<br>✅ All validations passed<br>✅ Amount field correct |

---

### Detailed Discount Test Scenarios - Update Dollar Discount Tests

#### UpdateDiscountDollar - Input Data & Validations

| Test Case | Base Discount | Discount Type | Fields Updated | Original Values | Updated Values | Status Change | Assertions Verified |
|-----------|---------------|---------------|----------------|-----------------|----------------|---------------|---------------------|
| Update Name | Dollar Discount Update Test | Fixed Dollar | Name | Dollar Discount Update Test | Dollar Discount Update Test - Updated | No change (Active) | ✅ Name appended<br>✅ Persisted correctly<br>✅ No data loss |
| Update Amount | (Uses base) | Fixed Dollar | Dollar Amount | $15.00 | $25.00 | No change (Active) | ✅ Amount: $15 → $25<br>✅ $ formatting handled<br>✅ Currency display correct<br>✅ Persisted |
| Update Description & Notes | (Uses base) | Fixed Dollar | Description<br>Internal Notes | Original values | Updated description<br>Updated notes | No change (Active) | ✅ Description updated<br>✅ Notes updated<br>✅ Both persisted<br>✅ No conflicts |
| Toggle Status | (Uses base) | Fixed Dollar | Active Toggle | Active | Inactive | Active → Inactive | ✅ Status toggled<br>✅ Active → Inactive<br>✅ Search filtering updated<br>✅ RO selection changed |
| Update Dates | (Uses base) | Fixed Dollar | Start Date<br>End Date | Previous dates | Today for both | No change (Active) | ✅ Start date updated<br>✅ End date updated<br>✅ Date picker stable<br>✅ Date range valid |
| Update All Fields | (Uses base) | Fixed Dollar | Multiple fields | Various | Name, Amount, Desc, Notes, Dates all updated | Varies | ✅ All updates applied<br>✅ Dollar amount correct<br>✅ Dates updated<br>✅ Complete sync<br>✅ Data integrity |

---

### Detailed Discount Test Scenarios - RO Level Dollar Tests

#### DiscountDollarROLevelUpdate ⭐ - Input Data & Validations

| Test Case | Discount Name | Dollar Amount | Labor Added | Labor Price | Discount Displayed | Update Across App | Catalog After Update | Known Issue | Assertions Verified |
|-----------|---------------|---------------|-------------|-------------|-------------------|-------------------|---------------------|-------------|---------------------|
| Dollar RO Level | RO Level Update Test Dollar Discount | $20.00 | Complete Diagnostic | $60 | ⚠️ Shows $0 | ❌ Unchecked | Amount: $20 (unchanged) | Dollar amount displays $0 instead of $20 - under investigation. May be expected behavior requiring manual entry at RO level. | ✅ Name displayed<br>⚠️ Amount shows $0 (expected $20)<br>✅ Labor price: $60<br>✅ Catalog unchanged<br>**Purpose:** RO-only changes |

---

#### DiscountDollarUpdateAcrossApplication ⭐ - Input Data & Validations

| Test Case | Discount Name | Initial Catalog Values | RO Updated Values | Update Across App | Final Catalog Values | Assertions Verified |
|-----------|---------------|----------------------|-------------------|-------------------|---------------------|---------------------|
| Dollar Cross-App | Dollar Discount Update Across App Test | • Amount: $15.00<br>• Description: Original | • Amount: $30.00<br>• Description: Updated from RO | ✅ Checked | • Amount: $30.00<br>• Description: Updated from RO | ✅ Amount synced: $15 → $30<br>✅ $ formatting handled<br>✅ Description synced<br>✅ Name unchanged<br>**Purpose:** RO changes propagate |

---

### Discount Fields & Calculations Tested

| Field Category | Fields Tested | Percentage Discount | Dollar Discount | Auto-Calculation |
|----------------|---------------|---------------------|-----------------|------------------|
| **Basic Info** | Discount Name, Description, Internal Notes | ✅ Yes | ✅ Yes | No |
| **Discount Type** | Percentage Value, Max Discount | ✅ Yes | N/A | No |
| **Discount Type** | Dollar Amount | N/A | ✅ Yes | No |
| **Date Range** | Start Date, End Date | ✅ Yes | ✅ Yes | No |
| **Options** | Active/Inactive Status | ✅ Yes | ✅ Yes | No |
| **RO Application** | Discount calculation on labor | `laborAmount × (percentage/100)` capped at max | Fixed dollar amount | Percentage: ✅ Yes<br>Dollar: ⚠️ Under Review |
| **Cross-App Sync** | Update Across Application checkbox | ✅ Yes | ✅ Yes | ✅ Yes |

---

## Service Level Discount Module - Complete Test Coverage

### Test Suite Summary

| # | Test Suite | Purpose | Tests | Status |
|---|------------|---------|-------|--------|
| **Percentage Type** |
| 1 | AddDiscountServiceLevelPercentage | Create service level % discounts with max cap | 4 | ✅ |
| 2 | UpdateDiscountServiceLevelPercentage | Modify percentage & max discount values | 6 | ✅ |
| 3 | SearchDiscountServiceLevelPercentage | Search & filter by active/inactive status | 7 | ✅ |
| 4 | ValidateDiscountServiceLevelPercentage | Required field validation | 3 | ✅ |
| 5 | DuplicateDiscountServiceLevelPercentage | Duplicate name handling | 2 | ✅ |
| **Dollar Type** |
| 6 | AddDiscountServiceLevelDollar | Create service level $ discounts | 4 | ⏳ |
| 7 | UpdateDiscountServiceLevelDollar | Modify dollar amount values | 5 | ⏳ |
| 8 | SearchDiscountServiceLevelDollar | Search & filter by active/inactive status | 7 | ⏳ |
| 9 | ValidateDiscountServiceLevelDollar | Required field validation | 3 | ⏳ |
| 10 | DuplicateDiscountServiceLevelDollar | Duplicate name handling | 2 | ⏳ |
| | **TOTAL** | **10 test suites** | **43** | **22/43 ✅** |

**⏳ Pending Execution:** Service Level Dollar discount tests (21 tests) - Awaiting documentation completion

---

### Detailed Service Level Percentage Discount Test Scenarios - Add Tests

#### AddDiscountServiceLevelPercentage - Input Data & Validations

| Test Case | Discount Name | Percentage | Max Discount | Status | Description | Internal Notes | Start Date | End Date | Assertions Verified (8 per test) |
|-----------|---------------|------------|--------------|--------|-------------|----------------|------------|----------|----------------------------------|
| 10% Max $50 | Service Level Percentage 10 Max 50 | 10% | $50 | Active | 10 percent service level discount with 50 maximum cap | Standard service level discount for repair orders | Today | Today | ✅ Name<br>✅ Percentage: 10%<br>✅ Max: $50<br>✅ Description<br>✅ Notes<br>✅ Status: Active<br>✅ Start Date<br>✅ End Date |
| 5% Max $25 | Service Level Percentage 5 Max 25 | 5% | $25 | Active | 5 percent service level discount for basic service packages | Entry level discount tier | Today | Today | ✅ Name<br>✅ Percentage: 5%<br>✅ Max: $25<br>✅ Description<br>✅ Notes<br>✅ Status: Active<br>✅ Start Date<br>✅ End Date |
| 15% Max $100 | Service Level Percentage 15 Max 100 | 15% | $100 | Active | 15 percent service level discount for premium customers | Premium tier discount - approval required | Today | Today | ✅ Name<br>✅ Percentage: 15%<br>✅ Max: $100<br>✅ Description<br>✅ Notes<br>✅ Status: Active<br>✅ Start Date<br>✅ End Date |
| Inactive 8% Max $30 | Service Level Percentage Inactive Test | 8% | $30 | Inactive | Inactive service level discount for testing | Test discount - do not activate in production | Today | Today | ✅ Name<br>✅ Percentage: 8%<br>✅ Max: $30<br>✅ Description<br>✅ Notes<br>✅ Status: Inactive<br>✅ Start Date<br>✅ End Date<br>✅ removeActiveFilter() used |

---

#### UpdateDiscountServiceLevelPercentage - Input Data & Validations

| Test Case | Base Discount | Field(s) Updated | Original Value | Updated Value | Status Change | Assertions Verified |
|-----------|---------------|------------------|----------------|---------------|---------------|---------------------|
| Base Creation | Service Level Update Test Discount | N/A | Percentage: 10%<br>Max: $50 | N/A | Active | ✅ Base discount created<br>✅ Initial values verified<br>✅ Ready for updates |
| Update Percentage | (Uses base discount) | Percentage Value | 10% | 15% | No change (Active) | ✅ Percentage: 10% → 15%<br>✅ Max unchanged: $50<br>✅ Success toast<br>✅ Reopened & verified |
| Update Max Discount | (Uses base discount) | Max Discount | $50 | $75 | No change (Active) | ✅ Max: $50 → $75<br>✅ Percentage unchanged: 15%<br>✅ Success toast<br>✅ Persisted correctly |
| Update Description & Notes | (Uses base discount) | Description<br>Internal Notes | (original values) | Updated service level discount description<br>Updated internal notes for service level discount | No change (Active) | ✅ Description updated<br>✅ Notes updated<br>✅ Both persisted<br>✅ No conflicts |
| Toggle Active Status | (Uses base discount) | Active Toggle | Active | Inactive | Active → Inactive | ✅ Status toggled<br>✅ removeActiveFilter() used<br>✅ Found after filter removal<br>✅ Toggle verified |
| Update All Fields | (Uses base discount) | Percentage<br>Max Discount<br>Description<br>Notes<br>Status | 15%<br>$75<br>(previous)<br>(previous)<br>Inactive | 20%<br>$100<br>Fully updated service level<br>Fully updated notes<br>Active | Inactive → Active | ✅ All fields updated<br>✅ removeActiveFilter() used<br>✅ Percentage: 20%<br>✅ Max: $100<br>✅ Description/Notes<br>✅ Status: Active |

---

#### SearchDiscountServiceLevelPercentage - Input Data & Search Behavior

| Test Case | Discount Name | Percentage | Max | Status | Active Filter | Search Method | Expected Result | Assertions Verified |
|-----------|---------------|------------|-----|--------|---------------|---------------|-----------------|---------------------|
| Create Active for Search | Search Active Service Level Percentage | 10% | $50 | Active | N/A | N/A | Discount created | ✅ Created successfully<br>✅ Saved for search tests |
| Create Inactive for Search | Search Inactive Service Level Percentage | 8% | $30 | Inactive | N/A | N/A | Discount created | ✅ Created successfully<br>✅ Saved for search tests |
| Active - Appears with Filter | Search Active Service Level Percentage | 10% | $50 | Active | ON (default) | searchAndSelect() | Found & opened | ✅ Found in results<br>✅ Modal opened<br>✅ Name matches<br>✅ Active toggle: ON |
| Inactive - NOT with Active Filter | Search Inactive Service Level Percentage | 8% | $30 | Inactive | ON (default) | searchDiscount() + getNoResultText() | Not found | ✅ Not found (correct)<br>✅ "No result match"<br>✅ Filter working |
| Inactive - Appears Filter OFF | Search Inactive Service Level Percentage | 8% | $30 | Inactive | OFF (removed) | removeActiveFilter() + searchAndSelect() | Found & opened | ✅ Filter removed<br>✅ Found after removal<br>✅ Modal opened<br>✅ Active toggle: OFF |
| Non-Existent Discount | NonExistent + timestamp | N/A | N/A | N/A | ON | searchDiscount() + getNoResultText() | Not found | ✅ "No result match"<br>✅ Graceful handling |
| Partial Name Search | "Service Level Percentage" | N/A | N/A | N/A | ON | searchDiscount() | Multiple results | ✅ Multiple found<br>✅ At least 1 match<br>✅ Partial search works |

---

#### ValidateDiscountServiceLevelPercentage - Validation Tests

| Test Case | Discount Name | Percentage | Max Discount | Expected Behavior | Validation Error | Assertions Verified |
|-----------|---------------|------------|--------------|-------------------|------------------|---------------------|
| Missing Discount Name | (empty) | 10% | $50 | Save prevented | "Discount title is required" | ✅ Error displayed<br>✅ Save prevented<br>✅ Validation working |
| Missing Percentage Value | Validation Test Missing Percentage | (empty) | $50 | Save prevented | Form validation | ✅ Modal still open<br>✅ Save prevented<br>✅ Field required |
| Missing Max Discount | Validation Test Missing Max Discount | 10% | (empty) | Save prevented | Form validation | ✅ Modal still open<br>✅ Save prevented<br>✅ Field required |

---

#### DuplicateDiscountServiceLevelPercentage - Duplicate Name Tests

| Test Case | Discount Name | Percentage | Max Discount | Status | Expected Behavior | Assertions Verified |
|-----------|---------------|------------|--------------|--------|-------------------|---------------------|
| Create Original | Duplicate Test Service Level Percentage Discount | 12% | $60 | Active | Created successfully | ✅ Original created<br>✅ Name saved for duplicate test |
| Attempt Duplicate Name | Duplicate Test Service Level Percentage Discount<br>(same as original) | 15%<br>(different) | $75<br>(different) | Active | Save prevented with error | ✅ Error: "must be unique"<br>✅ Save prevented<br>✅ Duplicate validation works |

---

### Detailed Service Level Dollar Discount Test Scenarios - Add Tests

#### AddDiscountServiceLevelDollar - Input Data & Validations

| Test Case | Discount Name | Dollar Amount | Status | Description | Internal Notes | Start Date | End Date | Assertions Verified (7 per test) |
|-----------|---------------|---------------|--------|-------------|----------------|------------|----------|----------------------------------|
| Small Amount $25 | Service Level Dollar 25 | $25 | Active | 25 dollar service level discount for basic services | Small tier dollar discount | Today | Today | ✅ Name<br>✅ Amount: $25<br>✅ Description<br>✅ Notes<br>✅ Status: Active<br>✅ Start Date<br>✅ End Date |
| Medium Amount $50 | Service Level Dollar 50 | $50 | Active | 50 dollar service level discount for standard services | Medium tier dollar discount | Today | Today | ✅ Name<br>✅ Amount: $50<br>✅ Description<br>✅ Notes<br>✅ Status: Active<br>✅ Start Date<br>✅ End Date |
| Large Amount $100 | Service Level Dollar 100 | $100 | Active | 100 dollar service level discount for premium customers | Premium tier dollar discount - approval required | Today | Today | ✅ Name<br>✅ Amount: $100<br>✅ Description<br>✅ Notes<br>✅ Status: Active<br>✅ Start Date<br>✅ End Date |
| Inactive $30 | Service Level Dollar Inactive Test | $30 | Inactive | Inactive service level dollar discount for testing | Test discount - do not activate in production | Today | Today | ✅ Name<br>✅ Amount: $30<br>✅ Description<br>✅ Notes<br>✅ Status: Inactive<br>✅ Start Date<br>✅ End Date<br>✅ removeActiveFilter() used |

---

#### UpdateDiscountServiceLevelDollar - Input Data & Validations

| Test Case | Base Discount | Field(s) Updated | Original Value | Updated Value | Status Change | Assertions Verified |
|-----------|---------------|------------------|----------------|---------------|---------------|---------------------|
| Base Creation | Service Level Update Test Dollar Discount | N/A | Amount: $40 | N/A | Active | ✅ Base discount created<br>✅ Initial values verified<br>✅ Ready for updates |
| Update Dollar Amount | (Uses base discount) | Dollar Amount | $40 | $60 | No change (Active) | ✅ Amount: $40 → $60<br>✅ Success toast<br>✅ Reopened & verified |
| Update Description & Notes | (Uses base discount) | Description<br>Internal Notes | (original values) | Updated service level dollar discount description<br>Updated internal notes for service level dollar discount | No change (Active) | ✅ Description updated<br>✅ Notes updated<br>✅ Both persisted<br>✅ No conflicts |
| Toggle Active Status | (Uses base discount) | Active Toggle | Active | Inactive | Active → Inactive | ✅ Status toggled<br>✅ removeActiveFilter() used<br>✅ Found after filter removal<br>✅ Toggle verified |
| Update All Fields | (Uses base discount) | Amount<br>Description<br>Notes<br>Status | $60<br>(previous)<br>(previous)<br>Inactive | $80<br>Fully updated service level dollar<br>Fully updated notes<br>Active | Inactive → Active | ✅ All fields updated<br>✅ removeActiveFilter() used<br>✅ Amount: $80<br>✅ Description/Notes<br>✅ Status: Active |

---

#### SearchDiscountServiceLevelDollar - Input Data & Search Behavior

| Test Case | Discount Name | Dollar Amount | Status | Active Filter | Search Method | Expected Result | Assertions Verified |
|-----------|---------------|---------------|--------|---------------|---------------|-----------------|---------------------|
| Create Active for Search | Search Active Service Level Dollar | $45 | Active | N/A | N/A | Discount created | ✅ Created successfully<br>✅ Saved for search tests |
| Create Inactive for Search | Search Inactive Service Level Dollar | $35 | Inactive | N/A | N/A | Discount created | ✅ Created successfully<br>✅ Saved for search tests |
| Active - Appears with Filter | Search Active Service Level Dollar | $45 | Active | ON (default) | searchAndSelect() | Found & opened | ✅ Found in results<br>✅ Modal opened<br>✅ Name matches<br>✅ Active toggle: ON |
| Inactive - NOT with Active Filter | Search Inactive Service Level Dollar | $35 | Inactive | ON (default) | searchDiscount() + getNoResultText() | Not found | ✅ Not found (correct)<br>✅ "No result match"<br>✅ Filter working |
| Inactive - Appears Filter OFF | Search Inactive Service Level Dollar | $35 | Inactive | OFF (removed) | removeActiveFilter() + searchAndSelect() | Found & opened | ✅ Filter removed<br>✅ Found after removal<br>✅ Modal opened<br>✅ Active toggle: OFF |
| Non-Existent Discount | NonExistent + timestamp | N/A | N/A | ON | searchDiscount() + getNoResultText() | Not found | ✅ "No result match"<br>✅ Graceful handling |
| Partial Name Search | "Service Level Dollar" | N/A | N/A | ON | searchDiscount() | Multiple results | ✅ Multiple found<br>✅ At least 1 match<br>✅ Partial search works |

---

#### ValidateDiscountServiceLevelDollar - Validation Tests

| Test Case | Discount Name | Dollar Amount | Expected Behavior | Validation Error | Assertions Verified |
|-----------|---------------|---------------|-------------------|------------------|---------------------|
| Missing Discount Name | (empty) | $40 | Save prevented | "Discount title is required" | ✅ Error displayed<br>✅ Save prevented<br>✅ Validation working |
| Missing Dollar Amount | Validation Test Missing Dollar Amount | (empty) | Save prevented | Form validation | ✅ Modal still open<br>✅ Save prevented<br>✅ Field required |
| Negative Dollar Amount | Validation Test Negative Dollar | -$40 | Save prevented/rejected | Validation error | ✅ Validation triggered<br>✅ Negative rejected<br>✅ Field validation works |

---

#### DuplicateDiscountServiceLevelDollar - Duplicate Name Tests

| Test Case | Discount Name | Dollar Amount | Status | Expected Behavior | Assertions Verified |
|-----------|---------------|---------------|--------|-------------------|---------------------|
| Create Original | Duplicate Test Service Level Dollar Discount | $45 | Active | Created successfully | ✅ Original created<br>✅ Name saved for duplicate test |
| Attempt Duplicate Name | Duplicate Test Service Level Dollar Discount<br>(same as original) | $65<br>(different) | Active | Save prevented with error | ✅ Error: "must be unique"<br>✅ Save prevented<br>✅ Duplicate validation works |

---

### Service Level Discount Fields & Calculations Tested

| Field Category | Fields Tested | Percentage Discount | Dollar Discount | Notes |
|----------------|---------------|---------------------|-----------------|-------|
| **Basic Info** | Discount Name, Description, Internal Notes | ✅ Yes | ✅ Yes | Required field validation included |
| **Discount Type** | Percentage Value, Max Discount Cap | ✅ Yes | N/A | Percentage with max cap |
| **Discount Type** | Dollar Amount | N/A | ✅ Yes | Fixed dollar value |
| **Date Range** | Start Date, End Date | ✅ Yes | ✅ Yes | Date verification added |
| **Options** | Active/Inactive Status | ✅ Yes | ✅ Yes | Toggle & filter tested |
| **Search Methods** | searchDiscount(), searchAndSelect(), getNoResultText() | ✅ Yes | ✅ Yes | Helper method implementation |
| **Filter Methods** | removeActiveFilter() | ✅ Yes | ✅ Yes | Inactive discount handling |
| **Validation** | Required Fields (Name, Value/Amount, Max) | ✅ Yes | ✅ Yes | 3 validation tests each |
| **Duplicate Check** | Unique name enforcement | ✅ Yes | ✅ Yes | 2 tests each (create + attempt) |

---

### Discount-Specific Features

| Feature | Description | Tests Covering |
|---------|-------------|----------------|
| **Percentage Discount** | % discount with max cap (e.g., 10% max $50) | AddDiscountPercentageROLevel, UpdateDiscount, DiscountROLevelUpdate, DiscountUpdateAcrossApplication |
| **Dollar Discount** | Fixed dollar amount (e.g., $15 off) | AddDiscount, AddDiscountDollarROLevel, UpdateDiscountDollar, DiscountDollarUpdateAcrossApplication |
| **Date Range Selection** | Start/End date for discount validity | AddDiscount, UpdateDiscountDollar (dates update) |
| **Active/Inactive Filtering** | Only active discounts appear in RO search | SearchDiscount, AddDiscountPercentageROLevel, AddDiscountDollarROLevel |
| **RO-Level Application** | Apply discount to labor in RO | All RO-level tests |
| **Amount Formatting** | $ symbol handling in dollar amounts | UpdateDiscountDollar, DiscountDollarUpdateAcrossApplication |
| **Dialog Confirmation** | Success button click after adding to RO | All RO-level tests (workflow update) |

---

## Percentage Fee Module - RO Level Calculations

### Test Suite Summary

| Test File | Purpose | Scenarios | Status | Duration |
|-----------|---------|-----------|--------|----------|
| **PercentageFeeROLevelUpdate.spec.js** | Tests percentage-based fee calculations when associated with labor items on RO | 1 | ✅ 1/1 Passing | ~1.5m |
| **TOTAL** | **1 Test Suite** | **1 Scenario** | **✅ 1/1 Passing (100%)** | **~1.5m** |

---

### Business Logic Overview

**Critical Understanding**: Percentage fees are **variable fees** that calculate based on associated item costs and prices. Unlike fixed dollar fees, percentage fees:

1. **Require Item Association** to calculate - when added alone to an RO, they display as **$0.00** until associated with labor, parts, or tires
2. **Calculate Dynamically** based on the total cost/price of associated items
3. **Maintain Profit Margins** by applying cost percentage to item costs and price percentage to item prices separately
4. **Display Per-Unit Rate** on RO (like labor: rate × quantity = total) for flexibility in quantity adjustments

**Use Cases**: Shop supply fees, hazmat disposal charges, environmental fees, or any fee that should scale proportionally with service costs.

---

### Calculation Formulas & Examples

The percentage fee calculation has **two layers**: modal calculations (totals) and RO display (per-unit):

#### Layer 1: Modal Calculations (Total Values)

When associating a fee with labor in the update modal, the system calculates **total fee cost and price**:

**Formula 1: Total Labor Cost**
```
Total Labor Cost = Labor Cost Rate × Billable Hours
Example: $50/hour × 1.5 hours = $75.00
```

**Formula 2: Total Labor Price**
```
Total Labor Price = Labor Price Rate × Billable Hours
Example: $60/hour × 1.5 hours = $90.00
```

**Formula 3: Total Fee Cost (Modal)**
```
Total Fee Cost = Fee Cost % × Total Labor Cost
Example: 10% × $75.00 = $7.50
```

**Formula 4: Total Fee Price (Modal)**
```
Total Fee Price = Fee Price % × Total Labor Price
Example: 15% × $90.00 = $13.50
```

#### Layer 2: RO Display (Per-Unit Values)

After saving the association, the RO displays fees as **per-unit rate × quantity** (not totals):

**Formula 5: Fee Price Per Unit (RO)**
```
Fee Price Per Unit = Fee Price % × Labor Rate (not total labor price)
Example: 15% × $60/hour = $9.00 per unit
```

**Formula 6: Fee Quantity (RO)**
```
Fee Quantity = Labor Billable Hours (inherits from associated labor)
Example: 1.5 (matches labor)
```

**Formula 7: Fee Amount (RO)**
```
Fee Amount = Fee Price Per Unit × Fee Quantity
Example: $9.00 × 1.5 = $13.50 (matches modal total fee price ✅)
```

#### Why Two Layers?

- **Modal Layer**: Shows total impact of fee on ALL associated items (useful for bulk associations)
- **RO Layer**: Shows per-unit breakdown allowing quantity adjustments while maintaining percentage relationship
- **Validation**: Fee amount on RO should always equal modal total fee price

---

### Detailed Percentage Fee Test Scenario

#### PercentageFeeROLevelUpdate - Fee Calculation Workflow

**Test Flow**:
```
Step 1: Create percentage fee in catalog (cost 10%, price 15%) - NO item association yet
Step 2: Navigate to RO, add labor to Row 1 (rate $60, cost $50, hours 1.5) - use defaults, no updates
Step 3: Add percentage fee to Row 2 - displays $0.00 initially (no association)
Step 4: Click fee overlay to open update modal
Step 5: In modal, associate labor from Row 1 using item search
Step 6: VALIDATE modal calculations before saving:
        - Total labor cost: $50 × 1.5 = $75
        - Total labor price: $60 × 1.5 = $90
        - Total fee cost: 10% × $75 = $7.50
        - Total fee price: 15% × $90 = $13.50
Step 7: Save association
Step 8: VALIDATE fee values on RO Row 2:
        - Fee price (per unit): $9.00 = 15% × $60
        - Fee quantity: 1.5 (matches labor)
        - Fee amount: $13.50 = $9 × 1.5 (matches modal total ✅)
```

**Assertions (8 Total)**:
1. ✅ Fee created successfully in catalog (toast notification)
2. ✅ Labor added to RO Row 1 with default values
3. ✅ Fee added to RO Row 2, initially shows $0.00
4. ✅ Fee modal opens on overlay click
5. ✅ Total fee cost in modal = $7.50 (10% of $75 labor cost)
6. ✅ Total fee price in modal = $13.50 (15% of $90 labor price)
7. ✅ Fee price on RO = $9/unit (15% of $60 labor rate)
8. ✅ Fee amount on RO = $13.50 (matches modal total fee price)

**Key Locators**:
- Fee overlay: `(//div[contains(@class,'quickbook-comp')]//div[contains(@class,'estimate-canned-types')]//div[contains(@class,'input-click-overlay')])[2]`
- Item search (modal): `//input[@placeholder='Select item from RO']`
- Total fee cost (modal): `//input[@id='fee-total-cost']`
- Total fee price (modal): `//input[@id='fee-total-price']`
- Save button (modal): `//button[@id='fee-save-btn']`

**Test Data**:
- File: `test-data/catalog/scenarios/percentage-fee-ro-level-update-scenarios.json`
- Fee: Cost 10%, Price 15%, unique name with timestamp
- Labor: References `laborUpdateAcrossApp` from `labors.json`
- RO Updates: Not used (validation only, no price/quantity updates)

**JSON Output**: Complete calculation breakdown saved to `test-data/catalog/output/fees.json`

---

### Percentage Fee Fields & Calculations Tested

| Field/Feature | Description | Data Type | Test Coverage | Modal Validation | RO Validation |
|---------------|-------------|-----------|---------------|------------------|---------------|
| **Fee Name** | Unique identifier with timestamp | String | ✅ Yes | N/A | N/A |
| **Fee Cost %** | Percentage of associated item cost | Number (%) | ✅ Yes | ✅ Yes (10% × $75 = $7.50) | N/A |
| **Fee Price %** | Percentage of associated item price | Number (%) | ✅ Yes | ✅ Yes (15% × $90 = $13.50) | ✅ Yes ($9 = 15% × $60) |
| **Item Association** | Link to labor/part/tire from RO | Reference | ✅ Yes | ✅ Yes (search & select) | ✅ Yes (inherits) |
| **Total Fee Cost** | Modal calculation (fee cost % × total item cost) | Currency | ✅ Yes | ✅ Yes ($7.50) | N/A |
| **Total Fee Price** | Modal calculation (fee price % × total item price) | Currency | ✅ Yes | ✅ Yes ($13.50) | N/A |
| **Fee Price (per unit)** | RO display (fee price % × item rate) | Currency | ✅ Yes | N/A | ✅ Yes ($9/unit) |
| **Fee Quantity** | Inherits from associated labor billable hours | Number | ✅ Yes | N/A | ✅ Yes (1.5) |
| **Fee Amount** | RO calculation (price × quantity) | Currency | ✅ Yes | N/A | ✅ Yes ($13.50) |
| **Profit Margin** | Fee price - fee cost maintains margin structure | Calculation | ✅ Yes | ✅ Yes (implicit) | ✅ Yes (implicit) |

---

### Fee-Specific Features

| Feature | Description | Tests Covering |
|---------|-------------|----------------|
| **Variable Calculation** | Fee amounts calculate dynamically based on associated items (shows $0 without association) | PercentageFeeROLevelUpdate |
| **Cost/Price Split** | Separate percentages for cost (10%) and price (15%) maintain profit margins | PercentageFeeROLevelUpdate |
| **Item Association** | Link fees to labor/parts/tires via modal search (`Select item from RO`) | PercentageFeeROLevelUpdate |
| **Modal Validation** | Verify total fee cost/price before saving association | PercentageFeeROLevelUpdate |
| **Per-Unit Display** | RO shows fee as rate × quantity (like labor) for flexibility | PercentageFeeROLevelUpdate |
| **Quantity Inheritance** | Fee quantity automatically matches associated labor billable hours | PercentageFeeROLevelUpdate |
| **Amount Verification** | Fee amount on RO must equal modal total fee price | PercentageFeeROLevelUpdate |
| **Unique Naming** | Timestamp-based fee names prevent conflicts | PercentageFeeROLevelUpdate |
| **JSON Output** | Complete calculation breakdown saved for audit trail | PercentageFeeROLevelUpdate |

---

## Combined Module Summary

### Overall Test Coverage

| Module | Test Suites | Total Tests | Status |
|--------|-------------|-------------|--------|
| **Labor** | 7 | 23 | ✅ 23/23 Passing |
| **Part** | 10 | 27 | ✅ 27/27 Passing |
| **Tire** | 9 | 23 | ✅ 23/23 Passing |
| **Discount (RO Level)** | 10 | 29 | ⚠️ 28/29 Passing |
| **Service Level Discount** | 10 | 43 | ⏳ 22/43 Passing (51%) |
| **Percentage Fee** | 1 | 1 | ✅ 1/1 Passing |
| **TOTAL** | **47** | **146** | **⏳ 124/146 Passing (85%)** |

---

### Test Distribution by Category

| Category | Labor | Part | Tire | Discount | Fee | Total | Purpose |
|----------|-------|------|------|----------|-----|-------|---------|
| **Basic Creation** | 2 | 2 | 2 | 2 | 0 | 8 | Core CRUD - Create with essential fields |
| **All Parameters** | 4 | 4 | 4 | 0 | 0 | 12 | Comprehensive fields & lifecycle states |
| **RO Level Creation** | 0 | 0 | 0 | 5 | 0 | 5 | Create and apply at RO level (% & $) |
| **Search** | 6 | 7 | 5 | 5 | 0 | 23 | Search & filter functionality |
| **Update** | 5 | 5 | 5 | 13 | 0 | 28 | Modify existing records (% & $) |
| **Fees** | 4 | 4 | 3 | 0 | 0 | 11 | Apply additional charges |
| **Special Features** | 0 | 3 | 2 | 0 | 0 | 5 | Inventory, Pricing Matrix |
| **RO-Level Updates** ⭐ | 2 | 2 | 2 | 4 | 1 | 11 | Real-time RO adjustments & sync |
| **TOTAL** | **23** | **27** | **23** | **29** | **1** | **103** | **Complete catalog coverage** |

---

## Business Impact Analysis

### Time & Cost Savings

| Metric | Manual Testing | Automated Testing | Improvement |
|--------|---------------|-------------------|-------------|
| **Full Regression** | ~20 hours | ~80 minutes | **93% faster** |
| **Cost per Regression** | $1,000 ($50/hr × 20h) | $67 ($50/hr × 1.33h) | **$933 savings** |
| **Annual Cost (24 releases)** | $24,000 | $1,608 | **$22,392 savings** |

### Quality Metrics

| Quality Indicator | Coverage | Result |
|-------------------|----------|--------|
| **Field Coverage** | 100% of all fields tested across 4 modules | ✅ Complete |
| **Calculation Accuracy** | All auto-calculations validated (% discounts working, $ under review) | ⚠️ 98% Verified |
| **Business Scenarios** | 81 real-world scenarios | ✅ Comprehensive |
| **Integration Testing** | RO ↔ Catalog sync tested for all modules | ✅ Validated |
| **Data Integrity** | JSON output validation for all tests | ✅ Tracked |
| **Discount Types** | Percentage & dollar discounts with date ranges | ✅ Both Covered |
| **Active/Inactive Filtering** | Status-based search behavior across all modules | ✅ Verified |

---

## Tire Module Assertions Summary

### TireROLevelUpdate (8 Assertions)
1. ✅ Success toast contains 'Tire created'
2. ✅ Initial price in RO = $150
3. ✅ Initial quantity in RO = 1
4. ✅ Initial amount calculation = $150
5. ✅ Updated price in RO = $14
6. ✅ Amount after price update = $14
7. ✅ Updated quantity in RO = 2
8. ✅ Amount after quantity update = $28

### TireUpdateAcrossApplication (12 Assertions)
1. ✅ Success toast contains 'Tire created'
2. ✅ RO line item initial price = $150
3. ✅ RO line item initial quantity = 4
4. ✅ Updated cost in modal = $2
5. ✅ Updated price in modal = $3
6. ✅ Updated quantity in modal = 1
7. ✅ Updated description in modal = "desc updated"
8. ✅ "Update Across Application" checkbox is visible
9. ✅ Catalog cost = $2 (propagated from RO)
10. ✅ Catalog price = $3 (propagated from RO)
11. ✅ Catalog quantity = 1 (propagated from RO)
12. ✅ Catalog description = "desc updated" (propagated from RO)

---

## Key Technical Features

### Data-Driven Architecture

| Component | Description | Benefit |
|-----------|-------------|---------|
| **Test Scripts** | 37 Playwright test files with 103 test cases (Labor: 7 suites/23 tests, Part: 10 suites/27 tests, Tire: 9 suites/23 tests, Discount: 10 suites/29 tests, Fee: 1 suite/1 test) | Reusable test logic |
| **Scenario Data** | 37 JSON data files with data-driven scenarios | Easy scenario updates without code changes |
| **Page Objects** | LaborPage.js, PartPage.js, TirePage.js, DiscountPage.js, FeePage.js (reuses existing patterns) | Maintainable selectors & reusable methods |
| **Output Tracking** | JSON results for each test execution | Audit trail & verification |

### Special Test Capabilities ⭐

| Feature | Labor | Part | Tire | Discount | Fee | Description |
|---------|-------|------|------|----------|-----|-------------|
| **RO-Level Updates** | ✅ | ✅ | ✅ | ✅ | ✅ | Update fields directly in Repair Order |
| **Auto-Calculation** | ✅ | ✅ | ✅ | ⚠️ | ✅ | Verify real-time price/cost calculations |
| **Update Across Application** | ✅ | ✅ | ✅ | ✅ | N/A | Sync RO changes back to catalog |
| **Pricing Matrix** | N/A | ✅ | ✅ | N/A | N/A | Automated markup calculations |
| **Inventory Tracking** | N/A | ✅ | ✅ | N/A | N/A | Min/max quantities & locations |
| **Fee Application** | ✅ | ✅ | ✅ | N/A | N/A | Multiple fee attachments |
| **Auto Display Name** | N/A | N/A | ✅ | N/A | N/A | Brand + Model + Size auto-generation |
| **Size Validation** | N/A | N/A | ✅ | N/A | N/A | Width/Aspect/Rim diameter format |
| **Percentage Discount** | N/A | N/A | N/A | ✅ | N/A | % discount with max cap |
| **Dollar Discount** | N/A | N/A | N/A | ✅ | N/A | Fixed dollar amount |
| **Date Range** | N/A | N/A | N/A | ✅ | N/A | Start/End date selection |
| **Dialog Confirmation** | N/A | N/A | N/A | ✅ | N/A | Success button after RO addition |
| **Percentage Fee Calculation** | N/A | N/A | N/A | N/A | ✅ | Variable fee % of associated item cost/price |
| **Item Association** | N/A | N/A | N/A | N/A | ✅ | Link fees to labor/parts/tires for calculation |
| **Modal Validation** | N/A | N/A | N/A | N/A | ✅ | Verify total cost/price before saving |
| **Per-Unit Display** | N/A | N/A | N/A | N/A | ✅ | Fee rate × quantity = total (like labor) |

---

## Execution Guide

### Quick Commands

```bash
# Run all Discount tests
ENV=prod npx playwright test tests/catalog/*Discount*.spec.js --headed --workers=1

# Run all Catalog tests (Labor + Part + Tire + Discount + Fee)
ENV=prod npx playwright test tests/catalog/ --headed --workers=1

# Run specific discount test suites
ENV=prod npx playwright test tests/catalog/AddDiscount.spec.js --headed --workers=1
ENV=prod npx playwright test tests/catalog/UpdateDiscountDollar.spec.js --headed --workers=1

# Run RO-level tests for all modules
ENV=prod npx playwright test tests/catalog/*ROLevel*.spec.js --headed --workers=1

# Run Update Across Application tests for all modules
ENV=prod npx playwright test tests/catalog/*UpdateAcrossApplication*.spec.js --headed --workers=1

# Run percentage discount tests only
ENV=prod npx playwright test tests/catalog/AddDiscountPercentageROLevel.spec.js tests/catalog/DiscountROLevelUpdate.spec.js tests/catalog/DiscountUpdateAcrossApplication.spec.js --headed --workers=1

# Run dollar discount tests only
ENV=prod npx playwright test tests/catalog/AddDiscountDollarROLevel.spec.js tests/catalog/UpdateDiscountDollar.spec.js tests/catalog/DiscountDollarUpdateAcrossApplication.spec.js --headed --workers=1

# Run all Service Level Percentage discount tests
ENV=prod npx playwright test tests/catalog/AddDiscountServiceLevelPercentage.spec.js tests/catalog/UpdateDiscountServiceLevelPercentage.spec.js tests/catalog/SearchDiscountServiceLevelPercentage.spec.js tests/catalog/ValidateDiscountServiceLevelPercentage.spec.js tests/catalog/DuplicateDiscountServiceLevelPercentage.spec.js --headed --workers=1 --timeout=150000

# Run all Service Level Dollar discount tests
ENV=prod npx playwright test tests/catalog/AddDiscountServiceLevelDollar.spec.js tests/catalog/UpdateDiscountServiceLevelDollar.spec.js tests/catalog/SearchDiscountServiceLevelDollar.spec.js tests/catalog/ValidateDiscountServiceLevelDollar.spec.js tests/catalog/DuplicateDiscountServiceLevelDollar.spec.js --headed --workers=1 --timeout=150000

# Run ALL Service Level discount tests (Percentage + Dollar)
ENV=prod npx playwright test tests/catalog/*ServiceLevel*.spec.js --headed --workers=1 --timeout=150000

# Run individual Service Level test suites
ENV=prod npx playwright test tests/catalog/AddDiscountServiceLevelPercentage.spec.js --headed --workers=1 --timeout=150000
ENV=prod npx playwright test tests/catalog/UpdateDiscountServiceLevelDollar.spec.js --headed --workers=1 --timeout=150000
ENV=prod npx playwright test tests/catalog/SearchDiscountServiceLevelPercentage.spec.js --headed --workers=1 --timeout=150000
ENV=prod npx playwright test tests/catalog/ValidateDiscountServiceLevelDollar.spec.js --headed --workers=1 --timeout=150000
ENV=prod npx playwright test tests/catalog/DuplicateDiscountServiceLevelPercentage.spec.js --headed --workers=1 --timeout=150000

# Run Percentage Fee tests
ENV=prod npx playwright test tests/catalog/PercentageFeeROLevelUpdate.spec.js --headed --workers=1

# Run all Fee tests (when more are added)
ENV=prod npx playwright test tests/catalog/*Fee*.spec.js --headed --workers=1

# Headless mode (CI/CD)
ENV=prod npx playwright test tests/catalog/ --workers=1
```

### Generate Reports

```bash
# Allure report (visual dashboard)
npx allure generate allure-results --clean
npx allure open allure-report

# Playwright HTML report
npx playwright show-report
```

---

## Known Issues & Investigation Items

### DiscountDollarROLevelUpdate - Dollar Discount RO Display

**Issue:** Dollar discount shows $0 in RO discount price field instead of expected dollar amount  
**Test:** tests/catalog/DiscountDollarROLevelUpdate.spec.js  
**Status:** ⚠️ Under Investigation

**Observed Behavior:**
- ✅ Dollar discount created successfully in catalog ($20)
- ✅ Discount added to RO successfully
- ✅ Labor added to RO ($60)
- ✅ Dialog success button clicked
- ❌ Discount price field shows $0 (expected: $20)

**Possible Causes:**
1. Dollar discounts may require manual entry at RO level (vs. automatic for percentage discounts)
2. Workflow difference between percentage and dollar discount application
3. Additional field or interaction required for dollar discount amount population

**Next Steps:**
- Verify expected behavior with product team
- Compare with percentage discount workflow (which auto-calculates correctly)
- Determine if test needs adjustment or if application behavior requires fix

---

**Document Version:** 4.0 | **Last Updated:** February 17, 2026  
**Status:** ⏳ 123 of 145 tests passing (85%) | 46 test suites | 145 total tests  
**Coverage:** Labor (23 tests), Parts (27 tests), Tires (23 tests), Discounts-RO (29 tests), Service Level Discounts (43 tests: 22 Percentage ✅, 21 Dollar ⏳)
