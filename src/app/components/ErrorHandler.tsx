// Error Handler Component
import React from 'react';
import { AlertTriangle, XCircle, Wallet, Ban } from 'lucide-react';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { WalletError, ErrorType } from '../types/stellar';

interface ErrorHandlerProps {
  error: WalletError;
  onDismiss: () => void;
  onRetry?: () => void;
}

export function ErrorHandler({ error, onDismiss, onRetry }: ErrorHandlerProps) {
  const getErrorConfig = () => {
    switch (error.type) {
      case ErrorType.WALLET_NOT_FOUND:
        return {
          icon: Wallet,
          color: 'text-orange-600',
          bgColor: 'bg-orange-50',
          borderColor: 'border-orange-200',
          title: 'Wallet Not Found',
          action: 'Install Wallet',
        };
      case ErrorType.TRANSACTION_REJECTED:
        return {
          icon: Ban,
          color: 'text-red-600',
          bgColor: 'bg-red-50',
          borderColor: 'border-red-200',
          title: 'Transaction Rejected',
          action: 'Try Again',
        };
      case ErrorType.INSUFFICIENT_BALANCE:
        return {
          icon: AlertTriangle,
          color: 'text-yellow-600',
          bgColor: 'bg-yellow-50',
          borderColor: 'border-yellow-200',
          title: 'Insufficient Balance',
          action: 'Add Funds',
        };
      default:
        return {
          icon: XCircle,
          color: 'text-red-600',
          bgColor: 'bg-red-50',
          borderColor: 'border-red-200',
          title: 'Error',
          action: 'Retry',
        };
    }
  };

  const config = getErrorConfig();
  const Icon = config.icon;

  const getActionButtons = () => {
    switch (error.type) {
      case ErrorType.WALLET_NOT_FOUND:
        return (
          <>
            <Button
              variant="outline"
              onClick={onDismiss}
              className="flex-1"
            >
              Cancel
            </Button>
            <Button
              onClick={() => {
                if (error.details?.includes('freighter')) {
                  window.open('https://www.freighter.app/', '_blank');
                } else {
                  onDismiss();
                }
              }}
              className="flex-1 bg-orange-600 hover:bg-orange-700 text-white"
            >
              {config.action}
            </Button>
          </>
        );
      case ErrorType.TRANSACTION_REJECTED:
        return (
          <>
            <Button
              variant="outline"
              onClick={onDismiss}
              className="flex-1"
            >
              Cancel
            </Button>
            {onRetry && (
              <Button
                onClick={() => {
                  onDismiss();
                  onRetry();
                }}
                className="flex-1 bg-blue-600 hover:bg-blue-700 text-white"
              >
                {config.action}
              </Button>
            )}
          </>
        );
      case ErrorType.INSUFFICIENT_BALANCE:
        return (
          <>
            <Button
              variant="outline"
              onClick={onDismiss}
              className="flex-1"
            >
              Close
            </Button>
            <Button
              onClick={() => {
                window.open('https://laboratory.stellar.org/#account-creator?network=test', '_blank');
              }}
              className="flex-1 bg-yellow-600 hover:bg-yellow-700 text-white"
            >
              {config.action}
            </Button>
          </>
        );
      default:
        return (
          <Button
            onClick={onDismiss}
            className="w-full"
          >
            Close
          </Button>
        );
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <Card className={`w-full max-w-md ${config.bgColor} border-2 ${config.borderColor}`}>
        <div className="p-6">
          <div className="flex items-start gap-4">
            <div className="flex-shrink-0">
              <div className={`w-12 h-12 rounded-full ${config.bgColor} flex items-center justify-center`}>
                <Icon className={`w-6 h-6 ${config.color}`} />
              </div>
            </div>

            <div className="flex-1 min-w-0">
              <h3 className="font-semibold text-lg text-gray-900 mb-2">
                {config.title}
              </h3>
              <p className="text-sm text-gray-700 mb-3">
                {error.message}
              </p>
              {error.details && (
                <div className="p-3 bg-white rounded-lg border border-gray-200 mb-4">
                  <p className="text-xs text-gray-600 font-mono">
                    {error.details}
                  </p>
                </div>
              )}

              {/* Error Type Info */}
              <div className="mb-4 p-3 bg-white rounded-lg border border-gray-200">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-gray-500">Error Type</span>
                  <code className="text-xs font-mono text-gray-900 bg-gray-100 px-2 py-1 rounded">
                    {error.type}
                  </code>
                </div>
              </div>

              <div className="flex gap-2">
                {getActionButtons()}
              </div>
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
}
