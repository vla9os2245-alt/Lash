import React, { useState, useMemo, useEffect } from 'react';
import { InventoryItem, InventoryCategory } from '../types';
import { 
  Package, 
  Plus, 
  Minus, 
  AlertTriangle, 
  Search, 
  Edit, 
  Clock,
  X,
  Trash
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface InventoryViewProps {
  inventory: InventoryItem[];
  onUpdateInventoryQty: (id: string, amount: number) => void;
  onAddInventoryItem: (item: Omit<InventoryItem, 'id'>) => void;
  onUpdateInventoryDetails: (item: InventoryItem) => void;
  onDeleteInventoryItem: (id: string) => void;
}

export default function InventoryView({
  inventory,
  onUpdateInventoryQty,
  onAddInventoryItem,
  onUpdateInventoryDetails,
  onDeleteInventoryItem
}: InventoryViewProps) {
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<InventoryItem | null>(null);

  // Lock body scroll when inventory modal is active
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

  // Form input states
  const [name, setName] = useState('');
  const [category, setCategory] = useState<InventoryCategory>('Вії');
  const [quantity, setQuantity] = useState(1);
  const [minQuantity, setMinQuantity] = useState(1);
  const [unit, setUnit] = useState<'шт' | 'мл' | 'уп' | 'патч'>('шт');
  const [notes, setNotes] = useState('');

  const categoriesList: { value: string; label: string }[] = [
    { value: 'all', label: 'Всі матеріали' },
    { value: 'Клей', label: 'Клей' },
    { value: 'Вії', label: 'Вії (Палетки)' },
    { value: 'Препарати', label: 'Препарати' },
    { value: 'Витратні матеріали', label: 'Розхідники / Інше' }
  ];

  const unitsList: ('шт' | 'мл' | 'уп' | 'патч')[] = ['шт', 'мл', 'уп', 'патч'];
  const devCategories: InventoryCategory[] = ['Клей', 'Вії', 'Препарати', 'Витратні матеріали'];

  // Search & category filtration
  const filteredInventory = useMemo(() => {
    return inventory.filter(item => {
      const matchCat = activeCategory === 'all' || item.category === activeCategory;
      const matchSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          (item.notes && item.notes.toLowerCase().includes(searchQuery.toLowerCase()));
      return matchCat && matchSearch;
    });
  }, [inventory, activeCategory, searchQuery]);

  const openAddModal = () => {
    setEditingItem(null);
    setName('');
    setCategory('Вії');
    setQuantity(5);
    setMinQuantity(2);
    setUnit('уп');
    setNotes('');
    setIsModalOpen(true);
  };

  const openEditModal = (item: InventoryItem) => {
    setEditingItem(item);
    setName(item.name);
    setCategory(item.category);
    setQuantity(item.quantity);
    setMinQuantity(item.minQuantity);
    setUnit(item.unit);
    setNotes(item.notes || '');
    setIsModalOpen(true);
  };

  const handleSubmitItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name) {
      alert('Заповніть назву матеріалу!');
      return;
    }

    if (editingItem) {
      onUpdateInventoryDetails({
        id: editingItem.id,
        name,
        category,
        quantity: Number(quantity),
        minQuantity: Number(minQuantity),
        unit,
        notes: notes || undefined
      });
    } else {
      onAddInventoryItem({
        name,
        category,
        quantity: Number(quantity),
        minQuantity: Number(minQuantity),
        unit,
        notes: notes || undefined
      });
    }

    setIsModalOpen(false);
  };

  return (
    <div id="inventory-container" className="space-y-6">
      
      {/* Category filters list + Search inside inventory */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 bg-white p-4.5 rounded-2xl border border-slate-100 shadow-3xs">
        
        {/* Simple Tab lists for filtering category type */}
        <div className="flex flex-wrap items-center gap-1.5 w-full lg:w-auto">
          {categoriesList.map((cat) => (
            <button
              key={cat.value}
              onClick={() => setActiveCategory(cat.value)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer select-none transition-all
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

        {/* Search Input bar */}
        <div className="flex flex-col sm:flex-row gap-2 w-full lg:w-auto shrink-0">
          <div className="relative flex-1 sm:w-60">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
              <Search size={14} />
            </div>
            <input 
              type="text" 
              placeholder="Пошук по складу..."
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
            Додати матеріал
          </button>
        </div>

      </div>

      {/* Grid of items */}
      {filteredInventory.length === 0 ? (
        <div className="py-16 text-center text-slate-400 space-y-2 bg-white border border-slate-100 rounded-2xl">
          <Package size={40} className="mx-auto text-slate-300" />
          <p className="text-sm font-semibold text-slate-700">На складі порожньо</p>
          <p className="text-xs text-slate-400">У вас немає зареєстрованих товарів за цим фільтром.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredInventory.map((item) => {
            const isCritical = item.quantity <= item.minQuantity;
            const percentage = Math.min(100, Math.ceil((item.quantity / Math.max(1, item.minQuantity * 2.5)) * 100));

            return (
              <div 
                key={item.id} 
                className={`p-5 rounded-2xl bg-white border transition-all flex flex-col justify-between gap-4 relative overflow-hidden
                  ${isCritical ? 'border-amber-200 shadow-2xs shadow-amber-500/5' : 'border-slate-100 shadow-2xs hover:border-[#D4A373]'}
                `}
              >
                {/* Visual badge top critical alert */}
                {isCritical && (
                  <div className="absolute top-0 right-0 p-1 px-2.5 bg-amber-500 text-white rounded-bl-xl text-[9px] font-bold flex items-center gap-1">
                    <AlertTriangle size={10} />
                    Закінчується!
                  </div>
                )}

                <div className="space-y-2.5">
                  {/* Category icon tag and actions */}
                  <div className="flex items-center justify-between">
                    <span className={`text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-sm border
                      ${item.category === 'Клей' ? 'bg-indigo-50 border-indigo-100 text-indigo-600' :
                        item.category === 'Вії' ? 'bg-amber-50 border-amber-100 text-[#D4A373]' :
                        item.category === 'Препарати' ? 'bg-teal-50 border-teal-100 text-teal-600' :
                        'bg-slate-50 border-slate-100 text-slate-500'
                      }
                    `}>
                      {item.category === 'Вії' ? 'Вії (Палетки)' : 
                       item.category === 'Витратні матеріали' ? 'Розхідники' : 
                       item.category}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <button 
                        onClick={() => openEditModal(item)}
                        className="text-slate-400 hover:text-[#D4A373] p-0.5 rounded cursor-pointer transition-colors"
                        title="Редагувати параметри"
                      >
                        <Edit size={12} />
                      </button>
                      <button 
                        onClick={() => onDeleteInventoryItem(item.id)}
                        className="text-slate-400 hover:text-red-500 p-0.5 rounded cursor-pointer transition-colors"
                        title="Вилучити матеріал"
                      >
                        <Trash size={12} />
                      </button>
                    </div>
                  </div>

                  {/* Title and stats detail */}
                  <div className="space-y-1">
                    <h3 className="font-bold text-slate-800 text-xs tracking-tight leading-snug">{item.name}</h3>
                    <div className="flex items-baseline gap-1">
                      <span className={`text-xl font-mono font-bold ${isCritical ? 'text-amber-600' : 'text-slate-800'}`}>
                        {item.quantity}
                      </span>
                      <span className="text-xs text-slate-400 font-medium">{item.unit}</span>
                      <span className="text-[10px] text-slate-300 mx-1.5 font-sans">|</span>
                      <span className="text-[10px] text-slate-400 font-medium">
                        Мінімум: <span className="font-bold font-mono text-slate-600">{item.minQuantity} {item.unit}</span>
                      </span>
                    </div>
                  </div>

                  {/* Progress Stock Fill Indicator */}
                  <div className="space-y-1">
                    <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                      <div 
                        className={`h-full rounded-full transition-all ${isCritical ? 'bg-amber-500' : 'bg-[#D4A373]'}`} 
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                    <div className="flex justify-between text-[9px] text-slate-400 font-medium leading-none">
                      <span>Порожньо</span>
                      <span>{percentage}% від оптимального запасу</span>
                    </div>
                  </div>

                  {/* Open comments */}
                  {item.notes && (
                    <div className="p-2 bg-slate-50/70 border border-slate-150/50 rounded-lg text-[10.5px] text-slate-500 gap-1 mt-1 flex items-start">
                      <Clock size={12} className="text-slate-400 mt-0.5 shrink-0" />
                      <p className="font-sans leading-relaxed">{item.notes}</p>
                    </div>
                  )}
                </div>

                {/* Adjustments row */}
                <div className="flex items-center justify-between border-t border-slate-105 pt-3">
                  <span className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider">Коригування</span>
                  <div className="flex items-center gap-1">
                    {/* Subtract 1 */}
                    <button
                      onClick={() => onUpdateInventoryQty(item.id, -1)}
                      disabled={item.quantity <= 0}
                      className="p-1.5 bg-slate-50 hover:bg-slate-100 text-slate-650 rounded-lg hover:text-red-500 border border-slate-200 transition-colors disabled:opacity-40 disabled:pointer-events-none cursor-pointer"
                      title="Списати 1"
                    >
                      <Minus size={12} />
                    </button>
                    {/* Restock options */}
                    <button
                      onClick={() => onUpdateInventoryQty(item.id, 1)}
                      className="p-1.5 bg-slate-50 hover:bg-slate-100 text-slate-650 rounded-lg hover:text-emerald-600 border border-slate-200 transition-colors cursor-pointer"
                      title="Поповнити 1"
                    >
                      <Plus size={12} />
                    </button>
                    <button
                      onClick={() => onUpdateInventoryQty(item.id, 5)}
                      className="text-[10px] bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-bold px-2 py-1.5 rounded-lg border border-emerald-150 transition-colors cursor-pointer"
                      title="Поповнити 5"
                    >
                      +5
                    </button>
                  </div>
                </div>

              </div>
            );
          })}
        </div>
      )}

      {/* Add/Edit Product Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 bg-[#2D3436]/60 backdrop-blur-xs flex items-center justify-center p-4">
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white w-full max-w-md rounded-2xl shadow-xl overflow-hidden max-h-[calc(100vh-2rem)] flex flex-col"
            >
              <div className="bg-[#D4A373] text-white p-5 flex justify-between items-center">
                <h3 className="text-sm font-bold flex items-center gap-2">
                  <Package size={18} />
                  {editingItem ? 'Редагувати матеріал' : 'Додати витратний матеріал'}
                </h3>
                <button 
                  onClick={() => setIsModalOpen(false)}
                  className="text-white hover:text-slate-200 cursor-pointer"
                >
                  <X size={20} />
                </button>
              </div>

              <form onSubmit={handleSubmitItem} className="p-6 space-y-4 flex-1 overflow-y-auto">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-700 tracking-wide uppercase">Назва матеріалу *</label>
                  <input 
                    type="text" 
                    required
                    placeholder="Приклад: Патчі гелеві Lovely 50 пар" 
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-xl w-full outline-[#D4A373] font-medium"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-700 uppercase">Категорія *</label>
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value as InventoryCategory)}
                      className="text-xs p-2 bg-white border border-slate-200 rounded-xl w-full outline-[#D4A373] font-semibold"
                    >
                      {devCategories.map(cat => (
                        <option key={cat} value={cat}>
                          {cat === 'Вії' ? 'Вії (Палетки)' : 
                           cat === 'Витратні матеріали' ? 'Розхідники' : 
                           cat}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-700 uppercase font-sans">Одиниця виміру *</label>
                    <select
                      value={unit}
                      onChange={(e) => setUnit(e.target.value as any)}
                      className="text-xs p-2 bg-white border border-slate-200 rounded-xl w-full outline-[#D4A373] font-semibold"
                    >
                      {unitsList.map(u => <option key={u} value={u}>{u}</option>)}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-700 uppercase">Поточний запас</label>
                    <input 
                      type="number" 
                      step="0.1"
                      required
                      value={quantity}
                      onChange={(e) => setQuantity(Number(e.target.value))}
                      className="text-xs p-2 bg-slate-50 border border-slate-200 rounded-xl w-full outline-[#D4A373] font-mono font-bold text-slate-800"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-700 uppercase">Мінімальний залишок</label>
                    <input 
                      type="number" 
                      step="0.1"
                      required
                      value={minQuantity}
                      onChange={(e) => setMinQuantity(Number(e.target.value))}
                      className="text-xs p-2 bg-slate-50 border border-slate-200 rounded-xl w-full outline-[#D4A373] font-mono text-[#D4A373] font-bold"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-700 tracking-wide uppercase">Нотатка / Термін придатності / Відкриття флакону</label>
                  <textarea 
                    value={notes} 
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Приклад: Відкрито клей 15.06, дійсний до 15.08. Виключно для класичного нарощування."
                    className="text-xs w-full p-2 bg-slate-50 border border-slate-200 rounded-xl h-20 outline-[#D4A373] resize-none"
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
                    Зберегти на склад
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
