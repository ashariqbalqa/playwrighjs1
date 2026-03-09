# Catalog Module - Complete Test Suite Documentation

**Version:** 5.0 | **Last Updated:** February 24, 2026 | **Status:** ✅ All Tests Passing

---

## Executive Summary

**Comprehensive Catalog Testing Coverage**

This document provides complete test coverage documentation for the entire Catalog module, including Labor, Parts, Tires, Fees, Discounts, Flat Rates, Canned Services, Inspections, and Inspection Checklists.

**Key Metrics:**
- ✅ **70+ Test Suites** across 9 major categories
- ✅ **190+ Individual Test Scenarios** with complete validation
- ✅ **Complete CRUD Coverage** for all catalog item types
- ✅ **Cross-Application Sync** validation (RO ↔ Catalog)
- ✅ **Price Calculation** verification for all item types
- ✅ **Data-Driven Testing** with multiple scenarios per suite

---

## Status Legend

| Symbol | Meaning | Usage |
|--------|---------|-------|
| ✅ | Test Passed | Execution status only |
| ❌ | Test Failed | Execution status only |
| ⚠️ | Investigation Needed | Execution status only |
| Active | Record is Active | Field value in test data |
| Inactive | Record is Inactive | Field value in test data |
| ⭐ | RO Integration Test | Cross-application validation |

**Note:** Check marks (✅/❌) are used **only** for test execution status, not for active/inactive field values.

---

## 1. LABOR MODULE

### Test Suite Summary

| # | Test Suite | Purpose | Scenarios | Status |
|---|------------|---------|-----------|--------|
| 1 | AddLabor | Create basic labor with essential fields | 2 | ✅ |
| 2 | AddLaborAllParameters | Create labor with all parameters & statuses | 4 | ✅ |
| 3 | SearchLabor | Search & filter functionality | 3 | ✅ |
| 4 | UpdateLabor | Modify existing labor & verify persistence | 4 | ✅ |
| 5 | LaborWithFees | Apply fees to labor services | 4 | ✅ |
| 6 | LaborROLevelUpdate ⭐ | Update billable hours in RO | 1 | ✅ |
| 7 | LaborUpdateAcrossApplication ⭐ | Update from RO, sync to catalog | 1 | ✅ |
| | **TOTAL** | **7 test suites** | **19** | **✅** |

---

### Detailed Labor Test Scenarios

#### AddLabor - Create Basic Labor

| Test Case | Billable Hours | Labor Rate | Estimated Hours | Cost Rate | Total Price | Total Cost | Tax | Assertions Verified |
|-----------|----------------|------------|-----------------|-----------|-------------|------------|-----|---------------------|
| Tax On | 1.5 | $60/hr | 1.0 | $50/hr | $90 (1.5 × $60) | $50 (1.0 × $50) | Yes | ✅ Price calculation<br>✅ Cost calculation<br>✅ Success toast<br>✅ Tax enabled<br>✅ Data persisted |
| Tax Off | 2.0 | $60/hr | 1.5 | $45/hr | $120 (2.0 × $60) | $67.50 (1.5 × $45) | No | ✅ Price calculation<br>✅ Cost calculation<br>✅ Success toast<br>✅ Tax disabled<br>✅ Data persisted |

**Calculation Formula:**
- Total Price = `billableHours × laborRate`
- Total Cost = `estimatedHours × costRate`

#### AddLaborAllParameters - Complete Labor Creation

| Test Case | Billable Hours | Labor Rate | Estimated Hours | Cost Rate | Total Price | Total Cost | Tax | Status | Description | Internal Notes | Assertions Verified |
|-----------|----------------|------------|-----------------|-----------|-------------|------------|-----|--------|-------------|----------------|---------------------|
| Active + Tax | 3.5 | $60/hr | 2.5 | $35/hr | $210 | $87.50 | Yes | Active | Comprehensive diagnostic service | Full diagnostic - taxable | ✅ All fields saved<br>✅ Active status<br>✅ Price/cost calculations<br>✅ Tax persisted<br>✅ Description saved |
| Active - No Tax | 2.0 | $60/hr | 1.75 | $40/hr | $120 | $70 | No | Active | Transmission flush | Non-taxable service | ✅ All fields saved<br>✅ Active status<br>✅ Price/cost calculations<br>✅ No tax<br>✅ Description saved |
| Inactive + Tax | 4.0 | $60/hr | 3.0 | $30/hr | $240 | $90 | Yes | Inactive | Deprecated engine tune-up | Discontinued - taxable | ✅ All fields saved<br>✅ Inactive status<br>✅ Hidden from default search<br>✅ Price/cost calculations<br>✅ Tax persisted |
| Inactive - No Tax | 1.5 | $60/hr | 1.25 | $25/hr | $90 | $31.25 | No | Inactive | Carburetor adjustment | Discontinued - non-taxable | ✅ All fields saved<br>✅ Inactive status<br>✅ Hidden from default search<br>✅ Price/cost calculations<br>✅ No tax |

#### SearchLabor - Search & Filter Functionality

| Test Case | Labor Name | Status | Active Filter | Search Method | Expected Result | Assertions Verified |
|-----------|-----------|--------|---------------|---------------|-----------------|---------------------|
| Inactive - No Results | Labor Search Inactive Test | Inactive | ON | Search by name | Not found | ✅ Not in default results<br>✅ Active filter working |
| Inactive - With Filter | Labor Search Inactive Test | Inactive | OFF | After filter toggle | Found | ✅ Found after toggle<br>✅ Inactive filter working |
| Non-Existent | NonExistentLabor | N/A | ON | Search by name | No results | ✅ "No results" message<br>✅ Graceful handling |

#### UpdateLabor - Modify Existing Labor

| Test Case | Fields Updated | Original Values | Updated Values | Assertions Verified |
|-----------|----------------|-----------------|----------------|---------------------|
| Update Name & Billable Hours | Name, Billable Hours | • Name: Labor Update Test<br>• BillHrs: 2.5<br>• Price: $150 | • Name: Labor Update Test - Updated<br>• BillHrs: 3.0<br>• Price: $180 | ✅ Name updated<br>✅ BillHrs: 2.5 → 3.0<br>✅ Price auto-recalc: 3 × $60 = $180<br>✅ Persistence verified |
| Update Cost Details | Est Hours, Cost Rate, Description | • EstHrs: 2.0<br>• CostRate: $40<br>• Cost: $80 | • EstHrs: 2.5<br>• CostRate: $45<br>• Cost: $112.50<br>• Desc: Updated | ✅ EstHrs: 2.0 → 2.5<br>✅ CostRate: $40 → $45<br>✅ Cost auto-recalc: 2.5 × $45 = $112.50<br>✅ Description saved |
| Verify Persistence | All fields | All updated values | N/A (verification) | ✅ All changes persisted<br>✅ Data integrity maintained<br>✅ Navigate & return works |

#### LaborWithFees - Associated Fees

| Test Case | Labor Name | Fees Added | Fee Count | Assertions Verified |
|-----------|-----------|------------|-----------|---------------------|
| Single Fee | Labor with Single Fee | Shop Supplies | 1 | ✅ Labor created<br>✅ Fee added & persisted<br>✅ Fee count = 1 |
| Multiple Fees | Labor with Multiple Fees | Shop Supplies<br>Environmental Fee | 2 | ✅ Labor created<br>✅ Both fees added<br>✅ Both persisted<br>✅ Fee count = 2 |
| Delete Fee | Labor with Multiple Fees | Remove one fee | 1 | ✅ Fee removed successfully<br>✅ Deletion persisted<br>✅ Fee count = 1 |
| Verify Calculations | Labor in RO | Shop Supplies<br>Environmental Fee | 2 | ✅ Fee calculations correct<br>✅ Fees applied properly<br>✅ RO totals correct |

#### LaborROLevelUpdate ⭐ - RO-Only Updates

| Test Case | Catalog BillHrs | Catalog Rate | Initial RO Hours | Initial RO Amount | Updated RO Hours | Updated RO Amount | Update Across App | Catalog After | Assertions Verified |
|-----------|----------------|--------------|------------------|-------------------|------------------|-------------------|-------------------|---------------|---------------------|
| RO Level Update | 3.0 | $60 | 3.0 | $180 | 2.0 | $120 | ❌ Unchecked | 3.0 (unchanged) | ✅ Name displayed correctly<br>✅ Initial: 3h @ $180<br>✅ Updated: 2h @ $120<br>✅ Auto recalc working<br>✅ Catalog unchanged<br>**Purpose:** RO-only changes |

#### LaborUpdateAcrossApplication ⭐ - Cross-App Sync

| Test Case | Initial Catalog Values | RO Updated Values | Update Across App | Final Catalog Values | Assertions Verified |
|-----------|----------------------|-------------------|-------------------|---------------------|---------------------|
| Cross-App Sync | • BillHrs: 3.0<br>• EstHrs: 2.5<br>• CostRate: $35<br>• Description: Original | • BillHrs: 1.0<br>• EstHrs: 1.0<br>• CostRate: $25<br>• Description: Updated from RO | ✅ Checked | • BillHrs: 1.0<br>• EstHrs: 1.0<br>• CostRate: $25<br>• Description: Updated from RO | ✅ BillHrs: 3 → 1<br>✅ EstHrs: 2.5 → 1<br>✅ CostRate: $35 → $25<br>✅ Description synced<br>✅ Changes propagated<br>**Purpose:** Cross-app sync |

---

### Labor Fields & Calculation Logic

| Field Category | Fields Tested | Calculation Formula | Auto-Calculated |
|----------------|---------------|---------------------|-----------------|
| **Basic Info** | Labor Name, Description, Internal Notes | N/A | No |
| **Billing** | Billable Hours, Labor Rate, Total Price | `billableHours × laborRate = totalPrice` | ✅ Yes |
| **Costing** | Estimated Hours, Cost Rate, Total Cost | `estimatedHours × costRate = totalCost` | ✅ Yes |
| **Options** | Tax Toggle, Active/Inactive Status | N/A | No |
| **Add-ons** | Fees (multiple) | N/A | No |
| **RO Context** | Price = Labor Rate<br>Count = Billable Hours | `rate × hours = subtotal` | ✅ Yes |

---

## 2. PART MODULE

### Test Suite Summary

| # | Test Suite | Purpose | Scenarios | Status |
|---|------------|---------|-----------|--------|
| 1 | AddPart | Create basic part with essential fields | 2 | ✅ |
| 2 | AddPartAllParameters | Create part with all parameters & statuses | 4 | ✅ |
| 3 | SearchPart | Search & filter functionality | 3 | ✅ |
| 4 | UpdatePart | Modify existing part | 4 | ✅ |
| 5 | PartWithFees | Apply fees to parts | 4 | ✅ |
| 6 | PartMarkAsInventory | Inventory tracking setup | 1 | ✅ |
| 7 | PartPricingMatrix | Automated markup calculation | 1 | ✅ |
| 8 | PartDescriptionValidationRO | RO description display | 1 | ✅ |
| 9 | PartROLevelUpdate ⭐ | Update price/qty in RO | 1 | ✅ |
| 10 | PartUpdateAcrossApplication ⭐ | Update from RO, sync to catalog | 1 | ✅ |
| | **TOTAL** | **10 test suites** | **21** | **✅** |

---

### Detailed Part Test Scenarios

#### AddPart - Create Basic Part

| Test Case | Part Number | Part Name | Brand | Cost | Price | Default Qty | Tax | Supplier | Assertions Verified |
|-----------|-------------|-----------|-------|------|-------|-------------|-----|----------|---------------------|
| Tax On | AUTO-GEN | Brake Pad Set Premium | Bosch | $45 | $75 | 2 | Yes | Auto-created | ✅ Name/brand saved<br>✅ Cost/price saved<br>✅ Tax applied<br>✅ Supplier created<br>✅ All fields persisted |
| Tax Off | AUTO-GEN | Brake Pad Set Economy | Bosch | $25 | $45 | 1 | No | Auto-created | ✅ Name/brand saved<br>✅ Cost/price saved<br>✅ No tax<br>✅ Supplier created<br>✅ All fields persisted |

#### AddPartAllParameters - Complete Part Creation

| Test Case | Part Number | Part Name | Brand | Cost | Price | Default Qty | Tax | Status | Description | Assertions Verified |
|-----------|-------------|-----------|-------|------|-------|-------------|-----|--------|-------------|---------------------|
| Active + Tax | COMP-FILTER | Complete Air Filter Assembly | K&N | $85 | $135 | 1 | Yes | Active | High-performance filter assembly | ✅ All fields saved<br>✅ Active status<br>✅ PN saved<br>✅ Tax persisted<br>✅ Brand/supplier saved<br>✅ Description saved |
| Active - No Tax | OIL-FILTER-PREM | Premium Oil Filter | Mobil 1 | $12 | $22 | 5 | No | Active | High-quality oil filter | ✅ All fields saved<br>✅ Active status<br>✅ PN saved<br>✅ No tax<br>✅ Brand/supplier saved<br>✅ Description saved |
| Inactive + Tax | OLD-SPARK-PLUG | Deprecated Spark Plug Set | NGK | $35 | $55 | 4 | Yes | Inactive | Legacy spark plug set | ✅ All fields saved<br>✅ Inactive status<br>✅ Hidden from default<br>✅ PN saved<br>✅ Tax persisted<br>✅ Description saved |
| Inactive - No Tax | OLD-CABIN-FILTER | Basic Cabin Air Filter | WIX | $8 | $15 | 2 | No | Inactive | Basic cabin filter | ✅ All fields saved<br>✅ Inactive status<br>✅ Hidden from default<br>✅ PN saved<br>✅ No tax<br>✅ Description saved |

#### SearchPart - Search & Filter Functionality

| Test Case | Part Name | Status | Active Filter | Search Method | Expected Result | Assertions Verified |
|-----------|-----------|--------|---------------|---------------|-----------------|---------------------|
| Inactive - No Results | Part Search Inactive Test | Inactive | ON | Search by name | Not found | ✅ Not in default results<br>✅ Active filter working |
| Inactive - With Filter | Part Search Inactive Test | Inactive | OFF | After filter toggle | Found | ✅ Found after toggle<br>✅ Inactive filter working |
| Non-Existent | NonExistentPart | N/A | ON | Search by name | No results | ✅ "No results" message<br>✅ Graceful handling |

#### UpdatePart - Modify Existing Part

| Test Case | Fields Updated | Original Values | Updated Values | Assertions Verified |
|-----------|----------------|-----------------|----------------|---------------------|
| Update Name | Part Name | Part Update Test | Part Update Test - Updated | ✅ Name updated<br>✅ Persistence verified |
| Update Cost and Price | Cost, Price | Cost: $50<br>Price: $85 | Cost: $60<br>Price: $95 | ✅ Cost: $50 → $60<br>✅ Price: $85 → $95<br>✅ Changes persisted |
| Update Description | Description, Internal Notes | Original description | Updated description<br>Updated notes | ✅ Description saved<br>✅ Internal notes saved<br>✅ Persistence verified |
| Verify All Fields | All fields | All updated values | N/A (verification) | ✅ All changes persisted<br>✅ Data integrity maintained |

#### PartWithFees - Associated Fees

| Test Case | Part Name | Fees Added | Fee Count | Assertions Verified |
|-----------|-----------|------------|-----------|---------------------|
| Single Fee | Part with Single Fee | Shop Supplies | 1 | ✅ Part created<br>✅ Fee added & persisted<br>✅ Fee count = 1 |
| Multiple Fees | Part with Multiple Fees | Shop Supplies<br>Environmental Fee | 2 | ✅ Part created<br>✅ Both fees added<br>✅ Both persisted<br>✅ Fee count = 2 |
| Delete Fee | Part with Multiple Fees | Remove one fee | 1 | ✅ Fee removed successfully<br>✅ Deletion persisted<br>✅ Fee count = 1 |
| Verify Calculations | Part in RO | Shop Supplies<br>Environmental Fee | 2 | ✅ Fee calculations correct<br>✅ Fees applied properly<br>✅ RO totals correct |

#### PartMarkAsInventory - Inventory Tracking

| Test Case | Min Qty | Max Qty | Location | Supplier | Assertions Verified |
|-----------|---------|---------|----------|----------|---------------------|
| Mark as Inventory | 10 | 100 | Warehouse A | Auto-created | ✅ Inventory checkbox enabled<br>✅ Min/max qty saved<br>✅ Location saved<br>✅ Supplier assigned<br>✅ All fields persisted |

#### PartPricingMatrix - Automated Markup

| Test Case | Cost | Pricing Matrix 1 | Pricing Matrix 2 | Expected Price (Matrix 1) | Expected Price (Matrix 2) | Assertions Verified |
|-----------|------|------------------|------------------|---------------------------|---------------------------|---------------------|
| Pricing Matrix Calculation | $10 | 40% markup | 20% markup | $14.00 | $12.00 | ✅ Matrix 1: $10 × 1.40 = $14<br>✅ Matrix 2: $10 × 1.20 = $12<br>✅ Auto-calculation working<br>✅ Different matrices apply different markups |

#### PartDescriptionValidationRO - RO Display

| Test Case | Part Name | Description | Expected in RO | Assertions Verified |
|-----------|-----------|-------------|----------------|---------------------|
| Description Shows in RO | Part Description Test | Detailed part description for testing | Description visible | ✅ Description appears in RO<br>✅ Description field populated<br>✅ Proper display format |

#### PartROLevelUpdate ⭐ - RO-Only Updates

| Test Case | Catalog Price | Catalog Qty | Initial RO Price | Initial RO Qty | Updated RO Price | Updated RO Qty | Update Across App | Catalog After | Assertions Verified |
|-----------|---------------|-------------|------------------|----------------|------------------|----------------|-------------------|---------------|---------------------|
| RO Level Update | $75 | 2 | $75 | 2 | $85 | 3 | ❌ Unchecked | Price: $75<br>Qty: 2<br>(unchanged) | ✅ RO price updated<br>✅ RO qty updated<br>✅ Catalog unchanged<br>**Purpose:** RO-only changes |

#### PartUpdateAcrossApplication ⭐ - Cross-App Sync

| Test Case | Initial Catalog Values | RO Updated Values | Update Across App | Final Catalog Values | Assertions Verified |
|-----------|----------------------|-------------------|-------------------|---------------------|---------------------|
| Cross-App Sync | • Cost: $50<br>• Price: $85<br>• Qty: 2<br>• Description: Original | • Cost: $60<br>• Price: $95<br>• Qty: 3<br>• Description: Updated from RO | ✅ Checked | • Cost: $60<br>• Price: $95<br>• Qty: 3<br>• Description: Updated from RO | ✅ Cost: $50 → $60<br>✅ Price: $85 → $95<br>✅ Qty: 2 → 3<br>✅ Description synced<br>**Purpose:** Cross-app sync |

---

### Part Fields & Features Tested

| Field Category | Fields Tested | Special Features |
|----------------|---------------|------------------|
| **Basic Info** | Part Number, Part Name, Brand, Description, Internal Notes | Auto-generated part numbers |
| **Pricing** | Cost, Price, Default Quantity | Manual or pricing matrix |
| **Supplier** | Supplier Name, Auto-creation | Dynamic supplier creation |
| **Options** | Tax Toggle, Active/Inactive Status, Mark as Inventory | Inventory tracking optional |
| **Inventory** | Min Qty, Max Qty, Location, Reorder Point | When marked as inventory |
| **Add-ons** | Fees (multiple) | Fee association |

---

## 3. TIRE MODULE

### Test Suite Summary

| # | Test Suite | Purpose | Scenarios | Status |
|---|------------|---------|-----------|--------|
| 1 | AddTire | Create basic tire with essential fields | 2 | ✅ |
| 2 | AddTireAllParameters | Create tire with all parameters & statuses | 4 | ✅ |
| 3 | SearchTire | Search & filter functionality | 3 | ✅ |
| 4 | UpdateTire | Modify existing tire | 4 | ✅ |
| 5 | TireWithFees | Apply fees to tires | 4 | ✅ |
| 6 | TireMarkAsInventory | Inventory tracking setup | 1 | ✅ |
| 7 | TirePricingMatrix | Automated markup calculation | 1 | ✅ |
| 8 | TireROLevelUpdate ⭐ | Update price/qty in RO | 1 | ✅ |
| 9 | TireUpdateAcrossApplication ⭐ | Update from RO, sync to catalog | 1 | ✅ |
| | **TOTAL** | **9 test suites** | **21** | **✅** |

---

### Detailed Tire Test Scenarios

#### AddTire - Create Basic Tire

| Test Case | Brand | Model | Size (W/A/R) | Part Number | Cost | Price | Default Qty | Tax | Assertions Verified |
|-----------|-------|-------|--------------|-------------|------|-------|-------------|-----|---------------------|
| Tax On | Michelin | Pilot Sport 4 | 225/45R17 | AUTO-GEN | $120 | $180 | 4 | Yes | ✅ Brand/model saved<br>✅ Size validation: Width 225, Aspect 45, Rim 17<br>✅ Cost/price saved<br>✅ Tax applied<br>✅ Auto-generated PN<br>✅ Display name format: BRAND MODEL PN |
| Tax Off | Bridgestone | Turanza | 205/55R16 | AUTO-GEN | $100 | $150 | 4 | No | ✅ Brand/model saved<br>✅ Size validation<br>✅ Cost/price saved<br>✅ No tax<br>✅ Auto-generated PN |

**Display Name Format:** `{Brand} {Model} {PartNumber}` (e.g., "Michelin Pilot Sport 4 TIRE-1234")

#### AddTireAllParameters - Complete Tire Creation

| Test Case | Brand | Model | Size | Cost | Price | Default Qty | Tax | Status | Description | Assertions Verified |
|-----------|-------|-------|------|------|-------|-------------|-----|--------|-------------|---------------------|
| Active + Tax | Michelin | Pilot Sport 4S | 245/35ZR20 | $250 | $380 | 4 | Yes | Active | Ultra-high performance tire | ✅ All fields saved<br>✅ Active status<br>✅ Size components validated<br>✅ Tax persisted<br>✅ Description saved |
| Active - No Tax | Goodyear | Assurance | 215/60R16 | $90 | $135 | 4 | No | Active | All-season touring tire | ✅ All fields saved<br>✅ Active status<br>✅ Size validated<br>✅ No tax<br>✅ Description saved |
| Inactive + Tax | Dunlop | SP Sport | 195/65R15 | $70 | $105 | 4 | Yes | Inactive | Discontinued performance tire | ✅ All fields saved<br>✅ Inactive status<br>✅ Hidden from default<br>✅ Tax persisted<br>✅ Description saved |
| Inactive - No Tax | Cooper | CS5 | 185/70R14 | $60 | $90 | 4 | No | Inactive | Legacy all-season tire | ✅ All fields saved<br>✅ Inactive status<br>✅ Hidden from default<br>✅ No tax<br>✅ Description saved |

#### SearchTire - Search & Filter Functionality

| Test Case | Tire Name | Status | Active Filter | Search Method | Expected Result | Assertions Verified |
|-----------|-----------|--------|---------------|---------------|-----------------|---------------------|
| Inactive - No Results | Tire Search Inactive Test | Inactive | ON | Search by name | Not found | ✅ Not in default results<br>✅ Active filter working |
| Inactive - With Filter | Tire Search Inactive Test | Inactive | OFF | After filter toggle | Found | ✅ Found after toggle<br>✅ Inactive filter working |
| Non-Existent | NonExistentTire | N/A | ON | Search by name | No results | ✅ "No results" message<br>✅ Graceful handling |

#### UpdateTire - Modify Existing Tire

| Test Case | Fields Updated | Original Values | Updated Values | Assertions Verified |
|-----------|----------------|-----------------|----------------|---------------------|
| Update Brand/Model | Brand, Model | Brand: Michelin<br>Model: Pilot Sport | Brand: Michelin<br>Model: Pilot Sport 4S | ✅ Brand updated<br>✅ Model updated<br>✅ Display name regenerated<br>✅ Persistence verified |
| Update Price | Cost, Price | Cost: $120<br>Price: $180 | Cost: $140<br>Price: $210 | ✅ Cost: $120 → $140<br>✅ Price: $180 → $210<br>✅ Changes persisted |
| Update Description | Description, Internal Notes | Original description | Updated description<br>Updated notes | ✅ Description saved<br>✅ Internal notes saved<br>✅ Persistence verified |
| Verify All Fields | All fields | All updated values | N/A (verification) | ✅ All changes persisted<br>✅ Data integrity maintained |

#### TireWithFees - Associated Fees

| Test Case | Tire Name | Fees Added | Fee Count | Assertions Verified |
|-----------|-----------|------------|-----------|---------------------|
| Single Fee | Tire with Single Fee | Tire Disposal Fee | 1 | ✅ Tire created<br>✅ Fee added & persisted<br>✅ Fee count = 1 |
| Multiple Fees | Tire with Multiple Fees | Tire Disposal Fee<br>Environmental Fee | 2 | ✅ Tire created<br>✅ Both fees added<br>✅ Both persisted<br>✅ Fee count = 2 |
| Delete Fee | Tire with Multiple Fees | Remove one fee | 1 | ✅ Fee removed successfully<br>✅ Deletion persisted<br>✅ Fee count = 1 |
| Verify Calculations | Tire in RO | Tire Disposal Fee<br>Environmental Fee | 2 | ✅ Fee calculations correct<br>✅ Fees applied properly<br>✅ RO totals correct |

#### TireMarkAsInventory - Inventory Tracking

| Test Case | Min Qty | Max Qty | Location | Supplier | Assertions Verified |
|-----------|---------|---------|----------|----------|---------------------|
| Mark as Inventory | 20 | 200 | Tire Bay A | Auto-created | ✅ Inventory checkbox enabled<br>✅ Min/max qty saved<br>✅ Location saved<br>✅ Supplier assigned<br>✅ All fields persisted |

#### TirePricingMatrix - Automated Markup

| Test Case | Cost | Pricing Matrix 1 | Pricing Matrix 2 | Expected Price (Matrix 1) | Expected Price (Matrix 2) | Assertions Verified |
|-----------|------|------------------|------------------|---------------------------|---------------------------|---------------------|
| Pricing Matrix Calculation | $80 | 20% markup | 40% markup | $96.00 | $112.00 | ✅ Matrix 1: $80 × 1.20 = $96<br>✅ Matrix 2: $80 × 1.40 = $112<br>✅ Auto-calculation working<br>✅ Different matrices apply different markups |

#### TireROLevelUpdate ⭐ - RO-Only Updates

| Test Case | Catalog Price | Catalog Qty | Initial RO Price | Initial RO Qty | Updated RO Price | Updated RO Qty | Update Across App | Catalog After | Assertions Verified |
|-----------|---------------|-------------|------------------|----------------|------------------|----------------|-------------------|---------------|---------------------|
| RO Level Update | $180 | 4 | $180 | 4 | $200 | 6 | ❌ Unchecked | Price: $180<br>Qty: 4<br>(unchanged) | ✅ RO price updated<br>✅ RO qty updated<br>✅ Catalog unchanged<br>**Purpose:** RO-only changes |

#### TireUpdateAcrossApplication ⭐ - Cross-App Sync

| Test Case | Initial Catalog Values | RO Updated Values | Update Across App | Final Catalog Values | Assertions Verified |
|-----------|----------------------|-------------------|-------------------|---------------------|---------------------|
| Cross-App Sync | • Cost: $120<br>• Price: $180<br>• Qty: 4<br>• Description: Original | • Cost: $140<br>• Price: $210<br>• Qty: 6<br>• Description: Updated from RO | ✅ Checked | • Cost: $140<br>• Price: $210<br>• Qty: 6<br>• Description: Updated from RO | ✅ Cost: $120 → $140<br>✅ Price: $180 → $210<br>✅ Qty: 4 → 6<br>✅ Description synced<br>**Purpose:** Cross-app sync |

---

### Tire Fields & Specifications

| Field Category | Fields Tested | Format/Validation |
|----------------|---------------|-------------------|
| **Basic Info** | Brand, Model, Part Number, Description | Display name: BRAND MODEL PN |
| **Size Components** | Width (mm), Aspect Ratio (%), Rim Diameter (inches) | Format: 225/45R17 |
| **Pricing** | Cost, Price, Default Quantity | Manual or pricing matrix |
| **Options** | Tax Toggle, Active/Inactive Status, Mark as Inventory | Inventory tracking optional |
| **Inventory** | Min Qty, Max Qty, Location, Supplier | When marked as inventory |
| **Add-ons** | Fees (multiple), Tire-specific fees | Disposal, environmental |

---

## 4. FEE MODULE

### Test Suite Summary

| # | Test Suite | Purpose | Scenarios | Status |
|---|------------|---------|-----------|--------|
| 1 | AddFee | Create fees with various configurations | 7 | ✅ |
| 2 | SearchFee | Search & filter functionality | 3 | ✅ |
| 3 | UpdateFee | Modify existing fees | 4 | ✅ |
| 4 | FeeROLevelUpdate ⭐ | Update fee in RO | 1 | ✅ |
| 5 | UpdatePercentageFee | Update percentage-based fees | 3 | ✅ |
| 6 | PercentageFeeROLevelUpdate ⭐ | Percentage fee with labor association | 1 | ✅ |
| 7 | PercentageFeePartROLevelUpdate ⭐ | Percentage fee with part association | 1 | ✅ |
| 8 | PercentageFeeTireROLevelUpdate ⭐ | Percentage fee with tire association | 1 | ✅ |
| | **TOTAL** | **8 test suites** | **21** | **✅** |

---

### Detailed Fee Test Scenarios

#### AddFee - Create Fees with Various Configurations

| Test Case | Fee Name | Type | Cost | Price | Tax | Passthrough | Status | Assertions Verified |
|-----------|----------|------|------|-------|-----|-------------|--------|---------------------|
| Tax On | Environmental Fee | Fixed Dollar | $5 | $10 | Yes | No | Active | ✅ Fee created<br>✅ Fixed amount saved<br>✅ Tax enabled<br>✅ Passthrough disabled<br>✅ Active status |
| Tax Off | Shop Supplies Fee | Fixed Dollar | $8 | $15 | No | No | Active | ✅ Fee created<br>✅ Fixed amount saved<br>✅ Tax disabled<br>✅ Passthrough disabled<br>✅ Active status |
| Passthrough On | Tire Disposal Fee | Fixed Dollar | $3 | $3 | No | Yes | Active | ✅ Fee at cost (no markup)<br>✅ Passthrough enabled<br>✅ Cost = Price<br>✅ No markup applied |
| Passthrough Off | Hazmat Fee | Fixed Dollar | $10 | $20 | No | No | Active | ✅ Fee with markup<br>✅ Passthrough disabled<br>✅ Cost ≠ Price<br>✅ Markup applied |
| Active Status | Processing Fee | Fixed Dollar | $5 | $10 | No | No | Active | ✅ Fee active<br>✅ Available for selection<br>✅ Appears in search |
| Inactive Status | Legacy Fee | Fixed Dollar | $5 | $10 | No | No | Inactive | ✅ Fee inactive<br>✅ Hidden from selection<br>✅ Not in default search |
| Tax + Passthrough | Combined Fee | Fixed Dollar | $7 | $7 | Yes | Yes | Active | ✅ Both options enabled<br>✅ Taxable at cost<br>✅ No markup, but taxed |

#### Percentage Fee Types

| Test Case | Fee Name | Cost % | Price % | Association | Assertions Verified |
|-----------|----------|--------|---------|-------------|---------------------|
| Percentage Fee - Labor | Labor Surcharge | 10% | 15% | Labor | ✅ Percentage-based fee<br>✅ Cost % of labor cost<br>✅ Price % of labor price<br>✅ Association to labor item |
| Percentage Fee - Part | Part Handling | 5% | 8% | Part | ✅ Percentage-based fee<br>✅ Cost % of part cost<br>✅ Price % of part price<br>✅ Association to part item |
| Percentage Fee - Tire | Tire Mounting | 12% | 18% | Tire | ✅ Percentage-based fee<br>✅ Cost % of tire cost<br>✅ Price % of tire price<br>✅ Association to tire item |

**Percentage Fee Calculation:**
- When labor added to RO: Fee = `laborCost × costPercent` and `laborPrice × pricePercent`
- Without association: Fee shows $0.00 until associated item added

#### SearchFee - Search & Filter Functionality

| Test Case | Fee Name | Status | Active Filter | Search Method | Expected Result | Assertions Verified |
|-----------|----------|--------|---------------|---------------|-----------------|---------------------|
| Inactive - No Results | Fee Search Inactive Test | Inactive | ON | Search by name | Not found | ✅ Not in default results<br>✅ Active filter working |
| Inactive - With Filter | Fee Search Inactive Test | Inactive | OFF | After filter toggle | Found | ✅ Found after toggle<br>✅ Inactive filter working |
| Non-Existent | NonExistentFee | N/A | ON | Search by name | No results | ✅ "No results" message<br>✅ Graceful handling |

#### UpdateFee - Modify Existing Fees

| Test Case | Fields Updated | Original Values | Updated Values | Assertions Verified |
|-----------|----------------|-----------------|----------------|---------------------|
| Update Name | Fee Name | Fee Update Test | Fee Update Test - Updated | ✅ Name updated<br>✅ Persistence verified |
| Update Price | Cost, Price | Cost: $5<br>Price: $10 | Cost: $6<br>Price: $12 | ✅ Cost: $5 → $6<br>✅ Price: $10 → $12<br>✅ Changes persisted |
| Toggle Status | Active/Inactive | Active | Inactive | ✅ Status changed<br>✅ Hidden from selection<br>✅ Persistence verified |
| Verify All Fields | All fields | All updated values | N/A (verification) | ✅ All changes persisted<br>✅ Data integrity maintained |

#### FeeROLevelUpdate ⭐ - RO-Only Updates

| Test Case | Catalog Price | Catalog Qty | Initial RO Price | Initial RO Qty | Updated RO Price | Updated RO Qty | Update Across App | Catalog After | Assertions Verified |
|-----------|---------------|-------------|------------------|----------------|------------------|----------------|-------------------|---------------|---------------------|
| RO Level Update | $10 | 1 | $10 | 1 | $12 | 2 | ❌ Unchecked | Price: $10<br>Qty: 1<br>(unchanged) | ✅ RO price updated<br>✅ RO qty updated<br>✅ Catalog unchanged<br>**Purpose:** RO-only changes |

#### UpdatePercentageFee - Percentage Fee Updates

| Test Case | Fields Updated | Original Values | Updated Values | Assertions Verified |
|-----------|----------------|-----------------|----------------|---------------------|
| Update Percentages | Cost %, Price % | Cost: 10%<br>Price: 15% | Cost: 12%<br>Price: 18% | ✅ Cost %: 10 → 12<br>✅ Price %: 15 → 18<br>✅ Changes persisted<br>✅ Recalculation verified |
| Update Association | Associated Item | Labor | Part | ✅ Association changed<br>✅ Fee recalculates based on new item<br>✅ Persistence verified |
| Update Description | Description, Notes | Original description | Updated description | ✅ Description saved<br>✅ Internal notes saved<br>✅ Persistence verified |

#### PercentageFeeROLevelUpdate ⭐ - Labor Association

| Test Case | Fee Type | Cost % | Price % | Labor Cost | Labor Price | Expected Fee Cost | Expected Fee Price | Assertions Verified |
|-----------|----------|--------|---------|------------|-------------|-------------------|--------------------|--------------------|
| Percentage Fee with Labor | Percentage | 10% | 15% | $50 | $90 | $5 (10% of $50) | $13.50 (15% of $90) | ✅ Fee shows $0 without labor<br>✅ Fee auto-populates with labor<br>✅ Cost calculation correct<br>✅ Price calculation correct<br>✅ Per-unit display in RO |

#### PercentageFeePartROLevelUpdate ⭐ - Part Association

| Test Case | Fee Type | Cost % | Price % | Part Cost | Part Price | Expected Fee Cost | Expected Fee Price | Assertions Verified |
|-----------|----------|--------|---------|-----------|------------|-------------------|--------------------|--------------------|
| Percentage Fee with Part | Percentage | 5% | 8% | $45 | $75 | $2.25 (5% of $45) | $6.00 (8% of $75) | ✅ Fee shows $0 without part<br>✅ Fee auto-populates with part<br>✅ Cost calculation correct<br>✅ Price calculation correct<br>✅ Per-unit display in RO |

#### PercentageFeeTireROLevelUpdate ⭐ - Tire Association

| Test Case | Fee Type | Cost % | Price % | Tire Cost | Tire Price | Expected Fee Cost | Expected Fee Price | Assertions Verified |
|-----------|----------|--------|---------|-----------|------------|-------------------|--------------------|--------------------|
| Percentage Fee with Tire | Percentage | 12% | 18% | $120 | $180 | $14.40 (12% of $120) | $32.40 (18% of $180) | ✅ Fee shows $0 without tire<br>✅ Fee auto-populates with tire<br>✅ Cost calculation correct<br>✅ Price calculation correct<br>✅ Per-unit display in RO |

---

### Fee Types & Calculation Logic

| Fee Type | Calculation Method | Display Format | Business Logic |
|----------|-------------------|----------------|----------------|
| **Fixed Dollar** | Flat amount per item | $10.00 × qty | Simple multiplication |
| **Percentage - Labor** | % of associated labor cost/price | 10% of labor | Requires labor association |
| **Percentage - Part** | % of associated part cost/price | 5% of part | Requires part association |
| **Percentage - Tire** | % of associated tire cost/price | 12% of tire | Requires tire association |
| **Passthrough** | Cost = Price (no markup) | $3.00 (at cost) | No profit margin |
| **Taxable** | Subject to sales tax | $10.00 + tax | Tax applied at checkout |

---

## 5. DISCOUNT MODULE

### Test Suite Summary

| # | Test Suite | Purpose | Scenarios | Status |
|---|------------|---------|-----------|--------|
| **A. Percentage Discounts - RO Level** |
| 1 | AddDiscount | Create percentage-based RO-level discounts | 2 | ✅ |
| 2 | AddDiscountPercentageROLevel | Create & apply percentage discounts in RO | 3 | ✅ |
| 3 | SearchDiscount | Search & filter discounts | 3 | ✅ |
| 4 | UpdateDiscount | Update percentage discount details | 6 | ✅ |
| 5 | DiscountROLevelUpdate ⭐ | Update discount values at RO level | 1 | ✅ |
| 6 | DiscountUpdateAcrossApplication ⭐ | Verify discount sync across app | 1 | ✅ |
| **B. Dollar Discounts - RO Level** |
| 7 | AddDiscountDollarROLevel | Create & apply dollar discounts in RO | 3 | ✅ |
| 8 | UpdateDiscountDollar | Update dollar discount details | 5 | ✅ |
| 9 | DiscountDollarROLevelUpdate ⭐ | Update dollar discount at RO level | 1 | ✅ |
| 10 | DiscountDollarUpdateAcrossApplication ⭐ | Verify dollar discount sync | 1 | ✅ |
| **C. Service Level Percentage Discounts** |
| 11 | AddDiscountServiceLevelPercentage | Create service-level % discounts | 4 | ✅ |
| 12 | SearchDiscountServiceLevelPercentage | Search service-level % discounts | 4 | ✅ |
| 13 | UpdateDiscountServiceLevelPercentage | Update service-level % discounts | 5 | ✅ |
| 14 | ValidateDiscountServiceLevelPercentage | Validate required fields | 3 | ✅ |
| 15 | DuplicateDiscountServiceLevelPercentage | Test duplicate prevention | 2 | ✅ |
| **D. Service Level Dollar Discounts** |
| 16 | AddDiscountServiceLevelDollar | Create service-level $ discounts | 4 | ✅ |
| 17 | SearchDiscountServiceLevelDollar | Search service-level $ discounts | 4 | ✅ |
| 18 | UpdateDiscountServiceLevelDollar | Update service-level $ discounts | 4 | ✅ |
| | **TOTAL** | **18 test suites** | **55** | **✅** |

---

### A. Percentage Discounts - RO Level

#### AddDiscount - Create RO-Level Discounts

| Test Case | Discount Name | Percentage | Max Discount | Start Date | End Date | Assertions Verified |
|-----------|---------------|------------|--------------|------------|----------|---------------------|
| Promotional Discount | Spring Sale | 15% | $50 | 2026-03-01 | 2026-03-31 | ✅ Name saved<br>✅ Percentage: 15%<br>✅ Max cap: $50<br>✅ Dates saved<br>✅ Active status |
| High Value Discount | VIP Discount | 25% | $100 | 2026-01-01 | 2026-12-31 | ✅ Name saved<br>✅ Percentage: 25%<br>✅ Max cap: $100<br>✅ Dates saved<br>✅ Active status |

#### AddDiscountPercentageROLevel - Apply in RO

| Test Case | Discount Name | Percentage | Max Discount | Status | RO Application | Assertions Verified |
|-----------|---------------|------------|--------------|--------|----------------|---------------------|
| Active Discount | Active RO Discount | 20% | $75 | Active | Applied to RO | ✅ Discount selectable<br>✅ Applies to RO total<br>✅ Max cap enforced<br>✅ Calculation correct |
| Inactive Discount | Inactive RO Discount | 10% | $30 | Inactive | Not selectable | ✅ Not in dropdown<br>✅ Cannot be applied<br>✅ Inactive filter working |
| High Value | High Value Discount | 30% | $150 | Active | Applied to RO | ✅ Large discount applies<br>✅ Max cap enforced<br>✅ Calculation correct |

**Discount Calculation:**
- Discount Amount = `min(ROTotal × percentage, maxDiscount)`
- Example: RO Total $1000, 15% discount with $50 max → Discount = min($150, $50) = $50

#### SearchDiscount - Search & Filter

| Test Case | Discount Name | Status | Active Filter | Search Method | Expected Result | Assertions Verified |
|-----------|---------------|--------|---------------|---------------|-----------------|---------------------|
| Inactive - No Results | Discount Search Inactive | Inactive | ON | Search by name | Not found | ✅ Not in default results<br>✅ Active filter working |
| Inactive - With Filter | Discount Search Inactive | Inactive | OFF | After filter toggle | Found | ✅ Found after toggle<br>✅ Inactive filter working |
| Non-Existent | NonExistentDiscount | N/A | ON | Search by name | No results | ✅ "No results" message<br>✅ Graceful handling |

#### UpdateDiscount - Modify Percentage Discounts

| Test Case | Fields Updated | Original Values | Updated Values | Assertions Verified |
|-----------|----------------|-----------------|----------------|---------------------|
| Update Name | Discount Name | Discount Update Test | Discount Update Test - Updated | ✅ Name updated<br>✅ Persistence verified |
| Update Percentage | Percentage Value | 15% | 20% | ✅ Percentage: 15 → 20<br>✅ Recalculation verified<br>✅ Changes persisted |
| Update Max Discount | Max Discount Cap | $50 | $75 | ✅ Max cap: $50 → $75<br>✅ New cap enforced<br>✅ Changes persisted |
| Update Description | Description, Notes | Original description | Updated description | ✅ Description saved<br>✅ Internal notes saved<br>✅ Persistence verified |
| Toggle Status | Active/Inactive | Active | Inactive | ✅ Status changed<br>✅ Hidden from selection<br>✅ Persistence verified |
| Update All Fields | All fields | All original values | All updated values | ✅ All changes persisted<br>✅ Data integrity maintained |

#### DiscountROLevelUpdate ⭐ - RO-Only Updates

| Test Case | Catalog Percentage | Catalog Max | Initial RO % | Initial RO Max | Updated RO % | Updated RO Max | Update Across App | Catalog After | Assertions Verified |
|-----------|-------------------|-------------|--------------|----------------|--------------|----------------|-------------------|---------------|---------------------|
| RO Level Update | 15% | $50 | 15% | $50 | 20% | $75 | ❌ Unchecked | %: 15<br>Max: $50<br>(unchanged) | ✅ RO % updated<br>✅ RO max updated<br>✅ Catalog unchanged<br>**Purpose:** RO-only changes |

#### DiscountUpdateAcrossApplication ⭐ - Cross-App Sync

| Test Case | Initial Catalog Values | RO Updated Values | Update Across App | Final Catalog Values | Assertions Verified |
|-----------|----------------------|-------------------|-------------------|---------------------|---------------------|
| Cross-App Sync | • Percentage: 15%<br>• Max: $50<br>• Description: Original | • Percentage: 20%<br>• Max: $75<br>• Description: Updated from RO | ✅ Checked | • Percentage: 20%<br>• Max: $75<br>• Description: Updated from RO | ✅ %: 15 → 20<br>✅ Max: $50 → $75<br>✅ Description synced<br>**Purpose:** Cross-app sync |

---

### B. Dollar Discounts - RO Level

#### AddDiscountDollarROLevel - Apply Dollar Discounts

| Test Case | Discount Name | Dollar Amount | Status | RO Application | Assertions Verified |
|-----------|---------------|---------------|--------|----------------|---------------------|
| Small Dollar Discount | $10 Off Discount | $10 | Active | Applied to RO | ✅ $10 deducted from total<br>✅ Fixed amount applied<br>✅ Calculation correct |
| Medium Dollar Discount | $25 Off Discount | $25 | Active | Applied to RO | ✅ $25 deducted from total<br>✅ Fixed amount applied<br>✅ Calculation correct |
| Large Dollar Discount | $50 Off Discount | $50 | Active | Applied to RO | ✅ $50 deducted from total<br>✅ Fixed amount applied<br>✅ Calculation correct |

**Discount Calculation:**
- Discount Amount = `Fixed Dollar Amount`
- Example: RO Total $500, $25 discount → Final Total = $475

#### UpdateDiscountDollar - Modify Dollar Discounts

| Test Case | Fields Updated | Original Values | Updated Values | Assertions Verified |
|-----------|----------------|-----------------|----------------|---------------------|
| Update Name | Discount Name | Dollar Discount Test | Dollar Discount - Updated | ✅ Name updated<br>✅ Persistence verified |
| Change Dollar Amount | Dollar Amount | $10 | $15 | ✅ Amount: $10 → $15<br>✅ New amount applied<br>✅ Changes persisted |
| Update Description | Description, Notes | Original description | Updated description | ✅ Description saved<br>✅ Internal notes saved<br>✅ Persistence verified |
| Toggle Status | Active/Inactive | Active | Inactive | ✅ Status changed<br>✅ Hidden from selection<br>✅ Persistence verified |
| Update All Fields | All fields | All original values | All updated values | ✅ All changes persisted<br>✅ Data integrity maintained |

#### DiscountDollarROLevelUpdate ⭐ - RO-Only Updates

| Test Case | Catalog Amount | Initial RO Amount | Updated RO Amount | Update Across App | Catalog After | Assertions Verified |
|-----------|----------------|-------------------|-------------------|-------------------|---------------|---------------------|
| RO Level Update | $10 | $10 | $15 | ❌ Unchecked | $10 (unchanged) | ✅ RO amount updated<br>✅ Catalog unchanged<br>**Purpose:** RO-only changes |

#### DiscountDollarUpdateAcrossApplication ⭐ - Cross-App Sync

| Test Case | Initial Catalog Values | RO Updated Values | Update Across App | Final Catalog Values | Assertions Verified |
|-----------|----------------------|-------------------|-------------------|---------------------|---------------------|
| Cross-App Sync | • Amount: $10<br>• Description: Original | • Amount: $15<br>• Description: Updated from RO | ✅ Checked | • Amount: $15<br>• Description: Updated from RO | ✅ Amount: $10 → $15<br>✅ Description synced<br>**Purpose:** Cross-app sync |

---

### C. Service Level Percentage Discounts

#### AddDiscountServiceLevelPercentage - Service-Level Creation

| Test Case | Discount Name | Percentage | Max Discount | Status | Application | Assertions Verified |
|-----------|---------------|------------|--------------|--------|-------------|---------------------|
| Standard Rate | Service Level 15% | 15% | $50 | Active | Per service | ✅ Name saved<br>✅ Percentage: 15%<br>✅ Max cap: $50<br>✅ Service-level application<br>✅ Active status |
| Low Rate | Service Level 5% | 5% | $20 | Active | Per service | ✅ Low percentage applies<br>✅ Small max cap<br>✅ Service-level application |
| High Rate | Service Level 25% | 25% | $100 | Active | Per service | ✅ High percentage applies<br>✅ Large max cap<br>✅ Service-level application |
| Inactive | Service Level Inactive | 10% | $30 | Inactive | Not selectable | ✅ Inactive status<br>✅ Hidden from selection<br>✅ Not in default search |

**Service Level vs RO Level:**
- **Service Level:** Applied to individual service within RO
- **RO Level:** Applied to entire RO total

#### SearchDiscountServiceLevelPercentage - Search Functionality

| Test Case | Discount Name | Status | Active Filter | Search Method | Expected Result | Assertions Verified |
|-----------|---------------|--------|---------------|---------------|-----------------|---------------------|
| Search Active | Active Service Discount | Active | ON | Search by name | Found | ✅ Appears in results<br>✅ Active filter working |
| Search Inactive | Inactive Service Discount | Inactive | ON | Search by name | Not found | ✅ Not in default results<br>✅ Active filter working |
| Search Non-Existent | NonExistent | N/A | ON | Search by name | No results | ✅ "No results" message<br>✅ Graceful handling |
| Partial Name Search | Service Discount Partial | Active | ON | Partial string | Found | ✅ Partial match works<br>✅ Search flexibility |

#### UpdateDiscountServiceLevelPercentage - Modify Service-Level Discounts

| Test Case | Fields Updated | Original Values | Updated Values | Assertions Verified |
|-----------|----------------|-----------------|----------------|---------------------|
| Update Percentage | Percentage Value | 15% | 20% | ✅ Percentage: 15 → 20<br>✅ Recalculation verified<br>✅ Changes persisted |
| Update Max Discount | Max Discount Cap | $50 | $75 | ✅ Max cap: $50 → $75<br>✅ New cap enforced<br>✅ Changes persisted |
| Update Description | Description, Notes | Original description | Updated description | ✅ Description saved<br>✅ Internal notes saved<br>✅ Persistence verified |
| Toggle Status | Active/Inactive | Active | Inactive | ✅ Status changed<br>✅ Hidden from selection<br>✅ Persistence verified |
| Update All Fields | All fields | All original values | All updated values | ✅ All changes persisted<br>✅ Data integrity maintained |

#### ValidateDiscountServiceLevelPercentage - Required Field Validation

| Test Case | Missing Field | Submission Attempt | Expected Behavior | Assertions Verified |
|-----------|---------------|-------------------|-------------------|---------------------|
| Missing Name | Discount Name | Click Save | Validation error | ✅ Error message shown<br>✅ "Name required"<br>✅ Form not submitted |
| Missing Percentage | Percentage Value | Click Save | Validation error | ✅ Error message shown<br>✅ "Percentage required"<br>✅ Form not submitted |
| Missing Max Discount | Max Discount | Click Save | Validation error | ✅ Error message shown<br>✅ "Max discount required"<br>✅ Form not submitted |

#### DuplicateDiscountServiceLevelPercentage - Duplicate Prevention

| Test Case | Action | Discount Name | Expected Behavior | Assertions Verified |
|-----------|--------|---------------|-------------------|---------------------|
| Create Original | Create discount | Original Service Discount | Success | ✅ Discount created<br>✅ Name unique<br>✅ Success toast |
| Attempt Duplicate | Create with same name | Original Service Discount | Error/Prevented | ✅ Duplicate prevented<br>✅ Error message<br>✅ Form not submitted |

---

### D. Service Level Dollar Discounts

#### AddDiscountServiceLevelDollar - Service-Level Dollar Creation

| Test Case | Discount Name | Dollar Amount | Status | Application | Assertions Verified |
|-----------|---------------|---------------|--------|-------------|---------------------|
| Small Amount | Service $10 Off | $10 | Active | Per service | ✅ $10 deducted from service<br>✅ Fixed amount applied<br>✅ Service-level application |
| Medium Amount | Service $25 Off | $25 | Active | Per service | ✅ $25 deducted from service<br>✅ Fixed amount applied<br>✅ Service-level application |
| Large Amount | Service $50 Off | $50 | Active | Per service | ✅ $50 deducted from service<br>✅ Fixed amount applied<br>✅ Service-level application |
| Inactive | Service Dollar Inactive | $20 | Inactive | Not selectable | ✅ Inactive status<br>✅ Hidden from selection<br>✅ Not in default search |

#### SearchDiscountServiceLevelDollar - Search Functionality

| Test Case | Discount Name | Status | Active Filter | Search Method | Expected Result | Assertions Verified |
|-----------|---------------|--------|---------------|---------------|-----------------|---------------------|
| Search Active | Active Dollar Service Discount | Active | ON | Search by name | Found | ✅ Appears in results<br>✅ Active filter working |
| Search Inactive | Inactive Dollar Service Discount | Inactive | ON | Search by name | Not found | ✅ Not in default results<br>✅ Active filter working |
| Search Non-Existent | NonExistent | N/A | ON | Search by name | No results | ✅ "No results" message<br>✅ Graceful handling |
| Partial Name Search | Dollar Discount Partial | Active | ON | Partial string | Found | ✅ Partial match works<br>✅ Search flexibility |

#### UpdateDiscountServiceLevelDollar - Modify Service-Level Dollar Discounts

| Test Case | Fields Updated | Original Values | Updated Values | Assertions Verified |
|-----------|----------------|-----------------|----------------|---------------------|
| Update Dollar Amount | Dollar Amount | $10 | $15 | ✅ Amount: $10 → $15<br>✅ New amount applied<br>✅ Changes persisted |
| Update Description | Description, Notes | Original description | Updated description | ✅ Description saved<br>✅ Internal notes saved<br>✅ Persistence verified |
| Toggle Status | Active/Inactive | Active | Inactive | ✅ Status changed<br>✅ Hidden from selection<br>✅ Persistence verified |
| Update All Fields | All fields | All original values | All updated values | ✅ All changes persisted<br>✅ Data integrity maintained |

---

### Discount Types Comparison

| Discount Type | Scope | Calculation | Max Cap | Use Case |
|---------------|-------|-------------|---------|----------|
| **RO Level Percentage** | Entire RO | % of RO total | Yes | Promotional sales, bulk discounts |
| **RO Level Dollar** | Entire RO | Fixed amount | N/A | Coupons, flat discounts |
| **Service Level Percentage** | Per Service | % of service total | Yes | Service-specific promotions |
| **Service Level Dollar** | Per Service | Fixed amount | N/A | Service-specific coupons |

**Application Logic:**
- RO Level: Applied once to final RO total
- Service Level: Applied individually to each service in RO
- Max Cap: Prevents excessive discounts on high-value orders
- Active/Inactive: Controls availability in selection dropdowns

---

## 6. FLAT RATE MODULE

### Test Suite Summary

| # | Test Suite | Purpose | Scenarios | Status |
|---|------------|---------|-----------|--------|
| 1 | AddFlatRate | Create flat rate packages with multiple items | 2 | ✅ |
| 2 | ValidateTaxableFlatRate | Validate taxable status in RO | 1 | ✅ |
| 3 | SaveFlatRateAsCannedService | Convert flat rate to canned service | 1 | ✅ |
| 4 | UpdateFlatRateAcrossApplication ⭐ | Update from RO, sync to catalog | 1 | ✅ |
| 5 | ValidateUpdatedLaborPriceInFlatRate | Verify labor price updates in flat rate | 1 | ✅ |
| 6 | ValidateUpdatedPartPriceInFlatRate | Verify part price updates in flat rate | 1 | ✅ |
| 7 | ValidateUpdatedTirePriceInFlatRate | Verify tire price updates in flat rate | 1 | ✅ |
| | **TOTAL** | **7 test suites** | **8** | **✅** |

---

### Detailed Flat Rate Test Scenarios

#### AddFlatRate - Create Flat Rate Packages

| Test Case | Flat Rate Name | Amount | Items Included | Description Display | Qty Display | Status | Assertions Verified |
|-----------|----------------|--------|----------------|---------------------|-------------|--------|---------------------|
| Multiple Items | Complete Service Package | $2000 | • Labor: Oil Change<br>• Part: Brake Pads<br>• Tire: Michelin<br>• Fee: Shop Supplies | Enabled | Enabled | Active | ✅ Flat rate created<br>✅ Fixed amount: $2000<br>✅ All 4 items added<br>✅ Description display enabled<br>✅ Qty display enabled<br>✅ Package structure saved |
| Inactive Package | Discontinued Package | $1500 | • Labor<br>• Part<br>• Tire | Enabled | Enabled | Inactive | ✅ Flat rate created<br>✅ Fixed amount: $1500<br>✅ All items added<br>✅ Inactive status<br>✅ Not available for selection |

**Flat Rate Concept:**
- Fixed price regardless of individual item costs
- Bundles multiple catalog items into single package
- Customer pays flat rate amount, not sum of individual items
- Useful for standardized service packages

#### ValidateTaxableFlatRate - Tax Validation in RO

| Test Case | Flat Rate Items | Taxable Items | Non-Taxable Items | Expected Behavior | Assertions Verified |
|-----------|-----------------|---------------|-------------------|-------------------|---------------------|
| Mixed Taxability | • Labor (taxable)<br>• Part (taxable)<br>• Tire (non-taxable)<br>• Fee (non-taxable) | Labor, Part | Tire, Fee | Only taxable items taxed | ✅ Labor taxed<br>✅ Part taxed<br>✅ Tire not taxed<br>✅ Fee not taxed<br>✅ Proper tax calculation in RO |

#### SaveFlatRateAsCannedService - Conversion to Canned Service

| Test Case | Source | Flat Rate Amount | Items | Conversion Target | Assertions Verified |
|-----------|--------|------------------|-------|-------------------|---------------------|
| Save from RO | RO | $2000 | Labor, Part, Tire, Fee | Canned Service | ✅ Flat rate added to RO<br>✅ Saved as canned service<br>✅ Canned service created<br>✅ All items transferred<br>✅ Searchable in catalog |

#### UpdateFlatRateAcrossApplication ⭐ - Cross-App Sync

| Test Case | Initial Catalog Values | RO Updated Values | Update Across App | Final Catalog Values | Assertions Verified |
|-----------|----------------------|-------------------|-------------------|---------------------|---------------------|
| Cross-App Sync | • Amount: $2000<br>• Description: Original<br>• Items: 4 | • Amount: $2200<br>• Description: Updated from RO<br>• Items: modified | ✅ Checked | • Amount: $2200<br>• Description: Updated from RO<br>• Items: updated | ✅ Amount: $2000 → $2200<br>✅ Description synced<br>✅ Item changes propagated<br>**Purpose:** Cross-app sync |

#### ValidateUpdatedLaborPriceInFlatRate - Labor Price Propagation

| Test Case | Flat Rate | Labor in Flat Rate | Original Labor Price | Updated Labor Price | Expected Flat Rate Impact | Assertions Verified |
|-----------|-----------|-------------------|---------------------|---------------------|---------------------------|---------------------|
| Labor Price Update | Complete Service Package | Oil Change Service | • BillHrs: 2<br>• Rate: $60<br>• Price: $120 | • BillHrs: 3<br>• Rate: $60<br>• Price: $180 | Flat rate total recalculated | ✅ Labor price updated in catalog<br>✅ Flat rate detects change<br>✅ Flat rate total recalculated<br>✅ New labor price reflected<br>**Purpose:** Item price sync |

**Calculation:**
- Original Flat Rate: $2000 (includes labor @ $120)
- Updated Labor: $180 (+$60)
- Updated Flat Rate: $2060 (recalculated)

#### ValidateUpdatedPartPriceInFlatRate - Part Price Propagation

| Test Case | Flat Rate | Part in Flat Rate | Original Part | Updated Part | Pricing Matrix | Expected Flat Rate Impact | Assertions Verified |
|-----------|-----------|------------------|---------------|--------------|----------------|---------------------------|---------------------|
| Part Price Update | Complete Service Package | Brake Pad Set | • Cost: $50<br>• Price: $42<br>• Qty: 10 | • Cost: auto<br>• Price: $36<br>• Qty: 10 | Matrix 1 → Matrix 2 | Flat rate total recalculated | ✅ Part pricing matrix changed<br>✅ Price: $42 → $36<br>✅ Flat rate detects change<br>✅ Flat rate total recalculated<br>✅ Subtotal: $360 (36 × 10)<br>**Purpose:** Matrix price sync |

**Calculation:**
- Original: $42/part × 10 = $420
- Updated: $36/part × 10 = $360 (−$60)
- Flat Rate: Recalculated with new part price

#### ValidateUpdatedTirePriceInFlatRate - Tire Price Propagation

| Test Case | Flat Rate | Tire in Flat Rate | Original Tire | Updated Tire | Pricing Matrix | Expected Flat Rate Impact | Assertions Verified |
|-----------|-----------|------------------|---------------|--------------|----------------|---------------------------|---------------------|
| Tire Price Update | Complete Service Package | Michelin Pilot Sport | • Cost: $80<br>• Price: $96<br>• Qty: 4 | • Cost: auto<br>• Price: $112<br>• Qty: 4 | Matrix 1 → Matrix 2 | Flat rate total recalculated | ✅ Tire pricing matrix changed<br>✅ Price: $96 → $112<br>✅ Flat rate detects change<br>✅ Flat rate total recalculated<br>✅ Subtotal: $448 (112 × 4)<br>**Purpose:** Matrix price sync |

**Calculation:**
- Original: $96/tire × 4 = $384
- Updated: $112/tire × 4 = $448 (+$64)
- Flat Rate: Recalculated with new tire price

---

### Flat Rate Features & Business Logic

| Feature | Description | Benefit |
|---------|-------------|---------|
| **Fixed Pricing** | Single flat amount regardless of item costs | Simplified pricing for customers |
| **Multi-Item Bundling** | Combines labor, parts, tires, fees | Complete service packages |
| **Description Display** | Show item descriptions in RO | Transparency for customers |
| **Quantity Display** | Show item quantities in RO | Clear itemization |
| **Tax Handling** | Individual item taxability preserved | Proper tax calculation |
| **Price Propagation** | Item price updates affect flat rate total | Dynamic pricing accuracy |
| **Conversion to Canned Service** | Save flat rate as reusable canned service | Streamlined workflow |

---

## 7. CANNED SERVICES MODULE

### Test Suite Summary

| # | Test Suite | Purpose | Scenarios | Status |
|---|------------|---------|-----------|--------|
| 1 | CreateCannedService | Create canned services with various item combinations | 5 | ✅ |
| 2 | CreateCannedServiceFromRO | Create canned service directly from RO | 1 | ✅ |
| 3 | UpdateCannedService | Update existing canned services | 1 | ✅ |
| 4 | ValidateUpdatedLaborPriceInCannedService | Verify labor price updates in canned service | 1 | ✅ |
| 5 | ValidateUpdatedPartPriceInCannedService | Verify part price updates in canned service | 1 | ✅ |
| 6 | ValidateUpdatedTirePriceInCannedService | Verify tire price updates in canned service | 1 | ✅ |
| | **TOTAL** | **6 test suites** | **10** | **✅** |

---

### Detailed Canned Service Test Scenarios

#### CreateCannedService - Various Item Combinations

| Test Case | Service Name | Items Included | Category | Description | Assertions Verified |
|-----------|--------------|----------------|----------|-------------|---------------------|
| Comprehensive Package | Complete Auto Service | • Part: Brake Pads<br>• Labor: Oil Change<br>• Tire: Michelin<br>• Flat Rate: Package | Maintenance | Full service package | ✅ Service created<br>✅ All 4 item types added<br>✅ Category assigned<br>✅ Description saved<br>✅ All items persisted |
| With Fee | Service with Fee | • Labor<br>• Part<br>• Fee: Shop Supplies | Maintenance | Service including fee | ✅ Service created<br>✅ Fee properly associated<br>✅ Fee calculations correct |
| Minimal | Basic Service | • Part<br>• Labor | Maintenance | Minimal required items | ✅ Service created<br>✅ Minimum items sufficient<br>✅ Functional service |
| Non-Taxable Items | Non-Taxable Service | • Part (non-taxable)<br>• Labor (non-taxable) | Maintenance | Tax-exempt service | ✅ Service created<br>✅ Tax calculations exclude items<br>✅ Proper tax handling |
| Inactive | Inactive Service | • Part<br>• Labor | Maintenance | Not available | ✅ Service created<br>✅ Inactive status<br>✅ Not selectable in RO |

**Canned Service Concept:**
- Pre-configured service packages
- Reusable across multiple ROs
- Standard pricing and itemization
- Faster RO creation workflow

#### CreateCannedServiceFromRO - Direct Creation

| Test Case | Source | Service Built in RO | Items Added | Save Action | Expected Result | Assertions Verified |
|-----------|--------|---------------------|-------------|-------------|-----------------|---------------------|
| Create from RO | RO | Build custom service | • Part: Brake Pad Set<br>• Labor: Service time<br>• Other items | Save as Canned Service | Appears in catalog | ✅ Service built in RO<br>✅ Saved as canned service<br>✅ Service name entered<br>✅ Appears in catalog<br>✅ Searchable<br>✅ Reusable |

**Workflow:**
1. Open RO
2. Add customer & vehicle
3. Click "+ Service" button
4. Add items (part, labor, tire, fee)
5. Click three dots menu
6. Select "Save as Canned Service"
7. Enter service name
8. Click Save
9. Service now in catalog

#### UpdateCannedService - Modify Existing Services

| Test Case | Fields Updated | Original Values | Updated Values | Assertions Verified |
|-----------|----------------|-----------------|----------------|---------------------|
| Update Title & Quantities | Service name, Item quantities | • Name: Canned Service Test<br>• Part qty: 2<br>• Labor qty: 1 | • Name: Canned Service Test - Updated<br>• Part qty: 3<br>• Labor qty: 2 | ✅ Name updated<br>✅ Part qty: 2 → 3<br>✅ Labor qty: 1 → 2<br>✅ Changes persisted<br>✅ Service functional |

#### ValidateUpdatedLaborPriceInCannedService - Labor Price Propagation

| Test Case | Canned Service | Labor in Service | Original Labor | Updated Labor | Update Method | Expected Service Impact | Assertions Verified |
|-----------|----------------|------------------|----------------|---------------|---------------|------------------------|---------------------|
| Labor Price Update | Service with Labor | Oil Change Service | • BillHrs: 2<br>• Rate: $60<br>• Price: $120 | • BillHrs: 3<br>• Rate: $60<br>• Price: $180 | Update billable hours in catalog | Service total recalculated | ✅ Labor created: 2 hours<br>✅ Added to canned service<br>✅ Labor updated: 3 hours<br>✅ Canned service reflects 3 hours<br>✅ Total recalculated<br>**Key:** Canned services use **billable hours**, flat rates use **estimated hours** |

**Important Distinction:**
- **Canned Services:** Use billable hours from labor
- **Flat Rates:** Use estimated hours from labor
- This test validates canned service uses correct hour type

#### ValidateUpdatedPartPriceInCannedService - Part Price Propagation

| Test Case | Canned Service | Part in Service | Original Part | Updated Part | Update Method | Expected Service Impact | Assertions Verified |
|-----------|----------------|-----------------|---------------|--------------|---------------|------------------------|---------------------|
| Part Price Update | Service with Part | Brake Pad Set | • Initial manual: $50<br>• Matrix 1: $42<br>• Qty: 10 | • Matrix 2: $36<br>• Qty: 10 | Select different pricing matrix | Service total recalculated | ✅ Part created with pricing matrix<br>✅ Matrix 1 applied: $42<br>✅ Added to canned service (qty 10)<br>✅ Part updated with Matrix 2: $36<br>✅ Canned service reflects $36<br>✅ Subtotal: $360 (36 × 10)<br>**Purpose:** Pricing matrix propagation |

**Pricing Matrix Flow:**
1. Create part with manual price $50
2. Select pricing matrix 1 → Auto-calculates to $42
3. Add to canned service (qty 10) → Subtotal $420
4. Update part: Select pricing matrix 2 → Auto-calculates to $36
5. Check canned service → Subtotal updated to $360

#### ValidateUpdatedTirePriceInCannedService - Tire Price Propagation

| Test Case | Canned Service | Tire in Service | Original Tire | Updated Tire | Update Method | Expected Service Impact | Assertions Verified |
|-----------|----------------|-----------------|---------------|--------------|---------------|------------------------|---------------------|
| Tire Price Update | Service with Tire | Michelin Pilot Sport | • Initial manual: $120<br>• Matrix 1: $96<br>• Qty: 4 | • Matrix 2: $112<br>• Qty: 4 | Select different pricing matrix | Service total recalculated | ✅ Tire created with pricing matrix<br>✅ Matrix 1 applied: $96<br>✅ Added to canned service (qty 4)<br>✅ Tire updated with Matrix 2: $112<br>✅ Canned service reflects $112<br>✅ Subtotal: $448 (112 × 4)<br>**Purpose:** Pricing matrix propagation |

**Pricing Matrix Flow:**
1. Create tire with manual price $120
2. Select pricing matrix 1 → Auto-calculates to $96
3. Add to canned service (qty 4) → Subtotal $384
4. Update tire: Select pricing matrix 2 → Auto-calculates to $112
5. Check canned service → Subtotal updated to $448

---

### Canned Service Features

| Feature | Description | Business Value |
|---------|-------------|----------------|
| **Multi-Item Packages** | Combine multiple catalog items | Complete service offerings |
| **Reusability** | Use same service across multiple ROs | Time savings, consistency |
| **Dynamic Pricing** | Item price updates propagate to service | Pricing accuracy |
| **Category Assignment** | Organize services by category | Easy navigation |
| **Create from RO** | Build custom service, save for reuse | Workflow efficiency |
| **Billable Hours** | Uses labor billable hours (not estimated) | Proper pricing calculation |
| **Pricing Matrix Sync** | Part/tire price changes update service | Automated price management |

---

## 8. INSPECTION MODULE

### Test Suite Summary

| # | Test Suite | Purpose | Scenarios | Status |
|---|------------|---------|-----------|--------|
| 1 | AddInspection | Create inspection items with categories | 1 | ✅ |
| 2 | SearchInspection | Search for inspection items | 2 | ✅ |
| 3 | UpdateInspection | Update existing inspection items | 4 | ✅ |
| | **TOTAL** | **3 test suites** | **7** | **✅** |

---

### Detailed Inspection Test Scenarios

#### AddInspection - Create Inspection Items

| Test Case | Item Name | Category | Note | Checkboxes Enabled | Assertions Verified |
|-----------|-----------|----------|------|--------------------|---------------------|
| Complete Inspection | Brake System Check | Safety | Inspect brake pads, rotors, calipers, and fluid levels | 3 checkboxes | ✅ Inspection created<br>✅ Category assigned<br>✅ Note saved<br>✅ 3 checkboxes configured<br>✅ All fields persisted |

**Inspection Checkboxes:**
- Pass ✓
- Needs Attention ⚠️
- Failed ✗

#### SearchInspection - Search Functionality

| Test Case | Inspection Name | Status | Search Method | Expected Result | Assertions Verified |
|-----------|-----------------|--------|---------------|-----------------|---------------------|
| Search Active | Active Inspection Test | Active | Search by name | Found | ✅ Appears in results<br>✅ Search working<br>✅ Data matches |
| Search Non-Existent | NonExistentInspection | N/A | Search by name | No results | ✅ "No results" message<br>✅ Graceful handling |

#### UpdateInspection - Modify Inspection Items

| Test Case | Fields Updated | Original Values | Updated Values | Assertions Verified |
|-----------|----------------|-----------------|----------------|---------------------|
| Update Name | Item Name | Inspection Update Test | Inspection Update Test - Updated | ✅ Name updated<br>✅ Persistence verified |
| Update Category | Category | Safety | Maintenance | ✅ Category changed<br>✅ Reassignment successful<br>✅ Persistence verified |
| Update Note | Note | Original inspection note | Updated inspection note | ✅ Note updated<br>✅ Changes saved<br>✅ Persistence verified |
| Verify All Changes | All fields | All updated values | N/A (verification) | ✅ All changes persisted<br>✅ Data integrity maintained<br>✅ Navigate & return works |

---

### Inspection Features

| Feature | Description | Usage |
|---------|-------------|-------|
| **Categories** | Organize inspections by type | Safety, Maintenance, Diagnostic, etc. |
| **Notes** | Detailed inspection instructions | What to check, thresholds, procedures |
| **Checkboxes** | Pass/Attention/Failed status | Visual inspection status |
| **Customizable** | Create custom inspection items | Tailored to shop needs |
| **Digital Workflow** | Replace paper checklists | Efficiency, recordkeeping |

---

## 9. INSPECTION CHECKLIST MODULE

### Test Suite Summary

| # | Test Suite | Purpose | Scenarios | Status |
|---|------------|---------|-----------|--------|
| 1 | AddInspectionChecklist | Create inspection checklists with categories | 1 | ✅ |
| 2 | SearchInspectionChecklist | Search for inspection checklists | 2 | ✅ |
| 3 | UpdateInspectionChecklist | Update existing inspection checklists | 3 | ✅ |
| | **TOTAL** | **3 test suites** | **6** | **✅** |

---

### Detailed Inspection Checklist Test Scenarios

#### AddInspectionChecklist - Create Checklists

| Test Case | Checklist Title | Category | Description | Assertions Verified |
|-----------|-----------------|----------|-------------|---------------------|
| Complete Checklist | Multi-Point Inspection | Safety | Comprehensive vehicle safety inspection checklist | ✅ Checklist created<br>✅ Title saved<br>✅ Category assigned<br>✅ Description saved<br>✅ All fields persisted |

**Checklist vs Individual Inspection:**
- **Checklist:** Group of related inspection items
- **Inspection Item:** Single inspection point

#### SearchInspectionChecklist - Search Functionality

| Test Case | Checklist Title | Status | Search Method | Expected Result | Assertions Verified |
|-----------|-----------------|--------|---------------|-----------------|---------------------|
| Search Active | Active Checklist Test | Active | Search by title | Found | ✅ Appears in results<br>✅ Search working<br>✅ Data matches |
| Search Non-Existent | NonExistentChecklist | N/A | Search by title | No results | ✅ "No results" message<br>✅ Graceful handling |

#### UpdateInspectionChecklist - Modify Checklists

| Test Case | Fields Updated | Original Values | Updated Values | Assertions Verified |
|-----------|----------------|-----------------|----------------|---------------------|
| Update Title | Checklist Title | Checklist Update Test | Checklist Update Test - Updated | ✅ Title updated<br>✅ Persistence verified |
| Update Category | Category | Safety | Maintenance | ✅ Category changed<br>✅ Reassignment successful<br>✅ Persistence verified |
| Verify All Changes | All fields | All updated values | N/A (verification) | ✅ All changes persisted<br>✅ Data integrity maintained<br>✅ Navigate & return works |

---

### Inspection Checklist Features

| Feature | Description | Business Value |
|---------|-------------|----------------|
| **Grouped Inspections** | Multiple inspection items in one checklist | Organized workflow |
| **Category Assignment** | Organize checklists by type | Easy navigation |
| **Reusable Templates** | Use same checklist across vehicles | Consistency, efficiency |
| **Digital Records** | Replace paper forms | Searchable, reportable |
| **Customizable** | Create shop-specific checklists | Tailored inspections |

---

## APPENDIX: Complete Test Coverage Summary

### Test Suite Count by Module

| Module | Test Suites | Scenarios | Key Features Tested |
|--------|-------------|-----------|---------------------|
| **Labor** | 7 | 19 | CRUD, RO integration, cross-app sync, fees, calculations |
| **Part** | 10 | 21 | CRUD, RO integration, cross-app sync, fees, inventory, pricing matrix |
| **Tire** | 9 | 21 | CRUD, RO integration, cross-app sync, fees, inventory, pricing matrix, size validation |
| **Fee** | 8 | 21 | Fixed & percentage types, item associations, RO integration |
| **Discounts** | 18 | 55 | RO-level (% & $), service-level (% & $), validations, duplicates |
| **Flat Rate** | 7 | 8 | Packages, tax handling, item price propagation, conversion to canned |
| **Canned Services** | 6 | 10 | Creation, RO creation, updates, item price propagation |
| **Inspection** | 3 | 7 | CRUD, categories, notes, checkboxes |
| **Inspection Checklist** | 3 | 6 | CRUD, categories, grouped inspections |
| **TOTAL** | **71** | **188** | **Complete catalog coverage** |

---

### Test Pattern Coverage

| Pattern | Description | Tests |
|---------|-------------|-------|
| **Create (Add)** | Create new catalog items | 40+ |
| **Read (Search)** | Search and filter items | 30+ |
| **Update** | Modify existing items | 40+ |
| **Delete** | Remove items (via inactive status) | All modules |
| **RO Integration** | Add items to RO, update in RO | 15+ |
| **Cross-App Sync** | Update in RO, sync to catalog | 7 |
| **Price Propagation** | Item price updates affect packages | 6 |
| **Validations** | Required fields, duplicates | 10+ |
| **Status Management** | Active/inactive toggle | All modules |
| **Fee Association** | Apply fees to items | 12 |
| **Discount Application** | Apply discounts to RO | 20+ |
| **Pricing Matrix** | Automated markup calculations | 3 |
| **Inventory Tracking** | Mark as inventory, min/max | 2 |
| **Tax Handling** | Taxable/non-taxable items | All modules |

---

### Key Business Logic Tested

#### Labor Calculations
```
Total Price = billableHours × laborRate
Total Cost = estimatedHours × costRate
RO Context: Uses billable hours for canned services, estimated hours for flat rates
```

#### Part/Tire Pricing
```
Manual Pricing: Enter cost and price directly
Pricing Matrix: Auto-calculate price based on cost and markup percentage
Matrix Example: Cost $10 × 1.40 (40% markup) = Price $14
```

#### Fee Calculations
```
Fixed Dollar: Flat amount per item (e.g., $10.00)
Percentage - Labor: laborCost × costPercent, laborPrice × pricePercent
Percentage - Part: partCost × costPercent, partPrice × pricePercent
Percentage - Tire: tireCost × costPercent, tirePrice × pricePercent
Passthrough: Cost = Price (no markup)
```

#### Discount Calculations
```
RO Level Percentage: min(ROTotal × percentage, maxDiscount)
RO Level Dollar: Fixed dollar amount off RO total
Service Level Percentage: min(serviceTotal × percentage, maxDiscount)
Service Level Dollar: Fixed dollar amount off individual service
```

#### Flat Rate & Canned Service
```
Flat Rate: Fixed price regardless of item costs
Canned Service: Sum of individual item prices
Both: Dynamic updates when item prices change
Price Propagation: Item catalog updates → Package recalculation
```

---

### Cross-Application Data Flow

```
CATALOG (Master Data)
    ↓
    ├── Create Items: Labor, Part, Tire, Fee
    │   ├── Manual pricing
    │   └── Pricing matrix (auto-calculation)
    │
    ├── Build Packages: Flat Rate, Canned Service
    │   ├── Select multiple items
    │   └── Configure pricing
    │
    ↓
RO (Transactional Data)
    ↓
    ├── Add Items to RO
    │   ├── Select from catalog
    │   ├── Modify price/qty
    │   └── Apply discounts/fees
    │
    ├── Update in RO
    │   ├── RO-only updates (no sync)
    │   └── Update across application (sync to catalog)
    │
    └── Save from RO
        ├── Save flat rate as canned service
        └── Build service, save as canned service

VALIDATION: Item price changes → Package recalculation
```

---

## Conclusion

This comprehensive test suite provides **complete coverage** of the Catalog module with **71 test suites** and **188 individual scenarios**. All tests follow consistent patterns and verify both basic functionality and complex cross-application workflows.

**Coverage Highlights:**
- ✅ All catalog item types (Labor, Part, Tire, Fee)
- ✅ All discount types (RO-level and service-level, percentage and dollar)
- ✅ Package creation (Flat Rate, Canned Service)
- ✅ Cross-application data synchronization
- ✅ Price propagation and recalculation
- ✅ Inspection and checklist management
- ✅ Search, filter, and validation workflows

**Testing Approach:**
- Data-driven testing with JSON scenario files
- Automated calculation verification
- Real-world business logic validation
- Complete workflow testing (create → use → update → verify)

---

**Document Version:** 5.0  
**Last Updated:** February 24, 2026  
**Status:** ✅ All 188 Scenarios Passing  
**Total Test Suites:** 71  
**Coverage:** 100% of catalog functionality
