import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import './fontes.css';
import './estilo.css';
import { DadosProvider } from './dados';
import { Layout } from './componentes/Layout';
import { Painel } from './paginas/Painel';
import { Presets } from './paginas/Presets';
import { PresetVer } from './paginas/PresetVer';
import { Editor } from './paginas/Editor';
import { Comparar } from './paginas/Comparar';
import { Base } from './paginas/Base';
import { Globais } from './paginas/Globais';
import { Guia } from './paginas/Guia';
import { Pedaleira } from './paginas/Pedaleira';
import { Medir } from './paginas/Medir';
import { Escutar } from './paginas/Escutar';
import { NaoAchei } from './paginas/NaoAchei';

const rotas = createBrowserRouter([
  {
    element: <Layout />,
    children: [
      { path: '/', element: <Painel /> },
      { path: '/presets', element: <Presets /> },
      { path: '/presets/novo', element: <Editor novo /> },
      { path: '/presets/:slot', element: <PresetVer /> },
      { path: '/presets/:slot/editar', element: <Editor /> },
      { path: '/comparar', element: <Comparar /> },
      { path: '/pedaleira', element: <Pedaleira /> },
      { path: '/medir', element: <Medir /> },
      { path: '/escutar', element: <Escutar /> },
      { path: '/base', element: <Base /> },
      { path: '/base/:mod', element: <Base /> },
      { path: '/globais', element: <Globais /> },
      { path: '/guia', element: <Guia /> },
      { path: '/guia/:id', element: <Guia /> },
      { path: '*', element: <NaoAchei /> },
    ],
  },
]);

createRoot(document.getElementById('raiz')!).render(
  <StrictMode>
    <DadosProvider>
      <RouterProvider router={rotas} />
    </DadosProvider>
  </StrictMode>,
);
