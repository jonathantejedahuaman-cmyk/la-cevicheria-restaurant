import React, { useState, useEffect, useCallback } from 'react';

const VentasAdmin = () => {
  const API_URL = process.env.REACT_APP_API_URL || 'http://127.0.0.1:8000/api';

  // Estado para el filtro de rango: 'diario' | 'semanal' | 'mensual'
  const [filtroRango, setFiltroRango] = useState('diario');
  const [pedidos, setPedidos] = useState([]);

  // Función para filtrar los pedidos locales según el rango seleccionado
  const filtrarPedidosLocales = useCallback((listaLocales, filtro) => {
    const hoy = new Date();
    
    return listaLocales.filter((p) => {
      if (!p.fecha) return true; // Si no tiene fecha, lo consideramos actual
      const fechaPedido = new Date(p.fecha + 'T00:00:00');

      if (filtro === 'diario') {
        return fechaPedido.toDateString() === hoy.toDateString();
      }

      if (filtro === 'semanal') {
        const inicioSemana = new Date(hoy);
        inicioSemana.setDate(hoy.getDate() - hoy.getDay()); // Domingo o Lunes según configuración
        return fechaPedido >= inicioSemana;
      }

      if (filtro === 'mensual') {
        return (
          fechaPedido.getMonth() === hoy.getMonth() &&
          fechaPedido.getFullYear() === hoy.getFullYear()
        );
      }

      return true;
    });
  }, []);

  // Consulto la API de Laravel pasando el filtro y aplico la misma lógica a los datos locales
  const cargarVentas = useCallback(() => {
    const pedidosLocales = JSON.parse(localStorage.getItem('pedidos_simulados') || '[]');
    const localesFiltrados = filtrarPedidosLocales(pedidosLocales, filtroRango);

    fetch(`${API_URL}/pedidos?filtro=${filtroRango}`)
      .then((res) => {
        if (!res.ok) throw new Error("Respuesta de red no ok");
        return res.json();
      })
      .then((data) => {
        if (Array.isArray(data)) {
          // Fusiono las transacciones de la BD y las de simulación local
          setPedidos([...data, ...localesFiltrados]);
        } else {
          setPedidos(localesFiltrados);
        }
      })
      .catch(() => setPedidos(localesFiltrados));
  }, [API_URL, filtroRango, filtrarPedidosLocales]);

  // Se ejecuta al cambiar de filtro + sincronización al recuperar el foco de la ventana
  useEffect(() => {
    cargarVentas();

    const handleFocus = () => cargarVentas();
    window.addEventListener('focus', handleFocus);

    return () => {
      window.removeEventListener('focus', handleFocus);
    };
  }, [cargarVentas]);

  // Cálculos de métodos de pago sobre los registros filtrados
  const yapePlin = pedidos.filter(
    (p) => p.metodo_pago === 'yape' || p.metodo_pago === 'plin'
  ).length;

  const tarjeta = pedidos.filter(
    (p) => p.metodo_pago === 'tarjeta'
  ).length;

  const efectivo = pedidos.filter(
    (p) => p.metodo_pago === 'efectivo' || !p.metodo_pago
  ).length;

  const totalRecaudado = pedidos.reduce(
    (acc, p) => acc + parseFloat(p.total || 0),
    0
  );

  return (
    <>
      <div className="admin-title-section" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '15px' }}>
        <div>
          <h2>Reporte de Ventas y Métodos de Pago</h2>
          <p>Distribución de ingresos por canales digitales, tarjetas y efectivo.</p>
        </div>

        {/* BOTONES DE FILTRADO TEMPORAL */}
        <div style={{ display: 'flex', gap: '10px' }}>
          <button
            onClick={() => setFiltroRango('diario')}
            style={{
              background: filtroRango === 'diario' ? '#e65c2b' : '#1e293b',
              color: '#fff',
              border: '1px solid #e65c2b',
              padding: '8px 16px',
              borderRadius: '8px',
              fontWeight: 'bold',
              cursor: 'pointer',
              transition: '0.3s'
            }}
          >
            📅 Hoy (Diario)
          </button>

          <button
            onClick={() => setFiltroRango('semanal')}
            style={{
              background: filtroRango === 'semanal' ? '#e65c2b' : '#1e293b',
              color: '#fff',
              border: '1px solid #e65c2b',
              padding: '8px 16px',
              borderRadius: '8px',
              fontWeight: 'bold',
              cursor: 'pointer',
              transition: '0.3s'
            }}
          >
            📆 Esta Semana
          </button>

          <button
            onClick={() => setFiltroRango('mensual')}
            style={{
              background: filtroRango === 'mensual' ? '#e65c2b' : '#1e293b',
              color: '#fff',
              border: '1px solid #e65c2b',
              padding: '8px 16px',
              borderRadius: '8px',
              fontWeight: 'bold',
              cursor: 'pointer',
              transition: '0.3s'
            }}
          >
            🗓 Este Mes
          </button>
        </div>
      </div>

      {/* Tarjetas resumen de métricas */}
      <div className="reportes-grid-dark">
        <div className="card-reporte-dark">
          <h4>📱 Yape / Plin</h4>
          <div className="cifra-dark text-orange">{yapePlin} pedidos</div>
          <span className="detalle-dark green">Canal digital de preferencia</span>
        </div>

        <div className="card-reporte-dark">
          <h4>💳 Tarjeta Débito/Crédito</h4>
          <div className="cifra-dark">{tarjeta} pedidos</div>
          <span className="detalle-dark orange">Procesado POS</span>
        </div>

        <div className="card-reporte-dark">
          <h4>💵 Efectivo Contraentrega</h4>
          <div className="cifra-dark">{efectivo} pedidos</div>
          <span className="detalle-dark white">Pago en caja/delivery</span>
        </div>

        <div className="card-reporte-dark consolidado">
          <h4>💰 Total Facturado ({filtroRango.toUpperCase()})</h4>
          <div className="cifra-dark text-orange">S/. {totalRecaudado}.00</div>
        </div>
      </div>

      {/* Historial de transacciones */}
      <div className="tabla-dark-container">
        <h3>Historial Transaccional ({filtroRango === 'diario' ? 'Hoy' : filtroRango === 'semanal' ? 'Semanal' : 'Mensual'})</h3>
        <table>
          <thead>
            <tr>
              <th>ID ORDEN</th>
              <th>CLIENTE</th>
              <th>MÉTODO DE PAGO</th>
              <th>DIRECCIÓN</th>
              <th>FECHA</th>
              <th>TOTAL</th>
            </tr>
          </thead>
          <tbody>
            {pedidos.length === 0 ? (
              <tr>
                <td colSpan="6" style={{ textAlign: 'center', padding: '20px' }}>
                  No hay transacciones registradas para el período seleccionado ({filtroRango}).
                </td>
              </tr>
            ) : (
              pedidos.map((p, idx) => (
                <tr key={p.id || `pedido-${idx}`}>
                  <td>#{p.id || `DEL-${idx + 100}`}</td>
                  <td className="texto-blanco-fijo">{p.cliente || 'Comensal General'}</td>
                  <td>
                    <span className="status-badge-figma confirmada" style={{ textTransform: 'uppercase' }}>
                      {p.metodo_pago || 'Efectivo'}
                    </span>
                  </td>
                  <td>{p.direccion || 'Entrega en Salón'}</td>
                  <td style={{ color: '#cbd5e1', fontSize: '0.85rem' }}>{p.fecha || 'Hoy'}</td>
                  <td style={{ color: '#e65c2b', fontWeight: 'bold' }}>S/. {p.total || 0}.00</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </>
  );
};

export default VentasAdmin;