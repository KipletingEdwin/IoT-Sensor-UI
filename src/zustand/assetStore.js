

import { create } from "zustand";

export const useAssetStore = create((set) => ({
  // Flat hash-map object layout for high-speed key lookups
  sensors: {},

  // Initializes our baseline machine layout when the frontend app boots up
  initializeSensors: (initialArray) =>
    set(() => {
      const sensorMap = {};
      initialArray.forEach((sensor) => {
        sensorMap[sensor.sensor_id] = { ...sensor, lastUpdated: 0 };
      });
      return { sensors: sensorMap };
    }),

  // High-frequency mutation action triggered by the incoming WebSockets stream
  updateSensorSingle: (
    sensorId,
    machineName,
    temperature,
    voltage,
    status,
    arrivalTime,
  ) =>
    set((state) => {
      // Prevent updating state properties if the sensor object doesn't exist
      if (!state.sensors[sensorId]) return {};

      return {
        sensors: {
          ...state.sensors,
          [sensorId]: {
            ...state.sensors[sensorId],
            machine_name: machineName,
            temperature,
            voltage,
            status,
            lastUpdated: arrivalTime,
          },
        },
      };
    }),

  // Reset helper to clear the store canvas between research iterations
  clearStore: () => set({ sensors: {} }),
}));
