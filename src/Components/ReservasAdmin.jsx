import React, { useState, useEffect, useCallback } from 'react';

const ReservasAdmin = () => {
  const API_URL = process.env.REACT_APP_API_URL || 'http://127.0.0.1:8000/api';
  const [reservas, setReservas] = useState([]);

  // Carga defensiva con validación de respuesta HTTP
  const cargarReservas = useCallback(() => {
    fetch(`${API_URL}/reservas`)
      .then((res) => {
        if (!res.ok) throw new Error("Error HTTP en servidor");
        return res.json();
      })
      .then((data) => {
        if (Array.isArray(data)) {
          setReservas(data);
        }
      })
      .catch((err) => console.log("Manteniendo reservaciones actuales o locales"));
  }, [API_URL]);

  // Se ejecuta al montar + sincroniza al volver a enfocar la ventana
  useEffect(() => {
    cargarReservas();

    const handleFocus = () => cargarReservas();
    window.addEventListener('focus', handleFocus);

    return () => {
      window.removeEventListener('focus', handleFocus);
    };
  }, [cargarReservas]);

  // Calcular afluencia por horarios dinámicamente
  const res12 = reservas.filter(r => String(r.hora).includes('12')).length;
  const res13 = reservas.filter(r => String(r.hora).includes('13')).length;
  const res14 = reservas.filter(r => String(r.hora).includes('14')).length;

  return (
    <>
      <div className="admin-title-section">
        <h2>Reporte de Reservaciones</h2>
        <p>Control de colisiones de horarios en tiempo real.</p>
      </div>
      
      {/* Gráfico de Afluencia Dinámico */}
      <div className="tabla-dark-container" style={{ marginBottom: '20px' }}>
        <h3>Afluencia por Horarios Críticos (Reservas Reales)</h3>
        <div className="grafico-barras-css">
          <div className="barra-item">
            <div className="barra" style={{ height: `${Math.max(res12 * 20, 15)}%` }}>
              <span>{res12} Res</span>
            </div>
            <label>12:00 PM</label>
          </div>
          <div className="barra-item">
            <div className="barra alta" style={{ height: `${Math.max(res13 * 20, 15)}%` }}>
              <span>{res13} Res</span>
            </div>
            <label>01:00 PM</label>
          </div>
          <div className="barra-item">
            <div className="barra alta" style={{ height: `${Math.max(res14 * 20, 15)}%` }}>
              <span>{res14} Res</span>
            </div>
            <label>02:00 PM</label>
          </div>
        </div>
      </div>

      {/* Tabla Dinámica de Reservas */}
      <div className="tabla-dark-container">
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>CLIENTE</th>
              <th>DNI</th>
              <th>MESA</th>
              <th>HORA</th>
              <th>FECHA</th>
              <th>ESTADO</th>
            </tr>
          </thead>
          <tbody>
            {reservas.length === 0 ? (
              <tr><td colSpan="7" style={{ textAlign: 'center' }}>No hay reservas registradas en MySQL.</td></tr>
            ) : (
              reservas.map((res, idx) => (
                <tr key={res.id || `reserva-admin-${idx}`}>
                  <td>#{res.id || 'N/A'}</td>
                  <td className="texto-blanco-fijo">{res.nombre}</td>
                  <td>{res.dni || '---'}</td>
                  <td>Mesa {res.mesa}</td>
                  <td>{res.hora}</td>
                  <td>{res.fecha}</td>
                  <td><span className="status-badge-figma confirmada">Confirmada</span></td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </>
  );
};

export default ReservasAdmin;