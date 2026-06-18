import React, { useState, useEffect } from 'react';
import { Client, Service, Appointment, InventoryItem } from './types';
import { 
  INITIAL_CLIENTS, 
  INITIAL_SERVICES, 
  INITIAL_INVENTORY, 
  INITIAL_APPOINTMENTS 
} from './data/mockData';
import DashboardView from './components/DashboardView';
import CalendarView from './components/CalendarView';
import ClientDBView from './components/ClientDBView';
import InventoryView from './components/InventoryView';
import ServicesView from './components/ServicesView';
import { 
  LayoutDashboard, 
  Calendar, 
  Users, 
  Package, 
  TrendingUp, 
  Download, 
  Upload, 
  RefreshCw,
  Heart,
  ChevronDown,
  Smartphone,
  X
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function App() {
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false);
  const [isPwaInstructionOpen, setIsPwaInstructionOpen] = useState(false);

  // Load state from local storage or fallback to mock data
  const [clients, setClients] = useState<Client[]>(() => {
    const data = localStorage.getItem('lash_clients');
    return data ? JSON.parse(data) : INITIAL_CLIENTS;
  });

  const [services, setServices] = useState<Service[]>(() => {
    const data = localStorage.getItem('lash_services');
    return data ? JSON.parse(data) : INITIAL_SERVICES;
  });

  const [inventory, setInventory] = useState<InventoryItem[]>(() => {
    const data = localStorage.getItem('lash_inventory');
    return data ? JSON.parse(data) : INITIAL_INVENTORY;
  });

  const [appointments, setAppointments] = useState<Appointment[]>(() => {
    const data = localStorage.getItem('lash_appointments');
    return data ? JSON.parse(data) : INITIAL_APPOINTMENTS;
  });

  // Success message alert indicator
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Custom Confirmation Dialog State
  const [confirmModal, setConfirmModal] = useState<{
    isOpen: boolean;
    title: string;
    description: string;
    onConfirm: () => void;
  }>({
    isOpen: false,
    title: '',
    description: '',
    onConfirm: () => {}
  });

  const requestConfirm = (title: string, description: string, onConfirm: () => void) => {
    setConfirmModal({
      isOpen: true,
      title,
      description,
      onConfirm: () => {
        onConfirm();
        setConfirmModal(prev => ({ ...prev, isOpen: false }));
      }
    });
  };

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 4000);
  };

  // Sync to local storage
  useEffect(() => {
    localStorage.setItem('lash_clients', JSON.stringify(clients));
  }, [clients]);

  useEffect(() => {
    localStorage.setItem('lash_services', JSON.stringify(services));
  }, [services]);

  useEffect(() => {
    localStorage.setItem('lash_inventory', JSON.stringify(inventory));
  }, [inventory]);

  useEffect(() => {
    localStorage.setItem('lash_appointments', JSON.stringify(appointments));
  }, [appointments]);

  // Lock body scroll when a root-level modal is open
  useEffect(() => {
    if (confirmModal.isOpen || isPwaInstructionOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [confirmModal.isOpen, isPwaInstructionOpen]);

  // Appointment operations
  const handleAddAppointment = (newApp: Omit<Appointment, 'id'>) => {
    const id = `a-${Date.now()}`;
    setAppointments(prev => [...prev, { id, ...newApp }]);
    showToast('Запис на процедуру успішно додано в календар! 📆');
  };

  const handleUpdateAppointment = (updatedApp: Appointment) => {
    setAppointments(prev => prev.map(app => app.id === updatedApp.id ? updatedApp : app));
    showToast('Запис успішно оновлено! 📆✨');
  };

  const handleDeleteAppointment = (id: string) => {
    requestConfirm(
      'Вилучити запис?',
      'Ця дія назавжди видалить обраний запис із вашого календаря.',
      () => {
        setAppointments(prev => prev.filter(a => a.id !== id));
        showToast('Запис видалено.');
      }
    );
  };

  const handleUpdateAppointmentStatus = (id: string, status: 'completed' | 'cancelled') => {
    setAppointments(prev => prev.map(app => {
      if (app.id !== id) return app;

      // Only deduct ingredients on completion if it wasn't already deducted
      if (status === 'completed' && !app.materialsDeducted) {
        const service = services.find(s => s.id === app.serviceId);
        if (service && service.materialsRequired) {
          setInventory(currentInventory => currentInventory.map(invItem => {
            const ingredient = service.materialsRequired?.find(m => m.inventoryId === invItem.id);
            if (ingredient) {
              return {
                ...invItem,
                quantity: Math.max(0, Number((invItem.quantity - ingredient.quantity).toFixed(2)))
              };
            }
            return invItem;
          }));
        }
        showToast('Процедуру виконано! Матеріали автоматично списано зі складу. 📦✔️');
        return { ...app, status, materialsDeducted: true };
      }

      if (status === 'cancelled') {
        showToast('Запис скасовано.');
      }

      return { ...app, status };
    }));
  };

  // Client operations
  const handleAddClient = (newClient: Omit<Client, 'id' | 'createdAt'>): string => {
    const id = `c-${Date.now()}`;
    const formattedDate = new Date().toISOString().split('T')[0];
    setClients(prev => [...prev, { id, ...newClient, createdAt: formattedDate }]);
    showToast('Профіль клієнта успішно збережено в базу! 🌸');
    return id;
  };

  const handleUpdateClient = (updatedClient: Client) => {
    setClients(prev => prev.map(c => c.id === updatedClient.id ? updatedClient : c));
    showToast('Картку клієнта оновлено. ✨');
  };

  // Inventory operations
  const handleUpdateInventoryQty = (id: string, amount: number) => {
    setInventory(prev => prev.map(item => {
      if (item.id === id) {
        return {
          ...item,
          quantity: Math.max(0, Number((item.quantity + amount).toFixed(2)))
        };
      }
      return item;
    }));
    showToast(`Запаси скориговано: ${amount > 0 ? '+' : ''}${amount}`);
  };

  const handleRestockItem = (id: string, amount: number) => {
    handleUpdateInventoryQty(id, amount);
  };

  const handleAddInventoryItem = (newItem: Omit<InventoryItem, 'id'>) => {
    const id = `i-${Date.now()}`;
    setInventory(prev => [...prev, { id, ...newItem }]);
    showToast('Матеріал додано на склад.');
  };

  const handleDeleteInventoryItem = (id: string) => {
    requestConfirm(
      'Вилучити матеріал?',
      'Ця дія назавжди видалить цей матеріал зі складу.',
      () => {
        setInventory(prev => prev.filter(i => i.id !== id));
        showToast('Матеріал успішно видалено зі складу.');
      }
    );
  };

  const handleUpdateInventoryDetails = (updatedItem: InventoryItem) => {
    setInventory(prev => prev.map(i => i.id === updatedItem.id ? updatedItem : i));
    showToast('Інформацію про матеріал збережено.');
  };

  // Service pricing operations
  const handleAddService = (newService: Omit<Service, 'id'>) => {
    const id = `s-${Date.now()}`;
    setServices(prev => [...prev, { id, ...newService }]);
    showToast('Нову процедуру додано до прайс-листа!');
  };

  const handleUpdateService = (updatedService: Service) => {
    setServices(prev => prev.map(s => s.id === updatedService.id ? updatedService : s));
    showToast('Параметри послуги змінено.');
  };

  const handleDeleteService = (id: string) => {
    requestConfirm(
      'Вилучити процедуру?',
      'Ця дія назавжди видалить цю процедуру з вашого прайс-листа.',
      () => {
        setServices(prev => prev.filter(s => s.id !== id));
        showToast('Послугу видалено з каталогу.');
      }
    );
  };

  // Backup Data Portability (Export database as standard JSON)
  const handleExportBackup = () => {
    const databaseDump = {
      clients,
      services,
      inventory,
      appointments,
      exportedAt: new Date().toISOString(),
      version: '1.0'
    };

    const dataString = JSON.stringify(databaseDump, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,' + encodeURIComponent(dataString);
    
    const exportFileDefaultName = `lash-studio-backup-${new Date().toISOString().split('T')[0]}.json`;
    
    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
    showToast('Резервну копію бази даних успішно завантажено! 🗄️📥');
  };

  // Backup Restore database import parsing logic
  const handleImportBackup = (event: React.ChangeEvent<HTMLInputElement>) => {
    const fileReader = new FileReader();
    const file = event.target.files?.[0];
    if (!file) return;

    fileReader.onload = (e) => {
      try {
        const parsed = JSON.parse(e.target?.result as string);
        if (parsed.clients && parsed.services && parsed.inventory && parsed.appointments) {
          setClients(parsed.clients);
          setServices(parsed.services);
          setInventory(parsed.inventory);
          setAppointments(parsed.appointments);
          showToast('Базу даних успішно відновлено з резервної копії! 📂📤');
        } else {
          alert('Файл некоректний. Відсутні ключові таблиці!');
        }
      } catch (err) {
        alert('Не вдалося розпарсити файл резервної копії!');
      }
    };
    fileReader.readAsText(file);
  };

  // Quick reset to initial mock data
  const handleResetToDefault = () => {
    requestConfirm(
      'Скинути всі дані?',
      'Це повністю видалить усі ваші поточні записи та відновить демонстраційну базу даних LashPro Studio.',
      () => {
        setClients(INITIAL_CLIENTS);
        setServices(INITIAL_SERVICES);
        setInventory(INITIAL_INVENTORY);
        setAppointments(INITIAL_APPOINTMENTS);
        showToast('Базу даних замінено демонстраційною структурою.');
      }
    );
  };

  return (
    <div id="app-root" className="min-h-screen bg-slate-50 text-slate-900 font-sans flex flex-col antialiased">
      
      {/* Toast popup */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div 
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 15 }}
            className="fixed bottom-5 right-5 z-50 bg-slate-900 text-white text-xs px-4 py-3 rounded-xl shadow-lg font-medium flex items-center gap-2 border border-slate-800"
          >
            <span className="h-2 w-2 rounded-full bg-rose-500 animate-pulse" />
            {toastMessage}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Custom Confirmation Dialog */}
      <AnimatePresence>
        {confirmModal.isOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-xs"
              onClick={() => setConfirmModal(prev => ({ ...prev, isOpen: false }))}
            />
            {/* Modal Box */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              className="relative w-full max-w-sm bg-white rounded-3xl p-6 shadow-2xl border border-slate-100 font-sans z-10 space-y-5 max-h-[calc(100vh-2rem)] overflow-y-auto"
            >
              <div className="space-y-2">
                <h3 className="text-sm font-extrabold text-slate-800 leading-tight">
                  {confirmModal.title}
                </h3>
                <p className="text-xs text-slate-500 font-medium leading-relaxed">
                  {confirmModal.description}
                </p>
              </div>
              <div className="flex gap-2.5">
                <button
                  onClick={() => setConfirmModal(prev => ({ ...prev, isOpen: false }))}
                  className="flex-1 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-705 font-bold rounded-xl text-xs cursor-pointer transition-colors"
                >
                  Скасувати
                </button>
                <button
                  onClick={confirmModal.onConfirm}
                  className="flex-1 py-2.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold cursor-pointer transition-colors shadow-xs"
                >
                  Вилучити
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* PWA iOS App Installation Instructions Modal */}
      <AnimatePresence>
        {isPwaInstructionOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-xs"
              onClick={() => setIsPwaInstructionOpen(false)}
            />
            {/* iOS Modal Box */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              className="relative w-full max-w-md bg-[#FCF9F2] rounded-3xl p-6 shadow-2xl border border-slate-200/50 font-sans z-10 max-h-[calc(100vh-2rem)] overflow-y-auto"
            >
              {/* Golden gradient header design pattern */}
              <div className="absolute top-0 inset-x-0 h-2 bg-gradient-to-r from-[#E9D8A6] via-[#D4A373] to-[#A27144]" />
              
              <div className="flex items-center justify-between mb-4 mt-1">
                <div className="flex items-center gap-2">
                  <span className="p-1 px-2 bg-[#D4A373]/10 text-[#D4A373] text-[9px] font-bold tracking-widest uppercase rounded-md">iOS PWA APP</span>
                  <h3 className="text-sm font-extrabold text-slate-800">
                    Встановлення на iPhone / iPad
                  </h3>
                </div>
                <button 
                  onClick={() => setIsPwaInstructionOpen(false)}
                  className="p-1 hover:bg-slate-200/50 rounded-full transition-colors cursor-pointer text-slate-400 hover:text-slate-700"
                >
                  <X size={16} />
                </button>
              </div>

              <div className="space-y-4 text-xs font-medium text-slate-650 leading-relaxed">
                <p className="bg-white/60 p-3 rounded-2xl border border-slate-100 text-slate-550 leading-normal text-[11px]">
                  Наша CRM розроблена як сучасне <strong className="text-slate-800">Progressive Web App (PWA)</strong>. Вона підтримує автономну роботу без інтернету (офлайн), має окремий повноекранний запуск без адресного рядка Safari та власну красиву іконку на робочому столі!
                </p>

                <div className="space-y-3">
                  <div className="flex gap-3 items-start bg-white p-3 rounded-2xl border border-slate-100">
                    <span className="flex-shrink-0 h-6 w-6 mt-0.5 rounded-full bg-slate-100 text-[#D4A373] flex items-center justify-center font-bold font-mono text-xs">1</span>
                    <p>
                      Відкрийте це посилання саме у стандартному браузері <strong className="text-slate-800">Safari</strong> на вашому iOS сумісному пристрої.
                    </p>
                  </div>

                  <div className="flex gap-3 items-start bg-white p-3 rounded-2xl border border-slate-100">
                    <span className="flex-shrink-0 h-6 w-6 mt-0.5 rounded-full bg-slate-100 text-[#D4A373] flex items-center justify-center font-bold font-mono text-xs">2</span>
                    <p>
                      Натисніть кнопку <strong className="text-slate-800">"Поділитися"</strong> у нижній панелі Safari (вона виглядає як синій квадрат зі стрілкою вгору <span className="inline-block p-1 bg-slate-150 rounded text-sky-600 font-bold">⎋</span>).
                    </p>
                  </div>

                  <div className="flex gap-3 items-start bg-white p-3 rounded-2xl border border-slate-100">
                    <span className="flex-shrink-0 h-6 w-6 mt-0.5 rounded-full bg-slate-100 text-[#D4A373] flex items-center justify-center font-bold font-mono text-xs">3</span>
                    <p>
                      Прокрутіть меню вниз і виберіть пункт <strong className="text-slate-800">"Додати на Початковий екран"</strong> (Add to Home Screen 📲).
                    </p>
                  </div>

                  <div className="flex gap-3 items-start bg-white p-3 rounded-2xl border border-slate-100">
                    <span className="flex-shrink-0 h-6 w-6 mt-0.5 rounded-full bg-slate-100 text-[#D4A373] flex items-center justify-center font-bold font-mono text-xs">4</span>
                    <p>
                      Задайте назву застосунку (<em className="text-slate-500 font-semiboldnot-italic font-sans">LashPro CRM</em>) та натисніть кнопку <strong className="text-[#D4A373]">"Додати"</strong> у верхньому куті.
                    </p>
                  </div>
                </div>

                <div className="text-center pt-1.5">
                  <p className="text-[10px] font-bold text-[#D4A373] tracking-tight uppercase">
                    ✨ ТЕПЕР ВАС ВІДДІЛЯЄ ОДИН КЛІК ВІД ВАШОЇ КЛІЄНТСЬКОЇ БАЗИ ✨
                  </p>
                </div>
              </div>

              <div className="mt-5">
                <button
                  onClick={() => setIsPwaInstructionOpen(false)}
                  className="w-full py-3 bg-[#D4A373] hover:bg-[#C19262] text-white font-bold rounded-2xl text-xs cursor-pointer transition-colors shadow-sm"
                >
                  Зрозуміло, дякую!
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Main header block */}
      <header className="bg-white border-b border-slate-100 shrink-0 select-none">
        <div className="max-w-7xl mx-auto px-4 py-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          
          <div className="flex items-center gap-2.5">
            <div className="h-10 w-10 bg-[#D4A373] text-white rounded-xl flex items-center justify-center shadow-xs">
              <Heart size={20} fill="currentColor" />
            </div>
            <div>
              <h1 className="text-md font-extrabold tracking-tight text-slate-900">
                LashPro Studio CRM
              </h1>
              <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">
                Кабінет Професійного Лешмейкера
              </p>
            </div>
          </div>

          {/* Top action backups widget */}
          <div className="flex flex-wrap items-center gap-2 text-xs w-full sm:w-auto justify-center sm:justify-start">
            <button
              onClick={() => setIsPwaInstructionOpen(true)}
              className="px-2.5 py-1.5 bg-amber-50 hover:bg-amber-100/70 border border-amber-200/60 rounded-lg text-amber-900 transition-colors flex items-center gap-1 cursor-pointer font-extrabold text-[11px] shadow-3xs"
              title="Встановити застосунок на iOS"
            >
              <Smartphone size={13} className="text-[#D4A373]" />
              Встановити на iOS 📲
            </button>

            <button
              onClick={handleExportBackup}
              className="px-2.5 py-1.5 hover:bg-slate-50 border border-slate-100 rounded-lg text-slate-600 transition-colors flex items-center gap-1 cursor-pointer font-medium text-[11px]"
              title="Завантажити резервну копію"
            >
              <Download size={13} />
              Експорт БД
            </button>
            
            <label 
              className="px-2.5 py-1.5 hover:bg-slate-50 border border-slate-100 rounded-lg text-slate-600 transition-colors flex items-center gap-1 cursor-pointer font-medium text-[11px]"
              title="Імпортувати резервну копію"
            >
              <Upload size={13} />
              Імпорт БД
              <input 
                type="file" 
                accept=".json" 
                onChange={handleImportBackup} 
                className="hidden" 
              />
            </label>

            <button
              onClick={handleResetToDefault}
              className="p-1.5 rounded-lg hover:bg-slate-50 text-slate-400 hover:text-red-500 transition-all cursor-pointer"
              title="Скинути до демо-даних"
            >
              <RefreshCw size={14} />
            </button>
          </div>

        </div>
      </header>

      {/* Shell body layout */}
      <div className="max-w-7xl mx-auto w-full px-4 py-6 flex-1 flex flex-col lg:flex-row gap-6">
        
        {/* Navigation panel */}
        <aside className="w-full lg:w-64 shrink-0">
          
          {/* Mobile Custom Selector Dropdown */}
          <div className="lg:hidden relative z-30">
            <button
              onClick={() => setIsMobileNavOpen(!isMobileNavOpen)}
              className="w-full flex items-center justify-between px-4 py-3 bg-white border border-slate-200/80 rounded-2xl shadow-3xs text-slate-800 font-bold text-xs select-none active:scale-[0.99] transition-all cursor-pointer"
            >
              <div className="flex items-center gap-2.5">
                <div className="text-[#D4A373]">
                  {activeTab === 'dashboard' && <LayoutDashboard size={16} />}
                  {activeTab === 'calendar' && <Calendar size={16} />}
                  {activeTab === 'clients' && <Users size={16} />}
                  {activeTab === 'inventory' && <Package size={16} />}
                  {activeTab === 'services' && <TrendingUp size={16} />}
                </div>
                <span>
                  {activeTab === 'dashboard' && 'Зведення та Аналітика'}
                  {activeTab === 'calendar' && 'Календар та Записи'}
                  {activeTab === 'clients' && 'База Клієнтів'}
                  {activeTab === 'inventory' && 'Склад матеріалів'}
                  {activeTab === 'services' && 'Послуги та Прайс'}
                </span>
              </div>
              <ChevronDown size={14} className={`text-slate-400 transition-transform duration-250 ${isMobileNavOpen ? 'rotate-180' : ''}`} />
            </button>

            {/* Dropdown Options List */}
            <AnimatePresence>
              {isMobileNavOpen && (
                <>
                  {/* Backdrop for closing */}
                  <div className="fixed inset-0 z-10 bg-black/5" onClick={() => setIsMobileNavOpen(false)} />
                  
                  <motion.div
                    initial={{ opacity: 0, y: -6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.15 }}
                    className="absolute left-0 right-0 mt-2 z-20 bg-white border border-slate-150/90 rounded-2xl shadow-lg p-1.5 space-y-1"
                  >
                    {[
                      { id: 'dashboard', name: 'Зведення та Аналітика', icon: <LayoutDashboard size={15} /> },
                      { id: 'calendar', name: 'Календар та Записи', icon: <Calendar size={15} /> },
                      { id: 'clients', name: 'База Клієнтів', icon: <Users size={15} /> },
                      { id: 'inventory', name: 'Склад матеріалів', icon: <Package size={15} /> },
                      { id: 'services', name: 'Послуги та Прайс', icon: <TrendingUp size={15} /> }
                    ].map(tab => (
                      <button
                        key={tab.id}
                        onClick={() => {
                          setActiveTab(tab.id);
                          setIsMobileNavOpen(false);
                        }}
                        className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold select-none transition-all cursor-pointer
                          ${activeTab === tab.id 
                            ? 'bg-[#D4A373] text-white font-bold' 
                            : 'text-slate-650 hover:bg-slate-50 hover:text-slate-900 text-slate-700'
                          }
                        `}
                      >
                        {tab.icon}
                        <span>{tab.name}</span>
                      </button>
                    ))}
                  </motion.div>
                </>
              )}
            </AnimatePresence>
          </div>

          {/* Desktop side panel navigation (always shown on lg) */}
          <nav className="hidden lg:flex lg:flex-col bg-white p-4.5 rounded-2xl border border-slate-100 shadow-2xs gap-1.5 select-none">
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest px-3 mb-2">Навігація</span>
            
            <button
              onClick={() => setActiveTab('dashboard')}
              className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold select-none transition-all cursor-pointer w-full
                ${activeTab === 'dashboard' 
                  ? 'bg-[#D4A373] text-white shadow-xs font-bold' 
                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }
              `}
            >
              <LayoutDashboard size={16} />
              Зведення та Аналітика
            </button>

            <button
              onClick={() => setActiveTab('calendar')}
              className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold select-none transition-all cursor-pointer w-full
                ${activeTab === 'calendar' 
                  ? 'bg-[#D4A373] text-white shadow-xs font-bold' 
                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }
              `}
            >
              <Calendar size={16} />
              Календар та Записи
            </button>

            <button
              onClick={() => setActiveTab('clients')}
              className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold select-none transition-all cursor-pointer w-full
                ${activeTab === 'clients' 
                  ? 'bg-[#D4A373] text-white shadow-xs font-bold' 
                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }
              `}
            >
              <Users size={16} />
              База Клієнтів
            </button>

            <button
              onClick={() => setActiveTab('inventory')}
              className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold select-none transition-all cursor-pointer w-full
                ${activeTab === 'inventory' 
                  ? 'bg-[#D4A373] text-white shadow-xs font-bold' 
                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }
              `}
            >
              <Package size={16} />
              Склад матеріалів
            </button>

            <button
              onClick={() => setActiveTab('services')}
              className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold select-none transition-all cursor-pointer w-full
                ${activeTab === 'services' 
                  ? 'bg-[#D4A373] text-white shadow-xs font-bold' 
                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }
              `}
            >
              <TrendingUp size={16} />
              Послуги та Прайс
            </button>
          </nav>
        </aside>

        {/* Dynamic primary content wrapper */}
        <main className="flex-1 min-w-0">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.18 }}
            >
              {activeTab === 'dashboard' && (
                <DashboardView 
                  appointments={appointments}
                  clients={clients}
                  services={services}
                  inventory={inventory}
                  onUpdateAppointmentStatus={handleUpdateAppointmentStatus}
                  onNavigateToTab={setActiveTab}
                  onRestockItem={handleRestockItem}
                />
              )}

              {activeTab === 'calendar' && (
                <CalendarView 
                  appointments={appointments}
                  clients={clients}
                  services={services}
                  onAddAppointment={handleAddAppointment}
                  onUpdateAppointment={handleUpdateAppointment}
                  onDeleteAppointment={handleDeleteAppointment}
                  onUpdateAppointmentStatus={handleUpdateAppointmentStatus}
                  onAddClient={handleAddClient}
                />
              )}

              {activeTab === 'clients' && (
                <ClientDBView 
                  clients={clients}
                  appointments={appointments}
                  services={services}
                  onAddClient={handleAddClient}
                  onUpdateClient={handleUpdateClient}
                />
              )}

              {activeTab === 'inventory' && (
                <InventoryView 
                  inventory={inventory}
                  onUpdateInventoryQty={handleUpdateInventoryQty}
                  onAddInventoryItem={handleAddInventoryItem}
                  onUpdateInventoryDetails={handleUpdateInventoryDetails}
                  onDeleteInventoryItem={handleDeleteInventoryItem}
                />
              )}

              {activeTab === 'services' && (
                <ServicesView 
                  services={services}
                  inventory={inventory}
                  onAddService={handleAddService}
                  onUpdateService={handleUpdateService}
                  onDeleteService={handleDeleteService}
                />
              )}
            </motion.div>
          </AnimatePresence>
        </main>

      </div>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-100 py-4.5 select-none text-center text-xs text-slate-400 font-medium mt-auto">
        <p>© 2026 LashPro Studio CRM • Створено з турботою для майстрів краси 💖</p>
      </footer>

    </div>
  );
}
