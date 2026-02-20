// Contract Info Component
import React from 'react';
import { Card } from './ui/card';
import { CheckCircle, ExternalLink, Copy, Check } from 'lucide-react';
import { Button } from './ui/button';
import { contractService } from '../services/contractService';

export function ContractInfo() {
  const [copied, setCopied] = React.useState(false);
  const deploymentInfo = contractService.getDeploymentInfo();
  const contractConfig = contractService.getContractConfig();

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <Card className="p-5 border border-border bg-card">
      <div className="flex items-start justify-between mb-4">
        <div>
          <h3 className="text-sm font-semibold text-foreground">Smart Contract</h3>
          <p className="text-xs text-muted-foreground mt-0.5">
            Deployed on {deploymentInfo.network}
          </p>
        </div>
        {deploymentInfo.verified && (
          <span className="flex items-center gap-1 text-xs border border-border rounded px-2 py-0.5 text-muted-foreground">
            <CheckCircle className="w-3 h-3" />
            Verified
          </span>
        )}
      </div>

      <div className="space-y-3">
        <div>
          <p className="text-xs text-muted-foreground mb-1">Contract ID</p>
          <div className="flex items-center gap-2">
            <code className="flex-1 text-xs bg-muted p-2 rounded border border-border font-mono overflow-hidden text-ellipsis text-foreground">
              {contractConfig.contractId}
            </code>
            <Button
              size="sm"
              variant="outline"
              onClick={() => copyToClipboard(contractConfig.contractId)}
              className="flex-shrink-0 h-8 w-8 p-0"
            >
              {copied ? (
                <Check className="w-3.5 h-3.5" />
              ) : (
                <Copy className="w-3.5 h-3.5" />
              )}
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 pt-3 border-t border-border">
          <div>
            <p className="text-xs text-muted-foreground">Deployed</p>
            <p className="text-xs font-medium text-foreground mt-0.5">
              {deploymentInfo.deployedAt.toLocaleDateString()}
            </p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Network</p>
            <p className="text-xs font-medium text-foreground mt-0.5">Testnet</p>
          </div>
        </div>

        <Button
          size="sm"
          variant="outline"
          className="w-full text-xs h-8"
          onClick={() => window.open(`https://stellar.expert/explorer/testnet/contract/${contractConfig.contractId}`, '_blank')}
        >
          <ExternalLink className="w-3.5 h-3.5 mr-1.5" />
          View on Stellar Expert
        </Button>
      </div>
    </Card>
  );
}
