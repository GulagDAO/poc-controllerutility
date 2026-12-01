import { useState } from 'react';
import { useGetAllTopUpLogs, useLogManualTopUp, useIsCallerAdmin } from '../hooks/useQueries';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table';
import { Skeleton } from './ui/skeleton';
import { Alert, AlertDescription } from './ui/alert';
import { Zap, AlertCircle } from 'lucide-react';

export default function AdminTopUpTab() {
  const { data: isAdmin, isLoading: adminLoading } = useIsCallerAdmin();
  const { data: topUpLogs, isLoading: logsLoading } = useGetAllTopUpLogs();
  const logTopUp = useLogManualTopUp();

  const [cycleAmount, setCycleAmount] = useState('');
  const [canisterId, setCanisterId] = useState('');
  const [operatorNotes, setOperatorNotes] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!cycleAmount || !canisterId) {
      return;
    }

    try {
      await logTopUp.mutateAsync({
        cycleAmount: BigInt(cycleAmount),
        canisterId,
        operatorNotes: operatorNotes || '',
      });

      setCycleAmount('');
      setCanisterId('');
      setOperatorNotes('');
    } catch (error) {
      console.error('Failed to log top-up:', error);
    }
  };

  if (adminLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-64 w-full" />
        <Skeleton className="h-96 w-full" />
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <Alert variant="destructive">
        <AlertCircle className="h-4 w-4" />
        <AlertDescription>
          You do not have permission to access this section. Admin privileges required.
        </AlertDescription>
      </Alert>
    );
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Zap className="h-5 w-5" />
            Log Manual Top-Up
          </CardTitle>
          <CardDescription>
            Record manual canister top-up operations for administrative tracking
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="cycleAmount">Cycle Amount *</Label>
                <Input
                  id="cycleAmount"
                  type="number"
                  placeholder="1000000000000"
                  value={cycleAmount}
                  onChange={(e) => setCycleAmount(e.target.value)}
                  required
                  min="0"
                  step="1"
                />
                <p className="text-xs text-muted-foreground">
                  Enter the number of cycles added to the canister
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="canisterId">Canister ID *</Label>
                <Input
                  id="canisterId"
                  type="text"
                  placeholder="rrkah-fqaaa-aaaaa-aaaaq-cai"
                  value={canisterId}
                  onChange={(e) => setCanisterId(e.target.value)}
                  required
                />
                <p className="text-xs text-muted-foreground">
                  The canister principal that received the top-up
                </p>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="operatorNotes">Operator Notes</Label>
              <Textarea
                id="operatorNotes"
                placeholder="Optional notes about this top-up operation..."
                value={operatorNotes}
                onChange={(e) => setOperatorNotes(e.target.value)}
                rows={3}
              />
              <p className="text-xs text-muted-foreground">
                Add any relevant context or details about this operation
              </p>
            </div>

            <Button type="submit" disabled={logTopUp.isPending} className="w-full md:w-auto">
              {logTopUp.isPending ? 'Logging...' : 'Log Top-Up'}
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Top-Up History</CardTitle>
          <CardDescription>
            All recorded manual top-up operations, sorted by most recent first
          </CardDescription>
        </CardHeader>
        <CardContent>
          {logsLoading ? (
            <div className="space-y-3">
              {[...Array(5)].map((_, i) => (
                <Skeleton key={i} className="h-16 w-full" />
              ))}
            </div>
          ) : !topUpLogs || topUpLogs.length === 0 ? (
            <div className="text-center py-12">
              <Zap className="mx-auto h-12 w-12 text-muted-foreground/50 mb-4" />
              <p className="text-sm text-muted-foreground">No top-up logs recorded yet</p>
            </div>
          ) : (
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-16">ID</TableHead>
                    <TableHead>Canister ID</TableHead>
                    <TableHead className="text-right">Cycle Amount</TableHead>
                    <TableHead>Timestamp</TableHead>
                    <TableHead>Operator Notes</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {topUpLogs.map((log) => (
                    <TableRow key={log.id.toString()}>
                      <TableCell className="font-mono text-xs">{log.id.toString()}</TableCell>
                      <TableCell className="font-mono text-xs">{log.canisterId}</TableCell>
                      <TableCell className="text-right font-semibold">
                        {Number(log.cycleAmount).toLocaleString()}
                      </TableCell>
                      <TableCell className="text-sm">
                        {new Date(Number(log.timestamp) / 1000000).toLocaleString()}
                      </TableCell>
                      <TableCell className="max-w-xs truncate text-sm text-muted-foreground">
                        {log.operatorNotes || '—'}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
