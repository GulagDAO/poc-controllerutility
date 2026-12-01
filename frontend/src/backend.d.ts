import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface Wallet {
    id: Principal;
    gulagBalance: bigint;
    icpBalance: bigint;
    participantId: string;
    payokBalance: bigint;
}
export interface TopUpRecord {
    id: bigint;
    operatorNotes: string;
    timestamp: bigint;
    cycleAmount: bigint;
    canisterId: string;
}
export interface Token {
    decimals: bigint;
    name: string;
    totalSupply: bigint;
    symbol: string;
}
export type Principal = Principal;
export interface DaoWallet {
    id: Principal;
    gulagBalance: bigint;
    walletType: DaoWalletType;
}
export interface UnifiedWallet {
    id: Principal;
    gulagBalance: bigint;
    walletType: WalletType;
    icpBalance: bigint;
    participantId: string;
    payokBalance: bigint;
}
export interface UserProfile {
    name: string;
}
export interface Transaction {
    id: bigint;
    sender: Principal;
    timestamp: bigint;
    tokenType: string;
    amount: bigint;
    receiver: Principal;
}
export enum DaoWalletType {
    devTeamAllocation = "devTeamAllocation",
    governanceReserve = "governanceReserve",
    uncirculatedGulag = "uncirculatedGulag"
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export enum WalletType {
    devTeamAllocation = "devTeamAllocation",
    participant = "participant",
    governanceReserve = "governanceReserve",
    uncirculatedGulag = "uncirculatedGulag"
}
export interface backendInterface {
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    createParticipantWallet(participantId: string): Promise<void>;
    distributeMinting(walletId: Principal, amount: bigint, tokenType: string): Promise<void>;
    getAllDaoWallets(): Promise<Array<DaoWallet>>;
    getAllParticipantWallets(): Promise<Array<Wallet>>;
    getAllTokens(): Promise<Array<Token>>;
    getAllTopUpLogs(): Promise<Array<TopUpRecord>>;
    getAllTransactions(): Promise<Array<Transaction>>;
    getAllUnifiedWallets(): Promise<Array<UnifiedWallet>>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getDaoWalletBalance(walletType: string): Promise<bigint>;
    getParticipantWalletBalance(walletId: Principal): Promise<[bigint, bigint, bigint]>;
    getToken(tokenSymbol: string): Promise<Token | null>;
    getTransactionsByAmount(): Promise<Array<Transaction>>;
    getTransactionsByTimestamp(): Promise<Array<Transaction>>;
    getTransactionsByToken(tokenType: string): Promise<Array<Transaction>>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    initializeAccessControl(): Promise<void>;
    isCallerAdmin(): Promise<boolean>;
    logManualTopUp(cycleAmount: bigint, canisterId: string, operatorNotes: string): Promise<void>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    transferDaoToDao(fromDaoWalletType: string, toDaoWalletType: string, amount: bigint): Promise<void>;
    transferDaoToParticipant(daoWalletType: string, participantWalletId: Principal, amount: bigint): Promise<void>;
    transferParticipantToDao(participantWalletId: Principal, daoWalletType: string, amount: bigint): Promise<void>;
    transferTokens(receiver: Principal, amount: bigint, tokenType: string): Promise<void>;
}
