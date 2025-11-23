import QRCode from "qrcode";

export interface QRCodeData {
  tableNumber: number;
  restaurantId: string;
  url: string;
}

/**
 * Generate QR code image data URL for a table
 */
export async function generateQRCode(data: QRCodeData): Promise<string> {
  try {
    const qrDataUrl = await QRCode.toDataURL(data.url, {
      width: 300,
      margin: 2,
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
 * Generate QR code as SVG string
 */
export async function generateQRCodeSVG(data: QRCodeData): Promise<string> {
  try {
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

