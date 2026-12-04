export type ForecastSlot = {
  index: number;
  time: string;
  price: number;
  category: 'cheap' | 'mid' | 'high' | 'peak';
};
