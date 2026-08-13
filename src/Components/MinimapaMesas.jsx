import React from 'react';

const MinimapaMesas = ({ mesas, mesaSeleccionada, onSeleccionarMesa }) => {
  return (
    <div style={{
      background: '#0f172a',
      padding: '20px',
      borderRadius: '12px',
      border: '2px solid #334155',
      marginBottom: '20px'
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', color: '#fff', marginBottom: '15px' }}>
        <h4 style={{ margin: 0 }}>📍 Plano del Salón en Tiempo Real (Rango 2 hrs)</h4>
        <div style={{ display: 'flex', gap: '15px', fontSize: '0.85rem' }}>
          <span style={{ color: '#22c55e', fontWeight: 'bold' }}>🟢 Disponible</span>
          <span style={{ color: '#ef4444', fontWeight: 'bold' }}>🔴 Ocupada</span>
          <span style={{ color: '#f59e0b', fontWeight: 'bold' }}>🟠 Seleccionada</span>
        </div>
      </div>

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(110px, 1fr))',
        gap: '15px',
        padding: '10px'
      }}>
        {mesas.map((mesa) => {
          const esSeleccionada = String(mesaSeleccionada) === String(mesa.numero);
          const estaOcupada = mesa.ocupada;

          let colorBg = estaOcupada ? '#ef4444' : (esSeleccionada ? '#f59e0b' : '#22c55e');

          return (
            <button
              key={mesa.id || mesa.numero}
              disabled={estaOcupada}
              onClick={() => onSeleccionarMesa(mesa.numero)}
              style={{
                background: colorBg,
                color: '#fff',
                border: esSeleccionada ? '3px solid #fff' : 'none',
                borderRadius: '10px',
                padding: '15px 10px',
                cursor: estaOcupada ? 'not-allowed' : 'pointer',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                boxShadow: '0 4px 10px rgba(0,0,0,0.3)',
                transition: 'transform 0.1s ease',
                opacity: estaOcupada ? 0.6 : 1
              }}
            >
              <span style={{ fontSize: '1.2rem', fontWeight: 'bold' }}>Mesa {mesa.numero}</span>
              <span style={{ fontSize: '0.75rem', marginTop: '4px' }}>Cap: {mesa.capacidad} pers.</span>
              <span style={{ fontSize: '0.7rem', fontWeight: 'bold', marginTop: '6px' }}>
                {estaOcupada ? 'OCUPADA' : 'LIBRE'}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default MinimapaMesas;