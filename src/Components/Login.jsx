import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const Login = () => {
  const [credenciales, setCredenciales] = useState({ correo: '', password: '' });
  const navigate = useNavigate();

  const handleChange = (e) => {
    setCredenciales({ ...credenciales, [e.target.name]: e.target.value });
  };

  const manejarLogin = (e) => {
    e.preventDefault();
    // Validación estática simple
    if (credenciales.correo === 'admin@marysol.com' && credenciales.password === 'admin123') {
      alert("¡Bienvenido, Administrador!");
      navigate('/admin');
    } else if (credenciales.correo && credenciales.password) {
      alert(`¡Sesión iniciada correctamente como cliente: ${credenciales.correo}!`);
      navigate('/');
    } else {
      alert("Por favor rellena todos los campos.");
    }
  };

  return (
    <div className="login-page">
      <div className="login-box">
        <h2>Iniciar Sesión</h2>
        <form onSubmit={manejarLogin}>
          <div className="form-group">
            <label>Correo Electrónico:</label>
            <input type="email" name="correo" value={credenciales.correo} onChange={handleChange} placeholder="ejemplo@correo.com" required />
          </div>
          <div className="form-group">
            <label>Contraseña:</label>
            <input type="password" name="password" value={credenciales.password} onChange={handleChange} placeholder="******" required />
          </div>
          <button type="submit" className="btn-ingresar">Ingresar</button>
        </form>
        <p className="hint">Tip: Usa <b>admin@marysol.com</b> y <b>admin123</b> para entrar como Administrador.</p>
      </div>
    </div>
  );
};

export default Login;