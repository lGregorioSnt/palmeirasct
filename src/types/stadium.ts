export interface User {
  name: string;
  cpf: string;
  email: string;
  plan: 'Avanti Platina' | 'Avanti Ouro' | 'Torcedor Comum';
}

export interface Sector {
  id: string;
  name: string;
  price: number;
  gate: string;
  rows: string[];
  seatsPerRow: number;
  occupiedSeats: string[]; // Ex: ['A1', 'B4', 'C10']
}

export interface Match {
  id: string;
  opponent: string;
  competition: string;
  date: string;
  time: string;
  sectors: Sector[];
}

export interface PurchasedTicket {
  id: string;
  code: string;
  ownerName: string;
  ownerCpf: string;
  matchOpponent: string;
  matchDate: string;
  matchTime: string;
  sectorName: string;
  gate: string;
  seats: string[];
  totalPaid: number;
  paymentMethod: 'PIX' | 'Cartão de Crédito';
  status: 'Confirmado';
}