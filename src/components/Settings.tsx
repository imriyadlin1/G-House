import React, { useState, useEffect } from 'react';
import { 
  Settings as SettingsIcon, 
  Sparkles, 
  Users, 
  Check, 
  ToggleLeft,
  ToggleRight
} from 'lucide-react';
import { HouseholdMember, AppSettings } from '../types';

interface SettingsProps {
  members: HouseholdMember[];
  appSettings: AppSettings | null;
  onUpdateMemberPermissions: (uid: string, permissions: HouseholdMember['permissions']) => Promise<void>;
  onUpdateMemberRole: (uid: string, role: HouseholdMember['role']) => Promise<void>;
  onUpdateAppSettings: (settings: AppSettings) => Promise<void>;
  currentUserUid: string;
  currentUserRole: 'Owner' | 'Member';
}

export default function Settings({
  members,
  appSettings,
  onUpdateMemberPermissions,
  onUpdateMemberRole,
  onUpdateAppSettings,
  currentUserUid,
  currentUserRole
}: SettingsProps) {
  const [prompt, setPrompt] = useState('');
  const [welcome, setWelcome] = useState('');
  const [modelName, setModelName] = useState('gemini-3.5-flash');
  const [isUpdatingAI, setIsUpdatingAI] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState('');

  const isOwner = currentUserRole === 'Owner';

  useEffect(() => {
    if (appSettings) {
      setPrompt(appSettings.prompt_instruction || '');
      setWelcome(appSettings.welcome_message || '');
      setModelName(appSettings.model_name || 'gemini-3.5-flash');
    }
  }, [appSettings]);

  const handleAISave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsUpdatingAI(true);
    try {
      await onUpdateAppSettings({
        prompt_instruction: prompt.trim(),
        welcome_message: welcome.trim(),
        model_name: modelName
      });
      setSaveSuccess('הגדרות סוכן ה-AI עודכנו בהצלחה בבסיס הנתונים!');
      setTimeout(() => setSaveSuccess(''), 3000);
    } catch (err) {
      console.error(err);
    } finally {
      setIsUpdatingAI(false);
    }
  };

  const handleTogglePermission = async (member: HouseholdMember, key: keyof HouseholdMember['permissions']) => {
    if (!isOwner) return;
    const updatedPermissions = {
      ...member.permissions,
      [key]: !member.permissions[key]
    };
    await onUpdateMemberPermissions(member.uid, updatedPermissions);
  };

  const handleRoleToggle = async (member: HouseholdMember) => {
    if (!isOwner) return;
    if (member.uid === currentUserUid) return;

    const nextRole = member.role === 'Owner' ? 'Member' : 'Owner';
    await onUpdateMemberRole(member.uid, nextRole);
  };

  return (
    <div className="space-y-6 text-right" dir="rtl">
      {/* Title */}
      <div className="border-b border-[#CAC4D0]/30 pb-4">
        <h2 className="text-2xl font-black text-[#1D1B20] tracking-tight flex items-center gap-2">
          <SettingsIcon className="w-7 h-7 text-[#6750A4]" />
          <span>הגדרות מערכת והרשאות (RBAC)</span>
        </h2>
        <p className="text-sm text-[#49454F] mt-1">נהלו את מפת הרשאות המשתמשים בבית ועדכנו את הנחיות סוכן ה-AI הדינמיות.</p>
      </div>

      {saveSuccess && (
        <div className="p-3 bg-[#E8F5E9] border border-[#C8E6C9] text-[#1B5E20] rounded-2xl text-xs font-bold text-center flex items-center justify-center gap-1.5 animate-bounce">
          <Check className="w-4 h-4" />
          <span>{saveSuccess}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Decoupled AI Settings */}
        <div className="lg:col-span-6 bg-white p-6 rounded-[32px] border border-[#CAC4D0] shadow-sm space-y-4">
          <div className="flex items-center gap-2 border-b border-[#CAC4D0]/30 pb-3">
            <Sparkles className="w-5 h-5 text-[#6750A4]" />
            <h3 className="text-base font-bold text-[#1D1B20]">הגדרות סוכן ה-AI (מבסיס הנתונים 'app_settings')</h3>
          </div>

          <form onSubmit={handleAISave} className="space-y-4">
            
            {/* System Instruction */}
            <div className="space-y-1">
              <label className="block text-xs font-bold text-[#49454F] flex items-center justify-between">
                <span>הוראות מערכת לסוכן (System Prompt)</span>
                <span className="text-[10px] bg-[#EADDFF] text-[#21005D] px-2.5 py-0.5 rounded-full font-bold">מבוזר דינמי</span>
              </label>
              <textarea
                id="ai-prompt-textarea"
                rows={5}
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="הנחיות התפקיד של ה-AI..."
                className="w-full text-xs px-4 py-3 rounded-2xl border border-[#CAC4D0] focus:outline-none focus:ring-2 focus:ring-[#6750A4]/20 focus:border-[#6750A4] bg-white text-[#1D1B20] leading-relaxed"
                required
              />
              <p className="text-[10px] text-gray-400 mt-1">הוראות יסודיות אלו מגדירות את הטון, המומחיות וההתנהגות של עוזר הבית (למשל: סיוע בניהול פיננסי, מתכונים, השקייה, הגהות).</p>
            </div>

            {/* Welcome messages */}
            <div className="space-y-1">
              <label className="block text-xs font-bold text-[#49454F]">הודעת פתיחה של הצ׳אטבוט</label>
              <input
                id="ai-welcome-input"
                type="text"
                value={welcome}
                onChange={(e) => setWelcome(e.target.value)}
                placeholder="שלום! במה אוכל לעזור היום?"
                className="w-full text-xs px-4 py-3 rounded-2xl border border-[#CAC4D0] focus:outline-none focus:ring-2 focus:ring-[#6750A4]/20 focus:border-[#6750A4] bg-white text-[#1D1B20]"
                required
              />
            </div>

            {/* Gemini Model aliases */}
            <div className="space-y-1">
              <label className="block text-xs font-bold text-[#49454F]">דגם מנוע ה-AI (Gemini SDK Model)</label>
              <select
                id="ai-model-select"
                value={modelName}
                onChange={(e) => setModelName(e.target.value)}
                className="w-full text-xs font-bold px-4 py-3 rounded-2xl border border-[#CAC4D0] bg-white text-[#1D1B20]"
              >
                <option value="gemini-2.5-flash">Gemini 2.5 Flash (מומלץ - מהיר ורב-תכטילי קליל)</option>
                <option value="gemini-2.1-pro-preview">Gemini 2.1 Pro (לתכנונים כבדים ומורכבים)</option>
                <option value="gemini-2.1-flash-lite">Gemini 2.1 Flash Lite (מהיר במיוחד)</option>
              </select>
            </div>

            <button
              id="submit-ai-settings-btn"
              type="submit"
              disabled={isUpdatingAI || !isOwner}
              className="w-full bg-[#6750A4] hover:bg-[#4F378B] text-white py-3 rounded-full text-xs font-bold shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              <span>{isUpdatingAI ? 'מסנכרן הגדרות מול Firestore...' : 'עדכן הגדרות AI דינמיות'}</span>
            </button>
            
            {!isOwner && (
              <p className="text-[10px] text-[#B3261E] text-center font-bold">רק 'מנהל משק הבית' (Owner) מורשה לשנות את הגדרות ה-AI הכלליות.</p>
            )}

          </form>
        </div>

        {/* User Permissions matrix (RBAC) */}
        <div className="lg:col-span-6 bg-white p-6 rounded-[32px] border border-[#CAC4D0] shadow-sm space-y-4">
          <div className="flex items-center gap-2 border-b border-[#CAC4D0]/30 pb-3">
            <Users className="w-5 h-5 text-[#6750A4]" />
            <h3 className="text-base font-bold text-[#1D1B20]">טבלת הרשאות חברי משק הבית (RBAC)</h3>
          </div>

          <div className="space-y-4">
            {members.map((member) => (
              <div 
                key={member.uid} 
                className="p-4 rounded-[24px] border border-[#CAC4D0]/40 bg-[#F7F2FA] flex flex-col gap-3 text-right"
              >
                {/* User header and role toggle button */}
                <div className="flex items-center justify-between border-b border-[#CAC4D0]/30 pb-2">
                  <div>
                    <h4 className="text-xs font-bold text-[#1D1B20]">{member.displayName}</h4>
                    <p className="text-[10px] text-[#49454F]">{member.email}</p>
                  </div>

                  {member.uid === currentUserUid ? (
                    <span className="text-[10px] bg-white text-[#49454F] border border-[#CAC4D0]/40 px-2.5 py-1 rounded-full font-bold">
                      {member.role === 'Owner' ? 'מנהל (אתה)' : 'חבר (אתה)'}
                    </span>
                  ) : (
                    <button
                      id={`toggle-role-btn-${member.uid}`}
                      onClick={() => handleRoleToggle(member)}
                      disabled={!isOwner}
                      className={`text-[10px] px-2.5 py-1 rounded-full font-bold transition-all cursor-pointer ${
                        member.role === 'Owner' 
                          ? 'bg-[#EADDFF] text-[#21005D] border border-[#6750A4] hover:bg-[#6750A4] hover:text-white' 
                          : 'bg-white text-[#49454F] border border-[#CAC4D0] hover:bg-[#6750A4] hover:text-white'
                      } disabled:opacity-40`}
                      title="לחץ לשינוי תפקיד מנהל/חבר"
                    >
                      {member.role === 'Owner' ? 'מנהל משק בית 👑' : 'חבר משק בית 👪'}
                    </button>
                  )}
                </div>

                {/* Sub permissions checklist */}
                <div className="space-y-2">
                  <p className="text-[10px] font-bold text-[#49454F]">פירוט הרשאות קריאה / כתיבה:</p>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    
                    {/* Chores toggle */}
                    <button
                      id={`permission-tasks-${member.uid}`}
                      type="button"
                      disabled={!isOwner || member.uid === currentUserUid}
                      onClick={() => handleTogglePermission(member, 'manageTasks')}
                      className={`flex items-center justify-between p-2 rounded-xl border text-right transition-all select-none cursor-pointer ${
                        member.permissions.manageTasks 
                          ? 'bg-[#E8F5E9] border-[#C8E6C9] text-[#1B5E20] font-bold' 
                          : 'border-[#CAC4D0] bg-white text-gray-500'
                      }`}
                    >
                      <span>ניהול משימות</span>
                      {member.permissions.manageTasks ? <ToggleRight className="w-5 h-5" /> : <ToggleLeft className="w-5 h-5 text-gray-400" />}
                    </button>

                    {/* Expenses toggle */}
                    <button
                      id={`permission-expenses-${member.uid}`}
                      type="button"
                      disabled={!isOwner || member.uid === currentUserUid}
                      onClick={() => handleTogglePermission(member, 'manageExpenses')}
                      className={`flex items-center justify-between p-2 rounded-xl border text-right transition-all select-none cursor-pointer ${
                        member.permissions.manageExpenses 
                          ? 'bg-[#E8F5E9] border-[#C8E6C9] text-[#1B5E20] font-bold' 
                          : 'border-[#CAC4D0] bg-white text-gray-500'
                      }`}
                    >
                      <span>ניהול הוצאות</span>
                      {member.permissions.manageExpenses ? <ToggleRight className="w-5 h-5" /> : <ToggleLeft className="w-5 h-5 text-gray-400" />}
                    </button>

                    {/* Budget limit toggle */}
                    <button
                      id={`permission-budget-${member.uid}`}
                      type="button"
                      disabled={!isOwner || member.uid === currentUserUid}
                      onClick={() => handleTogglePermission(member, 'manageBudget')}
                      className={`flex items-center justify-between p-2 rounded-xl border text-right transition-all select-none cursor-pointer ${
                        member.permissions.manageBudget 
                          ? 'bg-[#E8F5E9] border-[#C8E6C9] text-[#1B5E20] font-bold' 
                          : 'border-[#CAC4D0] bg-white text-gray-500'
                      }`}
                    >
                      <span>ניהול תקציב</span>
                      {member.permissions.manageBudget ? <ToggleRight className="w-5 h-5" /> : <ToggleLeft className="w-5 h-5 text-gray-400" />}
                    </button>

                    {/* Plants toggle */}
                    <button
                      id={`permission-plants-${member.uid}`}
                      type="button"
                      disabled={!isOwner || member.uid === currentUserUid}
                      onClick={() => handleTogglePermission(member, 'managePlants')}
                      className={`flex items-center justify-between p-2 rounded-xl border text-right transition-all select-none cursor-pointer ${
                        member.permissions.managePlants 
                          ? 'bg-[#E8F5E9] border-[#C8E6C9] text-[#1B5E20] font-bold' 
                          : 'border-[#CAC4D0] bg-white text-gray-500'
                      }`}
                    >
                      <span>ניהול עציצים</span>
                      {member.permissions.managePlants ? <ToggleRight className="w-5 h-5" /> : <ToggleLeft className="w-5 h-5 text-gray-400" />}
                    </button>

                  </div>
                </div>

              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}
