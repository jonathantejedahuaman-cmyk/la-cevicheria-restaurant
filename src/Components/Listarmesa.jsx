import React, { useState } from 'react';

const Listarmesa = ({ reservas = [] }) => {
  const [fechaFiltro, setFechaFiltro] = useState(new Date().toISOString().split('T')[0]);

  // Filtrar únicamente reservas activas del día (excluye Canceladas y Completadas)
  const reservasActivas = Array.isArray(reservas)
    ? reservas.filter(
        (r) => String(r.fecha) === String(fechaFiltro) && r.estado !== 'Completada' && r.estado !== 'Cancelada'
      )
    : [];

  return (
    <div style={{ background: '#fff', padding: '25px', borderRadius: '12px', boxShadow: '0 4px 20px rgba(0,0,0,0.05)' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h3 style={{ margin: 0, color: '#07221d' }}>Estado de Ocupación</h3>
        <input
          type="date"
          value={fechaFiltro}
          onChange={(e) => setFechaFiltro(e.target.value)}
          style={{ padding: '6px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '0.85rem' }}
        />
      </div>

      {reservasActivas.length === 0 ? (
        <p style={{ color: '#64748b', fontSize: '0.9rem', fontStyle: 'italic', textAlign: 'center', padding: '20px 0' }}>
          No hay reservas registradas para la fecha {fechaFiltro}.
        </p>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: '15px' }}>
          {reservasActivas.map((r, idx) => (
            <div
              key={r.id || r.codigo || idx}
              style={{
                background: '#fff5f2',
                border: '1px solid #e65c2b',
                borderRadius: '10px',
                padding: '12px',
                display: 'flex',
                flexDirection: 'column',
                justify: 'space-between'
              }}
            >
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                  <span style={{ fontWeight: 'bold', color: '#e65c2b', fontSize: '1rem' }}>Mesa {r.mesa}</span>
                  <span style={{ background: '#e65c2b', color: '#fff', fontSize: '0.65rem', padding: '2px 6px', borderRadius: '4px', fontWeight: 'bold' }}>
                    Ocupado
                  </span>
                </div>
                <div style={{ fontSize: '0.8rem', color: '#334155' }}>
                  <strong>Cliente:</strong> {r.nombre || r.cliente || 'Comensal'}<br />
                  <strong>Hora:</strong> {r.hora}<br />
                  <strong>Fecha:</strong> {r.fecha}<br />
                  <strong>Pers:</strong> {r.personas} pers.
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Listarmesa;