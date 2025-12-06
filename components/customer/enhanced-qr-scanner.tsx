"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { Html5Qrcode } from "html5-qrcode";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { QrCode, Camera, X, AlertCircle, CheckCircle2, RefreshCw } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { TableFallbackSelector } from "./table-fallback-selector";

interface EnhancedQRScannerProps {
  onScan: (data: string) => void;
  onClose?: () => void;
  restaurantId?: string;
  restaurantName?: string;
  showFallback?: boolean;
}

export function EnhancedQRScanner({
  onScan,
  onClose,
  restaurantId,
  restaurantName,
  showFallback = true,
}: EnhancedQRScannerProps) {
  const [isScanning, setIsScanning] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [scanSuccess, setScanSuccess] = useState(false);
  const [showFallbackSelector, setShowFallbackSelector] = useState(false);
  const scannerRef = useRef<Html5Qrcode | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const scannerIdRef = useRef<string>(`qr-scanner-${Date.now()}-${Math.random()}`);
  const retryCountRef = useRef(0);
  const maxRetries = 3;

  const startScanning = useCallback(async () => {
    try {
      setError(null);
      setScanSuccess(false);
      retryCountRef.current = 0;
      
      if (!containerRef.current) return;

      // Clean up previous scanner instance
      if (scannerRef.current) {
        try {
          await scannerRef.current.stop();
          await scannerRef.current.clear();
        } catch (e) {
          // Ignore cleanup errors
        }
      }

      scannerRef.current = new Html5Qrcode(scannerIdRef.current);

      await scannerRef.current.start(
        { facingMode: "environment" }, // Use back camera on mobile
        {
          fps: 10,
          qrbox: (viewfinderWidth, viewfinderHeight) => {
            // Mobile-optimized: larger scanning area on smaller screens
            const minEdge = Math.min(viewfinderWidth, viewfinderHeight);
            const size = Math.min(minEdge * 0.8, 300);
            return { width: size, height: size };
          },
          aspectRatio: 1.0,
          disableFlip: false, // Allow rotation
        },
        (decodedText) => {
          // QR code successfully scanned
          setScanSuccess(true);
          stopScanning();
          
          // Small delay for visual feedback
          setTimeout(() => {
            onScan(decodedText);
          }, 300);
        },
        (errorMessage) => {
          // Scan failed (normal during scanning)
          // Only log if it's not a common scanning error
          if (!errorMessage.includes("NotFoundException") && 
              !errorMessage.includes("No MultiFormat Readers")) {
            // Silent - these are normal during scanning
          }
        }
      );

      setIsScanning(true);
    } catch (err: any) {
      console.error("Error starting scanner:", err);
      
      // Handle specific error types
      if (err.name === "NotAllowedError" || err.message.includes("permission")) {
        setError("Camera permission denied. Please allow camera access in your browser settings.");
      } else if (err.name === "NotFoundError" || err.message.includes("camera")) {
        setError("No camera found. Please use a device with a camera.");
      } else if (err.message.includes("NotReadableError")) {
        setError("Camera is already in use by another application.");
      } else {
        setError(err.message || "Unable to access camera. Please check permissions.");
      }
      
      if (scannerRef.current) {
        try {
          await scannerRef.current.stop();
        } catch (e) {
          // Ignore stop errors
        }
        scannerRef.current = null;
      }
      setIsScanning(false);
    }
  }, [onScan]);

  const stopScanning = useCallback(async () => {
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
  }, []);

  useEffect(() => {
    return () => {
      stopScanning();
    };
  }, [stopScanning]);

  const handleRetry = () => {
    retryCountRef.current += 1;
    if (retryCountRef.current < maxRetries) {
      startScanning();
    } else {
      setError("Unable to start camera. Please try the fallback option.");
      setShowFallbackSelector(true);
    }
  };

  const handleManualInput = () => {
    const tableNumber = prompt("Enter table number:");
    if (tableNumber) {
      const num = parseInt(tableNumber);
      if (!isNaN(num) && num > 0) {
        onScan(`/table/${num}${restaurantId ? `?restaurant=${restaurantId}` : ""}`);
      } else {
        alert("Please enter a valid table number");
      }
    }
  };

  return (
    <>
      <Card className="w-full max-w-md mx-auto">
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
          <AnimatePresence mode="wait">
            {error && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="p-3 bg-destructive/10 text-destructive rounded-md text-sm flex items-start gap-2"
              >
                <AlertCircle className="h-4 w-4 mt-0.5 flex-shrink-0" />
                <div className="flex-1">
                  <p>{error}</p>
                  {retryCountRef.current < maxRetries && (
                    <Button
                      variant="link"
                      size="sm"
                      onClick={handleRetry}
                      className="h-auto p-0 mt-1 text-destructive"
                    >
                      <RefreshCw className="h-3 w-3 mr-1" />
                      Retry
                    </Button>
                  )}
                </div>
              </motion.div>
            )}

            {scanSuccess && (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="p-3 bg-green-500/10 text-green-600 rounded-md text-sm flex items-center gap-2"
              >
                <CheckCircle2 className="h-4 w-4" />
                QR code scanned successfully!
              </motion.div>
            )}
          </AnimatePresence>

          {!isScanning ? (
            <div className="space-y-3">
              <div className="aspect-video bg-gradient-to-br from-muted to-muted/50 rounded-lg flex items-center justify-center relative overflow-hidden">
                <div className="absolute inset-0 bg-grid-pattern opacity-5"></div>
                <Camera className="h-16 w-16 text-muted-foreground/50" />
              </div>
              <div className="flex flex-col gap-2">
                <Button onClick={startScanning} className="w-full" size="lg">
                  <Camera className="h-4 w-4 mr-2" />
                  Start Scanner
                </Button>
                {showFallback && (
                  <>
                    <Button
                      variant="outline"
                      onClick={handleManualInput}
                      className="w-full"
                    >
                      Enter Table Number
                    </Button>
                    {restaurantId && (
                      <Button
                        variant="ghost"
                        onClick={() => setShowFallbackSelector(true)}
                        className="w-full"
                      >
                        Browse Available Tables
                      </Button>
                    )}
                  </>
                )}
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="relative">
                <div
                  ref={containerRef}
                  id={scannerIdRef.current}
                  className="aspect-video bg-black rounded-lg overflow-hidden relative"
                />
                {/* Scanning overlay */}
                <div className="absolute inset-0 pointer-events-none">
                  <div className="absolute inset-0 border-4 border-primary/20 rounded-lg"></div>
                  <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
                    <div className="w-48 h-48 border-2 border-primary rounded-lg animate-pulse"></div>
                  </div>
                </div>
              </div>
              <div className="text-center text-sm text-muted-foreground">
                <p>Point your camera at the QR code</p>
                <p className="text-xs mt-1">Make sure the code is well-lit and in focus</p>
              </div>
              <Button variant="outline" onClick={stopScanning} className="w-full">
                Stop Scanner
              </Button>
            </div>
          )}

          <div className="text-xs text-muted-foreground text-center space-y-1">
            <p>💡 Tips for better scanning:</p>
            <ul className="list-disc list-inside space-y-0.5 text-left">
              <li>Ensure good lighting</li>
              <li>Hold device steady</li>
              <li>Keep QR code flat and in focus</li>
            </ul>
          </div>
        </CardContent>
      </Card>

      {/* Fallback Table Selector */}
      {showFallbackSelector && restaurantId && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="mt-6"
        >
          <TableFallbackSelector
            restaurantId={restaurantId}
            restaurantName={restaurantName}
            onTableSelect={(tableNumber) => {
              onScan(`/table/${tableNumber}?restaurant=${restaurantId}`);
            }}
          />
        </motion.div>
      )}
    </>
  );
}

