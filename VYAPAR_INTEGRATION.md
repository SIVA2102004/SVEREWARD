# VYAPAR_INTEGRATION.md

## Integration Strategy
Vyapar remains the primary billing and accounting source of truth for **SRI VASAVI ENTERPRISE**.
1. **Controlled CSV/Excel Import (`src/lib/vyapar/adapter.ts`)**: Parses exported Vyapar invoices, validates Indian mobile numbers, converts INR to paise, and detects duplicate invoice numbers.
2. **Staff-Assisted Lookup Fallback**: Cashiers can look up/enter the Vyapar invoice number and exact amount at the counter.
3. **No Unsupported Hacks**: No screen scraping, no undocumented API endpoints, and no direct modification of local Vyapar databases.
