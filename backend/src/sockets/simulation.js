module.exports = (io) => {
  console.log('Simulation engine initialized');

  let simulationInterval;

  io.on('connection', (socket) => {
    console.log('Client connected:', socket.id);

    // Start simulation when a client connects if not already running
    if (!simulationInterval) {
      simulationInterval = setInterval(() => {
        const simulationData = {
          crowdDensity: {
            northGate: Math.floor(Math.random() * 100),
            southGate: Math.floor(Math.random() * 100),
            eastGate: Math.floor(Math.random() * 100),
            westGate: Math.floor(Math.random() * 100),
          },
          transportation: {
            uberWaitTime: Math.floor(Math.random() * 30) + 5,
            metroCongestion: Math.random() > 0.7 ? 'High' : 'Normal',
            parkingAvailable: Math.floor(Math.random() * 500)
          },
          weather: {
            temperature: 24 + (Math.random() * 4 - 2),
            condition: 'Clear',
            rainExpected: false
          }
        };

        io.emit('simulationUpdate', simulationData);
      }, 3000); // Send updates every 3 seconds
    }

    socket.on('disconnect', () => {
      console.log('Client disconnected:', socket.id);
      if (io.engine.clientsCount === 0 && simulationInterval) {
        clearInterval(simulationInterval);
        simulationInterval = null;
      }
    });
  });
};
