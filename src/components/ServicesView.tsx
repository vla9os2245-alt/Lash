import React, { useState, useMemo, useEffect } from 'react';
import { Service, InventoryItem } from '../types';
import { 
  Sparkles, 
  Plus, 
  Clock, 
  Trash, 
  Edit3, 
  Search, 
  Settings, 
  Heart,
  PackageOpen,
  X
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface ServicesViewProps {
  services: Service[];
  inventory: InventoryItem[];
  onAddService: (service: Omit<Service, 'id'>) => void;
  onUpdateService: (updated: Service) => void;
  onDeleteService: (id: string) => void;
}

export default function ServicesView({
  services,
  inventory,
  onAddService,
  onUpdateService,
  onDeleteService
}: ServicesViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingService, setEditingService] = useState<Service | null>(null);

  // Lock body scroll when services modal is active
  useEffect(() => {
    if (isModalOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isModalOpen]);

  // Form states
  const [name, setName] = useState('');
  const [price, setPrice] = useState(1200);
  const [duration, setDuration] = useState(120);
  const [category, setCategory] = useState<'Ресницы' | 'Брови' | 'Дополнительно'>('Ресницы');
  const [selectedMaterials, setSelectedMaterials] = useState<{ inventoryId: string; quantity: number }[]>([]);

  // Temp ingredient picker state
  const [tempInvId, setTempInvId] = useState('');
  const [tempQty, setTempQty] = useState(1);

  const categories = [
    { value: 'all', label: 'Всі категорії' },
    { value: 'Ресницы', label: 'Вії' },
    { value: 'Брови', label: 'Брови' },
    { value: 'Дополнительно', label: 'Додатково' }
  ];

  // Filtering
  const filteredServices = useMemo(() => {
    return services.filter(s => {
      const matchCat = activeCategory === 'all' || s.category === activeCategory;
      const matchSearch = s.name.toLowerCase().includes(searchQuery.toLowerCase());
      return matchCat && matchSearch;
    });
  }, [services, activeCategory, searchQuery]);

  const openAddModal = () => {
    setEditingService(null);
    setName('');
    setPrice(1200);
    setDuration(120);
    setCategory('Ресницы');
    setSelectedMaterials([]);
    setTempInvId('');
    setTempQty(1);
    setIsModalOpen(true);
  };

  const openEditModal = (service: Service) => {
    setEditingService(service);
    setName(service.name);
    setPrice(service.price);
    setDuration(service.duration);
    setCategory(service.category);
    setSelectedMaterials(service.materialsRequired || []);
    setTempInvId('');
    setTempQty(1);
    setIsModalOpen(true);
  };

  const handleAddMaterialIngredient = () => {
    if (!tempInvId) return;
    if (selectedMaterials.some(m => m.inventoryId === tempInvId)) {
      alert('Цей матеріал вже додано до рецептури процедури!');
      return;
    }
    setSelectedMaterials([
      ...selectedMaterials,
      { inventoryId: tempInvId, quantity: Number(tempQty) }
    ]);
    setTempInvId('');
    setTempQty(1);
  };

  const handleRemoveMaterialIngredient = (invId: string) => {
    setSelectedMaterials(selectedMaterials.filter(m => m.inventoryId !== invId));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name) {
      alert('Будь ласка, введіть назву послуги!');
      return;
    }

    const payload = {
      name,
      price: Number(price),
      duration: Number(duration),
      category,
      materialsRequired: selectedMaterials.length > 0 ? selectedMaterials : undefined
    };

    if (editingService) {
      onUpdateService({
        ...editingService,
        ...payload
      });
    } else {
      onAddService(payload);
    }

    setIsModalOpen(false);
  };

  // Get name of material from its ID
  const getMaterialName = (invId: string) => {
    const item = inventory.find(i => i.id === invId);
    return item ? `${item.name} (${item.unit})` : 'Розхідник';
  };

  return (
    <div id="services-container" className="space-y-6">
      
      {/* Search & Category Filter strip */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 bg-white p-4.5 rounded-2xl border border-slate-100 shadow-3xs">
        
        {/* Category filters */}
        <div className="flex flex-wrap items-center gap-1.5 w-full lg:w-auto">
          {categories.map((cat) => (
            <button
              key={cat.value}
              onClick={() => setActiveCategory(cat.value)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold select-none transition-all cursor-pointer
                ${activeCategory === cat.value 
                  ? 'bg-[#D4A373] text-white shadow-xs' 
                  : 'bg-slate-50 border border-slate-100 text-slate-600 hover:bg-slate-100'
                }
              `}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Search & Add */}
        <div className="flex flex-col sm:flex-row gap-2 w-full lg:w-auto shrink-0">
          <div className="relative flex-1 sm:w-60">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400 font-medium">
              <Search size={14} />
            </div>
            <input 
              type="text" 
              placeholder="Пошук по послугах..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="text-xs w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl outline-[#D4A373]"
            />
          </div>

          <button
            onClick={openAddModal}
            className="flex items-center justify-center gap-1.5 px-4.5 py-2 bg-[#D4A373] hover:bg-[#C19262] text-white rounded-xl text-xs font-semibold select-none shadow-xs cursor-pointer active:scale-95 transition-all w-full sm:w-auto"
          >
            <Plus size={14} />
            Додати процедуру
          </button>
        </div>

      </div>

      {/* Grid displays */}
      {filteredServices.length === 0 ? (
        <div className="py-16 text-center text-slate-400 space-y-2 bg-white border border-slate-100 rounded-2xl">
          <Sparkles size={40} className="mx-auto text-slate-300" />
          <p className="text-sm font-semibold text-slate-700">Каталог послуг порожній</p>
          <p className="text-xs text-slate-400 font-medium font-sans">Створіть першу процедуру для прейскуранта.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 font-sans">
          {filteredServices.map((service) => (
            <div key={service.id} className="bg-white border border-slate-100 hover:border-[#D4A373] hover:shadow-2xs rounded-3xl p-5.5 space-y-4 flex flex-col justify-between transition-all">
              
              <div className="space-y-3">
                {/* Header Category flag */}
                <div className="flex justify-between items-center">
                  <span className={`text-[9.5px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-sm border
                    ${service.category === 'Ресницы' ? 'bg-amber-50 border-amber-100 text-[#D4A373]' :
                      service.category === 'Брови' ? 'bg-amber-50 border-amber-100 text-amber-700' :
                      'bg-indigo-50 border-indigo-100 text-indigo-500'
                    }
                  `}>
                    {service.category === 'Ресницы' ? 'Вії' : 
                     service.category === 'Брови' ? 'Брови' : 
                     'Додатково'}
                  </span>
                  
                  <div className="flex items-center gap-1.5">
                    <button 
                      onClick={() => openEditModal(service)}
                      className="p-1 text-slate-400 hover:text-[#D4A373] rounded cursor-pointer transition-colors"
                      title="Редагувати ціну/тривалість"
                    >
                      <Edit3 size={13} />
                    </button>
                    <button 
                      onClick={() => onDeleteService(service.id)}
                      className="p-1 text-slate-400 hover:text-red-500 rounded cursor-pointer transition-colors"
                      title="Вилучити з прайсу"
                    >
                      <Trash size={13} />
                    </button>
                  </div>
                </div>

                {/* Service Details */}
                <div className="space-y-1">
                  <h3 className="font-bold text-slate-800 leading-tight text-sm font-sans">{service.name}</h3>
                  <div className="flex items-center gap-3 text-xs font-semibold text-slate-500 font-mono">
                    <div className="flex items-center gap-1">
                      <Clock size={13} className="text-slate-400" />
                      <span className="font-sans font-medium text-slate-600">{service.duration} хв</span>
                    </div>
                    <span className="text-slate-305">•</span>
                    <div className="flex items-center gap-0.5 text-[#D4A373] font-bold font-sans text-sm">
                      <span>{service.price} ₴</span>
                    </div>
                  </div>
                </div>

                {/* Display connected consumable materials required */}
                <div className="pt-3.5 border-t border-slate-100/85 space-y-2">
                  <span className="text-[10px] font-bold text-slate-400 block uppercase tracking-wide flex items-center gap-1 font-sans">
                    <PackageOpen size={12} className="text-slate-400" />
                    Витрата зі складу (автосписання):
                  </span>
                  
                  {!service.materialsRequired || service.materialsRequired.length === 0 ? (
                    <p className="text-[10px] text-slate-400 italic font-sans font-medium">Списання матеріалів не налаштовано</p>
                  ) : (
                    <div className="flex flex-wrap gap-1">
                      {service.materialsRequired.map((mat, idx) => (
                        <span 
                          key={`${service.id}-mat-${idx}`}
                          className="text-[10px] bg-slate-50 text-slate-600 px-2 py-1 rounded border border-slate-100 font-sans flex items-center gap-1"
                        >
                          <span className="font-semibold">{inventory.find(i => i.id === mat.inventoryId)?.name || 'Матеріал'}</span>
                          <span className="text-slate-400 font-mono font-bold">• {mat.quantity}</span>
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <div className="pt-1.5 text-right">
                <span className="text-[9px] text-slate-300 font-mono block">ID: {service.id}</span>
              </div>

            </div>
          ))}
        </div>
      )}

      {/* Add/Edit Service catalog custom Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 bg-[#2D3436]/60 backdrop-blur-xs flex items-center justify-center p-4">
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white w-full max-w-lg rounded-2xl shadow-xl overflow-hidden max-h-[calc(100vh-2rem)] flex flex-col"
            >
              <div className="bg-[#D4A373] text-white p-5 flex justify-between items-center">
                <h3 className="text-sm font-bold flex items-center gap-1.5">
                  <Heart size={16} />
                  {editingService ? 'Редагувати послугу' : 'Додати нову процедуру'}
                </h3>
                <button 
                  onClick={() => setIsModalOpen(false)}
                  className="text-white hover:text-slate-205 cursor-pointer"
                >
                  <X size={20} />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="p-6 space-y-4 flex-1 overflow-y-auto">
                
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-700 tracking-wide uppercase">Назва процедури *</label>
                  <input 
                    type="text" 
                    required
                    placeholder="Приклад: Нарощування 2D (Кукольний ефект)" 
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-xl w-full outline-[#D4A373] font-medium"
                  />
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div className="space-y-1 col-span-1">
                    <label className="text-[10px] font-bold text-slate-700 uppercase">Категорія *</label>
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value as any)}
                      className="text-xs p-2 bg-white border border-slate-200 rounded-xl w-full outline-[#D4A373] font-semibold"
                    >
                      <option value="Ресницы">Вії</option>
                      <option value="Брови">Брови</option>
                      <option value="Дополнительно">Додатково</option>
                    </select>
                  </div>

                  <div className="space-y-1 col-span-1">
                    <label className="text-[10px] font-bold text-slate-700 uppercase">Ціна (₴) *</label>
                    <input 
                      type="number" 
                      required
                      value={price}
                      onChange={(e) => setPrice(Number(e.target.value))}
                      className="text-xs p-2 bg-slate-50 border border-slate-200 rounded-xl w-full outline-[#D4A373] font-mono font-bold text-[#D4A373]"
                    />
                  </div>

                  <div className="space-y-1 col-span-1">
                    <label className="text-[10px] font-bold text-slate-700 uppercase">Час (хв) *</label>
                    <input 
                      type="number" 
                      required
                      value={duration}
                      onChange={(e) => setDuration(Number(e.target.value))}
                      className="text-xs p-2 bg-slate-50 border border-slate-200 rounded-xl w-full outline-[#D4A373] font-mono font-bold text-slate-800"
                    />
                  </div>
                </div>

                {/* Sub recipe config panel of associated materials */}
                <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl space-y-3">
                  <h4 className="text-[11px] font-bold text-slate-700 uppercase tracking-wide block border-b border-slate-200 pb-1.5 flex items-center gap-1 font-sans">
                    <Settings size={14} className="text-[#D4A373]" />
                    Рецептура списання матеріалів
                  </h4>

                  {/* Picker selector row */}
                  <div className="grid grid-cols-2 gap-2">
                    <div className="space-y-0.5">
                      <span className="text-[10px] text-slate-400 font-bold block">Оберіть матеріал</span>
                      <select 
                        value={tempInvId}
                        onChange={(e) => setTempInvId(e.target.value)}
                        className="text-xs p-1.5 bg-white border border-slate-250 rounded-lg w-full"
                      >
                        <option value="">-- Оберіть товар --</option>
                        {inventory.map(inv => (
                          <option key={inv.id} value={inv.id}>
                            {inv.category === 'Ресницы' ? 'Вії' : 
                             inv.category === 'Расходники' ? 'Розхідник' : 
                             inv.category}: {inv.name} ({inv.unit})
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="space-y-0.5 grid grid-cols-2 gap-2">
                      <div>
                        <span className="text-[10px] text-slate-400 font-bold block">Витрата (кількість)</span>
                        <input 
                          type="number" 
                          step="0.01" 
                          value={tempQty} 
                          onChange={(e) => setTempQty(Number(e.target.value))}
                          className="text-xs p-1.5 bg-white border border-slate-250 rounded-lg w-full font-mono font-bold"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={handleAddMaterialIngredient}
                        className="self-end bg-[#D4A373] hover:bg-[#C19262] text-white font-bold text-xs p-2 py-1.5 rounded-lg select-none cursor-pointer text-center"
                      >
                        Додати
                      </button>
                    </div>
                  </div>

                  {/* Mini chips of already selected ingredients */}
                  {selectedMaterials.length === 0 ? (
                    <span className="text-[10px] text-slate-400 italic block text-center pt-2 font-sans font-medium">Жодного розхідного матеріалу зі складу не налаштовано для автоматичного списання при завершенні процедури.</span>
                  ) : (
                    <div className="space-y-1.5 max-h-[140px] overflow-y-auto pr-1">
                      {selectedMaterials.map((mat, idx) => (
                        <div key={`recipe-item-${idx}`} className="flex justify-between items-center bg-white p-2 rounded-lg border border-slate-150 text-xs">
                          <span className="font-semibold text-slate-700">{getMaterialName(mat.inventoryId)}</span>
                          <div className="flex items-center gap-2">
                            <span className="font-mono font-bold text-[#D4A373] bg-amber-50 px-1.5 py-0.5 rounded border border-amber-100/40">{mat.quantity} од.</span>
                            <button
                              type="button"
                              onClick={() => handleRemoveMaterialIngredient(mat.inventoryId)}
                              className="text-red-400 hover:text-red-650 font-bold p-1 text-[11px] cursor-pointer"
                            >
                              ✕
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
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
                    Зберегти в прайс-лист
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
