// File: components/TableControls.tsx
'use client';

import { useState } from 'react';
import { supabase } from '@/utils/supabase/client';
import { useRouter } from 'next/navigation';

interface TableControlsProps {
  tavoloId: number;
  statoIniziale: 'available' | 'occupied' | 'booked' | 'maintenance';
  tariffa: number;
}

export default function TableControls({ tavoloId, statoIniziale, tariffa }: TableControlsProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  // Funzione per AVVIARE il tavolo
  const handleStart = async () => {
    if (!confirm('Vuoi avviare questo tavolo?')) return;
    setLoading(true);

    try {
      // 1. Crea la sessione nello storico
      const { error: sessionError } = await supabase
        .from('sessioni')
        .insert({
          id_tavolo: tavoloId,
          tariffa_bloccata: tariffa,
          data_inizio: new Date().toISOString(),
        });

      if (sessionError) throw sessionError;

      // 2. Aggiorna lo stato del tavolo a 'occupied'
      const { error: tableError } = await supabase
        .from('tavoli')
        .update({ stato: 'occupied' })
        .eq('id', tavoloId);

      if (tableError) throw tableError;

      // 3. Ricarica la pagina per mostrare il cambiamento
      router.refresh();
    } catch (err) {
      console.error('Errore avvio:', err);
      alert('Errore durante l\'avvio del tavolo');
    } finally {
      setLoading(false);
    }
  };

  // Funzione per FERMARE il tavolo
  const handleStop = async () => {
    if (!confirm('Chiudere il tavolo e calcolare il conto?')) return;
    setLoading(true);

    try {
      // 1. Trova la sessione aperta per questo tavolo (senza data_fine)
      // Nota: In un caso reale dovremmo gestire meglio l'ID sessione, 
      // ma per ora prendiamo l'ultima aperta.
      const { data: sessioneAttiva, error: findError } = await supabase
        .from('sessioni')
        .select('id, data_inizio')
        .eq('id_tavolo', tavoloId)
        .is('data_fine', null)
        .single();

      if (findError) throw findError;

      // 2. Calcoli (Durata e Costo)
      const fine = new Date();
      const inizio = new Date(sessioneAttiva.data_inizio);
      const durataMs = fine.getTime() - inizio.getTime();
      const durataMinuti = Math.ceil(durataMs / (1000 * 60)); // Arrotonda per eccesso
      
      // Calcolo costo: (minuti / 60) * tariffa
      const costo = (durataMinuti / 60) * tariffa;
      const costoFormattato = Math.round(costo * 100) / 100; // 2 decimali

      // 3. Chiudi la sessione
      const { error: updateSessionError } = await supabase
        .from('sessioni')
        .update({
          data_fine: fine.toISOString(),
          durata_minuti: durataMinuti,
          costo_totale: costoFormattato
        })
        .eq('id', sessioneAttiva.id);

      if (updateSessionError) throw updateSessionError;

      // 4. Libera il tavolo
      const { error: tableError } = await supabase
        .from('tavoli')
        .update({ stato: 'available' })
        .eq('id', tavoloId);

      if (tableError) throw tableError;

      alert(`Tavolo chiuso!\nDurata: ${durataMinuti} min\nDa Incassare: € ${costoFormattato}`);
      router.refresh();

    } catch (err) {
      console.error('Errore chiusura:', err);
      alert('Errore durante la chiusura del tavolo');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex gap-4 justify-center mt-6">
      {statoIniziale === 'available' ? (
        <button
          onClick={handleStart}
          disabled={loading}
          className="px-8 py-4 bg-green-600 text-white text-xl font-bold rounded-lg shadow hover:bg-green-700 disabled:opacity-50"
        >
          {loading ? 'Attendi...' : '▶ START'}
        </button>
      ) : statoIniziale === 'occupied' ? (
        <button
          onClick={handleStop}
          disabled={loading}
          className="px-8 py-4 bg-red-600 text-white text-xl font-bold rounded-lg shadow hover:bg-red-700 disabled:opacity-50"
        >
          {loading ? 'Calcolo...' : '⏹ STOP & INCASSA'}
        </button>
      ) : (
        <div className="p-4 bg-gray-100 rounded text-gray-500 font-bold">
          Tavolo in manutenzione o prenotato
        </div>
      )}
    </div>
  );
}