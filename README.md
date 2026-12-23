# TallyERP WhatsApp Notification Service

## Project Overview

TallyERP WhatsApp is a Node.js-based notification service designed to connect Tally ERP with WhatsApp Business API.

The project aims to automatically send WhatsApp notifications when Sales Invoices, Payment Vouchers, or Receipt Vouchers are created in Tally.

It will also support manual notification triggering, delivery tracking, duplicate prevention, and safe testing.

## Features

### Planned Features
- Tally ERP HTTP/XML integration
- Sales Invoice notifications
- Payment and Receipt notifications
- Phone number validation and normalization
- WhatsApp message templates
- Mock and Live WhatsApp providers
- Sequential notification processing
- Duplicate message prevention
- Manual resend functionality
- Notification status tracking

### Currently Implemented
- Node.js project initialization
- Environment configuration template
- Configuration loading and validation
- Structured JSON logging
- Request ID generation
- Sensitive-field log redaction
- Application initialization

## Technology Stack

- Node.js
- JavaScript ES Modules
- Tally ERP HTTP/XML
- WhatsApp Business API (planned)
- Git and GitHub

## Project Structure

- `src/` - Main application source code
- `src/index.js` - Application entry point
- `src/logger.js` - Structured logging system
- `config/` - Configuration management
- `config/loadConfig.js` - Configuration loader
- `tests/` - Automated tests
- `.env.example` - Example environment settings
- `.gitignore` - Files excluded from Git
- `package.json` - Node.js project configuration
- `README.md` - Project documentation

## Requirements

Before starting, install:

- Node.js version 22 or newer
- Git
- Visual Studio Code

Tally ERP connectivity will be required for real integration testing.

WhatsApp Business API credentials will be required for live message sending.

## Local Setup

### Step 1: Clone Repository

```powershell
git clone https://github.com/Savankansa/tallyERP-whatsapp.git
```

### Step 2: Open Project Folder

```powershell
cd tallyERP-whatsapp
```

### Step 3: Configure Environment

Copy `.env.example` to `.env`:

```powershell
Copy-Item .env.example .env
```

Edit `.env` according to your local environment.

Never commit real API credentials to GitHub.

### Step 4: Start Application

```powershell
node src/index.js
```

Alternatively:

```powershell
npm.cmd start
```

## Environment Variables

| Variable | Description | Default |
|---|---|---|
| TALLY_HOST | Tally server hostname | localhost |
| TALLY_PORT | Tally HTTP/XML port | 9000 |
| TALLY_POLL_INTERVAL_MS | Polling interval | 5000 |
| WHATSAPP_PROVIDER | mock or live | mock |
| WHATSAPP_ACCESS_TOKEN | WhatsApp API access token | Empty |
| WHATSAPP_PHONE_NUMBER_ID | WhatsApp phone number ID | Empty |
| WHATSAPP_API_VERSION | WhatsApp API version | Empty |
| NODE_ENV | Application environment | development |
| LOG_LEVEL | Logging level | info |

## WhatsApp Modes

### Mock Mode

Mock mode is intended for testing without sending real WhatsApp messages.

The actual mock sender will be implemented in a later issue.

### Live Mode

Live mode will use WhatsApp Business API.

It requires valid API credentials and approved templates where applicable.

## Logging

The application uses structured JSON logging.

Each log entry includes:

- Timestamp
- Log level
- Request ID
- Message
- Additional data

Sensitive fields such as API tokens and passwords are redacted.

Do not log raw customer information or complete WhatsApp payloads.

## Troubleshooting

### npm.ps1 Execution Error

If PowerShell blocks npm scripts, use:

```powershell
npm.cmd start
```

### Module Not Found

Check that the required JavaScript file exists in the correct project directory.

### Invalid Configuration

Verify the environment variables in `.env`.

### Tally Connection Issues

When Tally integration is implemented:

- Verify that Tally is running.
- Check the configured host and port.
- Confirm that the HTTP/XML listener is enabled.
- Use a test company for integration testing.

### WhatsApp Sending Issues

When WhatsApp integration is implemented:

- Verify API credentials.
- Check message template configuration.
- Review application logs without exposing tokens.

## Development Roadmap

1. Repository setup and configuration
2. Tally XML integration
3. Phone normalization and message templates
4. WhatsApp sender implementation
5. Queue management and duplicate prevention
6. Manual resend, status tracking, and end-to-end testing

## Security

- Never commit `.env` containing real credentials.
- Never expose API access tokens in logs.
- Validate configuration before enabling live mode.
- Use mock mode during initial development.
- Avoid using real customer data during testing.

## Current Status

Issue 1 implementation is in progress.

Application initialization, configuration loading, and basic logging have been manually tested.

Automated tests and remaining integration features are pending.
## Recommended Architecture (Issue #1)

The planned service uses a Tally connector and a background notification service.

### Automatic Voucher Watcher
- Polls Tally HTTP/XML for new or modified Sales Invoices.
- Detects Payment and Receipt Vouchers.
- Triggers notifications when eligible changes are found.

### Manual Notification Trigger
- Allows notifications for specific vouchers.
- Supports manual resending.
- Uses mock mode for safe testing.

### Background Notification Service
- Validates recipients and prepares messages.
- Processes notification jobs sequentially.
- Prevents duplicate notifications.
- Tracks delivery status and failures.

## Key Practical Realities (Issue #2)

### Tally XML Listener
- Use the configured HTTP/XML endpoint.
- Process Tally requests sequentially.
- Check XML errors even when HTTP status is 200.

### Phone Number Normalization
- Validate customer phone numbers.
- Normalize valid numbers to E.164 format.
- Handle missing or invalid numbers safely.

### WhatsApp Business Messaging
- Use approved Utility templates where required.
- Support mock and live provider modes.
- Respect WhatsApp messaging requirements.

### Idempotency and Delivery Tracking
- Identify notifications using company, voucher type, voucher ID, and event type.
- Persist notification records.
- Prevent duplicate messages during retries.
- Track notification delivery status.

These sections document the planned architecture and implementation requirements. The corresponding integrations will be implemented in later development stages.