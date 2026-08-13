import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';

const Inicio = () => {
  // Platillos base para las especialidades de la vista Inicio
  const especialidadesBase = [
    { 
      id: 1, 
      nombre: "Ceviche Clásico", 
      precio: 38, 
      img: "/img/ceviche clasico.jpeg", 
      desc: "El orgullo de la casa. Pescado fresco marinado en limón del norte, cebolla y ají limo." 
    },
    { 
      id: 4, 
      nombre: "Arroz con Mariscos", 
      precio: 42, 
      img: "/img/arroz con marisco.jpeg", 
      desc: "Arroz criollo sazonado con ají panca, culantro y abundante mixtura de mariscos al fuego." 
    },
    { 
      id: 5, 
      nombre: "Causa Acevichada", 
      precio: 35, 
      img: "/img/causa acevichada.jpeg", 
      desc: "Masa de papa amarilla con ají amarillo, rellena de pulpa de cangrejo y coronada con ceviche." 
    }
  ];

  const [especialidades, setEspecialidades] = useState(especialidadesBase);

  // Sincronización en tiempo real con lo configurado en PlatosAdmin (localStorage)
  const sincronizarEspecialidades = useCallback(() => {
    const platillosGuardados = JSON.parse(localStorage.getItem('platos_carta_admin'));
    if (platillosGuardados && platillosGuardados.length > 0) {
      const listaActualizada = especialidadesBase.map(platoBase => {
        const platoAdmin = platillosGuardados.find(p => p.id === platoBase.id);
        return platoAdmin ? {
          ...platoBase,
          nombre: platoAdmin.nombre || platoBase.nombre,
          precio: platoAdmin.precio || platoBase.precio,
          precio_oferta: platoAdmin.precio_oferta || platoAdmin.oferta || null
        } : platoBase;
      });
      setEspecialidades(listaActualizada);
    }
  }, []);

  useEffect(() => {
    sincronizarEspecialidades();
    const handleFocus = () => sincronizarEspecialidades();
    window.addEventListener('focus', handleFocus);
    return () => window.removeEventListener('focus', handleFocus);
  }, [sincronizarEspecialidades]);

  return (
    <div className="page-figma-container">
      {/* SECCIÓN 1: HERO BANNER PRINCIPAL */}
      <header className="hero-figma">
        <div className="hero-content-figma">
          <span className="tagline-figma">DESDE 1995 • SAN MIGUEL • LIMA</span>
          <h1>El sabor auténtico <br /><span className="highlight-orange">del mar peruano</span></h1>
          <p>Ceviches frescos preparados al momento con ingredientes del día. Tradición marina en cada bocado.</p>
          <Link to="/pedidos" className="btn-orange-figma">Ver Carta</Link>
        </div>
      </header>

      {/* SECCIÓN 2: ¿QUIÉNES SOMOS? */}
      <section className="section-about-figma">
        <div className="about-grid-figma">
          <div className="about-text-figma">
            <span className="section-tag-figma">NUESTRA HISTORIA</span>
            <h2>¿Quiénes somos?</h2>
            <p>Somos una familia de pescadores y cocineros que desde 1995 llevamos el sabor auténtico del litoral peruano a tu mesa. Cada plato es una historia de tradición, cuidado y pasión por el mar.</p>
            <p>Trabajamos directamente con pescadores artesanales para garantizar la frescura de cada ingrediente. Nuestra leche de tigre se prepara diariamente con la receta que nos enseñó la abuela.</p>
            <Link to="/pedidos" className="btn-outline-figma">Explorar el Menú</Link>
          </div>
          <div className="about-image-container-figma">
            <img src="/img/cevicheria2.jpeg" alt="Nuestra tradición" className="about-img-figma" />
            <div className="badge-tradicion-figma">
              <h3>+27</h3>
              <p>Años de tradición</p>
            </div>
          </div>
        </div>
      </section>

      {/* SECCIÓN 3: ESPECIALIDADES DEL DÍA (DINÁMICO CON PRECIOS Y OFERTAS) */}
      <section className="section-specials-figma">
        <span className="section-tag-figma center">HOY EN LA COCINA</span>
        <h2 className="section-title-figma center">Especialidades del día</h2>
        
        <div className="specials-grid-figma">
          {especialidades.map((plato) => {
            const tieneOferta = plato.precio_oferta && Number(plato.precio_oferta) > 0;

            return (
              <div key={plato.id} className="card-special-figma">
                <div style={{ position: 'relative' }}>
                  <img src={plato.img} alt={plato.nombre} />
                  {tieneOferta && (
                    <span style={{
                      position: 'absolute',
                      top: '10px',
                      right: '10px',
                      background: '#16a34a',
                      color: '#fff',
                      padding: '4px 10px',
                      borderRadius: '6px',
                      fontSize: '0.75rem',
                      fontWeight: 'bold'
                    }}>
                      🔥 OFERTA
                    </span>
                  )}
                </div>
                <div className="card-body-figma">
                  <span className="card-tag-figma">ESPECIAL DE HOY</span>
                  <h3>{plato.nombre}</h3>
                  <p>{plato.desc}</p>
                  <div className="card-footer-figma" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    
                    {/* RENDERIZADO DINÁMICO DE PRECIO Y OFERTA */}
                    <div>
                      {tieneOferta ? (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <span style={{ textDecoration: 'line-through', color: '#94a3b8', fontSize: '0.85rem' }}>
                            S/. {Number(plato.precio).toFixed(2)}
                          </span>
                          <span className="price-figma" style={{ color: '#16a34a', fontWeight: 'bold' }}>
                            🔥 S/. {Number(plato.precio_oferta).toFixed(2)}
                          </span>
                        </div>
                      ) : (
                        <span className="price-figma">S/. {Number(plato.precio).toFixed(2)}</span>
                      )}
                    </div>

                    <Link to="/pedidos" className="btn-sm-orange">Pedir ahora</Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* SECCIÓN 4: OPINIONES EN LÍNEA */}
      <section className="section-reviews-figma">
        <span className="section-tag-figma center">LO QUE DICEN NUESTROS CLIENTES</span>
        <h2 className="section-title-figma center">Opiniones</h2>
        
        <div className="reviews-grid-figma">
          <div className="review-card-figma">
            <div className="stars-figma">⭐⭐⭐⭐⭐</div>
            <p>"El mejor ceviche que he probado en Lima. La leche de tigre es increíble, se nota que usan ingredientes frescos del día."</p>
            <div className="review-user-figma">
              <span className="user-avatar-figma">MG</span>
              <strong>María García</strong>
            </div>
          </div>

          <div className="review-card-figma">
            <div className="stars-figma">⭐⭐⭐⭐⭐</div>
            <p>"El combo familiar nos alcanzó para toda la familia. Precios justos y porciones generosas. ¡100% recomendado!"</p>
            <div className="review-user-figma">
              <span className="user-avatar-figma">CR</span>
              <strong>Carlos Rodríguez</strong>
            </div>
          </div>

          <div className="review-card-figma">
            <div className="stars-figma">⭐⭐⭐⭐☆</div>
            <p>"Ambiente acogedor, atención rápida y la comida divina. El arroz con mariscos es de otro nivel. Volvería siempre."</p>
            <div className="review-user-figma">
              <span className="user-avatar-figma">AF</span>
              <strong>Ana Flores</strong>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Inicio;