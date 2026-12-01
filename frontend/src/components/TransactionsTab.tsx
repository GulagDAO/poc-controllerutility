import { useState } from 'react';
import { useGetTransactionsByTimestamp, useTransferTokens } from '../hooks/useQueries';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import { ArrowLeftRight, Send } from 'lucide-react';
import { Skeleton } from './ui/skeleton';
import { Principal } from '@icp-sdk/core/principal';

export default function TransactionsTab() {
  const { data: transactions, isLoading } = useGetTransactionsByTimestamp();
  const transferTokens = useTransferTokens();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [receiver, setReceiver] = useState('');
  const [amount, setAmount] = useState('');
  const [tokenType, setTokenType] = useState('ICP');

  const handleTransfer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (receiver.trim() && amount && Number(amount) > 0) {
      try {
        const receiverPrincipal = Principal.fromText(receiver.trim());
        await transferTokens.mutateAsync({
          receiver: receiverPrincipal,
          amount: BigInt(amount),
          tokenType,
        });
        setReceiver('');
        setAmount('');
        setDialogOpen(false);
      } catch (error) {
        console.error('Invalid principal:', error);
      }
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Transaction History</CardTitle>
              <CardDescription>View all transactions sorted by timestamp</CardDescription>
            </div>
            <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
              <DialogTrigger asChild>
                <Button>
                  <Send className="mr-2 h-4 w-4" />
                  New Transfer
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Transfer Tokens</DialogTitle>
                  <DialogDescription>Send ICP, Payok, or Gulag tokens to another wallet.</DialogDescription>
                </DialogHeader>
                <form onSubmit={handleTransfer} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="receiver">Receiver Principal</Label>
                    <Input
                      id="receiver"
                      placeholder="Enter principal ID"
                      value={receiver}
                      onChange={(e) => setReceiver(e.target.value)}
                      disabled={transferTokens.isPending}
                      className="font-mono text-sm"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="tokenType">Token Type</Label>
                    <Select value={tokenType} onValueChange={setTokenType} disabled={transferTokens.isPending}>
                      <SelectTrigger id="tokenType">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="ICP">Test ICP</SelectItem>
                        <SelectItem value="Payok">Payok</SelectItem>
                        <SelectItem value="Gulag">Gulag</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="amount">Amount</Label>
                    <Input
                      id="amount"
                      type="number"
                      placeholder="Enter amount"
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                      disabled={transferTokens.isPending}
                      min="1"
                    />
                  </div>
                  <Button
                    type="submit"
                    className="w-full"
                    disabled={!receiver.trim() || !amount || Number(amount) <= 0 || transferTokens.isPending}
                  >
                    {transferTokens.isPending ? (
                      <>
                        <div className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                        Processing...
                      </>
                    ) : (
                      'Transfer Tokens'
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
              {[...Array(8)].map((_, i) => (
                <Skeleton key={i} className="h-16 w-full" />
              ))}
            </div>
          ) : transactions && transactions.length > 0 ? (
            <div className="rounded-md border overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>ID</TableHead>
                    <TableHead>Sender</TableHead>
                    <TableHead>Receiver</TableHead>
                    <TableHead>Token</TableHead>
                    <TableHead className="text-right">Amount</TableHead>
                    <TableHead className="text-right">Date</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {transactions.map((tx) => (
                    <TableRow key={tx.id.toString()}>
                      <TableCell className="font-mono text-xs">#{tx.id.toString()}</TableCell>
                      <TableCell className="font-mono text-xs">{tx.sender.toString().slice(0, 12)}...</TableCell>
                      <TableCell className="font-mono text-xs">{tx.receiver.toString().slice(0, 12)}...</TableCell>
                      <TableCell>
                        <span className="rounded-full bg-primary/10 px-2 py-1 text-xs font-medium text-primary">
                          {tx.tokenType}
                        </span>
                      </TableCell>
                      <TableCell className="text-right font-semibold">{Number(tx.amount).toLocaleString()}</TableCell>
                      <TableCell className="text-right text-xs text-muted-foreground">
                        {new Date(Number(tx.timestamp) / 1000000).toLocaleString()}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <ArrowLeftRight className="mb-4 h-12 w-12 text-muted-foreground" />
              <h3 className="mb-2 text-lg font-semibold">No transactions yet</h3>
              <p className="mb-4 text-sm text-muted-foreground">
                Transactions will appear here once tokens are transferred.
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
