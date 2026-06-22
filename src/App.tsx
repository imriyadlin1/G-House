import React, { useState, useEffect } from 'react';
import { 
  onSnapshot, 
  collection, 
  doc, 
  setDoc, 
  addDoc, 
  deleteDoc, 
  updateDoc, 
  getDoc,
  getDocs 
} from 'firebase/firestore';
import { User } from 'firebase/auth';
import { db, initAuth, googleSignIn, logout, handleFirestoreError, OperationType } from './lib/firebase';
import { 
  Expense, 
  Task, 
  Plant, 
  BudgetItem, 
  HouseholdMember, 
  AppSettings, 
  UserPermissions 
} from './types';

// Import our modular screens
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import Expenses from './components/Expenses';
import Tasks from './components/Tasks';
import Budget from './components/Budget';
import Plants from './components/Plants';
import Settings from './components/Settings';
import Chatbot from './components/Chatbot';
import { AnimatePresence } from 'motion/react';

// Icons
import { Sparkles, Calendar, Loader, AlertTriangle, ShieldAlert } from 'lucide-react';

const DEFAULT_PERMISSIONS: UserPermissions = {
  manageExpenses: true,
  manageTasks: true,
  manageBudget: true,
  managePlants: true,
  manageSettings: false
};

const DEFAULT_SYSTEM_PROMPT = `אתה עוזר הבית החכם G-House, מומחה לניהול ביתי, טיפול בעציצים, בישול וכלכלת המשפחה. 
ענה תמיד בעברית רהוטה, ידידותית ומקצועית. עזור למשפחה לנהל את המשימות שלהם, תן להם עצות מעשיות בהתאם לשאלות שלהם.
אל תלרפפ, אל תציג לוגים של מערכת ותהיה חם ואדיב.`;

export default function App() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [googleAccessToken, setGoogleAccessToken] = useState<string | null>(null);
  const [needsAuth, setNeedsAuth] = useState(true);
  const [isLoadingAuth, setIsLoadingAuth] = useState(true);

  // Active Tab
  const [activeTab, setActiveTab] = useState('dashboard');
  const [isAIChatOpen, setIsAIChatOpen] = useState(false);

  // Live collections state
  const [members, setMembers] = useState<HouseholdMember[]>([]);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [plants, setPlants] = useState<Plant[]>([]);
  const [budgetItems, setBudgetItems] = useState<BudgetItem[]>([]);
  const [appSettings, setAppSettings] = useState<AppSettings | null>(null);

  // Logged-in member specific details
  const [memberInfo, setMemberInfo] = useState<HouseholdMember | null>(null);
  const [isDbReady, setIsDbReady] = useState(false);

  // 1. Listen to Auth state changes
  useEffect(() => {
    const unsub = initAuth(
      (user, token) => {
        setCurrentUser(user);
        if (token) setGoogleAccessToken(token);
        setNeedsAuth(false);
        setIsLoadingAuth(false);
      },
      () => {
        setCurrentUser(null);
        setGoogleAccessToken(null);
        setNeedsAuth(true);
        setIsLoadingAuth(false);
      }
    );
    return () => unsub();
  }, []);

  // 2. Trigger google sign-in popup
  const handleLogin = async () => {
    try {
      const result = await googleSignIn();
      if (result) {
        setCurrentUser(result.user);
        setGoogleAccessToken(result.accessToken);
        setNeedsAuth(false);
      }
    } catch (err) {
      console.error('Google authorization failed:', err);
    }
  };

  // 3. Register user and setup database once logged in
  useEffect(() => {
    if (!currentUser) {
      setIsDbReady(false);
      setMemberInfo(null);
      return;
    }

    const setupDatabaseSync = async () => {
      try {
        // Create user entry in 'household_members' if not exist
        const memberDocRef = doc(db, 'household_members', currentUser.uid);
        let memberDocSnap;
        try {
          memberDocSnap = await getDoc(memberDocRef);
        } catch (err) {
          handleFirestoreError(err, OperationType.GET, `household_members/${currentUser.uid}`);
          return;
        }

        let memberData: HouseholdMember;

        if (!memberDocSnap.exists()) {
          // Fetch all current members to determine if first user (Owner)
          let membersSnapshot;
          try {
            membersSnapshot = await getDocs(collection(db, 'household_members'));
          } catch (err) {
            handleFirestoreError(err, OperationType.GET, 'household_members');
            return;
          }
          const isEmpty = membersSnapshot.empty;
          const role = isEmpty ? 'Owner' : 'Member';
          const permissions: UserPermissions = isEmpty 
            ? { manageExpenses: true, manageTasks: true, manageBudget: true, managePlants: true, manageSettings: true }
            : { ...DEFAULT_PERMISSIONS };

          memberData = {
            uid: currentUser.uid,
            email: currentUser.email || '',
            displayName: currentUser.displayName || 'משתמש G-House',
            role,
            permissions
          };

          try {
            await setDoc(memberDocRef, memberData);
          } catch (err) {
            handleFirestoreError(err, OperationType.WRITE, `household_members/${currentUser.uid}`);
            return;
          }
        } else {
          memberData = memberDocSnap.data() as HouseholdMember;
        }

        setMemberInfo(memberData);

        // Seed App Settings config doc if empty (Decoupled AI)
        const settingsDocRef = doc(db, 'app_settings', 'config');
        let settingsDoc;
        try {
          settingsDoc = await getDoc(settingsDocRef);
        } catch (err) {
          handleFirestoreError(err, OperationType.GET, 'app_settings/config');
          return;
        }
        if (!settingsDoc.exists()) {
          try {
            await setDoc(settingsDocRef, {
              prompt_instruction: DEFAULT_SYSTEM_PROMPT,
              welcome_message: 'שלום! אני עוזר ה-AI של G-House. איך אוכל לעזור לך לנהל את משק הבית היום? 🏠',
              model_name: 'gemini-3.5-flash'
            });
          } catch (err) {
            handleFirestoreError(err, OperationType.WRITE, 'app_settings/config');
            return;
          }
        }

        // Seed Default Budgets if empty
        const budgetColRef = collection(db, 'budget_limits');
        let budgetSnapIdx;
        try {
          budgetSnapIdx = await getDocs(budgetColRef);
        } catch (err) {
          handleFirestoreError(err, OperationType.GET, 'budget_limits');
          return;
        }
        if (budgetSnapIdx.empty) {
          const defaultBudgets = [
            { category: 'מזון וסופרמרקט', limit: 2500, spent: 0 },
            { category: 'דיור וחשבונות', limit: 4000, spent: 0 },
            { category: 'פנאי ובילויים', limit: 1200, spent: 0 },
            { category: 'רכב ותחבורה', limit: 1500, spent: 0 },
            { category: 'קניות לבית', limit: 800, spent: 0 },
            { category: 'בריאות וחינוך', limit: 1000, spent: 0 },
            { category: 'אחר', limit: 500, spent: 0 }
          ];
          for (const item of defaultBudgets) {
            try {
              await setDoc(doc(db, 'budget_limits', item.category), item);
            } catch (err) {
              handleFirestoreError(err, OperationType.WRITE, `budget_limits/${item.category}`);
              return;
            }
          }
        }

        // Seed Default Plants if empty
        const plantsColRef = collection(db, 'plants');
        let plantsSnap;
        try {
          plantsSnap = await getDocs(plantsColRef);
        } catch (err) {
          handleFirestoreError(err, OperationType.GET, 'plants');
          return;
        }
        if (plantsSnap.empty) {
          const defaultPlants = [
            { name: 'מונסטרה ענקית', room: 'סלון', moisture: 75, light: 'בינוני', lastWatered: new Date().toISOString() },
            { name: 'סלפינג פוטוס', room: 'מטבח', moisture: 35, light: 'נמוך', lastWatered: new Date().toISOString() },
            { name: 'סנסיוורה (לשון החמות)', room: 'חדר שינה', moisture: 82, light: 'בינוני', lastWatered: new Date().toISOString() }
          ];
          for (const pl of defaultPlants) {
            try {
              await addDoc(plantsColRef, pl);
            } catch (err) {
              handleFirestoreError(err, OperationType.CREATE, 'plants');
              return;
            }
          }
        }

        // Seed Default Tasks if empty
        const tasksColRef = collection(db, 'tasks');
        let tasksSnap;
        try {
          tasksSnap = await getDocs(tasksColRef);
        } catch (err) {
          handleFirestoreError(err, OperationType.GET, 'tasks');
          return;
        }
        if (tasksSnap.empty) {
          const defaultTasks = [
            { title: 'שטיפת כלים וניקוי הכיור במטבח', assignee: currentUser.uid, assigneeName: currentUser.displayName || 'מישהו', dueDate: new Date().toISOString().split('T')[0], completed: false, category: 'בישול וארוחות', createdBy: currentUser.uid },
            { title: 'השקיית העציצים הצמאים במרפסת', assignee: '', assigneeName: 'ללא שיוך', dueDate: new Date().toISOString().split('T')[0], completed: false, category: 'גינה ועציצים', createdBy: currentUser.uid }
          ];
          for (const tsk of defaultTasks) {
            try {
              await addDoc(tasksColRef, tsk);
            } catch (err) {
              handleFirestoreError(err, OperationType.CREATE, 'tasks');
              return;
            }
          }
        }

        // Set DB ready so listeners can safely subscribe with valid exists() results in checks
        setIsDbReady(true);
      } catch (err) {
        console.error('Unexpected error during database initialization:', err);
      }
    };

    setupDatabaseSync();
  }, [currentUser]);

  // 4. Real-time synchronizers subscriptions once profile holds and isDbReady is validated
  useEffect(() => {
    if (!currentUser || !isDbReady) return;

    const unsubMembers = onSnapshot(collection(db, 'household_members'), (snap) => {
      const data: HouseholdMember[] = [];
      snap.forEach(doc => {
        data.push(doc.data() as HouseholdMember);
        if (doc.id === currentUser.uid) {
          setMemberInfo(doc.data() as HouseholdMember);
        }
      });
      setMembers(data);
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, 'household_members');
    });

    const unsubExpenses = onSnapshot(collection(db, 'expenses'), (snap) => {
      const data: Expense[] = [];
      snap.forEach(doc => {
        data.push({ id: doc.id, ...doc.data() } as Expense);
      });
      setExpenses(data);
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, 'expenses');
    });

    const unsubTasks = onSnapshot(collection(db, 'tasks'), (snap) => {
      const data: Task[] = [];
      snap.forEach(doc => {
        data.push({ id: doc.id, ...doc.data() } as Task);
      });
      setTasks(data);
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, 'tasks');
    });

    const unsubPlants = onSnapshot(collection(db, 'plants'), (snap) => {
      const data: Plant[] = [];
      snap.forEach(doc => {
        data.push({ id: doc.id, ...doc.data() } as Plant);
      });
      setPlants(data);
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, 'plants');
    });

    const unsubBudget = onSnapshot(collection(db, 'budget_limits'), (snap) => {
      const data: BudgetItem[] = [];
      snap.forEach(doc => {
        data.push({ id: doc.id, ...doc.data() } as BudgetItem);
      });
      setBudgetItems(data);
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, 'budget_limits');
    });

    const unsubSettings = onSnapshot(doc(db, 'app_settings', 'config'), (snap) => {
      if (snap.exists()) {
        setAppSettings(snap.data() as AppSettings);
      }
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, 'app_settings/config');
    });

    return () => {
      unsubMembers();
      unsubExpenses();
      unsubTasks();
      unsubPlants();
      unsubBudget();
      unsubSettings();
    };
  }, [currentUser, isDbReady]);

  // Recalculate spending on updates to refresh 'budget_limits'
  useEffect(() => {
    if (expenses.length === 0 || budgetItems.length === 0) return;

    // Check if we need to update category spendings
    const updateSpentAmounts = async () => {
      for (const item of budgetItems) {
        const total = expenses
          .filter(e => e.category === item.category)
          .reduce((sum, e) => sum + e.amount, 0);

        if (total !== item.spent) {
          await updateDoc(doc(db, 'budget_limits', item.category), { spent: total });
        }
      }
    };

    updateSpentAmounts().catch(console.error);
  }, [expenses, budgetItems]);

  // Handle Logout
  const handleSignOut = async () => {
    await logout();
    setCurrentUser(null);
    setGoogleAccessToken(null);
    setNeedsAuth(true);
  };

  // --- Firestore Operations passed into Screens ---

  // Add Expense
  const handleAddExpense = async (expData: Omit<Expense, 'createdBy' | 'createdByName'>) => {
    if (!currentUser) return;
    await addDoc(collection(db, 'expenses'), {
      ...expData,
      createdBy: currentUser.uid,
      createdByName: currentUser.displayName || 'משתמש G-House'
    });
  };

  // Delete Expense
  const handleDeleteExpense = async (id: string) => {
    await deleteDoc(doc(db, 'expenses', id));
  };

  // Add Task
  const handleAddTask = async (taskData: Omit<Task, 'createdBy'>) => {
    if (!currentUser) return;
    await addDoc(collection(db, 'tasks'), {
      ...taskData,
      createdBy: currentUser.uid
    });
  };

  // Toggle Task Completion
  const handleToggleTask = async (id: string, completed: boolean) => {
    await updateDoc(doc(db, 'tasks', id), { completed });
  };

  // Delete Task
  const handleDeleteTask = async (id: string) => {
    await deleteDoc(doc(db, 'tasks', id));
  };

  // Update Google Calendar Event ID
  const handleUpdateCalendarEventId = async (id: string, eventId: string) => {
    await updateDoc(doc(db, 'tasks', id), { googleCalendarEventId: eventId });
  };

  // Add Plant
  const handleAddPlant = async (plantData: Omit<Plant, 'id'>) => {
    await addDoc(collection(db, 'plants'), plantData);
  };

  // Water Plant
  const handleWaterPlant = async (id: string) => {
    await updateDoc(doc(db, 'plants', id), {
      moisture: Math.floor(Math.random() * 5) + 93, // Boost moisture to 93-98%
      lastWatered: new Date().toISOString()
    });
  };

  // Delete Plant
  const handleDeletePlant = async (id: string) => {
    await deleteDoc(doc(db, 'plants', id));
  };

  // Update Budget limit
  const handleUpdateBudgetLimit = async (category: string, newLimit: number) => {
    await updateDoc(doc(db, 'budget_limits', category), { limit: newLimit });
  };

  // RBAC Permission updates (By Owner)
  const handleUpdateMemberPermissions = async (uid: string, permissions: UserPermissions) => {
    await updateDoc(doc(db, 'household_members', uid), { permissions });
  };

  // RBAC Role updates (By Owner)
  const handleUpdateMemberRole = async (uid: string, role: HouseholdMember['role']) => {
    await updateDoc(doc(db, 'household_members', uid), { role });
  };

  // App settings save (By Owner)
  const handleUpdateAppSettings = async (settings: AppSettings) => {
    await setDoc(doc(db, 'app_settings', 'config'), settings);
  };

  // Active Permissions of current logged-in user
  const currentPermissions = memberInfo?.permissions || {
    manageExpenses: true,
    manageTasks: true,
    manageBudget: true,
    managePlants: true,
    manageSettings: false
  };

  // Core loading state
  if (isLoadingAuth || (currentUser && !isDbReady)) {
    return (
      <div className="h-screen w-full flex items-center justify-center bg-[#f7f9fc]">
        <div className="text-center space-y-4">
          <Loader className="w-10 h-10 animate-spin text-m3-primary mx-auto" />
          <p className="text-sm font-bold text-gray-500">טוען את משק הבית G-House...</p>
        </div>
      </div>
    );
  }

  // Auth/Login view splash
  if (needsAuth || !currentUser) {
    return (
      <div className="h-screen w-full flex items-center justify-center bg-gradient-to-tr from-[#1a73e8]/5 to-white px-4 text-right" dir="rtl">
        <div className="max-w-md w-full bg-white border border-m3-outline/40 shadow-2xl rounded-3xl p-8 flex flex-col items-center">
          
          <div className="w-16 h-16 rounded-3xl bg-m3-primary-container flex items-center justify-center text-m3-primary mb-6 shadow-md shadow-m3-primary/15">
            <Sparkles className="w-8 h-8" />
          </div>

          <h1 className="text-2xl font-black text-gray-950 tracking-tight text-center mb-1">G-House</h1>
          <p className="text-xs text-m3-secondary font-bold text-center mb-6">מערכת ניהול תקציב, מטלות, השקייה וסנכרון זמני הבית</p>

          <div className="bg-m3-surface-variant p-4 rounded-2xl w-full mb-6 border border-m3-outline/25">
            <p className="text-xs text-gray-700 font-medium leading-relaxed">
              אנא התחבר עם חשבון גוגל כדי להסתנכרן ישירות מול Firestore ו-Google Calendar. המשתמש הראשון יוגדר אוטומטית כ-<strong>מנהל הבית</strong>.
            </p>
          </div>

          {/* Styled Google Login button aligning with instructions */}
          <button 
            id="google-signin-btn"
            onClick={handleLogin} 
            className="w-full flex items-center justify-center gap-3 bg-white border border-m3-outline hover:bg-m3-secondary-container text-gray-700 font-bold px-6 py-3.5 rounded-full shadow-sm hover:shadow transition-all text-xs cursor-pointer"
          >
            <svg version="1.1" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" className="w-5 h-5 shrink-0 block">
              <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"></path>
              <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"></path>
              <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"></path>
              <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"></path>
            </svg>
            <span>התחבר עם חשבון Google</span>
          </button>
        </div>
      </div>
    );
  }

  // Primary App shell
  return (
    <div className="min-h-screen bg-[#f7f9fc] flex flex-col md:flex-row-reverse" dir="rtl">
      
      {/* Dynamic RTL Sidebar navigation bar */}
      <Sidebar 
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        currentUser={currentUser}
        memberInfo={memberInfo}
        onLogout={handleSignOut}
        onOpenChat={() => setIsAIChatOpen(true)}
      />

      {/* Main Content Area */}
      <main className="flex-1 p-4 md:p-8 max-w-7xl mx-auto w-full overflow-x-hidden">
        
        {/* Render Active View Segment */}
        {activeTab === 'dashboard' && (
          <Dashboard 
            expenses={expenses}
            tasks={tasks}
            plants={plants}
            budgetItems={budgetItems}
            currentUser={currentUser}
            onNavigate={(tb) => setActiveTab(tb)}
            onOpenQuickTask={() => setActiveTab('tasks')}
            onOpenQuickExpense={() => setActiveTab('expenses')}
            onOpenAI={() => setIsAIChatOpen(true)}
          />
        )}

        {activeTab === 'expenses' && (
          <Expenses 
            expenses={expenses}
            onAddExpense={handleAddExpense}
            onDeleteExpense={handleDeleteExpense}
            currentUser={currentUser}
            userPermissions={currentPermissions}
          />
        )}

        {activeTab === 'tasks' && (
          <Tasks 
            tasks={tasks}
            members={members}
            onAddTask={handleAddTask}
            onToggleTask={handleToggleTask}
            onDeleteTask={handleDeleteTask}
            onUpdateCalendarEventId={handleUpdateCalendarEventId}
            googleAccessToken={googleAccessToken}
            onTriggerLogin={handleLogin}
            userPermissions={currentPermissions}
          />
        )}

        {activeTab === 'budget' && (
          <Budget 
            budgetItems={budgetItems}
            onUpdateBudgetLimit={handleUpdateBudgetLimit}
            userPermissions={currentPermissions}
          />
        )}

        {activeTab === 'plants' && (
          <Plants 
            plants={plants}
            onAddPlant={handleAddPlant}
            onWaterPlant={handleWaterPlant}
            onDeletePlant={handleDeletePlant}
            userPermissions={currentPermissions}
          />
        )}

        {activeTab === 'settings' && (
          <Settings 
            members={members}
            appSettings={appSettings}
            onUpdateMemberPermissions={handleUpdateMemberPermissions}
            onUpdateMemberRole={handleUpdateMemberRole}
            onUpdateAppSettings={handleUpdateAppSettings}
            currentUserUid={currentUser.uid}
            currentUserRole={memberInfo?.role || 'Member'}
          />
        )}

      </main>

      {/* Floating Action Button for Chatbot */}
      {!isAIChatOpen && (
        <button
          id="floating-ai-agent-fab"
          onClick={() => setIsAIChatOpen(true)}
          className="fixed bottom-6 right-6 z-40 bg-m3-primary hover:bg-opacity-90 text-white p-4 rounded-full shadow-2xl hover:scale-105 active:scale-95 transition-all flex items-center justify-center gap-2 cursor-pointer group"
          title="פתח עוזר בינה מלאכותית"
        >
          <Sparkles className="w-6 h-6 animate-pulse" />
          <span className="max-w-0 overflow-hidden group-hover:max-w-xs transition-all duration-300 ease-out text-xs font-bold whitespace-nowrap">
            עוזר AI
          </span>
        </button>
      )}

      {/* Sliding multi-turn AI chat sheet */}
      <AnimatePresence>
        {isAIChatOpen && (
          <Chatbot 
            onClose={() => setIsAIChatOpen(false)}
            appSettings={appSettings}
          />
        )}
      </AnimatePresence>

    </div>
  );
}
