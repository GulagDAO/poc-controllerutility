import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useActor } from './useActor';
import { Principal } from '@icp-sdk/core/principal';
import type { UserProfile, Wallet, Transaction, UserRole, Token, DaoWallet, UnifiedWallet, TopUpRecord } from '../backend';
import { toast } from 'sonner';

// User Profile Queries
export function useGetCallerUserProfile() {
  const { actor, isFetching: actorFetching } = useActor();

  const query = useQuery<UserProfile | null>({
    queryKey: ['currentUserProfile'],
    queryFn: async () => {
      if (!actor) return null;
      try {
        return await actor.getCallerUserProfile();
      } catch (error) {
        // If unauthorized (anonymous user), return null instead of throwing
        return null;
      }
    },
    enabled: !!actor && !actorFetching,
    retry: false,
  });

  return {
    ...query,
    isLoading: actorFetching || query.isLoading,
    isFetched: !!actor && query.isFetched,
  };
}

export function useSaveCallerUserProfile() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (profile: UserProfile) => {
      if (!actor) throw new Error('Actor not available');
      return actor.saveCallerUserProfile(profile);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['currentUserProfile'] });
      toast.success('Profile saved successfully');
    },
    onError: (error: Error) => {
      toast.error(`Failed to save profile: ${error.message}`);
    },
  });
}

// Token Queries
export function useGetAllTokens() {
  const { actor, isFetching } = useActor();

  return useQuery<Token[]>({
    queryKey: ['tokens'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllTokens();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetToken(tokenSymbol: string) {
  const { actor, isFetching } = useActor();

  return useQuery<Token | null>({
    queryKey: ['token', tokenSymbol],
    queryFn: async () => {
      if (!actor) return null;
      return actor.getToken(tokenSymbol);
    },
    enabled: !!actor && !isFetching && !!tokenSymbol,
  });
}

// Participant Wallet Queries
export function useGetAllParticipantWallets() {
  const { actor, isFetching } = useActor();

  return useQuery<Wallet[]>({
    queryKey: ['participantWallets'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllParticipantWallets();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetParticipantWalletBalance(walletId: Principal | null) {
  const { actor, isFetching } = useActor();

  return useQuery<[bigint, bigint, bigint]>({
    queryKey: ['participantWalletBalance', walletId?.toString()],
    queryFn: async () => {
      if (!actor || !walletId) throw new Error('Actor or wallet ID not available');
      return actor.getParticipantWalletBalance(walletId);
    },
    enabled: !!actor && !isFetching && !!walletId,
  });
}

export function useCreateParticipantWallet() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (participantId: string) => {
      if (!actor) throw new Error('Actor not available');
      return actor.createParticipantWallet(participantId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['participantWallets'] });
      queryClient.invalidateQueries({ queryKey: ['unifiedWallets'] });
      toast.success('Wallet created successfully');
    },
    onError: (error: Error) => {
      toast.error(`Failed to create wallet: ${error.message}`);
    },
  });
}

// DAO Wallet Queries
export function useGetAllDaoWallets() {
  const { actor, isFetching } = useActor();

  return useQuery<DaoWallet[]>({
    queryKey: ['daoWallets'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllDaoWallets();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetDaoWalletBalance(walletType: string) {
  const { actor, isFetching } = useActor();

  return useQuery<bigint>({
    queryKey: ['daoWalletBalance', walletType],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.getDaoWalletBalance(walletType);
    },
    enabled: !!actor && !isFetching && !!walletType,
  });
}

// Unified Wallet Queries
export function useGetAllUnifiedWallets() {
  const { actor, isFetching } = useActor();

  return useQuery<UnifiedWallet[]>({
    queryKey: ['unifiedWallets'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllUnifiedWallets();
    },
    enabled: !!actor && !isFetching,
  });
}

// Transaction Queries
export function useGetAllTransactions() {
  const { actor, isFetching } = useActor();

  return useQuery<Transaction[]>({
    queryKey: ['transactions'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllTransactions();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetTransactionsByTimestamp() {
  const { actor, isFetching } = useActor();

  return useQuery<Transaction[]>({
    queryKey: ['transactionsByTimestamp'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getTransactionsByTimestamp();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetTransactionsByAmount() {
  const { actor, isFetching } = useActor();

  return useQuery<Transaction[]>({
    queryKey: ['transactionsByAmount'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getTransactionsByAmount();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetTransactionsByToken(tokenType: string) {
  const { actor, isFetching } = useActor();

  return useQuery<Transaction[]>({
    queryKey: ['transactionsByToken', tokenType],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getTransactionsByToken(tokenType);
    },
    enabled: !!actor && !isFetching && !!tokenType,
  });
}

// Minting Distribution
export function useDistributeMinting() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ walletId, amount, tokenType }: { walletId: Principal; amount: bigint; tokenType: string }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.distributeMinting(walletId, amount, tokenType);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['participantWallets'] });
      queryClient.invalidateQueries({ queryKey: ['unifiedWallets'] });
      queryClient.invalidateQueries({ queryKey: ['transactions'] });
      queryClient.invalidateQueries({ queryKey: ['transactionsByTimestamp'] });
      toast.success('Minting distributed successfully');
    },
    onError: (error: Error) => {
      toast.error(`Failed to distribute minting: ${error.message}`);
    },
  });
}

// Transfer Tokens
export function useTransferTokens() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      receiver,
      amount,
      tokenType,
    }: {
      receiver: Principal;
      amount: bigint;
      tokenType: string;
    }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.transferTokens(receiver, amount, tokenType);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['participantWallets'] });
      queryClient.invalidateQueries({ queryKey: ['unifiedWallets'] });
      queryClient.invalidateQueries({ queryKey: ['transactions'] });
      queryClient.invalidateQueries({ queryKey: ['transactionsByTimestamp'] });
      toast.success('Transfer completed successfully');
    },
    onError: (error: Error) => {
      toast.error(`Transfer failed: ${error.message}`);
    },
  });
}

// DAO Transfer Functions
export function useTransferDaoToParticipant() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      daoWalletType,
      participantWalletId,
      amount,
    }: {
      daoWalletType: string;
      participantWalletId: Principal;
      amount: bigint;
    }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.transferDaoToParticipant(daoWalletType, participantWalletId, amount);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['participantWallets'] });
      queryClient.invalidateQueries({ queryKey: ['daoWallets'] });
      queryClient.invalidateQueries({ queryKey: ['unifiedWallets'] });
      queryClient.invalidateQueries({ queryKey: ['transactions'] });
      queryClient.invalidateQueries({ queryKey: ['transactionsByTimestamp'] });
      toast.success('DAO to participant transfer completed');
    },
    onError: (error: Error) => {
      toast.error(`Transfer failed: ${error.message}`);
    },
  });
}

export function useTransferParticipantToDao() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      participantWalletId,
      daoWalletType,
      amount,
    }: {
      participantWalletId: Principal;
      daoWalletType: string;
      amount: bigint;
    }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.transferParticipantToDao(participantWalletId, daoWalletType, amount);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['participantWallets'] });
      queryClient.invalidateQueries({ queryKey: ['daoWallets'] });
      queryClient.invalidateQueries({ queryKey: ['unifiedWallets'] });
      queryClient.invalidateQueries({ queryKey: ['transactions'] });
      queryClient.invalidateQueries({ queryKey: ['transactionsByTimestamp'] });
      toast.success('Participant to DAO transfer completed');
    },
    onError: (error: Error) => {
      toast.error(`Transfer failed: ${error.message}`);
    },
  });
}

export function useTransferDaoToDao() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      fromDaoWalletType,
      toDaoWalletType,
      amount,
    }: {
      fromDaoWalletType: string;
      toDaoWalletType: string;
      amount: bigint;
    }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.transferDaoToDao(fromDaoWalletType, toDaoWalletType, amount);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['daoWallets'] });
      queryClient.invalidateQueries({ queryKey: ['unifiedWallets'] });
      queryClient.invalidateQueries({ queryKey: ['transactions'] });
      queryClient.invalidateQueries({ queryKey: ['transactionsByTimestamp'] });
      toast.success('DAO to DAO transfer completed');
    },
    onError: (error: Error) => {
      toast.error(`Transfer failed: ${error.message}`);
    },
  });
}

// Manual Top-Up Queries
export function useGetAllTopUpLogs() {
  const { actor, isFetching } = useActor();

  return useQuery<TopUpRecord[]>({
    queryKey: ['topUpLogs'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllTopUpLogs();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useLogManualTopUp() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      cycleAmount,
      canisterId,
      operatorNotes,
    }: {
      cycleAmount: bigint;
      canisterId: string;
      operatorNotes: string;
    }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.logManualTopUp(cycleAmount, canisterId, operatorNotes);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['topUpLogs'] });
      toast.success('Top-up logged successfully');
    },
    onError: (error: Error) => {
      toast.error(`Failed to log top-up: ${error.message}`);
    },
  });
}

// Admin Queries
export function useIsCallerAdmin() {
  const { actor, isFetching } = useActor();

  return useQuery<boolean>({
    queryKey: ['isAdmin'],
    queryFn: async () => {
      if (!actor) return false;
      try {
        return await actor.isCallerAdmin();
      } catch (error) {
        // If there's an error checking admin status, assume not admin
        return false;
      }
    },
    enabled: !!actor && !isFetching,
    staleTime: 0, // Always refetch to ensure fresh admin status
  });
}

export function useGetCallerUserRole() {
  const { actor, isFetching } = useActor();

  return useQuery<UserRole>({
    queryKey: ['userRole'],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.getCallerUserRole();
    },
    enabled: !!actor && !isFetching,
    staleTime: 0, // Always refetch to ensure fresh role status
  });
}
