import { useState } from 'react';
import { MapPin, ChevronDown, ChevronUp, Send, Calendar, Info } from 'lucide-react';
import { useApp } from '../../store/AppContext';

// ── DIRECT COST ───────────────────────────────────────────────────────────────
function MethodBadge({ method, onChange }) {
  const [open, setOpen] = useState(false);
  const methods = ['Labor cost', 'Fixed cost', 'Material cost'];
  const colors = {
    'Labor cost': 'bg-blue-100 text-blue-700 border-blue-200',
    'Fixed cost': 'bg-orange-100 text-orange-700 border-orange-200',
    'Material cost': 'bg-green-100 text-green-700 border-green-200',
    '': 'bg-gray-100 text-gray-500 border-gray-200',
  };

  if (!method) return <span className="text-xs text-gray-400">—</span>;

  return (
    <div className="relative inline-block">
      <button onClick={() => setOpen(!open)}
        className={`flex items-center gap-1 px-2 py-0.5 rounded border text-xs font-medium ${colors[method] || colors['']}`}>
        {method} <ChevronDown size={10} />
      </button>
      {open && (
        <div className="absolute top-full left-0 mt-1 bg-white border border-gray-200 rounded shadow-lg z-20 min-w-[120px]">
          {methods.map(m => (
            <button key={m} type="button" onClick={() => { onChange(m); setOpen(false); }}
              className="block w-full text-left px-3 py-1.5 text-xs hover:bg-gray-50">
              {m}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function DirectCostRow({ row, onToggle, onMethodChange }) {
  const [showTooltip, setShowTooltip] = useState(false);

  return (
    <>
      <tr className={`border-b border-gray-100 hover:bg-gray-50 ${row.children?.length ? 'font-medium' : ''}`}>
        <td className="py-2 px-3 text-sm text-gray-700" style={{ paddingLeft: row.isChild ? 24 : 12 }}>
          {row.job}
        </td>
        <td className="py-2 px-3 text-sm text-gray-600">{row.assignee}</td>
        <td className="py-2 px-3 text-sm text-gray-600">
          {row.hours > 0 && (
            <span className="flex items-center gap-1 whitespace-nowrap">
              <span className="text-gray-800 font-medium">{row.hours}h</span>
              <span className="text-gray-400">●</span>
              <span>{row.start} - {row.end}</span>
              <Calendar size={12} className="text-gray-400 ml-0.5" />
            </span>
          )}
        </td>
        <td className="py-2 px-3 text-sm text-gray-600">{row.rate}</td>
        <td className="py-2 px-3">
          <div className="relative">
            <MethodBadge method={row.method} onChange={(m) => onMethodChange(row.id, m)} />
            {row.method === 'Labor cost' && (
              <div className="relative inline-block ml-1"
                onMouseEnter={() => setShowTooltip(true)} onMouseLeave={() => setShowTooltip(false)}>
                {showTooltip && (
                  <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-1 bg-gray-800 text-white text-xs rounded px-2 py-1 whitespace-nowrap z-30">
                    Time x Rate
                  </div>
                )}
              </div>
            )}
          </div>
        </td>
        <td className="py-2 px-3 text-sm font-semibold text-gray-800 text-right">{row.total}</td>
        <td className="py-2 px-2 text-center">
          {row.children !== undefined && (
            <button onClick={() => onToggle(row.id)} className="text-gray-400 hover:text-gray-600">
              {row.expanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
            </button>
          )}
        </td>
      </tr>
      {row.expanded && row.children?.map(child => (
        <DirectCostRow key={child.id} row={{ ...child, isChild: true, children: undefined }} onToggle={onToggle} onMethodChange={onMethodChange} />
      ))}
    </>
  );
}

function DirectCostTab() {
  const { directCosts, setDirectCosts } = useApp();

  const handleToggle = (id) => {
    setDirectCosts(prev => prev.map(r => r.id === id ? { ...r, expanded: !r.expanded } : r));
  };

  const handleMethodChange = (id, method) => {
    setDirectCosts(prev => prev.map(r => r.id === id ? { ...r, method } : r));
  };

  return (
    <div>
      <table className="w-full">
        <thead>
          <tr className="border-b border-gray-200">
            <th className="text-left py-2 px-3 text-xs font-medium text-gray-500">Job</th>
            <th className="text-left py-2 px-3 text-xs font-medium text-gray-500">Assignee</th>
            <th className="text-left py-2 px-3 text-xs font-medium text-gray-500">Time</th>
            <th className="text-left py-2 px-3 text-xs font-medium text-gray-500">Rate</th>
            <th className="text-left py-2 px-3 text-xs font-medium text-gray-500">Cost method</th>
            <th className="text-right py-2 px-3 text-xs font-medium text-gray-500">Total</th>
            <th className="w-8" />
          </tr>
        </thead>
        <tbody>
          {directCosts.map(row => (
            <DirectCostRow key={row.id} row={row} onToggle={handleToggle} onMethodChange={handleMethodChange} />
          ))}
        </tbody>
      </table>
      <div className="flex justify-end px-3 py-3 border-t border-gray-200 mt-2">
        <div className="flex items-center gap-4">
          <span className="text-sm text-gray-600">Total direct cost</span>
          <span className="text-base font-bold text-blue-600">2.000.000đ</span>
        </div>
      </div>
    </div>
  );
}

// ── INDIRECT COST ─────────────────────────────────────────────────────────────
function IndirectCostTab() {
  const { indirectCosts, setIndirectCosts, indirectLevel, setIndirectLevel } = useApp();
  const levels = ['Job', 'Task', 'Subtask', 'Project'];

  const total = indirectCosts.reduce((sum, r) => {
    const val = parseFloat(r.indirectCost.replace(/[^\d]/g, '')) || 0;
    return sum + val;
  }, 0);

  const handlePercentChange = (id, val) => {
    setIndirectCosts(prev => prev.map(r => {
      if (r.id !== id) return r;
      const directVal = parseFloat(r.directCost.replace(/[^\d. ]/g, '')) || 0;
      const pct = parseFloat(val) || 0;
      const indirect = (directVal * pct / 100).toLocaleString('vi-VN') + 'đ';
      return { ...r, percent: pct, indirectCost: indirect };
    }));
  };

  return (
    <div>
      <div className="flex items-center gap-3 px-3 py-2 border-b border-gray-100">
        <span className="text-sm text-gray-600 font-medium">Level</span>
        <div className="relative">
          <select value={indirectLevel} onChange={e => setIndirectLevel(e.target.value)}
            className="border border-gray-300 rounded px-3 py-1 text-sm pr-7 focus:outline-none focus:ring-1 focus:ring-blue-500 appearance-none bg-white">
            {levels.map(l => <option key={l}>{l}</option>)}
          </select>
          <ChevronDown size={12} className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
        </div>
      </div>

      <table className="w-full">
        <thead>
          <tr className="border-b border-gray-200">
            <th className="text-left py-2 px-3 text-xs font-medium text-gray-500 w-1/3">{indirectLevel} level</th>
            <th className="text-right py-2 px-3 text-xs font-medium text-gray-500">Direct cost</th>
            <th className="text-center py-2 px-3 text-xs font-medium text-gray-500">% Indirect</th>
            <th className="text-right py-2 px-3 text-xs font-medium text-gray-500">Indirect cost</th>
          </tr>
        </thead>
        <tbody>
          <tr className="bg-blue-50/40">
            <td colSpan={4} className="py-1.5 px-3 text-xs font-semibold text-blue-600">{indirectLevel} level</td>
          </tr>
          {indirectCosts.map(row => (
            <tr key={row.id} className="border-b border-gray-100 hover:bg-gray-50">
              <td className="py-2 px-3 text-sm text-gray-700">• {row.job}</td>
              <td className="py-2 px-3 text-sm text-gray-600 text-right">{row.directCost}</td>
              <td className="py-2 px-3">
                <div className="flex items-center justify-center gap-1">
                  <input
                    type="number" value={row.percent} min={0} max={row.max}
                    onChange={e => handlePercentChange(row.id, e.target.value)}
                    className="w-14 border border-gray-300 rounded px-2 py-0.5 text-xs text-center focus:outline-none focus:ring-1 focus:ring-blue-500"
                  />
                  <span className="text-xs text-gray-500">%</span>
                  <span className="text-xs text-orange-500 font-medium">Max: {row.max}%</span>
                </div>
              </td>
              <td className="py-2 px-3 text-sm text-gray-800 text-right font-medium">{row.indirectCost}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="flex justify-end px-3 py-3 border-t border-gray-200 mt-2">
        <div className="flex items-center gap-4">
          <span className="text-sm text-gray-600">Total indirect cost {indirectLevel.toLowerCase()}</span>
          <span className="text-base font-bold text-blue-600">
            {total.toLocaleString('vi-VN')}đ
          </span>
        </div>
      </div>
    </div>
  );
}

// ── OTHER COST ────────────────────────────────────────────────────────────────
function OtherCostTab() {
  const { costProjects, selectedCostProject, otherLevel, setOtherLevel, otherPercent, setOtherPercent } = useApp();
  const levels = ['Project', 'Job', 'Task'];
  const selectedProj = costProjects.find(p => p.id === selectedCostProject);

  const directVal = 6000000;
  const otherVal = Math.round(directVal * otherPercent / 100);

  return (
    <div>
      <div className="flex items-center gap-3 px-3 py-2 border-b border-gray-100">
        <span className="text-sm text-gray-600 font-medium">Level</span>
        <div className="relative">
          <select value={otherLevel} onChange={e => setOtherLevel(e.target.value)}
            className="border border-gray-300 rounded px-3 py-1 text-sm pr-7 focus:outline-none focus:ring-1 focus:ring-blue-500 appearance-none bg-white">
            {levels.map(l => <option key={l}>{l}</option>)}
          </select>
          <ChevronDown size={12} className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
        </div>
        <span className="text-sm text-gray-600 font-medium">Other</span>
        <div className="relative">
          <select className="border border-gray-300 rounded px-3 py-1 text-sm pr-7 focus:outline-none focus:ring-1 focus:ring-blue-500 appearance-none bg-white">
            <option>%</option>
            <option>Fixed</option>
          </select>
          <ChevronDown size={12} className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
        </div>
      </div>

      <table className="w-full">
        <thead>
          <tr className="border-b border-gray-200">
            <th className="text-left py-2 px-3 text-xs font-medium text-gray-500 w-1/3">{otherLevel} level</th>
            <th className="text-right py-2 px-3 text-xs font-medium text-gray-500">Direct cost</th>
            <th className="text-center py-2 px-3 text-xs font-medium text-gray-500">Other</th>
            <th className="text-right py-2 px-3 text-xs font-medium text-gray-500">Other cost</th>
          </tr>
        </thead>
        <tbody>
          <tr className="bg-blue-50/40">
            <td colSpan={4} className="py-1.5 px-3 text-xs font-semibold text-blue-600">{otherLevel} level</td>
          </tr>
          <tr className="border-b border-gray-100 hover:bg-gray-50">
            <td className="py-2 px-3 text-sm font-semibold text-gray-800">{selectedProj?.name}</td>
            <td className="py-2 px-3 text-sm text-gray-600 text-right">{directVal.toLocaleString('vi-VN')} đ</td>
            <td className="py-2 px-3">
              <div className="flex items-center justify-center gap-1">
                <input
                  type="number" value={otherPercent} min={0} max={6}
                  onChange={e => setOtherPercent(parseFloat(e.target.value) || 0)}
                  className="w-14 border border-gray-300 rounded px-2 py-0.5 text-xs text-center focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
                <span className="text-xs text-gray-500">%</span>
                <span className="text-xs text-orange-500 font-medium">Max: 6%</span>
              </div>
            </td>
            <td className="py-2 px-3 text-sm font-bold text-blue-600 text-right">
              {otherVal.toLocaleString('vi-VN')}đ
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}

// ── TOTAL COST ────────────────────────────────────────────────────────────────
function TotalCostTab() {
  const rows = [
    { label: 'Total direct cost',   value: '2.000.000đ', color: 'text-gray-800' },
    { label: 'Total indirect cost', value: '60.000đ',    color: 'text-gray-800' },
    { label: 'Total other cost',    value: '60.000đ',    color: 'text-gray-800' },
    { label: 'Grand Total',         value: '2.120.000đ', color: 'text-blue-600', bold: true },
  ];

  return (
    <div className="p-4">
      <div className="max-w-lg">
        {rows.map((r, i) => (
          <div key={i} className={`flex items-center justify-between py-3 ${i < rows.length - 1 ? 'border-b border-gray-100' : 'border-t-2 border-gray-200 mt-2 pt-3'}`}>
            <span className={`text-sm ${r.bold ? 'font-semibold text-gray-900' : 'text-gray-600'}`}>{r.label}</span>
            <span className={`text-sm font-bold ${r.color}`}>{r.value}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── MAIN COMPONENT ────────────────────────────────────────────────────────────
export default function CostSection() {
  const { costProjects, selectedCostProject, setSelectedCostProject, costTab, setCostTab, setSetupStep, setMainStep } = useApp();

  const tabs = [
    { key: 'direct',   label: 'Direct cost' },
    { key: 'indirect', label: 'Indirect cost' },
    { key: 'other',    label: 'Other cost' },
    { key: 'total',    label: 'Total cost' },
  ];

  const handleSend = () => {
    setMainStep(6);
  };

  const handleBack = () => {
    setSetupStep('project-assign');
  };

  return (
    <div className="flex flex-col h-full">
      {/* Toolbar */}
      <div className="flex items-center justify-between px-4 py-2 bg-white border-b border-gray-200">
        <div className="flex items-center gap-4">
          <span className="text-sm font-semibold text-gray-700">Setup Base</span>
          <button className="px-3 py-1 text-sm font-medium text-blue-600 border-b-2 border-blue-600">Cost</button>
        </div>
        <div className="flex items-center gap-2">
          {costTab !== 'total' ? (
            <button onClick={() => setCostTab(tabs[tabs.findIndex(t => t.key === costTab) + 1]?.key || 'total')}
              className="flex items-center gap-1.5 px-4 py-1.5 bg-gray-100 text-gray-600 rounded-lg text-sm hover:bg-gray-200">
              Next →
            </button>
          ) : (
            <button onClick={handleSend}
              className="flex items-center gap-1.5 px-4 py-1.5 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700">
              <Send size={14} /> Send
            </button>
          )}
          <button className="p-1.5 text-gray-400 hover:text-gray-600 border border-gray-200 rounded-lg">
            <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </button>
        </div>
      </div>

      <div className="flex flex-1 overflow-hidden">
        {/* Project sidebar */}
        <div className="w-64 min-w-[256px] border-r border-gray-200 bg-white p-4 overflow-y-auto">
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm font-semibold text-gray-800">Project</span>
            <button className="text-xs text-blue-500 hover:underline font-medium">Select</button>
          </div>
          {costProjects.map(proj => (
            <div key={proj.id}
              onClick={() => setSelectedCostProject(proj.id)}
              className={`rounded-lg p-3 mb-2 cursor-pointer border-2 transition-colors ${selectedCostProject === proj.id ? 'border-blue-500 bg-blue-50/40' : 'border-gray-200 hover:border-gray-300'}`}>
              <div className="flex items-center gap-2">
                <div className="flex-1">
                  <div className="flex items-center gap-1.5">
                    <span className="text-sm font-semibold text-gray-800">{proj.name}</span>
                    {proj.type && (
                      <span className="w-5 h-5 rounded-full bg-blue-500 text-white text-xs flex items-center justify-center">{proj.type}</span>
                    )}
                  </div>
                  <div className="flex items-center gap-1 mt-0.5">
                    <MapPin size={10} className="text-gray-400" />
                    <span className="text-xs text-gray-400">{proj.location}</span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Cost content */}
        <div className="flex-1 overflow-y-auto bg-white">
          {/* Tabs */}
          <div className="flex border-b border-gray-200 px-4 pt-3">
            {tabs.map(tab => (
              <button key={tab.key} onClick={() => setCostTab(tab.key)}
                className={`px-4 py-2 text-sm font-medium mr-2 border-b-2 transition-colors ${costTab === tab.key ? 'border-blue-600 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-700'}`}>
                {tab.label}
              </button>
            ))}
          </div>

          <div className="p-4">
            {costTab === 'direct'   && <DirectCostTab />}
            {costTab === 'indirect' && <IndirectCostTab />}
            {costTab === 'other'    && <OtherCostTab />}
            {costTab === 'total'    && <TotalCostTab />}
          </div>

          {/* Note */}
          {costTab === 'direct' && (
            <div className="px-4 pb-4">
              <div className="border border-dashed border-red-400 rounded-lg px-4 py-2 text-xs text-red-500 text-center max-w-lg mx-auto">
                AI phân rã và tự chọn cost method, task nào có chi phí sẵn sẽ ở fixed cost. sau đó người dùng tự chọn method
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
