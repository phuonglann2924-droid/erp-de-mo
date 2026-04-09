import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Plus, Pencil, Trash2, ChevronDown, ChevronUp, Check, X, Calendar } from 'lucide-react';
import { useApp } from '../../store/AppContext';

const STATUS_OPTIONS = ['Probation', 'Active', 'Resigned', 'On Leave'];
const STAFF_TYPES = ['Internal Staff', 'External Staff', 'Contractor'];
const BANK_OPTIONS = ['VCB', 'TCB', 'ACB', 'BIDV', 'MB'];
const RATING_OPTIONS = ['90-100', '80-89', '70-79', '60-69', '<60'];

function StatusBadge({ status }) {
  const colors = {
    'Probation': 'bg-orange-100 text-orange-600 border border-orange-300',
    'Active': 'bg-green-100 text-green-600 border border-green-300',
    'Resigned': 'bg-gray-100 text-gray-600 border border-gray-300',
    'On Leave': 'bg-blue-100 text-blue-600 border border-blue-300',
  };
  return (
    <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${colors[status] || colors['Active']}`}>
      {status}
    </span>
  );
}

function Toggle({ checked, onChange }) {
  return (
    <button
      type="button"
      onClick={() => onChange(!checked)}
      className={`relative inline-flex w-10 h-5 rounded-full transition-colors ${checked ? 'bg-blue-600' : 'bg-gray-300'}`}
    >
      <span className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform ${checked ? 'translate-x-5' : 'translate-x-0.5'}`} />
    </button>
  );
}

function AvatarCircle({ letter, gender }) {
  const color = gender === 'female' ? 'bg-pink-100 text-pink-600' : 'bg-blue-100 text-blue-600';
  return (
    <div className={`w-8 h-8 rounded-full ${color} flex items-center justify-center font-semibold text-sm cursor-pointer`}>
      {letter}
    </div>
  );
}

function EmployeeRow({ employee, onUpdate, onDelete }) {
  const [expanded, setExpanded] = useState(false);
  const [editing, setEditing] = useState(false);
  const [local, setLocal] = useState(employee);
  const [showStatusDD, setShowStatusDD] = useState(false);

  const handleSave = () => {
    onUpdate(local);
    setEditing(false);
  };

  const handleCancel = () => {
    setLocal(employee);
    setEditing(false);
  };

  const Field = ({ value, field, className = '' }) => editing ? (
    <input
      value={local[field] || ''}
      onChange={e => setLocal(p => ({ ...p, [field]: e.target.value }))}
      className={`border border-gray-300 rounded px-2 py-1 text-xs w-full focus:outline-none focus:ring-1 focus:ring-blue-500 ${className}`}
    />
  ) : <span className="text-xs text-gray-700">{value}</span>;

  return (
    <div className={`border border-gray-200 rounded-lg mb-2 overflow-hidden ${editing ? 'ring-2 ring-blue-400' : ''}`}>
      {/* Main row */}
      <div className="flex items-center gap-2 px-3 py-2 bg-white hover:bg-gray-50">
        {/* Avatar */}
        <AvatarCircle letter={local.avatar} gender={local.gender} />

        {/* Name */}
        <div className="w-20 min-w-[80px]">
          {editing ? (
            <input value={local.name} onChange={e => setLocal(p => ({ ...p, name: e.target.value }))}
              className="border border-gray-300 rounded px-2 py-1 text-xs w-full focus:outline-none focus:ring-1 focus:ring-blue-500" />
          ) : (
            <span className="text-xs font-medium text-blue-600">{local.name}</span>
          )}
        </div>

        {/* CCCD */}
        <div className="w-28 min-w-[112px]"><Field value={local.cccd} field="cccd" /></div>

        {/* Email */}
        <div className="w-32 min-w-[128px]"><Field value={local.email} field="email" /></div>

        {/* Staff type */}
        <div className="w-32 min-w-[128px]">
          {editing ? (
            <select value={local.staffType} onChange={e => setLocal(p => ({ ...p, staffType: e.target.value }))}
              className="border border-gray-300 rounded px-2 py-1 text-xs w-full focus:outline-none focus:ring-1 focus:ring-blue-500">
              {STAFF_TYPES.map(t => <option key={t}>{t}</option>)}
            </select>
          ) : (
            <span className="text-xs text-gray-700">{local.staffType}</span>
          )}
        </div>

        {/* Specialty */}
        <div className="flex-1 min-w-[140px]"><Field value={local.specialty} field="specialty" /></div>

        {/* Workplace */}
        <div className="w-28 min-w-[112px]">
          {editing ? (
            <input value={local.workplace} onChange={e => setLocal(p => ({ ...p, workplace: e.target.value }))}
              className="border border-gray-300 rounded px-2 py-1 text-xs w-full focus:outline-none focus:ring-1 focus:ring-blue-500" />
          ) : (
            <span className="text-xs text-gray-700">{local.workplace}</span>
          )}
        </div>

        {/* Status */}
        <div className="w-24 min-w-[96px] relative">
          {editing ? (
            <div className="relative">
              <button type="button" onClick={() => setShowStatusDD(!showStatusDD)}
                className="flex items-center gap-1 border border-gray-300 rounded px-2 py-1 text-xs w-full bg-white">
                <StatusBadge status={local.status} />
                <ChevronDown size={10} className="ml-auto" />
              </button>
              {showStatusDD && (
                <div className="absolute top-full left-0 mt-1 bg-white border border-gray-200 rounded shadow-lg z-20 w-32">
                  {STATUS_OPTIONS.map(s => (
                    <button key={s} type="button" onClick={() => { setLocal(p => ({ ...p, status: s })); setShowStatusDD(false); }}
                      className="block w-full text-left px-3 py-1.5 text-xs hover:bg-gray-50">
                      {s}
                    </button>
                  ))}
                </div>
              )}
            </div>
          ) : <StatusBadge status={local.status} />}
        </div>

        {/* Start date */}
        <div className="w-24 min-w-[96px]">
          {editing ? (
            <div className="relative flex items-center">
              <input value={local.startDate} onChange={e => setLocal(p => ({ ...p, startDate: e.target.value }))}
                className="border border-gray-300 rounded px-2 py-1 text-xs w-full pr-6 focus:outline-none focus:ring-1 focus:ring-blue-500" />
              <Calendar size={12} className="absolute right-1.5 text-gray-400" />
            </div>
          ) : <span className="text-xs text-gray-700">{local.startDate}</span>}
        </div>

        {/* End date */}
        <div className="w-24 min-w-[96px]">
          {editing ? (
            <div className="relative flex items-center">
              <input value={local.endDate} onChange={e => setLocal(p => ({ ...p, endDate: e.target.value }))}
                className="border border-gray-300 rounded px-2 py-1 text-xs w-full pr-6 focus:outline-none focus:ring-1 focus:ring-blue-500" />
              <Calendar size={12} className="absolute right-1.5 text-gray-400" />
            </div>
          ) : <span className="text-xs text-gray-700">{local.endDate}</span>}
        </div>

        {/* Account toggle */}
        <div className="w-16 flex justify-center">
          <Toggle checked={local.hasAccount} onChange={v => setLocal(p => ({ ...p, hasAccount: v }))} />
        </div>

        {/* Actions */}
        <div className="flex items-center gap-1 ml-1">
          {editing ? (
            <>
              <button onClick={handleSave} className="text-green-500 hover:text-green-600 p-1"><Check size={14} /></button>
              <button onClick={handleCancel} className="text-red-500 hover:text-red-600 p-1"><X size={14} /></button>
            </>
          ) : (
            <>
              <button onClick={() => setEditing(true)} className="text-gray-400 hover:text-blue-500 p-1"><Pencil size={13} /></button>
              <button onClick={() => onDelete(employee.id)} className="text-gray-400 hover:text-red-500 p-1"><Trash2 size={13} /></button>
            </>
          )}
          <button onClick={() => setExpanded(!expanded)} className="text-gray-400 hover:text-gray-600 p-1">
            {expanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
          </button>
        </div>
      </div>

      {/* Expanded row */}
      {expanded && (
        <div className="px-4 py-3 bg-blue-50/30 border-t border-gray-100 grid grid-cols-4 gap-4">
          {/* Phone */}
          <div>
            <label className="text-xs text-gray-500 block mb-1">Số điện thoại</label>
            {editing ? (
              <input value={local.phone} onChange={e => setLocal(p => ({ ...p, phone: e.target.value }))}
                className="border border-gray-300 rounded px-2 py-1 text-xs w-full focus:outline-none focus:ring-1 focus:ring-blue-500" />
            ) : <div className="border border-gray-200 rounded px-2 py-1 text-xs bg-white">{local.phone || '-'}</div>}
          </div>

          {/* Salary */}
          <div>
            <label className="text-xs text-gray-500 block mb-1">Mức lương</label>
            {editing ? (
              <input value={local.salary} onChange={e => setLocal(p => ({ ...p, salary: e.target.value }))}
                className="border border-gray-300 rounded px-2 py-1 text-xs w-full focus:outline-none focus:ring-1 focus:ring-blue-500" />
            ) : <div className="border border-gray-200 rounded px-2 py-1 text-xs bg-white">{local.salary || '0'}</div>}
          </div>

          {/* Bank */}
          <div>
            <label className="text-xs text-gray-500 block mb-1">Tài khoản ngân hàng</label>
            <div className="flex gap-2">
              {editing ? (
                <select value={local.bank} onChange={e => setLocal(p => ({ ...p, bank: e.target.value }))}
                  className="border border-gray-300 rounded px-2 py-1 text-xs w-20 focus:outline-none focus:ring-1 focus:ring-blue-500">
                  {BANK_OPTIONS.map(b => <option key={b}>{b}</option>)}
                </select>
              ) : <div className="border border-gray-200 rounded px-2 py-1 text-xs bg-white">{local.bank}</div>}
              {editing ? (
                <input value={local.bankAccount} onChange={e => setLocal(p => ({ ...p, bankAccount: e.target.value }))}
                  className="border border-gray-300 rounded px-2 py-1 text-xs flex-1 focus:outline-none focus:ring-1 focus:ring-blue-500" placeholder="Account number" />
              ) : <div className="border border-gray-200 rounded px-2 py-1 text-xs bg-white flex-1">{local.bankAccount}</div>}
            </div>
          </div>

          {/* Rating */}
          <div>
            <label className="text-xs text-gray-500 block mb-1">Xếp loại nhân sự</label>
            {editing ? (
              <select value={local.rating} onChange={e => setLocal(p => ({ ...p, rating: e.target.value }))}
                className="border border-gray-300 rounded px-2 py-1 text-xs w-full focus:outline-none focus:ring-1 focus:ring-blue-500">
                <option value="">Chọn</option>
                {RATING_OPTIONS.map(r => <option key={r}>{r}</option>)}
              </select>
            ) : (
              <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${local.rating ? 'bg-green-500 text-white' : 'bg-gray-200 text-gray-500'}`}>
                {local.rating || '-'}
              </span>
            )}
          </div>

          {/* Records */}
          <div className="col-span-4">
            <div className="flex items-center gap-2 mb-2">
              <label className="text-xs text-gray-500">Record</label>
              <button onClick={() => setLocal(p => ({ ...p, records: [...p.records, 'New Record'] }))}
                className="w-4 h-4 bg-gray-200 rounded flex items-center justify-center hover:bg-gray-300">
                <Plus size={10} />
              </button>
            </div>
            <div className="space-y-1">
              {(local.records || []).map((rec, i) => (
                <div key={i} className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 bg-red-500 rounded-full" />
                  <span className="text-xs bg-blue-600 text-white px-2 py-0.5 rounded">{rec}</span>
                  <span className="text-xs text-blue-500 underline cursor-pointer">Chứng chỉ.pdf</span>
                  <button onClick={() => setLocal(p => ({ ...p, records: p.records.filter((_, j) => j !== i) }))}
                    className="text-gray-400 hover:text-red-500 ml-1"><X size={12} /></button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function AddEmployeeForm({ onAdd, onCancel }) {
  const { register, handleSubmit, reset, formState: { errors } } = useForm({
    defaultValues: {
      name: '', cccd: '', email: '', staffType: 'Internal Staff',
      specialty: '', workplace: '', status: 'Probation',
      startDate: '', endDate: '', hasAccount: false, gender: 'male'
    }
  });

  const onSubmit = (data) => {
    onAdd({ ...data, id: Date.now(), avatar: data.name.charAt(0).toUpperCase(), phone: '', salary: '', bank: 'VCB', bankAccount: '', rating: '', records: [] });
    reset();
    onCancel();
  };

  return (
    <div className="border-2 border-blue-400 rounded-lg p-3 mb-2 bg-blue-50/20">
      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="flex items-center gap-2 flex-wrap">
          <input {...register('name', { required: true })}
            placeholder="Họ và tên *" className={`border rounded px-2 py-1 text-xs w-32 focus:outline-none focus:ring-1 focus:ring-blue-500 ${errors.name ? 'border-red-400' : 'border-gray-300'}`} />
          <input {...register('cccd')} placeholder="CCCD"
            className="border border-gray-300 rounded px-2 py-1 text-xs w-28 focus:outline-none focus:ring-1 focus:ring-blue-500" />
          <input {...register('email', { required: true, pattern: /\S+@\S+\.\S+/ })}
            placeholder="Email *" className={`border rounded px-2 py-1 text-xs w-36 focus:outline-none focus:ring-1 focus:ring-blue-500 ${errors.email ? 'border-red-400' : 'border-gray-300'}`} />
          <select {...register('staffType')}
            className="border border-gray-300 rounded px-2 py-1 text-xs focus:outline-none focus:ring-1 focus:ring-blue-500">
            {STAFF_TYPES.map(t => <option key={t}>{t}</option>)}
          </select>
          <input {...register('specialty')} placeholder="Chuyên môn"
            className="border border-gray-300 rounded px-2 py-1 text-xs w-36 focus:outline-none focus:ring-1 focus:ring-blue-500" />
          <select {...register('status')}
            className="border border-gray-300 rounded px-2 py-1 text-xs focus:outline-none focus:ring-1 focus:ring-blue-500">
            {STATUS_OPTIONS.map(s => <option key={s}>{s}</option>)}
          </select>
          <input {...register('startDate')} placeholder="Ngày vào"
            className="border border-gray-300 rounded px-2 py-1 text-xs w-24 focus:outline-none focus:ring-1 focus:ring-blue-500" />
          <select {...register('gender')}
            className="border border-gray-300 rounded px-2 py-1 text-xs focus:outline-none focus:ring-1 focus:ring-blue-500">
            <option value="male">Nam</option>
            <option value="female">Nữ</option>
          </select>
        </div>
        <div className="flex gap-2 mt-2">
          <button type="submit" className="flex items-center gap-1 px-3 py-1 bg-blue-600 text-white rounded text-xs hover:bg-blue-700">
            <Check size={12} /> Lưu
          </button>
          <button type="button" onClick={onCancel} className="flex items-center gap-1 px-3 py-1 bg-gray-200 text-gray-700 rounded text-xs hover:bg-gray-300">
            <X size={12} /> Hủy
          </button>
        </div>
      </form>
    </div>
  );
}

export default function TeamSetup() {
  const { employees, setEmployees, setSetupStep, setActiveTab } = useApp();
  const [showAddForm, setShowAddForm] = useState(false);

  const handleAdd = (emp) => setEmployees(prev => [...prev, emp]);
  const handleUpdate = (updated) => setEmployees(prev => prev.map(e => e.id === updated.id ? updated : e));
  const handleDelete = (id) => setEmployees(prev => prev.filter(e => e.id !== id));

  const handleNext = () => {
    setActiveTab('Project');
    setSetupStep('project-library');
  };

  return (
    <div className="flex flex-col h-full">
      {/* Toolbar */}
      <div className="flex items-center justify-between px-4 py-2 bg-white border-b border-gray-200">
        <div className="flex items-center gap-4">
          <span className="text-sm font-semibold text-gray-700">Setup Base</span>
          <div className="flex gap-1">
            <button className="px-3 py-1 text-sm font-medium text-blue-600 border-b-2 border-blue-600">Team</button>
            <button onClick={handleNext} className="px-3 py-1 text-sm text-gray-400 hover:text-gray-600">Project</button>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => setShowAddForm(true)} className="flex items-center gap-1 px-3 py-1.5 border border-blue-600 text-blue-600 rounded-lg text-sm hover:bg-blue-50">
            <Plus size={14} /> Add
          </button>
          <button onClick={handleNext} className="flex items-center gap-1 px-4 py-1.5 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700">
            Next <span className="text-base">→</span>
          </button>
          <button className="p-1.5 text-gray-400 hover:text-gray-600 border border-gray-200 rounded-lg">
            <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="flex-1 overflow-auto p-4">
        {/* Header */}
        <div className="flex items-center gap-2 px-3 py-1.5 mb-1">
          <div className="w-8" />
          <div className="w-20 text-xs font-medium text-gray-500">Họ và tên</div>
          <div className="w-28 text-xs font-medium text-gray-500">CCCD</div>
          <div className="w-32 text-xs font-medium text-gray-500">Email</div>
          <div className="w-32 text-xs font-medium text-gray-500">Loại nhân sự</div>
          <div className="flex-1 text-xs font-medium text-gray-500">Chuyên môn</div>
          <div className="w-28 text-xs font-medium text-gray-500">Nơi làm việc</div>
          <div className="w-24 text-xs font-medium text-gray-500">Trạng thái</div>
          <div className="w-24 text-xs font-medium text-gray-500">Ngày vào</div>
          <div className="w-24 text-xs font-medium text-gray-500">Ngày ra</div>
          <div className="w-16 text-xs font-medium text-gray-500 text-center">Tài khoản</div>
          <div className="w-20" />
        </div>

        {showAddForm && <AddEmployeeForm onAdd={handleAdd} onCancel={() => setShowAddForm(false)} />}

        {employees.map(emp => (
          <EmployeeRow key={emp.id} employee={emp} onUpdate={handleUpdate} onDelete={handleDelete} />
        ))}

        {employees.length === 0 && !showAddForm && (
          <div className="text-center py-12 text-gray-400 text-sm">
            Chưa có nhân viên. Nhấn <strong>+ Add</strong> để thêm.
          </div>
        )}
      </div>

      {/* Hint */}
      <div className="p-4 flex justify-between items-end">
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 text-xs text-gray-700 max-w-xs">
          <ul className="list-disc list-inside space-y-1">
            <li>Giới tính edit bằng nhấn vào avatar. click auto chuyển</li>
            <li>hồng = nữ. xanh = nam</li>
          </ul>
          <p className="text-gray-400 mt-2 text-right">Phương Lan</p>
        </div>
        <div className="border border-dashed border-red-400 rounded-lg px-4 py-2 text-xs text-red-500 text-center">
          nhấn tick xanh để lưu thông tin thêm vào danh sách,<br />nhấn đỏ để bỏ thêm
        </div>
      </div>
    </div>
  );
}
