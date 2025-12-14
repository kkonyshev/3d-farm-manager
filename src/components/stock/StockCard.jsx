import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { MoreVertical, Pencil, Trash2, Package, Banknote, Scale, RefreshCw, FolderOpen } from "lucide-react";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";

const statusColors = {
  in_stock: "bg-green-100 text-green-800",
  in_use: "bg-blue-100 text-blue-800",
  empty: "bg-gray-100 text-gray-800",
};

export default function StockCard({ stock, onEdit, onDelete, onRefill, usedInProjects = [], currencySymbol = "$" }) {
  const remainingPercent = stock.weight_grams
    ? (stock.remaining_grams / stock.weight_grams) * 100
    : 0;

  const pricePerGram = stock.weight_grams
    ? (stock.purchase_price / stock.weight_grams).toFixed(2)
    : 0;

  return (
    <Card className="hover:shadow-lg transition-shadow">
      <CardContent className="p-4">
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-indigo-100 rounded-lg">
              <Package className="h-5 w-5 text-indigo-600" />
            </div>
            <div>
              <h3 className="font-semibold">{stock.title || stock.material_name}</h3>
              <p className="text-xs text-gray-500">{stock.material_name}</p>
              <Badge className={statusColors[stock.status] || statusColors.in_stock}>
                {stock.status?.replace("_", " ")}
              </Badge>
            </div>
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="h-8 w-8">
                <MoreVertical className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => onRefill(stock)}>
                <RefreshCw className="h-4 w-4 mr-2" />
                Refill Stock
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => onEdit(stock)}>
                <Pencil className="h-4 w-4 mr-2" />
                Edit
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => onDelete(stock)}
                className="text-red-600"
              >
                <Trash2 className="h-4 w-4 mr-2" />
                Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 gap-3 mb-3">
          <div className="flex items-center gap-2 p-2 bg-gray-50 rounded-lg">
            <Scale className="h-4 w-4 text-gray-500" />
            <div>
              <p className="text-xs text-gray-500">Weight</p>
              <p className="font-semibold text-sm">{stock.weight_grams?.toFixed(2)}g</p>
            </div>
          </div>
          <div className="flex items-center gap-2 p-2 bg-gray-50 rounded-lg">
            <Banknote className="h-4 w-4 text-green-500" />
            <div>
              <p className="text-xs text-gray-500">Price</p>
              <p className="font-semibold text-sm">{currencySymbol}{stock.purchase_price?.toFixed(2)}</p>
            </div>
          </div>
        </div>

        {/* Remaining */}
        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-gray-500">Remaining</span>
            <span className="font-medium">
              {stock.remaining_grams?.toFixed(2)}g ({remainingPercent.toFixed(2)}%)
            </span>
          </div>
          <Progress value={remainingPercent} className="h-2" />
        </div>

        <p className="text-xs text-gray-400 mt-2">
          {currencySymbol}{pricePerGram}/g
        </p>

        {usedInProjects.length > 0 && (
          <div className="mt-3 pt-3 border-t">
            <div className="flex items-center gap-1 text-xs text-gray-500 mb-1">
              <FolderOpen className="h-3 w-3" />
              <span>Used in {usedInProjects.length} project{usedInProjects.length > 1 ? "s" : ""}</span>
            </div>
            <div className="space-y-1">
              {usedInProjects.slice(0, 3).map((proj) => (
                <Link
                  key={proj.id}
                  to={createPageUrl("Projects")}
                  className="text-xs text-indigo-600 hover:underline block truncate"
                >
                  {proj.name} ({proj.amount_grams}g)
                </Link>
              ))}
              {usedInProjects.length > 3 && (
                <span className="text-xs text-gray-400">+{usedInProjects.length - 3} more</span>
              )}
            </div>
          </div>
        )}

        {stock.notes && (
          <p className="mt-2 text-sm text-gray-500 truncate">{stock.notes}</p>
        )}
      </CardContent>
    </Card>
  );
}