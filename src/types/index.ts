// Re-export all types
export * from './database';
export * from './ui';

// App-specific types
export type BookingItem = {
  svcId: string; svcName: string; price: number; duration: string; desc?: string
  muaId: string; muaName: string; muaAvatar: string; muaLoc: string
}

export type CartItem = {
  id: string;
  name: string;
  seller: string;
  price: number;
  img: string;
  qty: number;
}