import React from 'react';
import type { ToolDefinition } from '../../types/tool';
import { DEV_CRYPTO_MAP } from '../../engines/devCryptoEngine';
import { DualPaneWorkbench } from './DualPaneWorkbench';

export const DevCryptoWorkspace: React.FC<{ tool: ToolDefinition }> = ({ tool }) => {
  const spec = DEV_CRYPTO_MAP[tool.id];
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
