import { useEffect } from 'react';
import { Routes, Route } from 'react-router-dom';
import { Sidebar } from './widgets/sidebar/Sidebar';
import { FunctionsFeature } from './features/functions';
import { useFunctionStore } from './features/functions/stores/functionStore';

function App() {
  const theme = useFunctionStore((state) => state.theme);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [theme]);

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

