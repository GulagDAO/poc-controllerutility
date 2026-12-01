import Array "mo:core/Array";
import Map "mo:core/Map";
import Time "mo:core/Time";
import Nat "mo:core/Nat";
import Int "mo:core/Int";
import Order "mo:core/Order";
import Iter "mo:core/Iter";
import Text "mo:core/Text";
import Runtime "mo:core/Runtime";
import Principal "mo:core/Principal";
import AccessControl "authorization/access-control";
import Migration "migration";

(with migration = Migration.run)
actor {
  type Token = {
    name : Text;
    symbol : Text;
    totalSupply : Nat;
    decimals : Nat;
  };

  public type UserProfile = {
    name : Text;
  };

  type Wallet = {
    id : Principal.Principal;
    participantId : Text;
    icpBalance : Nat;
    payokBalance : Nat;
    gulagBalance : Nat;
  };

  type DaoWallet = {
    id : Principal.Principal;
    walletType : DaoWalletType;
    gulagBalance : Nat;
  };

  type DaoWalletType = {
    #uncirculatedGulag;
    #governanceReserve;
    #devTeamAllocation;
  };

  module DaoWalletType {
    public func fromText(text : Text) : DaoWalletType {
      switch (text) {
        case ("uncirculatedGulag") { #uncirculatedGulag };
        case ("governanceReserve") { #governanceReserve };
        case ("devTeamAllocation") { #devTeamAllocation };
        case (_) { Runtime.trap("Invalid DAO wallet type") };
      };
    };

    public func toText(walletType : DaoWalletType) : Text {
      switch (walletType) {
        case (#uncirculatedGulag) { "uncirculatedGulag" };
        case (#governanceReserve) { "governanceReserve" };
        case (#devTeamAllocation) { "devTeamAllocation" };
      };
    };
  };

  module Wallet {
    public func compare(wallet1 : Wallet, wallet2 : Wallet) : Order.Order {
      switch (wallet1.id.toText().compare(wallet2.id.toText())) {
        case (#equal) { wallet1.participantId.compare(wallet2.participantId) };
        case (order) { order };
      };
    };
  };

  type UnifiedWallet = {
    id : Principal.Principal;
    participantId : Text;
    icpBalance : Nat;
    payokBalance : Nat;
    gulagBalance : Nat;
    walletType : WalletType;
  };

  type WalletType = {
    #participant;
    #uncirculatedGulag;
    #governanceReserve;
    #devTeamAllocation;
  };

  type Transaction = {
    id : Nat;
    sender : Principal.Principal;
    receiver : Principal.Principal;
    amount : Nat;
    tokenType : Text;
    timestamp : Int;
  };

  module Transaction {
    public func compareByAmount(transaction1 : Transaction, transaction2 : Transaction) : Order.Order {
      Nat.compare(transaction1.amount, transaction2.amount);
    };

    public func compareByTimestamp(transaction1 : Transaction, transaction2 : Transaction) : Order.Order {
      Int.compare(transaction1.timestamp, transaction2.timestamp);
    };
  };

  // Manual Top-Up Record
  type TopUpRecord = {
    id : Nat;
    cycleAmount : Nat;
    canisterId : Text;
    timestamp : Int;
    operatorNotes : Text;
  };

  module TopUpRecord {
    public func compareByTimestamp(record1 : TopUpRecord, record2 : TopUpRecord) : Order.Order {
      Int.compare(record2.timestamp, record1.timestamp);
    };
  };

  // Authorization
  var accessControlState = AccessControl.initState();

  // System State
  var nextTransactionId = 0;
  var nextTopUpId = 0;
  let userProfiles = Map.empty<Principal.Principal, UserProfile>();

  // Token State
  let tokens = Map.fromIter<Text, Token>(
    ([("Payok", { name = "Payok Coin"; symbol = "Payok"; totalSupply = 0; decimals = 8 }), ("Gulag", { name = "Gulag Governance Token"; symbol = "Gulag"; totalSupply = 0; decimals = 8 })]).values()
  );

  // Wallet State
  let wallets = Map.empty<Principal.Principal, Wallet>();
  let daoWallets = Map.empty<Text, DaoWallet>();
  let transactions = Map.empty<Nat, Transaction>();

  // Manual Top-Up State
  let manualTopUps = Map.empty<Nat, TopUpRecord>();

  // Persistent owner principal (new for auto-admin)
  var ownerPrincipal : ?Principal.Principal = null;

  public shared ({ caller }) func initializeAccessControl() : async () {
    if (ownerPrincipal == null) {
      ownerPrincipal := ?caller;
    };

    AccessControl.initialize(accessControlState, caller);
    initializeDaoWallets();
  };

  func initializeDaoWallets() : () {
    let uncirculatedGulagWallet : DaoWallet = {
      id = Principal.fromText("uncirculatedGulagWallet");
      walletType = #uncirculatedGulag;
      gulagBalance = 0;
    };

    let governanceReserveWallet : DaoWallet = {
      id = Principal.fromText("governanceReserveWallet");
      walletType = #governanceReserve;
      gulagBalance = 0;
    };

    let devTeamAllocationWallet : DaoWallet = {
      id = Principal.fromText("devTeamAllocationWallet");
      walletType = #devTeamAllocation;
      gulagBalance = 0;
    };

    daoWallets.add("uncirculatedGulag", uncirculatedGulagWallet);
    daoWallets.add("governanceReserve", governanceReserveWallet);
    daoWallets.add("devTeamAllocation", devTeamAllocationWallet);
  };

  // Required Auth Query Functions
  public query ({ caller }) func getCallerUserRole() : async AccessControl.UserRole {
    if (isOwner(caller)) { #admin } else {
      AccessControl.getUserRole(accessControlState, caller);
    };
  };

  public shared ({ caller }) func assignCallerUserRole(user : Principal.Principal, role : AccessControl.UserRole) : async () {
    if (not isOwner(caller)) {
      AccessControl.assignRole(accessControlState, caller, user, role);
    };
  };

  public query ({ caller }) func isCallerAdmin() : async Bool {
    if (isOwner(caller)) { true } else {
      AccessControl.isAdmin(accessControlState, caller);
    };
  };

  // Required User Profile Functions
  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (isOwner(caller) or AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can access profiles");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal.Principal) : async ?UserProfile {
    if (caller != user and not isAdminOrOwner(caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (isOwner(caller) or AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  // Token Registration System
  public query ({ caller }) func getToken(tokenSymbol : Text) : async ?Token {
    tokens.get(tokenSymbol);
  };

  public query ({ caller }) func getAllTokens() : async [Token] {
    tokens.values().toArray();
  };

  // Participant Wallet Management
  public shared ({ caller }) func createParticipantWallet(participantId : Text) : async () {
    if (wallets.get(caller) != null) { Runtime.trap("This user already has a wallet.") };

    let wallet : Wallet = {
      id = caller;
      participantId;
      icpBalance = 0;
      payokBalance = 0;
      gulagBalance = 0;
    };
    wallets.add(caller, wallet);
  };

  public query ({ caller }) func getParticipantWalletBalance(walletId : Principal.Principal) : async (Nat, Nat, Nat) {
    switch (wallets.get(walletId)) {
      case (null) { Runtime.trap("Wallet not found") };
      case (?wallet) { (wallet.icpBalance, wallet.payokBalance, wallet.gulagBalance) };
    };
  };

  public query ({ caller }) func getAllParticipantWallets() : async [Wallet] {
    wallets.values().toArray().sort();
  };

  // DAO Wallet Queries
  public query ({ caller }) func getDaoWalletBalance(walletType : Text) : async Nat {
    switch (daoWallets.get(walletType)) {
      case (null) { Runtime.trap("DAO wallet not found") };
      case (?wallet) { wallet.gulagBalance };
    };
  };

  public query ({ caller }) func getAllDaoWallets() : async [DaoWallet] {
    daoWallets.values().toArray();
  };

  // Unified Wallet Queries
  public query ({ caller }) func getAllUnifiedWallets() : async [UnifiedWallet] {
    let participantWallets = wallets.values().toArray().map<Wallet, UnifiedWallet>(
      func(wallet) {
        {
          id = wallet.id;
          participantId = wallet.participantId;
          icpBalance = wallet.icpBalance;
          payokBalance = wallet.payokBalance;
          gulagBalance = wallet.gulagBalance;
          walletType = #participant;
        };
      }
    );

    let daoWalletsArray = daoWallets.values().toArray().map<DaoWallet, UnifiedWallet>(
      func(wallet) {
        {
          id = wallet.id;
          participantId = "";
          icpBalance = 0;
          payokBalance = 0;
          gulagBalance = wallet.gulagBalance;
          walletType = switch (wallet.walletType) {
            case (#uncirculatedGulag) { #uncirculatedGulag };
            case (#governanceReserve) { #governanceReserve };
            case (#devTeamAllocation) { #devTeamAllocation };
          };
        };
      }
    );

    participantWallets.concat(daoWalletsArray);
  };

  // Minting Distribution (Admin-only)
  public shared ({ caller }) func distributeMinting(walletId : Principal.Principal, amount : Nat, tokenType : Text) : async () {
    if (not isAdminOrOwner(caller)) {
      Runtime.trap("Unauthorized: Only admins can distribute minting");
    };

    switch (wallets.get(walletId)) {
      case (null) { Runtime.trap("Wallet not found") };
      case (?wallet) {
        let updatedWallet = updateBalance(wallet, amount, tokenType, true);
        wallets.add(walletId, updatedWallet);
        recordTransaction(caller, walletId, amount, tokenType, false);
      };
    };
  };

  // Transaction Processing
  public shared ({ caller }) func transferTokens(receiver : Principal.Principal, amount : Nat, tokenType : Text) : async () {
    switch (wallets.get(caller)) {
      case (null) { Runtime.trap("Sender wallet not found") };
      case (?senderWallet) {
        if (senderWallet.id == receiver) {
          switch (tokenType) {
            case ("ICP") { depositToWallet(caller, amount, "participant") };
            case ("Payok") { depositToWallet(caller, amount, "participant") };
            case ("Gulag") { depositToWallet(caller, amount, "participant") };
            case (_) { Runtime.trap("Invalid token type") };
          };
        } else {
          switch (wallets.get(receiver)) {
            case (null) { Runtime.trap("Recipient not found") };
            case (?_) {
              if (tokenType == "ICP" and senderWallet.icpBalance < amount) {
                Runtime.trap("Insufficient ICP balance for transaction");
              } else if (tokenType == "Payok" and senderWallet.payokBalance < amount) {
                Runtime.trap("Insufficient Payok balance for transaction");
              } else if (tokenType == "Gulag" and senderWallet.gulagBalance < amount) {
                Runtime.trap("Insufficient Gulag balance for transaction");
              } else {
                let updatedSender = updateBalance(senderWallet, amount, tokenType, false);
                switch (wallets.get(receiver)) {
                  case (null) { Runtime.trap("Wallet not found") };
                  case (?wallet) {
                    let updatedReceiver = updateBalance(wallet, amount, tokenType, true);
                    wallets.add(caller, updatedSender);
                    wallets.add(receiver, updatedReceiver);
                    recordTransaction(caller, receiver, amount, tokenType, false);
                  };
                };
              };
            };
          };
        };
      };
    };
  };

  // DAO to Participant Transfer (Admin-only)
  public shared ({ caller }) func transferDaoToParticipant(daoWalletType : Text, participantWalletId : Principal.Principal, amount : Nat) : async () {
    if (not isAdminOrOwner(caller)) {
      Runtime.trap("Unauthorized: Only admins can transfer from DAO wallets");
    };

    if (amount <= 0) {
      Runtime.trap("Transfer amount must be greater than zero");
    };

    let daoWallet = switch (daoWallets.get(daoWalletType)) {
      case (null) { Runtime.trap("DAO wallet not found") };
      case (?wallet) { wallet };
    };

    let participantWallet = switch (wallets.get(participantWalletId)) {
      case (null) { Runtime.trap("Participant wallet not found") };
      case (?wallet) { wallet };
    };

    if (daoWallet.gulagBalance < amount) {
      Runtime.trap("Insufficient balance in DAO wallet");
    };

    let updatedDaoWallet : DaoWallet = {
      id = daoWallet.id;
      walletType = switch (daoWallet.walletType) {
        case (#uncirculatedGulag) { #uncirculatedGulag };
        case (#governanceReserve) { #governanceReserve };
        case (#devTeamAllocation) { #devTeamAllocation };
      };
      gulagBalance = daoWallet.gulagBalance - amount;
    };

    let updatedParticipantWallet : Wallet = {
      id = participantWallet.id;
      participantId = participantWallet.participantId;
      icpBalance = participantWallet.icpBalance;
      payokBalance = participantWallet.payokBalance;
      gulagBalance = participantWallet.gulagBalance + amount;
    };

    daoWallets.add(daoWalletType, updatedDaoWallet);
    wallets.add(participantWalletId, updatedParticipantWallet);

    recordTransaction(daoWallet.id, participantWalletId, amount, "Gulag", true);
  };

  // Participant to DAO Transfer (User can transfer from own wallet)
  public shared ({ caller }) func transferParticipantToDao(participantWalletId : Principal.Principal, daoWalletType : Text, amount : Nat) : async () {
    if (caller != participantWalletId and not isAdminOrOwner(caller)) {
      Runtime.trap("Unauthorized: Can only transfer from your own wallet");
    };

    if (amount <= 0) {
      Runtime.trap("Transfer amount must be greater than zero");
    };

    let participantWallet = switch (wallets.get(participantWalletId)) {
      case (null) { Runtime.trap("Participant wallet not found") };
      case (?wallet) { wallet };
    };

    let daoWallet = switch (daoWallets.get(daoWalletType)) {
      case (null) { Runtime.trap("DAO wallet not found") };
      case (?wallet) { wallet };
    };

    if (participantWallet.gulagBalance < amount) {
      Runtime.trap("Insufficient balance in participant wallet");
    };

    let updatedParticipantWallet : Wallet = {
      id = participantWallet.id;
      participantId = participantWallet.participantId;
      icpBalance = participantWallet.icpBalance;
      payokBalance = participantWallet.payokBalance;
      gulagBalance = participantWallet.gulagBalance - amount;
    };

    let updatedDaoWallet : DaoWallet = {
      id = daoWallet.id;
      walletType = daoWallet.walletType;
      gulagBalance = daoWallet.gulagBalance + amount;
    };

    wallets.add(participantWalletId, updatedParticipantWallet);
    daoWallets.add(daoWalletType, updatedDaoWallet);

    recordTransaction(participantWalletId, daoWallet.id, amount, "Gulag", true);
  };

  // DAO to DAO Transfer (Admin-only)
  public shared ({ caller }) func transferDaoToDao(fromDaoWalletType : Text, toDaoWalletType : Text, amount : Nat) : async () {
    if (not isAdminOrOwner(caller)) {
      Runtime.trap("Unauthorized: Only admins can transfer between DAO wallets");
    };

    if (amount <= 0) {
      Runtime.trap("Transfer amount must be greater than zero");
    };

    let fromDaoWallet = switch (daoWallets.get(fromDaoWalletType)) {
      case (null) { Runtime.trap("Source DAO wallet not found") };
      case (?wallet) { wallet };
    };

    let toDaoWallet = switch (daoWallets.get(toDaoWalletType)) {
      case (null) { Runtime.trap("Target DAO wallet not found") };
      case (?wallet) { wallet };
    };

    if (fromDaoWallet.gulagBalance < amount) {
      Runtime.trap("Insufficient balance in source DAO wallet");
    };

    let updatedFromDaoWallet : DaoWallet = {
      id = fromDaoWallet.id;
      walletType = fromDaoWallet.walletType;
      gulagBalance = fromDaoWallet.gulagBalance - amount;
    };

    let updatedToDaoWallet : DaoWallet = {
      id = toDaoWallet.id;
      walletType = toDaoWallet.walletType;
      gulagBalance = toDaoWallet.gulagBalance + amount;
    };

    daoWallets.add(fromDaoWalletType, updatedFromDaoWallet);
    daoWallets.add(toDaoWalletType, updatedToDaoWallet);

    recordTransaction(fromDaoWallet.id, toDaoWallet.id, amount, "Gulag", true);
  };

  func depositToWallet(receiver : Principal.Principal, amount : Nat, walletType : Text) : () {
    switch (walletType) {
      case ("participant") {
        switch (wallets.get(receiver)) {
          case (null) { Runtime.trap("Wallet not found") };
          case (?wallet) {
            let updatedWallet : Wallet = {
              id = wallet.id;
              participantId = wallet.participantId;
              icpBalance = wallet.icpBalance;
              payokBalance = wallet.payokBalance;
              gulagBalance = wallet.gulagBalance + amount;
            };
            wallets.add(receiver, updatedWallet);
            recordTransaction(receiver, receiver, amount, "Gulag", false);
          };
        };
      };
      case ("uncirculatedGulag") {
        switch (daoWallets.get("uncirculatedGulag")) {
          case (null) { Runtime.trap("DAO wallet not found") };
          case (?wallet) {
            let updatedWallet : DaoWallet = {
              id = wallet.id;
              walletType = switch (wallet.walletType) {
                case (#uncirculatedGulag) { #uncirculatedGulag };
                case (#governanceReserve) { Runtime.trap("Invalid wallet type") };
                case (#devTeamAllocation) { Runtime.trap("Invalid wallet type") };
              };
              gulagBalance = wallet.gulagBalance + amount;
            };
            daoWallets.add("uncirculatedGulag", updatedWallet);
            recordTransaction(receiver, receiver, amount, "Gulag", true);
          };
        };
      };
      case ("governanceReserve") {
        switch (daoWallets.get("governanceReserve")) {
          case (null) { Runtime.trap("DAO wallet not found") };
          case (?wallet) {
            let updatedWallet : DaoWallet = {
              id = wallet.id;
              walletType = switch (wallet.walletType) {
                case (#governanceReserve) { #governanceReserve };
                case (#uncirculatedGulag) { Runtime.trap("Invalid wallet type") };
                case (#devTeamAllocation) { Runtime.trap("Invalid wallet type") };
              };
              gulagBalance = wallet.gulagBalance + amount;
            };
            daoWallets.add("governanceReserve", updatedWallet);
            recordTransaction(receiver, receiver, amount, "Gulag", true);
          };
        };
      };
      case ("devTeamAllocation") {
        switch (daoWallets.get("devTeamAllocation")) {
          case (null) { Runtime.trap("DAO wallet not found") };
          case (?wallet) {
            let updatedWallet : DaoWallet = {
              id = wallet.id;
              walletType = switch (wallet.walletType) {
                case (#devTeamAllocation) { #devTeamAllocation };
                case (#uncirculatedGulag) { Runtime.trap("Invalid wallet type") };
                case (#governanceReserve) { Runtime.trap("Invalid wallet type") };
              };
              gulagBalance = wallet.gulagBalance + amount;
            };
            daoWallets.add("devTeamAllocation", updatedWallet);
            recordTransaction(receiver, receiver, amount, "Gulag", true);
          };
        };
      };
      case (_) { Runtime.trap("Invalid wallet type") };
    };
  };

  func updateBalance(wallet : Wallet, amount : Nat, tokenType : Text, isCredit : Bool) : Wallet {
    let newBalance = if (isCredit) {
      wallet.gulagBalance + amount;
    } else if (wallet.gulagBalance < amount) {
      Runtime.trap("Insufficient balance for this operation");
    } else {
      wallet.gulagBalance - amount;
    };

    {
      id = wallet.id;
      participantId = wallet.participantId;
      icpBalance = wallet.icpBalance;
      payokBalance = wallet.payokBalance;
      gulagBalance = newBalance;
    };
  };

  func recordTransaction(sender : Principal.Principal, receiver : Principal.Principal, amount : Nat, tokenType : Text, _isDaoTransaction : Bool) : () {
    let transaction : Transaction = {
      id = nextTransactionId;
      sender;
      receiver;
      amount;
      tokenType;
      timestamp = Time.now();
    };

    transactions.add(nextTransactionId, transaction);
    nextTransactionId += 1;
  };

  // Manual Top-Up Logging Functions (Admin-only)
  public shared ({ caller }) func logManualTopUp(cycleAmount : Nat, canisterId : Text, operatorNotes : Text) : async () {
    if (not isAdminOrOwner(caller)) {
      Runtime.trap("Unauthorized: Only admins can log manual top-ups");
    };

    let record : TopUpRecord = {
      id = nextTopUpId;
      cycleAmount;
      canisterId;
      timestamp = Time.now();
      operatorNotes;
    };

    manualTopUps.add(nextTopUpId, record);
    nextTopUpId += 1;
  };

  public query ({ caller }) func getAllTopUpLogs() : async [TopUpRecord] {
    let topUpValues = manualTopUps.values().toArray();
    topUpValues.sort(TopUpRecord.compareByTimestamp);
  };

  // Transaction Queries
  public query ({ caller }) func getAllTransactions() : async [Transaction] {
    transactions.values().toArray();
  };

  public query ({ caller }) func getTransactionsByToken(tokenType : Text) : async [Transaction] {
    transactions.values().toArray().filter(
      func(transaction) {
        transaction.tokenType == tokenType;
      }
    );
  };

  public query ({ caller }) func getTransactionsByAmount() : async [Transaction] {
    transactions.values().toArray().sort(Transaction.compareByAmount);
  };

  public query ({ caller }) func getTransactionsByTimestamp() : async [Transaction] {
    transactions.values().toArray().sort(Transaction.compareByTimestamp);
  };

  // Admin check helper function for owner
  func isOwner(caller : Principal.Principal) : Bool {
    switch (ownerPrincipal) {
      case (null) { false };
      case (?owner) { caller == owner };
    };
  };

  // Helper function to check admin or owner status
  func isAdminOrOwner(caller : Principal.Principal) : Bool {
    isOwner(caller) or AccessControl.isAdmin(accessControlState, caller);
  };
};

