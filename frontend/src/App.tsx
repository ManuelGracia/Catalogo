import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { BarraNavegacion } from './componentes/BarraNavegacion';
import { Catalogo } from './paginas/Catalogo';
import { Agregar } from './paginas/Agregar';
import { Eliminar } from './paginas/Eliminar';
import { EditarFormulario } from './paginas/EditarFormulario';
import { EditarLista } from './paginas/EditarLista';
import './App.css';

function App() {
  return (
    <BrowserRouter>
      <BarraNavegacion />
      <main className="page">
        <Routes>
          <Route path="/" element={<Catalogo />} />
          <Route path="/agregar" element={<Agregar />} />
          <Route path="/editar" element={<EditarLista />} />
          <Route path="/editar/:id" element={<EditarFormulario />} />
          <Route path="/eliminar" element={<Eliminar />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </BrowserRouter>
  );
}

export default App;
