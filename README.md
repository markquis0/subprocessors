# Vendor Subprocessors Lookup App

A simple web application to search for vendors and view their subprocessors from a CSV file.

## Setup

1. Install dependencies (already done):
   ```bash
   npm install
   ```

2. Start the server:
   ```bash
   npm start
   ```

3. Open your browser and navigate to:
   ```
   http://localhost:3000
   ```

## Usage

- Type a vendor/company name in the search box (e.g., "Glean", "Atlassian")
- Click "Search" or press Enter
- View all matching vendors and their subprocessors

## Project Structure

- `server.js` - Express backend that loads CSV and serves API endpoints
- `public/index.html` - Frontend search interface
- `subprocessors.csv` - Data file with vendor and subprocessor information

## API Endpoint

- `GET /api/vendors?q=CompanyName` - Search for vendors by name (case-insensitive, partial match)

