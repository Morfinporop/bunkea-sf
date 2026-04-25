
export interface Card {
  id: string;
  name: string;
  image: string;
  power: number;
  description: string;
  type: 'character' | 'action' | 'event' | 'special' | 'curse' | 'blessing';
  category?: 'erotic' | 'horror' | 'magic' | 'dark' | 'light';
  rarity?: 'common' | 'rare' | 'legendary' | 'forbidden';
}

export const CARDS: Omit<Card, 'id'>[] = [
  // === LEGENDARY CHARACTERS ===
  { name: 'Владычица Тьмы', image: 'https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?w=400&h=600&fit=crop', power: 20, description: 'Забирает 15 очков у всех соперников', type: 'character', category: 'dark', rarity: 'legendary' },
  { name: 'Падший Ангел', image: 'https://images.unsplash.com/photo-1509248961158-e54f6934749c?w=400&h=600&fit=crop', power: 18, description: 'Все игроки сбрасывают по 3 карты', type: 'character', category: 'horror', rarity: 'legendary' },
  { name: 'Королева Ночи', image: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=400&h=600&fit=crop', power: 15, description: 'Следующие 3 хода ваши очки удваиваются', type: 'character', category: 'erotic', rarity: 'legendary' },
  { name: 'Демон Бездны', image: 'https://images.unsplash.com/photo-1519074069444-1ba4fff66d16?w=400&h=600&fit=crop', power: 25, description: 'Риск: +25 очков или потеря всех карт', type: 'special', category: 'horror', rarity: 'forbidden' },
  
  // === EROTIC CHARACTERS ===
  { name: 'Инкуб', image: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=400&h=600&fit=crop', power: 12, description: 'Крадет 2 лучшие карты соперника', type: 'character', category: 'erotic', rarity: 'rare' },
  { name: 'Суккуб', image: 'https://images.unsplash.com/photo-1524250502761-1ac6f2e30d43?w=400&h=600&fit=crop', power: 11, description: 'Цель пропускает 2 хода от желания', type: 'character', category: 'erotic', rarity: 'rare' },
  { name: 'Госпожа', image: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=400&h=600&fit=crop', power: 10, description: 'Заставляет цель сбросить 2 карты', type: 'character', category: 'erotic', rarity: 'rare' },
  { name: 'Искусительница', image: 'https://images.unsplash.com/photo-1519058082700-1239983f446d?w=400&h=600&fit=crop', power: 9, description: 'Крадет случайную карту у соседа', type: 'character', category: 'erotic', rarity: 'common' },
  { name: 'Ночная Бабочка', image: 'https://images.unsplash.com/photo-1533224855845-d8c909675239?w=400&h=600&fit=crop', power: 8, description: 'Все игроки показывают руки', type: 'action', category: 'erotic', rarity: 'common' },
  
  // === HORROR CHARACTERS ===
  { name: 'Кровавая Мэри', image: 'https://images.unsplash.com/photo-1534103362078-d07e750bd0c4?w=400&h=600&fit=crop', power: 15, description: 'Риск: +15 очков или -15 очков', type: 'special', category: 'horror', rarity: 'rare' },
  { name: 'Ведьма Пустоты', image: 'https://images.unsplash.com/photo-1515138692129-197a2c608cfd?w=400&h=600&fit=crop', power: 13, description: 'Меняет ваши очки местами с целью', type: 'character', category: 'horror', rarity: 'rare' },
  { name: 'Призрак', image: 'https://images.unsplash.com/photo-1509248961158-e54f6934749c?w=400&h=600&fit=crop', power: 7, description: 'Невидим для атак на 2 хода', type: 'character', category: 'horror', rarity: 'common' },
  { name: 'Некромант', image: 'https://images.unsplash.com/photo-1514316454349-750a7fd3da3a?w=400&h=600&fit=crop', power: 10, description: 'Воскрешает 3 карты из сброса', type: 'character', category: 'horror', rarity: 'rare' },
  { name: 'Жнец', image: 'https://images.unsplash.com/photo-1519074069444-1ba4fff66d16?w=400&h=600&fit=crop', power: 20, description: 'Уничтожает лучшую карту всех игроков', type: 'event', category: 'horror', rarity: 'legendary' },
  
  // === MAGIC CHARACTERS ===
  { name: 'Архимаг', image: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=400&h=600&fit=crop', power: 14, description: 'Копирует последнюю сыгранную карту', type: 'character', category: 'magic', rarity: 'rare' },
  { name: 'Оракул', image: 'https://images.unsplash.com/photo-1515138692129-197a2c608cfd?w=400&h=600&fit=crop', power: 6, description: 'Показывает топ 5 карт колоды', type: 'character', category: 'magic', rarity: 'common' },
  { name: 'Алхимик', image: 'https://images.unsplash.com/photo-1533224855845-d8c909675239?w=400&h=600&fit=crop', power: 8, description: 'Превращает 2 карты в 1 легендарную', type: 'action', category: 'magic', rarity: 'rare' },
  
  // === ACTIONS ===
  { name: 'Поцелуй Иуды', image: 'https://images.unsplash.com/photo-1518020382113-a7e8fc38eac9?w=400&h=600&fit=crop', power: 7, description: 'Цель пропускает 2 хода', type: 'action', category: 'erotic', rarity: 'rare' },
  { name: 'Тайный Ритуал', image: 'https://images.unsplash.com/photo-1519681393784-d120267933ba?w=400&h=600&fit=crop', power: 5, description: 'Воскрешает последнюю карту из сброса', type: 'action', category: 'magic', rarity: 'common' },
  { name: 'Экстаз', image: 'https://images.unsplash.com/photo-1492106087820-71f1a00d2b11?w=400&h=600&fit=crop', power: 20, description: '+20 очков но скример', type: 'special', category: 'erotic', rarity: 'forbidden' },
  { name: 'Предательство', image: 'https://images.unsplash.com/photo-1516738901171-8eb4fc13bd20?w=400&h=600&fit=crop', power: 0, description: 'Забирает 10 очков у лидера', type: 'action', category: 'dark', rarity: 'rare' },
  { name: 'Оргия', image: 'https://images.unsplash.com/photo-1514525253344-9097f4369062?w=400&h=600&fit=crop', power: 5, description: 'Все игроки берут по 3 карты', type: 'event', category: 'erotic', rarity: 'common' },
  
  // === CURSES ===
  { name: 'Проклятие', image: 'https://images.unsplash.com/photo-1519681393784-d120267933ba?w=400&h=600&fit=crop', power: -5, description: 'Цель теряет 5 очков каждый ход', type: 'curse', category: 'dark', rarity: 'rare' },
  { name: 'Вечная Мука', image: 'https://images.unsplash.com/photo-1509248961158-e54f6934749c?w=400&h=600&fit=crop', power: -10, description: 'Цель не может играть 3 хода', type: 'curse', category: 'horror', rarity: 'legendary' },
  { name: 'Печать Демона', image: 'https://images.unsplash.com/photo-1515138692129-197a2c608cfd?w=400&h=600&fit=crop', power: -3, description: 'Все карты цели -5 к силе', type: 'curse', category: 'dark', rarity: 'rare' },
  
  // === BLESSINGS ===
  { name: 'Благословение', image: 'https://images.unsplash.com/photo-1499209974431-9dddcece7f88?w=400&h=600&fit=crop', power: 10, description: '+10 очков и защита на ход', type: 'blessing', category: 'light', rarity: 'rare' },
  { name: 'Дар Богов', image: 'https://images.unsplash.com/photo-1507643179173-617d67456adb?w=400&h=600&fit=crop', power: 15, description: 'Берете 5 карт из колоды', type: 'blessing', category: 'light', rarity: 'legendary' },
  { name: 'Свет Надежды', image: 'https://images.unsplash.com/photo-1518020382113-a7e8fc38eac9?w=400&h=600&fit=crop', power: 8, description: 'Снимает все проклятия', type: 'blessing', category: 'light', rarity: 'common' },
  
  // === EVENTS ===
  { name: 'Конец Света', image: 'https://images.unsplash.com/photo-1478720568477-152d9b164e26?w=400&h=600&fit=crop', power: 0, description: 'Все теряют половину очков', type: 'event', category: 'horror', rarity: 'legendary' },
  { name: 'Золотой Дождь', image: 'https://images.unsplash.com/photo-1518458272332-9e296d5c5f0f?w=400&h=600&fit=crop', power: 5, description: 'Все получают +5 очков', type: 'event', category: 'light', rarity: 'common' },
  { name: 'Час Расплаты', image: 'https://images.unsplash.com/photo-1516738901171-8eb4fc13bd20?w=400&h=600&fit=crop', power: 0, description: 'Игрок с меньшими очками удваивает их', type: 'event', category: 'magic', rarity: 'rare' },
  { name: 'Бутылочка Судьбы', image: 'https://images.unsplash.com/photo-1510812431401-41d2bd2722f3?w=400&h=600&fit=crop', power: 0, description: 'Случайный эффект для случайного', type: 'special', category: 'magic', rarity: 'rare' },
  
  // === SPECIAL ===
  { name: 'Джокер Хаоса', image: 'https://images.unsplash.com/photo-1514933651103-005eec06c04b?w=400&h=600&fit=crop', power: 30, description: 'Мгновенная победа или поражение', type: 'special', category: 'dark', rarity: 'forbidden' },
  { name: 'Запретный Плод', image: 'https://images.unsplash.com/photo-1501901642052-cdc5e2676644?w=400&h=600&fit=crop', power: 25, description: '+25 очков но все видят вашу руку', type: 'special', category: 'erotic', rarity: 'forbidden' },
  { name: 'Карма', image: 'https://images.unsplash.com/photo-1515138692129-197a2c608cfd?w=400&h=600&fit=crop', power: 0, description: 'Возвращает последний ход назад', type: 'special', category: 'magic', rarity: 'legendary' },
  { name: 'Бездна', image: 'https://images.unsplash.com/photo-1478720568477-152d9b164e26?w=400&h=600&fit=crop', power: -999, description: 'Уничтожает выбранную карту навсегда', type: 'curse', category: 'horror', rarity: 'forbidden' },
];
