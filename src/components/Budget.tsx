import React, { useState } from 'react';
import { 
  PiggyBank, 
  Settings, 
  Check, 
  AlertTriangle, 
  AlertCircle, 
  TrendingUp, 
  ShieldCheck,
  Scale
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { BudgetItem } from '../types';

interface BudgetProps {
  budgetItems: BudgetItem[];
  onUpdateBudgetLimit: (category: string, newLimit: number) => Promise<void>;
  userPermissions: any;
}

export default function Budget({
  budgetItems,
  onUpdateBudgetLimit,
  userPermissions
}: BudgetProps) {
  const [editingCategory, setEditingCategory] = useState<string | null>(null);
  const [newLimitVal, setNewLimitVal] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [actionSuccess, setActionSuccess] = useState('');

  const handleEditInit = (item: BudgetItem) => {
    setEditingCategory(item.category);
    setNewLimitVal(item.limit.toString());
  };

  const handleSave = async (e: React.FormEvent, category: string) => {
    e.preventDefault();
    const lValue = Number(newLimitVal);
    if (isNaN(lValue) || lValue < 0) return;

    setIsSubmitting(true);
    try {
      await onUpdateBudgetLimit(category, lValue);
      setEditingCategory(null);
      setActionSuccess(`התקציב לקטגוריית ״${category}״ עודכן!`);
      setTimeout(() => setActionSuccess(''), 3000);
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Aggregated totals
  const totalLimit = budgetItems.reduce((sum, item) => sum + item.limit, 0);
  const totalSpent = budgetItems.reduce((sum, item) => sum + item.spent, 0);
  const totalRemaining = Math.max(0, totalLimit - totalSpent);
  const spentRatio = totalLimit > 0 ? (totalSpent / totalLimit) : 0;
  const isGlobalBreached = totalSpent > totalLimit;

  return (
    <div className="space-y-6 text-right" dir="rtl">
      
      {/* Title */}
      <div className="border-b border-[#CAC4D0]/30 pb-4">
        <h2 className="text-2xl font-black text-[#1D1B20] tracking-tight flex items-center gap-2">
          <PiggyBank className="w-7 h-7 text-[#6750A4]" />
          <span>ניהול תקציב ויעדי משק הבית</span>
        </h2>
        <p className="text-sm text-[#49454F] mt-1">קבעו יעדי הוצאות חודשיים ומנעו חריגה מהתקציב המשפחתי.</p>
      </div>

      {actionSuccess && (
        <div className="p-3 bg-[#E8F5E9] border border-[#C8E6C9] text-[#1B5E20] rounded-2xl text-xs font-bold text-center flex items-center justify-center gap-2">
          <Check className="w-4 h-4" />
          <span>{actionSuccess}</span>
        </div>
      )}

      {/* Main Budget Health Indices */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Total limit */}
        <div className="bg-white p-6 rounded-[32px] border border-[#CAC4D0] shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs text-[#49454F] font-bold">תקציב יעד חודשי מעודכן</p>
            <p className="text-2xl font-black text-[#1D1B20] leading-tight mt-1">₪{totalLimit.toLocaleString()}</p>
            <p className="text-[10px] text-gray-400 mt-1">סך הסכומים שהוקצו לקטגוריות</p>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-[#F3EDF7] text-[#6750A4] flex items-center justify-center">
            <Scale className="w-6 h-6" />
          </div>
        </div>

        {/* Total Spent */}
        <div className="bg-white p-6 rounded-[32px] border border-[#CAC4D0] shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs text-[#49454F] font-bold">נוצל בפועל</p>
            <p className={`text-2xl font-black leading-tight mt-1 ${isGlobalBreached ? 'text-[#B3261E]' : 'text-[#1D1B20]'}`}>
              ₪{totalSpent.toLocaleString()}
            </p>
            <p className="text-[10px] text-gray-400 mt-1">
              {Math.round(spentRatio * 100)}% מתוך התקציב הכולל
            </p>
          </div>
          <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${isGlobalBreached ? 'bg-red-50 text-[#B3261E]' : 'bg-[#FFF3E0] text-[#E65100]'}`}>
            <TrendingUp className="w-6 h-6" />
          </div>
        </div>

        {/* Total Remaining */}
        <div className="bg-white p-6 rounded-[32px] border border-[#CAC4D0] shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs text-[#49454F] font-bold">יתרה פנויה בקופה</p>
            <p className="text-2xl font-black text-[#1B5E20] leading-tight mt-1">₪{totalRemaining.toLocaleString()}</p>
            <p className="text-[10px] text-gray-400 mt-1">כסף פנוי להוצאות בטיחותיות</p>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-[#E8F5E9] text-[#1B5E20] flex items-center justify-center">
            <ShieldCheck className="w-6 h-6" />
          </div>
        </div>

      </div>

      {/* Global Progress Bar */}
      <div className="bg-white p-6 rounded-[32px] border border-[#CAC4D0] shadow-sm space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-[#1D1B20]">מצב ניצול תקציב גלובלי לכלל קטגוריות הבית</span>
          <span className={`text-xs font-black ${isGlobalBreached ? 'text-[#B3261E] animate-pulse' : 'text-[#49454F]'}`}>
            {isGlobalBreached ? 'חריגה משמעותית מהיעד!' : `${Math.round(spentRatio * 100)}% מנוצלים`}
          </span>
        </div>
        <div className="w-full bg-[#F0F4F9] h-4 rounded-full overflow-hidden">
          <div 
            className={`h-full rounded-full transition-all duration-700 ${
              isGlobalBreached 
                ? 'bg-[#B3261E]' 
                : spentRatio > 0.85 
                ? 'bg-amber-500' 
                : 'bg-[#6750A4]'
            }`}
            style={{ width: `${Math.min(100, spentRatio * 100)}%` }}
          />
        </div>
      </div>

      {/* Category breakdown & edit panel */}
      <div className="bg-white p-6 rounded-[32px] border border-[#CAC4D0] shadow-sm">
        <h3 className="text-base font-bold text-[#1D1B20] mb-4">יעדי תקציב מפוצלים קטגורית</h3>

        {budgetItems.length === 0 ? (
          <div className="py-12 text-center text-[#49454F] text-sm">
            לא נמצאו קטגוריות תקציב מוגדרות במערכת.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {budgetItems.map((item) => {
              const spentPct = item.limit > 0 ? Math.round((item.spent / item.limit) * 100) : 0;
              const isBreached = item.spent > item.limit;
              const isNearLimit = !isBreached && spentPct > 80;
              const isEditing = editingCategory === item.category;

              return (
                <div 
                  key={item.category} 
                  className={`p-5 rounded-[24px] border transition-all ${
                    isBreached 
                      ? 'bg-red-50/15 border-red-200' 
                      : isNearLimit 
                      ? 'bg-amber-50/15 border-amber-200' 
                      : 'bg-[#F7F2FA] border-[#CAC4D0]/30'
                  }`}
                >
                  <div className="flex items-center justify-between mb-3">
                    <div>
                      <h4 className="text-sm font-bold text-[#1D1B20]">{item.category}</h4>
                      <p className="text-[10px] text-[#49454F] mt-0.5">
                        נוצלו ₪{item.spent.toLocaleString()} מתוך ₪{item.limit.toLocaleString()}
                      </p>
                    </div>

                    {!isEditing ? (
                      <button
                        id={`edit-limit-btn-${item.category}`}
                        onClick={() => handleEditInit(item)}
                        disabled={!userPermissions?.manageBudget}
                        className="text-xs font-bold text-[#6750A4] hover:bg-[#EADDFF] disabled:opacity-35 disabled:hover:bg-transparent px-2.5 py-1.5 rounded-xl transition-all flex items-center gap-1 cursor-pointer"
                      >
                        <Settings className="w-3 h-3" />
                        <span>עדכן גבול</span>
                      </button>
                    ) : (
                      <span className="text-[10px] text-[#6750A4] font-bold">עורך יעד</span>
                    )}
                  </div>

                  {/* Inline Edit Form */}
                  <AnimatePresence>
                    {isEditing && (
                      <motion.form 
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        onSubmit={(e) => handleSave(e, item.category)}
                        className="mb-3 p-3 bg-white rounded-2xl border border-[#CAC4D0] space-y-2 text-right"
                      >
                        <label className="block text-[10px] font-bold text-[#49454F]">קבע גבול תקציב חדש (בש״ח)</label>
                        <div className="flex items-center gap-2">
                          <input 
                            id={`limit-input-${item.category}`}
                            type="number" 
                            value={newLimitVal}
                            onChange={(e) => setNewLimitVal(e.target.value)}
                            className="flex-1 text-xs px-3 py-1.5 border border-[#CAC4D0] rounded-xl focus:outline-none"
                            placeholder="₪0"
                            required
                          />
                          <button
                            id={`save-limit-btn-${item.category}`}
                            type="submit"
                            disabled={isSubmitting}
                            className="bg-[#6750A4] text-white p-1.5 rounded-xl hover:bg-[#4F378B] transition-all text-xs cursor-pointer"
                          >
                            <Check className="w-4 h-4" />
                          </button>
                          <button
                            id={`cancel-limit-btn-${item.category}`}
                            type="button"
                            onClick={() => setEditingCategory(null)}
                            className="bg-gray-100 text-[#49454F] p-1.5 rounded-xl hover:bg-gray-200 transition-all text-xs font-bold cursor-pointer"
                          >
                            כניסה
                          </button>
                        </div>
                      </motion.form>
                    )}
                  </AnimatePresence>

                  {/* Meter Progress Bar */}
                  <div className="w-full bg-[#F0F4F9] h-2 rounded-full overflow-hidden mb-2">
                    <div 
                      className={`h-full rounded-full ${
                        isBreached ? 'bg-[#B3261E] animate-pulse' : isNearLimit ? 'bg-amber-500' : 'bg-[#6750A4]'
                      }`}
                      style={{ width: `${Math.min(100, spentPct)}%` }}
                    />
                  </div>

                  {/* Alert Tag */}
                  <div className="flex items-center justify-between text-[11px] font-bold">
                    <span className="font-mono text-[#49454F]">{spentPct}% מנוצלים</span>
                    
                    {isBreached ? (
                      <span className="text-[#B3261E] flex items-center gap-1">
                        <AlertTriangle className="w-3.5 h-3.5" />
                        <span>חריגה תקציבית נרשמה!</span>
                      </span>
                    ) : isNearLimit ? (
                      <span className="text-amber-600 flex items-center gap-1">
                        <AlertCircle className="w-3.5 h-3.5 animate-[bounce_1s_infinite]" />
                        <span>קרובים לגבול ההוצאה!</span>
                      </span>
                    ) : (
                      <span className="text-[#1B5E20] flex items-center gap-1">
                        <ShieldCheck className="w-3.5 h-3.5" />
                        <span>טווח בטוח</span>
                      </span>
                    )}
                  </div>

                </div>
              );
            })}
          </div>
        )}
      </div>

    </div>
  );
}
