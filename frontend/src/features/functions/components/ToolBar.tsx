import { useCallback } from 'react';
import { useFunctionStore } from '../stores/functionStore';
import { GridIcon, DownloadIcon, SplitIcon } from '../../../shared/icons';
import { Button } from '../../../shared/components/ui/Button';

export function ToolBar() {
  const { toggleGrid, showGrid, splitMode, toggleSplitMode, config } = useFunctionStore();

  const handleExport = useCallback(() => {
    // Find the canvas element
    const canvas = document.querySelector('canvas');
    if (canvas) {
      const link = document.createElement('a');
      link.download = `lisground-${config.expression.replace(/[^a-z0-9]/gi, '_')}-${Date.now()}.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
    } else {
      console.error('No canvas found');
      alert('Could not find the 3D canvas to export');
    }
  }, [config.expression]);

  return (
    <div className="flex items-center gap-2">
      <Button
        variant="ghost"
        size="sm"
        onClick={toggleSplitMode}
        className={splitMode ? 'text-accent bg-accent/10' : 'text-text-secondary'}
        title="Visualizar 2D e 3D lado a lado"
      >
        <SplitIcon className="h-4 w-4 mr-1" />
        Split Mode {splitMode ? 'On' : 'Off'}
      </Button>

      <Button
        variant="ghost"
        size="sm"
        onClick={toggleGrid}
        className={showGrid ? 'text-accent bg-accent/10' : 'text-text-secondary'}
      >
        <GridIcon className="h-4 w-4 mr-1" />
        Grid {showGrid ? 'On' : 'Off'}
      </Button>
      
      {!splitMode && (
        <Button variant="ghost" size="sm" onClick={handleExport}>
          <DownloadIcon className="h-4 w-4 mr-1" />
          Screenshot
        </Button>
      )}
    </div>
  );
}

