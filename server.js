
import express from 'express';
import http from 'http';
import { Server } from 'socket.io';
import path from 'path';
import { fileURLToPath } from 'url';
import { v4 as uuidv4 } from 'uuid';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// --- GAME DATA (Internalized to avoid import issues) ---
const ROLES = [
  { id: 'civilian', name: 'Выживший', ability: 'Нет', icon: '👤', category: 'civilian' },
  { id: 'medic', name: 'Врач', ability: 'Лечение (+20 HP)', icon: '🩺', category: 'special' },
  { id: 'engineer', name: 'Инженер', ability: 'Ремонт (+10% ресурсов)', icon: '🔧', category: 'special' },
  { id: 'cook', name: 'Повар', ability: 'Еда (+1 еда всем)', icon: '🍳', category: 'special' },
  { id: 'guard', name: 'Охранник', ability: 'Защита от голосования', icon: '🛡️', category: 'special' },
  { id: 'saboteur', name: 'Диверсант', ability: 'Авария (-15% ресурсов)', icon: '💣', category: 'traitor', isSecret: true },
  { id: 'spy', name: 'Шпион', ability: 'Видит все роли', icon: '🕵️', category: 'traitor', isSecret: true },
  { id: 'leader', name: 'Надзиратель', ability: '2 голоса', icon: '👑', category: 'leader' }
];

const CHARACTER_TEMPLATES = [
  { name: 'Алексей Волков', age: 34, profession: 'Военный', avatar: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=400&h=400&fit=crop' },
  { name: 'Виктория Стерн', age: 28, profession: 'Хирург', avatar: 'https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?w=400&h=400&fit=crop' },
  { name: 'Дмитрий Крон', age: 45, profession: 'Инженер', avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=400&fit=crop' },
  { name: 'Елена Новак', age: 31, profession: 'Журналист', avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&h=400&fit=crop' }
];

const EVENTS = [
  { name: 'Авария реактора', effect: '-10% энергии', icon: '☢️' },
  { name: 'Находка припасов', effect: '+15% еды', icon: '📦' },
  { name: 'Радиационный шторм', effect: '-5 HP всем', icon: '🌪️' },
  { name: 'Обнаружена утечка', effect: '-10% воды', icon: '💧' }
];

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: "*", methods: ["GET", "POST"] }
});

const PORT = process.env.PORT || 8080;

app.use(express.static(path.join(__dirname, 'dist')));
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'dist', 'index.html'));
});

const rooms = new Map();

function assignRoles(players) {
  const playerCount = players.length;
  const traitorCount = Math.max(1, Math.floor(playerCount / 4));
  
  let rolePool = [
    ...Array(playerCount - traitorCount).fill().map(() => 
      ROLES.filter(r => r.category === 'civilian' || r.category === 'special').sort(() => Math.random() - 0.5)[0]
    ),
    ...Array(traitorCount).fill().map(() => 
      ROLES.filter(r => r.category === 'traitor').sort(() => Math.random() - 0.5)[0]
    )
  ].sort(() => Math.random() - 0.5);

  return players.map((p, i) => ({
    ...p,
    role: rolePool[i],
    health: 100, sanity: 100, isAlive: true,
    abilityUsed: false, vote: undefined
  }));
}

io.on('connection', (socket) => {
  socket.on('createRoom', ({ playerName, avatar, character, gameMode }) => {
    const roomId = Math.random().toString(36).substring(2, 8).toUpperCase();
    const player = { id: socket.id, name: playerName, avatar, character, isHost: true, isBot: false };
    rooms.set(roomId, {
      id: roomId, players: [player], status: 'lobby', gameMode,
      bunkerState: { energy: 60, food: 45, water: 70, medicine: 30, day: 1, phase: 'discussion', timer: 120 },
      logs: [], votingResults: {}
    });
    socket.join(roomId);
    socket.emit('roomCreated', { roomId, room: rooms.get(roomId) });
  });

  socket.on('joinRoom', ({ roomId, playerName, avatar, character }) => {
    const room = rooms.get(roomId);
    if (!room || room.status !== 'lobby') return socket.emit('error', { message: 'Room error' });
    const player = { id: socket.id, name: playerName, avatar, character, isHost: false, isBot: false };
    room.players.push(player);
    socket.join(roomId);
    io.to(roomId).emit('playerJoined', { room });
    socket.emit('joinedRoom', { room });
  });

  socket.on('startGame', ({ roomId }) => {
    const room = rooms.get(roomId);
    if (!room || socket.id !== room.players[0].id) return;
    room.status = 'playing';
    room.players = assignRoles(room.players);
    room.players.forEach(p => {
      io.to(p.id).emit('gameStarted', { players: room.players, bunkerState: room.bunkerState, myRole: p.role });
    });
    startGameLoop(roomId);
  });

  socket.on('castVote', ({ roomId, playerId, targetId }) => {
    const room = rooms.get(roomId);
    if (!room || room.bunkerState.phase !== 'voting') return;
    room.votingResults[targetId] = (room.votingResults[targetId] || 0) + 1;
    io.to(roomId).emit('voteCast', { players: room.players, votingResults: room.votingResults });
  });

  socket.on('chatMessage', ({ roomId, playerName, message }) => {
    io.to(roomId).emit('chatMessage', { playerName, message });
  });

  socket.on('disconnect', () => {
    rooms.forEach((room, rId) => {
      const idx = room.players.findIndex(p => p.id === socket.id);
      if (idx !== -1) {
        if (idx === 0) { rooms.delete(rId); io.to(rId).emit('roomClosed'); }
        else { room.players.splice(idx, 1); io.to(rId).emit('playerLeft', { room }); }
      }
    });
  });
});

function startGameLoop(roomId) {
  const room = rooms.get(roomId);
  if (!room) return;
  const phases = ['discussion', 'abilities', 'voting', 'event'];
  let pIdx = 0;
  setInterval(() => {
    const r = rooms.get(roomId);
    if (!r || r.status !== 'playing') return;
    const phase = phases[pIdx];
    r.bunkerState.phase = phase;
    if (phase === 'discussion') r.bunkerState.day++;
    io.to(roomId).emit('phaseChanged', { phase, timer: 30, bunkerState: r.bunkerState });
    if (phase === 'event') processEvent(roomId);
    pIdx = (pIdx + 1) % phases.length;
  }, 30000);
}

function processEvent(roomId) {
  const r = rooms.get(roomId);
  if (!r) return;
  const ev = EVENTS[Math.floor(Math.random() * EVENTS.length)];
  io.to(roomId).emit('eventOccurred', { event: ev, bunkerState: r.bunkerState });
}

server.listen(PORT, '0.0.0.0', () => console.log(`🚀 Server on ${PORT}`));
