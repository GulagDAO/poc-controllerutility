import { useState } from 'react';
import { useGetAllParticipantWallets, useDistributeMinting } from '../hooks/useQueries';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Coins, Shield } from 'lucide-react';
import { Principal } from '@icp-sdk/core/principal';

export default function DistributionTab() {
  const { data: wallets, isLoading } = useGetAllParticipantWallets();
  const distributeMinting = useDistributeMinting();
  const [selectedWalletPayok, setSelectedWalletPayok] = useState('');
  const [amountPayok, setAmountPayok] = useState('');
  const [selectedWalletGulag, setSelectedWalletGulag] = useState('');
  const [amountGulag, setAmountGulag] = useState('');

  const handleDistributePayok = async (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedWalletPayok && amountPayok && Number(amountPayok) > 0) {
      try {
        const walletPrincipal = Principal.fromText(selectedWalletPayok);
        await distributeMinting.mutateAsync({
          walletId: walletPrincipal,
          amount: BigInt(amountPayok),
          tokenType: 'Payok',
        });
        setAmountPayok('');
      } catch (error) {
        console.error('Distribution error:', error);
      }
    }
  };

  const handleDistributeGulag = async (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedWalletGulag && amountGulag && Number(amountGulag) > 0) {
      try {
        const walletPrincipal = Principal.fromText(selectedWalletGulag);
        await distributeMinting.mutateAsync({
          walletId: walletPrincipal,
          amount: BigInt(amountGulag),
          tokenType: 'Gulag',
        });
        setAmountGulag('');
      } catch (error) {
        console.error('Distribution error:', error);
      }
    }
  };

  return (
    <div className="space-y-6">
      <Tabs defaultValue="payok" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="payok">
            <Coins className="mr-2 h-4 w-4" />
            Payok Distribution
          </TabsTrigger>
          <TabsTrigger value="gulag">
            <Shield className="mr-2 h-4 w-4" />
            Gulag Distribution
          </TabsTrigger>
        </TabsList>

        <TabsContent value="payok" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Payok Minting Distribution</CardTitle>
              <CardDescription>Distribute newly minted Payok tokens to participant wallets</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleDistributePayok} className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="wallet-payok">Select Wallet</Label>
                  <Select
                    value={selectedWalletPayok}
                    onValueChange={setSelectedWalletPayok}
                    disabled={isLoading || distributeMinting.isPending}
                  >
                    <SelectTrigger id="wallet-payok">
                      <SelectValue placeholder="Choose a participant wallet" />
                    </SelectTrigger>
                    <SelectContent>
                      {wallets?.map((wallet) => (
                        <SelectItem key={wallet.id.toString()} value={wallet.id.toString()}>
                          {wallet.participantId} - {wallet.id.toString().slice(0, 20)}...
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="amount-payok">Payok Amount</Label>
                  <Input
                    id="amount-payok"
                    type="number"
                    placeholder="Enter amount to distribute"
                    value={amountPayok}
                    onChange={(e) => setAmountPayok(e.target.value)}
                    disabled={distributeMinting.isPending}
                    min="1"
                  />
                </div>

                <Button
                  type="submit"
                  className="w-full"
                  disabled={
                    !selectedWalletPayok || !amountPayok || Number(amountPayok) <= 0 || distributeMinting.isPending
                  }
                >
                  {distributeMinting.isPending ? (
                    <>
                      <div className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                      Distributing...
                    </>
                  ) : (
                    <>
                      <Coins className="mr-2 h-4 w-4" />
                      Distribute Payok
                    </>
                  )}
                </Button>
              </form>
            </CardContent>
          </Card>

          {selectedWalletPayok && wallets && (
            <Card>
              <CardHeader>
                <CardTitle>Selected Wallet Details</CardTitle>
              </CardHeader>
              <CardContent>
                {(() => {
                  const wallet = wallets.find((w) => w.id.toString() === selectedWalletPayok);
                  if (!wallet) return null;
                  return (
                    <div className="space-y-3">
                      <div className="flex justify-between">
                        <span className="text-sm text-muted-foreground">Participant ID:</span>
                        <span className="text-sm font-medium">{wallet.participantId}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-muted-foreground">Principal:</span>
                        <span className="text-xs font-mono">{wallet.id.toString().slice(0, 30)}...</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-muted-foreground">Current ICP Balance:</span>
                        <span className="text-sm font-semibold">{Number(wallet.icpBalance).toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-muted-foreground">Current Payok Balance:</span>
                        <span className="text-sm font-semibold">{Number(wallet.payokBalance).toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-muted-foreground">Current Gulag Balance:</span>
                        <span className="text-sm font-semibold">{Number(wallet.gulagBalance).toLocaleString()}</span>
                      </div>
                    </div>
                  );
                })()}
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="gulag" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Gulag Minting Distribution</CardTitle>
              <CardDescription>Distribute newly minted Gulag Governance tokens to participant wallets</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleDistributeGulag} className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="wallet-gulag">Select Wallet</Label>
                  <Select
                    value={selectedWalletGulag}
                    onValueChange={setSelectedWalletGulag}
                    disabled={isLoading || distributeMinting.isPending}
                  >
                    <SelectTrigger id="wallet-gulag">
                      <SelectValue placeholder="Choose a participant wallet" />
                    </SelectTrigger>
                    <SelectContent>
                      {wallets?.map((wallet) => (
                        <SelectItem key={wallet.id.toString()} value={wallet.id.toString()}>
                          {wallet.participantId} - {wallet.id.toString().slice(0, 20)}...
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="amount-gulag">Gulag Amount</Label>
                  <Input
                    id="amount-gulag"
                    type="number"
                    placeholder="Enter amount to distribute"
                    value={amountGulag}
                    onChange={(e) => setAmountGulag(e.target.value)}
                    disabled={distributeMinting.isPending}
                    min="1"
                  />
                </div>

                <Button
                  type="submit"
                  className="w-full"
                  disabled={
                    !selectedWalletGulag || !amountGulag || Number(amountGulag) <= 0 || distributeMinting.isPending
                  }
                >
                  {distributeMinting.isPending ? (
                    <>
                      <div className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                      Distributing...
                    </>
                  ) : (
                    <>
                      <Shield className="mr-2 h-4 w-4" />
                      Distribute Gulag
                    </>
                  )}
                </Button>
              </form>
            </CardContent>
          </Card>

          {selectedWalletGulag && wallets && (
            <Card>
              <CardHeader>
                <CardTitle>Selected Wallet Details</CardTitle>
              </CardHeader>
              <CardContent>
                {(() => {
                  const wallet = wallets.find((w) => w.id.toString() === selectedWalletGulag);
                  if (!wallet) return null;
                  return (
                    <div className="space-y-3">
                      <div className="flex justify-between">
                        <span className="text-sm text-muted-foreground">Participant ID:</span>
                        <span className="text-sm font-medium">{wallet.participantId}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-muted-foreground">Principal:</span>
                        <span className="text-xs font-mono">{wallet.id.toString().slice(0, 30)}...</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-muted-foreground">Current ICP Balance:</span>
                        <span className="text-sm font-semibold">{Number(wallet.icpBalance).toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-muted-foreground">Current Payok Balance:</span>
                        <span className="text-sm font-semibold">{Number(wallet.payokBalance).toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-muted-foreground">Current Gulag Balance:</span>
                        <span className="text-sm font-semibold">{Number(wallet.gulagBalance).toLocaleString()}</span>
                      </div>
                    </div>
                  );
                })()}
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
