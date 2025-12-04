import { prisma } from "@/lib/prisma";

export interface QRCodeData {
  tableNumber: number;
  restaurantId: string;
  url: string;
}

export interface TableMapping {
  tableId: string;
  tableNumber: number;
  restaurantId: string;
  qrCode: string;
  physicalLocation?: string;
  diningArea?: string;
  lastUpdated: Date;
}

/**
 * Generate QR code image data URL for a table
 * Enhanced with dynamic generation and error correction
 */
export async function generateQRCode(data: QRCodeData, options?: {
  width?: number;
  errorCorrectionLevel?: 'L' | 'M' | 'Q' | 'H';
  margin?: number;
}): Promise<string> {
  try {
    // Use dynamic import to avoid webpack bundling issues
    const QRCodeModule = await import("qrcode");
    const QRCode = QRCodeModule.default || QRCodeModule;
    const qrDataUrl = await QRCode.toDataURL(data.url, {
      width: options?.width || 300,
      margin: options?.margin || 2,
      errorCorrectionLevel: options?.errorCorrectionLevel || 'M', // Medium error correction
      color: {
        dark: "#000000",
        light: "#FFFFFF",
      },
    });
    return qrDataUrl;
  } catch (error) {
    console.error("Error generating QR code:", error);
    throw new Error("Failed to generate QR code");
  }
}

/**
 * Generate QR code with high error correction for damaged codes
 */
export async function generateRobustQRCode(data: QRCodeData): Promise<string> {
  return generateQRCode(data, {
    width: 400,
    errorCorrectionLevel: 'H', // High error correction (up to 30% damage)
    margin: 4,
  });
}

/**
 * Generate QR code as SVG string
 */
export async function generateQRCodeSVG(data: QRCodeData): Promise<string> {
  try {
    // Use dynamic import to avoid webpack bundling issues
    const QRCodeModule = await import("qrcode");
    const QRCode = QRCodeModule.default || QRCodeModule;
    const qrSvg = await QRCode.toString(data.url, {
      type: "svg",
      width: 300,
      margin: 2,
      color: {
        dark: "#000000",
        light: "#FFFFFF",
      },
    });
    return qrSvg;
  } catch (error) {
    console.error("Error generating QR code SVG:", error);
    throw new Error("Failed to generate QR code SVG");
  }
}

/**
 * Generate table URL from table number and restaurant ID
 */
export function generateTableURL(
  tableNumber: number,
  restaurantId: string,
  baseUrl?: string
): string {
  const base = baseUrl || process.env.NEXTAUTH_URL || "http://localhost:3000";
  return `${base}/table/${tableNumber}?restaurant=${restaurantId}`;
}

/**
 * Parse table URL to extract table number and restaurant ID
 */
export function parseTableURL(url: string): { tableNumber: number; restaurantId: string } | null {
  try {
    const urlObj = new URL(url);
    const pathMatch = urlObj.pathname.match(/\/table\/(\d+)/);
    const restaurantId = urlObj.searchParams.get("restaurant");
    
    if (pathMatch && restaurantId) {
      return {
        tableNumber: parseInt(pathMatch[1]),
        restaurantId,
      };
    }
    return null;
  } catch {
    return null;
  }
}

/**
 * Create or update table mapping in database
 */
export async function createTableMapping(
  tableId: string,
  qrCodeData: string,
  physicalLocation?: string,
  diningArea?: string
): Promise<TableMapping> {
  const table = await prisma.table.findUnique({
    where: { id: tableId },
  });

  if (!table) {
    throw new Error("Table not found");
  }

  // Update table with QR code and location info
  const updated = await prisma.table.update({
    where: { id: tableId },
    data: {
      qrCode: qrCodeData, // Store QR code data or reference
      diningArea: diningArea || table.diningArea,
    },
  });

  return {
    tableId: updated.id,
    tableNumber: updated.number,
    restaurantId: updated.restaurantId,
    qrCode: updated.qrCode,
    physicalLocation,
    diningArea: updated.diningArea || undefined,
    lastUpdated: updated.updatedAt,
  };
}

/**
 * Get table mapping by QR code or table number
 */
export async function getTableMapping(
  identifier: string | number,
  restaurantId?: string
): Promise<TableMapping | null> {
  let table;
  
  if (typeof identifier === "number") {
    const where: any = { number: identifier };
    if (restaurantId) {
      where.restaurantId = restaurantId;
    }
    table = await prisma.table.findFirst({ where });
  } else {
    // Try to parse as URL first
    const parsed = parseTableURL(identifier);
    if (parsed) {
      const where: any = { number: parsed.tableNumber };
      if (parsed.restaurantId) {
        where.restaurantId = parsed.restaurantId;
      }
      table = await prisma.table.findFirst({ where });
    } else {
      // Try as table ID
      table = await prisma.table.findUnique({
        where: { id: identifier },
      });
    }
  }

  if (!table) {
    return null;
  }

  return {
    tableId: table.id,
    tableNumber: table.number,
    restaurantId: table.restaurantId,
    qrCode: table.qrCode,
    diningArea: table.diningArea || undefined,
    lastUpdated: table.updatedAt,
  };
}

/**
 * Get all tables for a restaurant (for fallback selection)
 */
export async function getRestaurantTables(restaurantId: string) {
  return prisma.table.findMany({
    where: {
      restaurantId,
      status: "AVAILABLE", // Only show available tables
    },
    orderBy: {
      number: "asc",
    },
    select: {
      id: true,
      number: true,
      capacity: true,
      diningArea: true,
      status: true,
    },
  });
}

