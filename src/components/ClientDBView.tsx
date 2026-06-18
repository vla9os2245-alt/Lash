import React, { useState, useMemo, useEffect } from 'react';
import { Client, Appointment, Service, LashCurl, LashThickness, LashEffect } from '../types';
import { 
  Users, 
  Search, 
  Plus, 
  Phone, 
  ChevronDown, 
  ChevronUp, 
  FileSpreadsheet, 
  Edit3, 
  AlertTriangle, 
  Clock, 
  Heart,
  X
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface ClientDBViewProps {
  clients: Client[];
  appointments: Appointment[];
  services: Service[];
  onAddClient: (client: Omit<Client, 'id' | 'createdAt'>) => string;
  onUpdateClient: (updated: Client) => void;
}

export default function ClientDBView({
  clients,
  appointments,
  services,
  onAddClient,
  onUpdateClient
}: ClientDBViewProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [expandedClientId, setExpandedClientId] = useState<string | null>(null);

  // Add/Edit Client form modals state
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingClient, setEditingClient] = useState<Client | null>(null);

  // Lock body scroll when Client form modal is active
  useEffect(() => {
    if (isFormOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isFormOpen]);

  // Form states
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [messenger, setMessenger] = useState('');
  const [allergies, setAllergies] = useState('');
  const [notes, setNotes] = useState('');

  // Lash card configurations
  const [curl, setCurl] = useState<LashCurl>('D');
  const [thickness, setThickness] = useState<LashThickness>('0.07');
  const [lengths, setLengths] = useState('8-13 мм');
  const [effect, setEffect] = useState<LashEffect>('Лисячий (Fox)');
  const [glueBrand, setGlueBrand] = useState('Enigma Cosmos');
  const [lashNotes, setLashNotes] = useState('');

  const curlList: LashCurl[] = ['C', 'CC', 'D', 'L', 'M', 'B', 'LC', 'LD'];
  const thicknessList: LashThickness[] = ['0.05', '0.07', '0.085', '0.10', '0.12', '0.15', '0.20'];
  const effectList: LashEffect[] = [
    'Лисячий (Fox)', 
    'Ляльковий (Doll)', 
    'Білячий (Squirrel)', 
    'Натуральний (Natural)', 
    'Розріджений (Kim)', 
    'Мокрий (Wet)'
  ];

  // Search filter
  const filteredClients = useMemo(() => {
    if (!searchTerm) return clients;
    const lower = searchTerm.toLowerCase();
    return clients.filter(c => 
      c.name.toLowerCase().includes(lower) || 
      c.phone.includes(lower) ||
      (c.messenger && c.messenger.toLowerCase().includes(lower)) ||
      (c.lashCard.effect && c.lashCard.effect.toLowerCase().includes(lower)) ||
      (c.lashCard.curl && c.lashCard.curl.toLowerCase().includes(lower))
    );
  }, [clients, searchTerm]);

  const openAddModal = () => {
    setEditingClient(null);
    setName('');
    setPhone('');
    setMessenger('');
    setAllergies('');
    setNotes('');
    setCurl('D');
    setThickness('0.07');
    setLengths('8-13 мм');
    setEffect('Лисячий (Fox)');
    setGlueBrand('Enigma Cosmos');
    setLashNotes('');
    setIsFormOpen(true);
  };

  const openEditModal = (client: Client, e: React.MouseEvent) => {
    e.stopPropagation(); // Avoid expanding card accordion when clicking edit
    setEditingClient(client);
    setName(client.name);
    setPhone(client.phone);
    setMessenger(client.messenger || '');
    setAllergies(client.allergies || '');
    setNotes(client.notes || '');
    setCurl(client.lashCard.curl);
    setThickness(client.lashCard.thickness);
    setLengths(client.lashCard.lengths);
    setEffect(client.lashCard.effect);
    setGlueBrand(client.lashCard.glueBrand || 'Enigma Cosmos');
    setLashNotes(client.lashCard.notes || '');
    setIsFormOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !phone) {
      alert('Ім’я та телефон обов’язкові!');
      return;
    }

    const lashCard = {
      curl,
      thickness,
      lengths,
      effect,
      glueBrand,
      notes: lashNotes
    };

    if (editingClient) {
      onUpdateClient({
        ...editingClient,
        name,
        phone,
        messenger: messenger || undefined,
        allergies: allergies || undefined,
        notes: notes || undefined,
        lashCard
      });
    } else {
      onAddClient({
        name,
        phone,
        messenger: messenger || undefined,
        allergies: allergies || undefined,
        notes: notes || undefined,
        lashCard
      });
    }
    setIsFormOpen(false);
  };

  // Compute stats per client: visit count, total revenue, history
  const getClientStats = (clientId: string) => {
    const historical = appointments.filter(a => a.clientId === clientId);
    const completed = historical.filter(a => a.status === 'completed');
    const totalSpent = completed.reduce((acc, x) => acc + x.price, 0);
    const lastSession = completed.length > 0 
      ? completed.sort((a, b) => b.date.localeCompare(a.date))[0]
      : null;

    return {
      totalVisits: historical.length,
      completedVisits: completed.length,
      totalSpent,
      lastSessionDate: lastSession ? lastSession.date : 'Немає візитів',
      lastSessionNotes: lastSession ? lastSession.notes : ''
    };
  };

  const getServiceName = (serviceId: string) => {
    const service = services.find(s => s.id === serviceId);
    return service ? service.name : 'Послуга';
  };

  return (
    <div id="client-db-container" className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between md:items-center gap-4">
        {/* Search Input Bar */}
        <div className="relative flex-1 w-full">
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
            <Search size={16} />
          </div>
          <input 
            type="text" 
            placeholder="Швидкий пошук за ім'ям, номером телефону, ефектом або вигином..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="text-sm w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl outline-[#D4A373] shadow-3xs"
          />
        </div>

        <button
          onClick={openAddModal}
          className="flex items-center justify-center gap-2 px-5 py-2.5 bg-[#D4A373] hover:bg-[#C19262] active:scale-95 text-white rounded-xl text-xs font-semibold hover:shadow-sm transition-all select-none shadow-xs cursor-pointer w-full md:w-auto text-center"
        >
          <Plus size={16} />
          Додати клієнта до бази
        </button>
      </div>

      {/* Main clients list accordion */}
      {filteredClients.length === 0 ? (
        <div className="py-16 text-center text-slate-400 space-y-2 bg-white border border-slate-100 rounded-2xl">
          <Users size={40} className="mx-auto text-slate-300" />
          <p className="text-sm font-semibold text-slate-700">Клієнтів не знайдено</p>
          <p className="text-xs text-slate-400">Спробуйте змінити запит або додайте у список вашого першого клієнта.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredClients.map((client) => {
            const isExpanded = expandedClientId === client.id;
            const stats = getClientStats(client.id);
            const clientAppointments = appointments.filter(a => a.clientId === client.id)
              .sort((a, b) => b.date.localeCompare(a.date) || b.time.localeCompare(a.time));

            return (
              <div 
                key={client.id}
                className={`bg-white rounded-2xl border transition-all overflow-hidden ${isExpanded ? 'border-[#D4A373] ring-2 ring-[#D4A373]/5' : 'border-slate-100 shadow-2xs hover:border-[#D4A373]'}`}
              >
                {/* Header overview box */}
                <div 
                  onClick={() => setExpandedClientId(isExpanded ? null : client.id)}
                  className="p-5 flex flex-col sm:flex-row justify-between sm:items-center gap-3 cursor-pointer select-none"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <h3 className="text-sm font-bold text-slate-800">{client.name}</h3>
                      {client.allergies && (
                        <span className="text-[10px] bg-red-50 text-red-600 px-2 py-0.5 rounded-sm font-bold flex items-center gap-1 border border-red-100/50 animate-pulse shrink-0">
                          <AlertTriangle size={10} />
                          Алергік!
                        </span>
                      )}
                    </div>
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500 font-medium">
                      <span className="flex items-center gap-1">
                        <Phone size={12} className="text-slate-400" />
                        {client.phone}
                      </span>
                      {client.messenger && (
                        <span className="text-[#D4A373] hover:underline font-semibold font-mono">
                          {client.messenger}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Lash tags Summary row shortcut */}
                  <div className="flex items-center justify-between sm:justify-end gap-3 w-full sm:w-auto">
                    <div className="flex items-center gap-2">
                      <span className="text-[11px] font-bold text-slate-500 bg-slate-100 px-2.5 py-1 rounded-lg font-mono">
                        вигин: {client.lashCard.curl}
                      </span>
                      <span className="text-[11px] font-semibold text-[#D4A373] bg-amber-50 border border-amber-100 px-2.5 py-1 rounded-lg">
                        {client.lashCard.effect.split(' ')[0]}
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5 pl-2 border-l border-slate-100">
                      <button 
                        onClick={(e) => openEditModal(client, e)}
                        className="p-1.5 hover:bg-slate-100 text-slate-500 hover:text-[#D4A373] rounded-lg transition-colors cursor-pointer"
                        title="Редагувати картку"
                      >
                        <Edit3 size={15} />
                      </button>
                      {isExpanded ? <ChevronUp size={16} className="text-slate-400" /> : <ChevronDown size={16} className="text-slate-400" />}
                    </div>
                  </div>
                </div>

                {/* Expanded Details Panel */}
                <AnimatePresence>
                  {isExpanded && (
                    <motion.div
                      initial={{ height: 0 }}
                      animate={{ height: 'auto' }}
                      exit={{ height: 0 }}
                      className="border-t border-slate-100 bg-slate-50/40 overflow-hidden text-xs"
                    >
                      <div className="p-4 sm:p-6 grid grid-cols-1 md:grid-cols-3 gap-6">
                        
                        {/* Area 1: Lash Card Configuration Specification */}
                        <div className="bg-white p-5 rounded-2xl border border-slate-150/70 space-y-3.5">
                          <h4 className="font-bold text-slate-900 border-b border-rose-100 pb-1.5 flex items-center gap-1 text-xs uppercase tracking-wide text-amber-800">
                            <Heart size={14} className="text-[#D4A373]" />
                            Lash-Картка параметрів
                          </h4>
                          <div className="space-y-2.5">
                            <div className="grid grid-cols-2 gap-2 text-[11px]">
                              <div>
                                <span className="text-slate-400 block font-medium">Вигин:</span>
                                <span className="font-bold text-slate-800 text-sm font-mono">{client.lashCard.curl}</span>
                              </div>
                              <div>
                                <span className="text-slate-400 block font-medium">Товщина:</span>
                                <span className="font-bold text-slate-800 text-sm font-mono">{client.lashCard.thickness} мм</span>
                              </div>
                            </div>

                            <div>
                              <span className="text-slate-400 block text-[11px] font-medium">Ряди довжин / Розмітка:</span>
                              <span className="font-bold text-slate-800 font-mono text-xs">{client.lashCard.lengths}</span>
                            </div>

                            <div>
                              <span className="text-slate-400 block text-[11px] font-medium">Стиль / Ефект наращування:</span>
                              <span className="font-bold text-[#D4A373]">{client.lashCard.effect}</span>
                            </div>

                            {client.lashCard.glueBrand && (
                              <div>
                                <span className="text-slate-400 block text-[11px] font-medium">За сумісністю клей:</span>
                                <span className="font-semibold text-slate-700 font-mono text-[11px]">{client.lashCard.glueBrand}</span>
                              </div>
                            )}

                            {client.lashCard.notes && (
                              <div className="bg-amber-50/30 p-2.5 border border-amber-100/45 rounded-lg text-slate-600">
                                <span className="font-bold text-[9px] text-[#A87A4F] uppercase block tracking-wider">Схема / Особливості:</span>
                                <p className="mt-0.5 leading-relaxed font-sans">{client.lashCard.notes}</p>
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Area 2: Main statistics for that client */}
                        <div className="bg-white p-5 rounded-2xl border border-slate-150/70 space-y-4">
                          <h4 className="font-bold text-slate-900 border-b border-slate-100 pb-1.5 flex items-center gap-1 text-xs uppercase tracking-wide text-slate-750">
                            <FileSpreadsheet size={14} className="text-[#D4A373]" />
                            Статистика сеансів
                          </h4>
                          <div className="grid grid-cols-2 gap-3">
                            <div className="bg-slate-50 p-2.5 rounded-xl text-center border border-slate-100">
                              <span className="text-[10px] text-slate-400 uppercase font-bold block">Візитів всього</span>
                              <span className="font-bold text-slate-800 text-lg font-mono block mt-1">{stats.totalVisits}</span>
                            </div>
                            <div className="bg-emerald-50/30 p-2.5 rounded-xl text-center border border-emerald-100/30">
                              <span className="text-[10px] text-emerald-600 uppercase font-bold block">Виконано</span>
                              <span className="font-bold text-emerald-700 text-lg font-mono block mt-1">{stats.completedVisits}</span>
                            </div>
                          </div>

                          <div className="space-y-2">
                            <div className="flex justify-between items-center text-slate-600 text-[11px]">
                              <span>Сплачено разом:</span>
                              <span className="font-bold text-slate-800 font-mono text-sm">{stats.totalSpent} ₴</span>
                            </div>
                            <div className="flex justify-between items-center text-slate-600 text-[11px]">
                              <span>Останній візит:</span>
                              <span className="font-semibold text-[#D4A373] font-mono">{stats.lastSessionDate}</span>
                            </div>
                            {client.allergies && (
                              <div className="p-2.5 bg-red-50 border border-red-100 rounded-xl space-y-1 text-red-800">
                                <span className="font-bold text-[9px] flex items-center gap-1 uppercase tracking-wider">
                                  <AlertTriangle size={12} />
                                  АЛЕРГІЇ / ЗАСТЕРЕЖЕННЯ:
                                </span>
                                <p className="text-[10px] leading-relaxed font-sans font-medium">{client.allergies}</p>
                              </div>
                            )}
                            {client.notes && (
                              <div className="p-2.5 bg-amber-50/30 border border-amber-100 rounded-xl">
                                <span className="font-bold text-[9px] text-amber-700 block uppercase tracking-wider">Коментар майстра:</span>
                                <p className="text-[10px] text-slate-655 leading-relaxed font-sans mt-0.5">{client.notes}</p>
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Area 3: Visual mini-list of visit history */}
                        <div className="bg-white p-5 rounded-2xl border border-slate-150/70 space-y-3 flex flex-col justify-between">
                          <h4 className="font-bold text-slate-900 border-b border-slate-100 pb-1.5 flex items-center gap-1 text-xs uppercase tracking-wide text-slate-750">
                            <Clock size={14} className="text-[#D4A373]" />
                            Історія візитів
                          </h4>

                          {clientAppointments.length === 0 ? (
                            <div className="py-8 text-center text-slate-400">
                              Історія відвідувань порожня
                            </div>
                          ) : (
                            <div className="space-y-2 max-h-[160px] overflow-y-auto pr-1">
                              {clientAppointments.map((app) => (
                                <div key={app.id} className="flex justify-between items-start gap-2 p-2 bg-slate-50 border border-slate-100 rounded-lg">
                                  <div className="space-y-0.5">
                                    <span className="text-[9px] font-mono font-bold text-slate-500 block">{app.date} • {app.time}</span>
                                    <span className="font-semibold text-slate-705 block line-clamp-1">{getServiceName(app.serviceId)}</span>
                                  </div>
                                  <div className="text-right">
                                    <span className="font-mono font-bold text-slate-800 block text-[10px]">{app.price} ₴</span>
                                    {app.status === 'completed' ? (
                                      <span className="text-[9px] font-semibold text-emerald-600 block">Виконано</span>
                                    ) : app.status === 'cancelled' ? (
                                      <span className="text-[9px] text-red-500 block">Скасовано</span>
                                    ) : (
                                      <span className="text-[9px] text-[#D4A373] font-semibold block">В плані</span>
                                    )}
                                  </div>
                                </div>
                              ))}
                            </div>
                          )}

                          <p className="text-[10px] text-slate-400 italic font-medium text-center pt-2">
                            Профіль створено: {client.createdAt || 'Невідомо'}
                          </p>
                        </div>

                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      )}

      {/* 4. Add/Edit Client Dialog Modal Backdrop */}
      <AnimatePresence>
        {isFormOpen && (
          <div className="fixed inset-0 z-50 bg-[#2D3436]/60 backdrop-blur-xs flex items-center justify-center p-4">
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white w-full max-w-2xl rounded-2xl shadow-xl overflow-hidden max-h-[calc(100vh-2rem)] flex flex-col"
            >
              <div className="bg-[#D4A373] text-white p-5 flex justify-between items-center">
                <h3 className="text-md font-bold flex items-center gap-2">
                  <Users size={18} />
                  {editingClient ? 'Редагувати картку клієнта' : 'Створити профіль нового клієнта'}
                </h3>
                <button 
                  onClick={() => setIsFormOpen(false)}
                  className="text-white hover:text-slate-200 p-1 cursor-pointer"
                >
                  <X size={20} />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="p-6 space-y-4 flex-1 overflow-y-auto">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  
                  {/* Left block form client details */}
                  <div className="space-y-3.5">
                    <h4 className="text-xs font-bold text-[#D4A373] border-b border-[#E9ECEF] pb-1 flex items-center gap-1.5 tracking-wider uppercase">
                      Особисті дані
                    </h4>

                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-700 tracking-wide uppercase">Прізвище та ім'я *</label>
                      <input 
                        type="text" 
                        required
                        placeholder="Катерина Морозова" 
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-xl w-full outline-[#D4A373] font-medium"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-700 tracking-wide uppercase">Телефон *</label>
                      <input 
                        type="tel" 
                        required
                        placeholder="+380 (50) 123-45-67" 
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        className="text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-xl w-full outline-[#D4A373] font-mono"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-700 tracking-wide uppercase">Telegram / Нік соціалки</label>
                      <input 
                        type="text" 
                        placeholder="@katya_moroz" 
                        value={messenger}
                        onChange={(e) => setMessenger(e.target.value)}
                        className="text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-xl w-full outline-[#D4A373] font-mono"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-red-650 tracking-wide uppercase text-red-500">Алергії / Застереження</label>
                      <textarea 
                        value={allergies}
                        onChange={(e) => setAllergies(e.target.value)}
                        placeholder="Чутливість до випарів, алергія на колагенові патчі і т.д."
                        className="text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-xl w-full h-16 outline-[#D4A373] resize-none"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-700 tracking-wide uppercase">Особисті нотатки (чай, вівсяне молоко і т.д.)</label>
                      <textarea 
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        placeholder="Любить розмовляти під час процедури чи цінує тишу..."
                        className="text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-xl w-full h-16 outline-[#D4A373] resize-none font-sans"
                      />
                    </div>
                  </div>

                  {/* Right block: Lash card configurations */}
                  <div className="space-y-3.5 bg-amber-50/20 p-4 border border-amber-200/40 rounded-2xl">
                    <h4 className="text-xs font-bold text-[#D4A373] border-b border-[#E9ECEF] pb-1 flex items-center gap-1.5 tracking-wider uppercase">
                      Lash-Карта вій
                    </h4>

                    {/* Curl + Thickness select boxes */}
                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-700 tracking-wide uppercase">Вигин</label>
                        <select 
                          value={curl} 
                          onChange={(e) => setCurl(e.target.value as LashCurl)}
                          className="text-xs p-2 bg-white border border-slate-200 rounded-xl w-full outline-[#D4A373] font-bold"
                        >
                          {curlList.map(c => <option key={c} value={c}>Вигин {c}</option>)}
                        </select>
                      </div>

                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-700 tracking-wide uppercase">Толщина (мм)</label>
                        <select 
                          value={thickness} 
                          onChange={(e) => setThickness(e.target.value as LashThickness)}
                          className="text-xs p-2 bg-white border border-slate-200 rounded-xl w-full outline-[#D4A373] font-bold"
                        >
                          {thicknessList.map(t => <option key={t} value={t}>{t} мм</option>)}
                        </select>
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-700 tracking-wide uppercase">Ефект моделювання *</label>
                      <select 
                        value={effect} 
                        onChange={(e) => setEffect(e.target.value as LashEffect)}
                        className="text-xs p-2.5 bg-white border border-slate-200 rounded-xl w-full outline-[#D4A373] font-bold text-[#D4A373]"
                      >
                        {effectList.map(eff => <option key={eff} value={eff}>{eff}</option>)}
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-700 tracking-wide uppercase">Ряди довжин (схема)</label>
                      <input 
                        type="text" 
                        placeholder="Наприклад: 8-13 мм або 8-9-10-11-12" 
                        value={lengths}
                        onChange={(e) => setLengths(e.target.value)}
                        className="text-xs p-2.5 bg-white border border-slate-200 rounded-xl w-full outline-[#D4A373] font-mono"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-700 tracking-wide uppercase">Бренд улюбленого клею</label>
                      <input 
                        type="text" 
                        placeholder="Barbara, Enigma Cosmos і т.д." 
                        value={glueBrand}
                        onChange={(e) => setGlueBrand(e.target.value)}
                        className="text-xs p-2.5 bg-white border border-slate-200 rounded-xl w-full outline-[#D4A373] font-semibold text-slate-750"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-700 tracking-wide uppercase">Специфіка або схема ефекту</label>
                      <textarea 
                        value={lashNotes}
                        onChange={(e) => setLashNotes(e.target.value)}
                        placeholder="Плавний перехід, збільшення на вигинах, особливості розтушовування пучків..."
                        className="text-xs p-2 bg-white border border-slate-200 rounded-xl w-full h-16 outline-[#D4A373] resize-none"
                      />
                    </div>
                  </div>

                </div>

                <div className="flex flex-col-reverse sm:flex-row justify-end gap-2 pt-4 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setIsFormOpen(false)}
                    className="w-full sm:w-auto px-4 py-2.5 sm:py-2 text-xs font-semibold bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors cursor-pointer select-none"
                  >
                    Скасувати
                  </button>
                  <button
                    type="submit"
                    className="w-full sm:w-auto px-5 py-2.5 sm:py-2 text-xs font-bold bg-[#D4A373] hover:bg-[#C19262] text-white rounded-xl shadow-xs transition-colors cursor-pointer select-none"
                  >
                    Зберегти картку клієнта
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
