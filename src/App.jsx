import { useState } from 'react';
import transactions from './data/transactions.json';
import { useFilteredTransactions } from './hooks/useFilteredTransactions';
import KPICards from './components/KPICards';
import TransactionFunnel from './components/TransactionFunnel';
import FlowBreakdownChart from './components/FlowBreakdownChart';
import AuthRateByFlowChart from './components/AuthRateByFlowChart';
import IssuerAnalysis from './components/IssuerAnalysis';
import FilterPanel from './components/FilterPanel';
import TransactionTable from './components/TransactionTable';
import TrendChart from './components/TrendChart';
import AmountDistributionChart from './components/AmountDistributionChart';
import DeclineReasonsChart from './components/DeclineReasonsChart';

const DEFAULT_FILTERS = {
  startDate: '2026-02-19',
  endDate: '2026-03-04',
  amountMin: 5,
  amountMax: 2500,
  issuers: [],
  cardBrand: 'Both',
  status: 'All',
  flow: 'All',
};

export default function App() {
  const [filters, setFilters] = useState(DEFAULT_FILTERS);

  const { filteredTransactions, metrics, funnelData, flowBreakdown, authRateByFlow, issuerStats, dailyTrend, amountDistribution, declineReasons } =
    useFilteredTransactions(transactions, filters);

  function handleFlowClick(flowName) {
    const flowMap = { Frictionless: 'Frictionless', Challenge: 'Challenge', 'No 3DS': 'No 3DS' };
    setFilters(f => ({ ...f, flow: f.flow === flowMap[flowName] ? 'All' : flowMap[flowName] }));
  }

  return (
    <div className="min-h-screen bg-slate-100">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 px-6 py-4">
        <div className="max-w-screen-2xl mx-auto flex items-center justify-between">
          <div>
            <h1 className="text-lg font-bold text-slate-900">VivaMarket</h1>
            <p className="text-xs text-slate-500">3DS Compliance Dashboard · Feb 19 – Mar 4, 2026</p>
          </div>
          <div className="text-xs text-slate-400">
            Showing <span className="font-semibold text-slate-700">{filteredTransactions.length.toLocaleString()}</span> of {transactions.length.toLocaleString()} transactions
          </div>
        </div>
      </header>

      <div className="max-w-screen-2xl mx-auto px-4 py-6">
        <div className="flex gap-5">
          {/* Sidebar Filter */}
          <div className="w-52 shrink-0">
            <FilterPanel
              filters={filters}
              onChange={setFilters}
              onReset={() => setFilters(DEFAULT_FILTERS)}
            />
          </div>

          {/* Main Content */}
          <div className="flex-1 min-w-0 space-y-5">
            {/* KPI Cards */}
            <KPICards metrics={metrics} />

            {/* Row 2: Funnel + Donut */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              <TransactionFunnel funnelData={funnelData} />
              <FlowBreakdownChart flowBreakdown={flowBreakdown} onFlowClick={handleFlowClick} />
            </div>

            {/* Row 3: Auth Rate + Issuer Analysis */}
            <div className="grid grid-cols-1 lg:grid-cols-5 gap-5">
              <div className="lg:col-span-2">
                <AuthRateByFlowChart authRateByFlow={authRateByFlow} />
              </div>
              <div className="lg:col-span-3">
                <IssuerAnalysis issuerStats={issuerStats} />
              </div>
            </div>

            {/* Row 4: Trend + Amount Distribution */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              <TrendChart dailyTrend={dailyTrend} />
              <AmountDistributionChart amountDistribution={amountDistribution} />
            </div>

            {/* Row 5: Decline Reasons */}
            <DeclineReasonsChart declineReasons={declineReasons} />

            {/* Transaction Table */}
            <TransactionTable transactions={filteredTransactions} />
          </div>
        </div>
      </div>
    </div>
  );
}
