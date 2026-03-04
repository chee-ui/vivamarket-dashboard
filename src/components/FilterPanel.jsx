const ALL_ISSUERS = [
  'Banco do Brasil', 'Itaú Unibanco', 'Bradesco', 'Nubank',
  'Santander BR', 'Caixa Econômica', 'C6 Bank', 'BTG Pactual',
];

export default function FilterPanel({ filters, onChange, onReset }) {
  function set(key, value) {
    onChange({ ...filters, [key]: value });
  }

  function toggleIssuer(issuer) {
    const current = filters.issuers;
    const next = current.includes(issuer)
      ? current.filter(i => i !== issuer)
      : [...current, issuer];
    set('issuers', next);
  }

  return (
    <aside className="bg-white rounded-xl border border-slate-200 p-4 space-y-5 sticky top-4 text-sm">
      <div className="flex items-center justify-between">
        <h2 className="font-semibold text-slate-700 uppercase text-xs tracking-wide">Filters</h2>
        <button
          onClick={onReset}
          className="text-xs text-blue-600 hover:text-blue-800 font-medium"
        >
          Reset
        </button>
      </div>

      {/* Date Range */}
      <div>
        <label className="block text-xs font-medium text-slate-500 mb-1">Date Range</label>
        <div className="space-y-1">
          <input
            type="date"
            value={filters.startDate}
            min="2026-02-19"
            max="2026-03-04"
            onChange={e => set('startDate', e.target.value)}
            className="w-full border border-slate-200 rounded-lg px-2 py-1.5 text-xs text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-300"
          />
          <input
            type="date"
            value={filters.endDate}
            min="2026-02-19"
            max="2026-03-04"
            onChange={e => set('endDate', e.target.value)}
            className="w-full border border-slate-200 rounded-lg px-2 py-1.5 text-xs text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-300"
          />
        </div>
      </div>

      {/* Amount Range */}
      <div>
        <label className="block text-xs font-medium text-slate-500 mb-1">
          Amount: R$ {filters.amountMin} – R$ {filters.amountMax}
        </label>
        <div className="space-y-1">
          <input
            type="range" min="5" max="2500" step="5"
            value={filters.amountMin}
            onChange={e => set('amountMin', Number(e.target.value))}
            className="w-full accent-blue-500"
          />
          <input
            type="range" min="5" max="2500" step="5"
            value={filters.amountMax}
            onChange={e => set('amountMax', Number(e.target.value))}
            className="w-full accent-blue-500"
          />
        </div>
      </div>

      {/* Issuer */}
      <div>
        <label className="block text-xs font-medium text-slate-500 mb-2">Issuer Bank</label>
        <div className="space-y-1">
          {ALL_ISSUERS.map(issuer => (
            <label key={issuer} className="flex items-center gap-2 cursor-pointer hover:bg-slate-50 rounded px-1 py-0.5">
              <input
                type="checkbox"
                checked={filters.issuers.includes(issuer)}
                onChange={() => toggleIssuer(issuer)}
                className="accent-blue-500 w-3 h-3"
              />
              <span className="text-xs text-slate-700">{issuer}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Card Brand */}
      <div>
        <label className="block text-xs font-medium text-slate-500 mb-1">Card Brand</label>
        <div className="flex gap-1">
          {['Both', 'Visa', 'Mastercard'].map(brand => (
            <button
              key={brand}
              onClick={() => set('cardBrand', brand)}
              className={`flex-1 px-2 py-1 rounded-lg text-xs font-medium border transition-colors ${
                filters.cardBrand === brand
                  ? 'bg-blue-600 text-white border-blue-600'
                  : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
              }`}
            >
              {brand}
            </button>
          ))}
        </div>
      </div>

      {/* Status */}
      <div>
        <label className="block text-xs font-medium text-slate-500 mb-1">Final Status</label>
        <div className="flex gap-1">
          {['All', 'Approved', 'Declined'].map(status => (
            <button
              key={status}
              onClick={() => set('status', status)}
              className={`flex-1 px-2 py-1 rounded-lg text-xs font-medium border transition-colors ${
                filters.status === status
                  ? 'bg-blue-600 text-white border-blue-600'
                  : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
              }`}
            >
              {status}
            </button>
          ))}
        </div>
      </div>

      {/* 3DS Flow */}
      <div>
        <label className="block text-xs font-medium text-slate-500 mb-1">3DS Flow</label>
        <div className="grid grid-cols-2 gap-1">
          {['All', 'Frictionless', 'Challenge', 'No 3DS'].map(flow => (
            <button
              key={flow}
              onClick={() => set('flow', flow)}
              className={`px-2 py-1 rounded-lg text-xs font-medium border transition-colors ${
                filters.flow === flow
                  ? 'bg-blue-600 text-white border-blue-600'
                  : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
              }`}
            >
              {flow}
            </button>
          ))}
        </div>
      </div>
    </aside>
  );
}
