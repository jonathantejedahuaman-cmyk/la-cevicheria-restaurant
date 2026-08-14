import React, { useState, useEffect, useCallback } from 'react';

const MesasAdmin = () => {
  const API_URL = process.env.REACT_APP_API_URL || 'http://127.0.0.1:8000/api';

  // 1. MESAS INICIALES DE RESPALDO (GARANTÍA ANTI-TRUNCATE)
  const mesasBase = [
    { id: 1, numero: '1', capacidad: 4, zona: 'Zona Ventana', estado: 'Activa' },
    { id: 2, numero: '2', capacidad: 2, zona: 'Salón Principal', estado: 'Activa' },
    { id: 3, numero: '3', capacidad: 6, zona: 'Zona Familiar', estado: 'Activa' },
    { id: 4, numero: '4', capacidad: 4, zona: 'Salón Principal', estado: 'Activa' },
    { id: 5, numero: '5', capacidad: 8, zona: 'Zona Terraza / VIP', estado: 'Activa' },
    { id: 6, numero: '6', capacidad: 2, zona: 'Zona Ventana', estado: 'Activa' },
    { id: 7, numero: '7', capacidad: 4, zona: 'Zona Terraza / VIP', estado: 'Activa' },
    { id: 8, numero: '8', capacidad: 4, zona: 'Zona Familiar', estado: 'Activa' }
  ];

  // FUNCIÓN AUXILIAR PARA ELIMINAR DUPLICADOS POR NÚMERO Y LIMPIAR PREFIJOS
  const deduplicarMesas = (lista) => {
    const mapa = new Map();
    (lista || []).forEach(m => {
      let num = String(m.numero).replace(/^Mesa\s*/i, '').trim();
      if (num && !mapa.has(num)) {
        mapa.set(num, { ...m, numero: num });
      }
    });
    return Array.from(mapa.values());
  };

  // ESTADOS PRINCIPALES
  const [localCerrado, setLocalCerrado] = useState(() => {
    return JSON.parse(localStorage.getItem('estado_local_cerrado')) || false;
  });

  const [mesas, setMesas] = useState(() => {
    const guardadas = JSON.parse(localStorage.getItem('mesas_admin_locales'));
    return deduplicarMesas((guardadas && guardadas.length > 0) ? guardadas : mesasBase);
  });

  const [reservas, setReservas] = useState(() => {
    return JSON.parse(localStorage.getItem('reservas_local_cache')) || [];
  });

  // FILTROS Y FORMULARIOS
  const [fechaFiltro, setFechaFiltro] = useState("2026-08-13");
  const [horaFiltro, setHoraFiltro] = useState("12:00");
  const [zonaFiltro, setZonaFiltro] = useState("Todas");

  const [nuevaMesa, setNuevaMesa] = useState({ numero: '', capacidad: 4, zona: 'Salón Principal' });
  const [reservaAdmin, setReservaAdmin] = useState({
    nombre: '',
    dni: '',
    telefono: '',
    email: 'reserva_presencial@cevicheria.com',
    mesa: '1',
    fecha: "2026-08-13",
    hora: '12:00',
    personas: 2
  });

  // CARGAR DATOS Y REFRESCAR (FUSIONA BD Y LOCALSTORAGE PARA NO PERDER MESAS AL RECARGAR)
  const cargarDatos = useCallback(() => {
    // Mesas
    fetch(`${API_URL}/mesas-bd`)
      .then(res => res.ok ? res.json() : null)
      .then(data => {
        const guardadas = JSON.parse(localStorage.getItem('mesas_admin_locales')) || [];

        if (Array.isArray(data) && data.length > 0) {
          const combinadas = deduplicarMesas([...data, ...guardadas]);
          setMesas(combinadas);
          localStorage.setItem('mesas_admin_locales', JSON.stringify(combinadas));
        } else if (guardadas.length > 0) {
          const lista = deduplicarMesas(guardadas);
          setMesas(lista);
          localStorage.setItem('mesas_admin_locales', JSON.stringify(lista));
        } else {
          setMesas(mesasBase);
          localStorage.setItem('mesas_admin_locales', JSON.stringify(mesasBase));
        }
      })
      .catch(() => {
        const guardadas = JSON.parse(localStorage.getItem('mesas_admin_locales'));
        const lista = deduplicarMesas((guardadas && guardadas.length > 0) ? guardadas : mesasBase);
        setMesas(lista);
      });

    // Reservas
    fetch(`${API_URL}/reservas`)
      .then(res => res.ok ? res.json() : null)
      .then(data => {
        if (Array.isArray(data)) {
          const locales = JSON.parse(localStorage.getItem('reservas_local_cache')) || [];
          const mapa = new Map();
          [...data, ...locales].forEach(r => mapa.set(r.id || r.codigo, r));
          const listaF = Array.from(mapa.values());
          setReservas(listaF);
          localStorage.setItem('reservas_local_cache', JSON.stringify(listaF));
        }
      })
      .catch(() => {
        const guardadas = JSON.parse(localStorage.getItem('reservas_local_cache')) || [];
        setReservas(guardadas);
      });
  }, [API_URL]);

  useEffect(() => {
    cargarDatos();
  }, [cargarDatos]);

  // TOGGLE CIERRE LOCAL
  const toggleCierreLocal = async () => {
    const nuevoE = !localCerrado;
    setLocalCerrado(nuevoE);
    localStorage.setItem('estado_local_cerrado', JSON.stringify(nuevoE));

    try {
      await fetch(`${API_URL}/estado-local`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ cerrado: nuevoE })
      });
    } catch (e) {
      console.warn("Estado guardado localmente.");
    }
  };

  // MANTENIMIENTO DE MESA
  const toggleMantenimiento = async (id, numero) => {
    const actualizadas = mesas.map(m => {
      if (m.id === id || String(m.numero) === String(numero)) {
        const nuevoEstado = m.estado === 'Mantenimiento' ? 'Activa' : 'Mantenimiento';
        return { ...m, estado: nuevoEstado };
      }
      return m;
    });

    const listaUnica = deduplicarMesas(actualizadas);
    setMesas(listaUnica);
    localStorage.setItem('mesas_admin_locales', JSON.stringify(listaUnica));

    try {
      await fetch(`${API_URL}/mesas-mantenimiento`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, numero })
      });
    } catch (e) {}
  };

  // LIBERAR RESERVA ANTICIPADAMENTE
  const liberarReserva = async (reservaObj) => {
    if (window.confirm(`¿Confirmar salida del cliente de la Mesa ${reservaObj.mesa}? La mesa quedará LIBRE inmediatamente.`)) {
      const listaActualizada = reservas.map(r => {
        if ((r.id && r.id === reservaObj.id) || (r.codigo && r.codigo === reservaObj.codigo)) {
          return { ...r, estado: 'Completada' };
        }
        return r;
      });

      setReservas(listaActualizada);
      localStorage.setItem('reservas_local_cache', JSON.stringify(listaActualizada));

      try {
        await fetch(`${API_URL}/reservas/liberar`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ id: reservaObj.id, codigo: reservaObj.codigo })
        });
      } catch (e) {}
    }
  };

  // REGISTRAR MESA NUEVA CON VALIDACIÓN ANTI-DUPLICADOS
  const handleAgregarMesa = (e) => {
    e.preventDefault();
    let numLimpio = String(nuevaMesa.numero).replace(/^Mesa\s*/i, '').trim();

    if (!numLimpio) {
      alert("⚠️ Ingresa un número de mesa válido.");
      return;
    }

    // Comprobar si la mesa ya existe
    const existe = mesas.some(m => String(m.numero).trim() === numLimpio);
    if (existe) {
      alert(`⚠️ La Mesa ${numLimpio} ya está registrada en el sistema. Utiliza otro número.`);
      return;
    }

    const mesaObj = {
      id: Date.now(),
      numero: numLimpio,
      capacidad: Number(nuevaMesa.capacidad),
      zona: nuevaMesa.zona,
      estado: 'Activa'
    };

    const listaUnica = deduplicarMesas([...mesas, mesaObj]);
    setMesas(listaUnica);
    localStorage.setItem('mesas_admin_locales', JSON.stringify(listaUnica));
    setNuevaMesa({ numero: '', capacidad: 4, zona: 'Salón Principal' });
    alert(`✅ Mesa ${numLimpio} registrada correctamente.`);
  };

  // ELIMINAR MESA
  const eliminarMesa = (id, numero) => {
    if (window.confirm(`¿Seguro que deseas eliminar la Mesa ${numero}?`)) {
      const listaFiltrada = mesas.filter(m => !(m.id === id || String(m.numero) === String(numero)));
      setMesas(listaFiltrada);
      localStorage.setItem('mesas_admin_locales', JSON.stringify(listaFiltrada));
    }
  };

  // REGISTRAR RESERVA MANUAL DESDE ADMIN (CON VALIDACIÓN ANTI-DUPLICIDAD)
  const handleReservaAdminSubmit = async (e) => {
    e.preventDefault();

    const horaNuevaMs = new Date(`${reservaAdmin.fecha}T${reservaAdmin.hora}:00`).getTime();
    
    const mesaOcupada = reservas.find(r => {
      if (r.estado === 'Completada' || r.estado === 'Cancelada') return false;
      if (String(r.mesa) === String(reservaAdmin.mesa) && String(r.fecha) === String(reservaAdmin.fecha)) {
        const horaExistenteMs = new Date(`${r.fecha}T${r.hora}:00`).getTime();
        const difHoras = Math.abs(horaNuevaMs - horaExistenteMs) / (1000 * 60 * 60);
        return difHoras < 2;
      }
      return false;
    });

    if (mesaOcupada) {
      alert(`⚠️ ¡ATENCIÓN! La Mesa ${reservaAdmin.mesa} ya se encuentra OCUPADA a las ${reservaAdmin.hora} por el cliente "${mesaOcupada.nombre}".`);
      return;
    }

    const nuevaReserva = {
      id: Date.now(),
      ...reservaAdmin,
      codigo: `ADM-${Math.floor(1000 + Math.random() * 9000)}`,
      estado: 'Reservado'
    };

    const listaActualizada = [...reservas, nuevaReserva];
    setReservas(listaActualizada);
    localStorage.setItem('reservas_local_cache', JSON.stringify(listaActualizada));

    try {
      await fetch(`${API_URL}/reservas-segura`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(nuevaReserva)
      });
    } catch (e) {}

    setReservaAdmin(prev => ({ ...prev, nombre: '', dni: '', telefono: '' }));
    alert(`✅ Reserva registrada por Admin en la Mesa ${reservaAdmin.mesa}.`);
  };

  // CÁLCULO DE OCUPACIÓN DE MESAS EN RANGO DE 2 HORAS
  const horaFiltroMs = new Date(`${fechaFiltro}T${horaFiltro}:00`).getTime();
  const mesasFiltradas = mesas.filter(m => zonaFiltro === "Todas" || m.zona === zonaFiltro);

  return (
    <div style={{ padding: '30px', color: '#f8fafc' }}>
      <h2>🪑 Gestión Integral de Salón y Reservas (Vista Administración)</h2>
      <p style={{ color: '#94a3b8', marginBottom: '25px' }}>
        Administra cierres por evento, liberación anticipada de mesas, reservas presenciales y mantenimientos.
      </p>

      {/* BLOQUE DE CIERRE POR EVENTO */}
      <div style={{ background: '#1e293b', padding: '20px', borderRadius: '12px', border: '1px solid #334155', marginBottom: '30px' }}>
        <h3 style={{ margin: '0 0 10px 0', fontSize: '1.1rem' }}>🎉 Cierre Exclusivo por Alquiler / Evento</h3>
        <button
          onClick={toggleCierreLocal}
          style={{
            background: localCerrado ? '#ef4444' : '#22c55e',
            color: '#fff',
            border: 'none',
            padding: '10px 20px',
            borderRadius: '8px',
            fontWeight: 'bold',
            cursor: 'pointer'
          }}
        >
          {localCerrado ? '🔒 CERRADO POR EVENTO (Clic para Abrir)' : '🔓 LOCAL ABIERTO (Clic para Cerrar)'}
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '25px', marginBottom: '35px' }}>
        {/* FORMULARIO 1: REGISTRAR RESERVA PRESENCIAL DESDE ADMIN */}
        <div style={{ background: '#1e293b', padding: '20px', borderRadius: '12px', border: '1px solid #334155' }}>
          <h3 style={{ margin: '0 0 15px 0', color: '#e65c2b', fontSize: '1.05rem' }}>📞 Registrar Reserva Directa (Presencial / Teléfono)</h3>
          <form onSubmit={handleReservaAdminSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <input type="text" placeholder="Nombre del Comensal" value={reservaAdmin.nombre} onChange={e => setReservaAdmin({ ...reservaAdmin, nombre: e.target.value })} required style={{ padding: '8px', borderRadius: '6px', border: '1px solid #475569', background: '#0f172a', color: '#fff' }} />
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
              <input type="text" placeholder="DNI / CE" value={reservaAdmin.dni} onChange={e => setReservaAdmin({ ...reservaAdmin, dni: e.target.value })} required style={{ padding: '8px', borderRadius: '6px', border: '1px solid #475569', background: '#0f172a', color: '#fff' }} />
              <input type="tel" placeholder="Teléfono" value={reservaAdmin.telefono} onChange={e => setReservaAdmin({ ...reservaAdmin, telefono: e.target.value })} required style={{ padding: '8px', borderRadius: '6px', border: '1px solid #475569', background: '#0f172a', color: '#fff' }} />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '10px' }}>
              <div>
                <label style={{ fontSize: '0.75rem', color: '#94a3b8' }}>Mesa:</label>
                <select 
                  value={reservaAdmin.mesa} 
                  onChange={e => setReservaAdmin({ ...reservaAdmin, mesa: e.target.value })} 
                  style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #475569', background: '#0f172a', color: '#fff' }}
                >
                  {mesas.map(m => {
                    const estaOcupada = reservas.some(r => {
                      if (r.estado === 'Completada' || r.estado === 'Cancelada') return false;
                      if (String(r.mesa) === String(m.numero) && String(r.fecha) === String(reservaAdmin.fecha)) {
                        const h1 = new Date(`${r.fecha}T${r.hora}:00`).getTime();
                        const h2 = new Date(`${reservaAdmin.fecha}T${reservaAdmin.hora}:00`).getTime();
                        return Math.abs(h1 - h2) / (1000 * 60 * 60) < 2;
                      }
                      return false;
                    });

                    return (
                      <option key={m.id || m.numero} value={m.numero} disabled={estaOcupada}>
                        Mesa {m.numero} ({m.capacidad}p) {estaOcupada ? '⛔ [OCUPADA]' : ''}
                      </option>
                    );
                  })}
                </select>
              </div>
              <div>
                <label style={{ fontSize: '0.75rem', color: '#94a3b8' }}>Fecha:</label>
                <input type="date" value={reservaAdmin.fecha} onChange={e => setReservaAdmin({ ...reservaAdmin, fecha: e.target.value })} style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #475569', background: '#0f172a', color: '#fff' }} />
              </div>
              <div>
                <label style={{ fontSize: '0.75rem', color: '#94a3b8' }}>Hora:</label>
                <select value={reservaAdmin.hora} onChange={e => setReservaAdmin({ ...reservaAdmin, hora: e.target.value })} style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #475569', background: '#0f172a', color: '#fff' }}>
                  {['10:00','11:00','12:00','13:00','14:00','15:00','16:00','17:00','18:00'].map(h => <option key={h} value={h}>{h}</option>)}
                </select>
              </div>
            </div>
            <button type="submit" style={{ background: '#e65c2b', color: '#fff', border: 'none', padding: '10px', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer', marginTop: '5px' }}>
              📌 Confirmar Reserva Presencial
            </button>
          </form>
        </div>

        {/* FORMULARIO 2: REGISTRAR NUEVA MESA AL SALÓN */}
        <div style={{ background: '#1e293b', padding: '20px', borderRadius: '12px', border: '1px solid #334155' }}>
          <h3 style={{ margin: '0 0 15px 0', color: '#38bdf8', fontSize: '1.05rem' }}>➕ Registrar Nueva Mesa al Salón</h3>
          <form onSubmit={handleAgregarMesa} style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <input type="text" placeholder="Número de Mesa (Ej: 9 o T1)" value={nuevaMesa.numero} onChange={e => setNuevaMesa({ ...nuevaMesa, numero: e.target.value })} required style={{ padding: '8px', borderRadius: '6px', border: '1px solid #475569', background: '#0f172a', color: '#fff' }} />
            <input type="number" min="1" max="20" placeholder="Capacidad (Personas)" value={nuevaMesa.capacidad} onChange={e => setNuevaMesa({ ...nuevaMesa, capacidad: e.target.value })} required style={{ padding: '8px', borderRadius: '6px', border: '1px solid #475569', background: '#0f172a', color: '#fff' }} />
            <select value={nuevaMesa.zona} onChange={e => setNuevaMesa({ ...nuevaMesa, zona: e.target.value })} style={{ padding: '8px', borderRadius: '6px', border: '1px solid #475569', background: '#0f172a', color: '#fff' }}>
              <option value="Salón Principal">Salón Principal</option>
              <option value="Zona Ventana">Zona Ventana</option>
              <option value="Zona Familiar">Zona Familiar</option>
              <option value="Zona Terraza / VIP">Zona Terraza / VIP</option>
            </select>
            <button type="submit" style={{ background: '#0284c7', color: '#fff', border: 'none', padding: '10px', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer', marginTop: '5px' }}>
              💾 Guardar Mesa
            </button>
          </form>
        </div>
      </div>

      {/* PLANO DE SALÓN CON ACCIÓN DE LIBERAR MESA Y MANTENIMIENTO */}
      <div style={{ background: '#1e293b', padding: '25px', borderRadius: '12px', border: '1px solid #334155' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '15px' }}>
          <h3 style={{ margin: 0, fontSize: '1.1rem' }}>📍 Plano interactivo del Salón ({mesasFiltradas.length} Mesas)</h3>

          {/* FILTROS DE VISTA */}
          <div style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' }}>
            <span style={{ fontSize: '0.8rem', color: '#94a3b8' }}>Zona:</span>
            <select value={zonaFiltro} onChange={e => setZonaFiltro(e.target.value)} style={{ padding: '6px', borderRadius: '6px', border: '1px solid #475569', background: '#0f172a', color: '#fff', fontSize: '0.85rem' }}>
              <option value="Todas">Todas las Zonas</option>
              <option value="Salón Principal">Salón Principal</option>
              <option value="Zona Ventana">Zona Ventana</option>
              <option value="Zona Familiar">Zona Familiar</option>
              <option value="Zona Terraza / VIP">Zona Terraza / VIP</option>
            </select>

            <span style={{ fontSize: '0.8rem', color: '#94a3b8' }}>Fecha:</span>
            <input type="date" value={fechaFiltro} onChange={e => setFechaFiltro(e.target.value)} style={{ padding: '6px', borderRadius: '6px', border: '1px solid #475569', background: '#0f172a', color: '#fff', fontSize: '0.85rem' }} />

            <span style={{ fontSize: '0.8rem', color: '#94a3b8' }}>Hora:</span>
            <select value={horaFiltro} onChange={e => setHoraFiltro(e.target.value)} style={{ padding: '6px', borderRadius: '6px', border: '1px solid #475569', background: '#0f172a', color: '#fff', fontSize: '0.85rem' }}>
              {['10:00','11:00','12:00','13:00','14:00','15:00','16:00','17:00','18:00'].map(h => <option key={h} value={h}>{h}</option>)}
            </select>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(230px, 1fr))', gap: '20px' }}>
          {mesasFiltradas.map((m) => {
            const esMantenimiento = m.estado === 'Mantenimiento';

            const reservaActiva = reservas.find(r => {
              if (r.estado === 'Completada' || r.estado === 'Cancelada') return false;
              if (String(r.mesa) === String(m.numero) && String(r.fecha) === String(fechaFiltro)) {
                const horaR = new Date(`${r.fecha}T${r.hora}:00`).getTime();
                const dif = Math.abs(horaFiltroMs - horaR) / (1000 * 60 * 60);
                return dif < 2;
              }
              return false;
            });

            return (
              <div
                key={m.id || m.numero}
                style={{
                  background: esMantenimiento ? '#334155' : (reservaActiva ? '#450a0a' : '#0f172a'),
                  border: esMantenimiento ? '2px solid #64748b' : (reservaActiva ? '2px solid #ef4444' : '1px solid #22c55e'),
                  borderRadius: '12px',
                  padding: '18px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '10px'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '1.2rem', fontWeight: 'bold', color: '#fff' }}>Mesa {m.numero}</span>
                  <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                    <span style={{
                      fontSize: '0.72rem',
                      padding: '3px 8px',
                      borderRadius: '4px',
                      background: esMantenimiento ? '#64748b' : (reservaActiva ? '#ef4444' : '#22c55e'),
                      color: '#fff',
                      fontWeight: 'bold'
                    }}>
                      {esMantenimiento ? 'MANTENIMIENTO' : (reservaActiva ? 'OCUPADA' : 'DISPONIBLE')}
                    </span>
                    <button
                      onClick={() => eliminarMesa(m.id, m.numero)}
                      title="Eliminar Mesa"
                      style={{ background: '#ef4444', color: '#fff', border: 'none', padding: '3px 7px', borderRadius: '4px', cursor: 'pointer', fontSize: '0.75rem' }}
                    >
                      🗑️
                    </button>
                  </div>
                </div>

                <div style={{ fontSize: '0.82rem', color: '#94a3b8' }}>
                  <div>👥 Capacidad: <strong>{m.capacidad} personas</strong></div>
                  <div>📍 Zona: <strong>{m.zona}</strong></div>
                </div>

                {/* DETALLE DE RESERVA SI ESTÁ OCUPADA */}
                {reservaActiva && (
                  <div style={{ background: '#7f1d1d', padding: '10px', borderRadius: '8px', color: '#fecaca', fontSize: '0.78rem' }}>
                    <div><strong>Cliente:</strong> {reservaActiva.nombre}</div>
                    <div><strong>Hora:</strong> {reservaActiva.hora}</div>
                    <div><strong>Pers:</strong> {reservaActiva.personas} p.</div>
                    
                    <button
                      onClick={() => liberarReserva(reservaActiva)}
                      style={{
                        width: '100%',
                        marginTop: '8px',
                        background: '#22c55e',
                        color: '#fff',
                        border: 'none',
                        padding: '6px',
                        borderRadius: '6px',
                        fontWeight: 'bold',
                        fontSize: '0.75rem',
                        cursor: 'pointer'
                      }}
                    >
                      🟢 Liberar Mesa (Salida de Cliente)
                    </button>
                  </div>
                )}

                {/* BOTÓN DE MANTENIMIENTO */}
                {!reservaActiva && (
                  <button
                    onClick={() => toggleMantenimiento(m.id, m.numero)}
                    style={{
                      marginTop: 'auto',
                      background: esMantenimiento ? '#22c55e' : '#f59e0b',
                      color: '#fff',
                      border: 'none',
                      padding: '8px',
                      borderRadius: '6px',
                      fontWeight: 'bold',
                      fontSize: '0.78rem',
                      cursor: 'pointer'
                    }}
                  >
                    {esMantenimiento ? '✅ Habilitar Mesa' : '🛠️ Poner en Mantenimiento'}
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default MesasAdmin;