let ioInstance = null;

export const initSocket = (io) => {
  ioInstance = io;

  io.on('connection', (socket) => {
    socket.on('join_group', (groupCode) => {
      if (groupCode) {
        socket.join(`group:${String(groupCode).toUpperCase()}`);
      }
    });

    socket.on('leave_group', (groupCode) => {
      if (groupCode) {
        socket.leave(`group:${String(groupCode).toUpperCase()}`);
      }
    });
  });
};

export const emitGroupUpdate = (groupCode, payload) => {
  if (!ioInstance || !groupCode) return;
  ioInstance.to(`group:${String(groupCode).toUpperCase()}`).emit('group_updated', payload);
  ioInstance.emit('lunch_sync_updated', { groupCode, status: payload?.status });
};
