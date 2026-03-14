import { useState, useEffect, useRef } from 'react';
import { 
  CheckCircle, Plus, Users, Trophy, Bot, User, 
  Camera, Zap, Clock, Target, Star, 
  Moon, Sun, Globe, Flame 
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import Webcam from 'react-webcam';

interface Task {
  id: string;
  title: string;
  description: string;
  coins: number;
  completed: boolean;
  proofUrl?: string;
  completedAt?: Date;
}

interface TaskList {
  id: string;
  title: string;
  emoji: string;
  tasks: Task[];
  totalCoins: number;
  completedCount: number;
  isShared?: boolean;
  participants?: string[];
}

interface ChatMessage {
  id: string;
  text: string;
  isBot: boolean;
  timestamp: Date;
}

interface LeaderboardUser {
  id: number;
  username: string;
  coins: number;
  avatar: string;
  rank?: number;
}

export function App() {
  // State
  const [currentTab, setCurrentTab] = useState<'dashboard' | 'tasks' | 'community' | 'ai' | 'leaderboard' | 'profile'>('dashboard');
  const [isDark, setIsDark] = useState(true);
  const [language, setLanguage] = useState<'en' | 'ar'>('en');
  const [user, setUser] = useState({
    username: 'ahmed_khalifa',
    displayName: 'Ahmed Khalifa',
    coins: 1240,
    level: 12,
    avatar: 'https://picsum.photos/id/64/128/128',
    bio: 'Building better habits one proof at a time 🌟',
    streak: 7
  });

  const [taskLists, setTaskLists] = useState<TaskList[]>([
    {
      id: '1',
      title: 'Morning Routine',
      emoji: '🌅',
      tasks: [
        { id: 't1', title: 'Drink 500ml water', description: 'Start your day hydrated', coins: 45, completed: true },
        { id: 't2', title: '10 min meditation', description: 'Clear your mind with mindfulness', coins: 65, completed: false },
        { id: 't3', title: 'Exercise for 20 minutes', description: 'Get your blood flowing', coins: 85, completed: false },
      ],
      totalCoins: 195,
      completedCount: 1
    },
    {
      id: '2',
      title: 'Learn React Deeply',
      emoji: '⚛️',
      tasks: [
        { id: 't4', title: 'Read about useReducer', description: 'Master complex state management', coins: 120, completed: false },
        { id: 't5', title: 'Build a mini project', description: 'Create a todo app with persistence', coins: 180, completed: false },
      ],
      totalCoins: 300,
      completedCount: 0,
      isShared: true,
      participants: ['sara_dev', 'omar_codes']
    }
  ]);

  const leaderboardData: LeaderboardUser[] = [
    { id: 1, username: 'nada_codes', coins: 4520, avatar: 'https://picsum.photos/id/64/48/48' },
    { id: 2, username: 'you', coins: 1240, avatar: 'https://picsum.photos/id/64/48/48' },
    { id: 3, username: 'youssef_ui', coins: 980, avatar: 'https://picsum.photos/id/201/48/48' },
    { id: 4, username: 'layla_ai', coins: 875, avatar: 'https://picsum.photos/id/91/48/48' },
  ];

  const friendsData = [
    { username: 'sara_dev', displayName: 'Sara Ahmed', status: 'online', coins: 875, avatar: 'https://picsum.photos/id/29/64/64' },
    { username: 'omar_codes', displayName: 'Omar Hassan', status: 'offline', coins: 640, avatar: 'https://picsum.photos/id/201/64/64' },
    { username: 'fatma_design', displayName: 'Fatma Nour', status: 'online', coins: 1320, avatar: 'https://picsum.photos/id/1005/64/64' },
  ];

  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
    { 
      id: '1', 
      text: language === 'ar' ? 'مرحبا! كيف يمكنني مساعدتك في مهامك اليوم؟' : "Hi there! How can I help you with your tasks today?", 
      isBot: true, 
      timestamp: new Date() 
    }
  ]);
  const [chatInput, setChatInput] = useState('');
  const [isProcessingProof, setIsProcessingProof] = useState(false);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [selectedListId, setSelectedListId] = useState<string | null>(null);
  const [showCamera, setShowCamera] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newListTitle, setNewListTitle] = useState('');
  const [newTasks, setNewTasks] = useState([{ title: '', description: '' }]);
  const [cooldowns, setCooldowns] = useState<Record<string, number>>({});
  const [recentProofs, setRecentProofs] = useState<any[]>([]);

  const webcamRef = useRef<Webcam>(null);
  const chatContainerRef = useRef<HTMLDivElement>(null);

  // Dark mode effect
  useEffect(() => {
    if (isDark) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDark]);

  // Auto update completed count
  useEffect(() => {
    const updatedLists = taskLists.map(list => {
      const completedCount = list.tasks.filter(t => t.completed).length;
      return { ...list, completedCount };
    });
    setTaskLists(updatedLists);
  }, []);

  const t = (en: string, ar: string) => language === 'en' ? en : ar;

  const completeTask = (listId: string, taskId: string) => {
    const now = Date.now();
    const cooldownKey = `${listId}-${taskId}`;
    
    if (cooldowns[cooldownKey] && now - cooldowns[cooldownKey] < 180000) { // 3 minutes
      alert(t('Please wait 3 minutes between tasks!', 'يرجى الانتظار 3 دقائق بين كل مهمة!'));
      return;
    }

    const list = taskLists.find(l => l.id === listId);
    if (!list) return;

    const task = list.tasks.find(t => t.id === taskId);
    if (!task || task.completed) return;

    setSelectedTask(task);
    setSelectedListId(listId);
    setShowCamera(true);
  };

  const captureProof = () => {
    if (!webcamRef.current || !selectedTask || !selectedListId) return;

    setIsProcessingProof(true);
    
    // Simulate capture
    setTimeout(() => {
      const imageSrc = webcamRef.current?.getScreenshot();
      
      // Mock AI verification (70% success rate)
      const isValid = Math.random() > 0.3;
      
      if (isValid && imageSrc) {
        // Update the task
        setTaskLists(prev => prev.map(list => {
          if (list.id === selectedListId) {
            return {
              ...list,
              tasks: list.tasks.map(task => {
                if (task.id === selectedTask.id) {
                  return {
                    ...task,
                    completed: true,
                    proofUrl: imageSrc,
                    completedAt: new Date()
                  };
                }
                return task;
              })
            };
          }
          return list;
        }));

        // Add coins
        const earned = selectedTask.coins;
        setUser(prev => ({ ...prev, coins: prev.coins + earned }));

        // Record cooldown
        const cooldownKey = `${selectedListId}-${selectedTask.id}`;
        setCooldowns(prev => ({ ...prev, [cooldownKey]: Date.now() }));

        setRecentProofs(prev => [...prev, {
          task: selectedTask.title,
          time: new Date().toLocaleTimeString(),
          coins: earned
        }]);

        // Check if list is complete
        const updatedList = taskLists.find(l => l.id === selectedListId);
        if (updatedList) {
          const allDone = updatedList.tasks.every(t => 
            t.id === selectedTask.id ? true : t.completed
          );
          
          if (allDone) {
            setTimeout(() => {
              alert(t(
                `🎉 Amazing! You completed the entire quest and earned a ${Math.floor(Math.random()*40+60)} bonus!`, 
                `🎉 رائع! لقد أكملت المهمة بالكامل وحصلت على مكافأة ${Math.floor(Math.random()*40+60)}!`
              ));
              setUser(prev => ({ ...prev, coins: prev.coins + 80 }));
            }, 800);
          }
        }
      } else {
        alert(t(
          "AI couldn't verify this proof. Try again with clearer evidence of completion.", 
          "لم يتمكن الذكاء الاصطناعي من التحقق. حاول مرة أخرى بأدلة أوضح."
        ));
      }
      
      setIsProcessingProof(false);
      setShowCamera(false);
      setSelectedTask(null);
      setSelectedListId(null);
    }, 1450);
  };

  const sendChatMessage = () => {
    if (!chatInput.trim()) return;

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      text: chatInput,
      isBot: false,
      timestamp: new Date()
    };
    
    setChatMessages(prev => [...prev, userMsg]);
    setChatInput('');

    // Simulate AI thinking
    setTimeout(() => {
      let botResponse = '';
      
      const lowerInput = chatInput.toLowerCase();
      
      if (lowerInput.includes('task') || lowerInput.includes('مهمة')) {
        botResponse = language === 'ar' 
          ? 'المهام يجب أن تكون واضحة وقابلة للقياس. مثال: "أكمل تمرين الجري ٢٠ دقيقة" بدلاً من "مارس الرياضة".' 
          : 'Tasks should be clear and measurable. Example: "Complete a 20 minute run" instead of "exercise".';
      } else if (lowerInput.includes('how to') || lowerInput.includes('ازاي') || lowerInput.includes('كيف')) {
        botResponse = language === 'ar' 
          ? 'للقيام بمهمة التركيز: اجلس في مكان هادئ، اضبط مؤقت ٢٥ دقيقة (تقنية بومودورو). شاهد هذا: https://youtu.be/mNBmG24djoE' 
          : 'For focus task: Sit in a quiet place, set a 25 minute timer (Pomodoro). Watch this: https://youtu.be/mNBmG24djoE';
      } else if (lowerInput.includes('video') || lowerInput.includes('فيديو')) {
        botResponse = 'Here are some helpful resources:\n• https://www.youtube.com/watch?v=ZXsQAXx_ao0 (Productivity)\n• https://youtu.be/5q4xA8QfE8E (Arabic - Building Habits)';
      } else {
        botResponse = language === 'ar' 
          ? 'نصيحة: قسم مهامك الكبيرة إلى خطوات صغيرة وقم بتوثيق كل خطوة بالكاميرا لتحصل على المكافآت!' 
          : 'Pro tip: Break big tasks into small steps and document each with the camera to earn rewards!';
      }

      const botMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        text: botResponse,
        isBot: true,
        timestamp: new Date()
      };
      
      setChatMessages(prev => [...prev, botMsg]);
    }, 920);
  };

  const createNewTaskList = () => {
    if (!newListTitle.trim()) return;

    const newList: TaskList = {
      id: Date.now().toString(),
      title: newListTitle,
      emoji: ['🔥','🚀','🌟','💪','🧠'][Math.floor(Math.random()*5)],
      tasks: newTasks
        .filter(t => t.title.trim())
        .map((t, index) => ({
          id: `nt${Date.now()}${index}`,
          title: t.title,
          description: t.description || 'No description provided',
          coins: 30 + Math.floor(Math.random() * 120),
          completed: false
        })),
      totalCoins: 120,
      completedCount: 0
    };

    setTaskLists(prev => [newList, ...prev]);
    setShowCreateModal(false);
    setNewListTitle('');
    setNewTasks([{ title: '', description: '' }]);
  };

  const addTaskField = () => {
    setNewTasks([...newTasks, { title: '', description: '' }]);
  };

  const updateNewTask = (index: number, field: 'title' | 'description', value: string) => {
    const updated = [...newTasks];
    updated[index][field] = value;
    setNewTasks(updated);
  };

  const getRankColor = (rank: number) => {
    if (rank === 1) return 'text-yellow-400';
    if (rank === 2) return 'text-zinc-400';
    if (rank === 3) return 'text-amber-600';
    return 'text-slate-400';
  };

  return (
    <div className="flex h-screen overflow-hidden bg-zinc-950 text-white dark">
      {/* Sidebar */}
      <div className="w-72 border-r border-white/10 bg-zinc-900 flex flex-col">
        <div className="p-6 flex items-center gap-3 border-b border-white/10">
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-violet-500 to-fuchsia-500 flex items-center justify-center text-3xl shadow-inner">🔬</div>
          <div>
            <div className="font-bold text-3xl tracking-tighter">QuestProof</div>
            <div className="text-[10px] text-emerald-400 -mt-1">AI POWERED</div>
          </div>
        </div>

        <div className="px-3 py-6 flex-1 overflow-auto">
          {[
            { id: 'dashboard', label: t('Dashboard', 'لوحة التحكم'), icon: Target, emoji: '🏠' },
            { id: 'tasks', label: t('My Quests', 'مهامي'), icon: CheckCircle, emoji: '📋' },
            { id: 'community', label: t('Community', 'المجتمع'), icon: Users, emoji: '👥' },
            { id: 'ai', label: t('AI Mentor', 'المرشد الذكي'), icon: Bot, emoji: '🤖' },
            { id: 'leaderboard', label: t('Leaderboards', 'المتصدرين'), icon: Trophy, emoji: '🏆' },
            { id: 'profile', label: t('Profile', 'حسابي'), icon: User, emoji: '👤' },
          ].map((item) => {
            const isActive = currentTab === item.id;
            return (
              <motion.button
                key={item.id}
                whileHover={{ x: 6 }}
                onClick={() => setCurrentTab(item.id as any)}
                className={`w-full flex items-center gap-3.5 px-5 py-3.5 rounded-3xl mb-1 text-left transition-all ${isActive 
                  ? 'bg-white text-zinc-900 shadow-xl shadow-violet-500/30' 
                  : 'hover:bg-white/10'}`}
              >
                <div className="text-xl">{item.emoji}</div>
                <span className="font-medium text-base">{item.label}</span>
                {isActive && <div className="ml-auto w-1.5 h-1.5 bg-violet-500 rounded-full animate-pulse" />}
              </motion.button>
            );
          })}
        </div>

        <div className="p-4 border-t border-white/10 mt-auto">
          <div className="glass rounded-3xl p-4 flex items-center gap-3">
            <div className="w-9 h-9 bg-white/10 rounded-2xl flex items-center justify-center text-xl">🔥</div>
            <div className="text-sm">
              <div>{t('Current streak', 'السلسلة الحالية')}</div>
              <div className="font-mono text-emerald-400 text-xl font-semibold">{user.streak} days</div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top Navigation */}
        <nav className="h-16 border-b border-white/10 bg-zinc-900/70 backdrop-blur-xl px-8 flex items-center justify-between z-50">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 text-sm font-medium text-white/70">
              <div className="px-3 py-1 rounded-3xl bg-white/5 flex items-center gap-1.5">
                <Flame className="w-4 h-4 text-orange-400" />
                <span>Level {user.level}</span>
              </div>
              <div className="px-3 py-1 rounded-3xl bg-gradient-to-r from-amber-400 to-yellow-400 text-zinc-950 font-bold flex items-center gap-1">
                <Star className="w-4 h-4" />
                {user.coins}
                <span className="text-xs opacity-70">QP</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-4">
            {/* Language */}
            <button 
              onClick={() => setLanguage(language === 'en' ? 'ar' : 'en')}
              className="flex items-center gap-2 px-4 py-2 rounded-3xl bg-white/5 hover:bg-white/10 text-sm transition-colors"
            >
              <Globe className="w-4 h-4" />
              {language.toUpperCase()}
            </button>

            {/* Theme Toggle */}
            <button 
              onClick={() => setIsDark(!isDark)}
              className="w-9 h-9 flex items-center justify-center rounded-2xl bg-white/5 hover:bg-white/10 transition-all"
            >
              {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            <div className="flex items-center gap-3 pl-6 border-l border-white/10">
              <div className="text-right">
                <div className="font-semibold text-sm">@{user.username}</div>
                <div className="text-xs text-emerald-400">Online</div>
              </div>
              <img 
                src={user.avatar} 
                alt="avatar" 
                className="w-8 h-8 rounded-2xl object-cover ring-2 ring-white/30" 
              />
            </div>
          </div>
        </nav>

        {/* Content Area */}
        <div className="flex-1 overflow-auto p-8 bg-[radial-gradient(#27272a_0.8px,transparent_1px)] bg-[length:30px_30px]">
          <AnimatePresence mode="wait">
            {/* DASHBOARD */}
            {currentTab === 'dashboard' && (
              <motion.div
                key="dashboard"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 20 }}
                className="max-w-6xl mx-auto"
              >
                <div className="mb-12">
                  <div className="inline-flex items-center gap-2 text-violet-400 mb-3">
                    <div className="text-4xl">👋</div>
                    <span className="text-sm tracking-[3px] font-mono">WELCOME BACK</span>
                  </div>
                  <h1 className="text-7xl font-bold tracking-tighter text-white mb-3">
                    Good morning, {user.displayName.split(' ')[0]}.
                  </h1>
                  <p className="text-2xl text-white/60 max-w-md">Let's prove what you're capable of today.</p>
                </div>

                <div className="grid grid-cols-12 gap-6">
                  {/* Quick Stats */}
                  <div className="col-span-12 lg:col-span-7">
                    <div className="glass border border-white/10 rounded-3xl p-8">
                      <div className="flex justify-between items-start mb-8">
                        <div>
                          <div className="uppercase text-xs tracking-widest text-white/50 mb-1">TODAY'S PROGRESS</div>
                          <div className="text-6xl font-semibold tabular-nums">{taskLists.reduce((sum, list) => sum + list.completedCount, 0)}<span className="text-3xl text-white/30">/8</span></div>
                        </div>
                        <div className="text-right">
                          <div className="text-emerald-400 text-sm">+240 XP</div>
                          <div className="text-xs text-white/40">this week</div>
                        </div>
                      </div>
                      
                      <div className="h-2.5 bg-white/10 rounded-3xl overflow-hidden mb-10">
                        <div className="h-2.5 w-[65%] bg-gradient-to-r from-violet-400 to-fuchsia-500 rounded-3xl"></div>
                      </div>

                      <button 
                        onClick={() => setCurrentTab('tasks')}
                        className="w-full py-6 rounded-3xl bg-white text-zinc-950 font-semibold flex items-center justify-center gap-3 hover:scale-[1.015] active:scale-[0.985] transition-all"
                      >
                        <span>CONTINUE YOUR QUESTS</span>
                        <Zap className="w-5 h-5" />
                      </button>
                    </div>
                  </div>

                  {/* Quick Create */}
                  <div className="col-span-12 lg:col-span-5">
                    <div 
                      onClick={() => setShowCreateModal(true)}
                      className="glass border border-dashed border-white/30 hover:border-white/60 rounded-3xl h-full flex flex-col items-center justify-center cursor-pointer group"
                    >
                      <div className="w-20 h-20 rounded-full bg-white/5 flex items-center justify-center mb-6 group-active:scale-95 transition-transform">
                        <Plus className="w-10 h-10" />
                      </div>
                      <div className="text-2xl font-medium mb-2 text-center">{t('Create new Quest', 'إنشاء مهمة جديدة')}</div>
                      <div className="text-white/50 text-center max-w-[170px] text-sm">Document your goals with AI and camera proofs</div>
                    </div>
                  </div>

                  {/* Recent Activity */}
                  <div className="col-span-12">
                    <div className="flex items-center justify-between mb-4 px-1">
                      <div className="font-semibold flex items-center gap-2">
                        <Clock className="w-5 h-5" /> {t('Recent Proofs', 'التوثيقات الأخيرة')}
                      </div>
                      <button onClick={() => setCurrentTab('tasks')} className="text-xs text-white/40 hover:text-white flex items-center gap-1">
                        VIEW ALL <span>→</span>
                      </button>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                      {recentProofs.length > 0 ? recentProofs.slice(0, 4).map((proof, i) => (
                        <div key={i} className="glass rounded-3xl p-5 text-sm">
                          <div className="font-medium">{proof.task}</div>
                          <div className="text-emerald-400 text-xs mt-3 flex justify-between">
                            <span>{proof.time}</span>
                            <span>+{proof.coins} coins</span>
                          </div>
                        </div>
                      )) : (
                        <div className="col-span-4 glass rounded-3xl p-12 flex flex-col items-center justify-center text-center opacity-60">
                          <Camera className="w-12 h-12 mb-4" />
                          <div className="font-medium">No proofs yet</div>
                          <div className="text-xs mt-3 max-w-[210px]">Complete some tasks using the camera to see them here</div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {/* TASKS TAB */}
            {currentTab === 'tasks' && (
              <motion.div
                key="tasks"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="max-w-5xl mx-auto"
              >
                <div className="flex items-end justify-between mb-8">
                  <div>
                    <div className="text-sm text-violet-400 font-medium tracking-widest mb-1">YOUR JOURNEY</div>
                    <h2 className="text-5xl font-bold">Active Quests</h2>
                  </div>
                  <button 
                    onClick={() => setShowCreateModal(true)}
                    className="flex items-center gap-2 bg-white text-black px-6 py-3 rounded-3xl font-semibold text-sm active:bg-white/90"
                  >
                    <Plus className="w-4 h-4" /> NEW QUEST
                  </button>
                </div>

                <div className="space-y-8">
                  {taskLists.map((list) => (
                    <div key={list.id} className="glass rounded-3xl p-8">
                      <div className="flex justify-between items-center mb-7">
                        <div className="flex items-center gap-4">
                          <div className="text-5xl">{list.emoji}</div>
                          <div>
                            <div className="font-semibold text-3xl">{list.title}</div>
                            {list.isShared && <div className="text-xs inline-flex items-center gap-1 text-teal-400"><Users className="w-3 h-3" /> SHARED WITH FRIENDS</div>}
                          </div>
                        </div>
                        
                        <div className="text-right">
                          <div className="text-xs text-white/40">PROGRESS</div>
                          <div className="text-4xl font-mono text-white/90 tabular-nums">{list.completedCount}<span className="text-lg align-super text-white/40">/{list.tasks.length}</span></div>
                        </div>
                      </div>

                      <div className="space-y-3">
                        {list.tasks.map(task => (
                          <div 
                            key={task.id}
                            className={`task-card flex items-center justify-between border border-white/10 bg-zinc-950/60 rounded-2xl px-6 py-5 group ${task.completed ? 'opacity-70' : ''}`}
                          >
                            <div className="flex items-start gap-5">
                              <div className={`w-7 h-7 mt-0.5 rounded-xl flex-shrink-0 flex items-center justify-center border ${task.completed ? 'bg-emerald-500 border-emerald-500' : 'border-white/40 group-hover:border-white/80'}`}>
                                {task.completed && <CheckCircle className="w-4 h-4 text-black" />}
                              </div>
                              <div>
                                <div className={`font-medium ${task.completed ? 'line-through text-white/40' : ''}`}>{task.title}</div>
                                <div className="text-xs text-white/50 pr-8">{task.description}</div>
                              </div>
                            </div>
                            
                            <div className="flex items-center gap-6">
                              <div className="text-xs font-mono bg-white/10 px-3 py-1 rounded-3xl text-emerald-300">+{task.coins}</div>
                              
                              {!task.completed && (
                                <button 
                                  onClick={() => completeTask(list.id, task.id)}
                                  className="text-xs bg-white hover:bg-amber-200 active:bg-white text-zinc-900 px-7 py-2.5 rounded-3xl font-medium flex items-center gap-2 transition-all"
                                >
                                  PROVE IT
                                  <Camera className="w-3.5 h-3.5" />
                                </button>
                              )}
                              
                              {task.completed && task.proofUrl && (
                                <div className="w-9 h-9 bg-zinc-800 rounded-2xl overflow-hidden ring-1 ring-white/30">
                                  <img src={task.proofUrl} className="object-cover w-full h-full" alt="proof" />
                                </div>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}

            {/* COMMUNITY TAB */}
            {currentTab === 'community' && (
              <motion.div
                key="community"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="max-w-5xl mx-auto"
              >
                <h2 className="text-5xl font-bold mb-2">Community Arena</h2>
                <p className="text-white/50 mb-10">Challenge your friends. Race to finish. Celebrate together.</p>
                
                <div className="grid grid-cols-12 gap-6">
                  <div className="col-span-12 lg:col-span-7">
                    <div className="glass rounded-3xl p-8">
                      <div className="flex justify-between mb-8">
                        <div className="font-semibold text-xl">Your Friends</div>
                        <div className="text-xs px-4 py-2 bg-white/10 rounded-3xl self-start">3 ONLINE</div>
                      </div>
                      
                      {friendsData.map((friend: any, index: number) => (
                        <div key={index} className="flex justify-between items-center py-6 border-t border-white/10 first:border-0">
                          <div className="flex items-center gap-4">
                            <img src={friend.avatar} className="w-12 h-12 rounded-2xl" />
                            <div>
                              <div>{friend.displayName}</div>
                              <div className="text-xs text-white/40">@{friend.username}</div>
                            </div>
                          </div>
                          <div className="flex items-center gap-8">
                            <div>
                              <div className="text-xs text-white/40 text-right">COINS</div>
                              <div className="font-mono text-lg">{friend.coins}</div>
                            </div>
                            <div className={`text-xs uppercase tracking-widest px-6 py-2 rounded-3xl ${friend.status === 'online' ? 'bg-emerald-400 text-black' : 'bg-white/10'}`}>
                              {friend.status}
                            </div>
                            <button className="px-5 py-2 text-xs border border-white/30 rounded-3xl hover:bg-white/5">CHALLENGE</button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                  
                  <div className="col-span-12 lg:col-span-5">
                    <div className="glass rounded-3xl p-8 h-full flex flex-col">
                      <div className="font-semibold mb-6">Weekly Challenge</div>
                      <div className="text-4xl font-medium leading-none mb-6">Who can finish<br />a 5-task list<br />the fastest?</div>
                      <div className="mt-auto">
                        <div className="text-xs bg-white/10 w-fit px-4 py-1 rounded-3xl mb-4">ENDS IN 3 DAYS</div>
                        <button className="w-full py-5 bg-white text-black font-semibold rounded-3xl">JOIN CHALLENGE</button>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {/* AI CHAT TAB */}
            {currentTab === 'ai' && (
              <motion.div
                key="ai"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="max-w-3xl mx-auto h-full flex flex-col"
              >
                <div className="mb-8">
                  <div className="inline-flex px-5 py-2 bg-gradient-to-r from-violet-500/20 to-fuchsia-500/20 rounded-3xl items-center gap-3 text-sm">
                    <Bot className="text-violet-400" /> AI PRODUCTIVITY MENTOR
                  </div>
                  <h2 className="text-6xl font-bold tracking-tight mt-3">Ask anything.</h2>
                  <p className="text-xl text-white/60 mt-3">Get advice on tasks, habits, and how to prove them.</p>
                </div>
                
                <div ref={chatContainerRef} className="flex-1 glass rounded-3xl p-6 overflow-auto mb-6 space-y-7 text-base">
                  {chatMessages.map(msg => (
                    <div key={msg.id} className={`flex ${msg.isBot ? '' : 'justify-end'}`}>
                      <div className={`max-w-[80%] rounded-3xl px-6 py-4 ${msg.isBot ? 'bg-white/10' : 'bg-violet-600 text-white'}`}>
                        {msg.text.split('\n').map((line, i) => (
                          <div key={i}>{line}</div>
                        ))}
                        <div className="text-[10px] opacity-50 mt-3 tabular-nums">{msg.timestamp.toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'})}</div>
                      </div>
                    </div>
                  ))}
                </div>
                
                <div className="flex gap-3">
                  <input 
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && sendChatMessage()}
                    className="flex-1 bg-white/5 focus:bg-white/10 border border-white/10 rounded-3xl px-7 py-6 outline-none text-lg placeholder:text-white/30"
                    placeholder={language === 'ar' ? "اسأل عن المهام أو شاهد روابط الفيديوهات..." : "Ask about tasks, productivity or video tutorials..."}
                  />
                  <button 
                    onClick={sendChatMessage}
                    className="bg-white text-zinc-950 w-16 rounded-3xl flex items-center justify-center active:scale-95 transition-transform"
                  >
                    ↑
                  </button>
                </div>
                <div className="text-center text-[10px] text-white/30 mt-4">The AI understands Arabic and English</div>
              </motion.div>
            )}

            {/* LEADERBOARD */}
            {currentTab === 'leaderboard' && (
              <motion.div
                key="leaderboard"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="max-w-4xl mx-auto"
              >
                <div className="flex justify-between mb-8 items-baseline">
                  <div>
                    <h1 className="text-6xl font-bold">Global Rankings</h1>
                    <p className="text-white/60">Top performers this month</p>
                  </div>
                  <div className="text-xs uppercase px-5 py-3 bg-white/10 rounded-3xl">WORLDWIDE</div>
                </div>
                
                <div className="glass rounded-3xl">
                  {leaderboardData.map((player: any, index: number) => {
                    const rank = index + 1;
                    return (
                      <div key={player.id} className={`flex items-center justify-between px-8 py-7 border-b border-white/10 last:border-none ${player.username === 'you' ? 'bg-white/5' : ''}`}>
                        <div className="flex items-center gap-6">
                          <div className={`w-9 h-9 flex items-center justify-center font-mono text-xl ${getRankColor(rank)}`}>{rank}</div>
                          <img src={player.avatar} className="w-12 h-12 rounded-2xl" alt="" />
                          <div>
                            <div className="font-medium">@{player.username}</div>
                            {player.username === 'you' && <div className="text-xs text-emerald-400">YOU</div>}
                          </div>
                        </div>
                        <div className="font-mono text-xl tabular-nums text-white/90">{player.coins.toLocaleString()} <span className="text-xs align-super text-white/40">QP</span></div>
                      </div>
                    );
                  })}
                </div>
                
                <div className="text-xs text-center mt-8 text-white/30">Updated every hour • Resets on the 1st</div>
              </motion.div>
            )}

            {/* PROFILE */}
            {currentTab === 'profile' && (
              <motion.div
                key="profile"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="max-w-2xl mx-auto pt-8"
              >
                <div className="glass rounded-3xl p-10">
                  <div className="flex justify-center -mt-4 mb-8">
                    <div className="relative">
                      <img 
                        src={user.avatar} 
                        alt="" 
                        className="w-40 h-40 rounded-3xl object-cover shadow-2xl ring-8 ring-white/10" 
                      />
                      <div className="absolute bottom-4 right-4 bg-emerald-400 text-black text-xs font-bold px-3 py-1 rounded-3xl">LVL {user.level}</div>
                    </div>
                  </div>
                  
                  <div className="text-center">
                    <div className="font-semibold text-4xl">@{user.username}</div>
                    <div className="text-white/60 mt-1">{user.displayName}</div>
                  </div>
                  
                  <div className="my-10 border-y border-white/10 py-7 grid grid-cols-3 gap-4 text-center">
                    <div>
                      <div className="text-4xl font-semibold text-violet-300">{user.coins}</div>
                      <div className="text-xs tracking-widest text-white/40">COINS</div>
                    </div>
                    <div>
                      <div className="text-4xl font-semibold text-rose-300">{user.streak}</div>
                      <div className="text-xs tracking-widest text-white/40">DAY STREAK</div>
                    </div>
                    <div>
                      <div className="text-4xl font-semibold text-sky-300">19</div>
                      <div className="text-xs tracking-widest text-white/40">TASKS PROVEN</div>
                    </div>
                  </div>
                  
                  <div className="text-sm leading-relaxed text-white/70 border-l-2 border-white/30 pl-5">
                    {user.bio}
                  </div>
                  
                  <button className="mt-10 w-full py-5 text-sm border border-white/30 rounded-3xl hover:bg-white/5 transition">EDIT PROFILE PHOTO</button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* CAMERA MODAL */}
      <AnimatePresence>
        {showCamera && selectedTask && (
          <div className="fixed inset-0 bg-black/90 flex items-center justify-center z-[100]">
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="w-full max-w-md bg-zinc-900 rounded-3xl overflow-hidden"
            >
              <div className="p-8">
                <div className="text-center mb-6">
                  <div className="mx-auto w-16 h-16 bg-orange-400/10 text-orange-400 rounded-2xl flex items-center justify-center mb-4">
                    📸
                  </div>
                  <div className="font-medium text-xl">Prove: {selectedTask.title}</div>
                  <div className="text-xs text-white/40 mt-2">Take a clear photo or short video of your completed task</div>
                </div>

                <div className="relative rounded-3xl overflow-hidden border border-white/30 aspect-video bg-black mb-8">
                  <Webcam 
                    ref={webcamRef}
                    audio={false}
                    screenshotFormat="image/jpeg"
                    className="w-full h-full object-cover"
                    videoConstraints={{ facingMode: "environment" }}
                  />
                  
                  {isProcessingProof && (
                    <div className="absolute inset-0 bg-black/70 flex items-center justify-center">
                      <div className="text-center">
                        <div className="w-5 h-5 border-2 border-white border-t-transparent animate-spin mx-auto mb-4 rounded-full"></div>
                        <div className="text-sm">AI is analyzing your proof...</div>
                      </div>
                    </div>
                  )}
                </div>

                <div className="flex gap-4">
                  <button 
                    onClick={() => {setShowCamera(false); setSelectedTask(null);}}
                    className="flex-1 py-4 rounded-3xl border border-white/30 text-sm"
                  >
                    CANCEL
                  </button>
                  <button 
                    onClick={captureProof}
                    disabled={isProcessingProof}
                    className="flex-1 py-4 bg-white text-zinc-900 rounded-3xl text-sm font-semibold disabled:opacity-40"
                  >
                    {isProcessingProof ? "VERIFYING..." : "CAPTURE & VERIFY"}
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* CREATE TASK MODAL */}
      <AnimatePresence>
        {showCreateModal && (
          <div className="fixed inset-0 z-[110] bg-black/80 flex items-center justify-center">
            <motion.div 
              initial={{ opacity: 0, scale: 0.88 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.88 }}
              className="w-full max-w-lg glass rounded-3xl"
            >
              <div className="px-8 pt-8 pb-4">
                <div className="text-3xl font-semibold mb-8">Create New Quest</div>
                
                <input
                  type="text"
                  value={newListTitle}
                  onChange={(e) => setNewListTitle(e.target.value)}
                  placeholder={t("Quest name...", "اسم المهمة...")}
                  className="w-full bg-transparent placeholder:text-white/30 border-b border-white/30 pb-4 text-2xl outline-none mb-8"
                />

                <div className="text-xs text-white/40 mb-4 tracking-wider">TASKS</div>
                
                {newTasks.map((task, idx) => (
                  <div key={idx} className="mb-5">
                    <input
                      type="text"
                      value={task.title}
                      onChange={(e) => updateNewTask(idx, 'title', e.target.value)}
                      placeholder="Task title"
                      className="bg-white/5 w-full rounded-2xl px-5 py-4 placeholder:text-white/30 mb-2 outline-none border border-transparent focus:border-white/30"
                    />
                    <input
                      type="text"
                      value={task.description}
                      onChange={(e) => updateNewTask(idx, 'description', e.target.value)}
                      placeholder="Brief description or success criteria"
                      className="bg-white/5 w-full rounded-2xl px-5 py-4 placeholder:text-white/30 outline-none border border-transparent focus:border-white/30 text-sm"
                    />
                  </div>
                ))}

                <button 
                  onClick={addTaskField}
                  className="flex items-center text-xs gap-2 text-white/50 hover:text-white mt-2"
                >
                  <div className="rounded bg-white/10 w-5 h-5 flex items-center justify-center">+</div> ADD ANOTHER TASK
                </button>
              </div>

              <div className="flex border-t border-white/10">
                <button 
                  onClick={() => setShowCreateModal(false)}
                  className="flex-1 py-6 text-sm font-medium border-r border-white/10"
                >
                  CANCEL
                </button>
                <button 
                  onClick={createNewTaskList}
                  className="flex-1 py-6 text-sm font-semibold text-violet-400"
                >
                  CREATE QUEST
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default App;
