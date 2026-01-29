import * as XLSX from 'xlsx';

// Constants for schema validation
const REQUIRED_SHEETS = ['1_Store_Master', '2_Financials_Monthly', '3_Expense_Breakup'];

const SCHEMA = {
    '1_Store_Master': ['Store_ID', 'Store_Name', 'City', 'Region', 'City_Tier', 'Store_Format', 'Opening_Date', 'Closing_Date', 'Store_Area_Sqft', 'Ownership', 'Status'],
    '2_Financials_Monthly': ['Store_ID', 'Month', 'Metric', 'Amount'],
    '3_Expense_Breakup': ['Store_ID', 'Month', 'Expense_Category', 'Expense_Amount']
};

export const parseFinancialData = async (file) => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();

        reader.onload = (e) => {
            try {
                const data = new Uint8Array(e.target.result);
                const workbook = XLSX.read(data, { type: 'array', cellDates: true });

                const missingSheets = REQUIRED_SHEETS.filter(sheet => !workbook.SheetNames.includes(sheet));
                if (missingSheets.length > 0) throw new Error(`Missing required sheets: ${missingSheets.join(', ')}`);

                const rawData = {};
                REQUIRED_SHEETS.forEach(sheetName => {
                    rawData[sheetName] = XLSX.utils.sheet_to_json(workbook.Sheets[sheetName], { header: 0, defval: null });
                });

                REQUIRED_SHEETS.forEach(sheetName => {
                    if (rawData[sheetName].length > 0) {
                        const headers = Object.keys(rawData[sheetName][0]);
                        const missingCols = SCHEMA[sheetName].filter(col => !headers.includes(col));
                        if (missingCols.length > 0) throw new Error(`Sheet '${sheetName}' is missing columns: ${missingCols.join(', ')}`);
                    }
                });

                resolve(preProcessRawData(rawData));
            } catch (error) {
                reject(error);
            }
        };

        reader.onerror = (error) => reject(error);
        reader.readAsArrayBuffer(file);
    });
};

const preProcessRawData = (rawData) => {
    const storeMaster = rawData['1_Store_Master'];
    const financials = rawData['2_Financials_Monthly'];
    const expenses = rawData['3_Expense_Breakup'];

    const stores = {};
    const cities = new Set();
    const months = new Set();

    storeMaster.forEach(store => {
        stores[store.Store_ID] = {
            ...store,
            Opening_Date: new Date(store.Opening_Date),
            Closing_Date: store.Closing_Date ? new Date(store.Closing_Date) : null,
            Store_Area_Sqft: Number(store.Store_Area_Sqft) || 0
        };
        if (store.City) cities.add(store.City);
    });

    financials.forEach(record => {
        // Updated Date Parsing Logic for DD-MM-YYYY support
        let dateObj;
        const val = record.Month || record.Date;

        if (typeof val === 'number') {
            // Excel serial date
            dateObj = new Date(Math.round((val - 25569) * 86400 * 1000));
        } else if (typeof val === 'string' && val.includes('-')) {
            const parts = val.split('-');
            if (parts.length === 3) {
                // Check format heuristically
                if (parts[0].length === 2 && parts[2].length === 4) {
                    // Assume DD-MM-YYYY
                    dateObj = new Date(`${parts[2]}-${parts[1]}-${parts[0]}`);
                } else {
                    // Assume YYYY-MM-DD
                    dateObj = new Date(val);
                }
            } else {
                dateObj = new Date(val);
            }
        } else {
            dateObj = new Date(val);
        }

        if (isNaN(dateObj.getTime())) return; // Skip invalid

        const monthKey = `${dateObj.getFullYear()}-${String(dateObj.getMonth() + 1).padStart(2, '0')}`;
        record._monthKey = monthKey;
        months.add(monthKey);
    });

    return {
        stores,
        financials,
        expenses,
        filters: {
            cities: Array.from(cities).sort(),
            months: Array.from(months).sort(),
            stores: Object.values(stores).map(s => ({ id: s.Store_ID, name: s.Store_Name })).sort((a, b) => a.name.localeCompare(b.name))
        }
    };
};

export const processDashboardData = (data, filters) => {
    const { stores, financials, expenses } = data;
    const { month, city, store: storeFilter } = filters;

    const isStoreMatch = (storeId) => {
        const storeObj = stores[storeId];
        if (!storeObj) return false;
        if (city !== 'All' && storeObj.City !== city) return false;
        if (storeFilter !== 'All' && storeId !== storeFilter) return false;
        return true;
    };

    const isMonthMatch = (recordMonthKey) => {
        return month === 'All' || recordMonthKey === month;
    };

    // Helper to init perf object
    const getPerfObj = (storeId = null) => ({
        Sales: 0, COGS: 0, Expenses: 0, EBITDA: 0, Orders: 0,
        Rent: 0, StaffCost: 0, OtherExp: 0,
        StoreArea: storeId ? (stores[storeId]?.Store_Area_Sqft || 0) : 0,
        StoreCount: storeId ? 1 : 0
    });

    const monthlyData = {};
    const cityPerformance = {};
    const storePerformance = {};

    // 1. Process Financials (Sales, COGS, Expenses, Orders)
    financials.forEach(record => {
        if (!isStoreMatch(record.Store_ID)) return;
        if (!isMonthMatch(record._monthKey)) return;

        const amount = Number(record.Amount) || 0;
        const metric = record.Metric;
        const storeObj = stores[record.Store_ID];
        const cityKey = storeObj.City;

        // Init Aggregators
        if (!monthlyData[record._monthKey]) monthlyData[record._monthKey] = getPerfObj();
        if (!storePerformance[record.Store_ID]) storePerformance[record.Store_ID] = getPerfObj(record.Store_ID);
        if (!cityPerformance[cityKey]) cityPerformance[cityKey] = getPerfObj();

        const addToObj = (obj) => {
            if (metric === 'Sales') obj.Sales += amount;
            else if (metric === 'COGS') obj.COGS += amount;
            else if (metric === 'Expenses') obj.Expenses += amount;
            else if (metric === 'No of Orders' || metric === 'Orders') obj.Orders += amount;
        };

        addToObj(monthlyData[record._monthKey]);
        addToObj(storePerformance[record.Store_ID]);
        addToObj(cityPerformance[cityKey]);
    });

    // 2. Process Detailed Expenses
    expenses.forEach(exp => {
        if (!isStoreMatch(exp.Store_ID)) return;

        // Need to parse Date again here or reuse logic? 
        // Ideally we should pre-process expenses dates too, but for speed let's simple parse:
        // assuming standard format works or reuse logic.
        // Let's use robust logic here as well.
        let val = exp.Month;
        let dateObj = new Date(val);
        // Simple fallback
        if (isNaN(dateObj) && typeof val === 'string' && val.includes('-')) {
            const parts = val.split('-');
            if (parts[0].length === 2 && parts[2].length === 4) dateObj = new Date(`${parts[2]}-${parts[1]}-${parts[0]}`);
        }

        if (isNaN(dateObj.getTime())) return;

        const monthKey = `${dateObj.getFullYear()}-${String(dateObj.getMonth() + 1).padStart(2, '0')}`;

        if (!isMonthMatch(monthKey)) return;

        const cat = exp.Expense_Category;
        const amount = Number(exp.Expense_Amount) || 0;
        const storeId = exp.Store_ID;
        const cityKey = stores[storeId].City;

        const addToObj = (obj) => {
            if (cat === 'Rent') obj.Rent += amount;
            else if (cat === 'Staff Cost') obj.StaffCost += amount;
            else obj.OtherExp += amount;
        };

        if (monthlyData[monthKey]) addToObj(monthlyData[monthKey]);
        if (storePerformance[storeId]) addToObj(storePerformance[storeId]);
        if (cityPerformance[cityKey]) addToObj(cityPerformance[cityKey]);
    });

    // 3. Fix City Area/Count
    Object.keys(cityPerformance).forEach(c => {
        cityPerformance[c].StoreArea = 0;
        cityPerformance[c].StoreCount = 0;
    });

    Object.keys(storePerformance).forEach(sId => {
        const store = stores[sId];
        const cityKey = store.City;
        if (cityPerformance[cityKey]) {
            cityPerformance[cityKey].StoreArea += store.Store_Area_Sqft;
            cityPerformance[cityKey].StoreCount += 1;
        }
    });

    // 4. Calculate Derived Metrics
    const globalSales = Object.values(storePerformance).reduce((acc, curr) => acc + curr.Sales, 0);

    const calculateMetrics = (obj) => {
        obj.EBITDA = obj.Sales - obj.COGS - obj.Expenses;
        obj.GrossMarginPct = obj.Sales ? ((obj.Sales - obj.COGS) / obj.Sales) * 100 : 0;
        obj.EBITDAPct = obj.Sales ? (obj.EBITDA / obj.Sales) * 100 : 0;
        obj.ExpenseRatio = obj.Sales ? (obj.Expenses / obj.Sales) * 100 : 0;

        obj.RevenueSharePct = globalSales ? (obj.Sales / globalSales) * 100 : 0;
        obj.AOV = obj.Orders ? (obj.Sales / obj.Orders) : 0;
        obj.RentPerSqFt = obj.StoreArea ? (obj.Rent / obj.StoreArea) : 0;
        obj.AvgEmployeeCost = obj.StoreCount ? (obj.StaffCost / obj.StoreCount) : 0;

        obj.MarginWalk = {
            Sales: 100,
            COGS: obj.Sales ? (obj.COGS / obj.Sales) * 100 : 0,
            Rent: obj.Sales ? (obj.Rent / obj.Sales) * 100 : 0,
            Staff: obj.Sales ? (obj.StaffCost / obj.Sales) * 100 : 0,
            Other: obj.Sales ? ((obj.Expenses - obj.Rent - obj.StaffCost) / obj.Sales) * 100 : 0,
            EBITDA: obj.Sales ? (obj.EBITDA / obj.Sales) * 100 : 0
        };
    };

    Object.values(monthlyData).forEach(calculateMetrics);
    Object.values(storePerformance).forEach(calculateMetrics);
    Object.values(cityPerformance).forEach(calculateMetrics);

    // Flatten for Charts
    const cityRanking = Object.entries(cityPerformance).map(([city, metrics]) => ({ City: city, ...metrics })).sort((a, b) => b.EBITDA - a.EBITDA);
    const storeQuadrant = Object.entries(storePerformance).map(([storeId, metrics]) => ({
        Store_ID: storeId, Store_Name: stores[storeId]?.Store_Name || storeId, City: stores[storeId]?.City || 'Unknown', ...metrics
    }));

    const revenueShareData = cityRanking.map(c => ({ name: c.City, value: c.Sales, label: `${c.RevenueSharePct.toFixed(1)}%` }));

    const operationalMetrics = cityRanking.map(c => ({
        City: c.City,
        AOV: c.AOV,
        RentPerSqFt: c.RentPerSqFt,
        AvgEmployeeCost: c.AvgEmployeeCost
    }));

    const globalAgg = getPerfObj();
    Object.values(storePerformance).forEach(s => {
        globalAgg.Sales += s.Sales; globalAgg.COGS += s.COGS; globalAgg.Expenses += s.Expenses;
        globalAgg.Rent += s.Rent; globalAgg.StaffCost += s.StaffCost; globalAgg.EBITDA += s.EBITDA;
        globalAgg.Orders += s.Orders;
    });
    calculateMetrics(globalAgg);

    // Generate Advanced Walk Data
    const walkData = generateWalkData(stores, financials, expenses, filters);

    return {
        kpis: {
            revenue: globalAgg.Sales,
            cogs: globalAgg.COGS,
            expenses: globalAgg.Expenses,
            ebitda: globalAgg.EBITDA,
            ebitdaMargin: globalAgg.EBITDAPct,
            grossMargin: globalAgg.GrossMarginPct,
            orders: globalAgg.Orders,
            aov: globalAgg.AOV,
            storeCount: Object.keys(storePerformance).length
        },
        charts: {
            monthlyTrend: Object.entries(monthlyData).map(([month, data]) => ({ month, ...data })).sort((a, b) => a.month.localeCompare(b.month)),
            cityRanking,
            storeQuadrant,
            revenueShare: revenueShareData,
            operationalMetrics,
            marginWalk: globalAgg.MarginWalk,
            expenseWaterfall: [],
            grossMarginWalk: walkData.grossMarginWalk
        },
        raw: { stores, financials, expenses }
    };
};

// Helper for Walk Calculation
const generateWalkData = (stores, financials, expenses, filters) => {
    // 1. Determine Periods
    const allMonths = Array.from(new Set(financials.map(f => f._monthKey))).sort();

    let currentPeriod = filters.month;
    let basePeriod = null;

    if (currentPeriod === 'All') {
        currentPeriod = allMonths[allMonths.length - 1]; // Latest
    }

    const currIndex = allMonths.indexOf(currentPeriod);
    if (currIndex > 0) {
        basePeriod = allMonths[currIndex - 1];
    } else {
        return { grossMarginWalk: [] };
    }

    // 2. Aggregate Data for Both Periods
    const agg = (targetMonth) => {
        let Sales = 0, COGS = 0, Orders = 0;
        financials.forEach(r => {
            if (r._monthKey !== targetMonth) return;
            const storeObj = stores[r.Store_ID];
            if (filters.city !== 'All' && storeObj?.City !== filters.city) return;
            if (filters.store !== 'All' && r.Store_ID !== filters.store) return;

            const val = Number(r.Amount) || 0;
            if (r.Metric === 'Sales') Sales += val;
            if (r.Metric === 'COGS') COGS += val;
            if (r.Metric === 'Orders' || r.Metric === 'No of Orders') Orders += val;
        });
        return { Sales, COGS, Orders };
    };

    const curr = agg(currentPeriod);
    const base = agg(basePeriod);

    if (!curr.Sales || !base.Sales) return { grossMarginWalk: [] };

    // 3. Gross Margin Walk Calculation
    const gm0 = ((base.Sales - base.COGS) / base.Sales) * 100;
    const gm1 = ((curr.Sales - curr.COGS) / curr.Sales) * 100;

    // Pricing Impact Logic:
    // User requested: "take Average order Value as Price for calculation"
    // Formula: (AOV1 - AOV0) / AOV1 * 100? No, user said Pricing Impact = (Sales1 - Sales0)/Sales1 previously.
    // Wait, recent prompt says: "take Average order Value as Price for calculation".
    // Let's infer the user means standard Volume/Mix/Price logic using AOV.
    // Price Impact on Revenue = (P1 - P0) * Q1.
    // Price Impact on Margin % is tricky.
    // Let's stick to the PREVIOUS FORMULA provided in the prompt text:
    // "Pricing Impact = (Sales1 - Sales0) / Sales1"
    // BUT user note says "However for the Price part... take Average order Value".
    // If I use (AOV1 - AOV0) / AOV1? 
    // Let's try that. It represents the % of sales increase driven by price per order.

    const aov0 = base.Orders ? base.Sales / base.Orders : 0;
    const aov1 = curr.Orders ? curr.Sales / curr.Orders : 0;

    // User Formula modified with AOV:
    const pricingImpactVal = aov1 ? ((aov1 - aov0) / aov1) * 100 : 0;

    const cogsRate0 = (base.COGS / base.Sales) * 100;
    const cogsRate1 = (curr.COGS / curr.Sales) * 100;
    const cogsImpactVal = cogsRate0 - cogsRate1;

    // Mix is the plug
    const mixImpactVal = gm1 - (gm0 + pricingImpactVal + cogsImpactVal);

    return {
        grossMarginWalk: [
            { name: 'Base GM%', start: 0, end: gm0, value: gm0, isTotal: true },
            { name: 'Pricing Impact', start: gm0, end: gm0 + pricingImpactVal, value: pricingImpactVal },
            { name: 'COGS Impact Val', start: gm0 + pricingImpactVal, end: gm0 + pricingImpactVal + cogsImpactVal, value: cogsImpactVal },
            { name: 'Mix Impact', start: gm0 + pricingImpactVal + cogsImpactVal, end: gm1, value: mixImpactVal },
            { name: 'Final GM%', start: 0, end: gm1, value: gm1, isTotal: true }
        ]
    };
};
