
// BUNKER 18+ - РОЛИ И ПЕРСОНАЖИ

export interface Role {
  id: string;
  name: string;
  description: string;
  ability: string;
  icon: string;
  category: 'civilian' | 'special' | 'traitor' | 'leader';
  isSecret?: boolean;
}

export interface Character {
  name: string;
  age: number;
  profession: string;
  bio: string;
  avatar: string;
  health?: number;
  sanity?: number;
}

export const ROLES: Role[] = [
  // === ГРАЖДАНСКИЕ ===
  { 
    id: 'civilian', 
    name: 'Выживший', 
    description: 'Обычный человек, пытающийся выжить',
    ability: 'Нет способности',
    icon: '👤',
    category: 'civilian'
  },
  { 
    id: 'medic', 
    name: 'Врач', 
    description: 'Может лечить других выживших',
    ability: 'Восстановить 20 HP любому игроку раз в раунд',
    icon: '🩺',
    category: 'special'
  },
  { 
    id: 'engineer', 
    name: 'Инженер', 
    description: 'Поддерживает системы бункера',
    ability: 'Починить систему бункера (даёт +10% к ресурсам)',
    icon: '🔧',
    category: 'special'
  },
  { 
    id: 'cook', 
    name: 'Повар', 
    description: 'Готовит еду из запасов',
    ability: '+1 еда каждому игроку в начале раунда',
    icon: '🍳',
    category: 'special'
  },
  { 
    id: 'guard', 
    name: 'Охранник', 
    description: 'Защищает бункер от угроз',
    ability: 'Может заблокировать голосование против себя раз в игру',
    icon: '🛡️',
    category: 'special'
  },
  { 
    id: 'psychologist', 
    name: 'Психолог', 
    description: 'Поддерживает рассудок группы',
    ability: 'Узнать роль одного игрока',
    icon: '🧠',
    category: 'special'
  },
  { 
    id: 'mechanic', 
    name: 'Механик', 
    description: 'Чинит оборудование',
    ability: 'Восстановить 25% энергии бункера',
    icon: '⚙️',
    category: 'special'
  },
  { 
    id: 'farmer', 
    name: 'Фермер', 
    description: 'Выращивает еду в бункере',
    ability: '+2 еды в общий запас каждый раунд',
    icon: '🌾',
    category: 'special'
  },

  // === ПРЕДАТЕЛИ ===
  { 
    id: 'saboteur', 
    name: 'Диверсант', 
    description: 'Тайно вредит бункеру',
    ability: 'Устроить аварию (-15% ресурсов)',
    icon: '💣',
    category: 'traitor',
    isSecret: true
  },
  { 
    id: 'spy', 
    name: 'Шпион', 
    description: 'Работает на внешнюю организацию',
    ability: 'Узнать все роли в начале игры',
    icon: '🕵️',
    category: 'traitor',
    isSecret: true
  },
  { 
    id: 'cultist', 
    name: 'Кльтист', 
    description: 'Поклоняется культу конца света',
    ability: 'Превратить одного игрока в кльтиста',
    icon: '👁️',
    category: 'traitor',
    isSecret: true
  },
  { 
    id: 'mutant', 
    name: 'Мутант', 
    description: 'Заражённый радиацией',
    ability: 'Заразить другого игрока (-10 HP)',
    icon: '🧟',
    category: 'traitor',
    isSecret: true
  },

  // === ЛИДЕРЫ ===
  { 
    id: 'leader', 
    name: 'Надзиратель', 
    description: 'Управляет бункером',
    ability: 'Имеет 2 голоса при голосовании',
    icon: '👑',
    category: 'leader'
  },
  { 
    id: 'scientist', 
    name: 'Учёный', 
    description: 'Изучает способы выживания',
    ability: 'Найти новый ресурс или технологию',
    icon: '🔬',
    category: 'leader'
  },
];

export const CHARACTER_TEMPLATES = [
  {
    name: 'Алексей Волков',
    age: 34,
    profession: 'Бывший военный',
    bio: 'Служил в спецназе, потерял семью при катастрофе. Холоден и расчётлив.',
    avatar: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=400&h=400&fit=crop'
  },
  {
    name: 'Виктория Стерн',
    age: 28,
    profession: 'Хирург',
    bio: 'Талантливый врач с тёмным прошлым. Спасает жизни, но скрывает тайну.',
    avatar: 'https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?w=400&h=400&fit=crop'
  },
  {
    name: 'Дмитрий Крон',
    age: 45,
    profession: 'Инженер АЭС',
    bio: 'Работал на станции до катастрофы. Знает больше, чем говорит.',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=400&fit=crop'
  },
  {
    name: 'Елена Новак',
    age: 31,
    profession: 'Журналистка',
    bio: 'Расследовала коррупцию перед катастрофой. Имеет компромат на многих.',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&h=400&fit=crop'
  },
  {
    name: 'Макс Громов',
    age: 39,
    profession: 'Строитель',
    bio: 'Помогал строить бункер. Знает все его секреты и слабые места.',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400&h=400&fit=crop'
  },
  {
    name: 'София Блэк',
    age: 26,
    profession: 'Хакер',
    bio: 'Взломала системы бункера чтобы попасть внутрь. Что она скрывает?',
    avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=400&h=400&fit=crop'
  },
  {
    name: 'Иван Сталь',
    age: 52,
    profession: 'Охранник',
    bio: 'Работал в службе безопасности правительства. Верен присяге.',
    avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=400&h=400&fit=crop'
  },
  {
    name: 'Анна Рейн',
    age: 29,
    profession: 'Биолог',
    bio: 'Изучала вирус до катастрофы. Возможно, она знает причину.',
    avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=400&h=400&fit=crop'
  },
  {
    name: 'Олег Вулф',
    age: 36,
    profession: 'Охотник',
    bio: 'Выживал в лесах после катастрофы. Знает природу радиации.',
    avatar: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=400&h=400&fit=crop'
  },
  {
    name: 'Кира Мoon',
    age: 24,
    profession: 'Студентка',
    bio: 'Случайно оказалась в бункере. Никто не знает, как она выжила.',
    avatar: 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=400&h=400&fit=crop'
  },
  {
    name: 'Борис Гром',
    age: 48,
    profession: 'Шахтёр',
    bio: 'Работал под землёй 20 лет. Клаустрофобии нет, есть опыт.',
    avatar: 'https://images.unsplash.com/photo-1504257432389-52343af06ae3?w=400&h=400&fit=crop'
  },
  {
    name: 'Лилия Стар',
    age: 27,
    profession: 'Актриса',
    bio: 'Мастер перевоплощения. Кто она на самом деле?',
    avatar: 'https://images.unsplash.com/photo-1529626455594-4ff0802cfb7e?w=400&h=400&fit=crop'
  }
];

export const BUNKER_LORE = `
🌑 **ИСТОРИЯ БУНКЕРА** 🌑

2045 год. Третья мировая война длилась 72 часа.
Ядерные удары стёрли 80% населения Земли.

Вы — группа выживших в секретном бункере "Убежище-18".
Бункер рассчитан на 12 человек... но вас больше.

Ресурсы ограничены:
⚡ Энергия: 60% (хватит на 10 дней)
🍖 Еда: 45% (хватит на 8 дней)
💧 Вода: 70% (хватит на 12 дней)
🩺 Медицина: 30% (критически мало)

Среди вас есть ПРЕДАТЕЛИ:
- Диверсанты, которые хотят уничтожить бункер
- Шпионы внешней организации
- Мутанты, заражённые радиацией
- Культисты конца света

КАЖДЫЙ РАУНД:
1. Обсуждение (2 минуты)
2. Использование способностей
3. Голосование на изгнание
4. Событие бункера (авария, находка, атака)

ЦЕЛЬ ГРАЖДАНСКИХ:
Выжить 10 раундов и дождаться спасателей

ЦЕЛЬ ПРЕДАТЕЛЕЙ:
Уничтожить бункер или убить всех гражданских

⚠️ ПРЕДУПРЕЖДЕНИЕ:
В бункере есть система "18+" — некоторые решения
требуют морального выбора. Выживут достойные.
`;

export const EVENTS = [
  { name: 'Авария реактора', effect: '-10% энергии', icon: '☢️' },
  { name: 'Находка припасов', effect: '+15% еды', icon: '📦' },
  { name: 'Радиационный шторм', effect: '-5 HP всем', icon: '🌪️' },
  { name: 'Спасательный сигнал', effect: 'Надежда на спасение', icon: '📡' },
  { name: 'Мутанты атакуют', effect: '-1 игрок', icon: '🧟' },
  { name: 'Обнаружена утечка', effect: '-10% воды', icon: '💧' },
  { name: 'Рождение в бункере', effect: '+1 житель (но еда -5%)', icon: '👶' },
  { name: 'Технология найдена', effect: '+20% энергии', icon: '💡' },
  { name: 'Психоз', effect: 'Все теряют 10 рассудка', icon: '🌀' },
  { name: 'Торговец', effect: 'Можно обменять ресурсы', icon: '🤝' },
];

export const LOCATIONS = [
  { name: 'Реакторный отсек', description: 'Сердце бункера. Опасно.', icon: '⚛️' },
  { name: 'Жилой блок', description: 'Здесь спят выжившие.', icon: '🛏️' },
  { name: 'Медицинский отсек', description: 'Лечение и исследования.', icon: '🏥' },
  { name: 'Склад припасов', description: 'Еда, вода, ресурсы.', icon: '📦' },
  { name: 'Командный центр', description: 'Управление бункером.', icon: '🖥️' },
  { name: 'Вентиляция', description: 'Тайные проходы.', icon: '💨' },
  { name: 'Армейский склад', description: 'Оружие и защита.', icon: '🔫' },
  { name: 'Лаборатория', description: 'Опасные эксперименты.', icon: '🧪' },
];
