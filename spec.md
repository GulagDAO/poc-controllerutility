# POC ControllerUtility

## Overview
A Controller Utility canister that serves as the central management system for the Gulag DAO POC suite, handling wallet management, dual-token distribution, transaction processing for both Payok Coin and Gulag Governance Token, and manual top-up logging for administrative operations.

## Core Features

### Enhanced Dual-Asset Wallet Management
- Create and manage participant wallets for test ICP, Payok tokens, and Gulag tokens
- Maintain a registry of all participant wallets with unique identifiers
- Automatically create Gulag wallets for new participants during onboarding, linked to their principal and initialized with zero balance
- Initialize three DAO-level Gulag wallets at deployment: Uncirculated Gulag Wallet, Governance Reserve Wallet, and Dev Team Allocation Wallet, each with zero balances
- Store all DAO-level wallets within the central wallet map using unified balance tracking
- Track wallet balances for all three token types independently across participant and DAO wallets
- Support wallet lookup and balance queries for individual or combined assets
- Expand wallet structure to record token asset types and supply sources

### Token Registration System
- Store and manage token metadata for both Payok Coin and Gulag Governance Token
- Maintain token properties including name, symbol, totalSupply, and decimals
- Provide query functions for token metadata retrieval
- Support future token registration capabilities

### Dual-Token Minting Distribution
- Receive authorized minting distribution calls from the Coin Minting App for both token types
- Process Payok token distributions to participant wallets (existing functionality)
- Process Gulag token distributions to participant wallets (new functionality)
- Update participant balances based on distribution amounts for respective tokens
- Record all distribution events in separate token-specific ledgers

### Enhanced Transaction Processing
- Process transfers between participant wallets and DAO wallets for both Payok and Gulag tokens
- Process transfers between DAO-level Gulag wallets (Uncirculated, Governance Reserve, Dev Team Allocation)
- Validate wallet balances before executing transfers for each token type
- Prevent overdraft transactions across all token types
- Support test ICP, Payok token, and Gulag token transfers
- Maintain backward compatibility with existing Payok transfer functions

### Comprehensive Dual-Ledger Management
- Maintain separate on-chain transaction ledgers for Payok and Gulag tokens
- Record all Gulag token transactions including DAO-level wallet transactions for Treasury Portal reporting
- Record transaction details including sender, receiver, amount, token type, and timestamp
- Support stable storage for data persistence across both ledgers
- Provide query functions for transaction history and reporting per token type
- Enable unified query interfaces for combined ledger data

### Treasury Distribution Logic
- Handle DAO-controlled disbursements for both Payok and Gulag tokens
- Implement controlled disbursement mechanisms with uniform access control
- Apply predefined DAO governance rules for distribution authorization
- Track all treasury transactions in respective token ledgers
- Support treasury wallet-controlled distributions under consistent permission enforcement

### Manual Top-Up Logging Subsystem
- Maintain a persistent log of manual top-up events that survive canister upgrades
- Store top-up records with auto-incremented IDs, cycle amounts, canister IDs, timestamps, and operator notes
- Provide admin-restricted functionality to log new manual top-up events
- Support querying all top-up logs sorted by most recent timestamp first
- Enable administrative tracking and review of manual canister top-up operations

### Extended Unified Query Interfaces
- Provide consolidated query endpoints for combined balance summaries including DAO-level wallets
- Support per-asset balance and ledger queries for all wallet types
- Include DAO-level Gulag wallets (Uncirculated, Governance Reserve, Dev Team Allocation) in supply, distribution, and balance reports
- Generate total supply reports for both token types
- Enable Treasury Portal integration with formatted data responses including DAO wallet data
- Maintain queryable interfaces for Persona Creation App integration
- Support authorized external canister interactions

### Enhanced Auto-Admin Assignment and Ownership
- Automatically assign the deploying Internet Identity principal as the permanent admin/owner during canister initialization
- Embed the admin assignment check directly into the main actor initialization logic within `initializeAccessControl`
- Guarantee persistence of admin status through all redeployments and upgrades by storing the owner principal in stable storage
- Grant the owner principal unrestricted access to all functions including wallet creation, DAO operations, distributions, transfers, and manual top-up logging
- Implement fallback auto-auth mode that allows full admin access when Internet Identity is unavailable for solo or offline operations
- Ensure the owner principal bypasses all authorization barriers and access control restrictions
- Maintain backward compatibility with existing access control map and AccessControl module logic

## Frontend Features

### Admin Top-Up Management Interface
- Provide an AdminTopUpTab component accessible to admin users
- Include a form for logging manual top-ups with fields for cycle amount, canister ID, and optional operator notes
- Display a table view of all recorded top-ups sorted by most recent timestamp
- Auto-update the view when new entries are submitted
- Integrate with backend top-up logging functions through React Query hooks

### Enhanced Admin Detection and Access
- Automatically detect the owner principal or fallback auto-auth mode on application load
- Immediately show all admin interfaces including the Admin Top-Ups tab when owner status is detected
- Bypass Internet Identity login requirements when fallback auto-auth mode is active
- Ensure seamless access to all admin functionality regardless of Internet Identity availability
- Maintain full dashboard functionality for the owner principal in all scenarios

## Data Storage
The backend stores:
- Participant wallet registry with identifiers and balances for all token types
- DAO-level wallet registry including Uncirculated Gulag Wallet, Governance Reserve Wallet, and Dev Team Allocation Wallet
- Separate transaction ledgers for Payok and Gulag tokens with complete history including DAO transactions
- Token metadata registry for both Payok Coin and Gulag Governance Token
- Minting distribution records for both token types
- DAO governance rules and distribution policies
- Integration state for external canister communication
- Manual top-up log records with persistent storage across upgrades
- Access control map with role assignments including the permanent owner principal
- Owner principal identifier in stable storage for persistence across upgrades

## Integration Points
- Receives minting distribution calls from Coin Minting App for both token types
- Provides dual-asset data access to Persona Creation App
- Supports Treasury Portal queries and reporting with unified interfaces including DAO wallet data
- Maintains backward compatibility with existing Payok-only integrations
- Designed for future Internet Computer Mainnet compatibility

## Backward Compatibility
- All existing Payok Coin logic and API signatures remain unchanged
- Existing integrations continue functioning without modification
- New Gulag token functionality extends rather than replaces existing features
- Mainnet-translatable behavior preserved for all legacy operations
- Access control initialization remains compatible with existing AccessControl module while adding owner persistence
