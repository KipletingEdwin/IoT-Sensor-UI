
import { useState, useEffect } from "react";
import { Provider } from "react-redux";
import { store as reduxStore } from "./redux/store";
import { initializeReduxSensors } from "./redux/sensorsSlice";
import { useAssetStore } from "./zustand/assetStore";
import { useWebSocketStream } from "./components/useWebSocketStream";
import { ReduxCell } from "./components/ReduxCell";
import { ZustandCell } from "./components/ZustandCell";
import { ChartNoAxesCombined } from "lucide-react";
import { AnalyticsChart } from "./components/AnalyticsChart";
import axios from "axios";

// Hardcoded array of keys matching our backend PostgreSQL seeds exactly
const SENSOR_IDS = [
  "SNSR-001",
  "SNSR-002",
  "SNSR-003",
  "SNSR-004",
  "SNSR-005",
  "SNSR-006",
  "SNSR-007",
  "SNSR-008",
  "SNSR-009",
  "SNSR-010",
];

export default function App() {

  const [framework, setFramework] = useState("redux"); // 'redux' or 'zustand'
  const [isTestRunning, setIsTestRunning] = useState(false);
  const [latencyHistoryLog, setLatencyHistoryLog] = useState([]);

  // High-Precision Telemetry Metrics State Tracking
  const [avgLatency, setAvgLatency] = useState(0);
  const [totalUpdates, setTotalUpdates] = useState(0);
  const [heapMemory, setHeapMemory] = useState({ used: 0, total: 0 });

  // Connect state setters from Zustand store
  const initZustand = useAssetStore((state) => state.initializeSensors);

  // Synchronise static seed foundations uniformly across both store providers on load
  useEffect(() => { 

    const fetchAuthenticHardwareProfiles = async () => {
      try{
        const response = await axios.get('http://localhost:3000/api/v1/simulations');
        const databaseSensors = response.data;

        if(databaseSensors && databaseSensors.length > 0) {
          initZustand(databaseSensors);
          reduxStore.dispatch(initializeReduxSensors(databaseSensors));
        }

      } catch(err) {
        console.log('Failed to fetch intial database profiles:', err);

        const fallbackData = SENSOR_IDS.map((id, index) => ({
          sensor_id: id,
          machine_name: `Factory Hardware Unit ${index + 1}`,
          tempreture: 40.0,
          voltage: 220.0,
          status: "Normal"
        }));
        initZustand(fallbackData);
        reduxStore.dispatch(initializeReduxSensors(fallbackData));
      }
    };
    fetchAuthenticHardwareProfiles();

  }, [initZustand]);

  // Connect dynamically to our streaming custom WebSocket consumer hook
  useWebSocketStream(framework, isTestRunning);

  // Set up PerformanceObserver to capture microsecond-level state action delay values
  useEffect(() => {
    const observer = new PerformanceObserver((list) => {
      if (!isTestRunning) return;

      const entries = list.getEntries();

      // Extract the raw microsecond durations from this batch
      const newDurations = entries.map((entry) => entry.duration);

      // Append the raw lists to our comprehensive historical logging array
      setLatencyHistoryLog((prev) => [...prev, ...newDurations]);
      setTotalUpdates((prev) => prev + entries.length);

      const sum = entries.reduce((acc, entry) => acc + entry.duration, 0);
      setAvgLatency((prevAvg) => {
        if (prevAvg === 0) return sum / entries.length;
        return (prevAvg + sum / entries.length) / 2;
      });
    });

    observer.observe({ entryTypes: ["measure"], buffered: true });
    return () => observer.disconnect();
  }, [framework, isTestRunning]);

  // Continuous monitoring loop to track active browser heap allocation changes
  useEffect(() => {
    if (!isTestRunning) return;
    const memSamplingInterval = setInterval(() => {
      if (window.performance && window.performance.memory) {
        const memData = window.performance.memory;
        setHeapMemory({
          used: (memData.usedJSHeapSize / 1024 / 1024).toFixed(2),
          total: (memData.totalJSHeapSize / 1024 / 1024).toFixed(2),
        });
      }
    }, 200);
    return () => clearInterval(memSamplingInterval);
  }, [isTestRunning]);

  // Network handler communicating across CORS lanes to start the Ruby loop thread
  const handleTriggerSimulation = async (msInterval) => {
    setAvgLatency(0);
    setTotalUpdates(0);
    setLatencyHistoryLog([]); // Wipes old logs to keep this iteration pure
    setIsTestRunning(true);

    try {
      await axios.post("http://localhost:3000/api/v1/simulations/start", { 
        duration: 15,
        interval: msInterval
      });

      setTimeout(() => {
        setIsTestRunning(false);
      }, 15500);
    } catch (err) {
      console.error("Communication breakdown contacting Rails server API layer:", err);
      setIsTestRunning(false);
    }
  };

  // Convert telemetry findings array cleanly into a local storage file download
  const handleExportDataLogs = () => {
    const dataReportJson = {
      experimentTarget: framework.toUpperCase(),
      collectionTime: new Date().toISOString(),
      calculatedMeanLatencyMs: avgLatency.toFixed(5),
      totalProcessedSensorEvents: totalUpdates,
      jsHeapFootprintMb: heapMemory.used,
      // THE AI DATA VEHICLE:
      // Pushes the complete distribution sequence directly into your JSON download file
      latency_history: latencyHistoryLog,
    };

    const parsedString =
      "data:text/json;charset=utf-8," +
      encodeURIComponent(JSON.stringify(dataReportJson, null, 2));
    const shadowAnchor = document.createElement("a");
    shadowAnchor.setAttribute("href", parsedString);
    shadowAnchor.setAttribute(
      "download",
      `thesis_${framework}_telemetry_log.json`,
    );
    document.body.appendChild(shadowAnchor);
    shadowAnchor.click();
    shadowAnchor.remove();
  };

  return (
    <Provider store={reduxStore}>
      <div className="min-h-screen p-8 flex flex-col justify-between  mx-auto  antialiased text-slate-100">
        {/* Navigation Core Control Header */}
        <header className="border-b border-slate-800 pb-6 mb-8 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div className="flex gap-2 ">
            <ChartNoAxesCombined />
            <h1 className="text-xl font-extrabold tracking-tight text-slate-100 sm:text-2xl">
              <span className="text-blue-600"> IoT </span>
              Monitor
            </h1>
          </div>

          <div className="bg-slate-950 p-1 rounded-xl border border-slate-800/80 flex gap-1 self-stretch sm:self-auto">
            <button
              disabled={isTestRunning}
              onClick={() => setFramework("redux")}
              className={`flex-1 sm:flex-none px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition-all duration-150 ${framework === "redux" ? "bg-blue-600 text-white shadow-lg shadow-blue-600/20" : "text-slate-400 hover:text-slate-200 disabled:opacity-20"}`}
            >
              Redux Toolkit
            </button>
            <button
              disabled={isTestRunning}
              onClick={() => setFramework("zustand")}
              className={`flex-1 sm:flex-none px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition-all duration-150 ${framework === "zustand" ? "bg-purple-600 text-white shadow-lg shadow-purple-600/20" : "text-slate-400 hover:text-slate-200 disabled:opacity-20"}`}
            >
              Zustand
            </button>
          </div>
        </header>

        {/* Live Active Rendering Matrix Space */}
        <main className="flex-1 mb-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {SENSOR_IDS.map((id) =>
              framework === "redux" ? (
                <ReduxCell key={id} sensorId={id} />
              ) : (
                <ZustandCell key={id} sensorId={id} />
              ),
            )}
          </div>
        </main>
        {/* POST-TEST INTERACTIVE HISTORICAL ANALYTICS LAYER */}
        {/* {!isTestRunning && latencyHistoryLog.length > 0 && (
          <div className="mb-8 animate-fadeIn">
            <AnalyticsChart
              latencyHistory={latencyHistoryLog}
              frameworkName={framework.toUpperCase()}
            />
          </div>
        )} */}

        {/* Dashboard Control & Telemetry Module */}
        <footer className="bg-slate-950/80 rounded-2xl border border-slate-800 p-6 backdrop-blur-sm shadow-2xl">
          <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6">
            {/* Command Trigger Buttons Layer */}
            <div className="flex flex-wrap gap-3 w-full lg:w-auto">
              <button
                disabled={isTestRunning}
                onClick={() => handleTriggerSimulation(250)} // 🟢 250ms Baseline Condition
                className="flex-1 sm:flex-none bg-blue-600 hover:bg-blue-500 disabled:bg-slate-800 disabled:text-slate-500 text-white font-bold text-xs px-4 py-3 rounded-xl transition-all duration-150 shadow-md shadow-blue-900/10"
              >
                {isTestRunning
                  ? "Simulation Live..."
                  : "📉 Run Baseline Test (250ms)"}
              </button>

              <button
                disabled={isTestRunning}
                onClick={() => handleTriggerSimulation(50)} // 🟡 50ms High-Frequency Condition
                className="flex-1 sm:flex-none bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-800 disabled:text-slate-500 text-white font-bold text-xs px-4 py-3 rounded-xl transition-all duration-150 shadow-md shadow-emerald-900/10"
              >
                {isTestRunning
                  ? "Simulation Live..."
                  : "⚡ Run High-Freq Test (50ms)"}
              </button>

              <button
                disabled={isTestRunning}
                onClick={() => handleTriggerSimulation(10)} // 🔴 10ms Extreme Stress Condition
                className="flex-1 sm:flex-none bg-amber-600 hover:bg-amber-500 disabled:bg-slate-800 disabled:text-slate-500 text-white font-bold text-xs px-4 py-3 rounded-xl transition-all duration-150 shadow-md shadow-amber-900/10"
              >
                {isTestRunning
                  ? "Stress Test Active..."
                  : "🔥 Run Stress Test (10ms)"}
              </button>

              <button
                disabled={isTestRunning || totalUpdates === 0}
                onClick={handleExportDataLogs}
                className="w-full sm:w-auto bg-slate-900 hover:bg-slate-800 text-slate-200 text-xs px-4 py-3 rounded-xl transition-all duration-150 border border-slate-800 font-bold disabled:opacity-20"
              >
                📥 Export JSON Dataset
              </button>
            </div>

            {/* Precision Real-time Analytical Readouts Counter Display */}
            <div className="grid grid-cols-3 gap-6 border-t lg:border-t-0 lg:border-l border-slate-800 pt-6 lg:pt-0 lg:pl-8 w-full lg:w-auto justify-items-stretch">
              <div className="flex flex-col min-w-25">
                <span className="text-[9px] uppercase font-bold tracking-widest text-slate-500">
                  Mean Latency
                </span>
                <span className="text-lg sm:text-xl font-mono font-black text-slate-200 mt-0.5 tracking-tight">
                  {avgLatency === 0 ? "0.00000" : avgLatency.toFixed(5)}
                  <span className="text-[10px] text-slate-500 font-sans ml-1 font-bold">
                    ms
                  </span>
                </span>
              </div>
              <div className="flex flex-col min-w-25">
                <span className="text-[9px] uppercase font-bold tracking-widest text-slate-500">
                  Events Handled
                </span>
                <span className="text-lg sm:text-xl font-mono font-black text-slate-200 mt-0.5 tracking-tight">
                  {totalUpdates}
                </span>
              </div>
              <div className="flex flex-col min-w-25">
                <span className="text-[9px] uppercase font-bold tracking-widest text-slate-500">
                  JS Heap Allocation
                </span>
                <span className="text-lg sm:text-xl font-mono font-black text-slate-200 mt-0.5 tracking-tight">
                  {heapMemory.used === 0 ? "0.00" : heapMemory.used}
                  <span className="text-[10px] text-slate-500 font-sans ml-1 font-bold">
                    MB
                  </span>
                </span>
              </div>
            </div>
          </div>
        </footer>
      </div>
    </Provider>
  );
}
