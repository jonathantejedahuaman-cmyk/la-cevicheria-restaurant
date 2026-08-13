import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LayoutDashboard, Utensils, CalendarDays, LogOut } from 'lucide-react';

const Panelmenu = () => {
  const navigate = useNavigate();

  const cerrarSesion = () => {
    alert("Cerrando sesión administrativa...");
    navigate('/');
  };

  return (
    <div className="panel-menu">
      <div className="panel-logo">
        <h3>Admin Cevicheria</h3>
        <span>Panel de Control</span>
      </div>
      <ul className="menu-links">
        <li>
          <Link to="/admin">
            <LayoutDashboard size={20} />
            <span>Dashboard</span>
          </Link>
        </li>
        <li>
          <Link to="/admin/platos">
            <Utensils size={20} />
            <span>Gestionar Carta</span>
          </Link>
        </li>
        <li>
          <Link to="/admin/reservas">
            <CalendarDays size={20} />
            <span>Ver Reservas</span>
          </Link>
        </li>
      </ul>
      <button onClick={cerrarSesion} className="btn-logout">
        <LogOut size={20} />
        <span>Salir</span>
      </button>
    </div>
  );
};

export default Panelmenu;