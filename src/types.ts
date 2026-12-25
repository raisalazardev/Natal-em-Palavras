export type Message = {
  id: string;
  category: string;
  title: string;
  text: string;
};

export type Stage = 'welcome' | 'gift' | 'letter';
