export type QuadrantValues = [number, number, number, number]; // [top, right, bottom, left]

export type ActiveRole = 'ai' | 'user';
export type ActiveComponent = 'bubble' | 'voice' | 'transfer' | 'receipt' | 'schedule' | 'appcard' | 'psyche';
export type ActiveComp = ActiveComponent;
export type ActiveMode = 's' | 'c'; // 's': slice (red), 'c': content padding (green)
export type ExportType = 'sully' | 'float' | 'link';
export type ModalAssetStrategy = 'ai' | 'user' | 'smart' | 'none';

export interface ComponentConfig {
  url: string;
  bgUrl?: string; // 卡片类：背景图（可与边框图不同）
  slice: QuadrantValues;
  pad: QuadrantValues;
  patternScale: number;
  dirty?: boolean; // if false, automatically follows bubble settings
  fill?: 'border' | 'background' | 'both' | 'layer'; // 卡片类：边框 / 背景 / 同层叠加 / 分层伪元素
}

export interface RoleConfig {
  url: string;
  slice: QuadrantValues;
  pad: QuadrantValues;
  patternScale: number;
  textColor: string;
  voice: ComponentConfig;
  transfer: ComponentConfig;
  receipt?: ComponentConfig;
  schedule?: ComponentConfig;
  appcard?: ComponentConfig;
  psyche?: ComponentConfig;
}

export interface AppConfig {
  ai: RoleConfig;
  user: RoleConfig;
  modalStrategy: ModalAssetStrategy;
}

export interface SavedPreset {
  id: string;
  name: string;
  note?: string;
  exportType: ExportType;
  config: AppConfig;
  isBuiltin?: boolean;
  createdAt: number;
  updatedAt: number;
}
