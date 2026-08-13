import React, { useState, useEffect } from 'react';

const PlatosAdmin = () => {
  const [platos, setPlatos] = useState([]);
  const [nuevoPlato, setNuevaPlato] = useState({
    nombre: '',
    categoria: 'Especialidades',
    precio: '',
    precio_oferta: '',
    stock: 10,
    img: '/img/ceviche clasico.jpeg'
  });
  const [mensaje, setMensaje] = useState('');

  const listaPlatillosBase = [
    { id: 1, nombre: "Ceviche Clásico", categoria: "Ceviches", precio: 38, precio_oferta: null, stock: 15, estado: "Disponible", img: "/img/ceviche clasico.jpeg", desc: "Pescado fresco marinado en limón del norte, cebolla y ají limo." },
    { id: 2, nombre: "Ceviche Mixto", categoria: "Ceviches", precio: 45, precio_oferta: 20, stock: 10, estado: "Disponible", img: "/img/ceviche mixto.jpeg", desc: "Combinación de pescado fresco, mixtura de mariscos y conchas." },
    { id: 3, nombre: "Ceviche Mixto Especial", categoria: "Ceviches", precio: 49, precio_oferta: null, stock: 8, estado: "Disponible", img: "/img/ceviche mixto especial.jpeg", desc: "Nuestra selección premium de mariscos del litoral con toque del chef." },
    { id: 4, nombre: "Arroz con Mariscos", categoria: "Calientes", precio: 42, precio_oferta: null, stock: 12, estado: "Disponible", img: "/img/arroz con marisco.jpeg", desc: "Arroz criollo sazonado con ají panca y abundante mixtura marina." },
    { id: 5, nombre: "Causa Acevichada", categoria: "Entradas", precio: 35, precio_oferta: null, stock: 5, estado: "Disponible", img: "/img/causa acevichada.jpeg", desc: "Masa de papa amarilla rellena de cangrejo y coronada con ceviche." },
    { id: 6, nombre: "Chicharrón de Calamar", categoria: "Frituras", precio: 38, precio_oferta: null, stock: 0, estado: "Agotado", img: "/img/chicharron de calamar.jpeg", desc: "Anillos de calamar crujientes acompañados de yuca frita." },
    { id: 7, nombre: "Leche de Tigre", categoria: "Entradas", precio: 22, precio_oferta: null, stock: 20, estado: "Disponible", img: "/img/leche de tigre.jpeg", desc: "Concentrado de ceviche puro, trozos de pescado y canchita serrana." },
    { id: 8, nombre: "Ceviche de Camarones", categoria: "Ceviches", precio: 52, precio_oferta: null, stock: 6, estado: "Disponible", img: "/img/ceviche de camarones.jpeg", desc: "Colitas de camarón seleccionadas cocidas al limón en su punto." },
    { id: 9, nombre: "Ceviche de Pulpo", categoria: "Ceviches", precio: 48, precio_oferta: null, stock: 7, estado: "Disponible", img: "/img/ceviche de pulpo.jpeg", desc: "Cortes finos de pulpo tierno marinados en limón norteño." },
    { id: 10, nombre: "Ceviche de Tigre", categoria: "Ceviches", precio: 25, precio_oferta: null, stock: 15, estado: "Disponible", img: "/img/ceviche de tigre.jpeg", desc: "Trozos de pescado sumergidos en nuestra mejor leche de tigre." },
    { id: 11, nombre: "Coctel de Camarón", categoria: "Entradas", precio: 36, precio_oferta: null, stock: 9, estado: "Disponible", img: "/img/coctel de camaron.jpeg", desc: "Colitas de camarón frescas servidas con palta y salsa golf." },
    { id: 12, nombre: "Ceviche de Parihuela", categoria: "Calientes", precio: 55, precio_oferta: null, stock: 4, estado: "Disponible", img: "/img/ceviche de parihuela.jpeg", desc: "Explosión concentrada con la esencia de los mejores mariscos." }
  ];

  useEffect(() => {
    const guardados = JSON.parse(localStorage.getItem('platos_carta_admin'));
    if (guardados && guardados.length > 0) {
      setPlatos(guardados);
    } else {
      setPlatos(listaPlatillosBase);
      localStorage.setItem('platos_carta_admin', JSON.stringify(listaPlatillosBase));
    }
  }, []);

  const guardarCambiosLocal = (nuevaLista) => {
    setPlatos(nuevaLista);
    localStorage.setItem('platos_carta_admin', JSON.stringify(nuevaLista));
  };

  // AGREGAR NUEVO PLATO CON VALIDACIÓN ANTI-DUPLICADOS
  const handleCrearPlato = (e) => {
    e.preventDefault();

    const existeDuplicado = platos.some(
      p => p.nombre.trim().toLowerCase() === nuevoPlato.nombre.trim().toLowerCase()
    );

    if (existeDuplicado) {
      alert(`⚠️ Error: El plato "${nuevoPlato.nombre}" ya existe en la carta. Por favor utiliza un nombre diferente.`);
      return;
    }

    const nuevoObj = {
      id: Date.now(),
      nombre: nuevoPlato.nombre.trim(),
      categoria: nuevoPlato.categoria,
      precio: Number(nuevoPlato.precio),
      precio_oferta: nuevoPlato.precio_oferta ? Number(nuevoPlato.precio_oferta) : null,
      stock: Number(nuevoPlato.stock),
      estado: Number(nuevoPlato.stock) > 0 ? "Disponible" : "Agotado",
      img: nuevoPlato.img,
      desc: "Especialidad preparada al instante con los mejores ingredientes marinos."
    };

    const listaActualizada = [nuevoObj, ...platos];
    guardarCambiosLocal(listaActualizada);

    setMensaje(`✅ ¡Plato "${nuevoPlato.nombre}" agregado con éxito!`);
    setNuevaPlato({ nombre: '', categoria: 'Especialidades', precio: '', precio_oferta: '', stock: 10, img: '/img/ceviche clasico.jpeg' });
    setTimeout(() => setMensaje(''), 4000);
  };

  // EDITAR PRECIO DE OFERTA
  const handleEditarOferta = (id, oferta) => {
    const listaActualizada = platos.map(p => {
      if (p.id === id) {
        return { ...p, precio_oferta: oferta ? Number(oferta) : null };
      }
      return p;
    });
    guardarCambiosLocal(listaActualizada);
  };

  // EDITAR STOCK DINÁMICAMENTE
  const handleEditarStock = (id, nuevoStock) => {
    const numStock = Math.max(0, Number(nuevoStock));
    const listaActualizada = platos.map(p => {
      if (p.id === id) {
        return { 
          ...p, 
          stock: numStock,
          estado: numStock === 0 ? "Agotado" : p.estado 
        };
      }
      return p;
    });
    guardarCambiosLocal(listaActualizada);
  };

  // ALTERNAR ESTADO (DISPONIBLE / AGOTADO) CON UN CLIC
  const toggleEstadoPlato = (id) => {
    const listaActualizada = platos.map(p => {
      if (p.id === id) {
        const nuevoEstado = p.estado === "Disponible" ? "Agotado" : "Disponible";
        return { 
          ...p, 
          estado: nuevoEstado,
          stock: nuevoEstado === "Agotado" ? 0 : (p.stock === 0 ? 10 : p.stock)
        };
      }
      return p;
    });
    guardarCambiosLocal(listaActualizada);
  };

  return (
    <div style={{ color: '#fff', padding: '10px' }}>
      <h2>🍽️ Gestión de Carta, Precios de Oferta y Stock</h2>
      <p style={{ color: '#94a3b8' }}>Agrega nuevos platillos, modifica el inventario de porciones y cambia el estado de disponibilidad en tiempo real.</p>

      {mensaje && (
        <div style={{ background: '#16a34a', color: '#fff', padding: '12px 20px', borderRadius: '8px', fontWeight: 'bold', marginBottom: '20px' }}>
          {mensaje}
        </div>
      )}

      {/* SECCIÓN 1: AGREGAR NUEVO PLATO */}
      <div style={{ background: '#1e293b', padding: '20px', borderRadius: '12px', border: '1px solid #334155', marginBottom: '30px' }}>
        <h3 style={{ margin: '0 0 15px 0', color: '#f59e0b' }}>➕ Registrar Nuevo Plato en la Carta</h3>
        <form onSubmit={handleCrearPlato} style={{ display: 'flex', flexWrap: 'wrap', gap: '15px', alignItems: 'center' }}>
          <input 
            type="text" 
            placeholder="Nombre del Plato (Ej: Ceviche Aeropuerto)" 
            value={nuevoPlato.nombre} 
            onChange={(e) => setNuevaPlato({ ...nuevoPlato, nombre: e.target.value })}
            required 
            style={{ padding: '10px', borderRadius: '6px', border: '1px solid #475569', background: '#0f172a', color: '#fff', flex: '1 1 200px' }}
          />

          <input 
            type="number" 
            step="0.10"
            placeholder="Precio Regular (S/.)" 
            value={nuevoPlato.precio} 
            onChange={(e) => setNuevaPlato({ ...nuevoPlato, precio: e.target.value })}
            required 
            style={{ padding: '10px', borderRadius: '6px', border: '1px solid #475569', background: '#0f172a', color: '#fff', width: '150px' }}
          />

          <input 
            type="number" 
            step="0.10"
            placeholder="Precio Oferta (Opcional)" 
            value={nuevoPlato.precio_oferta} 
            onChange={(e) => setNuevaPlato({ ...nuevoPlato, precio_oferta: e.target.value })}
            style={{ padding: '10px', borderRadius: '6px', border: '1px solid #475569', background: '#0f172a', color: '#fff', width: '150px' }}
          />

          <input 
            type="number" 
            placeholder="Stock Inicial" 
            value={nuevoPlato.stock} 
            onChange={(e) => setNuevaPlato({ ...nuevoPlato, stock: e.target.value })}
            required 
            style={{ padding: '10px', borderRadius: '6px', border: '1px solid #475569', background: '#0f172a', color: '#fff', width: '110px' }}
          />

          <button 
            type="submit" 
            style={{ background: '#e65c2b', color: '#fff', border: 'none', padding: '10px 20px', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer' }}
          >
            Guardar Plato
          </button>
        </form>
      </div>

      {/* SECCIÓN 2: TABLA DE PLATOS EDITABLE */}
      <div style={{ background: '#1e293b', padding: '20px', borderRadius: '12px', border: '1px solid #334155' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', color: '#fff' }}>
          <thead>
            <tr style={{ borderBottom: '2px solid #334155', color: '#f59e0b' }}>
              <th style={{ padding: '10px' }}>Producto</th>
              <th style={{ padding: '10px' }}>Precio Regular</th>
              <th style={{ padding: '10px' }}>Precio Oferta</th>
              <th style={{ padding: '10px' }}>Stock (Porciones)</th>
              <th style={{ padding: '10px' }}>Estado (Clic para cambiar)</th>
            </tr>
          </thead>
          <tbody>
            {platos.map(p => (
              <tr key={p.id} style={{ borderBottom: '1px solid #334155' }}>
                <td style={{ padding: '10px', fontWeight: 'bold' }}>{p.nombre}</td>
                <td style={{ padding: '10px', color: '#e65c2b', fontWeight: 'bold' }}>S/. {Number(p.precio).toFixed(2)}</td>
                <td style={{ padding: '10px' }}>
                  <input 
                    type="number" 
                    placeholder="Sin oferta"
                    value={p.precio_oferta || ''} 
                    onChange={(e) => handleEditarOferta(p.id, e.target.value)}
                    style={{ padding: '6px', borderRadius: '4px', border: '1px solid #475569', background: '#0f172a', color: '#16a34a', fontWeight: 'bold', width: '100px' }}
                  />
                </td>
                <td style={{ padding: '10px' }}>
                  <input 
                    type="number" 
                    min="0"
                    value={p.stock !== undefined ? p.stock : 0} 
                    onChange={(e) => handleEditarStock(p.id, e.target.value)}
                    style={{ padding: '6px', borderRadius: '4px', border: '1px solid #475569', background: '#0f172a', color: '#fff', fontWeight: 'bold', width: '80px' }}
                  /> und.
                </td>
                <td style={{ padding: '10px' }}>
                  <button
                    type="button"
                    onClick={() => toggleEstadoPlato(p.id)}
                    style={{
                      background: p.estado === "Disponible" && p.stock > 0 ? '#16a34a' : '#dc2626',
                      color: '#fff',
                      border: 'none',
                      padding: '6px 12px',
                      borderRadius: '6px',
                      fontSize: '0.85rem',
                      fontWeight: 'bold',
                      cursor: 'pointer'
                    }}
                  >
                    {p.estado === "Disponible" && p.stock > 0 ? '🟢 Disponible' : '🔴 Agotado'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default PlatosAdmin;