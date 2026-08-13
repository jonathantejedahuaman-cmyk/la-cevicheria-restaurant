import React from 'react';

const Footer = () => {
  return (
    <footer className="footer-figma">
      <div className="footer-grid-figma">
        <div className="footer-col-figma">
          <h3>🐟 La Cevichería</h3>
          <p>Sabor auténtico del mar peruano en cada plato. Ingredientes frescos, tradición y amor por la cocina marina desde 1995.</p>
          <div className="footer-socials-figma">
            <span>📸 Instagram</span> · <span>📘 Facebook</span>
          </div>
        </div>
        
        <div className="footer-col-figma">
          <h4>Horarios</h4>
          <p><b>Lunes – Sábado:</b> 10:00am – 6:00pm</p>
          <p><b>Domingos:</b> 10:00am – 6:00pm</p>
        </div>

        <div className="footer-col-figma">
          <h4>Contacto</h4>
          <p>📍 Av. La Marina 2550, San Miguel, Lima</p>
          <p>📞 +51 987 654 321</p>
          <p>✉️ hola@lacevicheria.pe</p>
        </div>
      </div>
      <div className="footer-bottom-figma">
        <p>© 2026 La Cevichería - Todos los derechos reservados.</p>
      </div>
    </footer>
  );
};

export default Footer;