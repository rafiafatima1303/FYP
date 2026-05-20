// src/context/SocketContext.js
import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import { io } from 'socket.io-client';

const SocketContext = createContext(null);

const SOCKET_URL =
  (typeof import.meta !== 'undefined' && import.meta.env?.VITE_API_URL) ||
  (typeof process !== 'undefined' && process.env?.REACT_APP_API_URL) ||
  'http://localhost:5000';

// MediSync stores { _id, name, role, token } all inside 'medisync_user'
function getMediSyncUser() {
  try {
    const raw = localStorage.getItem('medisync_user');
    return raw ? JSON.parse(raw) : null;
  } catch { return null; }
}

export function SocketProvider({ children }) {
  const socketRef = useRef(null);
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    const socket = io(SOCKET_URL, {
      transports: ['websocket'],
      withCredentials: true,
      autoConnect: true,
    });

    socketRef.current = socket;

    socket.on('connect', () => {
      setConnected(true);

      // Join the correct private room using medisync_user from localStorage
      const user = getMediSyncUser();
      if (user?._id && user?.role) {
        socket.emit('join', { userId: user._id, role: user.role });
        console.log(`[Socket] Joined room: ${user.role}:${user._id}`);
      } else {
        console.warn('[Socket] No user found in medisync_user — room not joined');
      }
    });

    socket.on('disconnect', () => setConnected(false));

    return () => { socket.disconnect(); };
  }, []);

  return (
    <SocketContext.Provider value={{ socket: socketRef.current, connected }}>
      {children}
    </SocketContext.Provider>
  );
}

export function useSocket() {
  return useContext(SocketContext);
}