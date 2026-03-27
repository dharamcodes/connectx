# ConnectX - Kafka Management Studio

<div align="center">

A modern, desktop-based Kafka management studio built with **Tauri**, **React**, and **TypeScript**. Manage clusters, produce messages, consume data, explore topics, and monitor metrics—all from an intuitive visual interface.

[Features](#features) • [Installation](#installation) • [Usage](#usage) • [Screenshots](#screenshots) • [Technology Stack](#technology-stack)

</div>

---

## Overview

ConnectX is a powerful desktop application designed to simplify Apache Kafka cluster management. Whether you're developing, testing, or managing production Kafka clusters, ConnectX provides a comprehensive suite of tools to handle cluster configuration, message publishing and consumption, data exploration, and real-time monitoring—all without touching the command line.

Built as a modern alternative to CLI tools, ConnectX combines the power of Kafka with a responsive, user-friendly interface that makes complex operations accessible to everyone on your team.

---

## ✨ Features

### Core Capabilities

- **🔌 Multi-Cluster Management** — Add, edit, and manage multiple Kafka cluster configurations with support for various security protocols
- **🚀 Message Publishing** — Produce messages with custom formats, compression, headers, and advanced scheduling options
- **📥 Message Consumption** — Create consumer groups, consume messages with flexible offset selection, and browse historical data
- **🔍 Data Exploration** — Search and filter messages across partitions with full message inspection and JSON formatting
- **📊 Real-Time Monitoring** — View cluster metrics, broker statistics, and performance indicators at a glance
- **🔐 Enterprise Security** — Support for SSL, SASL with multiple authentication mechanisms (PLAIN, SCRAM-SHA-512)
- **🌓 Dark/Light Theme** — Seamless theme switching with persistent preferences
- **📱 Responsive Design** — Works smoothly across different screen sizes

### Cluster Management Features

- Multiple security protocols: Plaintext, SSL, SASL-Plaintext, SASL-SSL
- SASL mechanisms: PLAIN and SCRAM-SHA-512
- Environment tagging: Dev, Staging, Prod, UAT, DR, Local
- Real-time cluster metadata fetching
- One-click cluster connect/disconnect

### Producer Features

- Multiple message formats: String, JSON, Binary (Base64)
- Compression options: None, Gzip, Snappy, LZ4, Zstd
- Custom message keys and values
- Message headers support
- Partition selection or auto-routing
- Batch/scheduled publishing with configurable intervals
- Publishing history (up to 100 entries)

### Consumer Features

- Dynamic consumer group creation and management
- Configurable offset types: Earliest, Latest, Custom offset
- Live message streaming and pagination (10 messages per page)
- Detailed message inspection
- Consumer group information display

### Explorer Features

- Browse all topics in the cluster
- Search and filter topics
- Per-partition or cluster-wide message browsing
- Message search and filtering capabilities
- JSON auto-detection and formatting
- Offset navigation (earliest, latest, custom)
- Message count and lag information

### Metrics Dashboard

- Real-time cluster performance metrics
- Broker-level statistics
- Messages-in/out rates
- Bytes-in/out rates
- 1-hour time range display
- Manual refresh capability
- Active cluster status indicator

---

## 🛠️ Installation

### Prerequisites

- **Node.js** 16+ and npm
- **Rust** 1.70+ (for Tauri native build)
- **Tauri CLI** (optional, will be installed via npm)

### Setup Steps

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd connectx
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Run in development mode**
   ```bash
   npm run tauri dev
   ```
   This will launch the Tauri development server and open the ConnectX application.

4. **Build for production**
   ```bash
   npm run build
   ```
   The built application will be available in the `src-tauri/target/release/` directory.

### Initial Setup

On first launch:
1. The Clusters screen will be displayed
2. Click **"Add Cluster"** to configure your first Kafka cluster connection
3. Fill in the cluster details (name, broker addresses, security protocol)
4. Select appropriate authentication if required
5. Save the cluster configuration

---

## 📸 Screenshots

### Screen 1: Clusters Management

![Clusters Management Screen](./public/screenshots/screenshot-1-clusters.png)

**Path to take screenshot:** Navigate to the "Clusters" tab (default view on app launch)

**Description:**
The Clusters screen is your hub for managing all Kafka cluster configurations. Add new clusters, edit existing ones, or delete configurations. Each cluster card displays connection status, broker count, and environment tags for quick identification. Click on any cluster to view its topics, create new topics, and manage topic configurations. Supports multiple security protocols for enterprise environments.

**Key Features Visible:**
- List of all configured clusters with status indicators
- "Add Cluster" button for new configurations
- Cluster detail cards showing broker count and environment
- Topic count and quick action buttons per cluster

---

### Screen 2: Producers (Message Publishing)

![Producers Screen](./public/screenshots/screenshot-2-producers.png)

**Path to take screenshot:** Click on the "Producers" tab in the main navigation

**Description:**
The Producers screen enables you to publish messages to any topic in your connected cluster. Select your target topic, choose a message format (String, JSON, or Base64), set compression options, and add custom headers if needed. The interface provides a code editor for message composition with syntax highlighting. You can view your publishing history and resend previous messages with a single click.

**Key Features Visible:**
- Topic selection dropdown
- Message format selector (String, JSON, Base64)
- Compression options (None, Gzip, Snappy, LZ4, Zstd)
- Key/Value input fields
- Message headers section
- Partition selection
- Publish history sidebar

---

### Screen 3: Consumers (Message Consumption)

![Consumers Screen](./public/screenshots/screenshot-3-consumers.png)

**Path to take screenshot:** Click on the "Consumers" tab in the main navigation

**Description:**
The Consumers screen allows you to create consumer groups and consume messages from topics. Configure offset selection (start from earliest, latest, or a specific offset), create new consumer groups with custom rebalancing protocols, and browse messages in real-time. Messages are paginated for easy navigation, and each message can be inspected in detail to view headers, key, value, partition, and offset information.

**Key Features Visible:**
- Consumer group creation form
- Topic selection for consumption
- Offset type selection (Earliest, Latest, Custom)
- Message list with pagination controls
- Consumer group information table
- Message detail inspection panel

---

### Screen 4: Explorer (Data Browsing)

![Explorer Screen](./public/screenshots/screenshot-4-explorer.png)

**Path to take screenshot:** Click on the "Explorer" tab in the main navigation

**Description:**
The Explorer screen provides advanced data browsing capabilities for historical message inspection. Search and filter across all topics, browse messages by partition, apply custom filters, and navigate using offset controls. JSON messages are automatically detected and formatted for readability. This is ideal for debugging issues, auditing message content, or performing data analysis without writing custom scripts.

**Key Features Visible:**
- Topic list with search functionality
- Partition selector (specific or all)
- Offset navigation controls
- Message list with search/filter options
- Message detail view with formatted JSON
- Message count and lag information display

---

### Screen 5: Metrics Dashboard

![Metrics Dashboard Screen](./public/screenshots/screenshot-5-metrics.png)

**Path to take screenshot:** Click on the "Metrics" tab in the main navigation

**Description:**
The Metrics dashboard provides real-time monitoring of your Kafka cluster's performance. View cluster-wide metrics and per-broker statistics including message throughput (messages-in/out), data throughput (bytes-in/out), and lag information. Charts display data for the last hour with the ability to observe trends and identify performance anomalies. The dashboard auto-refreshes and can be manually updated to ensure you're viewing current data.

**Key Features Visible:**
- Cluster connection status indicator
- Multiple metric cards (Messages In, Messages Out, Bytes In, Bytes Out)
- Line charts showing 1-hour metrics trends
- Per-broker statistics table
- Real-time refresh capability
- Manual refresh button

---

## 📖 Usage Guide

### Adding Your First Cluster

1. Launch ConnectX and navigate to the **Clusters** tab
2. Click the **"Add Cluster"** button
3. Fill in cluster details:
   - **Cluster Name** — A friendly name for identification
   - **Bootstrap Servers** — Broker addresses (e.g., `localhost:9092` or `broker1:9092,broker2:9092`)
   - **Security Protocol** — Select based on your setup (Plaintext, SSL, SASL-Plaintext, SASL-SSL)
   - **SASL Mechanism** (if applicable) — PLAIN or SCRAM-SHA-512
   - **Environment** — Tag for organization (Dev, Staging, Prod, UAT, DR, Local)
4. Click **Save Cluster**
5. Your cluster will appear in the cluster list and be available across all screens

### Publishing Messages

1. Navigate to the **Producers** screen
2. Select your target **Topic** from the dropdown
3. Choose **Message Format**:
   - **String** — Plain text messages
   - **JSON** — Structured data (syntax highlighting included)
   - **Base64** — Binary data encoding
4. (Optional) Enable **Compression** and select algorithm
5. (Optional) Add **Headers** for metadata
6. Enter your **Key** and **Value** in the respective fields
7. (Optional) Select a specific **Partition** or let Kafka route automatically
8. Click **Publish** to send the message
9. Your message appears in the Publishing History for quick reference

### Consuming Messages

1. Navigate to the **Consumers** screen
2. Create a new consumer group:
   - Click **"Create Consumer Group"**
   - Enter a group name
   - Select the topic(s) to consume from
   - Choose rebalancing protocol
   - Click **Create**
3. Select your consumer group from the list
4. Choose **Offset Type**:
   - **Earliest** — Start from the first message
   - **Latest** — Start from the most recent message
   - **Custom** — Specify a particular offset
5. Browse messages in the list, click on any message to inspect full details
6. Use pagination controls to navigate through messages

### Exploring Historical Data

1. Navigate to the **Explorer** screen
2. Search for topics using the search bar
3. Select a topic to open it
4. Choose to browse **All Partitions** or select a **Specific Partition**
5. Use offset controls to navigate:
   - Jump to earliest or latest message
   - Specify a custom offset
6. Search/filter messages using keywords
7. Click on any message to view full details with JSON formatting (if applicable)

### Monitoring Cluster Health

1. Navigate to the **Metrics** screen
2. Verify the **cluster connection status** at the top
3. Review metric cards for:
   - Messages In/Out per second
   - Bytes In/Out per second
   - Consumer lag information
4. View charts showing 1-hour trends
5. Scroll down to see per-broker statistics
6. Click **Refresh** to update metrics manually or wait for auto-refresh

---

## 🔐 Security Features

ConnectX supports enterprise-grade security configurations for Kafka clusters:

### Supported Protocols
- **Plaintext** — For development/testing environments
- **SSL/TLS** — Encrypted communication with certificate validation
- **SASL-Plaintext** — Username/password authentication over plaintext
- **SASL-SSL** — Username/password authentication over encrypted connection

### Authentication Mechanisms
- **PLAIN** — Simple username/password mechanism
- **SCRAM-SHA-512** — Salted Challenge Response Authentication Mechanism with SHA-512 hashing

### Best Practices
- Use SSL or SASL-SSL for production environments
- Store sensitive credentials securely (don't share config files)
- Use SCRAM-SHA-512 over PLAIN for better security
- Tag clusters as "Prod" or "UAT" for easy identification in multi-environment setups
- Regularly audit cluster access and consumer group activity

---

## 🛠️ Technology Stack

| Layer | Technology |
|-------|------------|
| **Desktop Runtime** | Tauri 2.x |
| **Frontend Framework** | React 19.x |
| **Language** | TypeScript |
| **UI Library** | Material-UI (MUI) 7.x |
| **State Management** | React Context (KafkaContext) |
| **Build Tool** | Vite 7.x |
| **Backend Processing** | Rust |
| **Kafka Client** | Rust Kafka libraries (rdkafka, rskafka) |
| **Code Editor** | React Simple Code Editor |
| **Charts** | Recharts 3.x |
| **Date/Time** | date-fns 4.x |

---

## 📁 Project Structure

```
connectx/
├── src/                          # React frontend source
│   ├── App.tsx                   # Main app component
│   ├── main.tsx                  # Entry point
│   ├── index.css                 # Global styles
│   ├── components/               # Reusable components
│   ├── features/                 # Feature modules
│   │   ├── clusters/             # Cluster management
│   │   ├── producers/            # Message publishing
│   │   ├── consumers/            # Message consumption
│   │   ├── browser/              # Data explorer
│   │   ├── connection/           # Connection management
│   │   ├── dashboard/            # Metrics dashboard
│   │   └── topics/               # Topic management
│   ├── layout/                   # Layout components
│   ├── services/                 # API services
│   ├── store/                    # State management
│   ├── theme/                    # Theme configuration
│   └── types/                    # TypeScript types
├── src-tauri/                    # Tauri backend (Rust)
│   ├── src/
│   │   ├── main.rs              # Tauri entry point
│   │   ├── commands/            # Tauri commands
│   │   ├── kafka/               # Kafka operations
│   │   ├── models/              # Data models
│   │   └── state/               # Backend state
│   ├── Cargo.toml               # Rust dependencies
│   └── tauri.conf.json          # Tauri config
├── public/                       # Static assets
├── index.html                    # HTML entry point
├── vite.config.ts               # Vite configuration
├── tsconfig.json                # TypeScript config
└── package.json                 # Node dependencies
```

---

## 🚀 Development

### Running Development Build

```bash
npm run tauri dev
```

This launches the Tauri development server with hot-reload capability. Changes to React components will reflect immediately.

### Building Production Release

```bash
npm run build
```

Creates optimized builds for macOS, Windows, and Linux in `src-tauri/target/release/`.

### Debugging

- **Frontend**: Use React DevTools browser extension or browser console
- **Backend**: Rust backend logs can be viewed in the Tauri console
- **IPC**: Check Tauri command invocations in browser console under "Network" tab

### Verifying Builds Locally (Before Release)

Before creating a release, verify your changes build successfully:

**macOS/Linux:**
```bash
chmod +x scripts/verify-build.sh
./scripts/verify-build.sh
```

**Windows:**
```bash
scripts/verify-build.bat
```

This script will:
- ✅ Check prerequisites (Node.js, Rust)
- ✅ Install dependencies
- ✅ Build frontend
- ✅ Build Tauri application
- ✅ Report any build issues
- ✅ Show artifact sizes

### Creating a Release

ConnectX uses GitHub Actions to automatically build and publish releases for **macOS**, **Windows**, and **Linux**.

**To create a new release:**

1. Verify your build locally:
   ```bash
   ./scripts/verify-build.sh  # macOS/Linux
   # or
   scripts/verify-build.bat   # Windows
   ```

2. Update the version in `src-tauri/tauri.conf.json`:
   ```json
   {
     "version": "0.2.0"
   }
   ```

3. Commit and push:
   ```bash
   git add src-tauri/tauri.conf.json
   git commit -m "chore: bump version to 0.2.0"
   git push origin main
   ```

4. Create and push a tag:
   ```bash
   git tag v0.2.0
   git push origin v0.2.0
   ```

5. Monitor the build:
   - Go to GitHub → Actions tab
   - Watch "Build and Release" workflow
   - Builds run in parallel for all 3 platforms
   - Total time: ~15-20 minutes

6. The workflow automatically creates a release with:
   - **macOS:** `.dmg` installer + `.app` bundle (Universal binary for Intel & Apple Silicon)
   - **Windows:** `.msi` installer + `.exe` executable
   - **Linux:** `.AppImage` + `.deb` package
   - **Checksums:** SHA256 hashes for verification

7. Download installers from the [Releases](../../releases) page

### Platform-Specific Build Details

**Build Matrix:**
| Platform | Runner | Build Target | Artifacts | Time |
|----------|--------|--------------|-----------|------|
| macOS | macos-latest | universal | DMG, APP | ~7 min |
| Windows | windows-latest | x86_64 | MSI, EXE | ~8 min |
| Linux | ubuntu-20.04 | x86_64 | AppImage, DEB | ~9 min |

**Parallel Execution:**
- All 3 platforms build simultaneously
- Single release created with all platform binaries
- CI checks ensure code quality before build

**Automated Features:**
- Dependency caching (faster builds)
- Artifact generation and upload
- SHA256 checksum creation
- Automatic release notes from commit history
- Direct download from GitHub Releases

**Documentation:**
- **CI Checks** (`.github/workflows/ci.yml`): Runs on every push/PR to verify builds compile
- **Release Builder** (`.github/workflows/build-release.yml`): Builds installers when tags are pushed
- **Full Guide** ([`.github/WORKFLOWS.md`](./.github/WORKFLOWS.md)): Detailed workflow documentation and troubleshooting

---

## 🤝 Contributing

Contributions are welcome! Please feel free to submit pull requests or open issues for bugs and feature requests.

Before submitting a PR:
1. Test your changes with `npm run tauri dev`
2. Run build verification: `./scripts/verify-build.sh`
3. Ensure CI checks pass (visible in PR)
4. Update README.md if adding features

---

## 📄 License

[Add your license information here]

---

## 🆘 Support

For issues, questions, or feature requests, please open an issue on GitHub or contact the development team.

---

## 📝 Changelog

### Version 0.1.0 (Current)
- Initial release
- Cluster management
- Producer interface
- Consumer interface
- Data explorer
- Metrics dashboard
- Dark/Light theme support
- Multi-protocol security support

---

## 🔗 Quick Links

- **Kafka Documentation**: https://kafka.apache.org/documentation/
- **Tauri Documentation**: https://tauri.app/
- **React Documentation**: https://react.dev/
- **Material-UI Documentation**: https://mui.com/

---

<div align="center">

**Built with ❤️ using Tauri, React & TypeScript**

</div>
