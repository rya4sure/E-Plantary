// ============================================================
//  E-Plantary — MQTT Context
//  Manages the MQTT connection, sensor data state,
//  sensor trend history, scheduler engine, and
//  publish helpers for pump control, schedules, and settings.
//
//  ⚠️  WAJIB DIISI SEBELUM DIPAKAI:
//       Ganti BROKER_URL, MQTT_USER, MQTT_PASS
//       sesuai konfigurasi broker MQTT Anda.
// ============================================================
import {
  createContext,
  useContext,
  useEffect,
  useState,
  useRef,
  useCallback,
  ReactNode,
} from 'react';
import mqtt, { MqttClient } from 'mqtt';

// ─── 🔧 Konfigurasi Broker MQTT ───────────────────────────
// Opsi A: HiveMQ Cloud
//   Format WAJIB: wss://<broker-host>:8884/mqtt
const BROKER_URL = 'wss://dd5e605b64124edca445c975cb55779f.s1.eu.hivemq.cloud:8884/mqtt';
const MQTT_USER = 'rraya';
const MQTT_PASS = 'Rayarya77';

// Opsi B: Mosquitto Lokal (uncomment jika pakai lokal)
// const BROKER_URL = 'ws://192.168.1.100:9001';  // ← ganti IP laptop Anda
// const MQTT_USER  = '';
// const MQTT_PASS  = '';
// ──────────────────────────────────────────────────────────

// ─── MQTT Topic Constants ─────────────────────────────────
export const TOPICS = {
  SENSOR_TEMP: 'eplantary/sensor/temperature',
  SENSOR_HUM: 'eplantary/sensor/humidity',
  SENSOR_SOIL: 'eplantary/sensor/soil',
  SENSOR_STATUS: 'eplantary/sensor/status',
  CONTROL_PUMP: 'eplantary/control/pump',
  CONTROL_PUMP_TIMED: 'eplantary/control/pump/timed',
  SCHEDULE_SYNC: 'eplantary/schedule/sync',
  SETTINGS_THRESHOLD: 'eplantary/settings/threshold',
  SETTINGS_WATERING_MODE: 'eplantary/settings/watering_mode',
} as const;

// ─── Sensor Trend Constants ───────────────────────────────
const MAX_HISTORY = 60;            // ~1 jam data (1 point per menit)
const TREND_INTERVAL_MS = 60_000;  // 1 menit

// ─── Scheduler Constants ─────────────────────────────────
const SCHEDULES_STORAGE_KEY = 'eplantary-schedules';
const AUTO_MODE_STORAGE_KEY = 'eplantary-auto-mode';
const WATERING_MODE_STORAGE_KEY = 'eplantary-watering-mode';

const DAYS_MAP: Record<string, number> = {
  'Sun': 0, 'Mon': 1, 'Tue': 2, 'Wed': 3, 'Thu': 4, 'Fri': 5, 'Sat': 6,
};

// ─── Types ────────────────────────────────────────────────
export interface SensorData {
  temperature: number;
  humidity: number;
  soilMoisture: number;
}

export interface DataPoint {
  time: string;
  value: number;
}

export interface SensorTrendHistory {
  temperature: DataPoint[];
  humidity: DataPoint[];
  soilMoisture: DataPoint[];
}

export interface DeviceStatus {
  isOnline: boolean;
  lastUpdate: Date | null;
}

export interface Schedule {
  id: number;
  time: string;
  duration: number;  // menit
  days: string[];
  enabled: boolean;
  lastTriggered?: string;
}

export interface WateringRecord {
  id: number;
  date: string;       // YYYY-MM-DD
  time: string;       // HH:MM
  duration: string;    // display string e.g. "1:30"
  durationSec: number; // raw seconds
  type: 'Manual' | 'Auto' | 'Timed';
  status: 'Completed' | 'In Progress';
}

export interface MqttContextValue {
  sensorData: SensorData;
  deviceStatus: DeviceStatus;
  isConnected: boolean;
  pumpActive: boolean;
  wateringHistory: WateringRecord[];
  // Sensor trend history (collected centrally)
  sensorTrendHistory: SensorTrendHistory;
  trendTick: number;
  // Scheduler state
  schedules: Schedule[];
  setSchedules: React.Dispatch<React.SetStateAction<Schedule[]>>;
  autoMode: boolean;
  setAutoMode: React.Dispatch<React.SetStateAction<boolean>>;
  nextScheduleInfo: string;
  lastTriggeredInfo: string;
  // Watering mode (auto/manual for soil-threshold-based watering)
  wateringMode: boolean;  // true = auto, false = manual
  setWateringMode: (enabled: boolean) => void;
  // Publish helpers
  publishPumpOn: () => void;
  publishPumpOff: () => void;
  publishPumpTimed: (seconds: number) => void;
  publishSchedules: (schedules: Schedule[]) => void;
  publishThreshold: (value: number) => void;
}

// ─── Default Values ───────────────────────────────────────
const defaultSensor: SensorData = {
  temperature: 0,
  humidity: 0,
  soilMoisture: 0,
};

const defaultStatus: DeviceStatus = {
  isOnline: false,
  lastUpdate: null,
};

const MqttContext = createContext<MqttContextValue | null>(null);

// ─── Provider ─────────────────────────────────────────────
export function MqttProvider({ children }: { children: ReactNode }) {
  const [sensorData, setSensorData] = useState<SensorData>(defaultSensor);
  const [deviceStatus, setDeviceStatus] = useState<DeviceStatus>(defaultStatus);
  const [isConnected, setIsConnected] = useState(false);
  const [pumpActive, setPumpActive] = useState(false);
  const [wateringHistory, setWateringHistory] = useState<WateringRecord[]>([]);

  // ── Sensor Trend History (persistent across pages) ──────
  const tempHistoryRef  = useRef<DataPoint[]>([]);
  const humHistoryRef   = useRef<DataPoint[]>([]);
  const soilHistoryRef  = useRef<DataPoint[]>([]);
  const lastTrendUpdateRef = useRef<number>(0);
  const [trendTick, setTrendTick] = useState(0);

  // ── Scheduler State (persistent via localStorage) ───────
  const [schedules, setSchedules] = useState<Schedule[]>(() => {
    try {
      const stored = localStorage.getItem(SCHEDULES_STORAGE_KEY);
      return stored ? JSON.parse(stored) : [];
    } catch { return []; }
  });
  const [autoMode, setAutoMode] = useState<boolean>(() => {
    try {
      const stored = localStorage.getItem(AUTO_MODE_STORAGE_KEY);
      return stored !== null ? JSON.parse(stored) : true;
    } catch { return true; }
  });
  // Watering mode: false = manual (default), true = auto
  const [wateringMode, setWateringModeState] = useState<boolean>(() => {
    try {
      const stored = localStorage.getItem(WATERING_MODE_STORAGE_KEY);
      return stored !== null ? JSON.parse(stored) : false; // Default: manual
    } catch { return false; }
  });
  const [nextScheduleInfo, setNextScheduleInfo] = useState('');
  const [lastTriggeredInfo, setLastTriggeredInfo] = useState('');
  const schedulerIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const clientRef = useRef<MqttClient | null>(null);
  const pumpTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pumpStartTimeRef = useRef<number | null>(null);
  const pumpTypeRef = useRef<'Manual' | 'Auto' | 'Timed'>('Manual');
  const activeRecordIdRef = useRef<number | null>(null);

  // ── Helper: add watering record ─────────────────────────
  const addWateringRecord = useCallback((type: 'Manual' | 'Auto' | 'Timed', status: 'Completed' | 'In Progress', durationSec: number) => {
    const now = new Date();
    const record: WateringRecord = {
      id: Date.now(),
      date: now.toISOString().split('T')[0],
      time: now.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }),
      duration: `${Math.floor(durationSec / 60)}:${(durationSec % 60).toString().padStart(2, '0')}`,
      durationSec,
      type,
      status,
    };
    activeRecordIdRef.current = record.id;
    setWateringHistory(prev => [record, ...prev].slice(0, 50)); // Keep last 50 records
    return record.id;
  }, []);

  // ── Helper: complete active record ──────────────────────
  const completeActiveRecord = useCallback(() => {
    if (pumpStartTimeRef.current) {
      const elapsed = Math.round((Date.now() - pumpStartTimeRef.current) / 1000);
      const recordId = activeRecordIdRef.current;
      if (recordId) {
        setWateringHistory(prev => prev.map(r =>
          r.id === recordId
            ? {
                ...r,
                status: 'Completed' as const,
                duration: `${Math.floor(elapsed / 60)}:${(elapsed % 60).toString().padStart(2, '0')}`,
                durationSec: elapsed,
              }
            : r
        ));
      }
      pumpStartTimeRef.current = null;
      activeRecordIdRef.current = null;
    }
  }, []);

  // ── Publish helper ──────────────────────────────────────
  const publish = useCallback((topic: string, payload: string, retain = false) => {
    if (clientRef.current?.connected) {
      clientRef.current.publish(topic, payload, { retain, qos: 1 });
    } else {
      console.warn('[MQTT] Not connected, cannot publish to', topic);
    }
  }, []);

  // ── Pump commands ───────────────────────────────────────
  const publishPumpOn = useCallback(() => {
    publish(TOPICS.CONTROL_PUMP, 'ON');
    setPumpActive(true);
    pumpStartTimeRef.current = Date.now();
    pumpTypeRef.current = 'Manual';
    addWateringRecord('Manual', 'In Progress', 0);
    // Clear any existing timed stop
    if (pumpTimerRef.current) clearTimeout(pumpTimerRef.current);
  }, [publish, addWateringRecord]);

  const publishPumpOff = useCallback(() => {
    publish(TOPICS.CONTROL_PUMP, 'OFF');
    setPumpActive(false);
    completeActiveRecord();
    if (pumpTimerRef.current) clearTimeout(pumpTimerRef.current);
  }, [publish, completeActiveRecord]);

  const publishPumpTimed = useCallback((seconds: number) => {
    publish(TOPICS.CONTROL_PUMP_TIMED, String(seconds));
    setPumpActive(true);
    pumpStartTimeRef.current = Date.now();
    pumpTypeRef.current = 'Timed';
    addWateringRecord('Timed', 'In Progress', seconds);
    // Auto-reset UI pump state after duration
    if (pumpTimerRef.current) clearTimeout(pumpTimerRef.current);
    pumpTimerRef.current = setTimeout(() => {
      setPumpActive(false);
      completeActiveRecord();
    }, seconds * 1000);
  }, [publish, addWateringRecord, completeActiveRecord]);

  const publishSchedules = useCallback((schedules: Schedule[]) => {
    const payload = JSON.stringify({ schedules });
    publish(TOPICS.SCHEDULE_SYNC, payload);
  }, [publish]);

  const publishThreshold = useCallback((value: number) => {
    publish(TOPICS.SETTINGS_THRESHOLD, String(value));
  }, [publish]);

  // Watering mode: publish "auto" or "manual" to ESP32
  const setWateringMode = useCallback((enabled: boolean) => {
    setWateringModeState(enabled);
    localStorage.setItem(WATERING_MODE_STORAGE_KEY, JSON.stringify(enabled));
    publish(TOPICS.SETTINGS_WATERING_MODE, enabled ? 'auto' : 'manual', true);
    console.log(`[MQTT] Watering mode set to: ${enabled ? 'auto' : 'manual'}`);
  }, [publish]);

  // ── MQTT Connection ─────────────────────────────────────
  useEffect(() => {
    let client: MqttClient;

    try {
      client = mqtt.connect(BROKER_URL, {
        username: MQTT_USER || undefined,
        password: MQTT_PASS || undefined,
        clientId: `eplantary-web-${Math.random().toString(16).slice(2, 8)}`,
        clean: true,
        reconnectPeriod: 3000,
        connectTimeout: 10000,
        // HiveMQ Cloud menggunakan WSS (TLS), browser handle sertifikat secara otomatis
        rejectUnauthorized: false,
      });
    } catch (err) {
      console.error('[MQTT] Failed to create client (check BROKER_URL format):', err);
      return;
    }

    clientRef.current = client;

    client.on('connect', () => {
      console.log('[MQTT] ✅ Connected to broker');
      setIsConnected(true);

      client.subscribe(
        [
          TOPICS.SENSOR_TEMP,
          TOPICS.SENSOR_HUM,
          TOPICS.SENSOR_SOIL,
          TOPICS.SENSOR_STATUS,
          TOPICS.CONTROL_PUMP,
        ],
        { qos: 1 },
        (err) => {
          if (!err) console.log('[MQTT] 📡 Subscribed to all sensor & control topics');
          else console.error('[MQTT] Subscribe error:', err);
        },
      );
    });

    client.on('message', (topic, message) => {
      const value = message.toString().trim();

      switch (topic) {
        case TOPICS.SENSOR_TEMP: {
          const parsed = parseFloat(value);
          if (!isNaN(parsed)) {
            setSensorData(prev => ({ ...prev, temperature: parsed }));
            setDeviceStatus(prev => ({ ...prev, isOnline: true, lastUpdate: new Date() }));
          }
          break;
        }
        case TOPICS.SENSOR_HUM: {
          const parsed = parseFloat(value);
          if (!isNaN(parsed)) setSensorData(prev => ({ ...prev, humidity: parsed }));
          break;
        }
        case TOPICS.SENSOR_SOIL: {
          const parsed = parseFloat(value);
          if (!isNaN(parsed)) setSensorData(prev => ({ ...prev, soilMoisture: parsed }));
          break;
        }
        case TOPICS.SENSOR_STATUS:
          setDeviceStatus(prev => ({
            ...prev,
            isOnline: value === 'online',
            lastUpdate: new Date(),
          }));
          break;
        case TOPICS.CONTROL_PUMP:
          // Sync pump state if ESP32 triggers auto-watering independently
          if (value === 'ON' && !pumpStartTimeRef.current) {
            // ESP32 started pump (auto-threshold) — track it
            setPumpActive(true);
            pumpStartTimeRef.current = Date.now();
            pumpTypeRef.current = 'Auto';
            const now = new Date();
            const record: WateringRecord = {
              id: Date.now(),
              date: now.toISOString().split('T')[0],
              time: now.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }),
              duration: '0:00',
              durationSec: 0,
              type: 'Auto',
              status: 'In Progress',
            };
            activeRecordIdRef.current = record.id;
            setWateringHistory(prev => [record, ...prev].slice(0, 50));
          } else if (value === 'OFF') {
            setPumpActive(false);
            // completeActiveRecord will be called via the ref
            if (pumpStartTimeRef.current && activeRecordIdRef.current) {
              const elapsed = Math.round((Date.now() - pumpStartTimeRef.current) / 1000);
              const recordId = activeRecordIdRef.current;
              setWateringHistory(prev => prev.map(r =>
                r.id === recordId
                  ? {
                      ...r,
                      status: 'Completed' as const,
                      duration: `${Math.floor(elapsed / 60)}:${(elapsed % 60).toString().padStart(2, '0')}`,
                      durationSec: elapsed,
                    }
                  : r
              ));
              pumpStartTimeRef.current = null;
              activeRecordIdRef.current = null;
            }
          }
          break;
      }
    });

    client.on('error', (err) => {
      console.error('[MQTT] ❌ Error:', err.message);
      setIsConnected(false);
    });

    client.on('reconnect', () => {
      console.log('[MQTT] 🔄 Reconnecting...');
      setIsConnected(false);
    });

    client.on('close', () => {
      console.log('[MQTT] 🔌 Connection closed');
      setIsConnected(false);
      setDeviceStatus(prev => ({ ...prev, isOnline: false }));
    });

    return () => {
      clientRef.current?.end(true);
      if (pumpTimerRef.current) clearTimeout(pumpTimerRef.current);
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // ── Offline detector (10s no heartbeat → device offline) ─
  useEffect(() => {
    const interval = setInterval(() => {
      setDeviceStatus(prev => {
        if (prev.isOnline && prev.lastUpdate) {
          const silentMs = Date.now() - prev.lastUpdate.getTime();
          if (silentMs > 10000) {
            console.warn('[MQTT] Device heartbeat timeout — marking offline');
            return { ...prev, isOnline: false };
          }
        }
        return prev;
      });
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  // ── Sensor Trend History Collection (every 1 minute) ────
  useEffect(() => {
    if (sensorData.temperature === 0) return;

    const now = Date.now();
    if (lastTrendUpdateRef.current !== 0 && (now - lastTrendUpdateRef.current) < TREND_INTERVAL_MS) {
      return;
    }

    lastTrendUpdateRef.current = now;
    const timeLabel = new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });

    const push = (arr: DataPoint[], val: number) => {
      const next = [...arr, { time: timeLabel, value: parseFloat(val.toFixed(1)) }];
      return next.length > MAX_HISTORY ? next.slice(-MAX_HISTORY) : next;
    };

    tempHistoryRef.current  = push(tempHistoryRef.current,  sensorData.temperature);
    humHistoryRef.current   = push(humHistoryRef.current,   sensorData.humidity);
    soilHistoryRef.current  = push(soilHistoryRef.current,  sensorData.soilMoisture);

    setTrendTick(t => t + 1);
  }, [sensorData]);

  // ── Persist schedules to localStorage ───────────────────
  useEffect(() => {
    localStorage.setItem(SCHEDULES_STORAGE_KEY, JSON.stringify(schedules));
    publishSchedules(schedules);
  }, [schedules, publishSchedules]);

  useEffect(() => {
    localStorage.setItem(AUTO_MODE_STORAGE_KEY, JSON.stringify(autoMode));
  }, [autoMode]);

  // ── Sync watering mode to ESP32 on reconnect ────────────
  useEffect(() => {
    if (isConnected) {
      // Re-publish watering mode on reconnect so ESP32 stays in sync
      publish(TOPICS.SETTINGS_WATERING_MODE, wateringMode ? 'auto' : 'manual', true);
    }
  }, [isConnected]); // eslint-disable-line react-hooks/exhaustive-deps

  // ── Calculate next schedule ─────────────────────────────
  const getNextSchedule = useCallback(() => {
    if (!autoMode) return 'Auto mode dinonaktifkan';

    const now = new Date();
    const currentDay = now.getDay();
    const currentMinutes = now.getHours() * 60 + now.getMinutes();

    let nearestMinutes = Infinity;
    let nearestSchedule: Schedule | null = null;
    let nearestDayOffset = 0;

    for (const schedule of schedules) {
      if (!schedule.enabled) continue;

      const [h, m] = schedule.time.split(':').map(Number);
      const scheduleMinutes = h * 60 + m;

      for (const dayName of schedule.days) {
        const dayNum = DAYS_MAP[dayName];
        let dayOffset = (dayNum - currentDay + 7) % 7;

        if (dayOffset === 0 && scheduleMinutes <= currentMinutes) {
          dayOffset = 7;
        }

        const totalMinutesFromNow = dayOffset * 24 * 60 + (scheduleMinutes - currentMinutes);

        if (totalMinutesFromNow < nearestMinutes) {
          nearestMinutes = totalMinutesFromNow;
          nearestSchedule = schedule;
          nearestDayOffset = dayOffset;
        }
      }
    }

    if (!nearestSchedule) return 'Tidak ada jadwal aktif';

    if (nearestDayOffset === 0) {
      const hoursLeft = Math.floor(nearestMinutes / 60);
      const minsLeft = nearestMinutes % 60;
      return `Berikutnya: ${nearestSchedule.time} hari ini (${hoursLeft}j ${minsLeft}m lagi) — ${nearestSchedule.duration} menit`;
    } else {
      const dayNames = Object.entries(DAYS_MAP).find(([, v]) => v === ((currentDay + nearestDayOffset) % 7));
      return `Berikutnya: ${nearestSchedule.time} ${dayNames?.[0] || ''} (${nearestDayOffset} hari lagi) — ${nearestSchedule.duration} menit`;
    }
  }, [autoMode, schedules]);

  // ── Auto Scheduler Engine — check every 30s (runs globally) ─
  useEffect(() => {
    if (schedulerIntervalRef.current) {
      clearInterval(schedulerIntervalRef.current);
    }

    if (!autoMode) {
      setNextScheduleInfo('Auto mode dinonaktifkan');
      return;
    }

    const checkSchedules = () => {
      const now = new Date();
      const currentDay = now.getDay();
      const currentTime = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
      const todayStr = now.toISOString().split('T')[0];

      for (const schedule of schedules) {
        if (!schedule.enabled) continue;

        const todayMatches = schedule.days.some(day => DAYS_MAP[day] === currentDay);
        if (!todayMatches) continue;

        if (currentTime !== schedule.time) continue;

        if (schedule.lastTriggered === todayStr) continue;

        if (!pumpActive) {
          const durationSeconds = schedule.duration * 60;
          publishPumpTimed(durationSeconds);

          setSchedules(prev => prev.map(s =>
            s.id === schedule.id ? { ...s, lastTriggered: todayStr } : s
          ));

          setLastTriggeredInfo(`✅ Terakhir dipicu: ${schedule.time} (${schedule.duration} menit) — ${now.toLocaleTimeString('id-ID')}`);
          console.log(`[Scheduler] ✅ Auto-watering triggered: ${schedule.time}, ${schedule.duration} min`);
        }
      }

      setNextScheduleInfo(getNextSchedule());
    };

    checkSchedules();
    schedulerIntervalRef.current = setInterval(checkSchedules, 30_000);

    return () => {
      if (schedulerIntervalRef.current) {
        clearInterval(schedulerIntervalRef.current);
      }
    };
  }, [autoMode, schedules, pumpActive, publishPumpTimed, getNextSchedule]);

  // ── Build trend history snapshot for consumers ──────────
  const sensorTrendHistory: SensorTrendHistory = {
    temperature: tempHistoryRef.current,
    humidity: humHistoryRef.current,
    soilMoisture: soilHistoryRef.current,
  };

  return (
    <MqttContext.Provider
      value={{
        sensorData,
        deviceStatus,
        isConnected,
        pumpActive,
        wateringHistory,
        sensorTrendHistory,
        trendTick,
        schedules,
        setSchedules,
        autoMode,
        setAutoMode,
        nextScheduleInfo,
        lastTriggeredInfo,
        wateringMode,
        setWateringMode,
        publishPumpOn,
        publishPumpOff,
        publishPumpTimed,
        publishSchedules,
        publishThreshold,
      }}
    >
      {children}
    </MqttContext.Provider>
  );
}

// ─── Hook ─────────────────────────────────────────────────
export function useMqtt(): MqttContextValue {
  const ctx = useContext(MqttContext);
  if (!ctx) throw new Error('useMqtt must be used inside <MqttProvider>');
  return ctx;
}
