export type OperatorType = 'MCI' | 'Irancell' | 'Rightel' | 'ADSL' | 'All';

export interface CloudflareIP {
  ip: string;
  operator: OperatorType;
  latency: number; // in ms
  status: 'excellent' | 'good' | 'fair' | 'failed';
  lastTested: string;
}

export interface ConfigSettings {
  uuid: string;
  cleanIp: string;
  port: number;
  hostHeader: string;
  path: string;
  alias: string;
  tls: boolean;
  decoyUrl?: string;
  stealthMode?: boolean;
  trojanPassword?: string;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
  category: 'general' | 'worker' | 'android' | 'troubleshoot';
}
