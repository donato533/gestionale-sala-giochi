export interface Tavolo {
  id: number;
  nome: string;
  tipo: string;
  stato: 'available' | 'occupied' | 'booked' | 'maintenance';
  tariffa_oraria_base: number;
}