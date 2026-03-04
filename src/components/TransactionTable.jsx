import { useState } from 'react';
import { format } from 'date-fns';

function exportCSV(transactions) {
  const headers = ['id', 'timestamp', 'amount', 'currency', 'card_brand', 'issuer_name', 'three_ds_flow', 'three_ds_result', 'final_status', 'decline_reason'];
  const rows = transactions.map(t =>
    headers.map(h => {
      const v = t[h];
      if (v == null) return '';
      if (typeof v === 'string' && v.includes(',')) return `"${v}"`;
      return v;
    }).join(',')
  );
  const csv = [headers.join(','), ...rows].join('\n');
  const blob = new Blob([csv], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `vivamarket-transactions-${format(new Date(), 'yyyyMMdd-HHmm')}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

function exportJSON(transactions) {
  const blob = new Blob([JSON.stringify(transactions, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `vivamarket-transactions-${format(new Date(), 'yyyyMMdd-HHmm')}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

const PAGE_SIZE = 25;

const COLUMNS = [
  { key: 'timestamp', label: 'Time' },
  { key: 'amount', label: 'Amount' },
  { key: 'card_brand', label: 'Brand' },
  { key: 'issuer_name', label: 'Issuer' },
  { key: 'three_ds_flow', label: '3DS Flow' },
  { key: 'three_ds_result', label: 'Auth Result' },
  { key: 'final_status', label: 'Status' },
  { key: 'decline_reason', label: 'Decline Reason' },
];

const FLOW_BADGE = {
  frictionless: 'bg-blue-100 text-blue-700',
  challenge: 'bg-yellow-100 text-yellow-700',
  none: 'bg-slate-100 text-slate-500',
};

const AUTH_BADGE = {
  authenticated: 'bg-green-100 text-green-700',
  failed: 'bg-red-100 text-red-700',
  not_authenticated: 'bg-orange-100 text-orange-700',
};

function sortTransactions(txns, sortKey, sortDir) {
  if (!sortKey) return txns;
  return [...txns].sort((a, b) => {
    let av = a[sortKey], bv = b[sortKey];
    if (av == null) av = '';
    if (bv == null) bv = '';
    if (typeof av === 'number') return sortDir === 'asc' ? av - bv : bv - av;
    return sortDir === 'asc' ? String(av).localeCompare(String(bv)) : String(bv).localeCompare(String(av));
  });
}

export default function TransactionTable({ transactions }) {
  const [page, setPage] = useState(1);
  const [sortKey, setSortKey] = useState('timestamp');
  const [sortDir, setSortDir] = useState('desc');

  function handleSort(key) {
    if (sortKey === key) {
      setSortDir(d => d === 'asc' ? 'desc' : 'asc');
    } else {
      setSortKey(key);
      setSortDir('asc');
    }
    setPage(1);
  }

  const sorted = sortTransactions(transactions, sortKey, sortDir);
  const totalPages = Math.max(1, Math.ceil(sorted.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageData = sorted.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-5">
      <div className="flex items-center justify-between mb-3">
        <div>
          <h2 className="text-sm font-semibold text-slate-700 uppercase tracking-wide">Transactions</h2>
          <span className="text-xs text-slate-400">{transactions.length.toLocaleString()} rows</span>
        </div>
        <div className="flex gap-1.5">
          <button
            onClick={() => exportCSV(transactions)}
            disabled={transactions.length === 0}
            className="px-3 py-1.5 text-xs rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed font-medium"
          >
            ↓ CSV
          </button>
          <button
            onClick={() => exportJSON(transactions)}
            disabled={transactions.length === 0}
            className="px-3 py-1.5 text-xs rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed font-medium"
          >
            ↓ JSON
          </button>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-xs">
          <thead>
            <tr className="border-b border-slate-100">
              {COLUMNS.map(col => (
                <th
                  key={col.key}
                  onClick={() => handleSort(col.key)}
                  className="text-left py-2 px-2 font-semibold text-slate-500 cursor-pointer hover:text-slate-700 select-none whitespace-nowrap"
                >
                  {col.label}
                  {sortKey === col.key && (
                    <span className="ml-1 text-blue-500">{sortDir === 'asc' ? '↑' : '↓'}</span>
                  )}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {pageData.length === 0 ? (
              <tr>
                <td colSpan={COLUMNS.length} className="py-8 text-center text-slate-400">No transactions match the current filters.</td>
              </tr>
            ) : pageData.map(t => (
              <tr key={t.id} className="border-b border-slate-50 hover:bg-slate-50">
                <td className="py-2 px-2 text-slate-600 whitespace-nowrap">
                  {format(new Date(t.timestamp), 'MMM d, HH:mm')}
                </td>
                <td className="py-2 px-2 font-medium text-slate-700 whitespace-nowrap">
                  R$ {t.amount.toFixed(2)}
                </td>
                <td className="py-2 px-2 text-slate-600">{t.card_brand}</td>
                <td className="py-2 px-2 text-slate-700">{t.issuer_name}</td>
                <td className="py-2 px-2">
                  <span className={`inline-block px-2 py-0.5 rounded-full font-medium ${FLOW_BADGE[t.three_ds_flow] || 'bg-slate-100 text-slate-500'}`}>
                    {t.three_ds_flow === 'none' ? 'None' : t.three_ds_flow.charAt(0).toUpperCase() + t.three_ds_flow.slice(1)}
                  </span>
                </td>
                <td className="py-2 px-2">
                  {t.three_ds_result ? (
                    <span className={`inline-block px-2 py-0.5 rounded-full font-medium ${AUTH_BADGE[t.three_ds_result] || 'bg-slate-100 text-slate-500'}`}>
                      {t.three_ds_result.replace('_', ' ')}
                    </span>
                  ) : (
                    <span className="text-slate-300">—</span>
                  )}
                </td>
                <td className="py-2 px-2">
                  <span className={`inline-block px-2 py-0.5 rounded-full font-semibold ${t.final_status === 'approved' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                    {t.final_status.charAt(0).toUpperCase() + t.final_status.slice(1)}
                  </span>
                </td>
                <td className="py-2 px-2 text-slate-500">
                  {t.decline_reason ? t.decline_reason.replace(/_/g, ' ') : <span className="text-slate-300">—</span>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between mt-3">
          <span className="text-xs text-slate-400">
            Page {safePage} of {totalPages}
          </span>
          <div className="flex gap-1">
            <button
              onClick={() => setPage(p => Math.max(1, p - 1))}
              disabled={safePage === 1}
              className="px-3 py-1 text-xs rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              Prev
            </button>
            {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
              const pageNum = Math.max(1, Math.min(totalPages - 4, safePage - 2)) + i;
              if (pageNum > totalPages) return null;
              return (
                <button
                  key={pageNum}
                  onClick={() => setPage(pageNum)}
                  className={`px-3 py-1 text-xs rounded-lg border transition-colors ${
                    pageNum === safePage
                      ? 'bg-blue-600 text-white border-blue-600'
                      : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {pageNum}
                </button>
              );
            })}
            <button
              onClick={() => setPage(p => Math.min(totalPages, p + 1))}
              disabled={safePage === totalPages}
              className="px-3 py-1 text-xs rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
