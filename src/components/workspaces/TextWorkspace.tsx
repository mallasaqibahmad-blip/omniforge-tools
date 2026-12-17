import React from 'react';
import type { ToolDefinition } from '../../types/tool';
import { TEXT_TOOL_MAP } from '../../engines/textEngine';
import { DualPaneWorkbench } from './DualPaneWorkbench';

export const TextWorkspace: React.FC<{ tool: ToolDefinition }> = ({ tool }) => {
  const spec = TEXT_TOOL_MAP[tool.id];
  if (!spec) return null;

  return (
    <DualPaneWorkbench
      toolId={tool.id}
      mode={spec.mode ?? 'single'}
      sampleInput={String(tool.config.sampleInput ?? '')}
      sampleInput2={String(tool.config.sampleInput2 ?? '')}
      params={spec.params}
      execute={spec.run}
    />
  );
};
