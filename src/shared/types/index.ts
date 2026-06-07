export type MarketType = 'spot' | 'futures';
export interface ExchangeConnection {
  id: string;
  exchange: 'coindcx' | 'binance';
  marketType: MarketType;
  apiKey: string;
  apiSecret: string;
  label: string;
  enabled: boolean;
}
export interface AppSettings {
  connections: ExchangeConnection[];
  widgetHiddenIds: string[];
  theme: 'light' | 'dark';
}
export interface Position {
  id: string;
  pair: string;
  side: 'LONG' | 'SHORT';
  entry: string;
  current: string;
  pnl: number;
  marketType: MarketType;
  hasCostBasis: boolean;
  quoteCurrency: string;
}