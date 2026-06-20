import { Thermometer, Droplets, Sprout, Wifi, Radio } from 'lucide-react';
import * as Switch from '@radix-ui/react-switch';
import { XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Area, AreaChart } from 'recharts';
import { motion } from 'motion/react';
import { useMqtt } from '../context/MqttContext';

export default function Dashboard() {
  // ── Real MQTT data ────────────────────────────────────
  const { sensorData, deviceStatus, isConnected, sensorTrendHistory, wateringMode, setWateringMode } = useMqtt();

  // Use real sensor data for display
  const displayData = sensorData;

  const getStatus = (value: number, type: 'temperature' | 'humidity' | 'soil') => {
    if (type === 'soil') {
      if (value < 30) return { label: 'Dry', color: 'text-red-500', bg: 'bg-red-500/10' };
      if (value < 50) return { label: 'Normal', color: 'text-green-500', bg: 'bg-green-500/10' };
      return { label: 'Wet', color: 'text-blue-500', bg: 'bg-blue-500/10' };
    }
    if (type === 'temperature') {
      if (value > 35) return { label: 'Hot', color: 'text-red-500', bg: 'bg-red-500/10' };
      if (value < 20) return { label: 'Cold', color: 'text-blue-500', bg: 'bg-blue-500/10' };
      return { label: 'Normal', color: 'text-green-500', bg: 'bg-green-500/10' };
    }
    return { label: 'Normal', color: 'text-green-500', bg: 'bg-green-500/10' };
  };

  const CircularProgress = ({ value, max = 100, color }: { value: number; max?: number; color: string }) => {
    const percentage = (value / max) * 100;
    const circumference = 2 * Math.PI * 45;
    const strokeDashoffset = circumference - (percentage / 100) * circumference;

    return (
      <div className="relative w-32 h-32">
        <svg className="w-full h-full transform -rotate-90">
          <circle
            cx="64"
            cy="64"
            r="45"
            stroke="currentColor"
            strokeWidth="8"
            fill="none"
            className="text-gray-200"
          />
          <circle
            cx="64"
            cy="64"
            r="45"
            stroke="currentColor"
            strokeWidth="8"
            fill="none"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            className={color}
            style={{ transition: 'stroke-dashoffset 0.5s ease' }}
            strokeLinecap="round"
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="text-center">
            <div className="font-bold text-2xl text-[#2d4a2b]">{value.toFixed(1)}</div>
            <div className="text-xs text-[#5a7a58]">{max === 100 ? '%' : '°C'}</div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6 pb-32 lg:pb-8">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h1 className="font-bold text-[#2d4a2b] mb-2">Dashboard Monitoring</h1>
          <p className="text-[#5a7a58]">Real-time sensor data from your smart plant system</p>
        </div>
        <div className="flex items-center gap-4 flex-wrap lg:flex-nowrap">
          {/* Auto Watering Toggle Card */}
          <div className="flex items-center gap-3 bg-white rounded-2xl px-4 py-3 shadow-lg border border-[#84B179]/10">
            <div className="w-8 h-8 rounded-lg bg-[#E8F5BD]/85 flex items-center justify-center text-[#2d4a2b]">
              <Droplets className="w-4 h-4" />
            </div>
            <div>
              <div className="text-[10px] text-[#5a7a58] font-semibold uppercase tracking-wider">Auto Watering</div>
              <div className="flex items-center gap-2 mt-0.5">
                <Switch.Root
                  checked={wateringMode}
                  onCheckedChange={(checked) => setWateringMode(checked)}
                  className="w-10 h-5.5 rounded-full bg-gray-300 data-[state=checked]:bg-[#84B179] transition-colors relative flex items-center shadow-inner animate-none"
                >
                  <Switch.Thumb className="block w-4 h-4 bg-white rounded-full shadow transition-transform translate-x-0.5 data-[state=checked]:translate-x-5" />
                </Switch.Root>
                <span className={`text-xs font-bold ${wateringMode ? 'text-[#84B179]' : 'text-gray-400'}`}>
                  {wateringMode ? 'ON' : 'OFF'}
                </span>
              </div>
            </div>
          </div>

          {/* Device Card */}
          <div className="flex items-center gap-3 bg-white rounded-2xl px-4 py-3 shadow-lg">
            <div className={`w-3 h-3 rounded-full flex-shrink-0 ${
              deviceStatus.isOnline ? 'bg-green-500 animate-pulse' : 'bg-red-500'
            }`} />
            <div>
              <div className="text-sm font-medium text-[#2d4a2b]">
                {deviceStatus.isOnline ? 'Device Online' : 'Device Offline'}
              </div>
              <div className="text-xs text-[#5a7a58] flex items-center gap-2 flex-wrap">
                <span className="flex items-center gap-1">
                  <Wifi className="w-3 h-3" />
                  ESP32-SmartPlant
                </span>
                <span className={`flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[10px] font-semibold ${
                  isConnected
                    ? 'bg-green-500/15 text-green-600'
                    : 'bg-red-500/15 text-red-500'
                }`}>
                  <Radio className="w-2.5 h-2.5" />
                  MQTT
                  <span className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${
                    isConnected ? 'bg-green-500 animate-pulse' : 'bg-red-400'
                  }`} />
                  {isConnected ? 'Connected' : 'Disconnected'}
                </span>
                <span className={`flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[10px] font-semibold ${
                  wateringMode
                    ? 'bg-blue-500/15 text-blue-600'
                    : 'bg-amber-500/15 text-amber-600'
                }`}>
                  <Droplets className="w-2.5 h-2.5" />
                  Watering: {wateringMode ? 'Auto' : 'Manual'}
                </span>
                {deviceStatus.lastUpdate && (
                  <span className="opacity-70">
                    {deviceStatus.lastUpdate.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Sensor Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Temperature Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-3xl p-6 shadow-xl"
        >
          <div className="flex items-start justify-between mb-4">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-orange-400 to-red-500 flex items-center justify-center">
                  <Thermometer className="w-5 h-5 text-white" />
                </div>
                <h3 className="font-semibold text-[#2d4a2b]">Temperature</h3>
              </div>
              <p className="text-sm text-[#5a7a58]">Suhu Tanaman</p>
            </div>
            <div className={`px-3 py-1 rounded-full text-xs font-medium ${getStatus(displayData.temperature, 'temperature').bg} ${getStatus(displayData.temperature, 'temperature').color}`}>
              {getStatus(displayData.temperature, 'temperature').label}
            </div>
          </div>
          <div className="flex justify-center mb-4">
            <CircularProgress value={displayData.temperature} max={50} color="text-orange-500" />
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-[#2d4a2b] mb-1">{displayData.temperature.toFixed(1)}°C</div>
            <div className="text-sm text-[#5a7a58]">Range: 20-35°C</div>
          </div>
        </motion.div>

        {/* Humidity Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white rounded-3xl p-6 shadow-xl"
        >
          <div className="flex items-start justify-between mb-4">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-400 to-cyan-500 flex items-center justify-center">
                  <Droplets className="w-5 h-5 text-white" />
                </div>
                <h3 className="font-semibold text-[#2d4a2b]">Humidity</h3>
              </div>
              <p className="text-sm text-[#5a7a58]">Kelembapan Udara</p>
            </div>
            <div className="px-3 py-1 rounded-full text-xs font-medium bg-green-500/10 text-green-500">
              Normal
            </div>
          </div>
          <div className="flex justify-center mb-4">
            <CircularProgress value={displayData.humidity} color="text-blue-500" />
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-[#2d4a2b] mb-1">{displayData.humidity.toFixed(1)}%</div>
            <div className="text-sm text-[#5a7a58]">Optimal: 60-80%</div>
          </div>
        </motion.div>

        {/* Soil Moisture Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-white rounded-3xl p-6 shadow-xl"
        >
          <div className="flex items-start justify-between mb-4">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#84B179] to-[#A2CB8B] flex items-center justify-center">
                  <Sprout className="w-5 h-5 text-white" />
                </div>
                <h3 className="font-semibold text-[#2d4a2b]">Soil Moisture</h3>
              </div>
              <p className="text-sm text-[#5a7a58]">Kadar Air Tanah</p>
            </div>
            <div className={`px-3 py-1 rounded-full text-xs font-medium ${getStatus(displayData.soilMoisture, 'soil').bg} ${getStatus(displayData.soilMoisture, 'soil').color}`}>
              {getStatus(displayData.soilMoisture, 'soil').label}
            </div>
          </div>
          <div className="flex justify-center mb-4">
            <CircularProgress value={displayData.soilMoisture} color="text-[#84B179]" />
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-[#2d4a2b] mb-1">{displayData.soilMoisture.toFixed(1)}%</div>
            <div className="text-sm text-[#5a7a58]">Optimal: 40-60%</div>
            <div className="text-xs text-[#5a7a58] mt-2 font-medium">
              Mode: <span className={wateringMode ? "text-blue-600 font-semibold" : "text-amber-600 font-semibold"}>{wateringMode ? 'Auto (Siram < 40%)' : 'Manual'}</span>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Temperature Chart */}
        <div className="bg-white rounded-3xl p-6 shadow-xl">
          <h3 className="font-semibold text-[#2d4a2b] mb-4">Temperature Trend (per 1 min)</h3>
          <ResponsiveContainer width="100%" height={250}>
            <AreaChart data={sensorTrendHistory.temperature}>
              <defs>
                <linearGradient id="colorTemp" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#f97316" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#f97316" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#E8F5BD" />
              <XAxis dataKey="time" stroke="#5a7a58" />
              <YAxis stroke="#5a7a58" />
              <Tooltip />
              <Area type="monotone" dataKey="value" stroke="#f97316" fill="url(#colorTemp)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Humidity Chart */}
        <div className="bg-white rounded-3xl p-6 shadow-xl">
          <h3 className="font-semibold text-[#2d4a2b] mb-4">Humidity Trend (per 1 min)</h3>
          <ResponsiveContainer width="100%" height={250}>
            <AreaChart data={sensorTrendHistory.humidity}>
              <defs>
                <linearGradient id="colorHum" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#E8F5BD" />
              <XAxis dataKey="time" stroke="#5a7a58" />
              <YAxis stroke="#5a7a58" />
              <Tooltip />
              <Area type="monotone" dataKey="value" stroke="#3b82f6" fill="url(#colorHum)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Soil Moisture Chart Full Width */}
      <div className="bg-white rounded-3xl p-6 shadow-xl">
        <h3 className="font-semibold text-[#2d4a2b] mb-4">Soil Moisture Trend (per 1 min)</h3>
        <ResponsiveContainer width="100%" height={250}>
          <AreaChart data={sensorTrendHistory.soilMoisture}>
            <defs>
              <linearGradient id="colorSoil" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#84B179" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#84B179" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#E8F5BD" />
            <XAxis dataKey="time" stroke="#5a7a58" />
            <YAxis stroke="#5a7a58" />
            <Tooltip />
            <Area type="monotone" dataKey="value" stroke="#84B179" fill="url(#colorSoil)" strokeWidth={2} />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
