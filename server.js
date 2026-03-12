   // server.js
   const express = require('express');
   const http = require('http');
   const socketIo = require('socket.io');
   const path = require('path');

   const app = express();
   const server = http.createServer(app);
   const io = socketIo(server);

   const PORT = process.env.PORT || 3000; // Server will run on port 3000

   // Serve static files from the parent directory (where index.html, drone.html, doctor.html are)
   app.use(express.static(path.join(__dirname, '..'))); // Go up one level from 'server' folder

   // Socket.IO connection handling
   io.on('connection', (socket) => {
       console.log('A user connected:', socket.id);

       // Handle joining a room (e.g., '108')
       socket.on('join', (room) => {
           socket.join(room);
           console.log(`${socket.id} joined room: ${room}`);
       });

       // Handle drone data updates (GPS)
       socket.on('updateDroneData', (data) => {
           // Broadcast drone data to all clients in the specified room (e.g., '108')
           io.to(data.room).emit('droneData', {
               ambulance: data.ambulance,
               drone: data.drone
           });
           // console.log(`Drone data updated for room ${data.room}:`, data.drone);
       });

       // WebRTC Signaling: Handle offers
       socket.on('offer', (data) => {
           console.log('Offer received, forwarding to room:', data.room);
           socket.to(data.room).emit('offer', { offer: data.offer, from: socket.id });
       });

       // WebRTC Signaling: Handle answers
       socket.on('answer', (data) => {
           console.log('Answer received, forwarding to room:', data.room);
           socket.to(data.room).emit('answer', { answer: data.answer, from: socket.id });
       });

       // WebRTC Signaling: Handle ICE candidates
       socket.on('ice-candidate', (data) => {
           // console.log('ICE candidate received, forwarding to room:', data.room);
           socket.to(data.room).emit('ice-candidate', { candidate: data.candidate, from: socket.id });
       });

       // Handle call ending
       socket.on('end-call', (data) => {
           console.log('Call ended, notifying room:', data.room);
           socket.to(data.room).emit('end-call');
       });

       socket.on('disconnect', () => {
           console.log('User disconnected:', socket.id);
       });
   });

   server.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on port: ${PORT}`);
    console.log(`Drone interface: https://trigunrobotics.com/smarthealth/drone.html`);
    console.log(`Doctor interface: https://trigunrobotics.com/smarthealth/doctor.html`);
    console.log(`Main interface: https://trigunrobotics.com/smarthealth/`);
});
