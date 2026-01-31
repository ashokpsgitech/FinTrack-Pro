# Mutual Funds JSON Integration

Your FinTech platform now supports mutual funds data from JSON files instead of relying solely on Yahoo Finance.

## 📁 File Location
Place your mutual funds JSON file at: `data/mutual-funds.csv` (file extension stays .csv but contains JSON)

## 📊 JSON Format Requirements

Your JSON file must be an array of objects with these fields:

```json
[
  {
    "schemeCode": 100027,
    "schemeName": "Grindlays Super Saver Income Fund-GSSIF-Half Yearly Dividend",
    "isinGrowth": null,
    "isinDivReinvestment": null
  },
  {
    "schemeCode": 100033,
    "schemeName": "Aditya Birla Sun Life Large & Mid Cap Fund - Regular Growth",
    "isinGrowth": "INF209K01165",
    "isinDivReinvestment": null
  }
]
```

### Field Descriptions:
- **schemeCode**: Unique identifier (used as symbol) - Required
- **schemeName**: Full name of the mutual fund - Required  
- **isinGrowth**: ISIN code for growth option - Optional
- **isinDivReinvestment**: ISIN code for dividend reinvestment - Optional

## 🔄 API Endpoints

### Search Mutual Funds
```
GET /api/market/mutual-funds?action=search&query=Aditya
```

### Get Fund Quote
```
GET /api/market/mutual-funds?action=quote&symbol=100033
```

### Get Historical Data
```
GET /api/market/mutual-funds?action=history&symbol=100033&period=1y
```

### Get All Funds
```
GET /api/market/mutual-funds?action=all
```

### Refresh Cache
```
POST /api/market/mutual-funds?action=refresh
```

## 🔄 Combined Search
The stocks API now searches both stocks and mutual funds:
```
GET /api/market/stocks?action=search&query=Birla
```

## 📝 Sample Data

```json
[
  {"schemeCode":100027,"schemeName":"Grindlays Super Saver Income Fund-GSSIF-Half Yearly Dividend","isinGrowth":null,"isinDivReinvestment":null},
  {"schemeCode":100033,"schemeName":"Aditya Birla Sun Life Large & Mid Cap Fund - Regular Growth","isinGrowth":"INF209K01165","isinDivReinvestment":null},
  {"schemeCode":100042,"schemeName":"Aditya Birla Sun Life Liquid Fund-Retail (Growth)","isinGrowth":"INF209K01ME4","isinDivReinvestment":null}
]
```

## 🚀 Features

- ✅ **Auto-caching**: Data cached for 5 minutes
- ✅ **Smart NAV simulation**: Generates realistic NAV based on fund type
- ✅ **Historical simulation**: Creates historical data based on fund categories
- ✅ **Unified search**: Search both stocks and mutual funds together
- ✅ **Type detection**: Automatically uses JSON data for mutual funds
- ✅ **Real-time updates**: Refresh cache to reload JSON data

## 📊 Fund Type Detection

The system automatically detects fund types from the scheme name:
- **Liquid Funds**: NAV range 1000-1050, 7% annual return
- **Income/Gilt Funds**: NAV range 20-50, 8% annual return  
- **Equity Funds**: NAV range 50-150, 15% annual return
- **Other Funds**: NAV range 10-100, 10% annual return

## 📝 How to Update

1. Update your `data/mutual-funds.csv` file with new JSON data
2. Call the refresh endpoint: `POST /api/market/mutual-funds?action=refresh`
3. Or restart the development server

## 🎯 Usage in Frontend

When adding items to watchlist, use `type: 'mutual_fund'` for mutual funds:

```javascript
// For mutual funds
const response = await fetch('/api/market/stocks?action=quote&symbol=100033&type=mutual_fund');

// For stocks  
const response = await fetch('/api/market/stocks?action=quote&symbol=AAPL&type=stock');
```

## 📊 Data Sources

You can get mutual funds data from:
- AMFI (Association of Mutual Funds in India)
- Value Research
- Moneycontrol
- Fund house websites
- Any source that provides schemeCode and schemeName

Make sure to export data in the exact JSON format shown above.
