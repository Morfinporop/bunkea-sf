
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Users, MessageSquare, Trophy, LogOut, UserPlus, History,
  ChevronRight, Shield, Zap, Menu, Check, Crown,
  Heart, Activity, AlertTriangle, Clock, Package
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { nanoid } from 'nanoid';
import { CHARACTER_TEMPLATES, BUNKER_LORE, Role, Character } from './roles';
import { io, Socket } from 'socket.io-client';

type AppState = 'age-gate' | 'menu' | 'lobby' | 'game';
type GamePhase = 'discussion' | 'abilities' | 'voting' | 'event' | 'gameover';

interface Player {
  id: string;
  name: string;
  avatar: string;
  character: Character;
  role: Role;
  isHost: boolean;
  isCurrentTurn: boolean;
  isBot?: boolean;
  isAlive: boolean;
  health: number;
  sanity: number;
  vote?: string;
  abilityUsed: boolean;
}

interface GameLog {
  id: string;
  text: string;
  type: 'info' | 'action' | 'win' | 'chat' | 'event';
  timestamp?: number;
}

interface Message {
  id: string;
  sender: string;
  text: string;
}

interface BunkerState {
  energy: number;
  food: number;
  water: number;
  medicine: number;
  day: number;
  phase: GamePhase;
  timer: number;
}

const AVATAR_OPTIONS = [
  'https://img01.rl0.ru/afisha/1500x-/daily.afisha.ru/uploads/images/3/1a/31ae6f02aadd4006bbc661f2dc941c81.jpg',
  ...CHARACTER_TEMPLATES.map(c => c.avatar)
];

export default function App() {
  const [appState, setAppState] = useState<AppState>('age-gate');
  const [socket, setSocket] = useState<Socket | null>(null);
  const [user, setUser] = useState<{ name: string; avatar: string; id: string } | null>(null);
  const [roomId, setRoomId] = useState<string>('');
  const [players, setPlayers] = useState<Player[]>([]);
  const [playerId, setPlayerId] = useState<string>('');
  const [logs, setLogs] = useState<GameLog[]>([]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [notification, setNotification] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'chat' | 'logs' | 'status'>('chat');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [showRules, setShowRules] = useState(false);
  const [gameMode, setGameMode] = useState<'classic' | 'hardcore'>('classic');
  const [isPrivateMode, setIsPrivateMode] = useState(false);
  const [customAvatar, setCustomAvatar] = useState('');
  const [joinCodeInput, setJoinCodeInput] = useState('');
  const [showAvatarSelect, setShowAvatarSelect] = useState(false);
  const [isConnected, setIsConnected] = useState(false);
  const [isHost, setIsHost] = useState(false);
  const [selectedCharacter, setSelectedCharacter] = useState<Character | null>(null);
  const [showCharacterSelect, setShowCharacterSelect] = useState(false);
  const [bunkerState, setBunkerState] = useState<BunkerState>({
    energy: 60,
    food: 45,
    water: 70,
    medicine: 30,
    day: 1,
    phase: 'discussion',
    timer: 120
  });
  const [votingResults, setVotingResults] = useState<{[key: string]: number}>({});
  const [myRole, setMyRole] = useState<Role | null>(null);
  const [showRoleReveal, setShowRoleReveal] = useState(false);

  // Initialize Socket.io
  useEffect(() => {
    setAppState('menu');

    const newSocket = io(window.location.origin, {
      transports: ['websocket', 'polling']
    });

    newSocket.on('connect', () => {
      console.log('✅ Connected to server:', newSocket.id);
      setIsConnected(true);
      if (newSocket.id) setPlayerId(newSocket.id);
    });

    newSocket.on('disconnect', () => {
      console.log('❌ Disconnected from server');
      setIsConnected(false);
    });

    newSocket.on('roomCreated', ({ roomId, room }) => {
      console.log('🏠 Room created:', roomId);
      setRoomId(roomId);
      setPlayers(room.players);
      setIsHost(true);
      setAppState('lobby');
    });

    newSocket.on('joinedRoom', ({ room }) => {
      console.log('👋 Joined room:', room.id);
      setRoomId(room.id);
      setPlayers(room.players);
      setIsHost(false);
      setAppState('lobby');
    });

    newSocket.on('playerJoined', ({ room }) => {
      console.log('👤 Player joined');
      setPlayers(room.players);
      addLog(`${room.players[room.players.length - 1].name} присоединился к бункеру`, 'info');
    });

    newSocket.on('gameStarted', ({ players, bunkerState, myRole }) => {
      console.log('🎲 Game started!');
      setPlayers(players);
      setBunkerState(bunkerState);
      setMyRole(myRole);
      setShowRoleReveal(true);
      setAppState('game');
      addLog('🚪 Бункер закрыт. Игра началась!', 'event');
      notify('⚡ ДОБРО ПОЖАЛОВАТЬ В БУНКЕР!');
    });

    newSocket.on('phaseChanged', ({ phase, timer, bunkerState }) => {
      setBunkerState(prev => ({ ...prev, phase, timer, ...bunkerState }));
      setPlayers(prev => prev.map(p => ({ ...p, isCurrentTurn: false })));
      
      const phaseNames: {[key: string]: string} = {
        discussion: '💬 ОБСУЖДЕНИЕ',
        abilities: '⚡ СПОСОБНОСТИ',
        voting: '🗳️ ГОЛОСОВАНИЕ',
        event: '🎲 СОБЫТИЕ',
        gameover: '🏆 ИГРА ОКОНЧЕНА'
      };
      notify(phaseNames[phase] || phase);
    });

    newSocket.on('voteCast', ({ players, votingResults }) => {
      setPlayers(players);
      setVotingResults(votingResults);
    });

    newSocket.on('playerEliminated', ({ players }) => {
      setPlayers(players);
    });

    newSocket.on('eventOccurred', ({ event, bunkerState }) => {
      addLog(`📢 СОБЫТИЕ: ${event.name} - ${event.effect}`, 'event');
      setBunkerState(bunkerState);
    });

    newSocket.on('gameWon', ({ reason }) => {
      confetti({ particleCount: 300, spread: 100 });
      addLog(`🏆 ПОБЕДА: ${reason}`, 'win');
      notify(`🏆 ${reason}`);
      setBunkerState(prev => ({ ...prev, phase: 'gameover' }));
    });

    newSocket.on('chatMessage', ({ playerName, message }) => {
      setMessages(prev => [...prev, { id: nanoid(), sender: playerName, text: message }]);
    });

    newSocket.on('abilityUsed', ({ playerName, ability, target }) => {
      addLog(`⚡ ${playerName} использовал: ${ability}${target ? ` на ${target}` : ''}`, 'action');
    });

    newSocket.on('error', ({ message }) => {
      alert(message);
    });

    setSocket(newSocket);

    return () => {
      newSocket.close();
    };
  }, []);

  const notify = (text: string) => {
    setNotification(text);
    setTimeout(() => setNotification(null), 3000);
  };

  const addLog = (text: string, type: 'info' | 'action' | 'win' | 'chat' | 'event' = 'info') => {
    setLogs(prev => [{ id: nanoid(), text, type, timestamp: Date.now() }, ...prev]);
  };



  const joinLobby = (name: string, isJoining = false) => {
    if (!name || !socket) return;
    
    const avatar = customAvatar || AVATAR_OPTIONS[Math.floor(Math.random() * AVATAR_OPTIONS.length)];
    const character = selectedCharacter || CHARACTER_TEMPLATES[Math.floor(Math.random() * CHARACTER_TEMPLATES.length)];
    
    setUser({ name, avatar, id: playerId });

    if (isJoining) {
      if (!joinCodeInput) return alert('Введите код комнаты');
      socket.emit('joinRoom', { roomId: joinCodeInput.toUpperCase() || '', playerName: name, avatar, character });
    } else {
      socket.emit('createRoom', { playerName: name, avatar, character, gameMode });
    }
  };

  const addBot = () => {
    if (socket && roomId) {
      socket.emit('addBot', { roomId });
    }
  };

  const startGame = () => {
    if (socket && roomId) {
      socket.emit('startGame', { roomId });
    }
  };

  const castVote = (targetId: string) => {
    if (socket && roomId && playerId) {
      socket.emit('castVote', { roomId, playerId, targetId });
    }
  };

  const useAbility = (targetId?: string) => {
    if (socket && roomId && playerId) {
      socket.emit('useAbility', { roomId, playerId, targetId });
    }
  };

  const sendMessage = (text: string) => {
    if (socket && roomId && playerId && text) {
      socket.emit('chatMessage', { roomId, playerId, message: text });
    }
  };

  const togglePrivate = () => {
    setIsPrivateMode(!isPrivateMode);
  };

  const me = players.find(p => p.id === playerId);
  const alivePlayers = players.filter(p => p.isAlive);
  const deadPlayers = players.filter(p => !p.isAlive);

  // Menu
  if (appState === 'menu' || appState === 'age-gate') {
    return (
      <div className="screen-center">
        <div className="modal">
          <h1 className="orbitron" style={{ letterSpacing: '12px', color: '#fff', marginBottom: '10px' }}>BUNKER</h1>
          <p style={{ fontSize: '11px', color: '#555', letterSpacing: '3px', marginBottom: '25px' }}>ИГРА НА ВЫЖИВАНИЕ</p>
          
          {/* Avatar Preview */}
          <div 
            className="avatar-preview" 
            style={{ backgroundImage: `url(${customAvatar || AVATAR_OPTIONS[0]})`, cursor: 'pointer' }}
            onClick={() => setShowAvatarSelect(true)}
          >
            <div style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <span style={{ color: '#fff', fontSize: '24px' }}>📷</span>
            </div>
          </div>
          <p style={{ fontSize: '10px', color: '#444', marginBottom: '15px' }}>АВАТАР</p>

          {/* Character Select */}
          <div 
            style={{ 
              padding: '12px', 
              background: '#111', 
              borderRadius: '12px',
              border: '1px solid #222',
              marginBottom: '15px',
              cursor: 'pointer'
            }}
            onClick={() => setShowCharacterSelect(true)}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              {selectedCharacter ? (
                <>
                  <div style={{ width: '40px', height: '40px', borderRadius: '8px', backgroundImage: `url(${selectedCharacter.avatar})`, backgroundSize: 'cover' }} />
                  <div style={{ textAlign: 'left' }}>
                    <div style={{ fontSize: '12px', color: '#fff' }}>{selectedCharacter.name}</div>
                    <div style={{ fontSize: '10px', color: '#666' }}>{selectedCharacter.profession}</div>
                  </div>
                </>
              ) : (
                <div style={{ width: '100%', textAlign: 'center', color: '#444', fontSize: '11px' }}>
                  🎭 ВЫБЕРИ ПЕРСОНАЖА
                </div>
              )}
            </div>
          </div>

          {/* Name Input */}
          <input 
            type="text" 
            placeholder="NICKNAME" 
            className="input-field" 
            id="nameInput"
            autoFocus
          />

          {/* Game Mode */}
          <div style={{ display: 'flex', gap: '5px', justifyContent: 'center', marginBottom: '20px' }}>
            {(['classic', 'hardcore'] as any[]).map(mode => (
              <button 
                key={mode}
                className={`btn ${gameMode === mode ? 'btn-primary' : ''}`} 
                style={{ fontSize: '9px', padding: '8px 12px' }} 
                onClick={() => setGameMode(mode)}
              >
                {mode}
              </button>
            ))}
          </div>

          {/* Create / Join */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '20px' }}>
            <button 
              className="btn btn-primary" 
              onClick={() => {
                const val = (document.getElementById('nameInput') as HTMLInputElement).value;
                joinLobby(val);
              }}
            >
              СОЗДАТЬ
            </button>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
              <input 
                type="text" 
                placeholder="КОД КОМНАТЫ" 
                className="input-field" 
                style={{ margin: 0, padding: '10px', fontSize: '11px' }}
                value={joinCodeInput}
                onChange={(e) => setJoinCodeInput(e.target.value)}
              />
              <button 
                className="btn" 
                style={{ padding: '10px' }}
                onClick={() => {
                  const val = (document.getElementById('nameInput') as HTMLInputElement).value;
                  joinLobby(val, true);
                }}
              >
                ВОЙТИ
              </button>
            </div>
          </div>

          {/* Connection Status */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', marginBottom: '15px' }}>
            <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: isConnected ? '#4ade80' : '#f87171' }} />
            <span style={{ fontSize: '10px', color: '#444' }}>{isConnected ? 'ОНЛАЙН' : 'ОФФЛАЙН'}</span>
          </div>

          <div style={{ display: 'flex', gap: '15px', justifyContent: 'center' }}>
            <button className="btn" style={{ background: 'none', border: 'none', color: '#444', fontSize: '10px' }} onClick={() => setShowRules(true)}>
              📜 ЛОР
            </button>
            <button className="btn" style={{ background: 'none', border: 'none', color: '#444', fontSize: '10px' }} onClick={() => setShowRules(true)}>
              ❓ ПРАВИЛА
            </button>
          </div>

          {/* Rules Modal */}
          {showRules && (
            <div className="screen-center" style={{ position: 'fixed', zIndex: 1000, background: 'rgba(0,0,0,0.95)' }}>
              <div className="modal rules-modal" style={{ maxWidth: '700px', maxHeight: '80vh', overflowY: 'auto' }}>
                <h2 style={{ color: '#ffd700', marginBottom: '20px', fontSize: '24px' }}>☢️ БУНКЕР 18+</h2>
                <div style={{ whiteSpace: 'pre-line', textAlign: 'left', lineHeight: '1.8', color: '#aaa', fontSize: '13px' }}>
                  {BUNKER_LORE}
                </div>
                <button className="btn btn-primary" style={{ marginTop: '20px' }} onClick={() => setShowRules(false)}>ПОНЯЛ</button>
              </div>
            </div>
          )}

          {/* Avatar Selector Modal */}
          {showAvatarSelect && (
            <div className="screen-center" style={{ position: 'fixed', zIndex: 1000, background: 'rgba(0,0,0,0.95)' }}>
              <div className="modal">
                <h2 style={{ color: '#fff', marginBottom: '20px' }}>ВЫБЕРИ АВАТАР</h2>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px', marginBottom: '20px' }}>
                  {AVATAR_OPTIONS.slice(0, 9).map((avatar, i) => (
                    <div 
                      key={i}
                      onClick={() => { setCustomAvatar(avatar); setShowAvatarSelect(false); }}
                      style={{ 
                        width: '80px', 
                        height: '80px', 
                        backgroundImage: `url(${avatar})`,
                        backgroundSize: 'cover',
                        backgroundPosition: 'center',
                        borderRadius: '12px',
                        cursor: 'pointer',
                        border: customAvatar === avatar ? '2px solid #ffd700' : '2px solid #333'
                      }}
                    />
                  ))}
                </div>
                <input 
                  type="text" 
                  placeholder="ИЛИ ВСТАВЬ URL" 
                  className="input-field"
                  value={customAvatar}
                  onChange={(e) => setCustomAvatar(e.target.value)}
                />
                <button className="btn" style={{ marginTop: '15px' }} onClick={() => setShowAvatarSelect(false)}>ЗАКРЫТЬ</button>
              </div>
            </div>
          )}

          {/* Character Selector Modal */}
          {showCharacterSelect && (
            <div className="screen-center" style={{ position: 'fixed', zIndex: 1000, background: 'rgba(0,0,0,0.95)' }}>
              <div className="modal" style={{ maxWidth: '800px' }}>
                <h2 style={{ color: '#fff', marginBottom: '20px' }}>🎭 ВЫБЕРИ ПЕРСОНАЖА</h2>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '15px', marginBottom: '20px', maxHeight: '500px', overflowY: 'auto' }}>
                  {CHARACTER_TEMPLATES.map((char, i) => (
                    <div 
                      key={i}
                      onClick={() => { setSelectedCharacter(char); setShowCharacterSelect(false); }}
                      style={{ 
                        padding: '15px',
                        background: selectedCharacter?.name === char.name ? '#222' : '#111',
                        borderRadius: '12px',
                        cursor: 'pointer',
                        border: selectedCharacter?.name === char.name ? '1px solid #ffd700' : '1px solid #333',
                        textAlign: 'center'
                      }}
                    >
                      <div style={{ width: '60px', height: '60px', margin: '0 auto 10px', borderRadius: '50%', backgroundImage: `url(${char.avatar})`, backgroundSize: 'cover' }} />
                      <div style={{ fontSize: '12px', color: '#fff', fontWeight: 'bold' }}>{char.name}</div>
                      <div style={{ fontSize: '10px', color: '#666' }}>{char.age} лет • {char.profession}</div>
                    </div>
                  ))}
                </div>
                <button className="btn" onClick={() => setShowCharacterSelect(false)}>ЗАКРЫТЬ</button>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  // Lobby
  if (appState === 'lobby') {
    return (
      <div className="screen-center">
        <div className="modal" style={{ maxWidth: '700px', width: '90%' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '30px' }}>
            <div style={{ textAlign: 'left' }}>
              <p style={{ color: '#555', fontSize: '10px', letterSpacing: '2px' }}>КОД КОМНАТЫ</p>
              <h2 
                className="orbitron" 
                style={{ color: '#ffd700', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '10px' }}
                onClick={() => { navigator.clipboard.writeText(roomId); notify('КОД СКОПИРОВАН!'); }}
              >
                {roomId} <Check size={16} />
              </h2>
            </div>
            <div style={{ display: 'flex', gap: '10px' }}>
              {isHost && (
                <>
                  <button className="btn" style={{ background: '#1a1a1a' }} onClick={addBot}><UserPlus size={18} /></button>
                  <button className="btn btn-primary" onClick={startGame}>НАЧАТЬ</button>
                </>
              )}
            </div>
          </div>
          
          <div style={{ background: '#0a0a0a', borderRadius: '16px', padding: '20px', border: '1px solid #222' }}>
            <h3 className="orbitron" style={{ fontSize: '12px', marginBottom: '15px', display: 'flex', alignItems: 'center', gap: '10px', color: '#888' }}>
              <Users size={14} /> ВЫЖИВШИЕ ({players.length}/12)
            </h3>
            {players.map(p => (
              <div key={p.id} style={{ display: 'flex', alignItems: 'center', gap: '15px', padding: '12px', borderBottom: '1px solid #1a1a1a' }}>
                <div 
                  style={{ 
                    width: '45px', 
                    height: '45px', 
                    borderRadius: '50%', 
                    backgroundImage: `url(${p.avatar})`,
                    backgroundSize: 'cover',
                    backgroundPosition: 'center',
                    border: p.isHost ? '2px solid #ffd700' : '2px solid #333'
                  }} 
                />
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span style={{ fontWeight: 'bold', color: '#fff' }}>{p.character?.name || p.name}</span>
                    {p.isHost && <span style={{ fontSize: '9px', background: '#ffd700', color: '#000', padding: '2px 6px', borderRadius: '10px' }}>HOST</span>}
                    {p.isBot && <span style={{ fontSize: '9px', background: '#333', color: '#888', padding: '2px 6px', borderRadius: '10px' }}>BOT</span>}
                  </div>
                  <div style={{ fontSize: '10px', color: '#666' }}>{p.character?.profession || 'Неизвестно'}</div>
                </div>
                {p.id === playerId && <span style={{ fontSize: '10px', color: '#444' }}>(ВЫ)</span>}
              </div>
            ))}
          </div>

          <div style={{ marginTop: '20px', padding: '15px', background: '#111', borderRadius: '12px' }}>
            <h4 style={{ fontSize: '11px', color: '#666', marginBottom: '10px' }}>🎯 ЦЕЛЬ ИГРЫ</h4>
            <p style={{ fontSize: '12px', color: '#888', lineHeight: '1.6' }}>
              {gameMode === 'classic' && 'Выживите 10 дней и найдите предателей.'}
              {gameMode === 'hardcore' && 'Ресурсы заканчиваются быстрее. Будьте осторожны.'}
            </p>
          </div>

          <div style={{ marginTop: '20px', display: 'flex', gap: '10px', justifyContent: 'center' }}>
            <button className="btn" onClick={() => setAppState('menu')}>НАЗАД</button>
          </div>
        </div>
      </div>
    );
  }

  // Game
  return (
    <div className="game-container" style={{ background: '#000' }}>
      {/* Notifications */}
      <AnimatePresence>
        {notification && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.5 }} 
            animate={{ opacity: 1, scale: 1 }} 
            exit={{ opacity: 0 }} 
            className="notification orbitron"
            style={{ background: 'rgba(0,0,0,0.95)', border: '1px solid #333' }}
          >
            {notification}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Role Reveal Modal */}
      {showRoleReveal && myRole && (
        <div className="screen-center" style={{ position: 'fixed', zIndex: 1000, background: 'rgba(0,0,0,0.95)' }}>
          <div className="modal">
            <h2 style={{ color: '#ffd700', marginBottom: '10px' }}>🎭 ВАША РОЛЬ</h2>
            <div style={{ fontSize: '60px', marginBottom: '15px' }}>{myRole.icon}</div>
            <h1 className="orbitron" style={{ color: '#fff', marginBottom: '10px' }}>{myRole.name}</h1>
            <p style={{ color: '#888', marginBottom: '15px' }}>{myRole.description}</p>
            <div style={{ padding: '15px', background: '#111', borderRadius: '12px', marginBottom: '20px' }}>
              <div style={{ fontSize: '11px', color: '#666', marginBottom: '5px' }}>⚡ СПОСОБНОСТЬ</div>
              <div style={{ color: '#ffd700' }}>{myRole.ability}</div>
            </div>
            {myRole.isSecret && (
              <div style={{ padding: '10px', background: 'rgba(255,77,77,0.2)', borderRadius: '8px', border: '1px solid #ff4d4d', marginBottom: '20px' }}>
                <div style={{ color: '#ff4d4d', fontSize: '11px', fontWeight: 'bold' }}>⚠️ СЕКРЕТНАЯ РОЛЬ</div>
                <div style={{ color: '#aaa', fontSize: '10px' }}>Не раскрывайте себя!</div>
              </div>
            )}
            <button className="btn btn-primary" onClick={() => setShowRoleReveal(false)}>ПОНЯЛ</button>
          </div>
        </div>
      )}

      {/* Private Mode Overlay */}
      {isPrivateMode && (
        <div className="private-room-overlay">
           <div className="modal">
              <Shield size={48} style={{ marginBottom: '20px', color: '#444' }} />
              <h2 className="orbitron">РЕЖИМ УЕДИНЕНИЯ</h2>
              <p style={{ fontSize: '12px', color: '#555', marginBottom: '30px' }}>ЭКРАН СКРЫТ ОТ ПОСТОРОННИХ</p>
              <button className="btn btn-primary" onClick={togglePrivate}>ВЫЙТИ</button>
           </div>
        </div>
      )}

      <div className="main-board" style={{ display: 'flex', height: '100vh' }}>
        {/* Main Game Area */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', padding: '20px' }}>
          
          {/* Bunker Status Bar */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '15px', marginBottom: '20px' }}>
            <div style={{ padding: '15px', background: '#111', borderRadius: '12px', border: '1px solid #222' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                <Zap size={16} color="#ffd700" />
                <span style={{ fontSize: '10px', color: '#666' }}>ЭНЕРГИЯ</span>
              </div>
              <div style={{ fontSize: '20px', fontWeight: 'bold', color: bunkerState.energy < 30 ? '#ff4d4d' : '#ffd700' }}>{bunkerState.energy}%</div>
              <div style={{ height: '4px', background: '#222', borderRadius: '2px', marginTop: '8px' }}>
                <div style={{ width: `${bunkerState.energy}%`, height: '100%', background: '#ffd700', borderRadius: '2px' }} />
              </div>
            </div>
            <div style={{ padding: '15px', background: '#111', borderRadius: '12px', border: '1px solid #222' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                <Package size={16} color="#4ade80" />
                <span style={{ fontSize: '10px', color: '#666' }}>ЕДА</span>
              </div>
              <div style={{ fontSize: '20px', fontWeight: 'bold', color: bunkerState.food < 30 ? '#ff4d4d' : '#4ade80' }}>{bunkerState.food}%</div>
              <div style={{ height: '4px', background: '#222', borderRadius: '2px', marginTop: '8px' }}>
                <div style={{ width: `${bunkerState.food}%`, height: '100%', background: '#4ade80', borderRadius: '2px' }} />
              </div>
            </div>
            <div style={{ padding: '15px', background: '#111', borderRadius: '12px', border: '1px solid #222' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                <Activity size={16} color="#3b82f6" />
                <span style={{ fontSize: '10px', color: '#666' }}>ВОДА</span>
              </div>
              <div style={{ fontSize: '20px', fontWeight: 'bold', color: bunkerState.water < 30 ? '#ff4d4d' : '#3b82f6' }}>{bunkerState.water}%</div>
              <div style={{ height: '4px', background: '#222', borderRadius: '2px', marginTop: '8px' }}>
                <div style={{ width: `${bunkerState.water}%`, height: '100%', background: '#3b82f6', borderRadius: '2px' }} />
              </div>
            </div>
            <div style={{ padding: '15px', background: '#111', borderRadius: '12px', border: '1px solid #222' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                <Heart size={16} color="#ff4d4d" />
                <span style={{ fontSize: '10px', color: '#666' }}>МЕДИЦИНА</span>
              </div>
              <div style={{ fontSize: '20px', fontWeight: 'bold', color: bunkerState.medicine < 30 ? '#ff4d4d' : '#ff4d4d' }}>{bunkerState.medicine}%</div>
              <div style={{ height: '4px', background: '#222', borderRadius: '2px', marginTop: '8px' }}>
                <div style={{ width: `${bunkerState.medicine}%`, height: '100%', background: '#ff4d4d', borderRadius: '2px' }} />
              </div>
            </div>
            <div style={{ padding: '15px', background: '#111', borderRadius: '12px', border: '1px solid #222' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                <Clock size={16} color="#a855f7" />
                <span style={{ fontSize: '10px', color: '#666' }}>ДЕНЬ</span>
              </div>
              <div style={{ fontSize: '20px', fontWeight: 'bold', color: '#a855f7' }}>{bunkerState.day}<span style={{ fontSize: '12px', color: '#666' }}>/10</span></div>
              <div style={{ fontSize: '10px', color: '#666', marginTop: '5px' }}>{bunkerState.timer}с</div>
            </div>
          </div>

          {/* Phase Indicator */}
          <div style={{ textAlign: 'center', marginBottom: '20px' }}>
            <div className="orbitron" style={{ fontSize: '24px', color: '#ffd700', marginBottom: '5px' }}>
              {bunkerState.phase === 'discussion' && '💬 ОБСУЖДЕНИЕ'}
              {bunkerState.phase === 'abilities' && '⚡ СПОСОБНОСТИ'}
              {bunkerState.phase === 'voting' && '🗳️ ГОЛОСОВАНИЕ'}
              {bunkerState.phase === 'event' && '🎲 СОБЫТИЕ'}
              {bunkerState.phase === 'gameover' && '🏆 ИГРА ОКОНЧЕНА'}
            </div>
          </div>

          {/* Players Grid */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '15px', flex: 1, overflowY: 'auto' }}>
            {alivePlayers.map(p => (
              <motion.div
                key={p.id}
                whileHover={{ scale: 1.02 }}
                style={{
                  padding: '15px',
                  background: p.id === playerId ? 'rgba(255,215,0,0.1)' : '#111',
                  borderRadius: '16px',
                  border: p.id === playerId ? '1px solid #ffd700' : '1px solid #222',
                  textAlign: 'center',
                  cursor: bunkerState.phase === 'voting' && p.id !== playerId ? 'pointer' : 'default',
                  opacity: p.isAlive ? 1 : 0.5
                }}
                onClick={() => bunkerState.phase === 'voting' && p.id !== playerId && castVote(p.id)}
              >
                <div 
                  style={{ 
                    width: '70px', 
                    height: '70px', 
                    borderRadius: '50%', 
                    margin: '0 auto 10px',
                    backgroundImage: `url(${p.avatar})`,
                    backgroundSize: 'cover',
                    backgroundPosition: 'center',
                    border: p.isHost ? '2px solid #ffd700' : '2px solid #333'
                  }} 
                />
                <div style={{ fontWeight: 'bold', color: '#fff', fontSize: '13px', marginBottom: '5px' }}>{p.character?.name || p.name}</div>
                <div style={{ fontSize: '10px', color: '#666', marginBottom: '10px' }}>{p.character?.profession}</div>
                
                {/* Health & Sanity */}
                <div style={{ display: 'flex', gap: '10px', justifyContent: 'center', marginBottom: '10px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <Heart size={12} color="#ff4d4d" />
                    <span style={{ fontSize: '11px', color: '#ff4d4d' }}>{p.health}</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <Activity size={12} color="#3b82f6" />
                    <span style={{ fontSize: '11px', color: '#3b82f6' }}>{p.sanity}</span>
                  </div>
                </div>

                {/* Vote indicator */}
                {bunkerState.phase === 'voting' && votingResults[p.id] > 0 && (
                  <div style={{ fontSize: '10px', color: '#ff4d4d' }}>🗳️ {votingResults[p.id]}</div>
                )}
              </motion.div>
            ))}

            {/* Dead Players */}
            {deadPlayers.length > 0 && (
              <>
                <div style={{ gridColumn: '1/-1', padding: '15px', background: '#111', borderRadius: '12px', border: '1px solid #222' }}>
                  <h4 style={{ fontSize: '11px', color: '#666', marginBottom: '10px' }}>🪦 ПОГИБШИЕ</h4>
                  <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                    {deadPlayers.map(p => (
                      <div key={p.id} style={{ textAlign: 'center', opacity: 0.5 }}>
                        <div 
                          style={{ 
                            width: '50px', 
                            height: '50px', 
                            borderRadius: '50%', 
                            backgroundImage: `url(${p.avatar})`,
                            backgroundSize: 'cover',
                            filter: 'grayscale(100%)'
                          }} 
                        />
                        <div style={{ fontSize: '10px', color: '#666', marginTop: '5px' }}>{p.character?.name}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            )}
          </div>

          {/* Action Buttons */}
          {bunkerState.phase === 'abilities' && me?.isCurrentTurn && !me.abilityUsed && (
            <div style={{ display: 'flex', gap: '10px', justifyContent: 'center', marginTop: '20px' }}>
              <button className="btn btn-primary" onClick={() => useAbility()}>
                ⚡ ИСПОЛЬЗОВАТЬ
              </button>
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
          <button className="sidebar-toggle" onClick={() => setSidebarOpen(!sidebarOpen)}>
            {sidebarOpen ? <ChevronRight /> : <Menu />}
          </button>

          <div className="sidebar-tabs">
            <button className={`tab-btn ${activeTab === 'chat' ? 'active' : ''}`} onClick={() => setActiveTab('chat')}><MessageSquare size={16} /></button>
            <button className={`tab-btn ${activeTab === 'logs' ? 'active' : ''}`} onClick={() => setActiveTab('logs')}><History size={16} /></button>
            <button className={`tab-btn ${activeTab === 'status' ? 'active' : ''}`} onClick={() => setActiveTab('status')}><Trophy size={16} /></button>
          </div>

          <div className="tab-content">
            {activeTab === 'chat' && (
              <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
                <div style={{ flex: 1, overflowY: 'auto', paddingRight: '10px' }}>
                  {messages.map(m => (
                    <div key={m.id} style={{ marginBottom: '12px', background: '#111', padding: '10px', borderRadius: '12px' }}>
                      <div style={{ color: '#ff4d4d', fontWeight: 'bold', fontSize: '11px', marginBottom: '4px' }}>{m.sender}</div>
                      <div style={{ fontSize: '13px', color: '#ddd' }}>{m.text}</div>
                    </div>
                  ))}
                </div>
                <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
                  <input 
                    type="text" 
                    className="input-field" 
                    style={{ margin: 0, padding: '12px', background: '#0a0a0a' }} 
                    placeholder="Сообщение..."
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && e.currentTarget.value) {
                        sendMessage(e.currentTarget.value);
                        e.currentTarget.value = '';
                      }
                    }}
                  />
                </div>
              </div>
            )}
            {activeTab === 'logs' && (
              <div style={{ fontSize: '12px' }}>
                {logs.map(log => (
                  <div key={log.id} style={{ padding: '10px', borderBottom: '1px solid #1a1a1a', color: log.type === 'win' ? '#ffd700' : log.type === 'event' ? '#a855f7' : log.type === 'action' ? '#fff' : '#666', display: 'flex', gap: '10px' }}>
                    {log.type === 'event' ? <AlertTriangle size={12} /> : log.type === 'win' ? <Crown size={12} /> : <History size={12} />}
                    <span>{log.text}</span>
                  </div>
                ))}
              </div>
            )}
            {activeTab === 'status' && (
              <div>
                <div style={{ padding: '15px', background: '#111', borderRadius: '12px', marginBottom: '15px' }}>
                  <h4 style={{ fontSize: '11px', color: '#666', marginBottom: '10px' }}>📊 СТАТИСТИКА</h4>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', fontSize: '12px' }}>
                    <div>Живых: <span style={{ color: '#4ade80' }}>{alivePlayers.length}</span></div>
                    <div>Мёртвых: <span style={{ color: '#ff4d4d' }}>{deadPlayers.length}</span></div>
                    <div>День: <span style={{ color: '#a855f7' }}>{bunkerState.day}/10</span></div>
                    <div>Режим: <span style={{ color: '#ffd700' }}>{gameMode}</span></div>
                  </div>
                </div>
                
                <div style={{ padding: '15px', background: '#111', borderRadius: '12px' }}>
                  <h4 style={{ fontSize: '11px', color: '#666', marginBottom: '10px' }}>🎭 ВАША РОЛЬ</h4>
                  {myRole ? (
                    <div>
                      <div style={{ fontSize: '24px', marginBottom: '5px' }}>{myRole.icon}</div>
                      <div style={{ fontWeight: 'bold', color: '#fff' }}>{myRole.name}</div>
                      <div style={{ fontSize: '11px', color: '#666' }}>{myRole.category}</div>
                    </div>
                  ) : (
                    <div style={{ color: '#666' }}>Не назначена</div>
                  )}
                </div>
              </div>
            )}
          </div>

          <div style={{ padding: '20px', borderTop: '1px solid #1a1a1a', background: '#050505' }}>
             <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <div 
                    style={{ 
                      width: '36px', 
                      height: '36px', 
                      borderRadius: '50%',
                      backgroundImage: `url(${user?.avatar})`,
                      backgroundSize: 'cover',
                      backgroundPosition: 'center',
                      border: '1px solid #222'
                    }} 
                  />
                  <div>
                    <span style={{ fontSize: '12px', fontWeight: 'bold', display: 'block', color: '#fff', letterSpacing: '1px' }}>{user?.name?.toUpperCase()}</span>
                    <span style={{ fontSize: '9px', color: '#333' }}>ID: {playerId?.substring(0,6)}</span>
                  </div>
                </div>
                <button onClick={() => { setAppState('menu'); setPlayers([]); setRoomId(''); }} style={{ background: 'none', border: 'none', color: '#333', cursor: 'pointer', padding: '5px' }}><LogOut size={18} /></button>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
}
