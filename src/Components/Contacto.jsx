import React, { useState } from 'react';

const Contacto = () => {
  // Manejo el estado para los campos de mi formulario de sugerencias
  const [feedback, setFeedback] = useState({
    nombre: '',
    correo: '',
    tipo: 'sugerencia',
    mensaje: '',
    puntuacion: '5'
  });

  const [enviado, setEnviado] = useState(false);

  const handleChange = (e) => {
    setFeedback({
      ...feedback,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    // Simulo el envío de la calificación a la base de datos de la empresa
    setEnviado(true);
    // Registro en mi consola el feedback capturado para control de desarrollo
    console.log("Feedback enviado por el cliente:", feedback);
    // Limpio el formulario para dejarlo listo para otro mensaje
    setFeedback({ nombre: '', correo: '', tipo: 'sugerencia', mensaje: '', puntuacion: '5' });
    setTimeout(() => setEnviado(false), 5000);
  };

  return (
    <div className="contacto-page-container" style={{ marginTop: '120px', padding: '0 20px', minHeight: '70vh' }}>
      <div className="section-tag-figma center">BUZÓN DE ATENCIÓN</div>
      <h2 className="section-title-figma center" style={{ marginBottom: '20px' }}>Tu opinión nos ayuda a mejorar</h2>
      <p style={{ textAlign: 'center', color: '#5a6b67', maxWidth: '600px', margin: '0 auto 40px auto', fontSize: '1.05rem' }}>
        ¿Tienes alguna sugerencia, reclamo o felicitación sobre nuestra atención en San Miguel? Déjanos tu mensaje y califica tu experiencia.
      </p>

      <div className="formulario-box-figma" style={{ background: '#fff', padding: '40px', borderRadius: '12px', boxShadow: '0 4px 20px rgba(0,0,0,0.05)', maxWidth: '600px', margin: '0 auto 60px auto' }}>
        <form onSubmit={handleSubmit}>
          
          <div className="form-group">
            <label>Nombre Completo</label>
            <input type="text" name="nombre" value={feedback.nombre} onChange={handleChange} required placeholder="Ingresa tu nombre" />
          </div>

          <div className="form-group">
            <label>Correo Electrónico</label>
            <input type="email" name="correo" value={feedback.correo} onChange={handleChange} required placeholder="ejemplo@correo.com" />
          </div>

          <div className="form-group">
            <label>Tipo de Mensaje</label>
            <select name="tipo" value={feedback.tipo} onChange={handleChange} required>
              <option value="sugerencia">💡 Sugerencia para mejorar</option>
              <option value="felicitacion">✨ Felicitación al personal</option>
              <option value="queja">⚠️ Reclamo / Queja de servicio</option>
            </select>
          </div>

          <div className="form-group">
            <label>Calificación de la Experiencia</label>
            <select name="puntuacion" value={feedback.puntuacion} onChange={handleChange} required style={{ color: '#e65c2b', fontWeight: 'bold' }}>
              <option value="5">⭐⭐⭐⭐⭐ Excelente Servicio</option>
              <option value="4">⭐⭐⭐⭐ Muy Bueno</option>
              <option value="3">⭐⭐⭐ Regular</option>
              <option value="2">⭐⭐ Malo</option>
              <option value="1">⭐ Pésimo Servicio</option>
            </select>
          </div>

          <div className="form-group">
            <label>Mensaje / Detalle</label>
            <textarea name="mensaje" value={feedback.mensaje} onChange={handleChange} required placeholder="Escribe detalladamente tu sugerencia o comentario aquí..." rows="5" style={{ padding: '10px', border: '1px solid #cbd5e1', borderRadius: '6px', fontSize: '1rem', fontFamily: 'inherit', backgroundColor: '#f8fafc', resize: 'none' }}></textarea>
          </div>

          {enviado && (
            <div style={{ background: '#eefbf4', color: '#10b981', padding: '12px', borderRadius: '6px', fontWeight: 'bold', marginBottom: '20px', fontSize: '0.9rem', border: '1px solid #10b981', textAlign: 'center' }}>
              ✓ ¡Muchas gracias! Tu sugerencia y calificación han sido enviadas exitosamente al área de administración.
            </div>
          )}

          <button type="submit" className="btn-ingresar" style={{ background: '#0b221e', color: '#fff', cursor: 'pointer' }}>
            Enviar Comentario 
          </button>
        </form>
      </div>
    </div>
  );
};

export default Contacto;