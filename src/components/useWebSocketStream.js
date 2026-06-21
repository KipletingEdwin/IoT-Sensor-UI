
import { useEffect, useRef } from "react";
import { createConsumer } from "@rails/actioncable";
import { useAssetStore } from "../zustand/assetStore";
import { store as reduxStore } from "../redux/store";
import { updateReduxSensorSingle } from "../redux/sensorsSlice";

const CABLE_URL = "ws://localhost:3000/cable";

export const useWebSocketStream = (activeFramework, isRunning) => {
  const consumerRef = useRef(null);
  const subscriptionRef = useRef(null);

  // Capture the Zustand mutation action directly
  const updateZustandSensor = useAssetStore(
    (state) => state.updateSensorSingle,
  );

  useEffect(() => {

    // 1. Establish the underlying native WebSocket pipe
    consumerRef.current = createConsumer(CABLE_URL);

    // 2. Open up communications specifically targeting the Rails TickerChannel
    subscriptionRef.current = consumerRef.current.subscriptions.create(
      { channel: "TickerChannel" },
      {
      received: (data) => {
        const { sensor_id, machine_name, zone_identifier, temperature, voltage, status } = data;
        const sensorId = sensor_id; 
        const arrivalTime = performance.now();

        // 1. Clear old marks to prevent memory bloating inside the browser timeline
        performance.clearMarks(`dispatch-start-${sensorId}`);
        performance.clearMarks(`render-end-${sensorId}`);

        // 2. Mark the packet entry moment
        performance.mark(`dispatch-start-${sensorId}`);

        if (activeFramework === 'zustand') {
          updateZustandSensor(sensorId, machine_name, zone_identifier, temperature, voltage, status, arrivalTime);
        } else {
          reduxStore.dispatch(
            updateReduxSensorSingle({
              sensor_id: sensorId,
              machine_name,
              zoneIdentifier: zone_identifier,
              temperature,
              voltage,
              status,
              arrivalTime
            })
          );
        }
      }

      },
    );

    // Automatic clean up if the component unmounts or user switches states
    return () => {
      if (subscriptionRef.current) subscriptionRef.current.unsubscribe();
      if (consumerRef.current) consumerRef.current.disconnect();
    };
  }, [activeFramework, isRunning, updateZustandSensor]);
};
