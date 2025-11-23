"use client";

import { useState, useRef, useEffect } from "react";
import { Html5Qrcode } from "html5-qrcode";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { QrCode, Camera, X } from "lucide-react";

interface QRScannerProps {
  onScan: (data: string) => void;
  onClose?: () => void;
}

export function QRScanner({ onScan, onClose }: QRScannerProps) {
  const [isScanning, setIsScanning] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const scannerRef = useRef<Html5Qrcode | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const scannerIdRef = useRef<string>(`qr-scanner-${Date.now()}-${Math.random()}`);

  const startScanning = async () => {
    try {
      setError(null);
      if (!containerRef.current) return;

      scannerRef.current = new Html5Qrcode(scannerIdRef.current);

      await scannerRef.current.start(
        { facingMode: "environment" },
        {
          fps: 10,
          qrbox: { width: 250, height: 250 },
        },
        (decodedText) => {
          // QR code successfully scanned
          stopScanning();
          onScan(decodedText);
        },
        (errorMessage) => {
          // Scan failed (normal behavior during scanning)
          // Ignore common errors
        }
      );

      setIsScanning(true);
    } catch (err: any) {
      console.error("Error starting scanner:", err);
      setError(err.message || "Unable to access camera. Please check permissions.");
      if (scannerRef.current) {
        try {
          await scannerRef.current.stop();
        } catch (e) {
          // Ignore stop errors
        }
        scannerRef.current = null;
      }
    }
  };

  const stopScanning = async () => {
    if (scannerRef.current) {
      try {
        await scannerRef.current.stop();
        await scannerRef.current.clear();
      } catch (err) {
        console.error("Error stopping scanner:", err);
      }
      scannerRef.current = null;
    }
    setIsScanning(false);
  };

  useEffect(() => {
    return () => {
      stopScanning();
    };
  }, []);

  const handleManualInput = () => {
    const tableNumber = prompt("Enter table number:");
    if (tableNumber) {
      onScan(tableNumber);
    }
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <QrCode className="h-5 w-5" />
              Scan QR Code
            </CardTitle>
            <CardDescription>
              Scan the QR code on your table to start ordering
            </CardDescription>
          </div>
          {onClose && (
            <Button variant="ghost" size="icon" onClick={onClose}>
              <X className="h-4 w-4" />
            </Button>
          )}
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {error && (
          <div className="p-3 bg-destructive/10 text-destructive rounded-md text-sm">
            {error}
          </div>
        )}

        {!isScanning ? (
          <div className="space-y-3">
            <div className="aspect-video bg-muted rounded-lg flex items-center justify-center">
              <Camera className="h-12 w-12 text-muted-foreground" />
            </div>
            <div className="flex gap-2">
              <Button onClick={startScanning} className="flex-1">
                <Camera className="h-4 w-4 mr-2" />
                Start Scanner
              </Button>
              <Button variant="outline" onClick={handleManualInput}>
                Enter Manually
              </Button>
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            <div
              ref={containerRef}
              id={scannerIdRef.current}
              className="aspect-video bg-black rounded-lg overflow-hidden"
            />
            <div className="text-center text-sm text-muted-foreground">
              Point your camera at the QR code
            </div>
            <Button variant="outline" onClick={stopScanning} className="w-full">
              Stop Scanner
            </Button>
          </div>
        )}

        <div className="text-xs text-muted-foreground text-center">
          Note: QR code scanning requires camera permissions. You can also enter
          the table number manually.
        </div>
      </CardContent>
    </Card>
  );
}

