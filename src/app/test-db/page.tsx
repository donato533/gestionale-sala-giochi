import { supabase } from '@/lib/supabaseClient';

export default async function TestPage() {
  // Tentiamo di leggere tutti i dati dalla tabella 'tavoli'
  const { data, error } = await supabase
    .from('tavoli')
    .select('*');

  return (
    <div style={{ padding: '40px', fontFamily: 'monospace' }}>
      <h1>Test Connessione Supabase</h1>
      
      {/* SEZIONE ERRORE */}
      {error && (
        <div style={{ 
          border: '2px solid red', 
          padding: '20px', 
          backgroundColor: '#ffe6e6', 
          color: '#d8000c' 
        }}>
          <h2>❌ Errore di Connessione</h2>
          <p><strong>Messaggio:</strong> {error.message}</p>
          <p><strong>Dettagli:</strong> {JSON.stringify(error, null, 2)}</p>
        </div>
      )}

      {/* SEZIONE SUCCESSO */}
      {data && (
        <div style={{ 
          border: '2px solid green', 
          padding: '20px', 
          backgroundColor: '#e6fffa', 
          color: '#006644' 
        }}>
          <h2>✅ Successo!</h2>
          <p>Ho trovato <strong>{data.length}</strong> righe nella tabella 'tavoli'.</p>
          <hr style={{ margin: '10px 0' }}/>
          <h3>Dati ricevuti:</h3>
          <pre>{JSON.stringify(data, null, 2)}</pre>
        </div>
      )}
    </div>
  );
}