import { useGetAllUnifiedWallets, useGetAllTransactions } from '../hooks/useQueries';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Wallet, ArrowLeftRight, Coins, TrendingUp, Shield, Building2 } from 'lucide-react';
import { Skeleton } from './ui/skeleton';

export default function OverviewTab() {
  const { data: unifiedWallets, isLoading: walletsLoading } = useGetAllUnifiedWallets();
  const { data: transactions, isLoading: transactionsLoading } = useGetAllTransactions();

  const participantWallets = unifiedWallets?.filter((w) => w.walletType === 'participant') || [];
  const daoWallets = unifiedWallets?.filter((w) => w.walletType !== 'participant') || [];

  const totalICP = participantWallets.reduce((sum, wallet) => sum + Number(wallet.icpBalance), 0);
  const totalPayok = participantWallets.reduce((sum, wallet) => sum + Number(wallet.payokBalance), 0);
  const totalParticipantGulag = participantWallets.reduce((sum, wallet) => sum + Number(wallet.gulagBalance), 0);
  const totalDaoGulag = daoWallets.reduce((sum, wallet) => sum + Number(wallet.gulagBalance), 0);
  const totalGulag = totalParticipantGulag + totalDaoGulag;
  const totalWallets = participantWallets.length;
  const totalTransactions = transactions?.length || 0;

  const recentTransactions = transactions?.slice(-5).reverse() || [];

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Participant Wallets</CardTitle>
            <Wallet className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {walletsLoading ? (
              <Skeleton className="h-8 w-20" />
            ) : (
              <>
                <div className="text-2xl font-bold">{totalWallets}</div>
                <p className="text-xs text-muted-foreground">Active wallets</p>
              </>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">DAO Wallets</CardTitle>
            <Building2 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {walletsLoading ? (
              <Skeleton className="h-8 w-20" />
            ) : (
              <>
                <div className="text-2xl font-bold">{daoWallets.length}</div>
                <p className="text-xs text-muted-foreground">System wallets</p>
              </>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total ICP</CardTitle>
            <Coins className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {walletsLoading ? (
              <Skeleton className="h-8 w-20" />
            ) : (
              <>
                <div className="text-2xl font-bold">{totalICP.toLocaleString()}</div>
                <p className="text-xs text-muted-foreground">Test ICP in circulation</p>
              </>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Payok</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {walletsLoading ? (
              <Skeleton className="h-8 w-20" />
            ) : (
              <>
                <div className="text-2xl font-bold">{totalPayok.toLocaleString()}</div>
                <p className="text-xs text-muted-foreground">Payok tokens distributed</p>
              </>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Gulag</CardTitle>
            <Shield className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {walletsLoading ? (
              <Skeleton className="h-8 w-20" />
            ) : (
              <>
                <div className="text-2xl font-bold">{totalGulag.toLocaleString()}</div>
                <p className="text-xs text-muted-foreground">
                  Participant: {totalParticipantGulag.toLocaleString()} | DAO: {totalDaoGulag.toLocaleString()}
                </p>
              </>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Transactions</CardTitle>
            <ArrowLeftRight className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {transactionsLoading ? (
              <Skeleton className="h-8 w-20" />
            ) : (
              <>
                <div className="text-2xl font-bold">{totalTransactions}</div>
                <p className="text-xs text-muted-foreground">Total processed</p>
              </>
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Recent Transactions</CardTitle>
          <CardDescription>Latest 5 transactions across the system</CardDescription>
        </CardHeader>
        <CardContent>
          {transactionsLoading ? (
            <div className="space-y-3">
              {[...Array(3)].map((_, i) => (
                <Skeleton key={i} className="h-16 w-full" />
              ))}
            </div>
          ) : recentTransactions.length === 0 ? (
            <p className="text-center text-sm text-muted-foreground py-8">No transactions yet</p>
          ) : (
            <div className="space-y-3">
              {recentTransactions.map((tx) => (
                <div
                  key={tx.id.toString()}
                  className="flex items-center justify-between rounded-lg border p-3 hover:bg-accent/50 transition-colors"
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-xs font-mono text-muted-foreground">#{tx.id.toString()}</span>
                      <span className="rounded-full bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary">
                        {tx.tokenType}
                      </span>
                    </div>
                    <p className="text-sm truncate">
                      <span className="font-mono text-xs">{tx.sender.toString().slice(0, 12)}...</span>
                      <span className="mx-2 text-muted-foreground">→</span>
                      <span className="font-mono text-xs">{tx.receiver.toString().slice(0, 12)}...</span>
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold">{Number(tx.amount).toLocaleString()}</p>
                    <p className="text-xs text-muted-foreground">
                      {new Date(Number(tx.timestamp) / 1000000).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
