import { ArrowRight, Droplets, Thermometer, Gauge } from 'lucide-react';
import { motion } from 'motion/react';

interface LandingPageProps {
  onGetStarted: () => void;
}

export default function LandingPage({ onGetStarted }: LandingPageProps) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-[#E8F5BD] via-[#C7EABB] to-[#A2CB8B]">
      {/* Navbar */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-md border-b border-[#84B179]/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 rounded-xl bg-[#84B179] flex items-center justify-center">
                <Droplets className="w-6 h-6 text-white" />
              </div>
              <span className="font-semibold text-lg text-[#2d4a2b]">SmartPlant</span>
            </div>
            <button
              onClick={onGetStarted}
              className="px-6 py-2 bg-[#84B179] text-white rounded-full hover:bg-[#A2CB8B] transition-colors"
            >
              Dashboard
            </button>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <div className="pt-32 pb-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            {/* Left Content */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6 }}
            >
              <div className="inline-block px-4 py-2 bg-white/60 backdrop-blur-sm rounded-full mb-6">
                <span className="text-sm text-[#2d4a2b]">🌱 IoT Smart Farming Technology</span>
              </div>
              <h1 className="text-5xl lg:text-6xl font-bold text-[#2d4a2b] mb-6 leading-tight">
                Smart Plant Monitoring & Automatic Watering System
              </h1>
              <p className="text-xl text-[#5a7a58] mb-8 leading-relaxed">
                Monitor suhu, kelembapan udara, dan soil moisture tanaman Anda secara realtime.
                Sistem penyiraman otomatis berbasis IoT untuk pertanian modern yang efisien.
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <button
                  onClick={onGetStarted}
                  className="px-8 py-4 bg-[#84B179] text-white rounded-2xl hover:bg-[#A2CB8B] transition-all shadow-lg hover:shadow-xl flex items-center justify-center gap-2 group"
                >
                  Start Monitoring
                  <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </button>
                <button className="px-8 py-4 bg-white text-[#84B179] rounded-2xl hover:bg-white/90 transition-all shadow-lg">
                  Learn More
                </button>
              </div>
            </motion.div>

            {/* Right Content - Feature Cards */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="grid gap-6"
            >
              {/* Temperature Card */}
              <div className="bg-white/90 backdrop-blur-sm rounded-3xl p-6 shadow-xl hover:shadow-2xl transition-all">
                <div className="flex items-start gap-4">
                  <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#84B179] to-[#A2CB8B] flex items-center justify-center flex-shrink-0">
                    <Thermometer className="w-7 h-7 text-white" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-[#2d4a2b] mb-2">Real-time Temperature</h3>
                    <p className="text-[#5a7a58]">Monitor suhu tanaman secara akurat dengan sensor IoT</p>
                  </div>
                </div>
              </div>

              {/* Humidity Card */}
              <div className="bg-white/90 backdrop-blur-sm rounded-3xl p-6 shadow-xl hover:shadow-2xl transition-all">
                <div className="flex items-start gap-4">
                  <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#A2CB8B] to-[#C7EABB] flex items-center justify-center flex-shrink-0">
                    <Droplets className="w-7 h-7 text-white" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-[#2d4a2b] mb-2">Soil Moisture Detection</h3>
                    <p className="text-[#5a7a58]">Deteksi kadar air tanah untuk penyiraman optimal</p>
                  </div>
                </div>
              </div>

              {/* Auto Watering Card */}
              <div className="bg-white/90 backdrop-blur-sm rounded-3xl p-6 shadow-xl hover:shadow-2xl transition-all">
                <div className="flex items-start gap-4">
                  <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#84B179] to-[#5a9a7a] flex items-center justify-center flex-shrink-0">
                    <Gauge className="w-7 h-7 text-white" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-[#2d4a2b] mb-2">Automatic Watering</h3>
                    <p className="text-[#5a7a58]">Sistem penyiraman otomatis dengan scheduler pintar</p>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </div>

      {/* Stats Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
        
      </div>
    </div>
  );
}
