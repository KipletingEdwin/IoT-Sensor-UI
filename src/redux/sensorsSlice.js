
import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  entities: {}, // Flat hash-map layout to match the Zustand baseline configuration [3]
};

const sensorsSlice = createSlice({
  name: "sensors",
  initialState,
  reducers: {
    // Sets up our baseline machine records on mount
    initializeReduxSensors: (state, action) => {
      action.payload.forEach((sensor) => {
        state.entities[sensor.sensor_id] = { ...sensor, lastUpdated: 0 };
      });
    },
    // Handles continuous incoming high-speed WebSocket payloads
    updateReduxSensorSingle: (state, action) => {
      const { sensor_id, machine_name, temperature, voltage, status, arrivalTime } =
        action.payload;
      if (state.entities[sensor_id]) {
        state.entities[sensor_id].machine_name = machine_name;
        state.entities[sensor_id].temperature = temperature;
        state.entities[sensor_id].voltage = voltage;
        state.entities[sensor_id].status = status;
        state.entities[sensor_id].lastUpdated = arrivalTime;
      }
    },
    // Reset switch to clean the active Redux tree between runs
    clearReduxStore: (state) => {
      state.entities = {};
    },
  },
});

export const {
  initializeReduxSensors,
  updateReduxSensorSingle,
  clearReduxStore,
} = sensorsSlice.actions;
export default sensorsSlice.reducer;
