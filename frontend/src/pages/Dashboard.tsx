import { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import WalletsTab from '../components/WalletsTab';
import TransactionsTab from '../components/TransactionsTab';
import DistributionTab from '../components/DistributionTab';
import OverviewTab from '../components/OverviewTab';
import AdminTopUpTab from '../components/AdminTopUpTab';
import { LayoutDashboard, Wallet, ArrowLeftRight, Coins, Zap } from 'lucide-react';
import { useIsCallerAdmin } from '../hooks/useQueries';
import { Alert, AlertDescription } from '../components/ui/alert';
import { Shield } from 'lucide-react';

export default function Dashboard() {
  const [activeTab, setActiveTab] = useState('overview');
  const { data: isAdmin, isLoading: isAdminLoading } = useIsCallerAdmin();

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="mb-2 text-3xl font-bold tracking-tight">Controller Dashboard</h1>
        <p className="text-muted-foreground">
          Manage wallets, process transactions, and distribute tokens across the Gulag DAO POC suite.
        </p>
        {!isAdminLoading && isAdmin && (
          <Alert className="mt-4 border-primary/50 bg-primary/5">
            <Shield className="h-4 w-4" />
            <AlertDescription>
              You have full administrative access to all controller functions. Your principal is registered as the owner.
            </AlertDescription>
          </Alert>
        )}
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className={`grid w-full ${isAdmin ? 'grid-cols-5' : 'grid-cols-4'} lg:w-auto lg:inline-grid`}>
          <TabsTrigger value="overview" className="gap-2">
            <LayoutDashboard className="h-4 w-4" />
            <span className="hidden sm:inline">Overview</span>
          </TabsTrigger>
          <TabsTrigger value="wallets" className="gap-2">
            <Wallet className="h-4 w-4" />
            <span className="hidden sm:inline">Wallets</span>
          </TabsTrigger>
          <TabsTrigger value="transactions" className="gap-2">
            <ArrowLeftRight className="h-4 w-4" />
            <span className="hidden sm:inline">Transactions</span>
          </TabsTrigger>
          <TabsTrigger value="distribution" className="gap-2">
            <Coins className="h-4 w-4" />
            <span className="hidden sm:inline">Distribution</span>
          </TabsTrigger>
          {!isAdminLoading && isAdmin && (
            <TabsTrigger value="topup" className="gap-2">
              <Zap className="h-4 w-4" />
              <span className="hidden sm:inline">Admin Top-Up</span>
            </TabsTrigger>
          )}
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <OverviewTab />
        </TabsContent>

        <TabsContent value="wallets" className="space-y-6">
          <WalletsTab />
        </TabsContent>

        <TabsContent value="transactions" className="space-y-6">
          <TransactionsTab />
        </TabsContent>

        <TabsContent value="distribution" className="space-y-6">
          <DistributionTab />
        </TabsContent>

        {!isAdminLoading && isAdmin && (
          <TabsContent value="topup" className="space-y-6">
            <AdminTopUpTab />
          </TabsContent>
        )}
      </Tabs>
    </div>
  );
}
