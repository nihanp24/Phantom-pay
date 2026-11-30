# Phantom Pay

**Privacy-focused NFC payment platform prototype**

Phantom Pay explores a privacy-oriented payment workflow by combining a mobile application, backend services, Solidity smart contracts, and zero-knowledge circuits.

> **Project status:** Prototype / academic project. This repository is not a production payment service. Do not use it to hold, transfer, or manage real funds.

## Overview

The project brings together a React Native (Expo) mobile client and a NestJS backend with blockchain and privacy components. The prototype covers NFC-oriented send/receive screens, biometric login, authenticated backend access, and privacy-focused contract and circuit work for deposits, transfers, and withdrawals.

## Features

- **Mobile client:** React Native with Expo, including biometric login and NFC send/receive screens.
- **Backend:** NestJS services using PostgreSQL and Redis.
- **Access controls:** JWT authentication, device-trust guards, and rate-limiting guards.
- **Smart contracts:** 16 Solidity contracts covering vaults, a Merkle-tree accumulator, a nullifier registry, and stealth transfers.
- **Zero-knowledge circuits:** Circom circuits for private deposits, transfers, and withdrawals.
- **Cryptography library:** Shared cryptographic functionality covering AES, ChaCha20, Ed25519, ECDH, Argon2, and Poseidon.
- **Containerisation and proxying:** Docker Compose and Nginx.
- **Contract tests:** Hardhat-based tests.

## Technology Stack

| Area | Technologies |
|---|---|
| Mobile | React Native, Expo |
| Backend | NestJS |
| Data and caching | PostgreSQL, Redis |
| Authentication | JWT, biometric login |
| Smart contracts | Solidity, Hardhat |
| Zero-knowledge | Circom |
| Cryptography | AES, ChaCha20, Ed25519, ECDH, Argon2, Poseidon |
| Infrastructure | Docker Compose, Nginx |

## Repository contents

The source archive is still being reviewed before its contents are committed. The directory map and service-specific setup instructions will be added after the actual project structure and configuration files have been verified; no unverified commands or paths are listed here.

## Security notes

This is a prototype and has not been represented as independently audited or production-ready. Smart contracts, cryptographic circuits, key management, authentication flows, and NFC interactions require thorough review and testing before any real-world deployment.

Do not commit:
- Private keys, seed phrases, wallet files, or keystores
- API tokens or database credentials
- Local `.env` files or other secrets
- Generated build outputs or dependency folders

## Scope and limitations

Phantom Pay is a software prototype demonstrating an integration of mobile, backend, smart-contract, and privacy-technology components. It is not a bank, licensed payment processor, or audited financial product.

## Author

**Nihan Pasha**  
GitHub: [@nihanp24](https://github.com/nihanp24)
