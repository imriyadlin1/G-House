import React from 'react';
import { 
  TrendingUp, 
  CheckCircle2, 
  DollarSign, 
  Droplet, 
  Plus, 
  Sparkles, 
  ArrowLeftRight,
  TrendingDown,
  CalendarDays,
  Activity,
  PiggyBank
} from 'lucide-react';
import { motion } from 'motion/react';
import { Expense, Task, Plant, BudgetItem } from '../types';

interface DashboardProps {
  expenses: Expense[];
  tasks: Task[];
  plants: Plant[];
  budgetItems: BudgetItem[];
  currentUser: any;
  onNavigate: (tab: string) => void;
  onOpenQuickTask: () => void;
  onOpenQuickExpense: () => void;
  onOpenAI: () => void;
}

export default function Dashboard({
  expenses,
  tasks,
  plants,
  budgetItems,
  currentUser,
  onNavigate,
  onOpenQuickTask,
  onOpenQuickExpense,
  onOpenAI
}: DashboardProps) {
  
  // Calculations
  const currentMonth = new Date().toISOString().substring(0, 7); // YYYY-MM
  const monthlyExpenses = expenses
    .filter(e => e.date.startsWith(currentMonth))
    .reduce((sum, e) => sum + e.amount, 0);

  const pendingTasks = tasks.filter(t => !t.completed);
  const totalBudgetLimit = budgetItems.reduce((sum, b) => sum + b.limit, 0);
  const totalBudgetSpent = budgetItems.reduce((sum, b) => sum + b.spent, 0);
  const remainingBudget = Math.max(0, totalBudgetLimit - totalBudgetSpent);

  const thirstyPlants = plants.filter(p => p.moisture < 40);

  // Recent logs
  const recentActivities = [
    ...expenses.map(e => ({
      type: 'expense',
      label: `הוצאה בסופר: ${e.title}`,
      meta: `על ידי ${e.createdByName || 'מישהו'}`,
      amountText: `₪${e.amount.toLocaleString()}`,
      isNegative: true,
      date: e.date,
    })),
    ...tasks.map(t => ({
      type: 'task',
      label: t.title,
      meta: t.completed ? 'המשימה הושלמה בהצלחה' : `בתהליך • להגשה עד ${t.dueDate || 'היום'}`,
      amountText: t.completed ? 'בוצע' : 'ממתין',
      isNegative: false,
      date: t.dueDate || '2026-06-22',
    })),
  ].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 3);

  return (
    <div className="space-y-8 text-right" dir="rtl">
      
      {/* Header with Title and Premium Actions */}
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-[#1D1B20]">
            בוקר טוב, {currentUser?.displayName ? currentUser.displayName.split(' ')[0] : 'אורח G-House'}
          </h1>
          <p className="text-sm text-[#49454F] mt-1">
            ברוך הבא למשק הבית המנוהל שלך. הנתונים והיעדים מעודכנים בזמן אמת.
          </p>
        </div>
        
        {/* Quick Action buttons */}
        <div className="flex flex-wrap items-center gap-3">
          <button
            id="quick-add-expense-btn"
            onClick={onOpenQuickExpense}
            className="bg-[#6750A4] text-white px-6 py-3 rounded-full flex items-center gap-2 shadow-md hover:bg-[#4F378B] transition-colors text-xs font-bold cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>הוספת הוצאה</span>
          </button>
          
          <button
            id="quick-add-task-btn"
            onClick={onOpenQuickTask}
            className="bg-[#F3EDF7] text-[#6750A4] px-6 py-3 rounded-full flex items-center gap-2 border border-[#CAC4D0] hover:bg-[#EADDFF] transition-colors text-xs font-bold cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>משימה חדשה</span>
          </button>

          <button
            id="dashboard-ai-agent-btn"
            onClick={onOpenAI}
            className="bg-[#03314B] text-white px-6 py-3 rounded-full flex items-center gap-2 shadow-md hover:opacity-95 transition-colors text-xs font-bold cursor-pointer"
          >
            <Sparkles className="w-4 h-4 text-amber-300 animate-pulse" />
            <span>סוכן ה-AI שלך</span>
          </button>
        </div>
      </header>

      {/* Grid of Indicator/Metric Cards matching the Vibrant Palette spec */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        
        {/* Expenses Card - Vibrant Blue Highlight */}
        <motion.div 
          whileHover={{ y: -3 }}
          onClick={() => onNavigate('expenses')}
          className="bg-[#E3F2FD] p-6 rounded-[32px] flex flex-col gap-2 shadow-sm border border-[#BBDEFB] cursor-pointer text-right"
        >
          <span className="text-[#0D47A1] font-bold text-sm">סך הוצאות החודש</span>
          <div className="text-3xl font-black text-[#0D47A1]">
            ₪{monthlyExpenses.toLocaleString(undefined, { minimumFractionDigits: 0 })}
          </div>
          <div className="flex items-center gap-2 text-xs text-[#0D47A1] opacity-90 mt-1">
            <span className="bg-white px-2.5 py-0.5 rounded-full font-bold">הוצאות פעילות</span>
          </div>
        </motion.div>

        {/* Tasks Card - Vibrant Orange Highlight */}
        <motion.div 
          whileHover={{ y: -3 }}
          onClick={() => onNavigate('tasks')}
          className="bg-[#FFF3E0] p-6 rounded-[32px] flex flex-col gap-2 shadow-sm border border-[#FFE0B2] cursor-pointer text-right"
        >
          <span className="text-[#E65100] font-bold text-sm">משימות לביצוע</span>
          <div className="text-3xl font-black text-[#E65100]">
            {pendingTasks.length}
          </div>
          <div className="flex items-center gap-2 text-xs text-[#E65100] opacity-90 mt-1">
            <span className="bg-white px-2.5 py-0.5 rounded-full font-bold">
              {pendingTasks.length === 0 ? 'הבית מאורגן ומסודר' : `${pendingTasks.length} משימות פתוחות`}
            </span>
          </div>
        </motion.div>

        {/* Status Budget Card - Vibrant Green Highlight */}
        <motion.div 
          whileHover={{ y: -3 }}
          onClick={() => onNavigate('budget')}
          className="bg-[#E8F5E9] p-6 rounded-[32px] flex flex-col gap-2 shadow-sm border border-[#C8E6C9] cursor-pointer text-right"
        >
          <span className="text-[#1B5E20] font-bold text-sm">סטטוס תקציב</span>
          <div className="text-3xl font-black text-[#1B5E20]">
            ₪{remainingBudget.toLocaleString()} פנוי
          </div>
          <div className="flex items-center gap-2 text-xs text-[#1B5E20] opacity-90 mt-1">
            <span className="bg-white px-2.5 py-0.5 rounded-full font-bold">
              מתוך ₪{totalBudgetLimit.toLocaleString()}
            </span>
          </div>
        </motion.div>

        {/* Plants Card - Lilac Vibrant theme color placeholder */}
        <motion.div 
          whileHover={{ y: -3 }}
          onClick={() => onNavigate('plants')}
          className="bg-[#F3EDF7] p-6 rounded-[32px] flex flex-col gap-2 shadow-sm border border-[#CAC4D0] cursor-pointer text-right"
        >
          <span className="text-[#6750A4] font-bold text-sm">טיפול בעציצים 🌿</span>
          <div className="text-3xl font-black text-[#21005D]">
            {thirstyPlants.length === 0 ? 'סטטוס תקין' : `${thirstyPlants.length} צמאים`}
          </div>
          <div className="flex items-center gap-2 text-xs text-[#6750A4] opacity-90 mt-1">
            <span className="bg-white px-2.5 py-0.5 rounded-full font-bold text-xs">
              {thirstyPlants.length === 0 ? 'הכל באחוז לחות גבוה' : 'דורשים השקייה דחופה!'}
            </span>
          </div>
        </motion.div>

      </div>

      {/* Main Body Layout Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Right side block - Recent Updates Container styled precisely to specification */}
        <div className="lg:col-span-2 bg-white rounded-[32px] p-8 border border-[#CAC4D0] shadow-sm flex flex-col">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-bold text-[#1D1B20]">עדכונים אחרונים</h2>
            <button 
              onClick={() => onNavigate('tasks')}
              className="text-[#6750A4] text-sm font-bold cursor-pointer hover:underline"
            >
              ראה הכל
            </button>
          </div>

          <div className="space-y-4">
            {recentActivities.length === 0 ? (
              <div className="text-center py-8 text-[#49454F] text-sm">
                אינכם רשומים לפעילויות עדיין. הוסיפו משימות או הוצאות כדי לעדכן.
              </div>
            ) : (
              recentActivities.map((act, index) => (
                <div 
                  key={index} 
                  className="flex items-center gap-4 p-4 rounded-2xl bg-[#F7F2FA] border border-transparent hover:border-[#6750A4] transition-all cursor-pointer"
                >
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center font-bold ${
                    act.type === 'expense' ? 'bg-[#FFD8E4] text-[#31111D]' : 'bg-[#D3E3FD] text-[#041E49]'
                  }`}>
                    {act.type === 'expense' ? (
                      <DollarSign className="w-5 h-5" />
                    ) : (
                      <CheckCircle2 className="w-5 h-5" />
                    )}
                  </div>
                  <div>
                    <p className="font-bold text-sm text-[#1D1B20]">{act.label}</p>
                    <p className="text-xs text-[#49454F] mt-0.5">{act.meta}</p>
                  </div>
                  <div className={`mr-auto font-bold text-sm ${act.isNegative ? 'text-[#B3261E]' : 'text-[#1B5E20]'}`}>
                    {act.amountText}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Left side block - Mini-AI Agent Card container matching the design layout */}
        <div className="bg-[#6750A4] rounded-[32px] p-8 text-white flex flex-col relative overflow-hidden shadow-lg min-h-[300px]">
          <div className="absolute top-0 right-0 w-32 h-32 bg-white opacity-5 rounded-full -mr-16 -mt-16"></div>
          
          <h2 className="text-xl font-bold mb-4 relative z-10 flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-amber-300 fill-amber-300" />
            <span>סוכן ה-AI המשפחתי</span>
          </h2>
          
          <div className="bg-white/10 rounded-2xl p-4 mb-6 backdrop-blur-sm relative z-10 text-right">
            <p className="text-sm leading-relaxed font-medium">
              "שלום! אני עוזר הבית החכם שלכם. שמתי לב שעשוי להיות לכם נוח לתזמן משימות ניקוי קרובות, או לעדכן את כמות המים הממוצעת לעציצי הסלון."
            </p>
          </div>
          
          <div className="mt-auto flex flex-col gap-3 relative z-10">
            <button 
              onClick={onOpenAI}
              className="w-full bg-white text-[#6750A4] py-3 rounded-full font-bold shadow-md text-sm cursor-pointer hover:bg-[#F3EDF7] transition-colors"
            >
              פתח שיחה עם השרקן AI
            </button>
            <button 
              onClick={() => onNavigate('plants')}
              className="w-full bg-[#EADDFF]/20 text-white py-3 rounded-full font-bold text-sm border border-white/20 hover:bg-white/10 transition-colors cursor-pointer"
            >
              השקה עציצים כעת
            </button>
          </div>
          
          <div className="absolute bottom-[-20px] left-[-20px] w-24 h-24 bg-[#D0BCFF] opacity-20 rounded-full"></div>
        </div>

      </div>

      {/* Segment secondary layout grids: detail status list of plants/budgets */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pb-4">
        
        {/* Plant moisture indexes */}
        <div className="bg-white p-6 rounded-[32px] border border-[#CAC4D0] shadow-sm">
          <h2 className="text-base font-bold text-[#1D1B20] mb-4">בריאות העציצים ורמות לחות</h2>
          
          {plants.length === 0 ? (
            <div className="text-center py-6 text-[#49454F] text-xs">
              טרם נוספו עציצים למערכת.
            </div>
          ) : (
            <div className="space-y-4">
              {plants.slice(0, 3).map((plant) => (
                <div key={plant.id} className="text-right">
                  <div className="flex items-center justify-between text-xs font-bold mb-1">
                    <span className="text-[#1D1B20]">{plant.name} • {plant.room}</span>
                    <span className={plant.moisture > 40 ? 'text-[#1B5E20]' : 'text-[#B3261E]'}>
                      {plant.moisture}% לחות
                    </span>
                  </div>
                  <div className="w-full bg-[#F0F4F9] h-2 rounded-full overflow-hidden">
                    <div 
                      className={`h-full rounded-full transition-all duration-500 ${
                        plant.moisture > 60 
                          ? 'bg-[#6750A4]' 
                          : plant.moisture > 40 
                          ? 'bg-[#1B5E20]' 
                          : 'bg-[#B3261E] animate-pulse'
                      }`}
                      style={{ width: `${plant.moisture}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Budget categories indexes */}
        <div className="bg-white p-6 rounded-[32px] border border-[#CAC4D0] shadow-sm">
          <h2 className="text-base font-bold text-[#1D1B20] mb-4">יעדי תקציב חודשיים חיוניים</h2>
          
          {budgetItems.length === 0 ? (
            <div className="text-center py-6 text-[#49454F] text-sm">
              לא הוגדרו יעדי קטגוריות החודש.
            </div>
          ) : (
            <div className="space-y-4">
              {budgetItems.slice(0, 3).map((item) => {
                const percent = Math.min(100, Math.round((item.spent / item.limit) * 100));
                return (
                  <div key={item.id} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-[#1D1B20]">{item.category}</span>
                      <span className="text-[#49454F]">₪{item.spent} / ₪{item.limit}</span>
                    </div>
                    <div className="w-full bg-[#F0F4F9] h-2 rounded-full overflow-hidden">
                      <div 
                        className={`h-full rounded-full ${percent > 90 ? 'bg-[#B3261E]' : percent > 75 ? 'bg-amber-500' : 'bg-[#6750A4]'}`}
                        style={{ width: `${percent}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

      </div>

    </div>
  );
}
