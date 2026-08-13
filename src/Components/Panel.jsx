import React, { useState, useEffect, useCallback } from 'react';
import { Routes, Route, Link, useLocation } from 'react-router-dom';
import MesasAdmin from './MesasAdmin';
import PlatosAdmin from './PlatosAdmin';
import ReservasAdmin from './ReservasAdmin';
import VentasAdmin from './VentasAdmin';
import ClientesAdmin from './ClientesAdmin';

const Panel = () => {
  const location = useLocation();
  const API_URL = process.env.REACT_APP_API_URL || 'http://127.0.0.1:8000/api';

  const [totalReservas, setTotalReservas] = useState(0);
  const [totalDeliveries, setTotalDeliveries] = useState(0);
  const [ingresosDeliveries, setIngresosDeliveries] = useState(0);
  const [platoMasVendido, setPlatoMasVendido] = useState("Ceviche Clásico");

  // RECORDATORIO: Función para calcular dinámicamente cuál es el platillo más pedido en los deliveries
  const calcularPlatoEstrella = useCallback(() => {
    const pedidosLocales = JSON.parse(localStorage.getItem('pedidos_simulados') || '[]');
    
    if (pedidosLocales.length === 0) {
      setPlatoMasVendido("Ceviche Clásico");
      return;
    }
    
    const contadorPlatos = {};
    pedidosLocales.forEach(pedido => {
      if (pedido.items && Array.isArray(pedido.items)) {
        pedido.items.forEach(item => {
          contadorPlatos[item.nombre] = (contadorPlatos[item.nombre] || 0) + item.cantidad;
        });
      }
    });

    const platoTop = Object.keys(contadorPlatos).reduce(
      (a, b) => (contadorPlatos[a] > contadorPlatos[b] ? a : b),
      "Ceviche Clásico"
    );
    setPlatoMasVendido(platoTop);
  }, []);

  const actualizarMetricas = useCallback(() => {
    // 1. Consultar reservas desde la API de Laravel
    fetch(`${API_URL}/reservas`)
      .then((res) => {
        if (!res.ok) throw new Error("Error HTTP de servidor");
        return res.json();
      })
      .then((data) => {
        if (Array.isArray(data)) setTotalReservas(data.length);
      })
      .catch(() => {
        // En caso de error 500, mantenemos el estado local sin romper la vista
      });

    // 2. Consultar pedidos (API + LocalStorage para evitar duplicación)
    fetch(`${API_URL}/pedidos`)
      .then((res) => {
        if (!res.ok) throw new Error("Error HTTP de servidor");
        return res.json();
      })
      .then((data) => {
        if (Array.isArray(data)) {
          setTotalDeliveries(data.length);
          const suma = data.reduce((acc, p) => acc + parseFloat(p.total || 0), 0);
          setIngresosDeliveries(suma);
        }
      })
      .catch(() => {
        // Fallback a LocalStorage si la API no está disponible
        const pedidosLocales = JSON.parse(localStorage.getItem('pedidos_simulados') || '[]');
        setTotalDeliveries(pedidosLocales.length);
        const sumaLocal = pedidosLocales.reduce((acc, p) => acc + parseFloat(p.total || 0), 0);
        setIngresosDeliveries(sumaLocal);
      });

    // 3. Calcular el plato más vendido
    calcularPlatoEstrella();
  }, [API_URL, calcularPlatoEstrella]);

  // Se ejecuta al cargar y cada vez que el usuario vuelve a enfocar la pestaña
  useEffect(() => {
    actualizarMetricas();
    const handleFocus = () => actualizarMetricas();
    window.addEventListener('focus', handleFocus);
    return () => window.removeEventListener('focus', handleFocus);
  }, [actualizarMetricas]);

  const totalConsolidado = (totalReservas * 65) + ingresosDeliveries;

  return (
    <div className="admin-dark-layout">
      {/* SIDEBAR DE CONTROL ADMINISTRATIVO */}
      <aside className="sidebar-dark-figma">
        <div className="brand-badge-admin">LA CEVICHERIA ADMIN</div>
        <ul className="menu-links-dark">
          <li><Link to="/admin" className={location.pathname === '/admin' ? 'active' : ''}>📊 Dashboard</Link></li>
          <li><Link to="/admin/reservas" className={location.pathname === '/admin/reservas' ? 'active' : ''}>📅 Reservas</Link></li>
          <li><Link to="/admin/platos" className={location.pathname === '/admin/platos' ? 'active' : ''}>🍽 Platos</Link></li>
          <li><Link to="/admin/mesas" className={location.pathname === '/admin/mesas' ? 'active' : ''}>🪑 Mesas</Link></li>
          <li><Link to="/admin/ventas" className={location.pathname === '/admin/ventas' ? 'active' : ''}>💳 Ventas y Pagos</Link></li>
          <li><Link to="/admin/clientes" className={location.pathname === '/admin/clientes' ? 'active' : ''}>👥 Clientes</Link></li>
        </ul>
        <Link to="/" className="btn-logout-dark">↩ Volver</Link>
      </aside>

      {/* CONTENIDO PRINCIPAL DEL DASHBOARD */}
      <main className="main-dark-content">
        <header className="header-dark-top">
          <div className="search-admin-box"><input type="text" placeholder="Buscar ..." /></div>
          <div className="admin-profile-tag"><strong>Administrador Gerente</strong></div>
        </header>

        <div className="admin-body-padding">
          <Routes>
            {/* VISTA 1: DASHBOARD CONSOLIDADO GENERAL */}
            <Route path="/" element={
              <>
                <div className="admin-title-section">
                  <h2>Resumen Consolidado General</h2>
                  <p>Métricas fusionadas de ventas y asistencia de comensales en tiempo real.</p>
                </div>

                {/* GRILLA DE 5 METRICAS CLAVE */}
                <div className="reportes-grid-dark" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))' }}>
                  <div className="card-reporte-dark">
                    <h4>📅 Reservas BD</h4>
                    <div className="cifra-dark">{totalReservas}</div>
                  </div>
                  <div className="card-reporte-dark">
                    <h4>🥡 Deliveries</h4>
                    <div className="cifra-dark">{totalDeliveries}</div>
                  </div>
                  <div className="card-reporte-dark">
                    <h4>🔥 Plato Top Día</h4>
                    <div className="cifra-dark text-orange" style={{ fontSize: '1.15rem', marginTop: '12px' }}>
                      {platoMasVendido}
                    </div>
                  </div>
                  <div className="card-reporte-dark">
                    <h4>🪑 Mesas Activas</h4>
                    <div className="cifra-dark">{totalReservas}</div>
                  </div>
                  <div className="card-reporte-dark consolidado">
                    <h4>💰 Total Consolidado</h4>
                    <div className="cifra-dark text-orange">S/. {totalConsolidado.toFixed(2)}</div>
                  </div>
                </div>

                <div className="tabla-dark-container">
                  <h3>Tendencia de Ventas Semanales</h3>
                  <div className="grafico-barras-css">
                    <div className="barra-item"><div className="barra" style={{ height: '50%' }}><span>S/.1200</span></div><label>Lun</label></div>
                    <div className="barra-item"><div className="barra" style={{ height: '70%' }}><span>S/.1800</span></div><label>Mie</label></div>
                    <div className="barra-item"><div className="barra alta" style={{ height: '95%' }}><span>S/. {totalConsolidado.toFixed(2)}</span></div><label>Hoy</label></div>
                  </div>
                </div>
              </>
            } />

            {/* RUTAS SECUNDARIAS */}
            <Route path="/reservas" element={<ReservasAdmin />} />
            <Route path="/platos" element={<PlatosAdmin />} />
            <Route path="/mesas" element={<MesasAdmin />} />
            <Route path="/ventas" element={<VentasAdmin />} />
            <Route path="/clientes" element={<ClientesAdmin />} />
          </Routes>
        </div>
      </main>
    </div>
  );
};

export default Panel;