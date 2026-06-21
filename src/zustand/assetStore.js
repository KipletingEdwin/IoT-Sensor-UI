import { create } from "zustand";
import { immer } from "zustand/middleware/immer";

export const useAssetStore = create(
  immer((set) => ({
    // Perfectly matched flat hash-map layout
    sensors: {},

    initializeSensors: (initialArray) =>
      set((state) => {
        state.sensors = {};
        initialArray.forEach((sensor) => {
          state.sensors[sensor.sensor_id] = { ...sensor, lastUpdated: 0 };
        });
      }),

    updateSensorSingle: (sensorId, machineName, zoneIdentifier, temperature, voltage, status, arrivalTime) =>
      set((state) => {
        const sensor = state.sensors[sensorId];
        if (sensor) {
          // Immer handles mutation safely, updating ONLY this specific object reference
          sensor.machine_name = machineName;
          sensor.zoneIdentifier = zoneIdentifier;
          sensor.temperature = temperature;
          sensor.voltage = voltage;
          sensor.status = status;
          sensor.lastUpdated = arrivalTime;
        }
      }),

    clearStore: () =>
      set((state) => {
        state.sensors = {};
      }),
  }))
);
