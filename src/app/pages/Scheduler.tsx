import { Clock, Plus, Trash2, Calendar, Play } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useState } from 'react';
import * as Switch from '@radix-ui/react-switch';
import { useMqtt } from '../context/MqttContext';

export default function Scheduler() {
  const {
    schedules,
    setSchedules,
    autoMode,
    setAutoMode,
    nextScheduleInfo,
    lastTriggeredInfo,
  } = useMqtt();

  const [showAddModal, setShowAddModal] = useState(false);
  const [newSchedule, setNewSchedule] = useState({
    time: '07:00',
    duration: 5,
    days: [] as string[],
  });

  const weekDays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

  const toggleSchedule = (id: number) => {
    setSchedules(prev => prev.map(s => s.id === id ? { ...s, enabled: !s.enabled } : s));
  };

  const deleteSchedule = (id: number) => {
    setSchedules(prev => prev.filter(s => s.id !== id));
  };

  const addSchedule = () => {
    if (newSchedule.days.length === 0) {
      alert('Pilih minimal 1 hari');
      return;
    }
    setSchedules(prev => [...prev, {
      id: Date.now(),
      time: newSchedule.time,
      duration: newSchedule.duration,
      days: newSchedule.days,
      enabled: true,
    }]);
    setShowAddModal(false);
    setNewSchedule({ time: '07:00', duration: 5, days: [] });
  };

  const toggleDay = (day: string) => {
    if (newSchedule.days.includes(day)) {
      setNewSchedule({ ...newSchedule, days: newSchedule.days.filter(d => d !== day) });
    } else {
      setNewSchedule({ ...newSchedule, days: [...newSchedule.days, day] });
    }
  };

  return (
    <div className="space-y-6 pb-32 lg:pb-8">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h1 className="font-bold text-[#2d4a2b] mb-2">Automatic Watering Scheduler</h1>
          <p className="text-[#5a7a58]">Jadwalkan penyiraman otomatis untuk tanaman Anda</p>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="inline-flex items-center gap-2 px-6 py-3 bg-[#84B179] text-white rounded-2xl hover:bg-[#A2CB8B] transition-colors shadow-lg"
        >
          <Plus className="w-5 h-5" />
          Add Schedule
        </button>
      </div>

      {/* Auto Mode Toggle */}
      <div className="bg-gradient-to-br from-white to-[#E8F5BD]/30 rounded-3xl p-6 shadow-xl">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="font-semibold text-[#2d4a2b] mb-1">Automatic Mode</h3>
            <p className="text-sm text-[#5a7a58]">
              {autoMode ? 'Sistem akan menyiram otomatis sesuai jadwal' : 'Mode otomatis dinonaktifkan'}
            </p>
          </div>
          <Switch.Root
            checked={autoMode}
            onCheckedChange={setAutoMode}
            className="w-16 h-8 rounded-full bg-gray-300 data-[state=checked]:bg-[#84B179] transition-colors shadow-inner"
          >
            <Switch.Thumb className="block w-6 h-6 bg-white rounded-full shadow-lg transition-transform translate-x-1 data-[state=checked]:translate-x-9" />
          </Switch.Root>
        </div>

        {/* Next Schedule Info */}
        {autoMode && (
          <div className="space-y-2">
            <div className="flex items-center gap-2 p-3 bg-[#84B179]/10 rounded-xl">
              <Play className="w-4 h-4 text-[#84B179] flex-shrink-0" />
              <span className="text-sm text-[#2d4a2b] font-medium">{nextScheduleInfo}</span>
            </div>
            {lastTriggeredInfo && (
              <div className="flex items-center gap-2 p-3 bg-blue-50 rounded-xl">
                <Clock className="w-4 h-4 text-blue-500 flex-shrink-0" />
                <span className="text-sm text-blue-700">{lastTriggeredInfo}</span>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Schedule List */}
      <div className="space-y-4">
        <h3 className="font-semibold text-[#2d4a2b]">Active Schedules</h3>
        <AnimatePresence>
          {schedules.map((schedule) => (
            <motion.div
              key={schedule.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, x: -100 }}
              className={`bg-white rounded-3xl p-6 shadow-xl transition-all ${
                !schedule.enabled ? 'opacity-60' : ''
              }`}
            >
              <div className="flex flex-col lg:flex-row lg:items-center gap-4">
                {/* Time */}
                <div className="flex items-center gap-4 flex-1">
                  <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#84B179] to-[#A2CB8B] flex items-center justify-center flex-shrink-0">
                    <Clock className="w-8 h-8 text-white" />
                  </div>
                  <div className="flex-1">
                    <div className="font-bold text-2xl text-[#2d4a2b]">{schedule.time}</div>
                    <div className="text-sm text-[#5a7a58]">Duration: {schedule.duration} minutes</div>
                  </div>
                </div>

                {/* Days */}
                <div className="flex-1">
                  <div className="text-sm text-[#5a7a58] mb-2">Repeat on:</div>
                  <div className="flex flex-wrap gap-2">
                    {schedule.days.map((day) => (
                      <span
                        key={day}
                        className="px-3 py-1 bg-[#84B179] text-white rounded-full text-sm"
                      >
                        {day}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-3">
                  <Switch.Root
                    checked={schedule.enabled}
                    onCheckedChange={() => toggleSchedule(schedule.id)}
                    className="w-14 h-7 rounded-full bg-gray-300 data-[state=checked]:bg-[#84B179] transition-colors shadow-inner"
                  >
                    <Switch.Thumb className="block w-5 h-5 bg-white rounded-full shadow-lg transition-transform translate-x-1 data-[state=checked]:translate-x-7" />
                  </Switch.Root>
                  <button
                    onClick={() => deleteSchedule(schedule.id)}
                    className="p-2 text-red-500 hover:bg-red-50 rounded-xl transition-colors"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>

        {schedules.length === 0 && (
          <div className="bg-white rounded-3xl p-12 shadow-xl text-center">
            <Calendar className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="font-semibold text-[#2d4a2b] mb-2">No Schedules Yet</h3>
            <p className="text-[#5a7a58] mb-6">Buat jadwal penyiraman otomatis untuk tanaman Anda</p>
            <button
              onClick={() => setShowAddModal(true)}
              className="px-6 py-3 bg-[#84B179] text-white rounded-2xl hover:bg-[#A2CB8B] transition-colors"
            >
              Add First Schedule
            </button>
          </div>
        )}
      </div>

      {/* Add Schedule Modal */}
      <AnimatePresence>
        {showAddModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4"
            onClick={() => setShowAddModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-3xl p-8 max-w-lg w-full shadow-2xl max-h-[90vh] overflow-y-auto"
            >
              <h3 className="font-bold text-[#2d4a2b] mb-6">Add New Schedule</h3>

              {/* Time Picker */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-[#2d4a2b] mb-2">Time</label>
                <input
                  type="time"
                  value={newSchedule.time}
                  onChange={(e) => setNewSchedule({ ...newSchedule, time: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-[#84B179] focus:outline-none"
                />
              </div>

              {/* Duration Picker */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-[#2d4a2b] mb-2">
                  Duration: {newSchedule.duration} minutes
                </label>
                <input
                  type="range"
                  min="1"
                  max="10"
                  value={newSchedule.duration}
                  onChange={(e) => setNewSchedule({ ...newSchedule, duration: parseInt(e.target.value) })}
                  className="w-full accent-[#84B179]"
                />
                <div className="flex justify-between text-xs text-[#5a7a58] mt-1">
                  <span>1 min</span>
                  <span>10 min</span>
                </div>
              </div>

              {/* Day Selector */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-[#2d4a2b] mb-2">Repeat on</label>
                <div className="grid grid-cols-7 gap-2">
                  {weekDays.map((day) => (
                    <button
                      key={day}
                      onClick={() => toggleDay(day)}
                      className={`py-3 rounded-xl text-sm font-medium transition-all ${
                        newSchedule.days.includes(day)
                          ? 'bg-[#84B179] text-white shadow-lg'
                          : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                      }`}
                    >
                      {day}
                    </button>
                  ))}
                </div>
              </div>

              {/* Actions */}
              <div className="flex gap-3">
                <button
                  onClick={() => setShowAddModal(false)}
                  className="flex-1 px-6 py-3 rounded-xl border-2 border-gray-200 text-gray-700 font-medium hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={addSchedule}
                  className="flex-1 px-6 py-3 rounded-xl bg-[#84B179] text-white font-medium hover:bg-[#A2CB8B] transition-colors shadow-lg"
                >
                  Add Schedule
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
