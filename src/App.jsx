import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navegacion from './Components/Navegacion';
import Footer from './Components/Footer';
import Inicio from './Components/Inicio';
import Servicio from './Components/Servicio';
import Contacto from './Components/Contacto';
import Login from './Components/Login';
import Panel from './Components/Panel';

// Layout que utilizo para agrupar las páginas públicas del Cliente
// Me permite mantener la cabecera marina y el pie de página fijos
const ClientLayout = ({ children }) => (
  <>
    <Navegacion />
    <div className="main-client-content">
      {children}
    </div>
    <Footer />
  </>
);

function App() {
  return (
    <Router>
      <Routes>
        {/* ==========================================================================
           VISTAS DEL CLIENTE (PORTAL PÚBLICO CON COLORES CREMA Y NARANJA)
           ========================================================================== */}
        {/* Cargo la página de inicio con la estructura visual de Figma */}
        <Route path="/" element={<ClientLayout><Inicio /></ClientLayout>} />
        
        {/* Enlace de Pedidos para la navegación de la carta */}
        <Route path="/pedidos" element={<ClientLayout><Servicio /></ClientLayout>} />
        
        {/* Formulario interactivo con control de duplicados usando useState y useEffect */}
        <Route path="/reservas" element={<ClientLayout><Servicio /></ClientLayout>} />
        
        {/* Vista para el formulario de contacto e información de San Miguel */}
        <Route path="/contacto" element={<ClientLayout><Contacto /></ClientLayout>} />
        
        {/* Formulario de inicio de sesión para restringir el acceso al backend */}
        <Route path="/login" element={<ClientLayout><Login /></ClientLayout>} />

        {/* ==========================================================================
           VISTAS DEL ADMINISTRADOR (PANEL DE CONTROL PRIVADO - 4 REPORTES)
           ========================================================================== */}
        {/* Uso el comodín "/*" para que las subrutas internas del panel de control 
            (como gestionar platos o ver reservas) resuelvan dentro del layout oscuro gerencial */}
        <Route path="/admin/*" element={<Panel />} />
      </Routes>
    </Router>
  );
}

export default App;