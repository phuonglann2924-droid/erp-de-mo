import { useState } from 'react';
import { Plus, Minus, Clock, MapPin, ChevronDown, ChevronRight, Search, Send } from 'lucide-react';
import { useApp } from '../../store/AppContext';

// ── GANTT ────────────────────────────────────────────────────────────────────
const MONTHS = ['January 2025', 'February 2025', 'March 2025', 'April 2025'];
const DAYS = ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];

const ganttData = [
  { id: 'g1', label: 'Job 1', start: 0, end: 15, color: '#2563EB', depth: 0, expandable: true, expanded: true },
  { id: 'g2', label: 'Job 2', start: 0, end: 9,  color: '#F97316', depth: 0, expandable: true, expanded: true },
  { id: 'g2t1', label: 'Task',    start: 0, end: 3,  color: '#F97316', depth: 1, expandable: false },
  { id: 'g2st1', label: 'SubTask', start: 0, end: 1,  color: '#F97316', depth: 2, expandable: false },
  { id: 'g2st2', label: 'SubTask', start: 1, end: 1,  color: '#F97316', depth: 2, expandable: false },
  { id: 'g3',  label: 'Task',    start: 0, end: 0,  color: '#2563EB', depth: 1, expandable: false },
  { id: 'g4',  label: 'Job 3',   start: 0, end: 0,  color: '#2563EB', depth: 0, expandable: false },
  { id: 'g5',  label: 'Job 4',   start: 1, end: 8,  color: '#92400E', depth: 0, expandable: false },
];

function GanttChart({ monthIndex, onPrev, onNext }) {
  const totalDays = 16;
  const colWidth = 28;

  const dayLabels = [];
  for (let d = 1; d <= totalDays; d++) {
    dayLabels.push(d);
  }

  const dayOfWeekLabels = dayLabels.map((_, i) => DAYS[i % 7]);

  return (
    <div className="flex-1 overflow-hidden flex flex-col">
      {/* Month nav */}
      <div className="flex items-center justify-between px-3 py-2 border-b border-gray-200 bg-white">
        <button onClick={onPrev} className="p-1 text-gray-400 hover:text-gray-600">«</button>
        <span className="text-sm font-semibold text-gray-700">{MONTHS[monthIndex]}</span>
        <div className="flex items-center gap-2">
          <button className="text-xs text-blue-500 hover:underline">Today</button>
          <button onClick={onNext} className="p-1 text-gray-400 hover:text-gray-600">›</button>
        </div>
      </div>

      <div className="flex-1 overflow-auto">
        <div style={{ minWidth: colWidth * totalDays + 80 }}>
          {/* Header row: days */}
          <div className="flex border-b border-gray-200 bg-gray-50 sticky top-0 z-10">
            <div className="w-20 min-w-[80px] px-2 py-1 text-xs font-medium text-gray-500 border-r border-gray-200">Jobs</div>
            {dayLabels.map((d, i) => (
              <div key={d} style={{ width: colWidth }} className={`text-center py-1 text-xs border-r border-gray-100 ${d === 7 ? 'bg-orange-50' : ''}`}>
                <div className="text-gray-400">{dayOfWeekLabels[i]}</div>
                <div className={`font-medium ${d === 7 ? 'text-orange-500' : 'text-gray-600'}`}>{String(d).padStart(2,'0')}</div>
              </div>
            ))}
          </div>

          {/* Rows */}
          {ganttData.map(row => (
            <div key={row.id} className="flex border-b border-gray-100 hover:bg-gray-50 relative" style={{ height: 32 }}>
              {/* Label */}
              <div className="w-20 min-w-[80px] px-2 flex items-center border-r border-gray-200" style={{ paddingLeft: 8 + row.depth * 16 }}>
                {row.expandable ? (
                  <button className="mr-1 text-gray-400"><ChevronDown size={12} /></button>
                ) : row.depth > 0 ? (
                  <span className="mr-1 text-gray-300 text-xs">›</span>
                ) : null}
                <span className="text-xs text-gray-600 truncate">{row.label}</span>
              </div>

              {/* Grid cells */}
              {dayLabels.map(d => (
                <div key={d} style={{ width: colWidth }} className={`border-r border-gray-100 ${d === 7 ? 'bg-orange-50/60' : ''}`} />
              ))}

              {/* Bar */}
              {row.end > row.start && (
                <div
                  className="gantt-bar absolute"
                  style={{
                    left: 80 + row.start * colWidth + 2,
                    top: 5,
                    width: (row.end - row.start) * colWidth - 4,
                    backgroundColor: row.color,
                    fontSize: 10,
                  }}
                >
                  {`${String(row.start + 1).padStart(2,'0')}/01 - ${String(row.end + 1).padStart(2,'0')}/01`}
                </div>
              )}
              {row.end === row.start && row.start > 0 && (
                <div
                  className="gantt-bar absolute justify-center"
                  style={{ left: 80 + row.start * colWidth, top: 5, width: colWidth - 2, backgroundColor: row.color, fontSize: 10 }}
                >
                  {`${String(row.start + 1).padStart(2,'0')}/01`}
                </div>
              )}

              {/* Today line */}
              <div className="absolute top-0 bottom-0 w-0.5 bg-orange-400 opacity-60" style={{ left: 80 + 6 * colWidth }} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ── TEAM PANEL ───────────────────────────────────────────────────────────────
function TeamPanel({ members }) {
  const [filter, setFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);
  const [newMember, setNewMember] = useState({ name: '', email: '', role: '' });
  const [tooltip, setTooltip] = useState(null);

  const filtered = members.filter(m => {
    if (filter === 'In system') return m.inSystem;
    if (filter === 'Out of system') return !m.inSystem;
    return true;
  }).filter(m => m.name.toLowerCase().includes(search.toLowerCase()));

  const inSystem = filtered.filter(m => m.inSystem);
  const outSystem = filtered.filter(m => !m.inSystem);

  return (
    <div className="w-56 min-w-[224px] border-r border-gray-200 bg-white flex flex-col">
      <div className="flex items-center justify-between px-3 py-2 border-b border-gray-100">
        <span className="text-sm font-semibold text-gray-800">Team</span>
        <button onClick={() => setShowAddForm(!showAddForm)} className="w-5 h-5 bg-blue-100 rounded flex items-center justify-center text-blue-600 hover:bg-blue-200">
          <Plus size={12} />
        </button>
      </div>
      <p className="text-xs text-gray-400 px-3 py-1">● Drag member to assign</p>

      {/* Search */}
      <div className="px-3 py-1.5">
        <div className="relative">
          <Search size={11} className="absolute left-2 top-1/2 -translate-y-1/2 text-gray-400" />
          <input value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Search" className="w-full pl-6 pr-2 py-1 text-xs border border-gray-200 rounded focus:outline-none focus:ring-1 focus:ring-blue-400" />
        </div>
      </div>

      {/* Filter tabs */}
      <div className="flex gap-1 px-3 py-1.5">
        {['All', 'In system', 'Out of system'].map(f => (
          <button key={f} onClick={() => setFilter(f)}
            className={`px-2 py-0.5 rounded text-xs border transition-colors ${filter === f ? 'bg-blue-600 text-white border-blue-600' : 'border-gray-200 text-gray-500 hover:border-blue-400'}`}>
            {f}
          </button>
        ))}
      </div>

      {/* Add form */}
      {showAddForm && (
        <div className="px-3 py-2 border-b border-gray-100 bg-blue-50/30">
          <div className="relative mb-1.5">
            <input value={newMember.name} onChange={e => setNewMember(p => ({ ...p, name: e.target.value }))}
              placeholder="Enter Name..." className="w-full border border-gray-200 rounded px-2 py-1 text-xs focus:outline-none focus:ring-1 focus:ring-blue-400" />
            <button className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400"><Send size={12} /></button>
          </div>
          <input value={newMember.email} onChange={e => setNewMember(p => ({ ...p, email: e.target.value }))}
            placeholder="Enter Email..." className="w-full border border-gray-200 rounded px-2 py-1 text-xs mb-1.5 focus:outline-none focus:ring-1 focus:ring-blue-400" />
          <input value={newMember.role} onChange={e => setNewMember(p => ({ ...p, role: e.target.value }))}
            placeholder="Enter Profession..." className="w-full border border-gray-200 rounded px-2 py-1 text-xs focus:outline-none focus:ring-1 focus:ring-blue-400" />
        </div>
      )}

      <div className="flex-1 overflow-y-auto">
        {/* In system */}
        {inSystem.length > 0 && (
          <div>
            <p className="text-xs text-gray-400 px-3 py-1">In system</p>
            {inSystem.map(m => (
              <div key={m.id} className="flex items-center gap-2 px-3 py-1.5 hover:bg-gray-50 cursor-pointer relative"
                onMouseEnter={() => m.tooltip ? setTooltip(m.id) : null}
                onMouseLeave={() => setTooltip(null)}>
                <div className="w-7 h-7 rounded-full bg-gray-200 flex items-center justify-center text-xs font-medium text-gray-600 flex-shrink-0">
                  {m.name.charAt(0)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-xs font-medium text-gray-700 truncate">{m.name}</div>
                  <div className="text-xs text-gray-400">{m.role}</div>
                </div>
                {m.projectCount > 0 && (
                  <span className="w-4 h-4 rounded-full bg-orange-400 text-white text-xs flex items-center justify-center flex-shrink-0">
                    {m.projectCount}
                  </span>
                )}
                {tooltip === m.id && m.tooltip && (
                  <div className="absolute left-full top-0 ml-2 bg-gray-800 text-white text-xs rounded px-2 py-1 z-30 whitespace-nowrap shadow-lg">
                    {m.tooltip}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Out of system */}
        {outSystem.length > 0 && (
          <div>
            <p className="text-xs text-gray-400 px-3 py-1 mt-1">Out of system</p>
            {outSystem.map(m => (
              <div key={m.id} className="flex items-center gap-2 px-3 py-1.5 hover:bg-gray-50 cursor-pointer">
                <div className="w-7 h-7 rounded-full bg-gray-100 flex items-center justify-center text-xs font-medium text-gray-500 flex-shrink-0">
                  {m.name.charAt(0)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-xs font-medium text-gray-600 truncate">{m.name}</div>
                  <div className="text-xs text-gray-400">{m.role}</div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// ── PROJECT TREE ──────────────────────────────────────────────────────────────
function ProjectTree({ projects }) {
  const [expanded, setExpanded] = useState({});
  const [selectedProject, setSelectedProject] = useState(projects[0]?.id);

  const toggleExpand = (id) => setExpanded(p => ({ ...p, [id]: !p[id] }));

  return (
    <div className="w-72 min-w-[288px] border-r border-gray-200 bg-white overflow-y-auto">
      {projects.map(proj => (
        <div key={proj.id} className={`border-b border-gray-200 ${selectedProject === proj.id ? 'bg-white' : 'bg-gray-50'}`}>
          {/* Project header */}
          <div className="flex items-start justify-between p-3 cursor-pointer" onClick={() => setSelectedProject(proj.id)}>
            <div className="flex-1">
              <div className="flex items-center gap-1.5">
                <div className="w-1.5 h-1.5 bg-red-500 rounded-full mt-0.5 flex-shrink-0" />
                <span className="text-sm font-semibold text-gray-800">{proj.name}</span>
                {selectedProject === proj.id && (
                  <span className="w-5 h-5 rounded-full bg-blue-100 text-blue-600 text-xs flex items-center justify-center font-bold">P</span>
                )}
              </div>
              <div className="flex items-center gap-1 mt-0.5 ml-3">
                <MapPin size={10} className="text-gray-400" />
                <span className="text-xs text-gray-400">{proj.location}</span>
              </div>
              {selectedProject === proj.id && proj.jobs.length > 0 && (
                <div className="flex gap-1 mt-1.5 ml-3 flex-wrap">
                  <span className="bg-orange-500 text-white text-xs px-2 py-0.5 rounded-full">Job ({proj.jobs.length})</span>
                  <span className="bg-orange-500 text-white text-xs px-2 py-0.5 rounded-full">Task</span>
                  <span className="bg-orange-500 text-white text-xs px-1.5 py-0.5 rounded-full">+2</span>
                </div>
              )}
            </div>
            {selectedProject === proj.id && (
              <button className="text-gray-400 hover:text-gray-600 mt-1"><Clock size={14} /></button>
            )}
          </div>

          {/* Jobs in this project */}
          {selectedProject === proj.id && proj.jobs.map(job => (
            <div key={job.id} className="pl-4">
              <div className="flex items-center justify-between px-3 py-1.5 hover:bg-gray-50">
                <div className="flex items-center gap-2 flex-1">
                  <button onClick={() => toggleExpand(job.id)} className="text-gray-400">
                    {expanded[job.id] ? <ChevronDown size={12} /> : <ChevronRight size={12} />}
                  </button>
                  <span className="text-xs text-gray-700">{job.name}</span>
                  {/* Assignee avatars */}
                  <div className="flex -space-x-1">
                    {(job.assignees || []).slice(0, 4).map((a, i) => (
                      <div key={i} className="w-4 h-4 rounded-full bg-blue-200 text-blue-700 text-xs flex items-center justify-center border border-white text-[9px]">{a}</div>
                    ))}
                    {(job.assignees || []).length > 4 && (
                      <div className="w-4 h-4 rounded-full bg-gray-200 text-gray-600 text-xs flex items-center justify-center border border-white text-[9px]">+{job.assignees.length - 4}</div>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-1.5 text-xs text-gray-500">
                  {job.hours > 0 && <span className="flex items-center gap-0.5"><Clock size={10} /> {job.hours}h</span>}
                  {job.start && <span>S: {job.start}</span>}
                  {job.end && <span>E: {job.end}</span>}
                  <button className="text-blue-400 hover:text-blue-600"><Plus size={12} /></button>
                  <button className="text-red-400 hover:text-red-600"><Minus size={12} /></button>
                </div>
              </div>

              {expanded[job.id] && (job.tasks || []).map(task => (
                <div key={task.id} className="pl-8">
                  <div className="flex items-center justify-between px-2 py-1 hover:bg-gray-50">
                    <span className="text-xs text-gray-600">{task.name}</span>
                    <div className="flex items-center gap-1 text-xs text-gray-400">
                      <Clock size={10} />
                      <button className="text-blue-400"><Plus size={11} /></button>
                      <button className="text-red-400"><Minus size={11} /></button>
                    </div>
                  </div>
                  {(task.subtasks || []).map(st => (
                    <div key={st.id} className="flex items-center justify-between px-2 py-0.5 pl-12 hover:bg-gray-50">
                      <span className="text-xs text-gray-500">{st.name}</span>
                      <div className="flex items-center gap-1 text-xs text-gray-400">
                        <Clock size={10} />
                        <button className="text-red-400"><Minus size={11} /></button>
                      </div>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          ))}

          {selectedProject === proj.id && (
            <button className="ml-8 mb-2 text-xs text-blue-500 hover:underline flex items-center gap-1">
              <Plus size={11} /> Add job
            </button>
          )}
        </div>
      ))}
    </div>
  );
}

// ── MAIN COMPONENT ────────────────────────────────────────────────────────────
export default function ProjectAssign() {
  const { projects, teamMembers, setSetupStep } = useApp();
  const [monthIndex, setMonthIndex] = useState(0);

  const handleSend = () => {
    setSetupStep('cost');
  };

  const handleBack = () => {
    setSetupStep('project-library');
  };

  return (
    <div className="flex flex-col h-full">
      {/* Toolbar */}
      <div className="flex items-center justify-between px-4 py-2 bg-white border-b border-gray-200">
        <div className="flex items-center gap-4">
          <span className="text-sm font-semibold text-gray-700">Setup Base</span>
          <div className="flex gap-1">
            <button onClick={handleBack} className="px-3 py-1 text-sm text-gray-400 hover:text-gray-600">Team</button>
            <button className="px-3 py-1 text-sm font-medium text-blue-600 border-b-2 border-blue-600">Project</button>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={handleSend} className="flex items-center gap-1.5 px-4 py-1.5 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700">
            <Send size={14} /> Send
          </button>
          <button className="p-1.5 text-gray-400 hover:text-gray-600 border border-gray-200 rounded-lg">
            <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </button>
        </div>
      </div>

      {/* Three-panel layout */}
      <div className="flex flex-1 overflow-hidden">
        <ProjectTree projects={projects} />
        <TeamPanel members={teamMembers} />
        <GanttChart
          monthIndex={monthIndex}
          onPrev={() => setMonthIndex(p => Math.max(0, p - 1))}
          onNext={() => setMonthIndex(p => Math.min(MONTHS.length - 1, p + 1))}
        />
      </div>
    </div>
  );
}
