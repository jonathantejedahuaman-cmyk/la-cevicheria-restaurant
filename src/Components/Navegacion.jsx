import React from 'react';
import { Link } from 'react-router-dom';

const Navegacion = () => {
  return (
    <nav className="navbar-figma">
      <div className="logo-figma">
        <span className="icon-fish">🐟</span>
        <span>La Cevichería</span>
      </div>
      <ul className="nav-links-figma">
        <li><Link to="/">Inicio</Link></li>
        {/*  integrar la pestaña de Pedidos/Menú */}
        <li><Link to="/pedidos">Pedidos</Link></li>
        <li><Link to="/reservas">Reservar Mesa</Link></li>
        <li><Link to="/contacto">Contacto</Link></li>
        <Link to="/login" className="btn-admin-nav">
  🔐 Panel Admin
</Link>
      </ul>
    </nav>
  );
};

export default Navegacion;