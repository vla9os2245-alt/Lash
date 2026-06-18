import React, { useState, useMemo, useRef, useEffect } from 'react';
import { Appointment, Client, Service } from '../types';
import { 
  Calendar, 
  Clock, 
  Search, 
  Plus, 
  ChevronLeft, 
  ChevronRight, 
  UserPlus, 
  Check, 
  Trash2,
  AlertTriangle,
  FileText,
  Edit2,
  X,
  CreditCard
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface CalendarViewProps {
  appointments: Appointment[];
  clients: Client[];
  services: Service[];
  onAddAppointment: (appointment: Omit<Appointment, 'id'>) => void;
  onUpdateAppointment: (appointment: Appointment) => void;
  onDeleteAppointment: (id: string) => void;
  onUpdateAppointmentStatus: (id: string, status: 'completed' | 'cancelled') => void;
  onAddClient: (client: Omit<Client, 'id' | 'createdAt'>) => string;
}

export default function CalendarView({
  appointments,
  clients,
  services,
  onAddAppointment,
  onUpdateAppointment,
  onDeleteAppointment,
  onUpdateAppointmentStatus,
  onAddClient
}: CalendarViewProps) {
  // June 2026 as the baseline month or active date
  const [currentYear, setCurrentYear] = useState(2026);
  const [currentMonth, setCurrentMonth] = useState(5); // 0-indexed, so 5 is June
  const [selectedDateStr, setSelectedDateStr] = useState('2026-06-17');

  // Booking / Editing modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingAppointment, setEditingAppointment] = useState<Appointment | null>(null);
  const [expandedAppId, setExpandedAppId] = useState<string | null>(null);

  // Form states
  const [selectedClientId, setSelectedClientId] = useState('');
  const [selectedServiceId, setSelectedServiceId] = useState('');
  const [formDate, setFormDate] = useState('2026-06-17');
  const [formTime, setFormTime] = useState('12:00');
  const [formDuration, setFormDuration] = useState(120);
  const [formPrice, setFormPrice] = useState(800);
  const [formNotes, setFormNotes] = useState('');
  
  // Quick clients list toggle
  const [isQuickClientOpen, setIsQuickClientOpen] = useState(false);
  const [newClientName, setNewClientName] = useState('');
  const [newClientPhone, setNewClientPhone] = useState('');

  // Search client in dropdown filter
  const [clientSearch, setClientSearch] = useState('');

  const gridScrollContainerRef = useRef<HTMLDivElement>(null);

  // Lock body scroll of the parent page when any modal is open
  useEffect(() => {
    if (isModalOpen || expandedAppId !== null) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isModalOpen, expandedAppId]);

  // Ukrainian translations
  const monthNames = [
    'Січень', 'Лютий', 'Березень', 'Квітень', 'Травень', 'Червень',
    'Липень', 'Серпень', 'Вересень', 'Жовтень', 'Листопад', 'Грудень'
  ];

  const monthNamesGenitive = [
    'січня', 'лютого', 'березня', 'квітня', 'травня', 'червня',
    'липня', 'серпня', 'вересня', 'жовтня', 'листопада', 'грудня'
  ];

  const daysInMonth = useMemo(() => {
    return new Date(currentYear, currentMonth + 1, 0).getDate();
  }, [currentYear, currentMonth]);

  const firstDayIndex = useMemo(() => {
    const firstDay = new Date(currentYear, currentMonth, 1).getDay();
    // Sunday is 0, map to Monday (0) to Sunday (6)
    return firstDay === 0 ? 6 : firstDay - 1;
  }, [currentYear, currentMonth]);

  const daysGrid = useMemo(() => {
    const list: (number | null)[] = [];
    for (let i = 0; i < firstDayIndex; i++) {
      list.push(null);
    }
    for (let i = 1; i <= daysInMonth; i++) {
      list.push(i);
    }
    return list;
  }, [firstDayIndex, daysInMonth]);

  const handlePrevMonth = () => {
    if (currentMonth === 0) {
      setCurrentMonth(11);
      setCurrentYear(y => y - 1);
    } else {
      setCurrentMonth(m => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (currentMonth === 11) {
      setCurrentMonth(0);
      setCurrentYear(y => y + 1);
    } else {
      setCurrentMonth(m => m + 1);
    }
  };

  const formatDateString = (year: number, month: number, day: number) => {
    const m = (month + 1).toString().padStart(2, '0');
    const d = day.toString().padStart(2, '0');
    return `${year}-${m}-${d}`;
  };

  const selectedDayNo = parseInt(selectedDateStr.split('-')[2], 10);

  // Selected Day appointments
  const dailyAppointments = useMemo(() => {
    return appointments
      .filter(a => a.date === selectedDateStr)
      .sort((a, b) => a.time.localeCompare(b.time));
  }, [appointments, selectedDateStr]);

  const appointmentsCountByDay = useMemo(() => {
    const counts: { [day: number]: number } = {};
    appointments.forEach(a => {
      const parts = a.date.split('-');
      if (parts.length === 3) {
        const y = parseInt(parts[0], 10);
        const m = parseInt(parts[1], 10) - 1;
        const d = parseInt(parts[2], 10);
        if (y === currentYear && m === currentMonth && a.status !== 'cancelled') {
          counts[d] = (counts[d] || 0) + 1;
        }
      }
    });
    return counts;
  }, [appointments, currentYear, currentMonth]);

  // Hourly grid layout config for daily "Google Calendar" timeline (00:00 to 24:00)
  const hourlyConfig = useMemo(() => {
    const hoursRange: number[] = [];
    for (let h = 0; h <= 24; h++) {
      hoursRange.push(h);
    }
    return { hoursRange, startHour: 0, endHour: 24 };
  }, []);

  // Positioning logic for overlapping appointments side-by-side
  const positionedAppointments = useMemo(() => {
    // Sort primarily by start time
    const sorted = [...dailyAppointments].sort((a, b) => {
      const [ha, ma] = a.time.split(':').map(Number);
      const [hb, mb] = b.time.split(':').map(Number);
      if (ha !== hb) return ha - hb;
      if (ma !== mb) return ma - mb;
      return b.duration - a.duration;
    });

    const items: { app: Appointment; colIndex: number; totalCols: number }[] = [];

    sorted.forEach(app => {
      const [h, m] = app.time.split(':').map(Number);
      const start = h * 60 + m;
      const end = start + app.duration;

      // Find any already processed items that overlap this timeframe
      const overlapping = items.filter(other => {
        const [oh, om] = other.app.time.split(':').map(Number);
        const oStart = oh * 60 + om;
        const oEnd = oStart + other.app.duration;
        return (start < oEnd && end > oStart);
      });

      let colIndex = 0;
      if (overlapping.length > 0) {
        // Find the first free column indexing to avoid visual overlapping
        const usedCols = overlapping.map(o => o.colIndex);
        while (usedCols.includes(colIndex)) {
          colIndex++;
        }
      }

      items.push({ app, colIndex, totalCols: 1 });
    });

    // Group overlapping chains of bookings to divide width equally
    const groups: number[][] = [];
    for (let i = 0; i < items.length; i++) {
      let merged = false;
      const [hi, mi] = items[i].app.time.split(':').map(Number);
      const sI = hi * 60 + mi;
      const eI = sI + items[i].app.duration;

      for (let g = 0; g < groups.length; g++) {
        const hasOverlap = groups[g].some(idx => {
          const [hj, mj] = items[idx].app.time.split(':').map(Number);
          const sJ = hj * 60 + mj;
          const eJ = sJ + items[idx].app.duration;
          return (sI < eJ && eI > sJ);
        });

        if (hasOverlap) {
          groups[g].push(i);
          merged = true;
          break;
        }
      }

      if (!merged) {
        groups.push([i]);
      }
    }

    // Set totalCols of each overlapping item to the max columns found in its group
    groups.forEach(group => {
      const maxCol = Math.max(...group.map(idx => items[idx].colIndex)) + 1;
      group.forEach(idx => {
        items[idx].totalCols = maxCol;
      });
    });

    return items;
  }, [dailyAppointments]);

  // Live indicator red line if selected day is "today"
  const showCurrentTimeLine = useMemo(() => {
    if (selectedDateStr !== '2026-06-17') return null;
    const now = new Date();
    // Use standard 05:48 if system is frozen, otherwise use dynamic now time
    let currentHour = now.getHours();
    let currentMin = now.getMinutes();

    // Fallback if Date objects are mocked or off, align perfectly
    if (currentHour === 0 && currentMin === 0) {
      currentHour = 5;
      currentMin = 48;
    }

    const { startHour, endHour } = hourlyConfig;
    if (currentHour >= startHour && currentHour <= endHour) {
      const minsFromStart = (currentHour - startHour) * 60 + currentMin;
      // 72px per hour so 1.2px per minute
      return minsFromStart * 1.2;
    }
    return null;
  }, [selectedDateStr, hourlyConfig]);

  useEffect(() => {
    const container = gridScrollContainerRef.current;
    if (!container) return;

    // Default to scroll down to 08:00 (which is 8 * 72px = 576px)
    let targetY = 8 * 72;

    if (showCurrentTimeLine !== null) {
      targetY = Math.max(0, showCurrentTimeLine - 150);
    } else if (dailyAppointments.length > 0) {
      // Find earliest appointment's hour
      const sortedAppTimes = [...dailyAppointments].sort((a, b) => {
        const [ha, ma] = a.time.split(':').map(Number);
        const [hb, mb] = b.time.split(':').map(Number);
        return (ha * 60 + ma) - (hb * 60 + mb);
      });
      const [h, m] = sortedAppTimes[0].time.split(':').map(Number);
      targetY = Math.max(0, (h * 60 + m) * 1.2 - 120);
    }

    // Scroll smoothly
    container.scrollTo({ top: targetY, behavior: 'smooth' });
  }, [selectedDateStr, dailyAppointments.length, showCurrentTimeLine]);

  // Lock body scroll when modals or overlays are open
  useEffect(() => {
    if (isModalOpen || expandedAppId !== null) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isModalOpen, expandedAppId]);

  const handleServiceChange = (serviceId: string) => {
    setSelectedServiceId(serviceId);
    const service = services.find(s => s.id === serviceId);
    if (service) {
      setFormPrice(service.price);
      setFormDuration(service.duration);
    }
  };

  // Check double-booking conflicts (excluding the appointment currently being edited)
  const doubleBookingConflict = useMemo(() => {
    if (!formTime || !formDate) return false;
    
    const [h, m] = formTime.split(':').map(Number);
    const targetStart = h * 60 + m;
    const targetEnd = targetStart + Number(formDuration);

    return appointments.some(app => {
      if (editingAppointment && app.id === editingAppointment.id) return false;
      if (app.date !== formDate || app.status === 'cancelled') return false;
      const [appH, appM] = app.time.split(':').map(Number);
      const start = appH * 60 + appM;
      const end = start + app.duration;

      return (targetStart < end && targetEnd > start);
    });
  }, [appointments, formTime, formDate, formDuration, editingAppointment]);

  const openNewBookingModal = () => {
    setEditingAppointment(null);
    setSelectedClientId('');
    setSelectedServiceId('');
    setFormDate(selectedDateStr);
    setFormTime('12:00');
    setFormDuration(120);
    setFormPrice(800);
    setFormNotes('');
    setIsModalOpen(true);
  };

  const openEditBookingModal = (app: Appointment) => {
    setEditingAppointment(app);
    setSelectedClientId(app.clientId);
    setSelectedServiceId(app.serviceId);
    setFormDate(app.date);
    setFormTime(app.time);
    setFormDuration(app.duration);
    setFormPrice(app.price);
    setFormNotes(app.notes || '');
    setIsModalOpen(true);
  };

  const handleBookAppointment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedClientId || !selectedServiceId) {
      alert('Будь ласка, виберіть клієнта та процедуру.');
      return;
    }

    if (editingAppointment) {
      // Perform Reschedule / Edit Save
      onUpdateAppointment({
        ...editingAppointment,
        clientId: selectedClientId,
        serviceId: selectedServiceId,
        date: formDate,
        time: formTime,
        duration: Number(formDuration),
        price: Number(formPrice),
        notes: formNotes || undefined
      });
    } else {
      // Add Brand-new appointment
      onAddAppointment({
        clientId: selectedClientId,
        serviceId: selectedServiceId,
        date: formDate,
        time: formTime,
        duration: Number(formDuration),
        price: Number(formPrice),
        status: 'planned',
        notes: formNotes || undefined
      });
    }

    setIsModalOpen(false);
    setEditingAppointment(null);
  };

  const handleQuickClientSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newClientName || !newClientPhone) {
      alert('Будь ласка, заповніть ім’я та номер телефону');
      return;
    }

    const newId = onAddClient({
      name: newClientName,
      phone: newClientPhone,
      lashCard: {
        curl: 'D',
        thickness: '0.07',
        lengths: '9-12 мм',
        effect: 'Натуральний (Natural)',
        notes: 'Додано експрес-методом при записі з календаря.'
      }
    });

    setSelectedClientId(newId);
    setNewClientName('');
    setNewClientPhone('');
    setIsQuickClientOpen(false);
  };

  const filteredClients = useMemo(() => {
    if (!clientSearch) return clients;
    const lower = clientSearch.toLowerCase();
    return clients.filter(c => 
      c.name.toLowerCase().includes(lower) || 
      c.phone.includes(lower) ||
      (c.messenger && c.messenger.toLowerCase().includes(lower))
    );
  }, [clients, clientSearch]);

  const getServiceName = (id: string) => {
    const s = services.find(x => x.id === id);
    return s ? s.name : 'Невідома процедура';
  };

  return (
    <div id="calendar-view" className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      
      {/* 1. Left Grid Panel: Monthly Calendar Navigator */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-2xs p-5 space-y-4 self-start">
        <div className="flex justify-between items-center pb-2">
          <div>
            <span className="text-lg font-bold tracking-tight text-slate-900 font-sans block">
              {monthNames[currentMonth]} {currentYear}
            </span>
          </div>
          <div className="flex items-center gap-1">
            <button 
              onClick={handlePrevMonth}
              className="p-1.5 bg-slate-50 border border-slate-100 rounded-lg hover:bg-slate-100 text-slate-600 cursor-pointer active:scale-95 transition-all"
            >
              <ChevronLeft size={16} />
            </button>
            <button 
              onClick={handleNextMonth}
              className="p-1.5 bg-slate-50 border border-slate-100 rounded-lg hover:bg-slate-100 text-slate-600 cursor-pointer active:scale-95 transition-all"
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>

        {/* Days of week labels */}
        <div className="grid grid-cols-7 gap-1 text-center font-semibold text-[11px] uppercase tracking-wider text-slate-400">
          <span>Пн</span>
          <span>Вт</span>
          <span>Ср</span>
          <span>Чт</span>
          <span>Пт</span>
          <span>Сб</span>
          <span className="text-rose-500">Нд</span>
        </div>

        {/* Calendar Day Grid */}
        <div className="grid grid-cols-7 gap-1 text-center font-mono text-sm leading-8">
          {daysGrid.map((day, idx) => {
            if (day === null) {
              return <div key={`empty-${idx}`} className="text-slate-100 border border-transparent select-none">-</div>;
            }

            const thisDateStr = formatDateString(currentYear, currentMonth, day);
            const isSelected = selectedDateStr === thisDateStr;
            const hasAppointments = appointmentsCountByDay[day] > 0;
            const appCount = appointmentsCountByDay[day] || 0;

            const isToday = thisDateStr === '2026-06-17'; // Today baseline

            return (
              <button
                key={`day-${day}`}
                type="button"
                onClick={() => setSelectedDateStr(thisDateStr)}
                className={`relative h-10 w-full rounded-xl flex flex-col items-center justify-center transition-all cursor-pointer font-sans
                  ${isSelected 
                    ? 'bg-[#D4A373] text-white font-bold shadow-xs' 
                    : isToday 
                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-300 font-semibold'
                    : 'hover:bg-slate-50 text-slate-755 font-medium'
                  }
                `}
              >
                <span>{day}</span>
                {/* Appointment alert dots */}
                {hasAppointments && !isSelected && (
                  <span className="absolute bottom-1.5 w-1 h-1 rounded-full bg-[#C19262]" />
                )}
                {isSelected && hasAppointments && (
                  <span className="absolute bottom-1.5 w-1 h-1 rounded-full bg-white" />
                )}
              </button>
            );
          })}
        </div>

        {/* Legend strip */}
        <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-around gap-2 text-[10px] text-slate-400 font-medium pb-1.5">
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded bg-[#D4A373]" />
            <span>Обраний день</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-[#C19262]" />
            <span>Є записи</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded border border-emerald-300 bg-emerald-50" />
            <span>Сьогодні</span>
          </div>
        </div>
      </div>

      {/* 2. Main Timeline/Calendar Row View on the Right */}
      <div className="lg:col-span-2 bg-white rounded-3xl border border-slate-100 shadow-sm p-6 space-y-6 flex flex-col justify-between">
        
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 border-b border-slate-100 pb-4">
            <div className="space-y-1">
              <h2 className="text-lg font-bold text-slate-800 flex items-center gap-1.5 font-sans">
                <Calendar size={18} className="text-[#D4A373]" />
                Записи на {selectedDayNo} {monthNamesGenitive[currentMonth]} {currentYear} року
              </h2>
              <p className="text-slate-500 text-xs font-medium">
                Всього на день:{' '}
                <span className="font-bold text-[#D4A373]">
                  {dailyAppointments.filter(x => x.status !== 'cancelled').length}
                </span>
              </p>
            </div>

            <button
              onClick={openNewBookingModal}
              className="flex items-center justify-center gap-1.5 px-4.5 py-2.5 bg-[#D4A373] hover:bg-[#C19262] text-white rounded-xl text-xs font-semibold select-none shadow-sm active:scale-95 transition-all cursor-pointer w-full sm:w-auto font-sans"
            >
              <Plus size={14} />
              Записати клієнта
            </button>
          </div>

          {/* Google Calendar Grid Section */}
          <div className="relative border border-slate-100 rounded-2xl bg-slate-50/50 shadow-3xs overflow-hidden">
            
            {/* Hour Grid Header Banner info */}
            <div className="flex bg-white py-3 px-4 border-b border-slate-100 justify-between items-center select-none">
              <span className="text-[10.5px] font-bold text-slate-500 font-sans tracking-wide">
                СІТКА РОЗКЛАДУ (ГОДИНИ)
              </span>
              <div className="flex gap-2.5 text-[9px] font-semibold text-slate-400">
                <div className="flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#D4A373]" />
                  <span>Заплановано</span>
                </div>
                <div className="flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                  <span>Виконано</span>
                </div>
              </div>
            </div>

            {/* Main Hourly list layout */}
            <div ref={gridScrollContainerRef} className="overflow-y-auto max-h-[580px] bg-white p-2 sm:p-4 relative font-sans">
              <div className="flex select-none min-h-[480px]" style={{ height: `${hourlyConfig.hoursRange.length * 72}px` }}>
                
                {/* Left Column: Hours */}
                <div className="w-10 sm:w-12 flex-shrink-0 relative border-r border-slate-100/80">
                  {hourlyConfig.hoursRange.map((hour, idx) => (
                    <div 
                      key={hour} 
                      className="absolute left-0 right-0 pr-1.5 sm:pr-2.5 text-right"
                      style={{ top: `${idx * 72}px`, height: '72px' }}
                    >
                      <span className="text-[10px] font-mono font-bold text-slate-400 relative -top-2.5 block">
                        {hour.toString().padStart(2, '0')}:00
                      </span>
                    </div>
                  ))}
                </div>

                {/* Right Column: Grid and Appointments */}
                <div className="flex-1 relative pl-2 sm:pl-3">
                  
                  {/* 1. Hour grid line rows */}
                  {hourlyConfig.hoursRange.map((hour, idx) => (
                    <div 
                      key={hour} 
                      className="absolute left-0 right-0 border-t border-slate-100/70"
                      style={{ top: `${idx * 72}px`, height: `72px` }}
                    />
                  ))}

                  {/* 2. Red indicator horizontal line representing active current hour */}
                  {showCurrentTimeLine !== null && (
                    <div 
                      className="absolute left-0 right-0 z-10 flex items-center pointer-events-none" 
                      style={{ top: `${showCurrentTimeLine}px` }}
                    >
                      <div className="w-2 h-2 rounded-full bg-rose-500 -ml-1 shadow-xs" />
                      <div className="flex-1 h-0.5 bg-rose-500/80" />
                    </div>
                  )}

                  {/* 3. Empty calendar placeholder backdrop if no items registered today */}
                  {dailyAppointments.length === 0 && (
                    <div className="absolute inset-x-2 top-10 text-center py-20 bg-slate-50/35 border-2 border-dashed border-slate-200/50 rounded-2xl flex flex-col items-center justify-center space-y-2 pointer-events-none">
                      <Clock size={28} className="text-slate-350" />
                      <p className="text-xs font-bold text-slate-600">Сьогодні вільний день</p>
                      <p className="text-[10px] text-slate-400 max-w-[200px]">Немає зареєстрованих записів у цій сітці.</p>
                    </div>
                  )}

                  {/* 4. Positioned Minimalist Appointment Blocks */}
                  {positionedAppointments.map(({ app, colIndex, totalCols }) => {
                    const client = clients.find(c => c.id === app.clientId);
                    const [h, m] = app.time.split(':').map(Number);
                    const minsFromStart = (h - hourlyConfig.startHour) * 60 + m;
                    const topPos = minsFromStart * 1.2;
                    const blockHeight = app.duration * 1.2;
                    
                    // End hours representation
                    const endTotal = h * 60 + m + app.duration;
                    const endH = Math.floor(endTotal / 60);
                    const endM = endTotal % 60;
                    const endTimeStr = `${endH.toString().padStart(2, '0')}:${endM.toString().padStart(2, '0')}`;

                    return (
                      <motion.div
                        key={app.id}
                        layoutId={`app-block-${app.id}`}
                        onClick={() => setExpandedAppId(app.id)}
                        style={{
                          top: `${topPos}px`,
                          height: `${Math.max(56, blockHeight)}px`,
                          left: `calc(${colIndex} * (100% / ${totalCols}) + 2px)`,
                          width: `calc((100% / ${totalCols}) - 4px)`
                        }}
                        className={`absolute rounded-xl border p-2.5 transition-all duration-150 cursor-pointer flex flex-col justify-between overflow-hidden shadow-2xs hover:shadow-xs hover:border-[#D4A373]/80 select-none
                          ${app.status === 'completed'
                            ? 'bg-emerald-50/75 border-emerald-200 text-emerald-900'
                            : app.status === 'cancelled'
                            ? 'bg-slate-50 border-slate-200 text-slate-400 opacity-60 line-through'
                            : 'bg-amber-50/80 border-amber-200 text-amber-950 hover:bg-amber-100/60'
                          }
                        `}
                      >
                        {/* Interactive indicator color stripe */}
                        <div className={`absolute left-0 top-0 bottom-0 w-1
                          ${app.status === 'completed'
                            ? 'bg-emerald-500'
                            : app.status === 'cancelled'
                            ? 'bg-slate-400'
                            : 'bg-[#D4A373]'
                          }
                        `} />

                        {/* Top content line */}
                        <div className="space-y-0.5 truncate pl-1">
                          <div className="flex items-center justify-between gap-1.5">
                            <span className="font-extrabold text-[11px] leading-tight text-slate-800 truncate block">
                              {client?.name || 'Клієнт'}
                            </span>
                            <span className="text-[9px] font-mono font-bold text-[#D4A373]">
                              {app.time}
                            </span>
                          </div>
                          <p className="text-[10px] font-semibold text-slate-600 truncate block">
                            {getServiceName(app.serviceId)}
                          </p>
                        </div>

                        {/* Bottom interval status display bar */}
                        <div className="flex items-center justify-between text-[9px] opacity-80 pt-1 font-mono pl-1 border-t border-slate-100/50">
                          <span>{app.time} - {endTimeStr}</span>
                          <span className="font-extrabold text-[#D4A373]">{app.price} ₴</span>
                        </div>
                      </motion.div>
                    );
                  })}

                </div>

              </div>
            </div>

          </div>
        </div>

        {/* Detailed Popup Slide-in Overlay */}
        <AnimatePresence>
          {expandedAppId && (() => {
            const app = appointments.find(a => a.id === expandedAppId);
            if (!app) return null;
            const client = clients.find(c => c.id === app.clientId);

            const [h, m] = app.time.split(':').map(Number);
            const endTotal = h * 60 + m + app.duration;
            const endH = Math.floor(endTotal / 60);
            const endM = endTotal % 60;
            const endTimeStr = `${endH.toString().padStart(2, '0')}:${endM.toString().padStart(2, '0')}`;

            return (
              <div 
                className="fixed inset-0 z-50 bg-[#2D3436]/50 backdrop-blur-xs flex items-center justify-center p-4"
                onClick={() => setExpandedAppId(null)}
              >
                <motion.div
                  initial={{ scale: 0.95, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.95, opacity: 0 }}
                  onClick={(e) => e.stopPropagation()}
                  className="bg-white w-full max-w-md rounded-3xl shadow-xl overflow-hidden font-sans border border-slate-100 max-h-[calc(100vh-2rem)] flex flex-col"
                >
                  {/* Decorative Header banner based on state status color */}
                  <div className={`p-5 text-white flex justify-between items-start
                    ${app.status === 'completed'
                      ? 'bg-emerald-600'
                      : app.status === 'cancelled'
                      ? 'bg-slate-500'
                      : 'bg-[#D4A373]'
                    }
                  `}>
                    <div className="space-y-1">
                      <span className="text-[9px] uppercase font-bold tracking-wider bg-white/20 px-2.5 py-0.5 rounded-md">
                        {app.status === 'completed' ? 'Сеанс завершено' : app.status === 'cancelled' ? 'Запис скасовано' : 'Запланована послуга'}
                      </span>
                      <h3 className="text-base font-bold select-all tracking-tight leading-snug">
                        {client?.name || 'Клієнт'}
                      </h3>
                    </div>
                    <button
                      onClick={() => setExpandedAppId(null)}
                      className="text-white hover:text-slate-150 bg-white/10 hover:bg-white/20 p-1.5 rounded-full transition-all cursor-pointer select-none"
                    >
                      <X size={16} />
                    </button>
                  </div>

                  {/* Body particulars details wrapper scroll space */}
                  <div className="p-6 space-y-4 flex-1 overflow-y-auto font-sans leading-relaxed">
                    
                    {/* Time duration and pricing snippet cards */}
                    <div className="grid grid-cols-2 gap-3 bg-slate-50 border border-slate-200/50 p-4 rounded-2xl">
                      <div className="space-y-0.5">
                        <span className="text-[10px] text-slate-400 uppercase font-black tracking-wide block">Дата та година</span>
                        <p className="text-xs font-mono font-bold text-slate-800 flex items-center gap-1.5">
                          <Clock size={12} className="text-[#D4A373]" />
                          {app.time} — {endTimeStr}
                        </p>
                        <p className="text-[9.5px] text-slate-500 font-medium">Кількість часу: {app.duration} хв</p>
                      </div>

                      <div className="space-y-0.5 border-l border-slate-200.5 pl-3">
                        <span className="text-[10px] text-slate-400 uppercase font-black tracking-wide block">Плата за візит</span>
                        <p className="text-xs font-mono font-bold text-[#D4A373] flex items-center gap-1.5">
                          <CreditCard size={12} />
                          {app.price} ₴
                        </p>
                        <p className="text-[9.5px] text-slate-500 font-medium">Стандартний тариф</p>
                      </div>
                    </div>

                    {/* Service Name */}
                    <div className="space-y-1">
                      <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wide block">Обрана процедура</span>
                      <p className="text-xs font-bold text-slate-800 bg-amber-50/50 p-3 rounded-xl border border-amber-100/40">
                        {getServiceName(app.serviceId)}
                      </p>
                    </div>

                    {/* Client contact info */}
                    <div className="space-y-1.5">
                      <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wide block">Контакти для зв'язку</span>
                      <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-50 border border-slate-100 p-3 rounded-xl text-xs">
                        <span className="font-bold text-slate-800 font-mono select-all">{client?.phone}</span>
                        {client?.messenger && (
                          <span className="text-[10px] font-bold text-[#D4A373] bg-amber-50 border border-amber-150 px-2 py-0.5 rounded-md">
                            Телеграм: {client.messenger}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Lash specification */}
                    {client?.lashCard && (
                      <div className="space-y-2 pt-2 border-t border-slate-100">
                        <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wide block">Опції нарощування (Леш-карта)</span>
                        <div className="grid grid-cols-2 gap-2 text-xs">
                          <div className="p-2.5 bg-slate-50/70 border border-slate-100 rounded-xl">
                            <span className="text-[9px] text-slate-400 font-bold block">Вигин вій</span>
                            <p className="font-bold text-slate-800 font-mono">{client.lashCard.curl}</p>
                          </div>
                          <div className="p-2.5 bg-slate-50/70 border border-slate-100 rounded-xl">
                            <span className="text-[9px] text-slate-400 font-bold block">Товщина вій</span>
                            <p className="font-bold text-slate-800 font-mono">{client.lashCard.thickness}</p>
                          </div>
                          <div className="p-2.5 bg-slate-50/70 border border-slate-100 rounded-xl">
                            <span className="text-[9px] text-slate-400 font-bold block">Ефект ескізу</span>
                            <p className="font-bold text-[#D4A373]">{client.lashCard.effect}</p>
                          </div>
                          <div className="p-2.5 bg-slate-50/70 border border-slate-100 rounded-xl">
                            <span className="text-[9px] text-slate-400 font-bold block">Розкладка довжин</span>
                            <p className="font-bold text-slate-800 font-mono">{client.lashCard.lengths}</p>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Booking notes optionally shown */}
                    {app.notes && (
                      <div className="space-y-1 pt-1">
                        <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wide block">Особливі побажання / Нотатка</span>
                        <div className="bg-amber-50/30 p-3 border border-amber-100/50 rounded-xl text-xs text-slate-700 font-sans flex gap-2">
                          <FileText size={15} className="text-[#D4A373] shrink-0 mt-0.5" />
                          <p className="font-medium whitespace-pre-wrap">{app.notes}</p>
                        </div>
                      </div>
                    )}

                  </div>

                  {/* Actions buttons layout footer */}
                  <div className="p-4 sm:p-5 bg-slate-50 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-center justify-between w-full sm:w-auto">
                      <button
                        onClick={() => {
                          setExpandedAppId(null);
                          onDeleteAppointment(app.id);
                        }}
                        className="p-2.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 border border-slate-200 hover:border-rose-100 rounded-xl cursor-pointer transition-colors"
                        title="Вилучити візит повністю"
                      >
                        <Trash2 size={14} />
                      </button>
                      <span className="sm:hidden text-[10px] text-slate-400 font-bold uppercase tracking-wider">Керування записом</span>
                    </div>

                    <div className="grid grid-cols-3 sm:flex items-center gap-1.5 flex-1 sm:justify-end">
                      {app.status === 'planned' && (
                        <>
                          <button
                            onClick={() => {
                              setExpandedAppId(null);
                              openEditBookingModal(app);
                            }}
                            className="px-2 py-2 sm:px-3 bg-white hover:bg-slate-50 border border-slate-200 text-slate-705 font-bold text-[10px] sm:text-xs rounded-xl flex items-center justify-center gap-1 cursor-pointer transition-all"
                          >
                            <Edit2 size={11} className="text-slate-500" />
                            <span>Редагувати</span>
                          </button>

                          <button
                            onClick={() => {
                              onUpdateAppointmentStatus(app.id, 'cancelled');
                              setExpandedAppId(null);
                            }}
                            className="px-2 py-2 sm:px-3 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-100 font-semibold text-[10px] sm:text-xs rounded-xl cursor-pointer transition-all text-center"
                          >
                            Скасувати
                          </button>

                          <button
                            onClick={() => {
                              onUpdateAppointmentStatus(app.id, 'completed');
                              setExpandedAppId(null);
                            }}
                            className="px-2 py-2 sm:px-3.5 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-[10px] sm:text-xs rounded-xl flex items-center justify-center gap-1 cursor-pointer shadow-3xs active:scale-95 transition-all text-center"
                          >
                            <Check size={12} />
                            <span>Виконано</span>
                          </button>
                        </>
                      )}

                      {app.status !== 'planned' && (
                        <div>
                          {app.status === 'completed' ? (
                            <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-full flex items-center gap-1 select-none">
                              <Check size={12} />
                              Процедура успішна
                            </span>
                          ) : (
                            <span className="text-[11px] font-bold text-slate-500 bg-slate-200/60 border border-slate-300/40 px-3 py-1.5 rounded-full select-none">
                              Анульовано
                            </span>
                          )}
                        </div>
                      )}
                    </div>

                  </div>

                </motion.div>
              </div>
            );
          })()}
        </AnimatePresence>

      </div>

      {/* 3. Booking & Rescheduling dialog model backdrop */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 bg-[#2D3436]/60 backdrop-blur-xs flex items-center justify-center p-4">
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white w-full max-w-xl rounded-2xl shadow-xl overflow-hidden max-h-[calc(100vh-2rem)] flex flex-col"
            >
              {/* Modal header (Dynamic booking title based on creation or edit mode) */}
              <div className="bg-[#D4A373] text-white p-5 flex justify-between items-center">
                <h3 className="text-md font-bold flex items-center gap-2">
                  <Calendar size={18} />
                  {editingAppointment ? 'Редагування запису' : 'Новий запис на процедуру'}
                </h3>
                <button 
                  onClick={() => setIsModalOpen(false)}
                  className="text-white hover:text-slate-200 text-lg font-bold p-1 select-none cursor-pointer"
                >
                  <X size={20} />
                </button>
              </div>

              <form onSubmit={handleBookAppointment} className="p-6 space-y-4 flex-1 overflow-y-auto">
                
                {/* Client Selector Row */}
                <div className="space-y-1.5">
                  <div className="flex justify-between items-center flex-wrap gap-1">
                    <label className="text-[11px] font-bold text-slate-700 tracking-wide uppercase">1. Вибір клієнта *</label>
                    <button
                      type="button"
                      onClick={() => setIsQuickClientOpen(!isQuickClientOpen)}
                      className="text-xs text-[#D4A373] font-bold hover:underline flex items-center gap-1 select-none cursor-pointer"
                    >
                      <UserPlus size={12} />
                      Додати нового клієнта
                    </button>
                  </div>

                  {/* Quick insert client small accordion */}
                  <AnimatePresence>
                    {isQuickClientOpen && (
                      <motion.div 
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="p-3 bg-amber-50/50 border border-[#E9ECEF] rounded-xl space-y-3 overflow-hidden"
                      >
                        <span className="text-xs font-bold text-[#D4A373]">Експрес-реєстрація клієнта:</span>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          <input 
                            type="text" 
                            placeholder="Прізвище та ім'я" 
                            value={newClientName}
                            onChange={(e) => setNewClientName(e.target.value)}
                            className="text-xs p-2.5 bg-white border border-slate-200 rounded-lg w-full outline-[#D4A373]"
                          />
                          <input 
                            type="text" 
                            placeholder="Телефон (+380...)" 
                            value={newClientPhone}
                            onChange={(e) => setNewClientPhone(e.target.value)}
                            className="text-xs p-2.5 bg-white border border-slate-200 rounded-lg w-full outline-[#D4A373]"
                          />
                        </div>
                        <button
                          type="button"
                          onClick={handleQuickClientSubmit}
                          className="w-full bg-[#D4A373] hover:bg-[#C19262] text-white font-bold p-2 text-xs rounded-lg transition-colors select-none cursor-pointer"
                        >
                          Створити профіль клієнта
                        </button>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Dropdown with filter search */}
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                      <Search size={14} />
                    </div>
                    <input 
                      type="text"
                      placeholder="Введіть ім'я або телефон клієнта для швидкого пошуку"
                      value={clientSearch}
                      onChange={(e) => setClientSearch(e.target.value)}
                      className="text-xs w-full pl-9 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-[#D4A373]"
                    />
                  </div>

                  <select 
                    required
                    value={selectedClientId} 
                    onChange={(e) => setSelectedClientId(e.target.value)}
                    className="text-xs w-full p-2.5 border border-slate-200 rounded-xl outline-[#D4A373] bg-white font-medium"
                  >
                    <option value="">-- Оберіть клієнта зі списку ({filteredClients.length} знайдено) --</option>
                    {filteredClients.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name} ({c.phone})
                      </option>
                    ))}
                  </select>
                </div>

                {/* Service Selector Row */}
                <div className="space-y-1.5">
                  <label className="text-[11px] font-bold text-slate-700 tracking-wide uppercase">2. Послуга / Процедура *</label>
                  <select
                    required
                    value={selectedServiceId}
                    onChange={(e) => handleServiceChange(e.target.value)}
                    className="text-xs w-full p-2.5 border border-slate-200 rounded-xl outline-[#D4A373] bg-white"
                  >
                    <option value="">-- Оберіть послугу з каталогу --</option>
                    {services.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name} ({s.duration} хв | {s.price} ₴)
                      </option>
                    ))}
                  </select>
                </div>

                {/* Duration + Price Row */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-700 tracking-wide uppercase">Тривалість (хв)</label>
                    <input 
                      type="number" 
                      value={formDuration} 
                      onChange={(e) => setFormDuration(Number(e.target.value))}
                      className="text-xs w-full p-2 bg-slate-50 border border-slate-200 rounded-xl outline-[#D4A373] font-mono"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-700 tracking-wide uppercase">Вартість (₴)</label>
                    <input 
                      type="number" 
                      value={formPrice} 
                      onChange={(e) => setFormPrice(Number(e.target.value))}
                      className="text-xs w-full p-2 bg-slate-50 border border-slate-200 rounded-xl outline-[#D4A373] font-mono font-bold text-[#D4A373]"
                    />
                  </div>
                </div>

                {/* Date + Time slot */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-700 tracking-wide uppercase">Дата *</label>
                    <input 
                      type="date" 
                      required
                      value={formDate} 
                      onChange={(e) => setFormDate(e.target.value)}
                      className="text-xs w-full p-2 bg-slate-50 border border-slate-200 rounded-xl outline-[#D4A373]"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-700 tracking-wide uppercase">Час *</label>
                    <input 
                      type="time" 
                      required
                      value={formTime} 
                      onChange={(e) => setFormTime(e.target.value)}
                      className="text-xs w-full p-2 bg-slate-50 border border-slate-200 rounded-xl outline-[#D4A373] font-mono"
                    />
                  </div>
                </div>

                {/* Conflict Warning */}
                {doubleBookingConflict && (
                  <div className="p-3 bg-red-50 border border-red-200 text-red-800 text-xs rounded-xl flex items-start gap-2">
                    <AlertTriangle className="text-red-500 mt-0.5 shrink-0" size={16} />
                    <div className="space-y-0.5">
                      <span className="font-bold">Увага: Конфлікт розкладу!</span>
                      <p className="text-slate-600">В цей проміжок часу у вас вже запланована інша процедура. Майстер не може проводити декілька процедур одночасно!</p>
                    </div>
                  </div>
                )}

                {/* Appointment notes */}
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-700 tracking-wide uppercase">Примітки до запису</label>
                  <textarea 
                    value={formNotes} 
                    onChange={(e) => setFormNotes(e.target.value)}
                    placeholder="Приклад: тільки паперовий скотч, кава з вівсяним молоком, хоче лисячий ефект..."
                    className="text-xs w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl h-20 outline-[#D4A373] resize-none font-sans"
                  />
                </div>

                <div className="flex flex-col-reverse sm:flex-row justify-end gap-2 pt-2 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="w-full sm:w-auto px-4 py-2.5 sm:py-2 text-xs font-semibold bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors cursor-pointer select-none"
                  >
                    Скасувати
                  </button>
                  <button
                    type="submit"
                    className="w-full sm:w-auto px-5 py-2.5 sm:py-2 text-xs font-bold bg-[#D4A373] hover:bg-[#C19262] text-white rounded-xl shadow-xs transition-colors cursor-pointer select-none"
                  >
                    {editingAppointment ? 'Зберегти зміни' : 'Записати клієнта'}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
