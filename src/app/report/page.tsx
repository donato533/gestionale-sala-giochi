'use client';

import React, { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabaseClient';
import Link from 'next/link';

export default function ReportPage() {
  const [partite, setPartite] = useState<any[]>([]); // Tutti i dati dal DB
  const [partiteFiltrate, setPartiteFiltrate] = useState<any[]>([]); // Quelli che vediamo a schermo
  const [loading, setLoading] = useState(true);
  
  // Filtro attivo: 'oggi', 'mese', 'tutto'
  const [filtroAttivo, setFiltroAttivo] = useState('oggi');

  useEffect(() => {
    fetchStorico();
  }, []);

  // Quando cambiamo filtro o carichiamo i dati, ricalcoliamo cosa mostrare
  useEffect(() => {
    applicaFiltro();
  }, [partite, filtroAttivo]);

  const fetchStorico = async () => {
    try {
      const { data, error } = await supabase
        .from('storico_partite')
        .select('*')
        .order('data_chiusura', { ascending: false });

      if (error) throw error;
      if (data) {
        setPartite(data);
      }
    } catch (error) {
      console.error('Errore:', error);
      alert('Errore caricamento report.');
    } finally {
      setLoading(false);
    }
  };

  const applicaFiltro = () => {
    const adesso = new Date();
    // Azzera l'orario per confrontare solo le date (giorno/mese/anno)
    const inizioOggi = new Date(adesso.getFullYear(), adesso.getMonth(), adesso.getDate()).getTime();
    const inizioMese = new Date(adesso.getFullYear(), adesso.getMonth(), 1).getTime();

    let filtrate = [];

    if (filtroAttivo === 'tutto') {
      filtrate = partite;
    } else if (filtroAttivo === 'oggi') {
      filtrate = partite.filter(p => new Date(p.data_chiusura).getTime() >= inizioOggi);
    } else if (filtroAttivo === 'mese') {
      filtrate = partite.filter(p => new Date(p.data_chiusura).getTime() >= inizioMese);
    }

    setPartiteFiltrate(filtrate);
  };

  // Calcolo totale dinamico
  const totaleMostrato = partiteFiltrate.reduce((acc, riga) => acc + (riga.importo_incassato || 0), 0);

  // Formattazione
  const formattaData = (isoString: string) => {
    if (!isoString) return '-';
    return new Date(isoString).toLocaleString('it-IT', {
      day: '2-digit', month: '2-digit', year: 'numeric',
      hour: '2-digit', minute: '2-digit'
    });
  };

  const formattaEuro = (valore: number) => {
    return new Intl.NumberFormat('it-IT', { style: 'currency', currency: 'EUR' }).format(valore);
  };

  return (
    <main style={{ padding: '30px', fontFamily: 'sans-serif', backgroundColor: '#f8f9fa', minHeight: '100vh' }}>
      
      {/* Intestazione */}
      <div style={{ maxWidth: '1000px', margin: '0 auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
        <div>
          <h1 style={{ margin: 0, color: '#333' }}>Registro Incassi</h1>
          <p style={{ margin: '5px 0 0 0', color: '#666' }}>Contabilità e Storico</p>
        </div>
        <Link href="/dashboard">
          <button style={{ padding: '10px 20px', cursor: 'pointer', backgroundColor: '#6c757d', color: 'white', border: 'none', borderRadius: '8px', fontWeight: 'bold' }}>
            ⬅ Torna alla Sala
          </button>
        </Link>
      </div>

      {/* PULSANTIERA FILTRI */}
      <div style={{ maxWidth: '1000px', margin: '0 auto 20px auto', display: 'flex', gap: '10px' }}>
        <button 
          onClick={() => setFiltroAttivo('oggi')}
          style={{ flex: 1, padding: '15px', borderRadius: '8px', border: 'none', cursor: 'pointer', fontWeight: 'bold', fontSize: '1.1em', backgroundColor: filtroAttivo === 'oggi' ? '#0070f3' : 'white', color: filtroAttivo === 'oggi' ? 'white' : '#555', boxShadow: '0 2px 5px rgba(0,0,0,0.1)' }}
        >
          📅 OGGI
        </button>
        <button 
          onClick={() => setFiltroAttivo('mese')}
          style={{ flex: 1, padding: '15px', borderRadius: '8px', border: 'none', cursor: 'pointer', fontWeight: 'bold', fontSize: '1.1em', backgroundColor: filtroAttivo === 'mese' ? '#0070f3' : 'white', color: filtroAttivo === 'mese' ? 'white' : '#555', boxShadow: '0 2px 5px rgba(0,0,0,0.1)' }}
        >
          🗓️ QUESTO MESE
        </button>
        <button 
          onClick={() => setFiltroAttivo('tutto')}
          style={{ flex: 1, padding: '15px', borderRadius: '8px', border: 'none', cursor: 'pointer', fontWeight: 'bold', fontSize: '1.1em', backgroundColor: filtroAttivo === 'tutto' ? '#0070f3' : 'white', color: filtroAttivo === 'tutto' ? 'white' : '#555', boxShadow: '0 2px 5px rgba(0,0,0,0.1)' }}
        >
          🗃️ TUTTO STORICO
        </button>
      </div>

      {/* BOX DEL TOTALE (Cambia colore in base al filtro) */}
      <div style={{ maxWidth: '1000px', margin: '0 auto 30px auto', backgroundColor: 'white', padding: '25px', borderRadius: '12px', boxShadow: '0 4px 10px rgba(0,0,0,0.05)', borderLeft: '8px solid #0070f3', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <span style={{ fontSize: '1.1em', color: '#666', display: 'block' }}>Incasso Totale ({filtroAttivo.toUpperCase()}):</span>
          <span style={{ fontSize: '2.5em', fontWeight: 'bold', color: '#333' }}>{formattaEuro(totaleMostrato)}</span>
        </div>
        <div style={{ fontSize: '3em' }}>💰</div>
      </div>

      {/* TABELLA DATI */}
      <div style={{ maxWidth: '1000px', margin: '0 auto', backgroundColor: 'white', borderRadius: '10px', overflow: 'hidden', boxShadow: '0 2px 10px rgba(0,0,0,0.05)' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
          <thead style={{ backgroundColor: '#f1f3f5', color: '#495057' }}>
            <tr>
              <th style={{ padding: '15px', borderBottom: '2px solid #dee2e6' }}>Data</th>
              <th style={{ padding: '15px', borderBottom: '2px solid #dee2e6' }}>Tavolo</th>
              <th style={{ padding: '15px', borderBottom: '2px solid #dee2e6' }}>Gioco</th>
              <th style={{ padding: '15px', borderBottom: '2px solid #dee2e6' }}>Durata</th>
              <th style={{ padding: '15px', borderBottom: '2px solid #dee2e6', textAlign: 'right' }}>Incasso</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={5} style={{ padding: '30px', textAlign: 'center' }}>Caricamento dati...</td></tr>
            ) : partiteFiltrate.length === 0 ? (
              <tr><td colSpan={5} style={{ padding: '40px', textAlign: 'center', color: '#888' }}>
                {filtroAttivo === 'oggi' ? 'Nessun incasso registrato oggi.' : 'Nessun dato trovato.'}
              </td></tr>
            ) : (
              partiteFiltrate.map((riga) => (
                <tr key={riga.id} style={{ borderBottom: '1px solid #eee', transition: 'background 0.2s' }}>
                  <td style={{ padding: '15px', color: '#555' }}>{formattaData(riga.data_chiusura)}</td>
                  <td style={{ padding: '15px', fontWeight: 'bold' }}>{riga.nome_tavolo}</td>
                  <td style={{ padding: '15px' }}>{riga.tipo_gioco || '-'}</td>
                  <td style={{ padding: '15px' }}>{riga.durata_minuti} min</td>
                  <td style={{ padding: '15px', textAlign: 'right', color: '#28a745', fontWeight: 'bold', fontSize: '1.1em' }}>
                    {formattaEuro(riga.importo_incassato)}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

    </main>
  );
}