import React, { useState, useEffect, useCallback } from 'react';

const ClientesAdmin = () => {
  const API_URL = process.env.REACT_APP_API_URL || 'http://127.0.0.1:8000/api';
  const [usuarios, setUsuarios] = useState([]);

  // Cargar usuarios unificando API MySQL y LocalStorage
  const cargarUsuarios = useCallback(() => {
    const uSesion = JSON.parse(localStorage.getItem('usuario_cevicheria'));
    const uLocales = JSON.parse(localStorage.getItem('usuarios_registrados_app')) || [];

    let listaConsolidada = [...uLocales];
    if (uSesion && !listaConsolidada.some(u => u.email === uSesion.email)) {
      listaConsolidada.push(uSesion);
    }

    // Petición a la API de Laravel
    fetch(`${API_URL}/usuarios-admin`)
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data) && data.length > 0) {
          data.forEach(uBD => {
            if (!listaConsolidada.some(u => u.email === uBD.email)) {
              listaConsolidada.push(uBD);
            } else {
              listaConsolidada = listaConsolidada.map(u => 
                u.email === uBD.email ? { ...u, ...uBD } : u
              );
            }
          });
        }
        setUsuarios(listaConsolidada);
      })
      .catch(() => {
        setUsuarios(listaConsolidada);
      });
  }, [API_URL]);

  useEffect(() => {
    cargarUsuarios();
    const handleFocus = () => cargarUsuarios();
    window.addEventListener('focus', handleFocus);
    return () => window.removeEventListener('focus', handleFocus);
  }, [cargarUsuarios]);

  // TOGGLE DE BLOQUEO INDIVIDUAL (Afecta ÚNICAMENTE al email seleccionado)
  const toggleBloqueo = async (emailObjetivo, estadoActual) => {
    const nuevoEstado = !estadoActual;

    // 1. Actualizar ÚNICAMENTE la fila que coincide con emailObjetivo
    const listaActualizada = usuarios.map(u => {
      if (u.email === emailObjetivo) {
        return { ...u, bloqueado: nuevoEstado };
      }
      return u;
    });

    setUsuarios(listaActualizada);
    localStorage.setItem('usuarios_registrados_app', JSON.stringify(listaActualizada));

    // 2. Si el usuario en sesión es el mismo, actualizar su sesión
    const uSesion = JSON.parse(localStorage.getItem('usuario_cevicheria'));
    if (uSesion && uSesion.email === emailObjetivo) {
      localStorage.setItem('usuario_cevicheria', JSON.stringify({ ...uSesion, bloqueado: nuevoEstado }));
    }

    // 3. Sincronizar con Laravel
    try {
      const usuarioEncontrado = usuarios.find(u => u.email === emailObjetivo);
      await fetch(`${API_URL}/toggle-bloqueo-usuario`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          usuario_id: usuarioEncontrado?.id || null, 
          email: emailObjetivo, 
          bloqueado: nuevoEstado 
        })
      });
    } catch (e) {}
  };

  return (
    <div style={{ color: '#fff', padding: '10px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <div>
          <h2>👥 Gestión de Clientes y Control Anti-Spam</h2>
          <p style={{ color: '#94a3b8' }}>Monitorea a todos los usuarios registrados y sus reservas acumuladas.</p>
        </div>
        <button onClick={cargarUsuarios} style={{ background: '#e65c2b', color: '#fff', border: 'none', padding: '8px 16px', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' }}>
          🔄 Actualizar Lista
        </button>
      </div>

      <div style={{ background: '#1e293b', padding: '20px', borderRadius: '12px', border: '1px solid #334155' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', color: '#fff' }}>
          <thead>
            <tr style={{ borderBottom: '2px solid #334155', color: '#f59e0b' }}>
              <th style={{ padding: '10px' }}>Cliente</th>
              <th style={{ padding: '10px' }}>DNI</th>
              <th style={{ padding: '10px' }}>Contacto</th>
              <th style={{ padding: '10px' }}>Dirección</th>
              <th style={{ padding: '10px', textAlign: 'center' }}>Reservas Acumuladas</th>
              <th style={{ padding: '10px' }}>Estado</th>
              <th style={{ padding: '10px' }}>Acción</th>
            </tr>
          </thead>
          <tbody>
            {usuarios.length === 0 ? (
              <tr><td colSpan="7" style={{ padding: '20px', textAlign: 'center', color: '#94a3b8' }}>No hay usuarios registrados aún.</td></tr>
            ) : (
              usuarios.map((u, idx) => (
                <tr key={u.email || u.id || idx} style={{ borderBottom: '1px solid #334155' }}>
                  <td style={{ padding: '10px', fontWeight: 'bold' }}>{u.nombre || 'Cliente'}</td>
                  <td style={{ padding: '10px' }}>{u.dni || 'N/A'}</td>
                  <td style={{ padding: '10px' }}>{u.email}<br/><small style={{ color: '#94a3b8' }}>{u.telefono || ''}</small></td>
                  <td style={{ padding: '10px' }}>{u.direccion || 'No registrada'}</td>
                  <td style={{ padding: '10px', textAlign: 'center', fontWeight: 'bold', color: (u.reservas_hoy || 0) >= 3 ? '#ef4444' : '#22c55e' }}>
                    {u.reservas_hoy !== undefined ? u.reservas_hoy : 0} / 3
                  </td>
                  <td style={{ padding: '10px' }}>
                    <span style={{ background: u.bloqueado ? '#ef4444' : '#22c55e', color: '#fff', padding: '4px 8px', borderRadius: '4px', fontSize: '0.8rem', fontWeight: 'bold' }}>
                      {u.bloqueado ? 'BLOQUEADO' : 'ACTIVO'}
                    </span>
                  </td>
                  <td style={{ padding: '10px' }}>
                    <button 
                      onClick={() => toggleBloqueo(u.email, Boolean(u.bloqueado))} 
                      style={{ background: u.bloqueado ? '#22c55e' : '#ef4444', color: '#fff', border: 'none', padding: '6px 12px', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' }}
                    >
                      {u.bloqueado ? 'Desbloquear' : 'Bloquear'}
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ClientesAdmin;