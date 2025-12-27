'use client';

import React, { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabaseClient';
import Link from 'next/link';

export default function SettingsPage() {
  // Dati
  const [infoSala, setInfoSala] = useState({ nome: '', indirizzo: '', email: '', telefono: '', logo_url: '' });
  const [tavoli, setTavoli] = useState<any[]>([]);
  const [prodotti, setProdotti] = useState<any[]>([]); // NUOVO: Lista Prodotti
  
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);

  // Stati per nuovo prodotto
  const [nuovoProdotto, setNuovoProdotto] = useState({ nome: '', prezzo: '' });

  useEffect(() => { fetchDati(); }, []);

  const fetchDati = async () => {
    try {
      // Info Sala
      const { data: dataSala } = await supabase.from('info_sala').select('*').single();
      if (dataSala) setInfoSala(dataSala);

      // Tavoli
      const { data: dataTavoli } = await supabase.from('tavoli').select('*').order('id', { ascending: true });
      if (dataTavoli) setTavoli(dataTavoli);

      // Prodotti (NUOVO)
      const { data: dataProdotti } = await supabase.from('prodotti').select('*').order('nome', { ascending: true });
      if (dataProdotti) setProdotti(dataProdotti);

    } catch (error) { console.error(error); } finally { setLoading(false); }
  };

  // --- GESTIONE LOGO E INFO ---
  const handleInfoChange = (field: string, value: string) => setInfoSala(prev => ({ ...prev, [field]: value }));
  const salvaInfoSala = async () => {
    const { error } = await supabase.from('info_sala').update(infoSala).eq('id', 1);
    if (!error) alert("✅ Intestazione salvata!");
  };
  
  const gestisciUploadLogo = async (event: any) => {
    try {
      setUploading(true);
      const file = event.target.files[0];
      if (!file) return;
      const fileExt = file.name.split('.').pop();
      const fileName = `logo-${Date.now()}.${fileExt}`;
      const { error } = await supabase.storage.from('logos').upload(fileName, file);
      if (error) throw error;
      const { data } = supabase.storage.from('logos').getPublicUrl(fileName);
      setInfoSala(prev => ({ ...prev, logo_url: data.publicUrl }));
      alert("Logo caricato! Premi SALVA.");
    } catch (error) { alert('Errore upload'); } finally { setUploading(false); }
  };

  // --- GESTIONE TAVOLI ---
  const handleTavoloChange = (id: number, field: string, value: any) => setTavoli(prev => prev.map(t => t.id === id ? { ...t, [field]: value } : t));
  const salvaTavolo = async (tavolo: any) => { await supabase.from('tavoli').update({ nome: tavolo.nome, tipo: tavolo.tipo, tariffa_oraria: parseFloat(tavolo.tariffa_oraria) }).eq('id', tavolo.id); alert("Tavolo salvato!"); };
  const aggiungiTavolo = async () => { await supabase.from('tavoli').insert([{ nome: 'Nuovo Tavolo', tipo: 'Pool Internazionale', tariffa_oraria: 9.00 }]); fetchDati(); };
  const eliminaTavolo = async (id: number) => { if (confirm("Eliminare?")) { await supabase.from('tavoli').delete().eq('id', id); fetchDati(); } };

  // --- GESTIONE MENU BAR (NUOVO) ---
  const aggiungiProdotto = async () => {
    if (!nuovoProdotto.nome || !nuovoProdotto.prezzo) return alert("Inserisci nome e prezzo");
    const { error } = await supabase.from('prodotti').insert([{ nome: nuovoProdotto.nome, prezzo: parseFloat(nuovoProdotto.prezzo) }]);
    if (error) alert("Errore aggiunta prodotto");
    else {
      setNuovoProdotto({ nome: '', prezzo: '' });
      fetchDati(); // Ricarica la lista
    }
  };

  const eliminaProdotto = async (id: number) => {
    if (confirm("Eliminare questo prodotto dal listino?")) {
      await supabase.from('prodotti').delete().eq('id', id);
      fetchDati();
    }
  };

  if (loading) return <div style={{padding:'40px', textAlign:'center'}}>Caricamento...</div>;

  return (
    <main style={{ padding: '30px', fontFamily: 'sans-serif', backgroundColor: '#f8f9fa', minHeight: '100vh' }}>
      
      {/* Header */}
      <div style={{ maxWidth: '900px', margin: '0 auto 30px auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h1 style={{ margin: 0, color: '#333' }}>⚙️ Impostazioni</h1>
        <Link href="/dashboard"><button style={{ padding: '10px 20px', backgroundColor: '#6c757d', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer' }}>⬅ Torna alla Sala</button></Link>
      </div>

      {/* 1. INTESTAZIONE */}
      <div style={{ maxWidth: '900px', margin: '0 auto 40px auto', backgroundColor: 'white', padding: '25px', borderRadius: '12px', boxShadow: '0 4px 10px rgba(0,0,0,0.05)', borderTop: '5px solid #7928ca' }}>
        <h2 style={{ marginTop: 0, color: '#7928ca' }}>🏨 Intestazione</h2>
        <div style={{ display: 'flex', gap: '20px', alignItems: 'flex-start' }}>
          <div style={{ textAlign: 'center' }}>
            <div style={{ width: '100px', height: '100px', border: '1px dashed #ccc', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', marginBottom: '10px' }}>
              {infoSala.logo_url ? <img src={infoSala.logo_url} style={{width:'100%'}} /> : 'No Logo'}
            </div>
            <label style={{ cursor: 'pointer', color: '#0070f3', fontSize: '0.9em' }}>
              {uploading ? '...' : 'Carica Logo'}
              <input type="file" accept="image/*" onChange={gestisciUploadLogo} style={{display:'none'}} />
            </label>
          </div>
          <div style={{ flex: 1, display: 'grid', gap: '10px' }}>
            <input placeholder="Nome Sala" value={infoSala.nome} onChange={(e) => handleInfoChange('nome', e.target.value)} style={{ padding: '10px', border: '1px solid #ccc', fontWeight: 'bold' }} />
            <input placeholder="Indirizzo" value={infoSala.indirizzo} onChange={(e) => handleInfoChange('indirizzo', e.target.value)} style={{ padding: '10px', border: '1px solid #ccc' }} />
            <div style={{ display: 'flex', gap: '10px' }}>
              <input placeholder="Telefono" value={infoSala.telefono} onChange={(e) => handleInfoChange('telefono', e.target.value)} style={{ flex: 1, padding: '10px', border: '1px solid #ccc' }} />
              <input placeholder="Email" value={infoSala.email} onChange={(e) => handleInfoChange('email', e.target.value)} style={{ flex: 1, padding: '10px', border: '1px solid #ccc' }} />
            </div>
            <button onClick={salvaInfoSala} style={{ padding: '10px', backgroundColor: '#7928ca', color: 'white', border: 'none', borderRadius: '5px', fontWeight: 'bold' }}>SALVA INTESTAZIONE</button>
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '30px', maxWidth: '1200px', margin: '0 auto' }}>
        
        {/* 2. GESTIONE TAVOLI */}
        <div>
           <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
            <h2 style={{ color: '#0070f3', margin: 0 }}>🎱 Tavoli</h2>
            <button onClick={aggiungiTavolo} style={{ padding: '5px 10px', backgroundColor: '#28a745', color: 'white', border: 'none', borderRadius: '5px' }}>+ Aggiungi</button>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {tavoli.map((t) => (
              <div key={t.id} style={{ backgroundColor: 'white', padding: '15px', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.05)', borderLeft: '4px solid #0070f3' }}>
                <input value={t.nome} onChange={(e) => handleTavoloChange(t.id, 'nome', e.target.value)} style={{ width: '100%', marginBottom: '5px', padding: '5px', fontWeight: 'bold' }} />
                <div style={{ display: 'flex', gap: '5px' }}>
                  <select value={t.tipo} onChange={(e) => handleTavoloChange(t.id, 'tipo', e.target.value)} style={{ flex: 1, padding: '5px' }}>
                    <option>Pool Internazionale</option><option>Internazionale senza buche</option><option>Pool all'Italiana</option><option>Snooker</option><option>Piramide Russa</option>
                  </select>
                  <input type="number" value={t.tariffa_oraria} onChange={(e) => handleTavoloChange(t.id, 'tariffa_oraria', e.target.value)} style={{ width: '60px', padding: '5px' }} />
                  <button onClick={() => salvaTavolo(t)} style={{ cursor: 'pointer' }}>💾</button>
                  <button onClick={() => eliminaTavolo(t.id)} style={{ cursor: 'pointer' }}>🗑️</button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 3. GESTIONE MENU BAR (NUOVA SEZIONE) */}
        <div>
          <h2 style={{ color: '#e67e22', margin: '0 0 15px 0' }}>☕ Listino Bar</h2>
          
          {/* Form aggiunta */}
          <div style={{ backgroundColor: '#fff', padding: '15px', borderRadius: '8px', marginBottom: '15px', display: 'flex', gap: '10px', alignItems: 'center', boxShadow: '0 2px 5px rgba(0,0,0,0.05)' }}>
            <input placeholder="Es. Coca Cola" value={nuovoProdotto.nome} onChange={(e) => setNuovoProdotto({...nuovoProdotto, nome: e.target.value})} style={{ flex: 2, padding: '8px', border: '1px solid #ddd', borderRadius: '4px' }} />
            <input type="number" placeholder="€" value={nuovoProdotto.prezzo} onChange={(e) => setNuovoProdotto({...nuovoProdotto, prezzo: e.target.value})} style={{ width: '70px', padding: '8px', border: '1px solid #ddd', borderRadius: '4px' }} />
            <button onClick={aggiungiProdotto} style={{ backgroundColor: '#e67e22', color: 'white', border: 'none', padding: '8px 15px', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' }}>AGGIUNGI</button>
          </div>

          {/* Lista Prodotti */}
          <div style={{ maxHeight: '500px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {prodotti.map((p) => (
              <div key={p.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: 'white', padding: '10px 15px', borderRadius: '6px', borderLeft: '4px solid #e67e22', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
                <span style={{ fontWeight: 'bold', color: '#555' }}>{p.nome}</span>
                <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                  <span style={{ fontWeight: 'bold', color: '#28a745' }}>€ {p.prezzo.toFixed(2)}</span>
                  <button onClick={() => eliminaProdotto(p.id)} style={{ border: 'none', background: 'none', cursor: 'pointer', fontSize: '1.1em' }}>🗑️</button>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>
    </main>
  );
}