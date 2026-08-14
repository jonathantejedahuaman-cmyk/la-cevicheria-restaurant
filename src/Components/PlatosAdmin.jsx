import React, { useState, useEffect } from 'react';

const PlatosAdmin = () => {
  // Cargar carta inicial o desde localStorage
  const cartaBase = [
    { id: 1, nombre: "Ceviche Clásico", precio: 38, precio_oferta: 0, es_oferta: false, stock: 15, img: "/img/ceviche clasico.jpeg", desc: "Pescado fresco marinado en limón del norte.", estado: "Disponible" },
    { id: 2, nombre: "Ceviche Mixto Especial", precio: 49, precio_oferta: 39.90, es_oferta: true, stock: 10, img: "/img/ceviche mixto especial.jpeg", desc: "Pescado fresco, mixtura de mariscos y conchas.", estado: "Disponible" },
    { id: 3, nombre: "Arroz con Mariscos", precio: 42, precio_oferta: 0, es_oferta: false, stock: 12, img: "/img/arroz con marisco.jpeg", desc: "Arroz criollo sazonado con ají panca.", estado: "Disponible" }
  ];

  const [platos, setPlatos] = useState(() => {
    return JSON.parse(localStorage.getItem('platos_carta_admin')) || cartaBase;
  });

  const [nuevoPlato, setNuevoPlato] = useState({
    nombre: '',
    precio: '',
    precio_oferta: '',
    es_oferta: false,
    stock: 15,
    desc: '',
    img: ''
  });

  const [vistaPreviaImg, setVistaPreviaImg] = useState('');

  // Guardar en localStorage cada vez que la carta cambie
  useEffect(() => {
    localStorage.setItem('platos_carta_admin', JSON.stringify(platos));
  }, [platos]);

  // MANEJAR CARGA DE IMAGEN DESDE LA PC (LECTOR BASE64)
  const handleImagenChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) { // Límite de 2MB
        alert("⚠️ La imagen es muy pesada. Por favor selecciona una imagen menor a 2MB.");
        return;
      }

      const reader = new FileReader();
      reader.onloadend = () => {
        setVistaPreviaImg(reader.result);
        setNuevoPlato(prev => ({ ...prev, img: reader.result }));
      };
      reader.readAsDataURL(file);
    }
  };

  // REGISTRAR NUEVO PLATO/BEBIDA CON VALIDACIÓN ANTI-DUPLICADOS
  const handleSubmit = (e) => {
    e.preventDefault();

    if (!nuevoPlato.nombre || !nuevoPlato.precio) {
      alert("⚠️ Completa al menos el nombre y el precio regular.");
      return;
    }

    // VALIDACIÓN ANTI-DUPLICIDAD
    const nombreLimpio = nuevoPlato.nombre.trim().toLowerCase();
    const existePlato = platos.some(p => p.nombre.trim().toLowerCase() === nombreLimpio);

    if (existePlato) {
      alert(`⚠️ El platillo o bebida "${nuevoPlato.nombre.trim()}" ya existe en la carta. Utiliza un nombre diferente o edita el existente.`);
      return;
    }

    if (nuevoPlato.es_oferta && (!nuevoPlato.precio_oferta || Number(nuevoPlato.precio_oferta) >= Number(nuevoPlato.precio))) {
      alert("⚠️ El precio de oferta debe ser menor al precio regular.");
      return;
    }

    const cantStock = Number(nuevoPlato.stock) >= 0 ? Number(nuevoPlato.stock) : 0;

    const platoObj = {
      id: Date.now(),
      nombre: nuevoPlato.nombre.trim(),
      precio: Number(nuevoPlato.precio),
      precio_oferta: nuevoPlato.es_oferta ? Number(nuevoPlato.precio_oferta) : 0,
      es_oferta: nuevoPlato.es_oferta,
      stock: cantStock,
      desc: nuevoPlato.desc || 'Platillo especial de la casa.',
      img: nuevoPlato.img || '/img/ceviche clasico.jpeg',
      estado: cantStock > 0 ? 'Disponible' : 'Agotado'
    };

    const listaActualizada = [platoObj, ...platos];
    setPlatos(listaActualizada);

    // Limpiar formulario
    setNuevoPlato({ nombre: '', precio: '', precio_oferta: '', es_oferta: false, stock: 15, desc: '', img: '' });
    setVistaPreviaImg('');
    alert("✅ Platillo agregado exitosamente a la carta.");
  };

  // CAMBIAR/EDITAR EL STOCK DE UN PLATO EXISTENTE
  const cambiarStockPlato = (id) => {
    const plato = platos.find(p => p.id === id);
    if (!plato) return;

    const nuevoStockInput = prompt(`Ingresa la nueva cantidad en STOCK para "${plato.nombre}":`, plato.stock);

    if (nuevoStockInput !== null && !isNaN(nuevoStockInput) && nuevoStockInput.trim() !== '') {
      const nuevoStock = Math.max(0, parseInt(nuevoStockInput, 10));
      const listaActualizada = platos.map(p => {
        if (p.id === id) {
          return {
            ...p,
            stock: nuevoStock,
            estado: nuevoStock === 0 ? 'Agotado' : 'Disponible'
          };
        }
        return p;
      });
      setPlatos(listaActualizada);
    }
  };

  // ACTIVAR / DESACTIVAR / MODIFICAR OFERTA
  const toggleOfertaPlato = (id) => {
    const plato = platos.find(p => p.id === id);
    if (!plato) return;

    if (plato.es_oferta) {
      const listaActualizada = platos.map(p => p.id === id ? { ...p, es_oferta: false, precio_oferta: 0 } : p);
      setPlatos(listaActualizada);
    } else {
      const nuevoPrecio = prompt(`Ingresa el PRECIO DE OFERTA para "${plato.nombre}" (Precio normal: S/. ${plato.precio}):`, (plato.precio * 0.85).toFixed(2));
      
      if (nuevoPrecio !== null && Number(nuevoPrecio) > 0 && Number(nuevoPrecio) < plato.precio) {
        const listaActualizada = platos.map(p => p.id === id ? { ...p, es_oferta: true, precio_oferta: Number(nuevoPrecio) } : p);
        setPlatos(listaActualizada);
      } else if (nuevoPrecio !== null) {
        alert("⚠️ El precio de oferta debe ser un número válido y menor al precio regular.");
      }
    }
  };

  // CAMBIAR ESTADO DE STOCK/AGOTADO RÁPIDO
  const toggleEstado = (id) => {
    const listaActualizada = platos.map(p => {
      if (p.id === id) {
        const nuevoE = p.estado === 'Agotado' ? 'Disponible' : 'Agotado';
        return { ...p, estado: nuevoE, stock: nuevoE === 'Agotado' ? 0 : 10 };
      }
      return p;
    });
    setPlatos(listaActualizada);
  };

  // ELIMINAR PLATO
  const eliminarPlato = (id) => {
    if (window.confirm("¿Seguro que deseas eliminar este elemento de la carta?")) {
      const listaActualizada = platos.filter(p => p.id !== id);
      setPlatos(listaActualizada);
    }
  };

  return (
    <div style={{ padding: '30px', color: '#f8fafc' }}>
      <h2>🍲 Gestión de Carta, Stock, Ofertas y Platos</h2>
      <p style={{ color: '#94a3b8', marginBottom: '25px' }}>
        Administra las porciones disponibles (stock), aplica precios promocionales y sube fotos desde tu PC.
      </p>

      {/* FORMULARIO DE REGISTRO */}
      <div style={{ background: '#1e293b', padding: '25px', borderRadius: '12px', border: '1px solid #334155', marginBottom: '35px' }}>
        <h3 style={{ margin: '0 0 20px 0', fontSize: '1.1rem', color: '#f8fafc' }}>➕ Agregar Nuevo Platillo o Bebida</h3>
        
        <form onSubmit={handleSubmit} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
          <div>
            <label style={{ display: 'block', fontSize: '0.85rem', color: '#94a3b8', marginBottom: '5px' }}>Nombre del Plato / Bebida</label>
            <input
              type="text"
              placeholder="Ej: Chicha Morada 1L / Ceviche Especial"
              value={nuevoPlato.nombre}
              onChange={(e) => setNuevoPlato({ ...nuevoPlato, nombre: e.target.value })}
              required
              style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #475569', background: '#0f172a', color: '#fff' }}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.85rem', color: '#94a3b8', marginBottom: '5px' }}>Precio Regular (S/.)</label>
              <input
                type="number"
                step="0.5"
                placeholder="Ej: 45.00"
                value={nuevoPlato.precio}
                onChange={(e) => setNuevoPlato({ ...nuevoPlato, precio: e.target.value })}
                required
                style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #475569', background: '#0f172a', color: '#fff' }}
              />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '0.85rem', color: '#94a3b8', marginBottom: '5px' }}>📦 Stock de Porciones</label>
              <input
                type="number"
                min="0"
                placeholder="Ej: 15"
                value={nuevoPlato.stock}
                onChange={(e) => setNuevoPlato({ ...nuevoPlato, stock: e.target.value })}
                required
                style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #38bdf8', background: '#0f172a', color: '#38bdf8', fontWeight: 'bold' }}
              />
            </div>
          </div>

          {/* CONFIGURACIÓN DE OFERTA */}
          <div style={{ gridColumn: 'span 2', background: '#0f172a', padding: '15px', borderRadius: '8px', border: '1px solid #334155', display: 'flex', alignItems: 'center', gap: '20px', flexWrap: 'wrap' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', color: '#f8fafc', fontWeight: 'bold' }}>
              <input
                type="checkbox"
                checked={nuevoPlato.es_oferta}
                onChange={(e) => setNuevoPlato({ ...nuevoPlato, es_oferta: e.target.checked })}
                style={{ width: '18px', height: '18px', accentColor: '#e65c2b', cursor: 'pointer' }}
              />
              🔥 ¿Activar Precio de Oferta Promocional?
            </label>

            {nuevoPlato.es_oferta && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <span style={{ fontSize: '0.85rem', color: '#94a3b8' }}>Precio Promocional (S/.):</span>
                <input
                  type="number"
                  step="0.5"
                  placeholder="Ej: 38.00"
                  value={nuevoPlato.precio_oferta}
                  onChange={(e) => setNuevoPlato({ ...nuevoPlato, precio_oferta: e.target.value })}
                  required={nuevoPlato.es_oferta}
                  style={{ width: '120px', padding: '8px', borderRadius: '6px', border: '1px solid #22c55e', background: '#1e293b', color: '#22c55e', fontWeight: 'bold' }}
                />
              </div>
            )}
          </div>

          <div style={{ gridColumn: 'span 2' }}>
            <label style={{ display: 'block', fontSize: '0.85rem', color: '#94a3b8', marginBottom: '5px' }}>Descripción Corta</label>
            <textarea
              placeholder="Ingredientes o detalles principales..."
              rows="2"
              value={nuevoPlato.desc}
              onChange={(e) => setNuevoPlato({ ...nuevoPlato, desc: e.target.value })}
              style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #475569', background: '#0f172a', color: '#fff', resize: 'vertical' }}
            />
          </div>

          {/* CARGA DE FOTO DESDE PC */}
          <div style={{ gridColumn: 'span 2', background: '#0f172a', padding: '15px', borderRadius: '8px', border: '1px dashed #475569', display: 'flex', alignItems: 'center', gap: '20px' }}>
            <div style={{ flexGrow: 1 }}>
              <label style={{ display: 'block', fontSize: '0.9rem', color: '#f8fafc', fontWeight: 'bold', marginBottom: '5px' }}>
                📷 Cargar Imagen Referencial desde tu PC
              </label>
              <input
                type="file"
                accept="image/*"
                onChange={handleImagenChange}
                style={{ color: '#94a3b8', fontSize: '0.85rem', cursor: 'pointer' }}
              />
            </div>

            {vistaPreviaImg && (
              <div style={{ textAlign: 'center' }}>
                <span style={{ fontSize: '0.75rem', color: '#a7f3d0', display: 'block', marginBottom: '4px' }}>Vista Previa:</span>
                <img
                  src={vistaPreviaImg}
                  alt="Vista previa"
                  style={{ width: '65px', height: '65px', objectFit: 'cover', borderRadius: '8px', border: '2px solid #e65c2b' }}
                />
              </div>
            )}
          </div>

          <div style={{ gridColumn: 'span 2', textAlign: 'right' }}>
            <button
              type="submit"
              style={{ background: '#e65c2b', color: '#fff', border: 'none', padding: '12px 25px', borderRadius: '8px', fontWeight: 'bold', cursor: 'pointer', fontSize: '0.95rem' }}
            >
              🚀 Guardar en la Carta
            </button>
          </div>
        </form>
      </div>

      {/* LISTADO DE LA CARTA ACTUAL */}
      <div style={{ background: '#1e293b', padding: '25px', borderRadius: '12px', border: '1px solid #334155' }}>
        <h3 style={{ margin: '0 0 20px 0', fontSize: '1.1rem', color: '#f8fafc' }}>📋 Platos y Bebidas Registrados</h3>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: '20px' }}>
          {platos.map((p) => {
            const tieneOferta = p.es_oferta && Number(p.precio_oferta) > 0;

            return (
              <div key={p.id} style={{ background: '#0f172a', border: tieneOferta ? '1px solid #22c55e' : '1px solid #334155', borderRadius: '10px', overflow: 'hidden', display: 'flex', flexDirection: 'column', position: 'relative' }}>
                {tieneOferta && (
                  <span style={{ position: 'absolute', top: '10px', right: '10px', background: '#22c55e', color: '#fff', padding: '4px 8px', borderRadius: '6px', fontSize: '0.7rem', fontWeight: 'bold' }}>
                    🔥 EN OFERTA
                  </span>
                )}
                
                <img src={p.img} alt={p.nombre} style={{ width: '100%', height: '140px', objectFit: 'cover' }} />
                
                <div style={{ padding: '15px', flexGrow: 1, display: 'flex', flexDirection: 'column' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '5px' }}>
                    <strong style={{ fontSize: '1rem', color: '#fff' }}>{p.nombre}</strong>
                  </div>

                  {/* PRECIOS Y DESCUENTOS */}
                  <div style={{ marginBottom: '8px' }}>
                    {tieneOferta ? (
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span style={{ textDecoration: 'line-through', color: '#94a3b8', fontSize: '0.85rem' }}>
                          S/. {Number(p.precio).toFixed(2)}
                        </span>
                        <span style={{ color: '#22c55e', fontWeight: 'bold', fontSize: '1.05rem' }}>
                          🔥 S/. {Number(p.precio_oferta).toFixed(2)}
                        </span>
                      </div>
                    ) : (
                      <span style={{ color: '#38bdf8', fontWeight: 'bold', fontSize: '1rem' }}>
                        S/. {Number(p.precio).toFixed(2)}
                      </span>
                    )}
                  </div>

                  <p style={{ fontSize: '0.8rem', color: '#94a3b8', flexGrow: 1, margin: '0 0 10px 0' }}>{p.desc}</p>
                  
                  {/* CAJA DE CONTROL DE STOCK */}
                  <div style={{ background: '#1e293b', padding: '8px 12px', borderRadius: '6px', marginBottom: '12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', border: '1px solid #334155' }}>
                    <span style={{ fontSize: '0.8rem', color: '#cbd5e1' }}>
                      Stock: <strong style={{ color: p.stock > 0 ? '#38bdf8' : '#ef4444', fontSize: '0.95rem' }}>{p.stock}</strong> porciones
                    </span>
                    <button
                      onClick={() => cambiarStockPlato(p.id)}
                      style={{ background: '#0284c7', color: '#fff', border: 'none', padding: '4px 8px', borderRadius: '4px', fontSize: '0.72rem', fontWeight: 'bold', cursor: 'pointer' }}
                    >
                      ✏️ Editar Stock
                    </button>
                  </div>

                  {/* ACCIONES DEL ADMIN */}
                  <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                    <button
                      onClick={() => toggleOfertaPlato(p.id)}
                      style={{ flexGrow: 1, background: tieneOferta ? '#334155' : '#16a34a', color: '#fff', border: 'none', padding: '6px', borderRadius: '5px', fontWeight: 'bold', fontSize: '0.75rem', cursor: 'pointer' }}
                    >
                      {tieneOferta ? '❌ Quitar Oferta' : '🔥 Poner Oferta'}
                    </button>
                    <button
                      onClick={() => toggleEstado(p.id)}
                      style={{ background: p.estado === 'Agotado' ? '#10b981' : '#f59e0b', color: '#fff', border: 'none', padding: '6px', borderRadius: '5px', fontWeight: 'bold', fontSize: '0.75rem', cursor: 'pointer' }}
                    >
                      {p.estado === 'Agotado' ? 'Habilitar' : 'Agotar'}
                    </button>
                    <button
                      onClick={() => eliminarPlato(p.id)}
                      style={{ background: '#ef4444', color: '#fff', border: 'none', padding: '6px 8px', borderRadius: '5px', fontWeight: 'bold', fontSize: '0.75rem', cursor: 'pointer' }}
                    >
                      🗑️
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default PlatosAdmin;