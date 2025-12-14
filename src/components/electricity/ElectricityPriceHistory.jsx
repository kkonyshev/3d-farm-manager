import React from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Trash2, TrendingUp, TrendingDown, Minus } from "lucide-react";
import { format, parseISO } from "date-fns";

export default function ElectricityPriceHistory({ prices, currentPrice, currencySymbol = "$", onDelete }) {
  const sortedPrices = [...prices].sort(
    (a, b) => new Date(b.effective_date) - new Date(a.effective_date)
  );

  const getPriceChange = (index) => {
    if (index >= sortedPrices.length - 1) return null;
    const current = sortedPrices[index].price_per_kwh;
    const previous = sortedPrices[index + 1].price_per_kwh;
    const change = ((current - previous) / previous) * 100;
    return change;
  };

  return (
    <div className="rounded-lg border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Effective Date</TableHead>
            <TableHead>Price/kWh</TableHead>
            <TableHead>Change</TableHead>
            <TableHead>Notes</TableHead>
            <TableHead className="w-12"></TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {sortedPrices.map((price, index) => {
            const change = getPriceChange(index);
            const isCurrent = currentPrice?.id === price.id;

            return (
              <TableRow key={price.id} className={isCurrent ? "bg-blue-50" : ""}>
                <TableCell>
                  <div className="flex items-center gap-2">
                    {format(parseISO(price.effective_date), "MMM d, yyyy")}
                    {isCurrent && (
                      <Badge className="bg-blue-100 text-blue-800">Current</Badge>
                    )}
                  </div>
                </TableCell>
                <TableCell className="font-semibold">
                  {currencySymbol}{price.price_per_kwh?.toFixed(4)}
                </TableCell>
                <TableCell>
                  {change !== null ? (
                    <div
                      className={`flex items-center gap-1 text-sm ${
                        change > 0
                          ? "text-red-600"
                          : change < 0
                          ? "text-green-600"
                          : "text-gray-500"
                      }`}
                    >
                      {change > 0 ? (
                        <TrendingUp className="h-4 w-4" />
                      ) : change < 0 ? (
                        <TrendingDown className="h-4 w-4" />
                      ) : (
                        <Minus className="h-4 w-4" />
                      )}
                      {change > 0 ? "+" : ""}
                      {change.toFixed(1)}%
                    </div>
                  ) : (
                    <span className="text-gray-400">—</span>
                  )}
                </TableCell>
                <TableCell className="text-gray-500 text-sm max-w-48 truncate">
                  {price.notes || "—"}
                </TableCell>
                <TableCell>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => onDelete(price)}
                    className="h-8 w-8 text-gray-400 hover:text-red-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </TableCell>
              </TableRow>
            );
          })}
          {sortedPrices.length === 0 && (
            <TableRow>
              <TableCell colSpan={5} className="text-center py-8 text-gray-500">
                No price history yet
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </div>
  );
}