import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { Calendar, TrendingUp, Clock } from 'lucide-react';
import { useState, useMemo } from 'react';
import { motion } from 'motion/react';
import { useMqtt } from '../context/MqttContext';

export default function History() {
  const { wateringHistory, sensorTrendHistory } = useMqtt();
  const [timeRange, setTimeRange] = useState<'daily' | 'weekly' | 'monthly'>('weekly');

  // Merge individual sensor trend arrays into combined data for LineChart
  const combinedTrendData = useMemo(() => {
    const tempArr = sensorTrendHistory.temperature;
    const humArr  = sensorTrendHistory.humidity;
    const soilArr = sensorTrendHistory.soilMoisture;
    const maxLen  = Math.max(tempArr.length, humArr.length, soilArr.length);

    return Array.from({ length: maxLen }, (_, i) => ({
      time: tempArr[i]?.time ?? humArr[i]?.time ?? soilArr[i]?.time ?? '',
      temp: tempArr[i]?.value ?? 0,
      humidity: humArr[i]?.value ?? 0,
      soil: soilArr[i]?.value ?? 0,
    }));
  }, [sensorTrendHistory]);

  // ── Calculate stats from real watering history ──
  const totalSessions = wateringHistory.filter(r => r.status === 'Completed').length;
  const totalDurationMin = wateringHistory
    .filter(r => r.status === 'Completed')
    .reduce((acc, r) => acc + r.durationSec, 0) / 60;

  return (
    <div className="space-y-6 pb-32 lg:pb-8">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h1 className="font-bold text-[#2d4a2b] mb-2">History & Analytics</h1>
          <p className="text-[#5a7a58]">Data historis dan analitik sistem penyiraman</p>
        </div>
        <div className="flex gap-2">
          {(['daily', 'weekly', 'monthly'] as const).map((range) => (
            <button
              key={range}
              onClick={() => setTimeRange(range)}
              className={`px-4 py-2 rounded-xl font-medium transition-all ${
                timeRange === range
                  ? 'bg-[#84B179] text-white shadow-lg'
                  : 'bg-white text-[#5a7a58] hover:bg-gray-50'
              }`}
            >
              {range.charAt(0).toUpperCase() + range.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* Summary Cards — Real Data */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gradient-to-br from-orange-500 to-red-500 rounded-3xl p-6 text-white shadow-xl"
        >
          <div className="flex items-start justify-between mb-3">
            <Calendar className="w-8 h-8" />
            <TrendingUp className="w-5 h-5" />
          </div>
          <div className="text-3xl font-bold mb-1">{totalSessions}</div>
          <div className="text-sm opacity-90">Total Watering Sessions</div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-gradient-to-br from-purple-500 to-pink-500 rounded-3xl p-6 text-white shadow-xl"
        >
          <div className="text-3xl font-bold mb-1">{totalDurationMin.toFixed(1)} min</div>
          <div className="text-sm opacity-90">Total Durasi Penyiraman</div>
        </motion.div>
      </div>

      {/* Sensor Trends Chart — Real Data */}
      <div className="bg-white rounded-3xl p-6 shadow-xl">
        <h3 className="font-semibold text-[#2d4a2b] mb-4">Sensor Trends (per 1 min — real-time)</h3>
        {combinedTrendData.length === 0 ? (
          <div className="text-center py-12">
            <Clock className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <p className="text-[#5a7a58]">Menunggu data sensor...</p>
            <p className="text-sm text-[#5a7a58]/70 mt-1">Data trend akan muncul setiap 1 menit saat device online</p>
          </div>
        ) : (
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={combinedTrendData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E8F5BD" />
              <XAxis dataKey="time" stroke="#5a7a58" />
              <YAxis stroke="#5a7a58" />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="temp" stroke="#f97316" strokeWidth={2} name="Temperature (°C)" dot={false} />
              <Line type="monotone" dataKey="humidity" stroke="#3b82f6" strokeWidth={2} name="Humidity (%)" dot={false} />
              <Line type="monotone" dataKey="soil" stroke="#84B179" strokeWidth={2} name="Soil Moisture (%)" dot={false} />
            </LineChart>
          </ResponsiveContainer>
        )}
      </div>

      {/* Watering History Table — Real Data */}
      <div className="bg-white rounded-3xl p-6 shadow-xl">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold text-[#2d4a2b]">Watering History</h3>
        </div>
        {wateringHistory.length === 0 ? (
          <div className="text-center py-12">
            <Clock className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <p className="text-[#5a7a58]">Belum ada riwayat penyiraman</p>
            <p className="text-sm text-[#5a7a58]/70 mt-1">Riwayat akan tercatat otomatis saat pompa diaktifkan</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-3 px-4 text-sm font-semibold text-[#2d4a2b]">Date</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-[#2d4a2b]">Time</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-[#2d4a2b]">Duration</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-[#2d4a2b]">Type</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-[#2d4a2b]">Status</th>
                </tr>
              </thead>
              <tbody>
                {wateringHistory.map((item) => (
                  <tr key={item.id} className="border-b border-gray-100 hover:bg-[#E8F5BD]/20 transition-colors">
                    <td className="py-3 px-4 text-sm text-[#2d4a2b]">{item.date}</td>
                    <td className="py-3 px-4 text-sm text-[#5a7a58]">{item.time}</td>
                    <td className="py-3 px-4 text-sm text-[#5a7a58]">{item.duration}</td>
                    <td className="py-3 px-4">
                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                        item.type === 'Auto'
                          ? 'bg-[#84B179]/20 text-[#84B179]'
                          : item.type === 'Timed'
                          ? 'bg-orange-100 text-orange-600'
                          : 'bg-blue-100 text-blue-600'
                      }`}>
                        {item.type}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                        item.status === 'Completed'
                          ? 'bg-green-100 text-green-600'
                          : 'bg-blue-100 text-blue-500'
                      }`}>
                        {item.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
