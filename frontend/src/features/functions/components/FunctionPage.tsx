import { ExpressionInput } from './ExpressionInput';
import { DimensionToggle } from './DimensionToggle';
import { RangeControls } from './RangeControls';
import { PresetGrid } from './PresetGrid';
import { Viewport } from './Viewport';
import { ToolBar } from './ToolBar';
import { Card } from '../../../shared/components/ui/Card';

export function FunctionPage() {
  return (
    <div className="flex h-full flex-col gap-4 p-4">
      {/* Top section: Input + Controls */}
      <Card className="p-4">
        <div className="flex flex-col gap-4">
          <div className="flex items-end gap-4">
            <ExpressionInput />
            <DimensionToggle />
          </div>
          <PresetGrid />
        </div>
      </Card>

      {/* Middle section: Viewport */}
      <div className="flex flex-1 gap-4">
        <Viewport />
      </div>

      {/* Bottom section: Range + Tools */}
      <Card className="p-4">
        <div className="flex items-center justify-between">
          <RangeControls />
          <ToolBar />
        </div>
      </Card>
    </div>
  );
}
