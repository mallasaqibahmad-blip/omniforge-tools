import type { CalcToolSpec } from './calculatorTypes';

const num = (v: string | number, fallback = 0) => {
  const n = typeof v === 'number' ? v : parseFloat(String(v));
  return Number.isFinite(n) ? n : fallback;
};

const money = (n: number) =>
  Number.isFinite(n)
    ? n.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })
    : 'N/A';

const fmt = (n: number, d = 2) =>
  Number.isFinite(n) ? Number(n.toFixed(d)).toLocaleString(undefined, { maximumFractionDigits: d }) : 'N/A';

export const FINANCE_HEALTH_DATE_SPECS: CalcToolSpec[] = [
  // === FINANCE & BUSINESS ===
  {
    id: 'compound-interest-calculator',
    name: 'Compound Interest & Wealth Growth Calculator',
    description: 'Project investment growth with monthly contributions and year-by-year table.',
    category: 'finance-business',
    subcategory: 'Investments & Savings',
    tags: ['compound interest', 'investment', 'savings', 'wealth'],
    popular: true,
    inputs: [
      { key: 'principal', label: 'Initial Principal ($)', type: 'number', defaultValue: 10000, min: 0 },
      { key: 'monthly', label: 'Monthly Contribution ($)', type: 'number', defaultValue: 500, min: 0 },
      { key: 'rate', label: 'Annual Interest Rate (%)', type: 'number', defaultValue: 8, min: 0, step: 0.1 },
      { key: 'years', label: 'Years', type: 'number', defaultValue: 15, min: 1, max: 60 },
    ],
    compute: (v) => {
      const p = Math.max(0, num(v.principal)), m = Math.max(0, num(v.monthly));
      const r = Math.max(0, num(v.rate)) / 100 / 12;
      const yrs = Math.min(60, Math.max(1, Math.floor(num(v.years, 15))));
      let bal = p;
      const rows: string[][] = [];
      for (let y = 1; y <= yrs; y++) {
        for (let mo = 0; mo < 12; mo++) bal = bal * (1 + r) + m;
        const contrib = p + m * 12 * y;
        rows.push([`Year ${y}`, `$${money(contrib)}`, `$${money(bal - contrib)}`, `$${money(bal)}`]);
      }
      const totalContrib = p + m * 12 * yrs;
      return {
        metrics: [
          { label: 'Future Value', value: `$${money(bal)}`, highlight: true },
          { label: 'Total Contributed', value: `$${money(totalContrib)}` },
          { label: 'Total Interest Earned', value: `$${money(bal - totalContrib)}`, highlight: true },
        ],
        table: { headers: ['Year', 'Contributed', 'Interest', 'Balance'], rows },
      };
    },
  },
  {
    id: 'loan-emi-calculator',
    name: 'Loan / EMI & Mortgage Payment Calculator',
    description: 'Calculate monthly payments, total interest, and annual amortization schedule.',
    category: 'finance-business',
    subcategory: 'Loans & Credit',
    tags: ['loan', 'emi', 'mortgage', 'payment'],
    popular: true,
    inputs: [
      { key: 'amount', label: 'Loan Amount ($)', type: 'number', defaultValue: 250000, min: 1 },
      { key: 'rate', label: 'Annual Interest Rate (%)', type: 'number', defaultValue: 6.2, min: 0, step: 0.05 },
      { key: 'years', label: 'Loan Term (Years)', type: 'number', defaultValue: 30, min: 1, max: 50 },
    ],
    compute: (v) => {
      const P = Math.max(1, num(v.amount));
      const r = Math.max(0, num(v.rate)) / 100 / 12;
      const n = Math.max(1, Math.round(num(v.years) * 12));
      const emi = r === 0 ? P / n : (P * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
      const total = emi * n;
      let bal = P;
      const rows: string[][] = [];
      for (let y = 1; y <= Math.min(40, Math.ceil(n / 12)); y++) {
        let yrInt = 0, yrPrin = 0;
        for (let m = 0; m < 12 && bal > 0; m++) {
          const interest = bal * r;
          const principal = Math.min(bal, emi - interest);
          yrInt += interest;
          yrPrin += principal;
          bal -= principal;
        }
        rows.push([`Year ${y}`, `$${money(yrPrin)}`, `$${money(yrInt)}`, `$${money(Math.max(0, bal))}`]);
      }
      return {
        metrics: [
          { label: 'Monthly Payment (EMI)', value: `$${money(emi)}`, highlight: true },
          { label: 'Total Interest Paid', value: `$${money(total - P)}`, highlight: true },
          { label: 'Total Repayment', value: `$${money(total)}` },
        ],
        table: { headers: ['Year', 'Principal Paid', 'Interest Paid', 'Ending Balance'], rows },
      };
    },
  },
  {
    id: 'roi-cagr-calculator',
    name: 'ROI & CAGR Investment Return Calculator',
    description: 'Calculate total Return on Investment (ROI) and annualized CAGR.',
    category: 'finance-business',
    subcategory: 'Investments & Savings',
    tags: ['roi', 'cagr', 'return', 'investment'],
    popular: true,
    inputs: [
      { key: 'initial', label: 'Initial Investment ($)', type: 'number', defaultValue: 5000, min: 0.01 },
      { key: 'final', label: 'Final Value ($)', type: 'number', defaultValue: 9200, min: 0 },
      { key: 'years', label: 'Holding Period (Years)', type: 'number', defaultValue: 4, min: 0.1 },
    ],
    compute: (v) => {
      const i = Math.max(0.01, num(v.initial)), f = Math.max(0, num(v.final)), y = Math.max(0.1, num(v.years));
      const profit = f - i;
      const roi = (profit / i) * 100;
      const cagr = (Math.pow(f / i, 1 / y) - 1) * 100;
      return {
        metrics: [
          { label: 'Total ROI', value: `${fmt(roi, 2)}%`, highlight: true },
          { label: 'Annualized CAGR', value: `${fmt(cagr, 2)}% / yr`, highlight: true },
          { label: 'Net Profit / Loss', value: `$${money(profit)}` },
        ],
      };
    },
  },
  {
    id: 'profit-margin-markup',
    name: 'Profit Margin & Markup Calculator',
    description: 'Compute gross profit, profit margin %, and markup % from cost and price.',
    category: 'finance-business',
    subcategory: 'Business & Pricing',
    tags: ['margin', 'markup', 'profit', 'pricing'],
    popular: true,
    inputs: [
      { key: 'cost', label: 'Cost ($)', type: 'number', defaultValue: 45 },
      { key: 'price', label: 'Selling Price ($)', type: 'number', defaultValue: 75 },
    ],
    compute: (v) => {
      const c = num(v.cost), p = num(v.price);
      const profit = p - c;
      const margin = p === 0 ? 0 : (profit / p) * 100;
      const markup = c === 0 ? 0 : (profit / c) * 100;
      return {
        metrics: [
          { label: 'Gross Profit', value: `$${money(profit)}`, highlight: true },
          { label: 'Profit Margin', value: `${fmt(margin, 2)}%`, highlight: true },
          { label: 'Markup %', value: `${fmt(markup, 2)}%` },
        ],
      };
    },
  },
  {
    id: 'discount-sale-calculator',
    name: 'Discount & Sale Price Calculator',
    description: 'Calculate final price after percentage discount and optional sales tax.',
    category: 'finance-business',
    subcategory: 'Shopping & Tax',
    tags: ['discount', 'sale', 'price', 'tax'],
    inputs: [
      { key: 'price', label: 'Original Price ($)', type: 'number', defaultValue: 149.99 },
      { key: 'disc', label: 'Discount (%)', type: 'number', defaultValue: 25 },
      { key: 'tax', label: 'Sales Tax (%)', type: 'number', defaultValue: 8 },
    ],
    compute: (v) => {
      const orig = num(v.price), disc = num(v.disc), tax = num(v.tax);
      const saved = orig * (disc / 100);
      const sub = orig - saved;
      const taxAmt = sub * (tax / 100);
      return {
        metrics: [
          { label: 'Final Total', value: `$${money(sub + taxAmt)}`, highlight: true },
          { label: 'You Save', value: `$${money(saved)}`, highlight: true },
          { label: 'Subtotal (Pre-Tax)', value: `$${money(sub)}` },
          { label: 'Tax Amount', value: `$${money(taxAmt)}` },
        ],
      };
    },
  },
  {
    id: 'tip-bill-splitter',
    name: 'Tip & Restaurant Bill Splitter',
    description: 'Split bills fairly among any number of people with custom tip percentage.',
    category: 'finance-business',
    subcategory: 'Shopping & Tax',
    tags: ['tip', 'split', 'bill', 'restaurant'],
    inputs: [
      { key: 'bill', label: 'Bill Amount ($)', type: 'number', defaultValue: 124.5 },
      { key: 'tip', label: 'Tip (%)', type: 'number', defaultValue: 18 },
      { key: 'people', label: 'People', type: 'number', defaultValue: 4, min: 1 },
    ],
    compute: (v) => {
      const b = num(v.bill), tip = b * (num(v.tip) / 100), n = Math.max(1, Math.floor(num(v.people, 1)));
      return {
        metrics: [
          { label: 'Per Person Total', value: `$${money((b + tip) / n)}`, highlight: true },
          { label: 'Total with Tip', value: `$${money(b + tip)}`, highlight: true },
          { label: 'Tip Amount', value: `$${money(tip)}` },
        ],
      };
    },
  },
  {
    id: 'vat-gst-calculator',
    name: 'VAT / GST Tax Add & Reverse Extractor',
    description: 'Add VAT/GST to net price or extract net price from a tax-inclusive total.',
    category: 'finance-business',
    subcategory: 'Shopping & Tax',
    tags: ['vat', 'gst', 'tax', 'invoice'],
    inputs: [
      { key: 'amount', label: 'Amount ($)', type: 'number', defaultValue: 120 },
      { key: 'rate', label: 'VAT / GST Rate (%)', type: 'number', defaultValue: 20 },
    ],
    compute: (v) => {
      const a = num(v.amount), r = num(v.rate) / 100;
      const addedTotal = a * (1 + r);
      const revNet = a / (1 + r);
      return {
        metrics: [
          { label: `Add ${v.rate}% Tax → Gross`, value: `$${money(addedTotal)} (Tax: $${money(addedTotal - a)})`, highlight: true },
          { label: `Extract ${v.rate}% Tax → Net`, value: `$${money(revNet)} (Tax: $${money(a - revNet)})`, highlight: true },
        ],
      };
    },
  },
  {
    id: 'salary-hourly-converter',
    name: 'Hourly Wage ↔ Annual Salary Converter',
    description: 'Convert between hourly rate, daily, weekly, monthly & annual compensation.',
    category: 'finance-business',
    subcategory: 'Work & Freelance',
    tags: ['salary', 'hourly', 'wage', 'income'],
    popular: true,
    inputs: [
      { key: 'hourly', label: 'Hourly Rate ($)', type: 'number', defaultValue: 45 },
      { key: 'hoursPerWeek', label: 'Hours / Week', type: 'number', defaultValue: 40 },
      { key: 'weeks', label: 'Paid Weeks / Year', type: 'number', defaultValue: 52 },
    ],
    compute: (v) => {
      const hr = num(v.hourly), hpw = num(v.hoursPerWeek), w = num(v.weeks);
      const annual = hr * hpw * w;
      return {
        metrics: [
          { label: 'Annual Salary', value: `$${money(annual)}`, highlight: true },
          { label: 'Monthly (÷12)', value: `$${money(annual / 12)}`, highlight: true },
          { label: 'Bi-Weekly', value: `$${money(annual / 26)}` },
          { label: 'Weekly', value: `$${money(hr * hpw)}` },
        ],
      };
    },
  },
  {
    id: 'breakeven-calculator',
    name: 'Break-Even Point Calculator',
    description: 'Determine units & revenue needed to cover fixed and variable costs.',
    category: 'finance-business',
    subcategory: 'Business & Pricing',
    tags: ['breakeven', 'startup', 'business', 'units'],
    inputs: [
      { key: 'fixed', label: 'Fixed Costs ($)', type: 'number', defaultValue: 15000 },
      { key: 'varCost', label: 'Variable Cost / Unit ($)', type: 'number', defaultValue: 18 },
      { key: 'price', label: 'Selling Price / Unit ($)', type: 'number', defaultValue: 48 },
    ],
    compute: (v) => {
      const f = num(v.fixed), vc = num(v.varCost), p = num(v.price);
      const cm = p - vc;
      if (cm <= 0) return { metrics: [{ label: 'Error', value: 'Price must exceed variable cost' }] };
      const units = Math.ceil(f / cm);
      return {
        metrics: [
          { label: 'Break-Even Units', value: `${units.toLocaleString()} units`, highlight: true },
          { label: 'Break-Even Revenue', value: `$${money(units * p)}`, highlight: true },
          { label: 'Contribution Margin / Unit', value: `$${money(cm)} (${fmt((cm / p) * 100, 1)}%)` },
        ],
      };
    },
  },
  {
    id: 'rule-of-72',
    name: 'Rule of 72 & Inflation Erosion Calculator',
    description: 'Estimate years to double money and purchasing power loss from inflation.',
    category: 'finance-business',
    subcategory: 'Investments & Savings',
    tags: ['rule of 72', 'inflation', 'doubling'],
    inputs: [
      { key: 'rate', label: 'Annual Return / Inflation (%)', type: 'number', defaultValue: 7.2, min: 0.1 },
      { key: 'amount', label: 'Current Amount ($)', type: 'number', defaultValue: 10000 },
      { key: 'years', label: 'Years Ahead', type: 'number', defaultValue: 10 },
    ],
    compute: (v) => {
      const r = Math.max(0.1, num(v.rate)), a = num(v.amount), y = num(v.years);
      const exactDouble = Math.log(2) / Math.log(1 + r / 100);
      const eroded = a / Math.pow(1 + r / 100, y);
      return {
        metrics: [
          { label: 'Rule of 72 Doubling Time', value: `${fmt(72 / r, 1)} yrs (Exact: ${fmt(exactDouble, 1)} yrs)`, highlight: true },
          { label: `Purchasing Power in ${y} yrs (if ${r}% inflation)`, value: `$${money(eroded)}`, highlight: true },
        ],
      };
    },
  },
  {
    id: 'saas-metrics-calculator',
    name: 'SaaS MRR, ARR & LTV Calculator',
    description: 'Calculate Annual Recurring Revenue, Churn Lifetime & Customer LTV.',
    category: 'finance-business',
    subcategory: 'Business & Pricing',
    tags: ['saas', 'mrr', 'arr', 'ltv', 'churn'],
    inputs: [
      { key: 'customers', label: 'Active Customers', type: 'number', defaultValue: 420 },
      { key: 'arpu', label: 'Monthly ARPU ($)', type: 'number', defaultValue: 29 },
      { key: 'churn', label: 'Monthly Churn (%)', type: 'number', defaultValue: 3.5 },
    ],
    compute: (v) => {
      const c = num(v.customers), arpu = num(v.arpu), churn = Math.max(0.1, num(v.churn)) / 100;
      const mrr = c * arpu;
      const ltv = arpu / churn;
      return {
        metrics: [
          { label: 'MRR (Monthly)', value: `$${money(mrr)}`, highlight: true },
          { label: 'ARR (Annual)', value: `$${money(mrr * 12)}`, highlight: true },
          { label: 'Customer LTV', value: `$${money(ltv)}` },
          { label: 'Avg Customer Lifespan', value: `${fmt(1 / churn, 1)} months` },
        ],
      };
    },
  },
  {
    id: 'unit-price-comparator',
    name: 'Unit Price / Best Grocery Deal Comparator',
    description: 'Compare two package sizes & prices to see which offers lower cost per unit.',
    category: 'finance-business',
    subcategory: 'Shopping & Tax',
    tags: ['unit price', 'grocery', 'compare', 'deal'],
    inputs: [
      { key: 'p1', label: 'Option A Price ($)', type: 'number', defaultValue: 4.99 },
      { key: 'q1', label: 'Option A Qty (g / oz / ml)', type: 'number', defaultValue: 350 },
      { key: 'p2', label: 'Option B Price ($)', type: 'number', defaultValue: 7.49 },
      { key: 'q2', label: 'Option B Qty (g / oz / ml)', type: 'number', defaultValue: 600 },
    ],
    compute: (v) => {
      const u1 = num(v.p1) / Math.max(1e-6, num(v.q1));
      const u2 = num(v.p2) / Math.max(1e-6, num(v.q2));
      const winner = u1 < u2 ? 'Option A is cheaper' : u2 < u1 ? 'Option B is cheaper' : 'Identical unit price';
      const savePct = (Math.abs(u1 - u2) / Math.max(u1, u2)) * 100;
      return {
        metrics: [
          { label: 'Best Deal', value: `${winner} (${fmt(savePct, 1)}% savings)`, highlight: true },
          { label: 'Option A / 100 units', value: `$${money(u1 * 100)}` },
          { label: 'Option B / 100 units', value: `$${money(u2 * 100)}` },
        ],
      };
    },
  },

  // === HEALTH & EVERYDAY ===
  {
    id: 'bmi-calculator',
    name: 'BMI (Body Mass Index) Calculator',
    description: 'Calculate Body Mass Index and healthy weight range from height and weight.',
    category: 'health-everyday',
    subcategory: 'Body & Fitness',
    tags: ['bmi', 'weight', 'health', 'fitness'],
    popular: true,
    inputs: [
      { key: 'weight', label: 'Weight (kg)', type: 'number', defaultValue: 70, min: 20, max: 350 },
      { key: 'height', label: 'Height (cm)', type: 'number', defaultValue: 175, min: 80, max: 250 },
    ],
    compute: (v) => {
      const w = num(v.weight), hm = Math.max(0.5, num(v.height) / 100);
      const bmi = w / (hm * hm);
      let cat = 'Normal weight';
      if (bmi < 18.5) cat = 'Underweight';
      else if (bmi >= 30) cat = 'Obesity';
      else if (bmi >= 25) cat = 'Overweight';
      return {
        metrics: [
          { label: 'BMI Score', value: fmt(bmi, 1), highlight: true },
          { label: 'Category', value: cat, highlight: true },
          { label: 'Healthy Weight Range', value: `${fmt(18.5 * hm * hm, 1)} – ${fmt(24.9 * hm * hm, 1)} kg` },
        ],
      };
    },
  },
  {
    id: 'bmr-tdee-calculator',
    name: 'BMR & TDEE Daily Calorie Calculator',
    description: 'Estimate Basal Metabolic Rate (Mifflin-St Jeor) & daily calorie needs by activity.',
    category: 'health-everyday',
    subcategory: 'Body & Fitness',
    tags: ['bmr', 'tdee', 'calories', 'diet'],
    popular: true,
    inputs: [
      { key: 'sex', label: 'Sex', type: 'select', defaultValue: 'm', options: [{ label: 'Male', value: 'm' }, { label: 'Female', value: 'f' }] },
      { key: 'age', label: 'Age (years)', type: 'number', defaultValue: 28 },
      { key: 'weight', label: 'Weight (kg)', type: 'number', defaultValue: 72 },
      { key: 'height', label: 'Height (cm)', type: 'number', defaultValue: 176 },
      { key: 'act', label: 'Activity Level', type: 'select', defaultValue: '1.55', options: [{ label: 'Sedentary (1.2×)', value: '1.2' }, { label: 'Light (1.375×)', value: '1.375' }, { label: 'Moderate (1.55×)', value: '1.55' }, { label: 'Active (1.725×)', value: '1.725' }, { label: 'Athlete (1.9×)', value: '1.9' }] },
    ],
    compute: (v) => {
      const bmr = 10 * num(v.weight) + 6.25 * num(v.height) - 5 * num(v.age) + (v.sex === 'm' ? 5 : -161);
      const tdee = bmr * num(v.act, 1.55);
      return {
        metrics: [
          { label: 'Maintenance (TDEE)', value: `${Math.round(tdee).toLocaleString()} kcal/day`, highlight: true },
          { label: 'Basal Metabolic Rate (BMR)', value: `${Math.round(bmr).toLocaleString()} kcal/day` },
          { label: 'Fat Loss (-500 kcal)', value: `${Math.round(tdee - 500).toLocaleString()} kcal/day` },
          { label: 'Muscle Gain (+350 kcal)', value: `${Math.round(tdee + 350).toLocaleString()} kcal/day` },
        ],
      };
    },
  },
  {
    id: 'macro-split-calculator',
    name: 'Daily Macronutrient Split Calculator',
    description: 'Calculate daily grams of Protein, Carbs & Fats from your calorie target.',
    category: 'health-everyday',
    subcategory: 'Body & Fitness',
    tags: ['macros', 'protein', 'carbs', 'nutrition'],
    inputs: [
      { key: 'kcal', label: 'Daily Calories (kcal)', type: 'number', defaultValue: 2200 },
      { key: 'pPct', label: 'Protein (%)', type: 'number', defaultValue: 30 },
      { key: 'cPct', label: 'Carbs (%)', type: 'number', defaultValue: 40 },
      { key: 'fPct', label: 'Fats (%)', type: 'number', defaultValue: 30 },
    ],
    compute: (v) => {
      const k = num(v.kcal);
      const sum = Math.max(1, num(v.pPct) + num(v.cPct) + num(v.fPct));
      const pG = (k * (num(v.pPct) / sum)) / 4;
      const cG = (k * (num(v.cPct) / sum)) / 4;
      const fG = (k * (num(v.fPct) / sum)) / 9;
      return {
        metrics: [
          { label: 'Protein', value: `${Math.round(pG)} g / day`, highlight: true },
          { label: 'Carbohydrates', value: `${Math.round(cG)} g / day`, highlight: true },
          { label: 'Healthy Fats', value: `${Math.round(fG)} g / day`, highlight: true },
        ],
      };
    },
  },
  {
    id: 'heart-rate-zones',
    name: 'Target Heart Rate Training Zones',
    description: 'Calculate Max HR and Zone 1–5 cardio training BPM ranges by age.',
    category: 'health-everyday',
    subcategory: 'Body & Fitness',
    tags: ['heart rate', 'bpm', 'cardio', 'zones'],
    inputs: [
      { key: 'age', label: 'Age', type: 'number', defaultValue: 30, min: 10, max: 100 },
      { key: 'rhr', label: 'Resting HR (bpm)', type: 'number', defaultValue: 62, min: 35, max: 120 },
    ],
    compute: (v) => {
      const maxHr = 220 - num(v.age);
      const rhr = num(v.rhr);
      const hrr = maxHr - rhr;
      const z = (lo: number, hi: number) => `${Math.round(rhr + hrr * lo)} – ${Math.round(rhr + hrr * hi)} bpm`;
      return {
        metrics: [
          { label: 'Estimated Max HR', value: `${maxHr} bpm`, highlight: true },
          { label: 'Zone 2 (Fat Burn / Aerobic Base 60-70%)', value: z(0.6, 0.7), highlight: true },
          { label: 'Zone 3 (Tempo 70-80%)', value: z(0.7, 0.8) },
          { label: 'Zone 4 (Threshold 80-90%)', value: z(0.8, 0.9) },
          { label: 'Zone 5 (VO₂ Max 90-100%)', value: z(0.9, 1.0) },
        ],
      };
    },
  },
  {
    id: 'one-rep-max',
    name: 'One-Rep Max (1RM) Strength Calculator',
    description: 'Estimate 1RM using Epley & Brzycki formulas plus percentage training loads.',
    category: 'health-everyday',
    subcategory: 'Body & Fitness',
    tags: ['1rm', 'gym', 'strength', 'lifting'],
    inputs: [
      { key: 'weight', label: 'Weight Lifted (kg or lb)', type: 'number', defaultValue: 100 },
      { key: 'reps', label: 'Reps Completed', type: 'number', defaultValue: 5, min: 1, max: 30 },
    ],
    compute: (v) => {
      const w = num(v.weight), r = Math.max(1, num(v.reps));
      const epley = r === 1 ? w : w * (1 + r / 30);
      return {
        metrics: [
          { label: 'Estimated 1RM (Epley)', value: fmt(epley, 1), highlight: true },
          { label: '90% (3-4 reps)', value: fmt(epley * 0.9, 1) },
          { label: '80% (7-8 reps)', value: fmt(epley * 0.8, 1) },
          { label: '70% (10-12 reps)', value: fmt(epley * 0.7, 1) },
        ],
      };
    },
  },
  {
    id: 'running-pace-calculator',
    name: 'Running Pace, Speed & Race Finish Predictor',
    description: 'Calculate min/km & min/mile pace and predict 5K, 10K, Half & Full Marathon times.',
    category: 'health-everyday',
    subcategory: 'Body & Fitness',
    tags: ['running', 'pace', 'marathon', '5k'],
    inputs: [
      { key: 'distKm', label: 'Distance (km)', type: 'number', defaultValue: 10 },
      { key: 'mins', label: 'Time (minutes)', type: 'number', defaultValue: 50 },
    ],
    compute: (v) => {
      const km = Math.max(0.1, num(v.distKm)), mins = Math.max(0.1, num(v.mins));
      const paceKm = mins / km;
      const paceMi = paceKm * 1.60934;
      const fmtPace = (p: number) => `${Math.floor(p)}:${String(Math.round((p % 1) * 60)).padStart(2, '0')}`;
      const fmtRace = (d: number) => {
        const tot = paceKm * d;
        const h = Math.floor(tot / 60), m = Math.floor(tot % 60), s = Math.round((tot % 1) * 60);
        return h > 0 ? `${h}h ${m}m ${s}s` : `${m}m ${s}s`;
      };
      return {
        metrics: [
          { label: 'Pace / km', value: `${fmtPace(paceKm)} /km`, highlight: true },
          { label: 'Pace / mile', value: `${fmtPace(paceMi)} /mi`, highlight: true },
          { label: '5K / 10K Est.', value: `${fmtRace(5)} / ${fmtRace(10)}` },
          { label: 'Half / Full Marathon', value: `${fmtRace(21.0975)} / ${fmtRace(42.195)}` },
        ],
      };
    },
  },
  {
    id: 'sleep-cycle-calculator',
    name: 'Sleep Cycle Wake-Up Time Calculator',
    description: 'Find optimal wake-up times aligned with 90-minute REM sleep cycles.',
    category: 'health-everyday',
    subcategory: 'Everyday Wellness',
    tags: ['sleep', 'rem', 'wake up', 'cycles'],
    inputs: [{ key: 'bedtime', label: 'Bedtime (HH:MM 24h)', type: 'text', defaultValue: '23:00' }],
    compute: (v) => {
      const m = String(v.bedtime).trim().match(/^(\d{1,2}):(\d{2})$/);
      if (!m) return { metrics: [{ label: 'Format', value: 'Enter HH:MM e.g. 23:00' }] };
      const startMin = Number(m[1]) * 60 + Number(m[2]) + 15; // 15 min fall asleep
      const fmtTime = (tot: number) => {
        const mod = ((tot % 1440) + 1440) % 1440;
        return `${String(Math.floor(mod / 60)).padStart(2, '0')}:${String(mod % 60).padStart(2, '0')}`;
      };
      return {
        metrics: [
          { label: '5 Cycles (7.5h sleep — Optimal)', value: fmtTime(startMin + 5 * 90), highlight: true },
          { label: '6 Cycles (9.0h sleep)', value: fmtTime(startMin + 6 * 90), highlight: true },
          { label: '4 Cycles (6.0h sleep)', value: fmtTime(startMin + 4 * 90) },
          { label: '3 Cycles (4.5h power)', value: fmtTime(startMin + 3 * 90) },
        ],
        notes: 'Includes 15 minutes average time to fall asleep + 90-minute sleep cycles.',
      };
    },
  },
  {
    id: 'water-intake-calculator',
    name: 'Daily Water Hydration Estimator',
    description: 'Estimate recommended daily water intake based on body weight and exercise.',
    category: 'health-everyday',
    subcategory: 'Everyday Wellness',
    tags: ['water', 'hydration', 'health'],
    inputs: [
      { key: 'kg', label: 'Body Weight (kg)', type: 'number', defaultValue: 70 },
      { key: 'exMin', label: 'Daily Exercise (min)', type: 'number', defaultValue: 30 },
    ],
    compute: (v) => {
      const liters = num(v.kg) * 0.033 + (num(v.exMin) / 30) * 0.35;
      return {
        metrics: [
          { label: 'Daily Water Target', value: `${fmt(liters, 2)} Liters`, highlight: true },
          { label: 'In US Fluid Ounces', value: `${Math.round(liters * 33.814)} fl oz` },
          { label: '250mL Glasses', value: `~${Math.ceil(liters / 0.25)} glasses` },
        ],
      };
    },
  },
  {
    id: 'paper-size-guide',
    name: 'ISO Paper Size & Envelope Lookup (A0–A7, Letter)',
    description: 'Look up exact mm, inches, and 300-DPI pixel dimensions for standard paper sizes.',
    category: 'health-everyday',
    subcategory: 'Home & Reference',
    tags: ['paper', 'a4', 'letter', 'print', 'dpi'],
    inputs: [
      { key: 'size', label: 'Paper Size', type: 'select', defaultValue: 'A4', options: ['A0', 'A1', 'A2', 'A3', 'A4', 'A5', 'A6', 'Letter', 'Legal', 'Tabloid'].map((x) => ({ label: x, value: x })) },
    ],
    compute: (v) => {
      const SIZES: Record<string, [number, number]> = {
        A0: [841, 1189], A1: [594, 841], A2: [420, 594], A3: [297, 420], A4: [210, 297],
        A5: [148, 210], A6: [105, 148], Letter: [215.9, 279.4], Legal: [215.9, 355.6], Tabloid: [279.4, 431.8],
      };
      const [w, h] = SIZES[String(v.size)] ?? SIZES.A4;
      return {
        metrics: [
          { label: 'Millimeters (mm)', value: `${w} × ${h} mm`, highlight: true },
          { label: 'Inches (in)', value: `${fmt(w / 25.4, 2)} × ${fmt(h / 25.4, 2)} in`, highlight: true },
          { label: '300 DPI Print Pixels', value: `${Math.round((w / 25.4) * 300)} × ${Math.round((h / 25.4) * 300)} px` },
        ],
      };
    },
  },
  {
    id: 'paint-coverage-estimator',
    name: 'Room Paint Coverage & Gallons Estimator',
    description: 'Estimate liters or gallons of paint needed based on wall dimensions and coats.',
    category: 'health-everyday',
    subcategory: 'Home & Reference',
    tags: ['paint', 'room', 'diy', 'home'],
    inputs: [
      { key: 'areaSqM', label: 'Total Wall Area (m²)', type: 'number', defaultValue: 45 },
      { key: 'coats', label: 'Number of Coats', type: 'number', defaultValue: 2, min: 1, max: 5 },
    ],
    compute: (v) => {
      const liters = (num(v.areaSqM) * num(v.coats)) / 10; // ~10 m2 per liter
      return {
        metrics: [
          { label: 'Paint Needed (Liters)', value: `${fmt(liters, 1)} L`, highlight: true },
          { label: 'US Gallons', value: `${fmt(liters / 3.78541, 2)} gal`, highlight: true },
        ],
        notes: 'Assumes standard coverage of ~10 m² (107 sq ft) per liter.',
      };
    },
  },

  // === DATE, TIME & LIVE TIMERS ===
  {
    id: 'unix-timestamp-converter',
    name: 'Unix Epoch Timestamp ↔ Date Converter',
    description: 'Convert Unix seconds/milliseconds to ISO-8601, UTC & local human dates.',
    category: 'date-time',
    subcategory: 'Timestamps & Zones',
    tags: ['unix', 'epoch', 'timestamp', 'date'],
    popular: true,
    inputs: [{ key: 'ts', label: 'Unix Timestamp (s or ms) or ISO Date', type: 'text', defaultValue: '1797494973' }],
    compute: (v) => {
      const raw = String(v.ts).trim();
      let d: Date;
      if (/^-?\d+$/.test(raw)) {
        const n = Number(raw);
        d = new Date(Math.abs(n) > 1e11 ? n : n * 1000);
      } else {
        d = new Date(raw);
      }
      if (Number.isNaN(d.getTime())) return { metrics: [{ label: 'Error', value: 'Invalid timestamp or date string' }] };
      return {
        metrics: [
          { label: 'Unix Seconds', value: String(Math.floor(d.getTime() / 1000)), highlight: true },
          { label: 'Unix Milliseconds', value: String(d.getTime()) },
          { label: 'ISO 8601 (UTC)', value: d.toISOString(), highlight: true },
          { label: 'Local Date & Time', value: d.toLocaleString() },
        ],
      };
    },
  },
  {
    id: 'age-calculator',
    name: 'Exact Age & Next Birthday Calculator',
    description: 'Find exact age in years, months, days, total hours & countdown to next birthday.',
    category: 'date-time',
    subcategory: 'Date Math',
    tags: ['age', 'birthday', 'date'],
    popular: true,
    inputs: [{ key: 'dob', label: 'Date of Birth', type: 'date', defaultValue: '1998-05-15' }],
    compute: (v) => {
      const dob = new Date(String(v.dob) + 'T00:00:00');
      const now = new Date();
      if (Number.isNaN(dob.getTime())) return { metrics: [{ label: 'Error', value: 'Select a valid birth date' }] };
      let yrs = now.getFullYear() - dob.getFullYear();
      let mos = now.getMonth() - dob.getMonth();
      let days = now.getDate() - dob.getDate();
      if (days < 0) { mos--; days += new Date(now.getFullYear(), now.getMonth(), 0).getDate(); }
      if (mos < 0) { yrs--; mos += 12; }
      const totalDays = Math.floor((now.getTime() - dob.getTime()) / 86400000);
      const nextBday = new Date(now.getFullYear(), dob.getMonth(), dob.getDate());
      if (nextBday < now) nextBday.setFullYear(now.getFullYear() + 1);
      const daysUntil = Math.ceil((nextBday.getTime() - now.getTime()) / 86400000);
      return {
        metrics: [
          { label: 'Exact Age', value: `${yrs} yrs, ${mos} mos, ${days} days`, highlight: true },
          { label: 'Next Birthday In', value: `${daysUntil} days`, highlight: true },
          { label: 'Total Days Lived', value: totalDays.toLocaleString() },
          { label: 'Day of Week Born', value: dob.toLocaleDateString(undefined, { weekday: 'long' }) },
        ],
      };
    },
  },
  {
    id: 'date-difference-calculator',
    name: 'Date Difference & Workdays Calculator',
    description: 'Calculate total days, weeks, months, and business workdays between two dates.',
    category: 'date-time',
    subcategory: 'Date Math',
    tags: ['date difference', 'days between', 'workdays'],
    popular: true,
    inputs: [
      { key: 'start', label: 'Start Date', type: 'date', defaultValue: '2026-01-01' },
      { key: 'end', label: 'End Date', type: 'date', defaultValue: '2026-12-31' },
    ],
    compute: (v) => {
      const d1 = new Date(String(v.start) + 'T00:00:00');
      const d2 = new Date(String(v.end) + 'T00:00:00');
      if (Number.isNaN(d1.getTime()) || Number.isNaN(d2.getTime())) return { metrics: [{ label: 'Error', value: 'Enter valid dates' }] };
      const diffMs = Math.abs(d2.getTime() - d1.getTime());
      const days = Math.round(diffMs / 86400000);
      let biz = 0;
      const cur = new Date(Math.min(d1.getTime(), d2.getTime()));
      const end = Math.max(d1.getTime(), d2.getTime());
      while (cur.getTime() <= end && biz < 50000) {
        const day = cur.getDay();
        if (day !== 0 && day !== 6) biz++;
        cur.setDate(cur.getDate() + 1);
      }
      return {
        metrics: [
          { label: 'Total Calendar Days', value: `${days.toLocaleString()} days`, highlight: true },
          { label: 'Business Workdays (Mon-Fri)', value: `${biz.toLocaleString()} days`, highlight: true },
          { label: 'Weeks', value: `${fmt(days / 7, 2)} weeks` },
          { label: 'Hours', value: `${(days * 24).toLocaleString()} hrs` },
        ],
      };
    },
  },
  {
    id: 'add-days-to-date',
    name: 'Add / Subtract Days from Date',
    description: 'Find the exact future or past date by adding or subtracting days/weeks.',
    category: 'date-time',
    subcategory: 'Date Math',
    tags: ['add days', 'date math', 'deadline'],
    inputs: [
      { key: 'base', label: 'Start Date', type: 'date', defaultValue: '2026-12-17' },
      { key: 'days', label: 'Days (+ or -)', type: 'number', defaultValue: 90 },
    ],
    compute: (v) => {
      const d = new Date(String(v.base) + 'T00:00:00');
      if (Number.isNaN(d.getTime())) return { metrics: [{ label: 'Error', value: 'Invalid date' }] };
      d.setDate(d.getDate() + Math.round(num(v.days)));
      return {
        metrics: [
          { label: 'Result Date', value: d.toISOString().slice(0, 10), highlight: true },
          { label: 'Readable Date', value: d.toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }) },
        ],
      };
    },
  },
  {
    id: 'world-timezone-converter',
    name: 'World Time Zone Converter',
    description: 'See any instant across UTC, New York, London, Berlin, Dubai, India, Tokyo & Sydney.',
    category: 'date-time',
    subcategory: 'Timestamps & Zones',
    tags: ['timezone', 'utc', 'world clock', 'meeting'],
    popular: true,
    inputs: [{ key: 'dt', label: 'Local Date/Time (YYYY-MM-DD HH:MM)', type: 'text', defaultValue: '2026-12-17 14:00' }],
    compute: (v) => {
      const parsed = new Date(String(v.dt).replace(' ', 'T'));
      const d = Number.isNaN(parsed.getTime()) ? new Date() : parsed;
      const zones = [
        ['UTC', 'UTC'],
        ['New York (EST/EDT)', 'America/New_York'],
        ['Los Angeles (PST/PDT)', 'America/Los_Angeles'],
        ['London (GMT/BST)', 'Europe/London'],
        ['Berlin / Paris (CET)', 'Europe/Berlin'],
        ['Dubai (GST)', 'Asia/Dubai'],
        ['Mumbai / Delhi (IST)', 'Asia/Kolkata'],
        ['Singapore (SGT)', 'Asia/Singapore'],
        ['Tokyo (JST)', 'Asia/Tokyo'],
        ['Sydney (AEST)', 'Australia/Sydney'],
      ];
      return {
        metrics: [
          { label: 'ISO Reference', value: d.toISOString(), highlight: true },
        ],
        table: {
          headers: ['City / Zone', 'Local Date & Time'],
          rows: zones.map(([label, tz]) => [
            label,
            new Intl.DateTimeFormat('en-US', { timeZone: tz, dateStyle: 'medium', timeStyle: 'short' }).format(d),
          ]),
        },
      };
    },
  },
  {
    id: 'countdown-timer',
    name: 'Live Countdown Timer',
    description: 'Interactive live countdown timer with minutes/seconds presets and completion alert.',
    category: 'date-time',
    subcategory: 'Live Timers',
    tags: ['countdown', 'timer', 'clock'],
    popular: true,
    liveMode: 'countdown',
    inputs: [{ key: 'minutes', label: 'Minutes', type: 'number', defaultValue: 5, min: 1, max: 180 }],
    compute: (v) => ({
      metrics: [{ label: 'Configured Duration', value: `${num(v.minutes)} minutes`, highlight: true }],
    }),
  },
  {
    id: 'stopwatch-laps',
    name: 'Precision Stopwatch with Lap Tracker',
    description: 'Live millisecond stopwatch with split/lap recording.',
    category: 'date-time',
    subcategory: 'Live Timers',
    tags: ['stopwatch', 'laps', 'timer'],
    popular: true,
    liveMode: 'stopwatch',
    inputs: [],
    compute: () => ({ metrics: [{ label: 'Mode', value: 'Live Stopwatch Ready' }] }),
  },
  {
    id: 'pomodoro-timer',
    name: 'Pomodoro Focus Timer (25 / 5)',
    description: 'Boost productivity with 25-minute deep work sessions and 5-minute breaks.',
    category: 'date-time',
    subcategory: 'Live Timers',
    tags: ['pomodoro', 'focus', 'productivity', 'timer'],
    popular: true,
    liveMode: 'pomodoro',
    inputs: [{ key: 'focusMin', label: 'Focus Session (min)', type: 'number', defaultValue: 25, min: 1, max: 90 }],
    compute: (v) => ({
      metrics: [{ label: 'Focus Target', value: `${num(v.focusMin)} min`, highlight: true }],
    }),
  },
];
