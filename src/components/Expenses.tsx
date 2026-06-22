import React, { useState } from 'react';
import { 
  Receipt, 
  Plus, 
  Trash2, 
  Calendar, 
  Tag, 
  User, 
  DollarSign, 
  Filter,
  Check
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Expense } from '../types';

interface ExpensesProps {
  expenses: Expense[];
  onAddExpense: (expense: Omit<Expense, 'createdBy' | 'createdByName'>) => Promise<void>;
  onDeleteExpense: (id: string) => Promise<void>;
  currentUser: any;
  userPermissions: any;
}

export default function Expenses({
  expenses,
  onAddExpense,
  onDeleteExpense,
  currentUser,
  userPermissions
}: ExpensesProps) {
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('מזון וסופרמרקט');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [filterCategory, setFilterCategory] = useState('הכל');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');

  const categories = [
    'מזון וסופרמרקט',
    'דיור וחשבונות',
    'פנאי ובילויים',
    'רכב ותחבורה',
    'קניות לבית',
    'בריאות וחינוך',
    'אחר'
  ];

  // Submit Handler
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !amount || isNaN(Number(amount)) || Number(amount) <= 0) return;
    
    setIsSubmitting(true);
    try {
      await onAddExpense({
        title: title.trim(),
        amount: Number(amount),
        category,
        date
      });
      setTitle('');
      setAmount('');
      setSuccessMessage('ההוצאה נרשמה בהצלחה!');
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Calculations for charts
  const filteredExpenses = expenses.filter(e => filterCategory === 'הכל' || e.category === filterCategory);
  const totalSpent = filteredExpenses.reduce((sum, e) => sum + e.amount, 0);

  // Spend by Category array
  const categorySummary = categories.map(cat => {
    const sum = expenses
      .filter(e => e.category === cat)
      .reduce((s, e) => s + e.amount, 0);
    return { name: cat, amount: sum };
  }).filter(c => c.amount > 0);

  const grandTotal = expenses.reduce((s, e) => s + e.amount, 0) || 1;

  return (
    <div className="space-y-6 text-right" dir="rtl">
      
      {/* Title */}
      <div className="border-b border-m3-outline/20 pb-4">
        <h2 className="text-2xl font-extrabold text-gray-900 tracking-tight flex items-center gap-2">
          <Receipt className="w-7 h-7 text-m3-primary" />
          <span>ניהול הוצאות משק הבית</span>
        </h2>
        <p className="text-sm text-m3-secondary">עקוב אחר הרגלי הצריכה התקציביים של הבית שלכם.</p>
      </div>

      {/* Grid of Add Form & Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Card for listing / logging new expense */}
        <div className="lg:col-span-5 bg-white p-6 rounded-[32px] border border-[#CAC4D0] shadow-sm self-start">
          <h3 className="text-base font-bold text-[#1D1B20] mb-4 flex items-center gap-1.5">
            <Plus className="w-5 h-5 text-[#6750A4]" />
            <span>רישום הוצאה חדשה</span>
          </h3>

          {!userPermissions?.manageExpenses ? (
            <div className="bg-[#FFF3E0] border border-[#FFE0B2] text-[#E65100] text-xs rounded-2xl p-4">
              אינך מורשה להוסיף הוצאות. פנה למנהל הבית החכם כדי לעדכן הרשאות.
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Title Input */}
              <div className="space-y-1">
                <label className="block text-xs font-bold text-[#49454F]">שם ההוצאה / מה נקנה?</label>
                <input 
                  id="expense-title-input"
                  type="text" 
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="לדוגמה: קניות שבועיות בשופרסל..." 
                  className="w-full text-sm px-4 py-3 rounded-2xl border border-[#CAC4D0] focus:outline-none focus:ring-2 focus:ring-[#6750A4]/20 focus:border-[#6750A4] bg-white text-[#1D1B20]"
                  required
                />
              </div>

              {/* Amount & Category */}
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="block text-xs font-bold text-[#49454F]">סכום בש״ח</label>
                  <input 
                    id="expense-amount-input"
                    type="number" 
                    step="any"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    placeholder="₪0" 
                    className="w-full text-sm px-4 py-3 rounded-2xl border border-[#CAC4D0] focus:outline-none focus:ring-2 focus:ring-[#6750A4]/20 focus:border-[#6750A4] bg-white text-[#1D1B20]"
                    required
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-xs font-bold text-[#49454F]">קטגוריה</label>
                  <select 
                    id="expense-category-select"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full text-sm px-4 py-3 rounded-2xl border border-[#CAC4D0] focus:outline-none focus:ring-2 focus:ring-[#6750A4]/20 focus:border-[#6750A4] bg-white"
                  >
                    {categories.map(cat => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Date selection */}
              <div className="space-y-1">
                <label className="block text-xs font-bold text-[#49454F]">תאריך ההוצאה</label>
                <input 
                  id="expense-date-input"
                  type="date" 
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full text-sm px-4 py-3 rounded-2xl border border-[#CAC4D0] focus:outline-none focus:ring-2 focus:ring-[#6750A4]/20 focus:border-[#6750A4] bg-white"
                  required
                />
              </div>

              <button
                id="submit-expense-btn"
                type="submit"
                disabled={isSubmitting}
                className="w-full bg-[#6750A4] hover:bg-[#4F378B] text-white py-3 rounded-full text-sm font-bold shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer mt-2 disabled:opacity-50"
              >
                <span>{isSubmitting ? 'שומר הוצאה...' : 'שמור הוצאה במשק הבית'}</span>
              </button>

              <AnimatePresence>
                {successMessage && (
                  <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="p-3 bg-[#E8F5E9] border border-[#C8E6C9] text-[#1B5E20] rounded-2xl text-xs font-bold text-center flex items-center justify-center gap-1.5"
                  >
                    <Check className="w-4 h-4" />
                    <span>{successMessage}</span>
                  </motion.div>
                )}
              </AnimatePresence>
            </form>
          )}
        </div>

        {/* Charts & breakdown section */}
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-white p-6 rounded-[32px] border border-[#CAC4D0] shadow-sm">
            <h3 className="text-base font-bold text-[#1D1B20] mb-4">התפלגות הוצאות קטגורית</h3>
            
            {categorySummary.length === 0 ? (
              <div className="py-12 text-center text-[#49454F] text-sm">
                איננו מעבדים הוצאות כעת. הוסף הוצאה ראשונה לראות חלוקה באחוזים!
              </div>
            ) : (
              <div className="space-y-4">
                
                {/* Horizontal Segmented Bar */}
                <div className="w-full h-5 rounded-full overflow-hidden flex bg-[#F0F4F9]">
                  {categorySummary.map((cat, i) => {
                    const pct = (cat.amount / grandTotal) * 100;
                    const colors = [
                      'bg-indigo-500', 'bg-emerald-500', 'bg-amber-500', 
                      'bg-red-500', 'bg-teal-500', 'bg-purple-500', 'bg-pink-500'
                    ];
                    return (
                      <div 
                        key={cat.name} 
                        className={`${colors[i % colors.length]} h-full`}
                        style={{ width: `${pct}%` }}
                        title={`${cat.name}: ₪${cat.amount}`}
                      />
                    );
                  })}
                </div>

                {/* Grid legend breakdown */}
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-2">
                  {categorySummary.map((cat, i) => {
                    const pct = Math.round((cat.amount / grandTotal) * 100);
                    const colors = [
                      'bg-indigo-500', 'bg-emerald-500', 'bg-amber-500', 
                      'bg-red-500', 'bg-teal-500', 'bg-purple-500', 'bg-pink-500'
                    ];
                    return (
                      <div key={cat.name} className="flex items-center gap-2 p-2 rounded-2xl bg-[#F3EDF7] border border-[#CAC4D0]/20">
                        <div className={`w-3 h-3 rounded-full shrink-0 ${colors[i % colors.length]}`} />
                        <div className="min-w-0 text-right">
                          <p className="text-xs font-bold text-[#1D1B20] truncate">{cat.name}</p>
                          <p className="text-[10px] text-[#49454F] font-mono">₪{cat.amount.toLocaleString()} ({pct}%)</p>
                        </div>
                      </div>
                    );
                  })}
                </div>

              </div>
            )}
          </div>
        </div>

      </div>

      {/* Logs section */}
      <div className="bg-white p-6 rounded-[32px] border border-[#CAC4D0] shadow-sm">
        
        {/* Filters bar */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-4 pb-4 border-b border-m3-outline/10">
          <div className="space-y-0.5">
            <h3 className="text-base font-bold text-gray-900">פירוט יומן הוצאות</h3>
            <p className="text-xs text-gray-500">סה״כ הוצאות מוצגות: ₪{totalSpent.toLocaleString()}</p>
          </div>

          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-gray-500" />
            <select
              id="filter-category-select"
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
              className="text-xs font-bold px-3 py-2 rounded-xl border border-m3-outline bg-white focus:outline-none"
            >
              <option value="הכל">כל הקטגוריות</option>
              {categories.map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>
        </div>

        {filteredExpenses.length === 0 ? (
          <div className="py-12 text-center text-gray-400 text-sm">
            לא נמצאו הוצאות התואמות לסינון המבוקש.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-right text-sm">
              <thead>
                <tr className="border-b border-m3-outline/20 text-gray-500 font-bold text-xs">
                  <th className="pb-3 pr-4">מה נרכש?</th>
                  <th className="pb-3 px-3">קטגוריה</th>
                  <th className="pb-3 px-3">תאריך</th>
                  <th className="pb-3 px-3">רושם/ת</th>
                  <th className="pb-3 pl-4 text-left">סכום בש״ח</th>
                  <th className="pb-3 text-center">פעולות</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-m3-outline/10">
                {filteredExpenses.map((exp) => (
                  <tr key={exp.id} className="hover:bg-m3-surface-variant/40 transition-colors">
                    <td className="py-4 pr-4 font-bold text-gray-950">{exp.title}</td>
                    <td className="py-4 px-3 text-xs">
                      <span className="bg-m3-secondary-container text-gray-700 px-2 py-1 rounded-full text-[11px] font-bold">
                        {exp.category}
                      </span>
                    </td>
                    <td className="py-4 px-3 text-xs font-medium text-gray-600 font-mono">{exp.date}</td>
                    <td className="py-4 px-3 text-xs text-gray-500 flex items-center gap-1.5 mt-2.5">
                      <div className="w-5 h-5 rounded-full bg-m3-primary/10 text-m3-primary flex items-center justify-center font-bold text-[9px] uppercase">
                        {exp.createdByName ? exp.createdByName[0] : 'G'}
                      </div>
                      <span>{exp.createdByName || 'G-House'}</span>
                    </td>
                    <td className="py-4 pl-4 text-left font-black text-gray-900 font-mono">
                      ₪{exp.amount.toLocaleString(undefined, { minimumFractionDigits: 1, maximumFractionDigits: 2 })}
                    </td>
                    <td className="py-4 text-center">
                      <button
                        id={`delete-expense-btn-${exp.id}`}
                        onClick={() => exp.id && onDeleteExpense(exp.id)}
                        disabled={!userPermissions?.manageExpenses}
                        className="p-1.5 text-m3-error hover:bg-red-50 rounded-full transition-all disabled:opacity-35 disabled:hover:bg-transparent"
                        title="מחק הוצאה"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

    </div>
  );
}
