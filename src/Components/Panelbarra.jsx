import React from 'react';

const Panelbarra = () => {
  return (
    <div className="panel-barra">
      <div className="barra-buscar">
        <input type="text" placeholder="Buscar reportes o reservas..." />
      </div>
      <div className="barra-usuario">
        <div className="notificacion-badget">🔔 <span className="dot"></span></div>
        <div className="user-profile">
          <span className="user-name">Administrador</span>
          <span className="user-role">Gerente</span>
        </div>
      </div>
    </div>
  );
};

export default Panelbarra;