import { Routes, Route } from 'react-router-dom';
import { Sidebar } from './widgets/sidebar/Sidebar';
import { FunctionsFeature } from './features/functions';

function App() {
  return (
    <div className="flex h-full w-full bg-bg text-text">
      <Sidebar />
      <main className="flex-1 ml-sidebar overflow-auto">
        <Routes>
          <Route path="/" element={<FunctionsFeature />} />
          <Route path="*" element={<FunctionsFeature />} />
        </Routes>
      </main>
    </div>
  );
}

export default App;
