export type Role = 'Owner' | 'Member';

export interface UserPermissions {
  manageExpenses: boolean;
  manageTasks: boolean;
  manageBudget: boolean;
  managePlants: boolean;
  manageSettings: boolean;
}

export interface HouseholdMember {
  uid: string;
  email: string;
  displayName: string;
  role: Role;
  permissions: UserPermissions;
}

export interface Expense {
  id?: string;
  title: string;
  amount: number;
  category: string;
  date: string;
  createdBy: string;
  createdByName: string;
}

export interface Task {
  id?: string;
  title: string;
  assignee: string;
  assigneeName: string;
  dueDate: string;
  completed: boolean;
  category: string;
  googleCalendarEventId?: string;
  createdBy: string;
}

export interface Plant {
  id?: string;
  name: string;
  room: string;
  moisture: number; // Percentage (0-100)
  light: 'נמוך' | 'בינוני' | 'גבוה';
  lastWatered: string; // Date ISO
}

export interface BudgetItem {
  id?: string;
  category: string;
  limit: number;
  spent: number;
}

export interface AppSettings {
  prompt_instruction: string;
  welcome_message: string;
  model_name: string;
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
  timestamp: string;
}
