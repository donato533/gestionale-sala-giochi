'use client';

import { useState } from 'react';

// --- DEFINIZIONE DELLE TIPOLOGIE DI TAVOLI ---
// Questa è la nostra "fonte di verità" sui tipi di tavolo e i giochi ammessi.
const TIPOLOGIE_TAVOLI = [
  {
    id: 'no_buche_int',
    nome: 'Internazionale senza buche (Carambola, 5 birilli, etc.)',
    giochiAmmessiDesc: 'Carambola, Italiana (5 birilli), Goriziana, Boccette'
  },
  {
    id: 'pool_int',
    nome: 'Pool Internazionale (Standard)',
    giochiAmmessiDesc: 'Palla a 8, Palla a 9, etc.'
  },
  {
    id: 'pool_ita',
    nome: 'Pool all\'Italiana (Buche strette)',
    giochiAmmessiDesc: 'Varianti italiane del pool'
  },
  {
    id: 'snooker',
    nome: 'Snooker',
    giochiAmmessiDesc: 'Snooker'
  },
  {
    id: 'piramide',
    nome: 'Piramide Russa',
    giochiAmmessiDesc: 'Piramide Russa'
  }
];

export default function NuovoTavoloPage() {
  // Stato per i dati della form
  const [formData, setFormData] = useState({
    nomeTavolo: '',
    tipoTavoloId: '' // Inizialmente vuoto
  });

  // Gestisce i cambiamenti nei campi input e select
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prevState => ({
      ...prevState,
      [name]: value
    }));
  };

  // Gestisce l'invio della form
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    // VALIDAZIONE DI BASE
    if (!formData.tipoTavoloId) {
      alert("Per favore, seleziona una tipologia di tavolo.");
      return;
    }

    // Trova l'oggetto completo della tipologia selezionata per avere i dettagli
    const tipologiaSelezionata = TIPOLOGIE_TAVOLI.find(t => t.id === formData.tipoTavoloId);

    // SIMULAZIONE SALVATAGGIO
    const nuovoTavolo = {
      ...formData,
      giochiAbilitati: tipologiaSelezionata?.giochiAmmessiDesc
    };

    console.log('--- NUOVO TAVOLO REGISTRATO ---');
    console.log(nuovoTavolo);
    alert(`Tavolo "${formData.nomeTavolo}" di tipo "${tipologiaSelezionata?.nome}" aggiunto con successo!`);
    
    // Reset della form
    setFormData({ nomeTavolo: '', tipoTavoloId: '' });
  };

  return (
    <main style={{ padding: '40px', fontFamily: 'sans-serif', backgroundColor: '#eef2f6', minHeight: '100vh', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
      <div style={{ backgroundColor: 'white', padding: '30px', borderRadius: '10px', boxShadow: '0 4px 10px rgba(0,0,0,0.1)', width: '100%', maxWidth: '600px' }}>
        <h1 style={{ textAlign: 'center', color: '#333', marginBottom: '25px' }}>Aggiungi Nuovo Tavolo</h1>
        
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '25px' }}>
          
          {/* 1. Campo Nome del Tavolo */}
          <div>
            <label htmlFor="nomeTavolo" style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold', color: '#555' }}>
              Identificativo Tavolo
            </label>
            <input 
              type="text" 
              id="nomeTavolo" 
              name="nomeTavolo"
              value={formData.nomeTavolo}
              onChange={handleChange}
              placeholder="Es. Tavolo 1, Tavolo Finestra, etc." 
              required
              style={{ width: '100%', padding: '12px', borderRadius: '6px', border: '1px solid #ccc', fontSize: '16px' }}
            />
            <small style={{ color: '#777' }}>Un nome per riconoscere il tavolo in sala.</small>
          </div>

          {/* 2. Select Tipologia Tavolo */}
          <div>
            <label htmlFor="tipoTavoloId" style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold', color: '#555' }}>
              Tipologia di Tavolo
            </label>
            <select
              id="tipoTavoloId"
              name="tipoTavoloId"
              value={formData.tipoTavoloId}
              onChange={handleChange}
              required
              style={{ width: '100%', padding: '12px', borderRadius: '6px', border: '1px solid #ccc', fontSize: '16px', backgroundColor: 'white' }}
            >
              <option value="">-- Seleziona una tipologia --</option>
              {TIPOLOGIE_TAVOLI.map(tipo => (
                <option key={tipo.id} value={tipo.id}>
                  {tipo.nome}
                </option>
              ))}
            </select>
            {/* Mostra una piccola descrizione della tipologia selezionata, se presente */}
            {formData.tipoTavoloId && (
              <div style={{ marginTop: '10px', padding: '10px', backgroundColor: '#f0f8ff', borderLeft: '4px solid #0070f3', borderRadius: '4px' }}>
                <strong>Giochi ammessi:</strong> {TIPOLOGIE_TAVOLI.find(t => t.id === formData.tipoTavoloId)?.giochiAmmessiDesc}
              </div>
            )}
          </div>

          <button 
            type="submit" 
            style={{ marginTop: '15px', padding: '15px', backgroundColor: '#28a745', color: 'white', border: 'none', borderRadius: '6px', fontSize: '18px', fontWeight: 'bold', cursor: 'pointer' }}
          >
            Aggiungi Tavolo
          </button>

        </form>
      </div>
    </main>
  );
}