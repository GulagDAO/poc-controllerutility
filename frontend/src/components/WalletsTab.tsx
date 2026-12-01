import { useState } from 'react';
import { useGetAllUnifiedWallets, useCreateParticipantWallet } from '../hooks/useQueries';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import { Plus, Wallet, Shield } from 'lucide-react';
import { Skeleton } from './ui/skeleton';
import { Badge } from './ui/badge';

export default function WalletsTab() {
  const { data: unifiedWallets, isLoading } = useGetAllUnifiedWallets();
  const createWallet = useCreateParticipantWallet();
  const [participantId, setParticipantId] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);

  const handleCreateWallet = async (e: React.FormEvent) => {
    e.preventDefault();
    if (participantId.trim()) {
      await createWallet.mutateAsync(participantId.trim());
      setParticipantId('');
      setDialogOpen(false);
    }
  };

  const participantWallets = unifiedWallets?.filter((w) => w.walletType === 'participant') || [];
  const daoWallets = unifiedWallets?.filter((w) => w.walletType !== 'participant') || [];

  const getWalletTypeLabel = (walletType: string) => {
    switch (walletType) {
      case 'uncirculatedGulag':
        return 'Uncirculated Gulag';
      case 'governanceReserve':
        return 'Governance Reserve';
      case 'devTeamAllocation':
        return 'Dev Team Allocation';
      default:
        return walletType;
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>DAO Wallets</CardTitle>
              <CardDescription>System-level Gulag token wallets for DAO operations</CardDescription>
            </div>
            <Shield className="h-8 w-8 text-primary" />
          </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-3">
              {[...Array(3)].map((_, i) => (
                <Skeleton key={i} className="h-16 w-full" />
              ))}
            </div>
          ) : daoWallets.length > 0 ? (
            <div className="rounded-md border overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Wallet Type</TableHead>
                    <TableHead>Principal</TableHead>
                    <TableHead className="text-right">Gulag Balance</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {daoWallets.map((wallet) => (
                    <TableRow key={wallet.id.toString()}>
                      <TableCell>
                        <Badge variant="secondary" className="font-medium">
                          {getWalletTypeLabel(wallet.walletType)}
                        </Badge>
                      </TableCell>
                      <TableCell className="font-mono text-xs">{wallet.id.toString().slice(0, 30)}...</TableCell>
                      <TableCell className="text-right font-semibold text-primary">
                        {Number(wallet.gulagBalance).toLocaleString()}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          ) : (
            <p className="text-center text-sm text-muted-foreground py-8">No DAO wallets found</p>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Participant Wallets</CardTitle>
              <CardDescription>Manage all participant wallets in the system</CardDescription>
            </div>
            <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
              <DialogTrigger asChild>
                <Button>
                  <Plus className="mr-2 h-4 w-4" />
                  Create Wallet
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Create New Wallet</DialogTitle>
                  <DialogDescription>
                    Create a new participant wallet for test ICP, Payok, and Gulag tokens.
                  </DialogDescription>
                </DialogHeader>
                <form onSubmit={handleCreateWallet} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="participantId">Participant ID</Label>
                    <Input
                      id="participantId"
                      placeholder="Enter participant identifier"
                      value={participantId}
                      onChange={(e) => setParticipantId(e.target.value)}
                      disabled={createWallet.isPending}
                    />
                  </div>
                  <Button type="submit" className="w-full" disabled={!participantId.trim() || createWallet.isPending}>
                    {createWallet.isPending ? (
                      <>
                        <div className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                        Creating...
                      </>
                    ) : (
                      'Create Wallet'
                    )}
                  </Button>
                </form>
              </DialogContent>
            </Dialog>
          </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-3">
              {[...Array(5)].map((_, i) => (
                <Skeleton key={i} className="h-16 w-full" />
              ))}
            </div>
          ) : participantWallets.length > 0 ? (
            <div className="rounded-md border overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Participant ID</TableHead>
                    <TableHead>Principal</TableHead>
                    <TableHead className="text-right">ICP Balance</TableHead>
                    <TableHead className="text-right">Payok Balance</TableHead>
                    <TableHead className="text-right">Gulag Balance</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {participantWallets.map((wallet) => (
                    <TableRow key={wallet.id.toString()}>
                      <TableCell className="font-medium">{wallet.participantId}</TableCell>
                      <TableCell className="font-mono text-xs">{wallet.id.toString().slice(0, 20)}...</TableCell>
                      <TableCell className="text-right font-semibold">
                        {Number(wallet.icpBalance).toLocaleString()}
                      </TableCell>
                      <TableCell className="text-right font-semibold">
                        {Number(wallet.payokBalance).toLocaleString()}
                      </TableCell>
                      <TableCell className="text-right font-semibold">
                        {Number(wallet.gulagBalance).toLocaleString()}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <Wallet className="mb-4 h-12 w-12 text-muted-foreground" />
              <h3 className="mb-2 text-lg font-semibold">No wallets yet</h3>
              <p className="mb-4 text-sm text-muted-foreground">Create your first participant wallet to get started.</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
