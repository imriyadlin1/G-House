import React, { useState } from 'react';
import { 
  LayoutDashboard, 
  Receipt, 
  CheckSquare, 
  PiggyBank, 
  Flower2, 
  Settings as SettingsIcon, 
  LogOut, 
  Menu, 
  X,
  Sparkles,
  UserCheck
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { HouseholdMember } from '../types';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  currentUser: any;
  memberInfo: HouseholdMember | null;
  onLogout: () => void;
  onOpenChat: () => void;
}

export default function Sidebar({
  activeTab,
  setActiveTab,
  currentUser,
  memberInfo,
  onLogout,
  onOpenChat
}: SidebarProps) {
  const [isOpen, setIsOpen] = useState(false);

  const menuItems = [
    { id: 'dashboard', label: 'לוח בקרה', icon: LayoutDashboard },
    { id: 'expenses', label: 'ניהול הוצאות', icon: Receipt },
    { id: 'tasks', label: 'משימות ומטלות', icon: CheckSquare },
    { id: 'budget', label: 'ניהול תקציב', icon: PiggyBank },
    { id: 'plants', label: 'טיפול בעציצים', icon: Flower2 },
    { id: 'settings', label: 'הגדרות', icon: SettingsIcon },
  ];

  const sidebarContent = (
    <div className="h-full flex flex-col justify-between bg-white border-l border-[#CAC4D0] shadow-sm p-6 w-72 text-right" dir="rtl">
      <div>
        {/* Logo and App Title */}
        <div className="flex items-center justify-between pb-6 mb-4 border-b border-[#CAC4D0]/40">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-[#6750A4] rounded-xl flex items-center justify-center text-white font-bold text-xl shadow-sm">
              <span>G</span>
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-[#6750A4]">G-House</h1>
            </div>
          </div>
          {/* Close button for mobile inside the sidebar */}
          <button 
            id="close-sidebar-btn"
            onClick={() => setIsOpen(false)} 
            className="md:hidden p-1.5 rounded-full hover:bg-[#F3EDF7] text-[#49454F]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Menu */}
        <nav className="space-y-2 px-1">
          {menuItems.map((item) => {
            const IconComponent = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                id={`sidebar-item-${item.id}`}
                key={item.id}
                onClick={() => {
                  setActiveTab(item.id);
                  setIsOpen(false);
                }}
                className={`w-full flex items-center gap-4 px-4 py-3 rounded-full text-right transition-colors font-medium text-sm cursor-pointer ${
                  isActive 
                    ? 'bg-[#EADDFF] text-[#21005D]' 
                    : 'text-[#49454F] hover:bg-[#F3EDF7]'
                }`}
              >
                <IconComponent className={`w-5 h-5 ${isActive ? 'text-[#21005D]' : 'text-[#49454F]'}`} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* User Session Footer */}
      <div className="pt-4 border-t border-[#CAC4D0]/50 space-y-4">
        {currentUser && (
          <div className="bg-[#F3EDF7] rounded-3xl p-4 flex flex-col justify-center items-start gap-1 border border-[#CAC4D0]/20">
            <div className="flex items-center gap-3 w-full">
              {currentUser.photoURL ? (
                <img 
                  src={currentUser.photoURL} 
                  alt="Avatar" 
                  className="w-10 h-10 rounded-full border border-[#CAC4D0]"
                  referrerPolicy="no-referrer"
                />
              ) : (
                <div className="w-10 h-10 rounded-full bg-[#E8DEF8] text-[#21005D] flex items-center justify-center font-bold text-sm uppercase shrink-0">
                  {currentUser.displayName ? currentUser.displayName.slice(0, 2) : (currentUser.email ? currentUser.email.slice(0, 2) : 'אכ')}
                </div>
              )}
              <div className="text-right flex-1 min-w-0">
                <p className="text-sm font-bold text-[#1D1B20] truncate">{currentUser.displayName || 'משתמש G-House'}</p>
                <p className="text-xs text-[#49454F] truncate">{currentUser.email}</p>
              </div>
            </div>
            
            {memberInfo && (
              <div className="mt-2 w-full flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#EADDFF] text-[#21005D] text-xs font-bold self-start justify-center">
                <UserCheck className="w-3.5 h-3.5" />
                <span>{memberInfo.role === 'Owner' ? 'מנהל משק בית' : 'חבר משק בית'}</span>
              </div>
            )}
          </div>
        )}

        <button
          id="logout-btn"
          onClick={onLogout}
          className="w-full flex items-center gap-3 px-4 py-3 rounded-full text-right text-[#B3261E] hover:bg-red-50 hover:text-red-700 transition-colors font-medium text-sm cursor-pointer"
        >
          <LogOut className="w-5 h-5" />
          <span>התנתק מהמערכת</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile Top Bar */}
      <div className="md:hidden flex items-center justify-between bg-white border-b border-[#CAC4D0] shadow-sm px-4 py-3 w-full sticky top-0 z-50 text-right animate-none" dir="rtl">
        <button 
          id="menu-trigger-btn"
          onClick={() => setIsOpen(true)} 
          className="p-1.5 rounded-full hover:bg-[#F3EDF7] text-[#49454F] cursor-pointer"
        >
          <Menu className="w-6 h-6" />
        </button>
        <span className="text-lg font-bold text-[#6750A4] tracking-tight flex items-center gap-1.5">
          <Sparkles className="w-4 h-4 text-[#6750A4]" />
          G-House
        </span>
        <button
          id="mobile-chat-trigger-btn"
          onClick={onOpenChat}
          className="w-8 h-8 rounded-full bg-[#6750A4] text-white flex items-center justify-center hover:bg-opacity-90 shadow-sm cursor-pointer"
        >
          <Sparkles className="w-4 h-4" />
        </button>
      </div>

      {/* Desktop Persistent Sidebar */}
      <aside className="hidden md:block h-screen w-72 shrink-0 sticky top-0" dir="rtl">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer (Overlay & Menu Container) */}
      <AnimatePresence>
        {isOpen && (
          <div className="fixed inset-0 z-50 md:hidden flex justify-end">
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.5 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsOpen(false)}
              className="fixed inset-0 bg-black"
            />
            
            {/* Drawer Area */}
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="relative z-10 h-full w-72 shadow-2xl"
            >
              {sidebarContent}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
