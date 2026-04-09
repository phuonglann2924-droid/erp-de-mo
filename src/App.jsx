import { AppProvider, useApp } from './store/AppContext';
import Header from './components/layout/Header';
import DashboardStats from './components/layout/DashboardStats';
import TeamSetup from './components/sections/TeamSetup';
import ProjectLibrary from './components/sections/ProjectLibrary';
import ProjectAssign from './components/sections/ProjectAssign';
import CostSection from './components/sections/CostSection';

// ── PLACEHOLDER STEPS ─────────────────────────────────────────────────────────
function StepPlaceholder({ step, title, desc, onNext, onBack }) {
  return (
    <div className="flex flex-col items-center justify-center flex-1 px-8 py-12">
      <div className="w-16 h-16 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold text-2xl mb-4">
        {step}
      </div>
      <h2 className="text-xl font-semibold text-gray-800 mb-2">{title}</h2>
      <p className="text-sm text-gray-500 mb-8 text-center max-w-sm">{desc}</p>
      <div className="flex gap-3">
        {onBack && (
          <button onClick={onBack} className="px-5 py-2 border border-gray-300 text-gray-600 rounded-lg hover:bg-gray-50 text-sm">
            ← Back
          </button>
        )}
        <button onClick={onNext} className="px-5 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm">
          Next →
        </button>
      </div>
    </div>
  );
}

// ── STEP INDICATOR ─────────────────────────────────────────────────────────────
const STEPS = [
  { n: 1, label: 'Khởi tạo' },
  { n: 2, label: 'Công ty' },
  { n: 3, label: 'Cài đặt' },
  { n: 4, label: 'Cấu hình' },
  { n: 5, label: 'Setup Base' },
  { n: 6, label: 'Hoàn tất' },
];

function StepIndicator() {
  const { mainStep, setMainStep } = useApp();

  return (
    <div className="bg-white border-b border-gray-200 px-6 py-2">
      <div className="flex items-center justify-center gap-0">
        {STEPS.map((s, i) => (
          <div key={s.n} className="flex items-center">
            <button
              onClick={() => setMainStep(s.n)}
              className={`flex flex-col items-center gap-0.5 px-3 py-1 rounded-lg transition-colors ${mainStep === s.n ? 'text-blue-600' : 'text-gray-400 hover:text-gray-600'}`}
            >
              <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold border-2 transition-colors
                ${mainStep === s.n ? 'bg-blue-600 border-blue-600 text-white'
                : mainStep > s.n ? 'bg-green-500 border-green-500 text-white'
                : 'border-gray-300 text-gray-400'}`}>
                {mainStep > s.n ? '✓' : s.n}
              </div>
              <span className="text-xs font-medium whitespace-nowrap">{s.label}</span>
            </button>
            {i < STEPS.length - 1 && (
              <div className={`h-0.5 w-8 transition-colors ${mainStep > s.n ? 'bg-green-500' : 'bg-gray-200'}`} />
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

// ── SECTION 5 ROUTER ──────────────────────────────────────────────────────────
function Section5() {
  const { setupStep } = useApp();
  return (
    <div className="flex-1 overflow-hidden flex flex-col">
      {setupStep === 'team'            && <TeamSetup />}
      {setupStep === 'project-library' && <ProjectLibrary />}
      {setupStep === 'project-assign'  && <ProjectAssign />}
      {setupStep === 'cost'            && <CostSection />}
    </div>
  );
}

// ── MAIN ROUTER ───────────────────────────────────────────────────────────────
function MainContent() {
  const { mainStep, setMainStep } = useApp();

  return (
    <div className="flex-1 overflow-hidden flex flex-col">
      {mainStep === 1 && (
        <StepPlaceholder step={1} title="Khởi tạo hệ thống"
          desc="Chào mừng bạn đến với ERP. Hãy bắt đầu thiết lập hệ thống quản lý của bạn."
          onNext={() => setMainStep(2)} />
      )}
      {mainStep === 2 && (
        <StepPlaceholder step={2} title="Thông tin công ty"
          desc="Nhập thông tin công ty: tên, địa chỉ, mã số thuế, ngành nghề kinh doanh."
          onBack={() => setMainStep(1)} onNext={() => setMainStep(3)} />
      )}
      {mainStep === 3 && (
        <StepPlaceholder step={3} title="Cài đặt hệ thống"
          desc="Cấu hình múi giờ, ngôn ngữ, định dạng tiền tệ và các tùy chọn hệ thống."
          onBack={() => setMainStep(2)} onNext={() => setMainStep(4)} />
      )}
      {mainStep === 4 && (
        <StepPlaceholder step={4} title="Cấu hình phân quyền"
          desc="Thiết lập phân quyền người dùng, phòng ban và cơ cấu tổ chức."
          onBack={() => setMainStep(3)} onNext={() => setMainStep(5)} />
      )}
      {mainStep === 5 && <Section5 />}
      {mainStep === 6 && (
        <div className="flex flex-col items-center justify-center flex-1 px-8 py-12">
          <div className="w-20 h-20 rounded-full bg-green-100 flex items-center justify-center text-4xl mb-4">✅</div>
          <h2 className="text-2xl font-bold text-gray-800 mb-2">Hoàn tất thiết lập!</h2>
          <p className="text-sm text-gray-500 mb-6 text-center max-w-sm">
            Bạn đã hoàn thành toàn bộ quá trình Setup Base. Hệ thống đã sẵn sàng để sử dụng.
          </p>
          <div className="flex gap-3">
            <button onClick={() => setMainStep(5)} className="px-5 py-2 border border-gray-300 text-gray-600 rounded-lg hover:bg-gray-50 text-sm">
              ← Quay lại
            </button>
            <button className="px-5 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm font-medium">
              Vào Dashboard →
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

// ── ROOT ──────────────────────────────────────────────────────────────────────
function AppContent() {
  return (
    <div className="flex flex-col h-screen bg-gray-50">
      <Header />
      <DashboardStats />
      <StepIndicator />
      <MainContent />
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}
