/**
 * Analytics Export Service
 * Handles exporting analytics data to PDF and CSV
 */

import { DashboardAnalytics } from "@/lib/api/analytics";

/**
 * Export analytics data to CSV
 */
export async function exportAnalyticsReport(
  data: DashboardAnalytics,
  format: "csv" | "pdf"
): Promise<void> {
  if (format === "csv") {
    await exportToCSV(data);
  } else {
    await exportToPDF(data);
  }
}

async function exportToCSV(data: DashboardAnalytics): Promise<void> {
  const rows: string[] = [];

  // Header
  rows.push("Analytics Report");
  rows.push(`Period: ${new Date(data.period.startDate).toLocaleDateString()} - ${new Date(data.period.endDate).toLocaleDateString()}`);
  rows.push("");

  // Revenue Summary
  rows.push("REVENUE SUMMARY");
  rows.push("Total Revenue," + data.revenue.totalRevenue);
  rows.push("Total Orders," + data.revenue.totalOrders);
  rows.push("Average Order Value," + data.revenue.averageOrderValue);
  rows.push("Revenue Growth," + data.revenue.revenueGrowth + "%");
  rows.push("");

  // Daily Revenue
  rows.push("DAILY REVENUE");
  rows.push("Date,Revenue,Orders");
  data.revenue.dailyRevenue.forEach((day) => {
    rows.push(`${day.date},${day.revenue},${day.orders}`);
  });
  rows.push("");

  // Order Summary
  rows.push("ORDER SUMMARY");
  rows.push("Total Orders," + data.orders.totalOrders);
  rows.push("Cancellation Rate," + data.orders.cancellationRate + "%");
  rows.push("Completion Rate," + data.orders.completionRate + "%");
  rows.push("");

  // Top Menu Items
  rows.push("TOP MENU ITEMS");
  rows.push("Item,Category,Quantity Sold,Revenue,Popularity");
  data.menu.topSellingItems.forEach((item) => {
    rows.push(`${item.name},${item.category},${item.totalQuantity},${item.totalRevenue},${item.popularity.toFixed(1)}%`);
  });
  rows.push("");

  // Customer Summary
  rows.push("CUSTOMER SUMMARY");
  rows.push("Total Customers," + data.customers.totalCustomers);
  rows.push("Repeat Customers," + data.customers.repeatCustomers);
  rows.push("Repeat Rate," + data.customers.repeatCustomerRate + "%");
  rows.push("Average CLV," + data.customers.averageClv);

  // Create CSV blob and download
  const csvContent = rows.join("\n");
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const link = document.createElement("a");
  const url = URL.createObjectURL(blob);
  link.setAttribute("href", url);
  link.setAttribute("download", `analytics-report-${new Date().toISOString().split("T")[0]}.csv`);
  link.style.visibility = "hidden";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

async function exportToPDF(data: DashboardAnalytics): Promise<void> {
  // For PDF export, we'll use a simple approach with window.print()
  // In production, you'd use a library like jsPDF or puppeteer
  
  // Create a printable HTML document
  const printWindow = window.open("", "_blank");
  if (!printWindow) {
    throw new Error("Failed to open print window");
  }

  const htmlContent = `
    <!DOCTYPE html>
    <html>
    <head>
      <title>Analytics Report</title>
      <style>
        body { font-family: Arial, sans-serif; padding: 20px; }
        h1 { color: #333; }
        h2 { color: #666; margin-top: 20px; }
        table { width: 100%; border-collapse: collapse; margin-top: 10px; }
        th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
        th { background-color: #f2f2f2; }
        .summary { display: grid; grid-template-columns: repeat(2, 1fr); gap: 20px; margin: 20px 0; }
        .metric { padding: 10px; background: #f9f9f9; border-radius: 4px; }
        .metric-label { font-size: 12px; color: #666; }
        .metric-value { font-size: 24px; font-weight: bold; }
      </style>
    </head>
    <body>
      <h1>Analytics Report</h1>
      <p>Period: ${new Date(data.period.startDate).toLocaleDateString()} - ${new Date(data.period.endDate).toLocaleDateString()}</p>
      
      <h2>Revenue Summary</h2>
      <div class="summary">
        <div class="metric">
          <div class="metric-label">Total Revenue</div>
          <div class="metric-value">₹${data.revenue.totalRevenue.toLocaleString()}</div>
        </div>
        <div class="metric">
          <div class="metric-label">Total Orders</div>
          <div class="metric-value">${data.revenue.totalOrders}</div>
        </div>
        <div class="metric">
          <div class="metric-label">Average Order Value</div>
          <div class="metric-value">₹${data.revenue.averageOrderValue.toFixed(2)}</div>
        </div>
        <div class="metric">
          <div class="metric-label">Revenue Growth</div>
          <div class="metric-value">${data.revenue.revenueGrowth >= 0 ? "+" : ""}${data.revenue.revenueGrowth.toFixed(1)}%</div>
        </div>
      </div>

      <h2>Top Menu Items</h2>
      <table>
        <thead>
          <tr>
            <th>Item</th>
            <th>Category</th>
            <th>Quantity</th>
            <th>Revenue</th>
            <th>Popularity</th>
          </tr>
        </thead>
        <tbody>
          ${data.menu.topSellingItems.slice(0, 10).map(item => `
            <tr>
              <td>${item.name}</td>
              <td>${item.category}</td>
              <td>${item.totalQuantity}</td>
              <td>₹${item.totalRevenue.toLocaleString()}</td>
              <td>${item.popularity.toFixed(1)}%</td>
            </tr>
          `).join("")}
        </tbody>
      </table>

      <h2>Customer Summary</h2>
      <div class="summary">
        <div class="metric">
          <div class="metric-label">Total Customers</div>
          <div class="metric-value">${data.customers.totalCustomers}</div>
        </div>
        <div class="metric">
          <div class="metric-label">Repeat Rate</div>
          <div class="metric-value">${data.customers.repeatCustomerRate.toFixed(1)}%</div>
        </div>
        <div class="metric">
          <div class="metric-label">Average CLV</div>
          <div class="metric-value">₹${data.customers.averageClv.toLocaleString()}</div>
        </div>
      </div>
    </body>
    </html>
  `;

  printWindow.document.write(htmlContent);
  printWindow.document.close();
  
  // Wait for content to load, then print
  setTimeout(() => {
    printWindow.print();
  }, 250);
}

