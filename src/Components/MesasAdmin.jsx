import React, { useState, useEffect, useCallback } from 'react';

const MesasAdmin = () => {
  const API_URL = process.env.REACT_APP_API_URL || 'http://127.0.0.1:8000/api';

  const [localCerrado, setLocalCerrado] = useState(false);
  const [nuevaMesa, setNuevaMesa] = useState({ numero: '', capacidad: '4', zona: 'Salón Principal' });
  const [mensaje, setMensaje] = useState('');

  const [fechaConsulta, setFechaConsulta] = useState(new Date().toISOString().split('T')[0]);
  const [horaConsulta, setHoraConsulta] = useState('12:00');
  const [zonaFiltro, setZonaFiltro] = useState('Todas');
  const [mesas, setMesas] = useState([]);
  const [reservasBD, setReservasBD] = useState([]);

  // Consultar cierre del restaurante
  const consultarEstadoLocal = useCallback(() => {
    fetch(`${API_URL}/estado-local`)
      .then(res => res.json())
      .then(data => setLocalCerrado(data.cerrado))
      .catch(() => setLocalCerrado(false));
  }, [API_URL]);

  // Cargar mesas desde MySQL (API Laravel)
  const consultarMesas = useCallback(() => {
    fetch(`${API_URL}/mesas-bd`)
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data) && data.length > 0) {
          setMesas(data);
          localStorage.setItem('mesas_admin_locales', JSON.stringify(data));
        } else {
          const guardadas = JSON.parse(localStorage.getItem('mesas_admin_locales')) || [];
          setMesas(guardadas);
        }
      })
      .catch(() => {
        const guardadas = JSON.parse(localStorage.getItem('mesas_admin_locales')) || [];
        setMesas(guardadas);
      });
  }, [API_URL]);

  // Consultar reservas desde MySQL
  const consultarReservas = useCallback(() => {
    fetch(`${API_URL}/reservas`)
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) setReservasBD(data);
      })
      .catch(() => console.log("Error al consultar reservas"));
  }, [API_URL]);

  useEffect(() => {
    consultarEstadoLocal();
    consultarMesas();
    consultarReservas();
  }, [consultarEstadoLocal, consultarMesas, consultarReservas]);

  // ALTERNAR CIERRE POR EVENTO
  const toggleCierreLocal = async () => {
    const estadoFuturo = !localCerrado;
    try {
      await fetch(`${API_URL}/toggle-cierre-local`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ cerrado: estadoFuturo })
      });
    } catch (err) {}
    setLocalCerrado(estadoFuturo);
    setMensaje(estadoFuturo ? '🔒 Local cerrado para eventos privados.' : '🔓 Local abierto al público general.');
    setTimeout(() => setMensaje(''), 4000);
  };

  // CREAR MESA EN MYSQL
  const handleCrearMesa = async (e) => {
    e.preventDefault();
    const numeroLimpio = nuevaMesa.numero.trim().toUpperCase();

    const existeDuplicada = mesas.some(
      m => String(m.numero).trim().toUpperCase() === numeroLimpio
    );

    if (existeDuplicada) {
      alert(`⚠️ La mesa "${numeroLimpio}" ya existe en el salón.`);
      return;
    }

    try {
      const res = await fetch(`${API_URL}/mesas-bd`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          numero: numeroLimpio,
          capacidad: nuevaMesa.capacidad,
          zona: nuevaMesa.zona
        })
      });

      const data = await res.json();
      if (!res.ok) {
        alert(data.error || "No se pudo guardar la mesa.");
        return;
      }

      const listaActualizada = [...mesas, data];
      setMesas(listaActualizada);
      localStorage.setItem('mesas_admin_locales', JSON.stringify(listaActualizada));

      setMensaje(`✅ Mesa ${numeroLimpio} guardada con éxito en la BD.`);
      setNuevaMesa({ numero: '', capacidad: '4', zona: 'Salón Principal' });
      setTimeout(() => setMensaje(''), 4000);

    } catch (err) {
      alert("Error al conectar con la base de datos.");
    }
  };

  // CAMBIAR ESTADO DE MANTENIMIENTO EN MYSQL
  const toggleMantenimientoMesa = async (id, numero, estadoActual) => {
    const nuevoEstado = estadoActual === 'Activa' ? 'Mantenimiento' : 'Activa';

    const listaActualizada = mesas.map(m => {
      if (m.id === id || m.numero === numero) {
        return { ...m, estado: nuevoEstado };
      }
      return m;
    });

    setMesas(listaActualizada);
    localStorage.setItem('mesas_admin_locales', JSON.stringify(listaActualizada));

    try {
      await fetch(`${API_URL}/mesas-bd/toggle-mantenimiento`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, numero, estado: nuevoEstado })
      });
    } catch (err) {
      console.log("Error al sincronizar mantenimiento con MySQL");
    }
  };

  // LIBERAR RESERVA ANTICIPADAMENTE
  const liberarReservaAdmin = async (reservaObj) => {
    if (!reservaObj) return;

    if (!window.confirm(`¿Confirmas la liberación anticipada de la Mesa ${reservaObj.mesa}?`)) {
      return;
    }

    setReservasBD(prev => prev.filter(r => r.id !== reservaObj.id && r.codigo !== reservaObj.codigo));

    try {
      await fetch(`${API_URL}/reservas/liberar`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: reservaObj.id, codigo: reservaObj.codigo })
      });
      setMensaje(`🔓 Mesa ${reservaObj.mesa} liberada con éxito.`);
      setTimeout(() => setMensaje(''), 4000);
      consultarReservas();
    } catch (err) {
      alert("Error al liberar la mesa en la base de datos.");
    }
  };

  // CRUCE DE OCUPACIÓN
  const horaSelMs = new Date(`${fechaConsulta}T${horaConsulta}:00`).getTime();

  const mesasConEstadoCalculado = mesas.map(m => {
    const reservaActiva = reservasBD.find(r => {
      if (r.estado === 'Completada' || r.estado === 'Cancelada') return false;
      if (String(r.mesa) === String(m.numero) && String(r.fecha) === String(fechaConsulta)) {
        const horaReservaMs = new Date(`${r.fecha}T${r.hora}:00`).getTime();
        const difHoras = Math.abs(horaSelMs - horaReservaMs) / (1000 * 60 * 60);
        return difHoras < 2;
      }
      return false;
    });

    return {
      ...m,
      ocupada: Boolean(reservaActiva),
      reservaData: reservaActiva || null
    };
  });

  const mesasFiltradas = zonaFiltro === 'Todas' 
    ? mesasConEstadoCalculado 
    : mesasConEstadoCalculado.filter(m => m.zona === zonaFiltro);

  return (
    <div style={{ color: '#fff', padding: '10px' }}>
      <div style={{ marginBottom: '25px' }}>
        <h2>🪑 Gestión de Salón y Eventos Especiales (Persistencia en MySQL)</h2>
        <p style={{ color: '#94a3b8' }}>Las mesas y sus estados de mantenimiento quedan guardados permanentemente en la base de datos.</p>
      </div>

      {mensaje && (
        <div style={{ background: '#334155', color: '#f59e0b', padding: '12px 20px', borderRadius: '8px', fontWeight: 'bold', marginBottom: '20px' }}>
          {mensaje}
        </div>
      )}

      {/* BLOQUE 1: CIERRE POR EVENTO */}
      <div style={{ background: '#1e293b', padding: '25px', borderRadius: '12px', border: '1px solid #334155', marginBottom: '30px' }}>
        <h3 style={{ margin: '0 0 10px 0' }}>🎉 Cierre Exclusivo por Alquiler / Evento</h3>
        <p style={{ color: '#94a3b8', fontSize: '0.9rem', marginBottom: '15px' }}>
          Bloquea temporalmente el sistema de reservas online cuando el local sea alquilado por completo.
        </p>
        <button 
          onClick={toggleCierreLocal}
          style={{
            background: localCerrado ? '#ef4444' : '#22c55e',
            color: '#fff',
            padding: '12px 24px',
            border: 'none',
            borderRadius: '8px',
            fontWeight: 'bold',
            cursor: 'pointer',
            fontSize: '0.95rem'
          }}
        >
          {localCerrado ? '🔒 CERRADO POR EVENTO (Clic para Abrir)' : '🔓 LOCAL ABIERTO AL PÚBLICO (Clic para Cerrar)'}
        </button>
      </div>

      {/* BLOQUE 2: AGREGAR NUEVA MESA */}
      <div style={{ background: '#1e293b', padding: '25px', borderRadius: '12px', border: '1px solid #334155', marginBottom: '30px' }}>
        <h3 style={{ margin: '0 0 15px 0', color: '#f59e0b' }}>➕ Registrar Nueva Mesa al Salón</h3>
        <form onSubmit={handleCrearMesa} style={{ display: 'flex', flexWrap: 'wrap', gap: '15px', alignItems: 'center' }}>
          <div>
            <label style={{ display: 'block', fontSize: '0.8rem', color: '#94a3b8', marginBottom: '4px' }}>Número de Mesa</label>
            <input 
              type="text" 
              placeholder="Ej: 09 o T1" 
              value={nuevaMesa.numero} 
              onChange={(e) => setNuevaMesa({ ...nuevaMesa, numero: e.target.value })}
              required 
              style={{ padding: '9px 12px', borderRadius: '6px', border: '1px solid #475569', background: '#0f172a', color: '#fff', width: '130px' }}
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.8rem', color: '#94a3b8', marginBottom: '4px' }}>Capacidad (Personas)</label>
            <input 
              type="number" 
              min="1"
              max="20"
              placeholder="4" 
              value={nuevaMesa.capacidad} 
              onChange={(e) => setNuevaMesa({ ...nuevaMesa, capacidad: e.target.value })}
              required 
              style={{ padding: '9px 12px', borderRadius: '6px', border: '1px solid #475569', background: '#0f172a', color: '#fff', width: '120px' }}
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.8rem', color: '#94a3b8', marginBottom: '4px' }}>Zona Asignada</label>
            <select
              value={nuevaMesa.zona}
              onChange={(e) => setNuevaMesa({ ...nuevaMesa, zona: e.target.value })}
              style={{ padding: '9px 12px', borderRadius: '6px', border: '1px solid #475569', background: '#0f172a', color: '#fff' }}
            >
              <option value="Salón Principal">Salón Principal</option>
              <option value="Zona Ventana">Zona Ventana</option>
              <option value="Zona Terraza / VIP">Zona Terraza / VIP</option>
              <option value="Zona Familiar">Zona Familiar</option>
            </select>
          </div>

          <button 
            type="submit" 
            style={{ 
              background: '#e65c2b', 
              color: '#fff', 
              border: 'none', 
              padding: '10px 24px', 
              borderRadius: '6px', 
              fontWeight: 'bold', 
              cursor: 'pointer',
              marginTop: '18px'
            }}
          >
            Guardar Mesa
          </button>
        </form>
      </div>

      {/* BLOQUE 3: PLANO DEL SALÓN */}
      <div style={{ background: '#1e293b', padding: '25px', borderRadius: '12px', border: '1px solid #334155' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '15px', marginBottom: '20px' }}>
          <h3 style={{ margin: 0 }}>📍 Plano del Salón (Visualización a las {horaConsulta} del {fechaConsulta})</h3>
          
          <div style={{ display: 'flex', gap: '12px', alignItems: 'center', flexWrap: 'wrap' }}>
            <div>
              <span style={{ fontSize: '0.85rem', color: '#94a3b8', marginRight: '6px' }}>Zona:</span>
              <select
                value={zonaFiltro}
                onChange={(e) => setZonaFiltro(e.target.value)}
                style={{ padding: '8px 10px', borderRadius: '6px', border: '1px solid #475569', background: '#0f172a', color: '#f59e0b', fontWeight: 'bold' }}
              >
                <option value="Todas">📍 Todas ({mesas.length})</option>
                <option value="Salón Principal">Salón Principal</option>
                <option value="Zona Ventana">Zona Ventana</option>
                <option value="Zona Terraza / VIP">Zona Terraza / VIP</option>
                <option value="Zona Familiar">Zona Familiar</option>
              </select>
            </div>

            <div>
              <span style={{ fontSize: '0.85rem', color: '#94a3b8', marginRight: '6px' }}>Fecha:</span>
              <input 
                type="date" 
                value={fechaConsulta} 
                onChange={(e) => setFechaConsulta(e.target.value)}
                style={{ padding: '8px 10px', borderRadius: '6px', border: '1px solid #475569', background: '#0f172a', color: '#fff' }}
              />
            </div>

            <div>
              <span style={{ fontSize: '0.85rem', color: '#94a3b8', marginRight: '6px' }}>Hora:</span>
              <select
                value={horaConsulta}
                onChange={(e) => setHoraConsulta(e.target.value)}
                style={{ padding: '8px 10px', borderRadius: '6px', border: '1px solid #475569', background: '#0f172a', color: '#fff', fontWeight: 'bold' }}
              >
                <option value="10:00">10:00 AM</option>
                <option value="11:00">11:00 AM</option>
                <option value="12:00">12:00 PM</option>
                <option value="13:00">01:00 PM</option>
                <option value="14:00">02:00 PM</option>
                <option value="15:00">03:00 PM</option>
                <option value="16:00">04:00 PM</option>
                <option value="17:00">05:00 PM</option>
                <option value="18:00">06:00 PM</option>
              </select>
            </div>
          </div>
        </div>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))',
          gap: '15px'
        }}>
          {mesasFiltradas.length === 0 ? (
            <p style={{ color: '#94a3b8', gridColumn: '1/-1', textAlign: 'center', padding: '20px' }}>No hay mesas registradas para la zona "{zonaFiltro}".</p>
          ) : (
            mesasFiltradas.map((m) => {
              const esMantenimiento = m.estado === 'Mantenimiento';
              const colorBg = esMantenimiento ? '#64748b' : (m.ocupada ? '#ef4444' : '#22c55e');

              return (
                <div 
                  key={m.id || m.numero}
                  style={{
                    background: colorBg,
                    padding: '15px',
                    borderRadius: '10px',
                    textAlign: 'center',
                    boxShadow: '0 4px 10px rgba(0,0,0,0.2)',
                    display: 'flex',
                    flexDirection: 'column',
                    justify: 'space-between'
                  }}
                >
                  <div>
                    <div style={{ fontSize: '1.2rem', fontWeight: 'bold' }}>Mesa {m.numero}</div>
                    <div style={{ fontSize: '0.8rem', marginTop: '2px' }}>Cap: {m.capacidad} pers</div>
                    <div style={{ fontSize: '0.75rem', fontStyle: 'italic', opacity: 0.9 }}>{m.zona}</div>
                    
                    <div style={{ fontSize: '0.75rem', fontWeight: 'bold', marginTop: '6px', background: 'rgba(0,0,0,0.25)', padding: '4px 6px', borderRadius: '4px' }}>
                      {esMantenimiento ? '🛠️ MANTENIMIENTO' : (m.ocupada ? `🔴 OCUPADA (${m.reservaData?.nombre || 'Cliente'})` : '🟢 DISPONIBLE')}
                    </div>
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginTop: '12px' }}>
                    {m.ocupada && !esMantenimiento && (
                      <button
                        type="button"
                        onClick={() => liberarReservaAdmin(m.reservaData)}
                        style={{
                          background: '#0f172a',
                          color: '#22c55e',
                          border: '1px solid #22c55e',
                          padding: '6px',
                          borderRadius: '6px',
                          fontSize: '0.75rem',
                          fontWeight: 'bold',
                          cursor: 'pointer'
                        }}
                      >
                        🔓 Liberar Mesa (Salida)
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => toggleMantenimientoMesa(m.id, m.numero, m.estado)}
                      style={{
                        background: esMantenimiento ? '#e65c2b' : 'rgba(0,0,0,0.4)',
                        color: '#fff',
                        border: 'none',
                        padding: '6px',
                        borderRadius: '6px',
                        fontSize: '0.75rem',
                        fontWeight: 'bold',
                        cursor: 'pointer'
                      }}
                    >
                      {esMantenimiento ? 'Habilitar Mesa' : 'Poner en Mantenimiento'}
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};

export default MesasAdmin;