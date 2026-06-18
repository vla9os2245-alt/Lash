import React from 'react';
import { Appointment, Client, Service, InventoryItem } from '../types';
import { 
  Calendar, 
  TrendingUp, 
  Sparkles, 
  AlertTriangle, 
  CheckCircle, 
  XCircle, 
  Clock, 
  ArrowRight,
  PackageCheck
} from 'lucide-react';

interface DashboardViewProps {
  appointments: Appointment[];
  clients: Client[];
  services: Service[];
  inventory: InventoryItem[];
  onUpdateAppointmentStatus: (id: string, status: 'completed' | 'cancelled') => void;
  onNavigateToTab: (tab: string) => void;
  onRestockItem: (id: string, amount: number) => void;
}

export default function DashboardView({
  appointments,
  clients,
  services,
  inventory,
  onUpdateAppointmentStatus,
  onNavigateToTab,
  onRestockItem
}: DashboardViewProps) {
  const currentDate = '2026-06-17'; // Main simulated date

  // Filter today's appointments
  const todayAppointments = appointments.filter(a => a.date === currentDate)
    .sort((a, b) => a.time.localeCompare(b.time));

  // Compute stats
  const completedToday = todayAppointments.filter(a => a.status === 'completed');
  const plannedToday = todayAppointments.filter(a => a.status === 'planned');
  
  const todayEarnings = completedToday.reduce((sum, a) => sum + a.price, 0);

  // Monthly stats (simulated for June 2026)
  const juneAppointments = appointments.filter(a => a.date.startsWith('2026-06'));
  const completedJune = juneAppointments.filter(a => a.status === 'completed');
  const monthlyEarnings = completedJune.reduce((sum, a) => sum + a.price, 0);

  // Critical inventory items
  const criticalItems = inventory.filter(item => item.quantity <= item.minQuantity);

  const getClient = (clientId: string) => {
    return clients.find(c => c.id === clientId);
  };

  const getServiceName = (serviceId: string) => {
    const service = services.find(s => s.id === serviceId);
    return service ? service.name : 'Послуга';
  };

  return (
    <div id="dashboard-container" className="space-y-6">
      {/* Header section */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white p-6 rounded-2xl shadow-xs border border-slate-100">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900 font-sans">
            Вітаємо, Майстре! ✨
          </h1>
          <p className="text-slate-500 text-sm mt-1">
            Сьогодні середа, 17 червня 2026 року • У вас заплановано{' '}
            <span className="font-semibold text-rose-500">{plannedToday.length} активних записів</span> на сьогодні.
          </p>
        </div>
        <button 
          onClick={() => onNavigateToTab('calendar')}
          className="flex items-center gap-2 px-4 py-2.5 bg-[#D4A373] hover:bg-[#C19262] active:scale-95 text-white rounded-xl text-sm font-medium transition-all shadow-xs cursor-pointer w-full md:w-auto justify-center"
        >
          <Calendar size={16} />
          Відкрити Календар
        </button>
      </div>

      {/* Main Grid for Widgets */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Metric 1 */}
        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-2xs flex items-center gap-4">
          <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl">
            <TrendingUp size={24} />
          </div>
          <div>
            <span className="text-xs text-slate-400 font-medium uppercase tracking-wider block">Виручка сьогодні</span>
            <span className="text-xl font-bold font-mono text-emerald-600 mt-1 block">
              {todayEarnings.toLocaleString('uk-UA')} ₴
            </span>
            <span className="text-[11px] text-slate-400 block mt-0.5">
              В очікуванні: {plannedToday.reduce((acc, x) => acc + x.price, 0).toLocaleString('uk-UA')} ₴
            </span>
          </div>
        </div>

        {/* Metric 2 */}
        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-2xs flex items-center gap-4">
          <div className="p-3 bg-amber-50 text-[#D4A373] rounded-xl">
            <Sparkles size={24} />
          </div>
          <div>
            <span className="text-xs text-slate-400 font-medium uppercase tracking-wider block">Виручка за місяць</span>
            <span className="text-xl font-bold font-mono text-slate-900 mt-1 block">
              {monthlyEarnings.toLocaleString('uk-UA')} ₴
            </span>
            <span className="text-[11px] text-slate-400 block mt-0.5">
              {completedJune.length} виконаних послуг
            </span>
          </div>
        </div>

        {/* Metric 3 */}
        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-2xs flex items-center gap-4">
          <div className="p-3 bg-violet-50 text-violet-600 rounded-xl">
            <Clock size={24} />
          </div>
          <div>
            <span className="text-xs text-slate-400 font-medium uppercase tracking-wider block">Записи на сьогодні</span>
            <div className="flex items-baseline gap-2 mt-1">
              <span className="text-xl font-bold font-mono text-slate-900">
                {completedToday.length} / {todayAppointments.length}
              </span>
              <span className="text-xs text-slate-500">процедур</span>
            </div>
            <span className="text-[11px] text-slate-400 block mt-0.5">
              {plannedToday.length} активних візитів
            </span>
          </div>
        </div>

        {/* Metric 4 */}
        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-2xs flex items-center gap-4">
          <div className="p-3 bg-rose-50 text-rose-600 rounded-xl">
            <AlertTriangle size={24} />
          </div>
          <div>
            <span className="text-xs text-slate-400 font-medium uppercase tracking-wider block">Матеріали на виході</span>
            <span className="text-xl font-bold font-mono text-slate-900 mt-1 block">
              {criticalItems.length} поз.
            </span>
            {criticalItems.length > 0 ? (
              <span className="text-[11px] text-rose-500 font-medium block mt-0.5 animate-pulse">
                Потрібно замовити!
              </span>
            ) : (
              <span className="text-[11px] text-emerald-605 font-medium block mt-0.5 text-emerald-600">
                Усі матеріали в нормі
              </span>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Today's Schedule */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-100 shadow-2xs p-6 space-y-4">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center pb-2 border-b border-slate-100 gap-2">
            <h2 className="text-lg font-semibold tracking-tight text-slate-800">
              📆 Розклад на сьогодні ({todayAppointments.length})
            </h2>
            <button 
              onClick={() => onNavigateToTab('calendar')}
              className="text-xs font-semibold text-[#D4A373] hover:text-[#C19262] flex items-center gap-1 active:scale-95 transition-all cursor-pointer"
            >
              Дивитися всі записи <ArrowRight size={14} />
            </button>
          </div>

          {todayAppointments.length === 0 ? (
            <div className="py-12 text-center text-slate-400 space-y-2">
              <Calendar size={36} className="mx-auto text-slate-300" />
              <p className="text-sm">На сьогодні записів поки немає.</p>
              <button 
                onClick={() => onNavigateToTab('calendar')}
                className="text-xs text-[#D4A373] underline underline-offset-2 font-medium"
              >
                Створити новий запис
              </button>
            </div>
          ) : (
            <div className="space-y-4 divide-y divide-slate-100">
              {todayAppointments.map((app, index) => {
                const client = getClient(app.clientId);
                return (
                  <div key={app.id} className={`pt-4 ${index === 0 ? 'pt-0' : ''} flex flex-col sm:flex-row sm:items-center justify-between gap-4`}>
                    <div className="flex items-start gap-3">
                      <div className="flex flex-col items-center justify-center p-2 bg-slate-50 border border-slate-100 rounded-lg min-w-[70px]">
                        <span className="text-[15px] font-bold text-slate-755 font-mono text-[#D4A373]">{app.time}</span>
                        <span className="text-[10px] text-slate-400">{app.duration} хв</span>
                      </div>
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-semibold text-slate-900 text-sm hover:underline cursor-pointer" onClick={() => onNavigateToTab('clients')}>
                            {client?.name}
                          </span>
                          {client?.lashCard && (
                            <span className="text-[10px] bg-amber-50 text-[#D4A373] px-1.5 py-0.5 rounded-sm font-semibold font-mono">
                              Вигин: {client.lashCard.curl} • {client.lashCard.effect.split(' ')[0]}
                            </span>
                          )}
                        </div>
                        <p className="text-xs font-medium text-slate-600">
                          {getServiceName(app.serviceId)} — <span className="font-mono text-[#D4A373] font-bold">{app.price} ₴</span>
                        </p>
                        {app.notes && (
                          <p className="text-xs text-slate-500 bg-amber-50/50 p-2 rounded border border-amber-100/50 flex gap-1.5 items-start mt-1 max-w-md">
                            <span className="text-amber-600 font-semibold shrink-0">Нотатка:</span>
                            <span>{app.notes}</span>
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 self-end sm:self-center">
                      {app.status === 'planned' ? (
                        <>
                          <button
                            onClick={() => onUpdateAppointmentStatus(app.id, 'cancelled')}
                            className="bg-red-50 hover:bg-red-100 text-red-600 p-2 rounded-lg transition-all active:scale-95 border border-red-100 cursor-pointer"
                            title="Скасувати візит"
                          >
                            <XCircle size={16} />
                          </button>
                          <button
                            onClick={() => onUpdateAppointmentStatus(app.id, 'completed')}
                            className="bg-emerald-50 hover:bg-emerald-100 text-emerald-600 text-xs font-semibold px-3 py-2 rounded-lg transition-all active:scale-95 border border-emerald-100 flex items-center gap-1.5 cursor-pointer"
                          >
                            <CheckCircle size={16} />
                            Завершити
                          </button>
                        </>
                      ) : (
                        <div className="flex items-center gap-1.5">
                          {app.status === 'completed' ? (
                            <span className="text-[11px] font-semibold text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-100 flex items-center gap-1">
                              <CheckCircle size={12} className="shrink-0" />
                              Виконано
                            </span>
                          ) : (
                            <span className="text-[11px] font-semibold text-red-500 bg-red-50 px-2.5 py-1 rounded-full border border-red-100 flex items-center gap-1">
                              <XCircle size={12} className="shrink-0" />
                              Скасовано
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Sidebar widgets */}
        <div className="space-y-6">
          {/* Critical Inventory Notice */}
          <div className="bg-white rounded-2xl border border-slate-100 shadow-2xs p-5 space-y-3">
            <div className="flex justify-between items-center pb-2 border-b border-slate-100">
              <h3 className="text-md font-semibold text-slate-800 flex items-center gap-1.5">
                <AlertTriangle size={16} className="text-amber-500" />
                Витратні матеріали
              </h3>
              <button 
                onClick={() => onNavigateToTab('inventory')}
                className="text-xs font-semibold text-[#D4A373] hover:text-[#C19262] cursor-pointer"
              >
                Склад <span className="font-mono">→</span>
              </button>
            </div>

            {criticalItems.length === 0 ? (
              <div className="text-center py-6 text-slate-400 space-y-1.5">
                <PackageCheck size={28} className="mx-auto text-emerald-500" />
                <p className="text-xs text-slate-500">Усі матеріали в достатній кількості!</p>
              </div>
            ) : (
              <div className="space-y-3 max-h-[220px] overflow-y-auto pr-1">
                {criticalItems.map((item) => (
                  <div key={item.id} className="text-xs flex items-center justify-between gap-2 p-2.5 bg-rose-50/50 hover:bg-rose-50 rounded-xl border border-rose-100/50 transition-colors">
                    <div className="space-y-0.5">
                      <span className="font-medium text-slate-850 block">{item.name}</span>
                      <span className="text-[10px] text-slate-400">Залишок: <span className="font-bold text-rose-500">{item.quantity} {item.unit}</span> / Мін: {item.minQuantity} {item.unit}</span>
                    </div>
                    <button
                      onClick={() => onRestockItem(item.id, 5)}
                      className="bg-white hover:bg-[#D4A373] hover:text-white text-[10px] font-bold px-2 py-1.5 rounded border border-rose-200 hover:border-[#D4A373] text-[#D4A373] transition-colors cursor-pointer"
                    >
                      +5 {item.unit}
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Quick Stats Summary / Tips card */}
          <div className="bg-[#2D3436] text-white rounded-3xl p-5 shadow-lg space-y-3 relative overflow-hidden">
            <div className="absolute right-[-10px] bottom-[-20px] text-zinc-700 opacity-20 transform rotate-12">
              <Sparkles size={110} />
            </div>
            
            <h3 className="text-sm font-semibold uppercase tracking-wider text-[#D4A373]">Пам’ятка Лешмейкера 💡</h3>
            
            <ul className="text-xs space-y-3 text-gray-350 relative z-10 font-medium">
              <li className="flex items-start gap-1.5 text-gray-300">
                <span className="text-[#D4A373]">•</span>
                <span>Слідкуйте за температурою клею (оптимально 18-24°C) та вологістю повітря (40-60%).</span>
              </li>
              <li className="flex items-start gap-1.5 text-gray-300">
                <span className="text-[#D4A373]">•</span>
                <span>Регулярно оновлюйте краплю клею кожні 15-20 хвилин під час об’ємного нарощування.</span>
              </li>
              <li className="flex items-start gap-1.5 text-gray-300">
                <span className="text-[#D4A373]">•</span>
                <span>Записуйте алергічні реакції клієнтів в Lash-картку для безпеки їхнього здоров’я.</span>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
