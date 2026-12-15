/* Ratecraft — US federal tax constants and arithmetic for tax year 2026.
   One source of truth for the contractor-vs-employee and self-employment tax tools.

   Sources, checked December 2026:
   - Rev. Proc. 2025-32 (2026 rate tables, standard deduction)
   - 2026 Schedule SE (Form 1040): 92.35% factor, $184,500 Social Security wage base,
     15.3% combined rate, one-half of SE tax deductible
   - Form 8959 (Additional Medicare Tax): 0.9% above $200,000 single/HoH, $250,000 MFJ, $125,000 MFS
   - §199A qualified business income deduction: 20%, threshold where the 32% bracket starts.

   Nothing here is stored or sent anywhere; it is plain arithmetic on numbers the visitor typed. */
window.RatecraftTax = (function () {
  "use strict";

  var YEAR = 2026;
  var SS_BASE = 184500;          /* Social Security wage base */
  var SS_RATE = 0.124;           /* self-employed Social Security share */
  var MED_RATE = 0.029;          /* self-employed Medicare share */
  var SE_FACTOR = 0.9235;        /* share of net profit that is net earnings */
  var SE_FLOOR = 400;            /* below $400 of net earnings there is no SE tax */
  var SE_SS_EMPLOYEE = 0.062;
  var SE_MED_EMPLOYEE = 0.0145;
  var ADDL_MED_RATE = 0.009;
  var QBI_RATE = 0.20;

  var SD = { single: 16100, mfj: 32200, hoh: 24150, mfs: 16100 };

  var BRACKETS = {
    single: [[12400, 0.10], [50400, 0.12], [105700, 0.22], [201775, 0.24], [256225, 0.32], [640600, 0.35], [Infinity, 0.37]],
    mfj:    [[24800, 0.10], [100800, 0.12], [211400, 0.22], [403550, 0.24], [512450, 0.32], [768700, 0.35], [Infinity, 0.37]],
    hoh:    [[17700, 0.10], [67450, 0.12], [105700, 0.22], [201750, 0.24], [256200, 0.32], [640600, 0.35], [Infinity, 0.37]],
    mfs:    [[12400, 0.10], [50400, 0.12], [105700, 0.22], [201775, 0.24], [256225, 0.32], [384350, 0.35], [Infinity, 0.37]]
  };

  /* Additional Medicare Tax thresholds (Form 8959) */
  var ADDL_MED = { single: 200000, mfj: 250000, hoh: 200000, mfs: 125000 };

  /* §199A threshold: taxable income at which the 32% bracket begins */
  var QBI_CAP = { single: 201775, mfj: 403550, hoh: 201750, mfs: 201775 };

  function statusKey(s) {
    return BRACKETS.hasOwnProperty(s) ? s : "single";
  }

  function standardDeduction(status) {
    return SD[statusKey(status)];
  }

  function incomeTax(taxable, status) {
    var t = Math.max(0, taxable || 0);
    var b = BRACKETS[statusKey(status)];
    var tax = 0, floor = 0;
    for (var i = 0; i < b.length; i++) {
      var cap = b[i][0], rate = b[i][1];
      if (t > floor) {
        tax += (Math.min(t, cap) - floor) * rate;
        floor = cap;
      } else {
        break;
      }
    }
    return tax;
  }

  /* Self-employment tax on a net profit, with W-2 wages using up the Social Security base first. */
  function seTax(profit, w2wages, status) {
    var p = Math.max(0, profit || 0);
    var wages = Math.max(0, w2wages || 0);
    var net = p * SE_FACTOR;
    if (net < SE_FLOOR) {
      return { net: 0, ss: 0, med: 0, addl: 0, total: 0, half: 0 };
    }
    var room = Math.max(0, SS_BASE - Math.min(wages, SS_BASE));
    var ss = SS_RATE * Math.min(net, room);
    var med = MED_RATE * net;
    var addl = ADDL_MED_RATE * Math.max(0, net + wages - ADDL_MED[statusKey(status)]);
    return {
      net: net,
      ss: ss,
      med: med,
      addl: addl,
      total: ss + med + addl,
      half: (ss + med) / 2
    };
  }

  /* Employee side of payroll tax (Social Security, Medicare, Additional Medicare). */
  function employeeFica(wages, status, otherWages) {
    var w = Math.max(0, wages || 0);
    var other = Math.max(0, otherWages || 0);
    var room = Math.max(0, SS_BASE - other);
    var ss = SE_SS_EMPLOYEE * Math.min(w, room);
    var med = SE_MED_EMPLOYEE * w;
    var addl = ADDL_MED_RATE * Math.max(0, w + other - ADDL_MED[statusKey(status)]);
    return { ss: ss, med: med, addl: addl, total: ss + med + addl };
  }

  /* Simplified §199A deduction: 20% of (profit − half of SE tax), capped at 20% of taxable
     income before it. Above the threshold the W-2 wage and property limits apply, which this
     estimate cannot see, so it declines to apply the deduction there and says so. */
  function qbi(profit, halfSe, taxableBeforeQbi, status) {
    var p = Math.max(0, profit || 0);
    if (p <= 0) return { amount: 0, limited: false };
    var base = Math.max(0, p - (halfSe || 0));
    var limited = taxableBeforeQbi > QBI_CAP[statusKey(status)];
    var amount = Math.min(QBI_RATE * base, QBI_RATE * Math.max(0, taxableBeforeQbi || 0));
    return { amount: limited ? 0 : Math.max(0, amount), limited: limited };
  }

  /* Federal income tax for a self-employed person, itemised. */
  function selfEmployedFederal(o) {
    var status = statusKey(o.status);
    var profit = Math.max(0, o.profit || 0);
    var wages = Math.max(0, o.wages || 0);
    var health = Math.max(0, o.healthPremiums || 0);
    var se = seTax(profit, wages, status);
    var agi = profit + wages - se.half - health;
    var taxableBeforeQbi = Math.max(0, agi - standardDeduction(status));
    var q = qbi(profit, se.half, taxableBeforeQbi, status);
    var taxable = Math.max(0, taxableBeforeQbi - q.amount);
    var fit = incomeTax(taxable, status);
    var fica = employeeFica(wages, status, 0);
    return {
      se: se,
      agi: agi,
      taxableBeforeQbi: taxableBeforeQbi,
      qbi: q,
      taxable: taxable,
      incomeTax: fit,
      ficaOnWages: fica,
      federalTotal: fit + se.total + fica.total
    };
  }

  return {
    YEAR: YEAR,
    SS_BASE: SS_BASE,
    SE_FACTOR: SE_FACTOR,
    SE_FLOOR: SE_FLOOR,
    ADDL_MED: ADDL_MED,
    QBI_CAP: QBI_CAP,
    standardDeduction: standardDeduction,
    incomeTax: incomeTax,
    seTax: seTax,
    employeeFica: employeeFica,
    qbi: qbi,
    selfEmployedFederal: selfEmployedFederal
  };
})();
