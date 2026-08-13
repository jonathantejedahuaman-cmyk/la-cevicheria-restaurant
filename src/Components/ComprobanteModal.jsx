import React from 'react';

const ComprobanteModal = ({ datosReserva, onClose }) => {
  if (!datosReserva) return null;

  // Código único aleatorio de reserva
  const codigoReserva = datosReserva.codigo || `CEV-${Math.floor(1000 + Math.random() * 9000)}`;

  // Formatear mensaje para enviar a WhatsApp
  const mensajeWA = encodeURIComponent(
    `¡Hola! Confirmé mi reserva en La Cevichería.\n` +
    `📌 *Código:* ${codigoReserva}\n` +
    `👤 *Cliente:* ${datosReserva.nombre}\n` +
    `📅 *Fecha:* ${datosReserva.fecha}\n` +
    `🕒 *Hora:* ${datosReserva.hora}\n` +
    `🪑 *Mesa:* 0${datosReserva.mesa} (${datosReserva.personas} personas)\n` +
    (datosReserva.observaciones ? `📝 *Notas:* ${datosReserva.observaciones}\n` : '') +
    `\n¡Nos vemos pronto!`
  );

  const handleImprimir = () => {
    window.print();
  };

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: 'rgba(7, 34, 29, 0.75)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 2000,
      padding: '20px',
      backdropFilter: 'blur(4px)'
    }}>
      <div style={{
        background: '#ffffff',
        borderRadius: '16px',
        maxWidth: '420px',
        width: '100%',
        padding: '30px',
        boxShadow: '0 20px 40px rgba(0,0,0,0.3)',
        textAlign: 'center',
        position: 'relative',
        borderTop: '6px solid #e65c2b'
      }}>
        
        {/* Encabezado */}
        <div style={{ fontSize: '2.5rem', marginBottom: '10px' }}>🎉</div>
        <h3 style={{ margin: '0 0 5px 0', color: '#07221d', fontSize: '1.4rem' }}>¡Reserva Confirmada!</h3>
        <p style={{ margin: '0 0 20px 0', color: '#5a6b67', fontSize: '0.85rem' }}>
          Se ha enviado un correo de confirmación a: <br />
          <strong style={{ color: '#07221d' }}>{datosReserva.email}</strong>
        </p>

        {/* Ticket Box */}
        <div style={{
          background: '#f8fafc',
          border: '1px dashed #cbd5e1',
          borderRadius: '12px',
          padding: '20px',
          textAlign: 'left',
          marginBottom: '20px',
          fontSize: '0.9rem'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px', borderBottom: '1px solid #e2e8f0', paddingBottom: '8px' }}>
            <span style={{ color: '#64748b', fontWeight: 'bold' }}>CÓDIGO:</span>
            <span style={{ color: '#e65c2b', fontWeight: 'bold', letterSpacing: '1px' }}>#{codigoReserva}</span>
          </div>
          
          <p style={{ margin: '6px 0', color: '#334155' }}>👤 <strong>Cliente:</strong> {datosReserva.nombre}</p>
          <p style={{ margin: '6px 0', color: '#334155' }}>📅 <strong>Fecha:</strong> {datosReserva.fecha}</p>
          <p style={{ margin: '6px 0', color: '#334155' }}>🕒 <strong>Hora:</strong> {datosReserva.hora}</p>
          <p style={{ margin: '6px 0', color: '#334155' }}>🪑 <strong>Mesa Asignada:</strong> Mesa 0{datosReserva.mesa}</p>
          <p style={{ margin: '6px 0', color: '#334155' }}>👥 <strong>N° Asientos:</strong> {datosReserva.personas} personas</p>

          {/* Bloque de Notas opcionales dentro del recuadro */}
          {datosReserva.observaciones && (
            <p style={{ margin: '10px 0 0 0', color: '#334155', fontStyle: 'italic', background: '#e2e8f0', padding: '8px', borderRadius: '6px', fontSize: '0.82rem' }}>
              📝 <strong>Notas:</strong> {datosReserva.observaciones}
            </p>
          )}
        </div>

        {/* Botones de Acción */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <a
            href={`https://wa.me/?text=${mensajeWA}`}
            target="_blank"
            rel="noopener noreferrer"
            style={{
              background: '#25D366',
              color: '#fff',
              padding: '10px',
              borderRadius: '8px',
              textDecoration: 'none',
              fontWeight: 'bold',
              fontSize: '0.9rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px'
            }}
          >
            📱 Guardar / Enviar a WhatsApp
          </a>

          <button
            onClick={handleImprimir}
            style={{
              background: '#0f172a',
              color: '#fff',
              border: 'none',
              padding: '10px',
              borderRadius: '8px',
              fontWeight: 'bold',
              cursor: 'pointer',
              fontSize: '0.9rem'
            }}
          >
            🖨️ Imprimir / Descargar Ticket
          </button>

          <button
            onClick={onClose}
            style={{
              background: 'transparent',
              color: '#64748b',
              border: 'none',
              padding: '8px',
              cursor: 'pointer',
              fontSize: '0.85rem',
              marginTop: '5px'
            }}
          >
            Cerrar ventana
          </button>
        </div>

      </div>
    </div>
  );
};

export default ComprobanteModal;