import Map "mo:core/Map";
import Nat "mo:core/Nat";
import Principal "mo:core/Principal";

module {
  public type Token = {
    name : Text;
    symbol : Text;
    totalSupply : Nat;
    decimals : Nat;
  };

  public type UserProfile = {
    name : Text;
  };

  public type Wallet = {
    id : Principal.Principal;
    participantId : Text;
    icpBalance : Nat;
    payokBalance : Nat;
    gulagBalance : Nat;
  };

  public type DaoWallet = {
    id : Principal.Principal;
    walletType : DaoWalletType;
    gulagBalance : Nat;
  };

  public type DaoWalletType = {
    #uncirculatedGulag;
    #governanceReserve;
    #devTeamAllocation;
  };

  public type UnifiedWallet = {
    id : Principal.Principal;
    participantId : Text;
    icpBalance : Nat;
    payokBalance : Nat;
    gulagBalance : Nat;
    walletType : WalletType;
  };

  public type WalletType = {
    #participant;
    #uncirculatedGulag;
    #governanceReserve;
    #devTeamAllocation;
  };

  public type Transaction = {
    id : Nat;
    sender : Principal.Principal;
    receiver : Principal.Principal;
    amount : Nat;
    tokenType : Text;
    timestamp : Int;
  };

  public type TopUpRecord = {
    id : Nat;
    cycleAmount : Nat;
    canisterId : Text;
    timestamp : Int;
    operatorNotes : Text;
  };

  public type OldActor = {
    nextTransactionId : Nat;
    nextTopUpId : Nat;
    userProfiles : Map.Map<Principal.Principal, UserProfile>;
    tokens : Map.Map<Text, Token>;
    wallets : Map.Map<Principal.Principal, Wallet>;
    daoWallets : Map.Map<Text, DaoWallet>;
    transactions : Map.Map<Nat, Transaction>;
    manualTopUps : Map.Map<Nat, TopUpRecord>;
  };

  public type NewActor = {
    nextTransactionId : Nat;
    nextTopUpId : Nat;
    userProfiles : Map.Map<Principal.Principal, UserProfile>;
    tokens : Map.Map<Text, Token>;
    wallets : Map.Map<Principal.Principal, Wallet>;
    daoWallets : Map.Map<Text, DaoWallet>;
    transactions : Map.Map<Nat, Transaction>;
    manualTopUps : Map.Map<Nat, TopUpRecord>;
    ownerPrincipal : ?Principal.Principal;
  };

  public func run(old : OldActor) : NewActor {
    { old with ownerPrincipal = null };
  };
};
