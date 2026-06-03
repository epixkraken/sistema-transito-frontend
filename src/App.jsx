import { useState } from 'react';
import './App.css';

function App() {
  const [paso, setPaso] = useState(1);
  const [correo, setCorreo] = useState('');
  const [ruc, setRuc] = useState('');
  const [placa, setPlaca] = useState('');
  
  const [datosPersona, setDatosPersona] = useState('');
  const [datosVehiculo, setDatosVehiculo] = useState('');
  const [puntos, setPuntos] = useState('');
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // 1. Verificar RUC y Persona
  const verificarRuc = async (e) => {
    e.preventDefault();
    setLoading(true); setError('');
    try {
      const resValido = await fetch(`http://localhost:8080/api/contribuyente/${ruc}`);
      const esValido = await resValido.text(); 

      if (esValido === 'true') {
        const resPersona = await fetch(`http://localhost:8080/api/persona/${ruc}`);
        const personaData = await resPersona.json(); 
        
        setDatosPersona(personaData[0]?.razonSocial || 'Nombre no disponible'); 
        setPaso(2); 
      } else {
        setError('El RUC no pertenece a un contribuyente válido.');
      }
    } catch (err) {
      setError('Error al conectar con el backend. Revisa tu terminal de Java.');
    }
    setLoading(false);
  };

  // 2. Consultar Vehículo y Puntos (¡La magia de la caché!)
  const consultarPlaca = async (e) => {
    e.preventDefault();
    setLoading(true); setError('');
    try {
      const resVehiculo = await fetch(`http://localhost:8080/api/vehiculo/${placa}`);
      const vehiculoData = await resVehiculo.json();
      
      // Limpieza total del JSON para que se lea perfecto
      const vehiculoObj = Array.isArray(vehiculoData) ? vehiculoData[0] : vehiculoData;
      const placaLimpia = vehiculoObj.numeroPlaca || placa.toUpperCase();
      const codigo = vehiculoObj.codigoVehiculo || 'No registrado';
      const chasis = vehiculoObj.numeroCamvCpn || 'No registrado';
      
      setDatosVehiculo(`Placa: ${placaLimpia} | Código: ${codigo} | Chasis: ${chasis}`);

      const resPuntos = await fetch(`http://localhost:8080/api/puntos?cedula=${ruc.substring(0,10)}&placa=${placa}`);
      const puntosText = await resPuntos.text();
      setPuntos(puntosText);
      
      setPaso(3); 
    } catch (err) {
      setError('Error al consultar los datos del vehículo.');
    }
    setLoading(false);
  };

  return (
    <div className="app-container">
      <div className="card">
        <h1>Sistema de Consulta</h1>
        
        {error && <div className="error-box">{error}</div>}

        {paso === 1 && (
          <form onSubmit={verificarRuc}>
            <div className="input-group">
              <label>Correo Electrónico</label>
              <input type="email" required value={correo} onChange={(e) => setCorreo(e.target.value)} placeholder="ejemplo@correo.com" />
            </div>
            <div className="input-group">
              <label>RUC (Persona Natural)</label>
              <input type="text" required value={ruc} onChange={(e) => setRuc(e.target.value)} placeholder="Ej: 1768152560001" maxLength={13} />
            </div>
            <button type="submit" disabled={loading}>
              {loading ? 'Consultando SRI...' : 'Verificar Contribuyente'}
            </button>
          </form>
        )}

        {paso === 2 && (
          <form onSubmit={consultarPlaca} className="fade-in">
            <div className="success-box">
              <p className="success-title">✅ Contribuyente verificado</p>
              <p className="user-name">👤 {datosPersona}</p>
            </div>
            <div className="input-group">
              <label>Matrícula del Vehículo</label>
              <input type="text" required value={placa} onChange={(e) => setPlaca(e.target.value)} placeholder="Ej: PBB1234" maxLength={7} style={{textTransform: 'uppercase'}} />
            </div>
            <button type="submit" disabled={loading}>
              {loading ? 'Consultando ANT...' : 'Consultar Vehículo'}
            </button>
          </form>
        )}

        {paso === 3 && (
          <div className="results fade-in">
            <h2>Resultados Finales</h2>
            <div className="data-section">
              <h3>🚗 Datos del Vehículo (SRI)</h3>
              <p>{datosVehiculo}</p>
            </div>
            <div className="data-section">
              <h3>🚦 Citaciones y Puntos (ANT)</h3>
              <p className="highlight-text">{puntos.includes('Error') ? puntos : 'Consulta exitosa recuperada con caché.'}</p>
            </div>
            <button onClick={() => window.location.reload()} className="btn-secondary">Hacer una Nueva Consulta</button>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;