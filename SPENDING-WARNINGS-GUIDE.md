# Spending Analysis & Warnings Guide

## 🚨 When Warnings Are Triggered

Spending warnings are automatically generated when your spending in any category exceeds your normal patterns by **20% or more**.

### Warning Thresholds:
- **🔴 HIGH Severity**: Spending > 50% above average
- **🟡 MEDIUM Severity**: Spending 20-50% above average  
- **✅ No Warning**: Spending within 20% of average

## 📊 How It Works

1. **Data Collection**: Analyzes last 6 months of transactions per category
2. **Pattern Analysis**: Calculates your average monthly spending for each category
3. **Anomaly Detection**: Compares current month spending to historical average
4. **Alert Generation**: Creates warnings when spending exceeds thresholds

## 🔍 Testing the System

### Method 1: Through Dashboard Alerts
1. Go to `/dashboard/alerts`
2. Click **"Analyze Spending"** button
3. View generated spending alerts in the "Spending" tab

### Method 2: Direct API Call
```bash
curl -X POST http://localhost:3000/api/analysis/spending \
  -H "Content-Type: application/json" \
  -d '{"userId": "your-user-id"}'
```

### Method 3: Manual Test Script
```javascript
// Test spending analysis
async function testSpendingAnalysis() {
  const response = await fetch('/api/analysis/spending', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ userId: 'your-user-id' })
  });
  
  const result = await response.json();
  console.log('Analysis results:', result);
}
```

## 📋 Example Scenarios

### Scenario 1: Normal Spending (No Warning)
- Average Food: $300/month
- Current Month: $330/month (+10%)
- **Result**: No warning (within 20% threshold)

### Scenario 2: Medium Warning
- Average Food: $300/month  
- Current Month: $390/month (+30%)
- **Result**: Medium severity warning
- **Message**: "Your Food spending is 30% higher than usual. Consider reviewing recent purchases."

### Scenario 3: High Warning
- Average Food: $300/month
- Current Month: $500/month (+67%)
- **Result**: High severity warning
- **Message**: "Your Food spending has increased significantly by 67% compared to your average."

## 🎯 What You'll See in Alerts

### Alert Details:
- **Title**: "Overspending Alert: [Category Name]"
- **Message**: Detailed explanation with specific percentages
- **Severity**: Medium (20-50%) or High (>50%)
- **Metadata**: 
  - Current spending amount
  - Average spending amount
  - Percentage over average
  - Spending trend (increasing/decreasing/stable)

### Example Alert:
```
🛒 Overspending Alert: Food & Dining
Your Food & Dining spending has increased significantly by 67% compared to your average. 
Current spending: $500.00 vs average: $300.00.

Metadata:
- 67.0% over budget
- Current: $500.00
- Average: $300.00
- Trend: increasing
```

## ⚙️ Requirements for Warnings

### Minimum Data Needed:
- **At least 2 months** of transaction history in a category
- **Minimum 5 transactions** total in the category
- **User must be authenticated** (logged in)

### Categories Analyzed:
All transaction categories with sufficient data:
- Food & Dining
- Transportation  
- Shopping
- Entertainment
- Bills & Utilities
- Healthcare
- Education
- etc.

## 🔄 Automatic vs Manual

### Automatic Analysis:
- Runs when you click "Analyze Spending" in alerts
- Can be scheduled to run daily/weekly (implementation needed)

### Manual Analysis:
- Use the "Analyze Spending" button anytime
- API calls can be triggered from external systems

## 📱 Viewing Alerts

1. **Dashboard Alerts Page**: `/dashboard/alerts`
2. **Spending Tab**: Filter to see only spending alerts
3. **Real-time Updates**: Alerts appear immediately after analysis
4. **Alert Management**: Mark as read, dismiss, or take action

## 🎛️ Customization Options

You can modify warning thresholds in `lib/ml-analysis.ts`:

```typescript
// Change 20% threshold to 15%
return {
  isAnomaly: Math.abs(percentageOver) > 15, // Changed from 20
  percentageOver
};
```

## 🚀 Next Steps

1. **Add transaction data** to test the system
2. **Run spending analysis** to generate alerts
3. **Review alerts** in the dashboard
4. **Adjust thresholds** if needed based on your preferences
