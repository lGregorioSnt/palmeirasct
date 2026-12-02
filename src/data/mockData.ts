export interface Sector {
  id: string;
  name: string;
  price: number;
  capacity: number;
  sold: number;
  gate: string;
}

export interface Match {
  id: string;
  opponent: string;
  competition: string;
  date: string;
  time: string;
  status: 'Aberto' | 'Esgotado' | 'Encerrado';
  sectors: Sector[];
}

export const INITIAL_MATCHES: Match[] = [
  {
    id: '1',
    opponent: 'Flamengo',
    competition: 'Campeonato Brasileiro',
    date: '06/12/2026',
    time: '16:00',
    status: 'Aberto',
    sectors: [
      { id: 'gol-norte', name: 'Gol Norte', price: 120, capacity: 9000, sold: 8450, gate: 'Portão B' },
      { id: 'gol-sul', name: 'Gol Sul', price: 150, capacity: 8500, sold: 7100, gate: 'Portão C' },
      { id: 'central-leste', name: 'Central Leste', price: 240, capacity: 11000, sold: 8900, gate: 'Portão D' },
      { id: 'central-oeste', name: 'Central Oeste', price: 280, capacity: 10500, sold: 6200, gate: 'Portão A' },
      { id: 'superior-norte', name: 'Superior Norte', price: 140, capacity: 4500, sold: 4500, gate: 'Portão B' },
    ],
  },
  {
    id: '2',
    opponent: 'São Paulo',
    competition: 'Copa Libertadores',
    date: '13/12/2026',
    time: '21:30',
    status: 'Aberto',
    sectors: [
      { id: 'gol-norte', name: 'Gol Norte', price: 180, capacity: 9000, sold: 8900, gate: 'Portão B' },
      { id: 'gol-sul', name: 'Gol Sul', price: 210, capacity: 8500, sold: 8200, gate: 'Portão C' },
      { id: 'central-leste', name: 'Central Leste', price: 320, capacity: 11000, sold: 9800, gate: 'Portão D' },
      { id: 'central-oeste', name: 'Central Oeste', price: 380, capacity: 10500, sold: 9100, gate: 'Portão A' },
      { id: 'superior-norte', name: 'Superior Norte', price: 200, capacity: 4500, sold: 4100, gate: 'Portão B' },
    ],
  },
];