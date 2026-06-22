import React, { useState } from 'react';
import { 
  CheckSquare, 
  Plus, 
  Trash2, 
  Calendar, 
  User, 
  Check, 
  AlertCircle,
  Clock,
  RefreshCw,
  Sparkles
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Task, HouseholdMember } from '../types';

interface TasksProps {
  tasks: Task[];
  members: HouseholdMember[];
  onAddTask: (task: Omit<Task, 'createdBy' | 'assigneeName'> & { assigneeName: string }) => Promise<void>;
  onToggleTask: (id: string, completed: boolean) => Promise<void>;
  onDeleteTask: (id: string) => Promise<void>;
  onUpdateCalendarEventId: (id: string, eventId: string) => Promise<void>;
  googleAccessToken: string | null;
  onTriggerLogin: () => void;
  userPermissions: any;
}

export default function Tasks({
  tasks,
  members,
  onAddTask,
  onToggleTask,
  onDeleteTask,
  onUpdateCalendarEventId,
  googleAccessToken,
  onTriggerLogin,
  userPermissions
}: TasksProps) {
  const [title, setTitle] = useState('');
  const [assigneeUid, setAssigneeUid] = useState('');
  const [dueDate, setDueDate] = useState(new Date().toISOString().split('T')[0]);
  const [category, setCategory] = useState('נקיון ותחזוקה');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [syncingTaskId, setSyncingTaskId] = useState<string | null>(null);
  const [notification, setNotification] = useState<{ type: 'success' | 'error', text: string } | null>(null);

  const categories = [
    'נקיון ותחזוקה',
    'בישול וארוחות',
    'קניות וסידורים',
    'גינה ועציצים',
    'טיפול בילדים',
    'אחר'
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !dueDate) return;

    setIsSubmitting(true);
    try {
      const assignedMember = members.find(m => m.uid === assigneeUid);
      const assigneeName = assignedMember ? assignedMember.displayName : 'ללא שיוך';

      await onAddTask({
        title: title.trim(),
        assignee: assigneeUid,
        assigneeName,
        dueDate,
        completed: false,
        category
      });

      setTitle('');
      showNotice('success', 'המשימה התווספה למאגר המשפחתי!');
    } catch (err) {
      console.error(err);
      showNotice('error', 'ארעה שגיאה ברישום המשימה.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const showNotice = (type: 'success' | 'error', text: string) => {
    setNotification({ type, text });
    setTimeout(() => {
      setNotification(null);
    }, 4000);
  };

  const handleSyncToGoogleCalendar = async (task: Task) => {
    if (!googleAccessToken) {
      showNotice('error', 'ההרשאה ליומן אינה זמינה. אנא התחבר מחדש לגוגל.');
      onTriggerLogin();
      return;
    }

    if (!task.id) return;
    setSyncingTaskId(task.id);

    try {
      const parts = task.dueDate.split('-');
      const d = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
      d.setDate(d.getDate() + 1);
      const nextDayStr = d.toISOString().split('T')[0];

      const checkInEvent = {
        summary: `🏠 [G-House] מטלה: ${task.title}`,
        description: `משימה ביתית מחזורית.\nאחראי/ת ביצוע: ${task.assigneeName}\nסטטוס: ${task.completed ? 'הושלם' : 'ממתין לביצוע'}`,
        start: {
          date: task.dueDate
        },
        end: {
          date: nextDayStr
        }
      };

      const res = await fetch('https://www.googleapis.com/calendar/v3/calendars/primary/events', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${googleAccessToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(checkInEvent)
      });

      if (!res.ok) {
        throw new Error('Google Calendar HTTP output was not success');
      }

      const resData = await res.json();
      if (resData.id) {
        await onUpdateCalendarEventId(task.id, resData.id);
        showNotice('success', `המשימה ״${task.title}״ סונכרנה בהצלחה ליומן גוגל!`);
      } else {
        throw new Error('Event registration did not return event id');
      }
    } catch (err) {
      console.error(err);
      showNotice('error', 'סנכרון נכשל. בדוק הרשאות או תוקף חיבור יומן גוגל.');
    } finally {
      setSyncingTaskId(null);
    }
  };

  return (
    <div className="space-y-6 text-right" dir="rtl">
      {/* Header */}
      <div className="border-b border-[#CAC4D0]/30 pb-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-black text-[#1D1B20] tracking-tight flex items-center gap-2">
            <CheckSquare className="w-7 h-7 text-[#6750A4]" />
            <span>משימות ומטלות הבית</span>
          </h2>
          <p className="text-sm text-[#49454F] mt-1">נהלו, שייכו וסנכרנו את מטלות הבית מול יומן Google Calendar בזמן אמת.</p>
        </div>

        {/* Sync authentication indicator */}
        <div className="flex items-center gap-2 bg-white px-4 py-2.5 rounded-full border border-[#CAC4D0] shadow-sm shrink-0">
          <div className={`w-2.5 h-2.5 rounded-full ${googleAccessToken ? 'bg-[#1B5E20]' : 'bg-amber-400 animate-pulse'}`} />
          <span className="text-xs font-bold text-[#49454F]">
            {googleAccessToken ? 'חיבור ליומן גוגל פעיל' : 'חיבור ליומן לא מסונכרן'}
          </span>
        </div>
      </div>

      {/* Notifications */}
      <AnimatePresence>
        {notification && (
          <motion.div 
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className={`p-4 rounded-2xl flex items-center gap-2.5 text-xs font-bold leading-normal border shadow-sm ${
              notification.type === 'success' 
                ? 'bg-[#E8F5E9] border-[#C8E6C9] text-[#1B5E20]' 
                : 'bg-[#FFF3E0] border-[#FFE0B2] text-[#B3261E]'
            }`}
          >
            {notification.type === 'success' ? <Check className="w-5 h-5 shrink-0" /> : <AlertCircle className="w-5 h-5 shrink-0" />}
            <span>{notification.text}</span>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Task Append Form */}
        <div className="lg:col-span-4 bg-white p-6 rounded-[32px] border border-[#CAC4D0] shadow-sm self-start">
          <h3 className="text-base font-bold text-[#1D1B20] mb-4 flex items-center gap-1.5">
            <Plus className="w-5 h-5 text-[#6750A4]" />
            <span>הוספת מטלה משפחתית</span>
          </h3>

          {!userPermissions?.manageTasks ? (
            <div className="bg-[#FFF3E0] border border-[#FFE0B2] text-[#E65100] text-xs rounded-2xl p-4">
              אינך מורשה להוסיף משימות. פנה לבעל הבית החכם לעדכון הרשאות.
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Chore Title */}
              <div className="space-y-1">
                <label className="block text-xs font-bold text-[#49454F]">מהות המטלה / משימה</label>
                <input 
                  id="task-title-input"
                  type="text" 
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="לדוגמה: שטיפת כלים וניקוי מטבח..." 
                  className="w-full text-sm px-4 py-3 rounded-2xl border border-[#CAC4D0] focus:outline-none focus:ring-2 focus:ring-[#6750A4]/20 focus:border-[#6750A4] bg-white text-[#1D1B20]"
                  required
                />
              </div>

              {/* Assignee select */}
              <div className="space-y-1">
                <label className="block text-xs font-bold text-[#49454F]">שותף אחראי לביצוע</label>
                <select 
                  id="task-assignee-select"
                  value={assigneeUid}
                  onChange={(e) => setAssigneeUid(e.target.value)}
                  className="w-full text-sm px-4 py-3 rounded-2xl border border-[#CAC4D0] focus:outline-none focus:ring-2 focus:ring-[#6750A4]/20 focus:border-[#6750A4] bg-white text-[#1D1B20]"
                >
                  <option value="">ללא שיוך (כללי)</option>
                  {members.map(member => (
                    <option key={member.uid} value={member.uid}>{member.displayName} ({member.role === 'Owner' ? 'מנהל' : 'חבר'})</option>
                  ))}
                </select>
              </div>

              {/* Due Date & Category */}
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="block text-xs font-bold text-[#49454F]">תאריך סיום</label>
                  <input 
                    id="task-due-date-input"
                    type="date" 
                    value={dueDate}
                    onChange={(e) => setDueDate(e.target.value)}
                    className="w-full text-sm px-3 py-2.5 rounded-2xl border border-[#CAC4D0] focus:outline-none focus:ring-2 focus:ring-[#6750A4]/20 focus:border-[#6750A4] bg-white text-xs font-bold text-[#1D1B20]"
                    required
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-xs font-bold text-[#49454F]">סיווג קטגוריה</label>
                  <select 
                    id="task-category-select"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full text-xs font-bold px-3 py-2.5 rounded-2xl border border-[#CAC4D0] focus:outline-none focus:ring-2 focus:ring-[#6750A4]/20 focus:border-[#6750A4] bg-white text-[#1D1B20]"
                  >
                    {categories.map(cat => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>
              </div>

              <button
                id="submit-task-btn"
                type="submit"
                disabled={isSubmitting}
                className="w-full bg-[#6750A4] hover:bg-[#4F378B] text-white py-3 rounded-full text-sm font-bold shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer mt-2 disabled:opacity-50"
              >
                <span>{isSubmitting ? 'מוסיף...' : 'הוסף משימה לרשת'}</span>
              </button>
            </form>
          )}
        </div>

        {/* Chores Logs */}
        <div className="lg:col-span-8 bg-white p-6 rounded-[32px] border border-[#CAC4D0] shadow-sm">
          <h3 className="text-base font-bold text-[#1D1B20] mb-4 flex items-center gap-1.5">
            <CheckSquare className="w-5 h-5 text-[#6750A4]" />
            <span>סך כל מטלות משק הבית ({tasks.length})</span>
          </h3>

          {tasks.length === 0 ? (
            <div className="py-16 text-center text-[#49454F] text-sm">
              אין משימות במערכת. לחצו על ״הוספת משימה״ ליצירת משימה ראשונה!
            </div>
          ) : (
            <div className="space-y-3">
              {tasks.map((task) => {
                const isSynced = !!task.googleCalendarEventId;
                return (
                  <div 
                    key={task.id} 
                    className={`p-4 rounded-[24px] border transition-all flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 ${
                      task.completed 
                        ? 'bg-[#E8F5E9]/30 border-[#C8E6C9] opacity-80' 
                        : 'bg-white border-[#CAC4D0]/40 hover:border-[#CAC4D0]/80 shadow-sm'
                    }`}
                  >
                    {/* Checkbox and task text aligned RTL */}
                    <div className="flex items-start gap-3 flex-1 min-w-0 text-right">
                      <button
                        id={`toggle-task-btn-${task.id}`}
                        onClick={() => task.id && onToggleTask(task.id, !task.completed)}
                        disabled={!userPermissions?.manageTasks}
                        className={`mt-0.5 w-6 h-6 rounded-full border shrink-0 flex items-center justify-center transition-all cursor-pointer ${
                          task.completed 
                            ? 'bg-[#1B5E20] border-[#1B5E20] text-white scale-105' 
                            : 'border-[#CAC4D0] hover:border-[#1B5E20] hover:bg-[#E8F5E9]/20'
                        }`}
                      >
                        {task.completed && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                      </button>
                      
                      <div className="min-w-0 pr-1">
                        <p className={`text-sm font-bold text-[#1D1B20] leading-tight ${task.completed ? 'line-through text-gray-400' : ''}`}>
                          {task.title}
                        </p>
                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 mt-2">
                          <span className="text-[10px] bg-[#F3EDF7] text-[#49454F] px-2.5 py-0.5 rounded-full font-bold">
                            {task.category}
                          </span>
                          <span className="text-[10px] text-[#49454F] flex items-center gap-1 font-medium">
                            <User className="w-3 h-3 text-[#CAC4D0]" />
                            אחראי/ת: {task.assigneeName}
                          </span>
                          <span className="text-[10px] text-[#49454F] flex items-center gap-1 font-medium">
                            <Clock className="w-3 h-3 text-[#CAC4D0]" />
                            יעד: <strong className="font-mono">{task.dueDate}</strong>
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Left Action Buttons (Sync and Delete) */}
                    <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                      {/* Google Calendar Sync button */}
                      <button
                        id={`sync-calendar-btn-${task.id}`}
                        onClick={() => handleSyncToGoogleCalendar(task)}
                        disabled={syncingTaskId !== null}
                        className={`flex items-center gap-1 px-3 py-1.5 rounded-full text-[10px] font-bold shadow-sm transition-all cursor-pointer ${
                          isSynced 
                            ? 'bg-[#E8F5E9] text-[#1B5E20] font-black border border-[#C8E6C9]' 
                            : 'bg-[#EADDFF] text-[#21005D] border border-[#CAC4D0]/20 hover:bg-[#6750A4] hover:text-white'
                        }`}
                        title={isSynced ? "סונכרן בהצלחה לגוגל" : "שלח כאירוע ליומן גוגל"}
                      >
                        {syncingTaskId === task.id ? (
                          <RefreshCw className="w-3 h-3 animate-spin" />
                        ) : (
                          <Calendar className="w-3 h-3 shrink-0" />
                        )}
                        <span>{isSynced ? 'סונכרן ליומן גוגל' : 'סנכרן ליומן'}</span>
                      </button>

                      {/* Delete */}
                      <button
                        id={`delete-task-btn-${task.id}`}
                        onClick={() => task.id && onDeleteTask(task.id)}
                        disabled={!userPermissions?.manageTasks}
                        className="p-1.5 text-[#B3261E] hover:bg-red-50 rounded-full transition-all disabled:opacity-35 disabled:hover:bg-transparent cursor-pointer animate-none"
                        title="מחק משימה"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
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
