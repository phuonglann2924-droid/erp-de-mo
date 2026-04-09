import { createContext, useContext, useState } from 'react';

const AppContext = createContext(null);

const initialEmployees = [
  {
    id: 1, avatar: 'B', name: 'B Nguyen', cccd: '044302000000',
    email: 'b.nguyen@gmail...', staffType: 'Internal Staff',
    specialty: 'Kỹ sư kết cấu hạ tầng', workplace: 'Địa chỉ',
    status: 'Probation', startDate: '12/12/2016', endDate: '12/12/2016',
    hasAccount: true, phone: '0123456789', salary: '000.000.000.000',
    bank: 'VCB', bankAccount: '0123456789', rating: '90-100',
    records: ['Khóa đào tạo nâng cao', 'Khóa đào tạo nâng cao'],
    gender: 'male'
  },
  {
    id: 2, avatar: 'L', name: 'L Nguyen', cccd: '044302000000',
    email: 'l.nguyen@gmail...', staffType: 'Internal Staff',
    specialty: 'Kỹ sư kết cấu hạ tầng', workplace: 'Địa chỉ (ngắn)',
    status: 'Probation', startDate: '12/12/2016', endDate: '12/12/2016',
    hasAccount: true, phone: '', salary: '', bank: 'VCB', bankAccount: '',
    rating: '', records: [], gender: 'female'
  },
  {
    id: 3, avatar: 'L', name: 'L Nguyen', cccd: '044302000000',
    email: 'l.nguyen@gmail...', staffType: 'Internal Staff',
    specialty: 'Kỹ sư kết cấu hạ tầng', workplace: 'Địa chỉ (ngắn)',
    status: 'Probation', startDate: '12/12/2016', endDate: '12/12/2016',
    hasAccount: true, phone: '', salary: '', bank: 'VCB', bankAccount: '',
    rating: '', records: [], gender: 'female'
  },
];

const initialLibrary = {
  jobs: [
    { id: 'j1', name: 'Job 1', taskCount: 2, starred: true },
    { id: 'j2', name: 'Job 2', taskCount: 2, starred: false },
  ],
  tasks: [
    { id: 't1', name: 'Task 12', subtaskCount: 2, starred: true },
    { id: 't2', name: 'Task 1', subtaskCount: 1, starred: false },
  ],
  subtasks: [
    { id: 'st1', name: 'Subtask 1', starred: false },
    { id: 'st2', name: 'Subtask 2', starred: false },
  ],
};

const initialProjects = [
  {
    id: 'p1', name: 'Name Project', location: 'Location',
    jobs: [
      { id: 'pj1', name: 'Job 1', taskCount: 2, assignees: ['L', 'M', 'P', 'B'], hours: 5, start: '24/04', end: '24/04',
        tasks: [
          { id: 'pt1', name: 'Task 1', hours: 5, start: '05/02', end: '07/02',
            subtasks: [
              { id: 'ps1', name: 'Subtask 1' },
              { id: 'ps2', name: 'Subtask 2' },
            ]
          },
        ]
      },
      { id: 'pj2', name: 'Job 1', taskCount: 0, assignees: ['L'], hours: 5, start: '05/02', end: '07/02', tasks: [] },
    ]
  },
  { id: 'p2', name: 'Name Project 2', location: 'Location', jobs: [] },
];

const initialTeamMembers = [
  { id: 'm1', name: 'P Tran', role: 'FE', inSystem: true, projectCount: 3, tooltip: 'Dự án 1, Dự án 2, Dự án 3' },
  { id: 'm2', name: 'Phuong Tran', role: 'PM', inSystem: true, projectCount: 0, tooltip: '' },
  { id: 'm3', name: 'Linh Tran', role: 'BE', inSystem: true, projectCount: 0, tooltip: '' },
  { id: 'm4', name: 'Linh Tran', role: 'AA', inSystem: true, projectCount: 3, tooltip: '' },
  { id: 'm5', name: 'Linh Tran', role: 'BE', inSystem: true, projectCount: 0, tooltip: '' },
  { id: 'm6', name: 'P Tran', role: 'FE', inSystem: false, projectCount: 0, tooltip: '' },
  { id: 'm7', name: 'Phuong Tran', role: 'PM', inSystem: false, projectCount: 0, tooltip: '' },
  { id: 'm8', name: 'Linh Tran', role: 'BE', inSystem: false, projectCount: 0, tooltip: '' },
  { id: 'm9', name: 'Linh Tran', role: 'AA', inSystem: false, projectCount: 0, tooltip: '' },
];

const initialCostProjects = [
  { id: 'cp1', name: 'NANOCO OFFICE II', location: 'Location', type: 'P' },
  { id: 'cp2', name: 'Dự án 2', location: 'Location', type: '' },
];

const initialDirectCosts = [
  { id: 'dc1', job: 'Hợp thừa cấp số mới', assignee: 'B Nguyen', hours: 50, start: '12/12', end: '30/12', rate: '100.000đ', method: 'Labor cost', total: '5.000.000đ', expanded: false, children: [] },
  { id: 'dc2', job: 'Hợp thừa cấp số mới', assignee: 'B Nguyen', hours: 50, start: '12/12', end: '30/12', rate: '100.000đ', method: 'Labor cost', total: '5.000.000đ', expanded: true,
    children: [
      { id: 'dc2a', job: '• Hợp thừa cấp số mới', assignee: 'B Nguyen', hours: 50, start: '12/12', end: '30/12', rate: '10.000đ', method: '', total: '500.000đ' },
      { id: 'dc2b', job: '• Hợp thừa cấp số mới', assignee: 'B Nguyen', hours: 50, start: '12/12', end: '30/12', rate: '10.000đ', method: 'Labor cost', total: '3.000.000đ' },
    ]
  },
  { id: 'dc3', job: 'Hợp thừa cấp số mới', assignee: 'B Nguyen', hours: 0, start: '', end: '', rate: '', method: '', total: '2.000.000đ', expanded: true,
    children: [
      { id: 'dc3a', job: '• Hợp thừa cấp số mới', assignee: 'B Nguyen', hours: 0, start: '', end: '', rate: '', method: 'Fixed cost', total: '1.000.000đ' },
      { id: 'dc3b', job: '• Hợp thừa cấp số mới', assignee: 'B Nguyen', hours: 50, start: '12/12', end: '30/12', rate: '1.000đ', method: 'Labor cost', total: '1.000.000đ' },
    ]
  },
  { id: 'dc4', job: 'Hợp thừa cấp số mới', assignee: 'B Nguyen', hours: 0, start: '', end: '', rate: '', method: 'Fixed cost', total: '6.000.000đ', expanded: false, children: [] },
];

const initialIndirectCosts = [
  { id: 'ic1', job: 'Hợp thừa cấp số mới', directCost: '2.500.000 đ', percent: 1, max: 6, indirectCost: '25.000đ' },
  { id: 'ic2', job: 'Hợp thừa cấp số mới', directCost: '2.000.000 đ', percent: 1, max: 6, indirectCost: '20.000đ' },
  { id: 'ic3', job: 'Hợp thừa cấp số mới', directCost: '1.500.000 đ', percent: 1, max: 6, indirectCost: '15.000đ' },
];

export function AppProvider({ children }) {
  // Navigation
  const [mainStep, setMainStep] = useState(5); // 1-6
  const [setupStep, setSetupStep] = useState('team'); // team | project-library | project-assign | cost
  const [activeTab, setActiveTab] = useState('Team'); // Team | Project (for setup tabs)
  const [costTab, setCostTab] = useState('direct'); // direct | indirect | other | total

  // Data
  const [employees, setEmployees] = useState(initialEmployees);
  const [library, setLibrary] = useState(initialLibrary);
  const [projects, setProjects] = useState(initialProjects);
  const [teamMembers] = useState(initialTeamMembers);
  const [costProjects] = useState(initialCostProjects);
  const [selectedCostProject, setSelectedCostProject] = useState('cp1');
  const [directCosts, setDirectCosts] = useState(initialDirectCosts);
  const [indirectCosts, setIndirectCosts] = useState(initialIndirectCosts);
  const [indirectLevel, setIndirectLevel] = useState('Job');
  const [otherLevel, setOtherLevel] = useState('Project');
  const [otherPercent, setOtherPercent] = useState(1);

  // Stats derived
  const stats = {
    team: employees.length,
    project: projects.filter(p => p.jobs.length > 0).length,
    cost: 0,
    issue: 0,
  };

  const value = {
    mainStep, setMainStep,
    setupStep, setSetupStep,
    activeTab, setActiveTab,
    costTab, setCostTab,
    employees, setEmployees,
    library, setLibrary,
    projects, setProjects,
    teamMembers,
    costProjects,
    selectedCostProject, setSelectedCostProject,
    directCosts, setDirectCosts,
    indirectCosts, setIndirectCosts,
    indirectLevel, setIndirectLevel,
    otherLevel, setOtherLevel,
    otherPercent, setOtherPercent,
    stats,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be inside AppProvider');
  return ctx;
}
