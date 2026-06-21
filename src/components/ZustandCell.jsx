import { useRef, useEffect } from "react";
import { useAssetStore } from "../zustand/assetStore";
import { MapPin } from "lucide-react";

export const ZustandCell = ({ sensorId }) => {
  const sensor = useAssetStore((state) => state.sensors[sensorId]);
  const elementRef = useRef(null);
  
  // 🔍 NEW REFERENCES FOR LINT SAFETY
  const renderCounter = useRef(0);
  const counterTextRef = useRef(null);

  // ⏱️ METRICS & TELEMETRY EFFECT (Executes safely post-render)
  useEffect(() => {
    // 1. Safely increment render cycles inside the side-effect
    renderCounter.current += 1;
    if (counterTextRef.current) {
      counterTextRef.current.textContent = `R:${renderCounter.current}`;
    }

    if (!sensor) return;

    // 2. Measure pipeline latency
    const hasStartMark = performance.getEntriesByName(`dispatch-start-${sensorId}`, 'mark').length > 0;
    
    if (hasStartMark) {
      performance.mark(`render-end-${sensorId}`);
      performance.measure(
        `latency-${sensorId}`,
        `dispatch-start-${sensorId}`,   
        `render-end-${sensorId}`       
      );
      performance.clearMarks(`dispatch-start-${sensorId}`);
      performance.clearMarks(`render-end-${sensorId}`);
    }
  }); // No dependency array is required to catch every layout flush

  // Symmetrical border flash animation
  useEffect(() => {
    if (elementRef.current && sensor) {
      elementRef.current.classList.add("border-purple-500", "bg-purple-900/10");
      const timer = setTimeout(() => {
        elementRef.current?.classList.remove("border-purple-500", "bg-purple-900/10");
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [sensor?.temperature, sensor?.voltage]);

  if (!sensor) {
    return <div className="h-32 bg-slate-800/40 rounded-xl border border-slate-800 animate-pulse" />;
  }

  const statusColors = {
    Normal: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
    Warning: "bg-amber-500/10 text-amber-400 border-amber-500/20",
    Critical: "bg-rose-500/10 text-rose-400 border-rose-500/20 animate-bounce",
  };

  return (
    <div
      ref={elementRef}
      className="p-4 bg-slate-800/40 rounded-xl border border-slate-700/50 transition-all duration-100 flex flex-col justify-between shadow-lg relative overflow-hidden"
    >
      <div className="flex justify-between items-start">
        <div className="truncate pr-2">
          <h4 className="text-xs font-bold text-slate-200 truncate">{sensor.machine_name}</h4>
          <div className="flex items-center text-[10px] text-slate-400 font-medium mt-1.5 space-x-1">
            <MapPin className="w-4 h-4" />
            <span className="truncate">{sensor.zoneIdentifier || "Main Floor"}</span>
          </div>
          <span className="text-[10px] font-mono text-slate-500 tracking-wider font-semibold">
            {sensor.sensor_id}
          </span>
        </div>
        <div className="flex flex-col items-end space-y-1">
          <span className="text-[9px] font-black tracking-widest px-1.5 py-0.5 rounded bg-purple-500/10 text-purple-400 border border-purple-500/20 font-mono">
            ZUSTAND
          </span>
          {/* ✅ LINT COMPLIANT: Rendered empty; textContent is managed via ref inside useEffect */}
          <span 
            ref={counterTextRef}
            className="px-1.5 py-0.5 bg-slate-950 text-slate-400 text-[9px] font-mono rounded border border-slate-800"
          >
            R:0
          </span>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2 my-2 font-jetBrains">
        <div>
          <span className="text-[9px] text-slate-500 font-bold uppercase tracking-wider block">Temp</span>
          <span className="text-sm font-mono font-bold text-slate-100">{sensor.temperature?.toFixed(1)}°C</span>
        </div>
        <div>
          <span className="text-[9px] text-slate-500 font-bold uppercase tracking-wider block">Voltage</span>
          <span className="text-sm font-mono font-bold text-slate-100">{sensor.voltage?.toFixed(1)}V</span>
        </div>
      </div>

      <div className={`text-[10px] py-0.5 px-2 rounded-md border font-medium text-center ${statusColors[sensor.status] || statusColors.Normal}`}>
        {sensor.status}
      </div>
    </div>
  );
};
