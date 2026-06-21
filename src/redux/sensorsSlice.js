import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  sensors: {}, // Renamed from entities to completely mirror Zustand's key structure
};

const sensorsSlice = createSlice({
  name: "sensors",
  initialState,
  reducers: {
    initializeReduxSensors: (state, action) => {
      state.sensors = {};
      action.payload.forEach((sensor) => {
        state.sensors[sensor.sensor_id] = { ...sensor, lastUpdated: 0 };
      });
    },
    updateReduxSensorSingle: (state, action) => {
      const { sensor_id, machine_name, zoneIdentifier, temperature, voltage, status, arrivalTime } = action.payload;
      const sensor = state.sensors[sensor_id];
      if (sensor) {
        // Redux Toolkit utilizes Immer natively under the hood
        sensor.machine_name = machine_name;
        sensor.zoneIdentifier = zoneIdentifier;
        sensor.temperature = temperature;
        sensor.voltage = voltage;
        sensor.status = status;
        sensor.lastUpdated = arrivalTime;
      }
    },
    clearReduxStore: (state) => {
      state.sensors = {};
    },
  },
});

export const {
  initializeReduxSensors,
  updateReduxSensorSingle,
  clearReduxStore,
} = sensorsSlice.actions;
export default sensorsSlice.reducer;
