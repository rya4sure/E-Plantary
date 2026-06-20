import { Wifi, Bell, Droplets, Moon, Sun, Save, User, Clock, Radio } from 'lucide-react';
import { useState, useEffect } from 'react';
import * as Switch from '@radix-ui/react-switch';
import { motion } from 'motion/react';
import { useMqtt } from '../context/MqttContext';

export default function Settings() {
  const { isConnected, deviceStatus, publishThreshold, wateringMode, setWateringMode } = useMqtt();
  const [darkMode, setDarkMode] = useState(false);
  const [notifications, setNotifications] = useState(true);
  const [soilThreshold, setSoilThreshold] = useState(40);
  const [currentTime, setCurrentTime] = useState(new Date());

  const [wifiSettings, setWifiSettings] = useState({
    ssid: 'SmartPlant-IoT',
    connected: true,
  });

  const [deviceSettings, setDeviceSettings] = useState({
    deviceName: 'SmartPlant Monitor #1',
    location: 'Garden Area A',
  });

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const handleSave = () => {
    publishThreshold(soilThreshold);  // Sync threshold to ESP32 via MQTT
    alert('Settings saved & synced to device!');
  };

  const toggleTheme = () => {
    setDarkMode(!darkMode);
    document.documentElement.classList.toggle('dark');
  };

  return (
    <div className="space-y-6 pb-32 lg:pb-8">
      {/* Header */}
      <div>
        <h1 className="font-bold text-[#2d4a2b] mb-2">Settings</h1>
        <p className="text-[#5a7a58]">Konfigurasi sistem dan preferensi</p>
      </div>

      {/* User Profile */}
      

      {/* WiFi Configuration */}
      <div className="bg-white rounded-3xl p-6 shadow-xl">
        <h3 className="font-semibold text-[#2d4a2b] mb-4 flex items-center gap-2">
          <Wifi className="w-5 h-5" />
          WiFi Configuration
        </h3>
        <div className="space-y-4">
          <div className="flex items-center justify-between p-4 bg-[#E8F5BD]/30 rounded-2xl">
            <div className="flex items-center gap-3">
              <div className={`w-3 h-3 rounded-full ${
                isConnected ? 'bg-green-500 animate-pulse' : 'bg-red-500'
              }`} />
              <div>
                <div className="font-medium text-[#2d4a2b]">MQTT Broker</div>
                <div className="text-sm text-[#5a7a58]">
                  {isConnected ? 'Connected' : 'Disconnected'}
                  {deviceStatus.lastUpdate && isConnected && (
                    <span className="ml-2 opacity-70">
                      · Last data: {deviceStatus.lastUpdate.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                    </span>
                  )}
                </div>
              </div>
            </div>
            <Radio className={`w-5 h-5 ${isConnected ? 'text-green-500' : 'text-red-400'}`} />
          </div>
          <div>
            <label className="block text-sm font-medium text-[#2d4a2b] mb-2">Network SSID</label>
            <input
              type="text"
              value={wifiSettings.ssid}
              onChange={(e) => setWifiSettings({ ...wifiSettings, ssid: e.target.value })}
              className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-[#84B179] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-[#2d4a2b] mb-2">Password</label>
            <input
              type="password"
              placeholder="Enter WiFi password"
              className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-[#84B179] focus:outline-none"
            />
          </div>
          <button className="w-full px-6 py-3 bg-[#84B179] text-white rounded-2xl hover:bg-[#A2CB8B] transition-colors">
            Reconnect WiFi
          </button>
        </div>
      </div>

      {/* Device Settings */}
      

      {/* Threshold Settings */}
      <div className="bg-white rounded-3xl p-6 shadow-xl">
        <h3 className="font-semibold text-[#2d4a2b] mb-4">Soil Moisture Threshold</h3>
        <p className="text-sm text-[#5a7a58] mb-4">
          Sistem akan otomatis menyiram ketika soil moisture di bawah nilai ini (hanya aktif jika mode Auto Watering diaktifkan)
        </p>
        <div className="space-y-4">
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-sm font-medium text-[#2d4a2b]">Minimum Soil Moisture</label>
              <span className="text-2xl font-bold text-[#84B179]">{soilThreshold}%</span>
            </div>
            <input
              type="range"
              min="20"
              max="60"
              value={soilThreshold}
              onChange={(e) => setSoilThreshold(parseInt(e.target.value))}
              className="w-full accent-[#84B179]"
            />
            <div className="flex justify-between text-xs text-[#5a7a58] mt-1">
              <span>20% (Dry)</span>
              <span>60% (Wet)</span>
            </div>
          </div>
          <div className="p-4 bg-blue-50 border border-blue-200 rounded-2xl">
            <p className="text-sm text-blue-700">
              💡 Recommended: 35-45% untuk kebanyakan tanaman. Sesuaikan dengan jenis tanaman Anda.
            </p>
          </div>
        </div>
      </div>

      {/* System Preferences */}
      <div className="bg-white rounded-3xl p-6 shadow-xl">
        <h3 className="font-semibold text-[#2d4a2b] mb-4">System Preferences</h3>
        <div className="space-y-4">
          {/* Dark Mode */}
          <div className="flex items-center justify-between p-4 bg-gray-50 rounded-2xl">
            <div className="flex items-center gap-3">
              {darkMode ? <Moon className="w-5 h-5 text-[#2d4a2b]" /> : <Sun className="w-5 h-5 text-[#2d4a2b]" />}
              <div>
                <div className="font-medium text-[#2d4a2b]">Dark Mode</div>
                <div className="text-sm text-[#5a7a58]">Toggle dark/light theme</div>
              </div>
            </div>
            <Switch.Root
              checked={darkMode}
              onCheckedChange={toggleTheme}
              className="w-14 h-7 rounded-full bg-gray-300 data-[state=checked]:bg-[#84B179] transition-colors shadow-inner"
            >
              <Switch.Thumb className="block w-5 h-5 bg-white rounded-full shadow-lg transition-transform translate-x-1 data-[state=checked]:translate-x-7" />
            </Switch.Root>
          </div>

          {/* Notifications */}
          <div className="flex items-center justify-between p-4 bg-gray-50 rounded-2xl">
            <div className="flex items-center gap-3">
              <Bell className="w-5 h-5 text-[#2d4a2b]" />
              <div>
                <div className="font-medium text-[#2d4a2b]">Notifications</div>
                <div className="text-sm text-[#5a7a58]">Enable push notifications</div>
              </div>
            </div>
            <Switch.Root
              checked={notifications}
              onCheckedChange={setNotifications}
              className="w-14 h-7 rounded-full bg-gray-300 data-[state=checked]:bg-[#84B179] transition-colors shadow-inner"
            >
              <Switch.Thumb className="block w-5 h-5 bg-white rounded-full shadow-lg transition-transform translate-x-1 data-[state=checked]:translate-x-7" />
            </Switch.Root>
          </div>

          {/* Auto Watering Mode */}
          <div className="flex items-center justify-between p-4 bg-gray-50 rounded-2xl">
            <div className="flex items-center gap-3">
              <Droplets className="w-5 h-5 text-[#2d4a2b]" />
              <div>
                <div className="font-medium text-[#2d4a2b]">Auto Watering</div>
                <div className="text-sm text-[#5a7a58]">
                  {wateringMode
                    ? 'Mode Otomatis — ESP32 akan menyiram jika tanah kering'
                    : 'Mode Manual — Siram hanya dari kontrol web'
                  }
                </div>
              </div>
            </div>
            <Switch.Root
              checked={wateringMode}
              onCheckedChange={(checked) => setWateringMode(checked)}
              className="w-14 h-7 rounded-full bg-gray-300 data-[state=checked]:bg-[#84B179] transition-colors shadow-inner"
            >
              <Switch.Thumb className="block w-5 h-5 bg-white rounded-full shadow-lg transition-transform translate-x-1 data-[state=checked]:translate-x-7" />
            </Switch.Root>
          </div>
        </div>
      </div>

      {/* Notification Settings */}
      <div className="bg-white rounded-3xl p-6 shadow-xl">
        <h3 className="font-semibold text-[#2d4a2b] mb-4">Notification Settings</h3>
        <div className="space-y-3">
          {[
            { label: 'Low Soil Moisture Alert', description: 'Notify when soil is too dry' },
            { label: 'High Temperature Alert', description: 'Notify when temperature exceeds limit' },
            { label: 'Watering Complete', description: 'Notify when watering session completes' },
            { label: 'Device Offline', description: 'Notify when device loses connection' },
          ].map((item, index) => (
            <div key={index} className="flex items-center justify-between p-3 hover:bg-gray-50 rounded-xl transition-colors">
              <div>
                <div className="text-sm font-medium text-[#2d4a2b]">{item.label}</div>
                <div className="text-xs text-[#5a7a58]">{item.description}</div>
              </div>
              <Switch.Root
                defaultChecked
                className="w-11 h-6 rounded-full bg-gray-300 data-[state=checked]:bg-[#84B179] transition-colors shadow-inner"
              >
                <Switch.Thumb className="block w-4 h-4 bg-white rounded-full shadow-lg transition-transform translate-x-1 data-[state=checked]:translate-x-5" />
              </Switch.Root>
            </div>
          ))}
        </div>
      </div>

      {/* Date & Time */}
      <div className="bg-white rounded-3xl p-6 shadow-xl">
        <h3 className="font-semibold text-[#2d4a2b] mb-4 flex items-center gap-2">
          <Clock className="w-5 h-5" />
          Date & Time
        </h3>
        <div className="bg-gradient-to-br from-[#84B179] to-[#A2CB8B] rounded-2xl p-6 text-white">
          <div className="text-center">
            <div className="text-4xl font-bold mb-2">
              {currentTime.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
            </div>
            <div className="text-lg opacity-90">
              {currentTime.toLocaleDateString('id-ID', { weekday: 'long' })}
            </div>
            <div className="text-sm opacity-80 mt-1">
              {currentTime.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}
            </div>
          </div>
          <div className="mt-4 pt-4 border-t border-white/20 flex items-center justify-center gap-2 text-sm opacity-80">
            <Clock className="w-4 h-4" />
            <span>System synchronized with device</span>
          </div>
        </div>
      </div>

      {/* Save Button */}
      <motion.button
        whileTap={{ scale: 0.98 }}
        onClick={handleSave}
        className="w-full px-6 py-4 bg-[#84B179] text-white rounded-2xl hover:bg-[#A2CB8B] transition-colors shadow-xl flex items-center justify-center gap-2 sticky bottom-20 lg:bottom-6"
      >
        <Save className="w-5 h-5" />
        Save Settings
      </motion.button>
    </div>
  );
}
