"use client";

import Image from "next/image";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Download, QrCode, Printer, Copy } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

interface QRDisplayProps {
  qrCode: string;
  url: string;
  tableNumber: number;
  restaurantName?: string;
}

export function QRDisplay({ qrCode, url, tableNumber, restaurantName }: QRDisplayProps) {
  const [downloading, setDownloading] = useState(false);

  const handleDownload = async () => {
    try {
      setDownloading(true);
      const link = document.createElement("a");
      link.href = qrCode;
      link.download = `table-${tableNumber}-qr-code.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      toast.success("QR code downloaded successfully");
    } catch (error) {
      console.error("Error downloading QR code:", error);
      toast.error("Failed to download QR code");
    } finally {
      setDownloading(false);
    }
  };

  const handlePrint = () => {
    const printWindow = window.open("", "_blank");
    if (!printWindow) {
      toast.error("Please allow popups to print QR code");
      return;
    }

    printWindow.document.write(`
      <html>
        <head>
          <title>Table ${tableNumber} QR Code</title>
          <style>
            body {
              margin: 0;
              padding: 40px;
              display: flex;
              flex-direction: column;
              align-items: center;
              justify-content: center;
              font-family: Arial, sans-serif;
            }
            .qr-container {
              text-align: center;
              margin-bottom: 20px;
            }
            .qr-code {
              max-width: 400px;
              width: 100%;
              height: auto;
            }
            .info {
              margin-top: 20px;
              text-align: center;
            }
            .info h2 {
              margin: 10px 0;
            }
            .info p {
              color: #666;
              font-size: 14px;
            }
            @media print {
              body {
                padding: 20px;
              }
            }
          </style>
        </head>
        <body>
          <div class="qr-container">
            <img src="${qrCode}" alt="QR Code" class="qr-code" />
          </div>
          <div class="info">
            <h2>Table ${tableNumber}</h2>
            ${restaurantName ? `<p>${restaurantName}</p>` : ""}
            <p>Scan this QR code to start ordering</p>
          </div>
        </body>
      </html>
    `);

    printWindow.document.close();
    setTimeout(() => {
      printWindow.print();
      printWindow.close();
    }, 250);
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(url);
      toast.success("Link copied to clipboard");
    } catch (error) {
      toast.error("Failed to copy link");
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <QrCode className="h-5 w-5" />
          Table {tableNumber} QR Code
        </CardTitle>
        <CardDescription>
          {restaurantName && `${restaurantName} - `}Scan this code to order
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex justify-center">
          <div className="relative w-64 h-64 bg-white p-4 rounded-lg border">
            <Image
              src={qrCode}
              alt={`QR Code for Table ${tableNumber}`}
              fill
              className="object-contain"
            />
          </div>
        </div>
        <div className="text-center space-y-2">
          <p className="text-sm font-medium">Table {tableNumber}</p>
          <p className="text-xs text-muted-foreground break-all">{url}</p>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            className="flex-1"
            onClick={handleDownload}
            disabled={downloading}
          >
            <Download className="h-4 w-4 mr-2" />
            Download
          </Button>
          <Button
            variant="outline"
            onClick={handlePrint}
            className="flex-1"
          >
            <Printer className="h-4 w-4 mr-2" />
            Print
          </Button>
          <Button
            variant="outline"
            onClick={handleCopyLink}
            size="icon"
          >
            <Copy className="h-4 w-4" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

