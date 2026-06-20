import { Power, Droplets, AlertCircle, Check, Radio, Clock } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useState, useEffect } from 'react';
import * as Switch from '@radix-ui/react-switch';

import { useMqtt } from '../context/MqttContext';

export default function ManualControl() {
  const { pumpActive, publishPumpOn, publishPumpOff, publishPumpTimed, isConnected, wateringHistory, wateringMode, setWateringMode } = useMqtt();
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [wateringDuration, setWateringDuration] = useState(0);
  const [selectedDuration, setSelectedDuration] = useState(60); // seconds

  // Display-only timer — tracks elapsed seconds while pump is on
  useEffect(() => {
    let interval: ReturnType<typeof setInterval>;
    if (pumpActive) {
      interval = setInterval(() => setWateringDuration(prev => prev + 1), 1000);
    } else {
      setWateringDuration(0);
    }
    return () => clearInterval(interval);
  }, [pumpActive]);

  const handleToggle = () => {
    if (!pumpActive) {
      setShowConfirmation(true);
    } else {
      publishPumpOff();
    }
  };

  const confirmWatering = () => {
    publishPumpTimed(selectedDuration);  // Send MQTT command to ESP32
    setShowConfirmation(false);
  };

  // Filter today's watering history
  const today = new Date().toISOString().split('T')[0];
  const todayHistory = wateringHistory.filter(r => r.date === today);

  return (
    <div className="space-y-6 pb-32 lg:pb-8">
      {/* Header */}
      <div>
        <h1 className="font-bold text-[#2d4a2b] mb-2">Manual Watering Control</h1>
        <p className="text-[#5a7a58]">Kontrol penyiraman tanaman secara manual</p>
        {/* MQTT Connection Status */}
        <div className={`inline-flex items-center gap-1.5 mt-2 px-3 py-1 rounded-full text-xs font-medium ${
          isConnected
            ? 'bg-green-500/10 text-green-600'
            : 'bg-red-500/10 text-red-500'
        }`}>
          <Radio className="w-3 h-3" />
          {isConnected ? 'MQTT Terhubung — Perintah akan dikirim ke ESP32' : 'MQTT Tidak Terhubung — Periksa koneksi'}
        </div>
      </div>

      {/* Mode Control Card */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-3xl p-6 shadow-xl flex flex-col md:flex-row md:items-center md:justify-between gap-4 border border-[#84B179]/20"
      >
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-[#E8F5BD]/80 flex items-center justify-center text-[#2d4a2b]">
            <Droplets className="w-6 h-6" />
          </div>
          <div>
            <h3 className="font-semibold text-[#2d4a2b]">Watering Mode Selection</h3>
            <p className="text-sm text-[#5a7a58]">
              {wateringMode
                ? 'Mode Otomatis aktif'
                : 'Mode Manual aktif — Pompa hanya aktif bila tombol di bawah ditekan'
              }
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3 self-end md:self-auto bg-gray-50 p-2.5 rounded-2xl px-4 border border-gray-100">
          <span className={`text-sm font-medium ${!wateringMode ? 'text-[#2d4a2b]' : 'text-gray-400'}`}>Manual</span>
          <Switch.Root
            checked={wateringMode}
            onCheckedChange={(checked) => setWateringMode(checked)}
            className="w-14 h-7 rounded-full bg-gray-300 data-[state=checked]:bg-[#84B179] transition-colors shadow-inner relative flex items-center"
          >
            <Switch.Thumb className="block w-5 h-5 bg-white rounded-full shadow-lg transition-transform translate-x-1 data-[state=checked]:translate-x-7" />
          </Switch.Root>
          <span className={`text-sm font-medium ${wateringMode ? 'text-[#84B179]' : 'text-gray-400'}`}>Otomatis</span>
        </div>
      </motion.div>
 
      {/* Main Control Card */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-gradient-to-br from-white to-[#E8F5BD]/30 rounded-3xl p-8 lg:p-12 shadow-2xl"
      >
        <div className="max-w-2xl mx-auto">
          {/* Status Indicator */}
          <div className="text-center mb-8">
            <div className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-white shadow-lg mb-4">
              <div className={`w-3 h-3 rounded-full ${pumpActive ? 'bg-green-500 animate-pulse' : 'bg-gray-300'}`}></div>
              <span className="font-medium text-[#2d4a2b]">
                {pumpActive ? 'Pompa Aktif' : 'Pompa Tidak Aktif'}
              </span>
            </div>
            {pumpActive && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-sm text-[#5a7a58]"
              >
                Durasi: {Math.floor(wateringDuration / 60)}:{(wateringDuration % 60).toString().padStart(2, '0')}
              </motion.div>
            )}
          </div>

          {/* Water Animation */}
          <div className="relative mb-8 flex justify-center">
            <div className={`relative w-48 h-48 rounded-full ${pumpActive ? 'bg-gradient-to-br from-blue-400 to-cyan-500' : 'bg-gradient-to-br from-gray-300 to-gray-400'} flex items-center justify-center shadow-2xl transition-all duration-500`}>
              <AnimatePresence>
                {pumpActive && (
                  <>
                    {[...Array(6)].map((_, i) => (
                      <motion.div
                        key={i}
                        initial={{ opacity: 0, y: -20, scale: 0 }}
                        animate={{ opacity: [0, 1, 0], y: [0, 100, 200], scale: [0.5, 1, 0.5] }}
                        exit={{ opacity: 0 }}
                        transition={{
                          duration: 2,
                          repeat: Infinity,
                          delay: i * 0.3,
                          ease: 'easeInOut',
                        }}
                        className="absolute"
                        style={{ left: `${20 + i * 10}%` }}
                      >
                        <Droplets className="w-6 h-6 text-white" />
                      </motion.div>
                    ))}
                  </>
                )}
              </AnimatePresence>
              <Droplets className={`w-24 h-24 ${pumpActive ? 'text-white' : 'text-gray-200'} transition-colors`} />
            </div>
          </div>

          {/* Toggle Button */}
          <div className="flex justify-center mb-6">
            <button
              onClick={handleToggle}
              className={`group relative px-12 py-6 rounded-2xl font-semibold transition-all duration-300 shadow-xl hover:shadow-2xl ${
                pumpActive
                  ? 'bg-red-500 hover:bg-red-600 text-white'
                  : 'bg-[#84B179] hover:bg-[#A2CB8B] text-white'
              }`}
            >
              <div className="flex items-center gap-3">
                <Power className="w-6 h-6" />
                <span>{pumpActive ? 'STOP WATERING' : 'START WATERING'}</span>
              </div>
            </button>
          </div>

          {/* Info Cards */}
          
        </div>
      </motion.div>

      {/* Safety Notice */}
      

      {/* Recent Activity — Real Data */}
      <div className="bg-white rounded-3xl p-6 shadow-xl">
        <h3 className="font-semibold text-[#2d4a2b] mb-4">Manual Watering History Today</h3>
        {todayHistory.length === 0 ? (
          <div className="text-center py-8">
            <Clock className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <p className="text-[#5a7a58]">Belum ada aktivitas penyiraman hari ini</p>
            <p className="text-sm text-[#5a7a58]/70 mt-1">Riwayat akan muncul saat pompa diaktifkan</p>
          </div>
        ) : (
          <div className="space-y-3">
            {todayHistory.map((item) => (
              <div key={item.id} className="flex items-center justify-between p-4 bg-[#E8F5BD]/30 rounded-2xl">
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-xl ${
                    item.status === 'In Progress' 
                      ? 'bg-blue-500 animate-pulse' 
                      : 'bg-[#84B179]'
                  } flex items-center justify-center`}>
                    <Droplets className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <div className="font-medium text-[#2d4a2b]">{item.time}</div>
                    <div className="text-sm text-[#5a7a58]">
                      Duration: {item.duration} · {item.type}
                    </div>
                  </div>
                </div>
                <div className={`flex items-center gap-2 ${
                  item.status === 'Completed' ? 'text-green-600' : 'text-blue-500'
                }`}>
                  {item.status === 'Completed' ? (
                    <Check className="w-4 h-4" />
                  ) : (
                    <div className="w-4 h-4 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
                  )}
                  <span className="text-sm font-medium">{item.status}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Confirmation Modal */}
      <AnimatePresence>
        {showConfirmation && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4"
            onClick={() => setShowConfirmation(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-3xl p-8 max-w-md w-full shadow-2xl"
            >
              <div className="text-center mb-6">
                <div className="w-16 h-16 rounded-full bg-[#84B179]/20 flex items-center justify-center mx-auto mb-4">
                  <Droplets className="w-8 h-8 text-[#84B179]" />
                </div>
                <h3 className="font-bold text-[#2d4a2b] mb-2">Start Watering?</h3>
                <p className="text-[#5a7a58]">
                  Pompa akan menyiram selama durasi yang dipilih lalu berhenti otomatis.
                </p>
              </div>

              {/* Duration Slider */}
              <div className="mb-6 bg-[#E8F5BD]/40 rounded-2xl p-4">
                <div className="flex items-center justify-between mb-2">
                  <label className="text-sm font-medium text-[#2d4a2b]">Durasi Penyiraman</label>
                  <span className="text-xl font-bold text-[#84B179]">
                    {Math.floor(selectedDuration / 60)}:{(selectedDuration % 60).toString().padStart(2, '0')}
                  </span>
                </div>
                <input
                  type="range"
                  min="10"
                  max="300"
                  step="10"
                  value={selectedDuration}
                  onChange={(e) => setSelectedDuration(parseInt(e.target.value))}
                  className="w-full accent-[#84B179]"
                />
                <div className="flex justify-between text-xs text-[#5a7a58] mt-1">
                  <span>10 detik</span>
                  <span>5 menit</span>
                </div>
              </div>
              <div className="flex gap-3">
                <button
                  onClick={() => setShowConfirmation(false)}
                  className="flex-1 px-6 py-3 rounded-xl border-2 border-gray-200 text-gray-700 font-medium hover:bg-gray-50 transition-colors"
                >
                  Batal
                </button>
                <button
                  onClick={confirmWatering}
                  className="flex-1 px-6 py-3 rounded-xl bg-[#84B179] text-white font-medium hover:bg-[#A2CB8B] transition-colors shadow-lg"
                >
                  Ya, Mulai
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
