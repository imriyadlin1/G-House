import React, { useState } from 'react';
import { 
  Flower2, 
  Droplet, 
  Plus, 
  Trash2, 
  MapPin, 
  Check, 
  Sun
} from 'lucide-react';
import { Plant } from '../types';

interface PlantsProps {
  plants: Plant[];
  onAddPlant: (plant: Omit<Plant, 'id'>) => Promise<void>;
  onWaterPlant: (id: string) => Promise<void>;
  onDeletePlant: (id: string) => Promise<void>;
  userPermissions: any;
}

export default function Plants({
  plants,
  onAddPlant,
  onWaterPlant,
  onDeletePlant,
  userPermissions
}: PlantsProps) {
  const [name, setName] = useState('');
  const [room, setRoom] = useState('סלון');
  const [light, setLight] = useState<'נמוך' | 'בינוני' | 'גבוה'>('בינוני');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');

  const rooms = ['סלון', 'מרפסת', 'חדר שינה', 'מטבח', 'חדר עבודה', 'פינת אוכל'];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    setIsSubmitting(true);
    try {
      await onAddPlant({
        name: name.trim(),
        room,
        light,
        moisture: Math.floor(Math.random() * 30) + 30, // Start random between 30 and 60
        lastWatered: new Date().toISOString()
      });
      setName('');
      setSuccessMsg('העציץ נוסף בהצלחה למערכת!');
      setTimeout(() => setSuccessMsg(''), 3000);
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 text-right" dir="rtl">
      {/* Title */}
      <div className="border-b border-[#CAC4D0]/30 pb-4">
        <h2 className="text-2xl font-black text-[#1D1B20] tracking-tight flex items-center gap-2">
          <Flower2 className="w-7 h-7 text-[#6750A4]" />
          <span>טיפול ומעקב עציצים בבית</span>
        </h2>
        <p className="text-sm text-[#49454F] mt-1">עקוב אחר רמת הלחות, השמש וזמני השקייה של הצמחים והעציצים הביתיים.</p>
      </div>

      {successMsg && (
        <div className="p-3 bg-[#E8F5E9] border border-[#C8E6C9] text-[#1B5E20] rounded-2xl text-xs font-bold text-center flex items-center justify-center gap-2">
          <Check className="w-4 h-4" />
          <span>{successMsg}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Register new plant form */}
        <div className="lg:col-span-4 bg-white p-6 rounded-[32px] border border-[#CAC4D0] shadow-sm self-start">
          <h3 className="text-base font-bold text-[#1D1B20] mb-4 flex items-center gap-1.5">
            <Plus className="w-5 h-5 text-[#6750A4]" />
            <span>צירוף עציץ חדש</span>
          </h3>

          {!userPermissions?.managePlants ? (
            <div className="bg-[#FFF3E0] border border-[#FFE0B2] text-[#E65100] text-xs rounded-2xl p-4">
              אינך מורשה להוסיף עציצים. פנה למנהל הבית לעדכון הרשאות.
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Plant Name */}
              <div className="space-y-1">
                <label className="block text-xs font-bold text-[#49454F]">שם העציץ / שם הצמח</label>
                <input 
                  id="plant-name-input"
                  type="text" 
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="לדוגמה: מונסטרה, סנסיוורה, פיקוס..." 
                  className="w-full text-sm px-4 py-3 rounded-2xl border border-[#CAC4D0] focus:outline-none focus:ring-2 focus:ring-[#6750A4]/20 focus:border-[#6750A4] bg-white text-[#1D1B20]"
                  required
                />
              </div>

              {/* Location Room */}
              <div className="space-y-1">
                <label className="block text-xs font-bold text-[#49454F]">מיקום בבית</label>
                <select 
                  id="plant-room-select"
                  value={room}
                  onChange={(e) => setRoom(e.target.value)}
                  className="w-full text-sm px-4 py-3 rounded-2xl border border-[#CAC4D0] focus:outline-none focus:ring-2 focus:ring-[#6750A4]/20 focus:border-[#6750A4] bg-white text-[#1D1B20]"
                >
                  {rooms.map(rm => (
                    <option key={rm} value={rm}>{rm}</option>
                  ))}
                </select>
              </div>

              {/* Light requirement */}
              <div className="space-y-1">
                <label className="block text-xs font-bold text-[#49454F]">רמת חשיפה לשמש נחוצה</label>
                <div className="grid grid-cols-3 gap-2">
                  {(['נמוך', 'בינוני', 'גבוה'] as const).map(level => (
                    <button
                      id={`light-btn-${level}`}
                      key={level}
                      type="button"
                      onClick={() => setLight(level)}
                      className={`py-2 px-3 border rounded-xl text-xs font-bold transition-all cursor-pointer ${
                        light === level 
                          ? 'bg-[#EADDFF] text-[#21005D] border-[#6750A4] shadow-sm' 
                          : 'border-[#CAC4D0] hover:bg-[#F3EDF7] bg-white text-[#49454F]'
                      }`}
                    >
                      {level}
                    </button>
                  ))}
                </div>
              </div>

              <button
                id="submit-plant-btn"
                type="submit"
                disabled={isSubmitting}
                className="w-full bg-[#6750A4] hover:bg-[#4F378B] text-white py-3 rounded-full text-sm font-bold shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer mt-2 disabled:opacity-50"
              >
                <span>{isSubmitting ? 'מוסיף עציץ...' : 'אמץ עציץ חדש'}</span>
              </button>
            </form>
          )}
        </div>

        {/* Plant List Cards */}
        <div className="lg:col-span-8 bg-white p-6 rounded-[32px] border border-[#CAC4D0] shadow-sm">
          <h3 className="text-base font-bold text-[#1D1B20] mb-4 flex items-center gap-1.5">
            <Flower2 className="w-5 h-5 text-[#6750A4]" />
            <span>שתילי משק הבית ({plants.length})</span>
          </h3>

          {plants.length === 0 ? (
            <div className="py-16 text-center text-[#49454F] text-sm">
              עדיין לא הוספתם צמחים דקורטיביים. הוסיפו את המונסטרה שלכם! 🌱
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {plants.map((plant) => {
                const isThirsty = plant.moisture < 45;
                const waterTimeText = new Date(plant.lastWatered).toLocaleString('he-IL', {
                  month: 'short',
                  day: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit'
                });

                return (
                  <div 
                    key={plant.id} 
                    className={`p-5 rounded-[24px] border transition-all flex flex-col justify-between space-y-4 ${
                      isThirsty 
                        ? 'bg-amber-50/20 border-amber-300 shadow-sm shadow-amber-50' 
                        : 'bg-white border-[#CAC4D0]/30 hover:border-[#CAC4D0]/75 shadow-sm'
                    }`}
                  >
                    <div>
                      {/* Name & delete */}
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2 min-w-0">
                          <div className={`w-9 h-9 rounded-2xl flex items-center justify-center shrink-0 ${
                            isThirsty ? 'bg-amber-100 text-[#E65100]' : 'bg-[#E8F5E9] text-[#1B5E20]'
                          }`}>
                            <Flower2 className="w-5 h-5" />
                          </div>
                          <div className="min-w-0">
                            <h4 className="text-sm font-bold text-[#1D1B20] truncate">{plant.name}</h4>
                            <div className="flex items-center gap-1 text-[10px] text-[#49454F] mt-0.5">
                              <MapPin className="w-3 h-3 text-[#CAC4D0]" />
                              <span>{plant.room}</span>
                            </div>
                          </div>
                        </div>

                        <button
                          id={`delete-plant-btn-${plant.id}`}
                          onClick={() => plant.id && onDeletePlant(plant.id)}
                          disabled={!userPermissions?.managePlants}
                          className="p-1.5 text-[#B3261E] hover:bg-red-50 rounded-full transition-all disabled:opacity-35 disabled:hover:bg-transparent cursor-pointer"
                          title="הסר עציץ"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      {/* Moisture statistics */}
                      <div className="mt-4 space-y-1">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-bold text-[#1D1B20]">לחות האדמה</span>
                          <span className={`font-black ${isThirsty ? 'text-amber-600 animate-pulse' : 'text-[#6750A4]'}`}>
                            {plant.moisture}% לחות
                          </span>
                        </div>
                        
                        <div className="w-full bg-[#F0F4F9] h-2.5 rounded-full overflow-hidden">
                          <div 
                            className={`h-full rounded-full transition-all duration-500 ${
                              isThirsty ? 'bg-amber-500' : 'bg-[#6750A4]'
                            }`}
                            style={{ width: `${plant.moisture}%` }}
                          />
                        </div>
                      </div>

                      {/* Meta traits */}
                      <div className="mt-4 flex flex-wrap items-center gap-2">
                        <span className="text-[9px] bg-[#F3EDF7] text-[#49454F] px-2 py-0.5 rounded-full font-bold flex items-center gap-0.5">
                          <Sun className="w-2.5 h-2.5 text-amber-500 shrink-0" />
                          שמש: {plant.light}
                        </span>
                        <span className="text-[9px] text-[#49454F] font-medium">
                          השקייה אחרונה: <span className="font-bold font-mono">{waterTimeText}</span>
                        </span>
                      </div>
                    </div>

                    {/* Water Button */}
                    <button
                      id={`water-plant-btn-${plant.id}`}
                      onClick={() => plant.id && onWaterPlant(plant.id)}
                      disabled={!userPermissions?.managePlants}
                      className={`w-full py-2.5 rounded-2xl text-xs font-bold font-sans flex items-center justify-center gap-1.5 shadow-sm hover:shadow transition-all cursor-pointer ${
                        isThirsty 
                          ? 'bg-amber-500 text-white hover:bg-amber-600' 
                          : 'bg-[#EADDFF] text-[#21005D] hover:bg-[#6750A4] hover:text-white'
                      } disabled:opacity-35`}
                    >
                      <Droplet className="w-4 h-4 fill-current shrink-0" />
                      <span>{isThirsty ? 'השקה בדחיפות!' : 'השקה כעת'}</span>
                    </button>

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
