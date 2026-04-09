import { Users, FileText, DollarSign, AlertCircle } from 'lucide-react';
import { useApp } from '../../store/AppContext';

const cards = [
  { key: 'team',    label: 'Team',    Icon: Users,        iconBg: 'bg-orange-100', iconColor: 'text-orange-500' },
  { key: 'project', label: 'Project', Icon: FileText,     iconBg: 'bg-blue-100',   iconColor: 'text-blue-500' },
  { key: 'cost',    label: 'Cost',    Icon: DollarSign,   iconBg: 'bg-green-100',  iconColor: 'text-green-500' },
  { key: 'issue',   label: 'Issue',   Icon: AlertCircle,  iconBg: 'bg-red-100',    iconColor: 'text-red-500' },
];

export default function DashboardStats() {
  const { stats } = useApp();

  return (
    <div className="bg-white border-b border-gray-200">
      <div className="px-4 py-2">
        <p className="text-xs text-gray-500 font-medium mb-2">Dashboard</p>
        <div className="grid grid-cols-4 gap-3">
          {cards.map(({ key, label, Icon, iconBg, iconColor }) => (
            <div key={key} className="bg-white border border-gray-200 rounded-lg px-4 py-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className={`w-7 h-7 rounded-lg ${iconBg} flex items-center justify-center`}>
                  <Icon size={15} className={iconColor} />
                </div>
                <span className="text-sm font-medium text-gray-700">{label}</span>
              </div>
              <span className="text-lg font-bold text-gray-900">{stats[key]}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
