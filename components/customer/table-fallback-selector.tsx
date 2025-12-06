"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Table, Search, AlertCircle, CheckCircle2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";

interface Table {
  id: string;
  number: number;
  capacity: number;
  diningArea: string | null;
  status: string;
}

interface TableFallbackSelectorProps {
  restaurantId: string;
  restaurantName?: string;
  onTableSelect?: (tableNumber: number) => void;
}

export function TableFallbackSelector({
  restaurantId,
  restaurantName,
  onTableSelect,
}: TableFallbackSelectorProps) {
  const [tables, setTables] = useState<Table[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedTable, setSelectedTable] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  useEffect(() => {
    fetchTables();
  }, [restaurantId]);

  const fetchTables = async () => {
    try {
      setLoading(true);
      const response = await fetch(`/api/tables?restaurantId=${restaurantId}`);
      if (!response.ok) {
        throw new Error("Failed to fetch tables");
      }
      const data = await response.json();
      setTables(data.tables || []);
    } catch (err) {
      console.error("Error fetching tables:", err);
      setError("Unable to load tables. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const filteredTables = tables.filter((table) => {
    const matchesSearch =
      table.number.toString().includes(searchQuery) ||
      table.diningArea?.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesSearch && table.status === "available";
  });

  const handleTableSelect = (tableNumber: number) => {
    setSelectedTable(tableNumber);
    if (onTableSelect) {
      onTableSelect(tableNumber);
    } else {
      router.push(`/table/${tableNumber}?restaurant=${restaurantId}`);
    }
  };

  const handleManualEntry = () => {
    const tableNumber = prompt("Enter your table number:");
    if (tableNumber) {
      const num = parseInt(tableNumber);
      if (!isNaN(num) && num > 0) {
        handleTableSelect(num);
      } else {
        alert("Please enter a valid table number");
      }
    }
  };

  if (loading) {
    return (
      <Card>
        <CardContent className="py-12">
          <div className="flex flex-col items-center justify-center space-y-4">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            <p className="text-sm text-muted-foreground">Loading tables...</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Card>
        <CardContent className="py-12">
          <div className="flex flex-col items-center justify-center space-y-4">
            <AlertCircle className="h-12 w-12 text-destructive" />
            <p className="text-sm text-destructive">{error}</p>
            <Button onClick={fetchTables} variant="outline">
              Try Again
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Table className="h-5 w-5" />
          Select Your Table
        </CardTitle>
        <CardDescription>
          {restaurantName && `${restaurantName} - `}
          Can&apos;t scan the QR code? Select your table number below
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Search */}
        <div className="space-y-2">
          <Label htmlFor="search">Search Tables</Label>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              id="search"
              placeholder="Search by table number or area..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>

        {/* Tables Grid */}
        {filteredTables.length === 0 ? (
          <div className="text-center py-8">
            <AlertCircle className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <p className="text-sm text-muted-foreground mb-4">
              {searchQuery
                ? "No tables found matching your search"
                : "No available tables found"}
            </p>
            <Button onClick={handleManualEntry} variant="outline">
              Enter Table Number Manually
            </Button>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
              <AnimatePresence>
                {filteredTables.map((table) => (
                  <motion.div
                    key={table.id}
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    transition={{ duration: 0.2 }}
                  >
                    <Button
                      variant={selectedTable === table.number ? "default" : "outline"}
                      className="w-full h-20 flex flex-col items-center justify-center gap-1 relative"
                      onClick={() => handleTableSelect(table.number)}
                    >
                      {selectedTable === table.number && (
                        <CheckCircle2 className="absolute top-1 right-1 h-4 w-4" />
                      )}
                      <span className="text-lg font-bold">Table {table.number}</span>
                      {table.diningArea && (
                        <span className="text-xs text-muted-foreground">
                          {table.diningArea}
                        </span>
                      )}
                      <span className="text-xs text-muted-foreground">
                        {table.capacity} seats
                      </span>
                    </Button>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>

            {/* Manual Entry */}
            <div className="pt-4 border-t">
              <Button
                onClick={handleManualEntry}
                variant="outline"
                className="w-full"
              >
                Can&apos;t find your table? Enter number manually
              </Button>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}

