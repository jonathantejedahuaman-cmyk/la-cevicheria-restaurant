import React, { useState, useEffect, useCallback } from 'react';
import { useLocation } from 'react-router-dom';
import Listarmesa from './Listarmesa';
import ComprobanteModal from './ComprobanteModal';

const Servicio = () => {
  const API_URL = process.env.REACT_APP_API_URL || 'http://127.0.0.1:8000/api';
  const location = useLocation();
  const esVistaPedidos = location.pathname === '/pedidos';

  // FECHA Y HORA FIJA DE DEMOSTRACIÓN (13/08/2026 a las 12:00 PM)
  const fechaPorDefecto = "2026-08-13";
  const fechaHoyReal = "2026-08-13";

  // MODAL DE TÉRMINOS Y CONDICIONES
  const [mostrarTerminos, setMostrarTerminos] = useState(false);

  // FUNCIÓN AUXILIAR UNIVERSAL: Convierte cualquier string de hora ("12:00", "05:00 PM", "17:00") a minutos del día (0-1440)
  const convertirAHoraMinutos = (horaStr) => {
    if (!horaStr) return 0;
    let horaLimpia = horaStr.trim().toUpperCase();
    let esPM = horaLimpia.includes('PM');
    let esAM = horaLimpia.includes('AM');

    horaLimpia = horaLimpia.replace('AM', '').replace('PM', '').trim();
    let partes = horaLimpia.split(':');
    let horas = parseInt(partes[0], 10) || 0;
    let minutos = parseInt(partes[1], 10) || 0;

    if (esPM && horas < 12) horas += 12;
    if (esAM && horas === 12) horas = 0;

    return (horas * 60) + minutos;
  };

  // 1. ESTADO DE AUTENTICACIÓN DEL CLIENTE
  const [usuarioLogueado, setUsuarioLogueado] = useState(() => {
    return JSON.parse(localStorage.getItem('usuario_cevicheria')) || null;
  });
  const [mostrarModalAuth, setMostrarModalAuth] = useState(false);
  const [esRegistroMode, setEsRegistroMode] = useState(false);
  const [formAuth, setFormAuth] = useState({ 
    nombre: '', 
    email: '', 
    password: '', 
    dni: '', 
    telefono: '', 
    direccion: '' 
  });
  const [errorAuth, setErrorAuth] = useState('');

  // 2. ESTADO DE CIERRE DEL LOCAL POR EVENTO
  const [localCerrado, setLocalCerrado] = useState(false);

  // 3. ESTADO DE MESAS Y DISPONIBILIDAD PARA EL MINIMAPA
  const [mesasMapa, setMesasMapa] = useState([]);

  // 4. CARTA BASE DE PLATILLOS CON CONTROL DE STOCK Y OFERTAS
  const listaPlatillosBase = [
    { id: 1, nombre: "Ceviche Clásico", precio: 38, stock: 15, img: "/img/ceviche clasico.jpeg", desc: "Pescado fresco marinado en limón del norte, cebolla y ají limo.", estado: "Disponible" },
    { id: 2, nombre: "Ceviche Mixto", precio: 45, stock: 10, img: "/img/ceviche mixto.jpeg", desc: "Combinación de pescado fresco, mixtura de mariscos y conchas.", estado: "Disponible" },
    { id: 3, nombre: "Ceviche Mixto Especial", precio: 49, stock: 8, img: "/img/ceviche mixto especial.jpeg", desc: "Nuestra selección premium de mariscos del litoral con toque del chef.", estado: "Disponible" },
    { id: 4, nombre: "Arroz con Mariscos", precio: 42, stock: 12, img: "/img/arroz con marisco.jpeg", desc: "Arroz criollo sazonado con ají panca y abundante mixtura marina.", estado: "Disponible" },
    { id: 5, nombre: "Causa Acevichada", precio: 35, stock: 5, img: "/img/causa acevichada.jpeg", desc: "Masa de papa amarilla rellena de cangrejo y coronada con ceviche.", estado: "Disponible" },
    { id: 6, nombre: "Chicharrón de Calamar", precio: 38, stock: 0, img: "/img/chicharron de calamar.jpeg", desc: "Anillos de calamar crujientes acompañados de yuca frita.", estado: "Agotado" },
    { id: 7, nombre: "Leche de Tigre", precio: 22, stock: 20, img: "/img/leche de tigre.jpeg", desc: "Concentrado de ceviche puro, trozos de pescado y canchita serrana.", estado: "Disponible" },
    { id: 8, nombre: "Ceviche de Camarones", precio: 52, stock: 6, img: "/img/ceviche de camarones.jpeg", desc: "Colitas de camarón seleccionadas cocidas al limón en su punto.", estado: "Disponible" },
    { id: 9, nombre: "Ceviche de Pulpo", precio: 48, stock: 7, img: "/img/ceviche de pulpo.jpeg", desc: "Cortes finos de pulpo tierno marinados en limón norteño.", estado: "Disponible" },
    { id: 10, nombre: "Ceviche de Tigre", precio: 25, stock: 15, img: "/img/ceviche de tigre.jpeg", desc: "Trozos de pescado sumergidos en nuestra mejor leche de tigre.", estado: "Disponible" },
    { id: 11, nombre: "Coctel de Camarón", precio: 36, stock: 9, img: "/img/coctel de camaron.jpeg", desc: "Colitas de camarón frescas servidas con palta y salsa golf.", estado: "Disponible" },
    { id: 12, nombre: "Ceviche de Parihuela", precio: 55, stock: 4, img: "/img/ceviche de parihuela.jpeg", desc: "Explosión concentrada con la esencia de los mejores mariscos.", estado: "Disponible" }
  ];

  const [listaPlatillos, setListaPlatillos] = useState(listaPlatillosBase);

  // Sincronización de la carta con localStorage
  const sincronizarCarta = useCallback(() => {
    const platillosGuardados = JSON.parse(localStorage.getItem('platos_carta_admin'));
    if (platillosGuardados && platillosGuardados.length > 0) {
      setListaPlatillos(platillosGuardados);
    } else {
      setListaPlatillos(listaPlatillosBase);
      localStorage.setItem('platos_carta_admin', JSON.stringify(listaPlatillosBase));
    }
  }, []);

  // ESTADOS DEL CARRITO DE DELIVERY
  const [carrito, setCarrito] = useState([]);
  const [pedidoData, setPedidoData] = useState({ cliente: '', telefono: '', direccion: '', metodoPago: 'efectivo' });
  const [mensajePedido, setMensajePedido] = useState('');

  // ESTADOS DE RESERVAS
  const [reservas, setReservas] = useState([]);
  const [formData, setFormData] = useState({ 
    nombre: usuarioLogueado?.nombre || '', 
    dni: usuarioLogueado?.dni || '', 
    telefono: usuarioLogueado?.telefono || '', 
    email: usuarioLogueado?.email || '', 
    fecha: "2026-08-13", 
    hora: '12:00', 
    mesa: '', 
    personas: '2',
    observaciones: ''
  });

  const [reservaConfirmada, setReservaConfirmada] = useState(null);

  useEffect(() => {
    if (usuarioLogueado) {
      setFormData(prev => ({
        ...prev,
        nombre: usuarioLogueado.nombre || prev.nombre,
        dni: usuarioLogueado.dni || prev.dni,
        telefono: usuarioLogueado.telefono || prev.telefono,
        email: usuarioLogueado.email || prev.email
      }));
    }
  }, [usuarioLogueado]);

  // Consultar estado de cierre por evento del restaurante
  const consultarCierreLocal = useCallback(() => {
    fetch(`${API_URL}/estado-local`)
      .then(res => res.json())
      .then(data => setLocalCerrado(data.cerrado))
      .catch(() => setLocalCerrado(false));
  }, [API_URL]);

  // Consultar las reservas registradas en MySQL
  const obtenerReservas = useCallback(() => {
    fetch(`${API_URL}/reservas`)
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) setReservas(data);
      })
      .catch(() => console.log("Cargando reservas desde servidor"));
  }, [API_URL]);

  // Consultar mesas desde MySQL con fallback seguro
  const obtenerEstadoMesasMapa = useCallback(() => {
    const mesasFallback = [
      { id: 1, numero: '1', capacidad: 4, zona: 'Zona Ventana', estado: 'Activa' },
      { id: 2, numero: '2', capacidad: 2, zona: 'Salón Principal', estado: 'Activa' },
      { id: 3, numero: '3', capacidad: 6, zona: 'Zona Familiar', estado: 'Activa' },
      { id: 4, numero: '4', capacidad: 4, zona: 'Salón Principal', estado: 'Activa' },
      { id: 5, numero: '5', capacidad: 8, zona: 'Zona Terraza / VIP', estado: 'Activa' },
      { id: 6, numero: '6', capacidad: 2, zona: 'Zona Ventana', estado: 'Activa' },
      { id: 7, numero: '7', capacidad: 4, zona: 'Zona Terraza / VIP', estado: 'Activa' },
      { id: 8, numero: '8', capacidad: 4, zona: 'Zona Familiar', estado: 'Activa' }
    ];

    const procesarMesas = (listaMesas) => {
      const mesasUsar = (Array.isArray(listaMesas) && listaMesas.length > 0) ? listaMesas : mesasFallback;
      const minutosNuevaHora = convertirAHoraMinutos(formData.hora);

      const mapaCalculado = mesasUsar.map(m => {
        const esMantenimiento = m.esMantenimiento || m.estado === 'Mantenimiento';
        const ocupada = reservas.some(r => {
          if (r.estado === 'Completada' || r.estado === 'Cancelada') return false;
          if (String(r.mesa) === String(m.numero) && String(r.fecha) === String(formData.fecha)) {
            const minutosExistente = convertirAHoraMinutos(r.hora);
            const difMinutos = Math.abs(minutosNuevaHora - minutosExistente);
            return difMinutos < 120;
          }
          return false;
        });

        return { ...m, ocupada, esMantenimiento };
      });

      setMesasMapa(mapaCalculado);
    };

    fetch(`${API_URL}/mesas-bd`)
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data) && data.length > 0) {
          procesarMesas(data);
        } else {
          const guardadas = JSON.parse(localStorage.getItem('mesas_admin_locales')) || mesasFallback;
          procesarMesas(guardadas);
        }
      })
      .catch(() => {
        const guardadas = JSON.parse(localStorage.getItem('mesas_admin_locales')) || mesasFallback;
        procesarMesas(guardadas);
      });
  }, [API_URL, formData.fecha, formData.hora, reservas]);

  useEffect(() => {
    sincronizarCarta();
    consultarCierreLocal();
    obtenerReservas();
  }, [sincronizarCarta, consultarCierreLocal, obtenerReservas]);

  useEffect(() => {
    obtenerEstadoMesasMapa();
  }, [obtenerEstadoMesasMapa]);

  // LOGIN Y REGISTRO DE USUARIOS
  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    setErrorAuth('');

    const endpoint = esRegistroMode ? `${API_URL}/registro` : `${API_URL}/login`;

    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formAuth)
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Error al autenticar');
      }

      const userSession = data.user || { 
        id: Date.now(),
        nombre: formAuth.nombre, 
        email: formAuth.email, 
        dni: formAuth.dni, 
        telefono: formAuth.telefono,
        direccion: formAuth.direccion 
      };

      setUsuarioLogueado(userSession);
      localStorage.setItem('usuario_cevicheria', JSON.stringify(userSession));

      const uLocales = JSON.parse(localStorage.getItem('usuarios_registrados_app')) || [];
      if (!uLocales.some(u => u.email === userSession.email)) {
        uLocales.push(userSession);
        localStorage.setItem('usuarios_registrados_app', JSON.stringify(uLocales));
      }

      setMostrarModalAuth(false);
      setFormAuth({ nombre: '', email: '', password: '', dni: '', telefono: '', direccion: '' });
    } catch (err) {
      setErrorAuth(err.message || "No se pudo conectar con el servidor.");
    }
  };

  const cerrarSesion = () => {
    setUsuarioLogueado(null);
    localStorage.removeItem('usuario_cevicheria');
  };

  // AGREGAR AL CARRITO
  const agregarAlCarrito = (plato) => {
    const itemExiste = carrito.find(item => item.id === plato.id);
    const cantidadActual = itemExiste ? itemExiste.cantidad : 0;

    if (cantidadActual + 1 > plato.stock) {
      alert(`⚠️ No hay suficiente stock. Solo quedan ${plato.stock} porciones disponibles de ${plato.nombre}.`);
      return;
    }

    const ofertaValida = plato.precio_oferta && Number(plato.precio_oferta) > 0 && Number(plato.precio_oferta) < Number(plato.precio);
    const precioCobrar = ofertaValida ? Number(plato.precio_oferta) : Number(plato.precio);

    if (itemExiste) {
      setCarrito(carrito.map(item => item.id === plato.id ? { ...item, cantidad: item.cantidad + 1 } : item));
    } else {
      setCarrito([...carrito, { ...plato, precio: precioCobrar, cantidad: 1 }]);
    }
  };
  
  const totalCarrito = carrito.reduce((acc, item) => acc + (item.precio * item.cantidad), 0);
  const handlePedidoChange = (e) => setPedidoData({ ...pedidoData, [e.target.name]: e.target.value });

  const procesarPedidoDelivery = async (e) => {
    e.preventDefault();
    if (carrito.length === 0) return;

    const datosPedido = {
      id: Date.now(),
      cliente: pedidoData.cliente,
      telefono: pedidoData.telefono,
      direccion: pedidoData.direccion,
      metodo_pago: pedidoData.metodoPago,
      total: totalCarrito,
      fecha: new Date().toISOString().split('T')[0],
      items: carrito
    };

    const listaActualizada = listaPlatillos.map(plato => {
      const itemComprado = carrito.find(item => item.id === plato.id);
      if (itemComprado) {
        const nuevoStock = Math.max(0, plato.stock - itemComprado.cantidad);
        return { ...plato, stock: nuevoStock, estado: nuevoStock === 0 ? 'Agotado' : plato.estado };
      }
      return plato;
    });

    setListaPlatillos(listaActualizada);
    localStorage.setItem('platos_carta_admin', JSON.stringify(listaActualizada));

    const pedidosLocales = JSON.parse(localStorage.getItem('pedidos_simulados') || '[]');
    pedidosLocales.push(datosPedido);
    localStorage.setItem('pedidos_simulados', JSON.stringify(pedidosLocales));

    setMensajePedido(`¡Pedido registrado! Total S/. ${totalCarrito.toFixed(2)} abonando con ${pedidoData.metodoPago.toUpperCase()}.`);
    setCarrito([]);
    setPedidoData({ cliente: '', telefono: '', direccion: '', metodoPago: 'efectivo' });
    setTimeout(() => setMensajePedido(''), 5000);
  };

  const handleReservaChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  // REGISTRAR RESERVA
  const handleReservaSubmit = async (e) => {
    e.preventDefault();

    if (!usuarioLogueado) {
      setMostrarModalAuth(true);
      return;
    }

    if (localCerrado) {
      alert("🔒 El local se encuentra cerrado por evento privado.");
      return;
    }

    if (!formData.mesa) {
      alert("⚠️ Por favor selecciona una mesa en el mapa antes de continuar.");
      return;
    }

    const mesaSeleccionadaObj = mesasMapa.find(m => String(m.numero) === String(formData.mesa));
    if (mesaSeleccionadaObj && Number(formData.personas) > Number(mesaSeleccionadaObj.capacidad)) {
      alert(`⚠️ La Mesa ${mesaSeleccionadaObj.numero} solo tiene capacidad para un máximo de ${mesaSeleccionadaObj.capacidad} personas. Por favor reduce el número de asientos o elige una mesa más grande.`);
      return;
    }

    const correoCliente = usuarioLogueado.email || formData.email;
    const reservasPrevias = reservas.filter(
      r => (r.email === correoCliente || r.correo === correoCliente) && String(r.fecha) === String(formData.fecha) && r.estado !== 'Completada' && r.estado !== 'Cancelada'
    );

    if (reservasPrevias.length >= 3) {
      alert("⚠️ Has alcanzado el límite máximo de 3 reservas permitidas para este día. Para reservas grupales adicionales o eventos, comunícate directamente con el local al 📞 930482207.");
      return;
    }

    const codigoGen = `CEV-${Math.floor(1000 + Math.random() * 9000)}`;
    const nuevaReservaCompleta = { 
      ...formData, 
      email: correoCliente,
      correo: correoCliente,
      usuario_id: usuarioLogueado.id, 
      codigo: codigoGen 
    };

    try {
      const response = await fetch(`${API_URL}/reservas-segura`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(nuevaReservaCompleta),
      });

      const data = await response.json();

      if (!response.ok) {
        alert(data.error || "❌ No se pudo procesar la reserva.");
        return;
      }

      const reservaFinal = data.data || nuevaReservaCompleta;
      setReservas((prev) => [...prev, reservaFinal]);
      setReservaConfirmada(reservaFinal);

      setFormData(prev => ({ ...prev, mesa: '', observaciones: '' }));
      obtenerReservas();

    } catch (err) {
      alert("⚠️ Error al comunicarse con la base de datos.");
    }
  };

  return (
    <div className="reservas-page-container" style={{ marginTop: '120px', padding: '0 20px', minHeight: '75vh' }}>
      
      {esVistaPedidos ? (
        /* VISTA DE DELIVERY */
        <section className="menu-digital-section" style={{ maxWidth: '1200px', margin: '0 auto' }}>
          <span className="section-tag-figma center">CARTA LA CEVICHERIA</span>
          <h2 className="section-title-figma center" style={{ marginBottom: '40px' }}>Haz tu pedido para Delivery</h2>
          
          <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '30px' }}>
            <div className="specials-grid-figma" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '20px' }}>
              {listaPlatillos.map((plato) => {
                const esAgotado = plato.estado === 'Agotado' || plato.stock <= 0;
                const tieneOferta = plato.precio_oferta && Number(plato.precio_oferta) > 0 && Number(plato.precio_oferta) < Number(plato.precio);

                return (
                  <div key={plato.id} className="card-special-figma" style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: '12px', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
                    <div style={{ position: 'relative' }}>
                      <img src={plato.img} alt={plato.nombre} style={{ width: '100%', height: '180px', objectFit: 'cover' }} />
                      {tieneOferta && (
                        <span style={{ position: 'absolute', top: '10px', right: '10px', background: '#16a34a', color: '#fff', padding: '4px 10px', borderRadius: '6px', fontSize: '0.75rem', fontWeight: 'bold' }}>
                          🔥 OFERTA
                        </span>
                      )}
                    </div>
                    <div className="card-body-figma" style={{ padding: '15px', flexGrow: 1, display: 'flex', flexDirection: 'column' }}>
                      <h3 style={{ fontSize: '1.1rem', margin: '5px 0' }}>{plato.nombre}</h3>
                      <p style={{ fontSize: '0.8rem', color: '#5a6b67', flexGrow: 1 }}>{plato.desc}</p>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '10px' }}>
                        <div>
                          {tieneOferta ? (
                            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                              <span style={{ textDecoration: 'line-through', color: '#94a3b8', fontSize: '0.85rem' }}>S/. {Number(plato.precio).toFixed(2)}</span>
                              <span className="price-figma" style={{ fontWeight: 'bold', color: '#16a34a' }}>🔥 S/. {Number(plato.precio_oferta).toFixed(2)}</span>
                            </div>
                          ) : (
                            <span className="price-figma" style={{ fontWeight: 'bold' }}>S/. {Number(plato.precio).toFixed(2)}</span>
                          )}
                          <div style={{ fontSize: '0.75rem', color: '#64748b' }}>Stock: {plato.stock} porciones</div>
                        </div>
                        <button onClick={() => !esAgotado && agregarAlCarrito(plato)} disabled={esAgotado} className="btn-sm-orange" style={{ border: 'none', background: esAgotado ? '#94a3b8' : '#e65c2b', cursor: esAgotado ? 'not-allowed' : 'pointer' }}>
                          {esAgotado ? 'Agotado' : '+ Agregar'}
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="carrito-sidebar" style={{ background: '#fff', padding: '25px', borderRadius: '12px', boxShadow: '0 4px 20px rgba(0,0,0,0.05)', height: 'fit-content' }}>
              <h3 style={{ marginTop: 0, borderBottom: '2px solid #e65c2b', paddingBottom: '10px' }}>🛒 Mi Carrito</h3>
              {carrito.length === 0 ? (
                <p style={{ color: '#5a6b67', fontSize: '0.9rem', fontStyle: 'italic' }}>No hay elementos seleccionados.</p>
              ) : (
                <div>
                  {carrito.map(item => (
                    <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px', fontSize: '0.85rem' }}>
                      <span>{item.nombre} x{item.cantidad}</span>
                      <span>S/. {(item.precio * item.cantidad).toFixed(2)}</span>
                    </div>
                  ))}
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 'bold', margin: '15px 0', borderTop: '1px solid #e2e8f0', paddingTop: '10px' }}>
                    <span>Total:</span><span>S/. {totalCarrito.toFixed(2)}</span>
                  </div>
                  <form onSubmit={procesarPedidoDelivery} style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    <input type="text" name="cliente" placeholder="Tu Nombre" value={pedidoData.cliente} onChange={handlePedidoChange} required style={{ padding: '6px' }} />
                    <input type="text" name="telefono" placeholder="Teléfono" value={pedidoData.telefono} onChange={handlePedidoChange} required style={{ padding: '6px' }} />
                    <input type="text" name="direccion" placeholder="Dirección de envío" value={pedidoData.direccion} onChange={handlePedidoChange} required style={{ padding: '6px' }} />
                    <select name="metodoPago" value={pedidoData.metodoPago} onChange={handlePedidoChange} style={{ padding: '6px' }}>
                      <option value="efectivo">💵 Efectivo</option>
                      <option value="tarjeta">💳 Tarjeta</option>
                      <option value="yape">📱 Yape</option>
                      <option value="plin">💜 Plin</option>
                    </select>
                    <button type="submit" className="btn-ingresar" style={{ background: '#e65c2b', color: 'white', border: 'none', padding: '8px', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' }}>Enviar Delivery</button>
                  </form>
                </div>
              )}
              {mensajePedido && <div style={{ background: '#eefbf4', color: '#10b981', padding: '10px', marginTop: '10px', borderRadius: '6px', fontSize: '0.85rem' }}>{mensajePedido}</div>}
            </div>
          </div>
        </section>
      ) : (
        /* VISTA DE RESERVAS EN EL LOCAL */
        <section style={{ maxWidth: '1200px', margin: '0 auto 40px auto' }}>
          <div className="section-tag-figma center">RESERVACIONES</div>
          <h2 className="section-title-figma center" style={{ marginBottom: '20px' }}>Reserva una Mesa en el Local</h2>

          {/* BANNER DE PERFIL DE USUARIO */}
          <div style={{ 
            background: '#ffffff', 
            padding: '16px 24px', 
            borderRadius: '16px', 
            border: '1px solid #e2e8f0',
            boxShadow: '0 4px 15px rgba(0, 0, 0, 0.03)',
            display: 'flex', 
            justifyContent: 'space-between', 
            alignItems: 'center', 
            marginBottom: '25px',
            flexWrap: 'wrap',
            gap: '15px'
          }}>
            {usuarioLogueado ? (
              <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                <div style={{ 
                  width: '45px', 
                  height: '45px', 
                  borderRadius: '50%', 
                  background: '#fff7ed', 
                  color: '#e65c2b', 
                  display: 'flex', 
                  alignItems: 'center', 
                  justifyContent: 'center', 
                  fontSize: '1.2rem',
                  fontWeight: 'bold',
                  border: '1px solid #ffedd5'
                }}>
                  👤
                </div>
                <div>
                  <div style={{ color: '#0f172a', fontWeight: '700', fontSize: '1.05rem' }}>
                    Bienvenido, <span style={{ color: '#e65c2b', textTransform: 'capitalize' }}>{usuarioLogueado.nombre}</span>
                  </div>
                  <div style={{ fontSize: '0.82rem', color: '#64748b', marginTop: '2px' }}>
                    📧 {usuarioLogueado.email} &nbsp;|&nbsp; 🪪 DNI: {usuarioLogueado.dni} &nbsp;|&nbsp; 📍 {usuarioLogueado.direccion || 'Sede Principal'}
                  </div>
                </div>
              </div>
            ) : (
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <span style={{ fontSize: '1.3rem' }}>🔒</span>
                <div>
                  <strong style={{ color: '#0f172a', fontSize: '0.95rem' }}>Inicia sesión para reservar tu mesa</strong>
                  <div style={{ fontSize: '0.8rem', color: '#64748b' }}>Accede con tu cuenta para confirmar tu asistencia de forma segura.</div>
                </div>
              </div>
            )}

            {usuarioLogueado ? (
              <button 
                onClick={cerrarSesion} 
                style={{ 
                  background: '#fef2f2', 
                  color: '#ef4444', 
                  border: '1px solid #fecaca', 
                  padding: '9px 18px', 
                  borderRadius: '10px', 
                  cursor: 'pointer', 
                  fontWeight: '600',
                  fontSize: '0.85rem'
                }}
              >
                🚪 Cerrar Sesión
              </button>
            ) : (
              <button 
                onClick={() => setMostrarModalAuth(true)} 
                style={{ 
                  background: '#e65c2b', 
                  color: '#ffffff', 
                  border: 'none', 
                  padding: '10px 20px', 
                  borderRadius: '10px', 
                  cursor: 'pointer', 
                  fontWeight: '600',
                  fontSize: '0.9rem',
                  boxShadow: '0 2px 8px rgba(230, 92, 43, 0.25)'
                }}
              >
                🔑 Iniciar Sesión / Registrarse
              </button>
            )}
          </div>

          {localCerrado && (
            <div style={{ background: '#ffeeeb', color: '#dc2626', padding: '20px', borderRadius: '12px', borderLeft: '6px solid #dc2626', marginBottom: '30px', fontWeight: 'bold' }}>
              🔒 EL LOCAL SE ENCUENTRA CERRADO POR ALQUILER / EVENTO PRIVADO. No hay reservas disponibles por el momento.
            </div>
          )}

          {/* MINIMAPA DE MESAS INTERACTIVO */}
          <div style={{ background: '#f8fafc', padding: '24px', borderRadius: '16px', marginBottom: '30px', border: '1px solid #e2e8f0', boxShadow: '0 2px 10px rgba(0,0,0,0.02)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', color: '#1e293b', marginBottom: '18px', flexWrap: 'wrap', gap: '10px' }}>
              <h4 style={{ margin: 0, fontSize: '1.05rem', fontWeight: '700' }}>📍 Plano interactivo del Salón (Actualizado para {formData.fecha} a las {formData.hora})</h4>
              <div style={{ display: 'flex', gap: '15px', fontSize: '0.85rem' }}>
                <span style={{ color: '#047857', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '5px' }}>
                  <span style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#a7f3d0', display: 'inline-block' }}></span> Disponible
                </span>
                <span style={{ color: '#b91c1c', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '5px' }}>
                  <span style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#fecaca', display: 'inline-block' }}></span> Ocupada
                </span>
                <span style={{ color: '#475569', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '5px' }}>
                  <span style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#e2e8f0', display: 'inline-block' }}></span> Mantenimiento
                </span>
                <span style={{ color: '#b45309', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '5px' }}>
                  <span style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#fde68a', display: 'inline-block' }}></span> Tu Selección
                </span>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(120px, 1fr))', gap: '15px' }}>
              {mesasMapa.map((m) => {
                const esMesaSeleccionada = String(formData.mesa) === String(m.numero);
                const esMantenimiento = m.esMantenimiento || m.estado === 'Mantenimiento';
                const estaDeshabilitada = m.ocupada || esMantenimiento || localCerrado;

                let colorBg = '#a7f3d0';
                let colorTexto = '#065f46';
                let estadoTexto = 'LIBRE';

                if (esMantenimiento) {
                  colorBg = '#e2e8f0';
                  colorTexto = '#475569';
                  estadoTexto = 'MANTENIMIENTO';
                } else if (m.ocupada) {
                  colorBg = '#fecaca';
                  colorTexto = '#991b1b';
                  estadoTexto = 'OCUPADA';
                } else if (esMesaSeleccionada) {
                  colorBg = '#fde68a';
                  colorTexto = '#92400e';
                  estadoTexto = 'SELECCIONADA';
                }

                return (
                  <button
                    key={m.id || m.numero}
                    type="button"
                    disabled={estaDeshabilitada}
                    onClick={() => setFormData({ ...formData, mesa: String(m.numero) })}
                    style={{
                      background: colorBg,
                      color: colorTexto,
                      border: esMesaSeleccionada ? '2px solid #d97706' : '1px solid transparent',
                      borderRadius: '12px',
                      padding: '14px 10px',
                      cursor: estaDeshabilitada ? 'not-allowed' : 'pointer',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      transition: 'all 0.2s ease',
                      opacity: estaDeshabilitada && !m.ocupada ? 0.7 : 1,
                      transform: esMesaSeleccionada ? 'scale(1.03)' : 'scale(1)'
                    }}
                  >
                    <span style={{ fontWeight: '700', fontSize: '1.05rem' }}>Mesa {m.numero}</span>
                    <span style={{ fontSize: '0.75rem', opacity: 0.85, marginTop: '2px' }}>Cap: {m.capacidad} pers</span>
                    <span style={{ fontSize: '0.68rem', fontWeight: '800', marginTop: '6px' }}>
                      {estadoTexto}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="reservas-layout-grid" style={{ display: 'grid', gridTemplateColumns: '1.1fr 0.9fr', gap: '40px', marginBottom: '50px' }}>
            {/* FORMULARIO DE RESERVA */}
            <div className="formulario-box-figma" style={{ background: '#fff', padding: '35px', borderRadius: '12px', boxShadow: '0 4px 20px rgba(0,0,0,0.05)' }}>
              <h3 style={{ marginBottom: '20px', color: '#07221d' }}>Ingresa tus datos de reserva</h3>
              
              {!usuarioLogueado ? (
                <div style={{ textAlign: 'center', padding: '40px 20px', background: '#f8fafc', borderRadius: '10px', border: '2px dashed #cbd5e1' }}>
                  <p style={{ color: '#475569', fontWeight: 'bold' }}>Para continuar con tu reserva debes iniciar sesión con tu usuario.</p>
                  <button onClick={() => setMostrarModalAuth(true)} style={{ background: '#e65c2b', color: '#fff', border: 'none', padding: '12px 24px', borderRadius: '8px', fontWeight: 'bold', cursor: 'pointer', marginTop: '10px' }}>
                    Iniciar Sesión / Registrarse
                  </button>
                </div>
              ) : (
                <form onSubmit={handleReservaSubmit}>
                  <div className="form-group" style={{ marginBottom: '15px' }}>
                    <label style={{ display: 'block', fontWeight: '600', marginBottom: '5px' }}>Nombre del Comensal</label>
                    <input type="text" name="nombre" value={formData.nombre} onChange={handleReservaChange} required readOnly style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1', background: '#f1f5f9' }} />
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px', marginBottom: '15px' }}>
                    <div className="form-group">
                      <label style={{ display: 'block', fontWeight: '600', marginBottom: '5px' }}>DNI / CE</label>
                      <input type="text" name="dni" value={formData.dni} onChange={handleReservaChange} required maxLength="12" style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1' }} />
                    </div>
                    <div className="form-group">
                      <label style={{ display: 'block', fontWeight: '600', marginBottom: '5px' }}>Teléfono de Ref.</label>
                      <input type="tel" name="telefono" value={formData.telefono} onChange={handleReservaChange} required style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1' }} />
                    </div>
                  </div>

                  <div className="form-group" style={{ marginBottom: '15px' }}>
                    <label style={{ display: 'block', fontWeight: '600', marginBottom: '5px' }}>Correo Electrónico</label>
                    <input type="email" name="email" value={formData.email} onChange={handleReservaChange} required readOnly style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1', background: '#f1f5f9' }} />
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px', marginBottom: '15px' }}>
                    <div className="form-group">
                      <label style={{ display: 'block', fontWeight: '600', marginBottom: '5px' }}>Fecha de Reserva</label>
                      <input 
                        type="date" 
                        name="fecha" 
                        min={fechaPorDefecto} 
                        value={formData.fecha} 
                        onChange={handleReservaChange} 
                        required 
                        style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1' }} 
                      />
                    </div>
                    
                    <div className="form-group">
                      <label style={{ display: 'block', fontWeight: '600', marginBottom: '5px' }}>Horario</label>
                      <select name="hora" value={formData.hora} onChange={handleReservaChange} required style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1' }}>
                        {[
                          { value: '10:00', label: '10:00 AM' },
                          { value: '11:00', label: '11:00 AM' },
                          { value: '12:00', label: '12:00 PM' },
                          { value: '13:00', label: '01:00 PM (Alta Demanda)' },
                          { value: '14:00', label: '02:00 PM (Alta Demanda)' },
                          { value: '15:00', label: '03:00 PM' },
                          { value: '16:00', label: '04:00 PM' },
                          { value: '17:00', label: '05:00 PM' },
                          { value: '18:00', label: '06:00 PM (Cierre)' }
                        ].map((h) => {
                          const esHoy = formData.fecha === fechaHoyReal;
                          const horaActual = new Date().getHours();
                          const horaOp = parseInt(h.value.split(':')[0], 10);
                          const yaPaso = esHoy && horaOp <= horaActual;

                          return (
                            <option key={h.value} value={h.value} disabled={yaPaso}>
                              {h.label} {yaPaso ? '(Hora Pasada)' : ''}
                            </option>
                          );
                        })}
                      </select>
                    </div>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '15px', marginBottom: '15px' }}>
                    <div className="form-group">
                      <label style={{ display: 'block', fontWeight: '600', marginBottom: '5px' }}>Mesa Seleccionada</label>
                      <select name="mesa" value={formData.mesa} onChange={handleReservaChange} required style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1' }}>
                        <option value="">Selecciona haciendo clic en el mapa</option>
                        {mesasMapa.map(m => {
                          const esMantenimiento = m.esMantenimiento || m.estado === 'Mantenimiento';
                          const deshabilitada = m.ocupada || esMantenimiento;
                          let labelEstado = m.ocupada ? '(Ocupada)' : (esMantenimiento ? '(En Mantenimiento)' : '');

                          return (
                            <option key={m.id || m.numero} value={m.numero} disabled={deshabilitada}>
                              Mesa {m.numero} - Cap: {m.capacidad} pers {labelEstado}
                            </option>
                          );
                        })}
                      </select>
                    </div>

                    {/* N° ASIENTOS CON LÍMITE SEGÚN CAPACIDAD DE LA MESA */}
                    {(() => {
                      const mesaElegida = mesasMapa.find(m => String(m.numero) === String(formData.mesa));
                      const maxPermitido = mesaElegida ? mesaElegida.capacidad : 10;

                      return (
                        <div className="form-group">
                          <label style={{ display: 'block', fontWeight: '600', marginBottom: '5px' }}>
                            N° Asientos {mesaElegida ? `(Máx: ${mesaElegida.capacidad})` : ''}
                          </label>
                          <input 
                            type="number" 
                            name="personas" 
                            min="1" 
                            max={maxPermitido} 
                            value={formData.personas} 
                            onChange={handleReservaChange} 
                            required 
                            style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1' }} 
                          />
                        </div>
                      );
                    })()}
                  </div>

                  <div className="form-group" style={{ marginBottom: '15px' }}>
                    <label style={{ display: 'block', fontWeight: '600', marginBottom: '5px' }}>Notas o Requerimientos Especiales (Opcional)</label>
                    <textarea name="observaciones" value={formData.observaciones} onChange={handleReservaChange} placeholder="Ej: Silla para bebé, alergia a mariscos..." rows="2" style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1', resize: 'vertical' }} />
                  </div>

                  {/* RECUADRO VISUAL: POLÍTICA Y REGLAS DE RESERVA */}
                  <div style={{ background: '#f8fafc', padding: '14px 16px', borderRadius: '10px', border: '1px solid #e2e8f0', marginBottom: '20px', fontSize: '0.8rem', color: '#475569' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                      <strong style={{ color: '#0f172a', fontSize: '0.85rem' }}>📋 Política de Reservas:</strong>
                      <button 
                        type="button" 
                        onClick={() => setMostrarTerminos(true)} 
                        style={{ background: 'none', border: 'none', color: '#e65c2b', fontWeight: 'bold', fontSize: '0.75rem', cursor: 'pointer', textDecoration: 'underline' }}
                      >
                        Ver Términos Completos 📜
                      </button>
                    </div>
                    <ul style={{ margin: 0, paddingLeft: '18px', display: 'flex', flexDirection: 'column', gap: '3px' }}>
                      <li>⏱️ Tolerancia máxima de <strong>15 minutos</strong> de espera tras la hora pactada.</li>
                      <li>⌛ Tiempo de permanencia garantizado de <strong>2 horas</strong> por mesa.</li>
                      <li>📌 Límite de <strong>3 reservas activas por usuario/DNI</strong> para el mismo día.</li>
                      <li>👥 Los asistentes no deben exceder la capacidad máxima de la mesa seleccionada.</li>
                    </ul>
                  </div>

                  {/* BOTÓN DE CONFIRMACIÓN */}
                  {(() => {
                    const mesaElegidaObj = mesasMapa.find(m => String(m.numero) === String(formData.mesa));
                    const estaDeshabilitado = localCerrado || !formData.mesa || (mesaElegidaObj && mesaElegidaObj.ocupada);

                    return (
                      <button 
                        type="submit" 
                        disabled={estaDeshabilitado} 
                        style={{ 
                          width: '100%', 
                          background: estaDeshabilitado ? '#94a3b8' : '#e65c2b', 
                          color: 'white', 
                          padding: '12px', 
                          border: 'none', 
                          borderRadius: '6px', 
                          fontWeight: 'bold', 
                          cursor: estaDeshabilitado ? 'not-allowed' : 'pointer' 
                        }}
                      >
                        {localCerrado ? '🔒 Local Cerrado' : (mesaElegidaObj && mesaElegidaObj.ocupada ? '⛔ Mesa Ocupada en este Turno' : 'Confirmar Espacio de Reserva')}
                      </button>
                    );
                  })()}
                </form>
              )}
            </div>

            {/* COLUMNA DERECHA: ESTADO DE OCUPACIÓN */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '30px' }}>
              <Listarmesa reservas={reservas} />
            </div>
          </div>
        </section>
      )}

      {/* MODAL DE POLÍTICAS, TÉRMINOS Y CONDICIONES */}
      {mostrarTerminos && (
        <div style={{ position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', background: 'rgba(0,0,0,0.7)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 9999 }}>
          <div style={{ background: '#fff', padding: '30px', borderRadius: '12px', width: '90%', maxWidth: '500px', position: 'relative' }}>
            <button onClick={() => setMostrarTerminos(false)} style={{ position: 'absolute', top: '10px', right: '10px', background: 'none', border: 'none', fontSize: '1.2rem', cursor: 'pointer' }}>❌</button>
            <h3 style={{ margin: '0 0 15px 0', color: '#0f172a', borderBottom: '2px solid #e65c2b', paddingBottom: '8px' }}>📜 Términos y Condiciones de Reserva</h3>
            <div style={{ fontSize: '0.85rem', color: '#334155', lineHeight: '1.6', display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <p><strong>1. Tolerancia y Puntualidad:</strong> La cevichería mantendrá la reserva activa hasta un máximo de 15 minutos posteriores al horario seleccionado. Transcurrido este margen, la mesa podrá ser reasignada.</p>
              <p><strong>2. Duración del Servicio:</strong> Cada reserva cuenta con una permanencia máxima garantizada de 2 horas. Si el cliente requiere liberar la mesa antes, el personal procederá a habilitarla en el sistema.</p>
              <p><strong>3. Límite de Reservas:</strong> Con el fin de evitar acaparamiento, cada cliente (asociado a un DNI/Correo) podrá registrar hasta 3 reservas diarias. Para reservas de grupos grandes o eventos privados, solicitar en administración.</p>
              <p><strong>4. Capacidad de Mesas:</strong> No se permitirá el ingreso de un número de comensales superior a la capacidad configurada en la mesa elegida.</p>
            </div>
            <button onClick={() => setMostrarTerminos(false)} style={{ background: '#e65c2b', color: '#fff', border: 'none', padding: '10px', borderRadius: '8px', fontWeight: 'bold', width: '100%', marginTop: '20px', cursor: 'pointer' }}>
              Entendido y Acepto
            </button>
          </div>
        </div>
      )}

      {/* MODAL DE LOGIN / REGISTRO COMPLETO DE CLIENTES */}
      {mostrarModalAuth && (
        <div style={{ position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', background: 'rgba(0,0,0,0.7)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 9999 }}>
          <div style={{ background: '#fff', padding: '30px', borderRadius: '12px', width: '90%', maxWidth: '420px', position: 'relative' }}>
            <button onClick={() => setMostrarModalAuth(false)} style={{ position: 'absolute', top: '10px', right: '10px', background: 'none', border: 'none', fontSize: '1.2rem', cursor: 'pointer' }}>❌</button>
            <h3 style={{ margin: '0 0 15px 0', color: '#07221d' }}>{esRegistroMode ? '📝 Crear Cuenta de Cliente' : '🔑 Iniciar Sesión'}</h3>

            {errorAuth && <div style={{ background: '#ffeeeb', color: '#e65c2b', padding: '8px', borderRadius: '6px', fontSize: '0.8rem', marginBottom: '10px' }}>{errorAuth}</div>}

            <form onSubmit={handleAuthSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {esRegistroMode && (
                <>
                  <input type="text" placeholder="Nombre Completo" value={formAuth.nombre} onChange={(e) => setFormAuth({ ...formAuth, nombre: e.target.value })} required style={{ padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1' }} />
                  <input type="text" placeholder="DNI / CE" value={formAuth.dni} onChange={(e) => setFormAuth({ ...formAuth, dni: e.target.value })} required style={{ padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1' }} />
                  <input type="tel" placeholder="Teléfono" value={formAuth.telefono} onChange={(e) => setFormAuth({ ...formAuth, telefono: e.target.value })} required style={{ padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1' }} />
                  <input type="text" placeholder="Dirección de Envío / Referencia" value={formAuth.direccion} onChange={(e) => setFormAuth({ ...formAuth, direccion: e.target.value })} required style={{ padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1' }} />
                </>
              )}

              <input type="email" placeholder="Correo Electrónico" value={formAuth.email} onChange={(e) => setFormAuth({ ...formAuth, email: e.target.value })} required style={{ padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1' }} />
              <input type="password" placeholder="Contraseña" value={formAuth.password} onChange={(e) => setFormAuth({ ...formAuth, password: e.target.value })} required style={{ padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1' }} />

              <button type="submit" style={{ background: '#e65c2b', color: '#fff', border: 'none', padding: '10px', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer', marginTop: '10px' }}>
                {esRegistroMode ? 'Registrarme e Iniciar' : 'Entrar a mi Cuenta'}
              </button>
            </form>

            <button onClick={() => setEsRegistroMode(!esRegistroMode)} style={{ background: 'none', border: 'none', color: '#e65c2b', cursor: 'pointer', marginTop: '15px', fontSize: '0.85rem', width: '100%', textAlign: 'center' }}>
              {esRegistroMode ? '¿Ya tienes cuenta? Inicia sesión aquí' : '¿No tienes cuenta? Regístrate gratis aquí'}
            </button>
          </div>
        </div>
      )}

      {/* MODAL DEL TICKET DIGITAL */}
      <ComprobanteModal datosReserva={reservaConfirmada} onClose={() => setReservaConfirmada(null)} />

    </div>
  );
};

export default Servicio;