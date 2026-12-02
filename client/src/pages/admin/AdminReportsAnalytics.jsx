import React, { useState, useEffect, useMemo } from 'react';

export default function AdminReportsAnalytics() {
  const [activeTab, setActiveTab] = useState('income'); // 'income' | 'expenses'
  const [selectedMonth, setSelectedMonth] = useState('2026-11');
  const [selectedDate, setSelectedDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [showAllDatesInMonth, setShowAllDatesInMonth] = useState(false);

  const [unlocks, setUnlocks] = useState([]);
  const [withdrawals, setWithdrawals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  // Withdrawal logging form (money you removed from funds paid)
  const [withdrawAmount, setWithdrawAmount] = useState('');
  const [withdrawNote, setWithdrawNote] = useState('');
  const [withdrawDate, setWithdrawDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [savingWithdraw, setSavingWithdraw] = useState(false);

  const loadFinancialData = async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      // Pull contact unlock payments + admin overview/CMS/logs if available
      const [unlockRes, cmsRes] = await Promise.allSettled([
        fetch('/api/contact-unlock/admin/all'),
        fetch('/api/admin/cms'),
      ]);

      let parsedUnlocks = [];
      if (unlockRes.status === 'fulfilled' && unlockRes.value.ok) {
        const uData = await unlockRes.value.json();
        const rawList = uData.unlocks || uData.payments || uData.data || (Array.isArray(uData) ? uData : []);
        parsedUnlocks = rawList.map((item, idx) => {
          const created = item.createdAt || item.date || new Date().toISOString();
          const dt = new Date(created);
          const isoDay = isNaN(dt.getTime()) ? new Date().toISOString().split('T')[0] : dt.toISOString().split('T')[0];
          const monthKey = isoDay.slice(0, 7);

          const userName =
            item.userId?.username ||
            item.user?.username ||
            item.username ||
            item.payerName ||
            item.userId?.email ||
            item.email ||
            'Platform User';

          const userEmail = item.userId?.email || item.user?.email || item.email || '';

          const listingTitle =
            item.listingId?.title ||
            item.listing?.title ||
            item.listingTitle ||
            item.propertyTitle ||
            (item.listingId ? `Listing #${String(item.listingId).slice(-6)}` : 'Property Contact Unlock');

          const amount = Number(item.amountPaid ?? item.amount ?? item.price ?? 0) || 0;

          return {
            id: item._id || `unlock-${idx}`,
            userName,
            userEmail,
            listingTitle,
            amount,
            status: item.status || 'Completed',
            createdAt: created,
            isoDay,
            monthKey,
          };
        });
      }

      let parsedWithdrawals = [];
      if (cmsRes.status === 'fulfilled' && cmsRes.value.ok) {
        const cData = await cmsRes.value.json();
        const settings = cData.settings || [];
        const wSetting = settings.find((s) => s.section === 'admin_withdrawals');
        if (wSetting?.content) {
          const parsed = typeof wSetting.content === 'string' ? JSON.parse(wSetting.content) : wSetting.content;
          if (Array.isArray(parsed)) {
            parsedWithdrawals = parsed;
          }
        }
      }

      setUnlocks(parsedUnlocks);
      setWithdrawals(parsedWithdrawals);
    } catch (err) {
      console.error(err);
      setErrorMsg('Could not load complete financial records.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadFinancialData();
  }, []);

  const handleAddWithdrawal = async (e) => {
    e.preventDefault();
    const numericAmt = Number(withdrawAmount);
    if (!numericAmt || numericAmt <= 0) return;

    setSavingWithdraw(true);
    try {
      const isoDay = withdrawDate || new Date().toISOString().split('T')[0];
      const newEntry = {
        id: `wd-${Date.now()}`,
        userName: 'Admin Withdrawal',
        userEmail: withdrawNote || 'Removed from Collected Funds',
        listingTitle: withdrawNote || 'Owner Payout / Fund Removal',
        amount: numericAmt,
        status: 'Removed',
        createdAt: new Date(`${isoDay}T12:00:00`).toISOString(),
        isoDay,
        monthKey: isoDay.slice(0, 7),
      };

      const updatedList = [newEntry, ...withdrawals];
      const res = await fetch('/api/admin/cms', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          section: 'admin_withdrawals',
          content: JSON.stringify(updatedList),
        }),
      });
      const data = await res.json();
      if (data.success) {
        setWithdrawals(updatedList);
        setWithdrawAmount('');
        setWithdrawNote('');
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSavingWithdraw(false);
    }
  };

  const monthOptions = useMemo(() => {
    const set = new Set(['2026-11', '2026-10', '2026-09']);
    unlocks.forEach((u) => u.monthKey && set.add(u.monthKey));
    withdrawals.forEach((w) => w.monthKey && set.add(w.monthKey));
    return Array.from(set).sort().reverse();
  }, [unlocks, withdrawals]);

  const formatMonthLabel = (ym) => {
    const [y, m] = ym.split('-');
    const names = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const idx = Math.max(0, Math.min(11, Number(m) - 1));
    return `${names[idx]}.${y}`;
  };

  const formatNaira = (val) =>
    `₦${Number(val || 0).toLocaleString('en-NG', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;

  // Monthly records for active tab
  const monthlyRecords = useMemo(() => {
    const source = activeTab === 'income' ? unlocks : withdrawals;
    return source.filter((item) => item.monthKey === selectedMonth);
  }, [activeTab, unlocks, withdrawals, selectedMonth]);

  const totalMonthlyAmount = useMemo(
    () => monthlyRecords.reduce((sum, r) => sum + (Number(r.amount) || 0), 0),
    [monthlyRecords]
  );

  // Build daily buckets for chart (last 7 days or days in selected month)
  const dailyChartData = useMemo(() => {
    const map = new Map();
    monthlyRecords.forEach((rec) => {
      const prev = map.get(rec.isoDay) || 0;
      map.set(rec.isoDay, prev + (Number(rec.amount) || 0));
    });

    // Ensure selectedDate is included if in selectedMonth
    if (selectedDate && selectedDate.startsWith(selectedMonth) && !map.has(selectedDate)) {
      map.set(selectedDate, 0);
    }

    const sortedDays = Array.from(map.keys()).sort();
    const sliceDays = sortedDays.slice(-7);
    const maxVal = Math.max(1000, ...sliceDays.map((d) => map.get(d) || 0));

    return sliceDays.map((day) => {
      const amt = map.get(day) || 0;
      const shortLabel = day.slice(5); // MM-DD like OPay 11-16 .. 11-20
      const heightPercent = Math.max(4, Math.min(100, Math.round((amt / maxVal) * 100)));
      return { day, shortLabel, amount: amt, heightPercent };
    });
  }, [monthlyRecords, selectedDate, selectedMonth]);

  // Breakdown per listing / category ("Bill distributed" style section)
  const distributionBreakdown = useMemo(() => {
    const grouped = new Map();
    monthlyRecords.forEach((rec) => {
      const key = rec.listingTitle || 'General';
      grouped.set(key, (grouped.get(key) || 0) + (Number(rec.amount) || 0));
    });
    return Array.from(grouped.entries())
      .map(([label, total]) => ({ label, total }))
      .sort((a, b) => b.total - a.total);
  }, [monthlyRecords]);

  // Day-filtered transactions for the OPay-style Transaction History
  const filteredTransactions = useMemo(() => {
    if (showAllDatesInMonth) {
      return monthlyRecords;
    }
    return monthlyRecords.filter((item) => item.isoDay === selectedDate);
  }, [monthlyRecords, selectedDate, showAllDatesInMonth]);

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-14 px-3 sm:px-6">
      {/* Top OPay-style Statistical Analysis Header */}
      <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="px-6 pt-6 pb-2 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#102A43]">Statistical Analysis</h1>
            <p className="text-xs sm:text-sm text-gray-500 mt-0.5">
              Track user payments received, funds removed, and daily listing view transactions.
            </p>
          </div>
          <button
            type="button"
            onClick={loadFinancialData}
            className="px-4 py-2 rounded-xl text-xs font-bold bg-slate-100 text-[#102A43] hover:bg-slate-200 transition"
          >
            Refresh Data
          </button>
        </div>

        {/* Expenses / Income Tabs matching OPay */}
        <div className="grid grid-cols-2 border-b border-gray-100 mt-3">
          <button
            type="button"
            onClick={() => setActiveTab('expenses')}
            className={`py-4 text-base font-bold text-center border-b-2 transition-colors ${
              activeTab === 'expenses'
                ? 'border-[#13865D] text-[#13865D]'
                : 'border-transparent text-gray-500 hover:text-gray-800'
            }`}
          >
            Expenses
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('income')}
            className={`py-4 text-base font-bold text-center border-b-2 transition-colors ${
              activeTab === 'income'
                ? 'border-[#13865D] text-[#13865D]'
                : 'border-transparent text-gray-500 hover:text-gray-800'
            }`}
          >
            Income
          </button>
        </div>

        {/* Month Selector + Total Count & Naira Figure */}
        <div className="p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="inline-flex items-center gap-2 bg-gray-100 px-3.5 py-2 rounded-xl">
              <span className="text-xs font-semibold text-gray-500">Period:</span>
              <select
                value={selectedMonth}
                onChange={(e) => {
                  const newMonth = e.target.value;
                  setSelectedMonth(newMonth);
                  if (!selectedDate.startsWith(newMonth)) {
                    setSelectedDate(`${newMonth}-01`);
                  }
                }}
                className="bg-transparent font-bold text-sm text-[#102A43] focus:outline-none cursor-pointer"
              >
                {monthOptions.map((ym) => (
                  <option key={ym} value={ym}>
                    {formatMonthLabel(ym)}
                  </option>
                ))}
              </select>
            </div>

            <div className="text-xs text-gray-500 font-medium">
              Net Available:{' '}
              <span className="font-bold text-[#102A43]">
                {formatNaira(
                  unlocks
                    .filter((u) => u.monthKey === selectedMonth)
                    .reduce((s, r) => s + r.amount, 0) - totalMonthlyAmount
                )}
              </span>
            </div>
          </div>

          <div>
            <p className="text-sm font-medium text-gray-500">
              Total {monthlyRecords.length} {activeTab === 'income' ? 'Income' : 'Expenses'}
            </p>
            <p className="text-3xl sm:text-4xl font-extrabold text-[#102A43] tracking-tight mt-1">
              {formatNaira(totalMonthlyAmount)}
            </p>
          </div>

          {/* Daily Bar Chart Card */}
          <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-[0_2px_12px_rgba(0,0,0,0.03)]">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-base font-bold text-[#102A43]">
                {activeTab === 'income' ? 'Daily Income' : 'Daily Expenses'}
              </h2>
              <span className="text-xs text-gray-400">Click any bar to filter that day</span>
            </div>

            {loading ? (
              <div className="h-48 flex items-center justify-center text-sm text-gray-400">
                Loading statistical chart...
              </div>
            ) : dailyChartData.length === 0 ? (
              <div className="h-48 flex items-center justify-center text-sm text-gray-400">
                No daily records for {formatMonthLabel(selectedMonth)} yet.
              </div>
            ) : (
              <div className="h-56 flex items-end justify-around gap-2 sm:gap-4 pt-8 pb-2 border-b border-gray-200 px-2">
                {dailyChartData.map((bar) => {
                  const isSelected = !showAllDatesInMonth && selectedDate === bar.day;
                  return (
                    <button
                      key={bar.day}
                      type="button"
                      onClick={() => {
                        setShowAllDatesInMonth(false);
                        setSelectedDate(bar.day);
                      }}
                      className="flex-1 flex flex-col items-center justify-end h-full group focus:outline-none"
                    >
                      <span className="text-[10px] sm:text-xs font-semibold text-[#13865D] mb-1.5 whitespace-nowrap">
                        ₦{bar.amount.toLocaleString('en-NG', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </span>
                      <div
                        style={{ height: `${bar.heightPercent}%` }}
                        className={`w-6 sm:w-9 rounded-t-md transition-all ${
                          isSelected
                            ? 'bg-[#0f6b4a] ring-2 ring-[#13865D]/40'
                            : 'bg-[#13865D] group-hover:bg-[#0f6b4a]'
                        }`}
                      />
                    </button>
                  );
                })}
              </div>
            )}

            {dailyChartData.length > 0 && (
              <div className="flex justify-around gap-2 sm:gap-4 pt-2.5 px-2">
                {dailyChartData.map((bar) => (
                  <span
                    key={`${bar.day}-lbl`}
                    className={`flex-1 text-center text-[11px] sm:text-xs ${
                      !showAllDatesInMonth && selectedDate === bar.day
                        ? 'font-bold text-[#102A43]'
                        : 'text-gray-400'
                    }`}
                  >
                    {bar.shortLabel}
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Breakdown / Distribution Section */}
          <div className="bg-white rounded-2xl border border-gray-100 p-5">
            <h3 className="text-base font-bold text-[#102A43] mb-3">
              {activeTab === 'income' ? 'Listing Views / Unlocks Breakdown' : 'Removed Funds Breakdown'}
            </h3>
            {distributionBreakdown.length === 0 ? (
              <p className="text-sm text-gray-400">No items recorded for this period.</p>
            ) : (
              <div className="space-y-2.5">
                {distributionBreakdown.map((row) => (
                  <div
                    key={row.label}
                    className="flex items-center justify-between py-2 px-3 rounded-xl bg-slate-50 text-sm"
                  >
                    <span className="font-semibold text-gray-800 truncate pr-4">{row.label}</span>
                    <span className="font-bold text-[#102A43] whitespace-nowrap">{formatNaira(row.total)}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Record Money Removed (Expenses) Quick Card */}
      {activeTab === 'expenses' && (
        <form
          onSubmit={handleAddWithdrawal}
          className="bg-white rounded-3xl shadow-sm border border-gray-100 p-6 space-y-4"
        >
          <h3 className="text-lg font-bold text-[#102A43]">Record Money Removed From Paid Funds</h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">Amount Removed (₦)</label>
              <input
                type="number"
                step="0.01"
                required
                value={withdrawAmount}
                onChange={(e) => setWithdrawAmount(e.target.value)}
                placeholder="e.g. 5000"
                className="w-full p-3 rounded-xl border border-gray-200 text-sm font-medium focus:outline-none focus:border-[#13865D]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">Date Removed</label>
              <input
                type="date"
                value={withdrawDate}
                onChange={(e) => setWithdrawDate(e.target.value)}
                className="w-full p-3 rounded-xl border border-gray-200 text-sm font-medium focus:outline-none focus:border-[#13865D]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">Reason / Note</label>
              <input
                type="text"
                value={withdrawNote}
                onChange={(e) => setWithdrawNote(e.target.value)}
                placeholder="e.g. Bank transfer to personal account"
                className="w-full p-3 rounded-xl border border-gray-200 text-sm font-medium focus:outline-none focus:border-[#13865D]"
              />
            </div>
          </div>
          <button
            type="submit"
            disabled={savingWithdraw}
            className="px-6 py-3 rounded-xl bg-[#102A43] text-white text-sm font-bold hover:bg-[#13865D] transition"
          >
            {savingWithdraw ? 'Saving...' : 'Log Removed Amount'}
          </button>
        </form>
      )}

      {/* OPay-Style Daily Transaction History Filter & Feed */}
      <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-gray-100 pb-4">
          <div>
            <h2 className="text-xl font-bold text-[#102A43]">Transaction History</h2>
            <p className="text-xs text-gray-500 mt-0.5">
              Filter user payments made to view/unlock listings on a specific day.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <label className="text-xs font-semibold text-gray-600">Day:</label>
            <input
              type="date"
              value={selectedDate}
              disabled={showAllDatesInMonth}
              onChange={(e) => {
                setSelectedDate(e.target.value);
                if (e.target.value && e.target.value.slice(0, 7) !== selectedMonth) {
                  setSelectedMonth(e.target.value.slice(0, 7));
                }
              }}
              className="px-3 py-2 rounded-xl border border-gray-200 text-xs font-bold text-[#102A43] disabled:opacity-50"
            />
            <button
              type="button"
              onClick={() => setShowAllDatesInMonth((prev) => !prev)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition ${
                showAllDatesInMonth
                  ? 'bg-[#13865D] text-white'
                  : 'bg-slate-100 text-[#102A43] hover:bg-slate-200'
              }`}
            >
              {showAllDatesInMonth ? 'Showing Full Month' : 'Show Full Month'}
            </button>
          </div>
        </div>

        {errorMsg && <p className="text-sm text-amber-700 bg-amber-50 p-3 rounded-xl">{errorMsg}</p>}

        {filteredTransactions.length === 0 ? (
          <div className="py-10 text-center text-sm text-gray-400">
            No {activeTab === 'income' ? 'listing view/unlock' : 'expense'} transactions found for{' '}
            <span className="font-semibold text-gray-600">
              {showAllDatesInMonth ? formatMonthLabel(selectedMonth) : selectedDate}
            </span>
            .
          </div>
        ) : (
          <div className="divide-y divide-gray-100">
            {filteredTransactions.map((tx) => (
              <div
                key={tx.id}
                className="py-4 flex items-center justify-between gap-4 hover:bg-slate-50/70 px-3 rounded-2xl transition"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm shrink-0 ${
                      activeTab === 'income'
                        ? 'bg-emerald-50 text-[#13865D]'
                        : 'bg-amber-50 text-amber-700'
                    }`}
                  >
                    {(tx.userName || 'U').charAt(0).toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <p className="font-bold text-sm text-[#102A43] truncate">{tx.userName}</p>
                    <p className="text-xs text-gray-500 truncate">
                      {tx.listingTitle} {tx.userEmail ? `• ${tx.userEmail}` : ''}
                    </p>
                    <p className="text-[11px] text-gray-400 mt-0.5">
                      {new Date(tx.createdAt).toLocaleString()}
                    </p>
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <p
                    className={`font-extrabold text-sm sm:text-base ${
                      activeTab === 'income' ? 'text-[#13865D]' : 'text-red-600'
                    }`}
                  >
                    {activeTab === 'income' ? '+' : '-'}
                    {formatNaira(tx.amount)}
                  </p>
                  <span className="inline-block mt-1 text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-600">
                    {tx.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}