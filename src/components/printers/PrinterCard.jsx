import React from "react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Progress } from "@/components/ui/progress";
import {
  Printer,
  MoreVertical,
  Pencil,
  Trash2,
  Zap,
  Clock,
  Banknote,
  Flame,
} from "lucide-react";

const statusColors = {
  idle: "bg-green-100 text-green-800",
  printing: "bg-blue-100 text-blue-800",
  maintenance: "bg-yellow-100 text-yellow-800",
  offline: "bg-gray-100 text-gray-800",
};

export default function PrinterCard({ printer, totalPrintHours = 0, totalDepreciation = 0, onEdit, onDelete, currencySymbol = "$" }) {
  const lifespanUsed = printer.estimated_lifespan_hours
    ? (totalPrintHours / printer.estimated_lifespan_hours) * 100
    : 0;

  const deprecationPerHour = printer.purchase_price && printer.estimated_lifespan_hours
    ? (printer.purchase_price / printer.estimated_lifespan_hours).toFixed(3)
    : 0;

  const depreciationProgress = printer.purchase_price
    ? (totalDepreciation / printer.purchase_price) * 100
    : 0;

  return (
    <Card className="hover:shadow-lg transition-shadow">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-slate-100 rounded-lg">
              <Printer className="h-5 w-5 text-slate-600" />
            </div>
            <div>
              <h3 className="font-semibold text-lg">{printer.alias}</h3>
              <p className="text-sm text-gray-500">
                {printer.brand} {printer.model}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Badge className={statusColors[printer.status] || statusColors.idle}>
              {printer.status}
            </Badge>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="h-8 w-8">
                  <MoreVertical className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => onEdit(printer)}>
                  <Pencil className="h-4 w-4 mr-2" />
                  Edit
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => onDelete(printer)}
                  className="text-red-600"
                >
                  <Trash2 className="h-4 w-4 mr-2" />
                  Delete
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Stats Grid */}
        <div className="grid grid-cols-2 gap-3">
          <div className="flex items-center gap-2 p-2 bg-gray-50 rounded-lg">
            <Banknote className="h-4 w-4 text-green-600" />
            <div>
              <p className="text-xs text-gray-500">Purchase Price</p>
              <p className="font-semibold">{currencySymbol}{printer.purchase_price?.toFixed(2) || "0.00"}</p>
            </div>
          </div>
          <div className="flex items-center gap-2 p-2 bg-gray-50 rounded-lg">
            <Clock className="h-4 w-4 text-blue-600" />
            <div>
              <p className="text-xs text-gray-500">Total Run Time</p>
              <p className="font-semibold">{totalPrintHours}h</p>
            </div>
          </div>
        </div>

        {/* Power Consumption */}
        <div className="p-3 bg-amber-50 rounded-lg">
          <div className="flex items-center gap-2 mb-2">
            <Zap className="h-4 w-4 text-amber-600" />
            <span className="text-sm font-medium text-amber-800">Power Consumption</span>
          </div>
          <div className="grid grid-cols-3 gap-2 text-xs">
            <div>
              <p className="text-gray-500">Print</p>
              <p className="font-semibold">{printer.power_consumption_print || 0}W</p>
            </div>
            <div>
              <p className="text-gray-500">Bed</p>
              <p className="font-semibold">{printer.power_consumption_heating_bed || 0}W</p>
            </div>
            <div>
              <p className="text-gray-500">Chamber</p>
              <p className="font-semibold">
                {printer.supports_chamber_heating
                  ? `${printer.power_consumption_heating_chamber || 0}W`
                  : "N/A"}
              </p>
            </div>
          </div>
        </div>

        {/* Chamber Heating Badge */}
        {printer.supports_chamber_heating && (
          <div className="flex items-center gap-2">
            <Flame className="h-4 w-4 text-orange-500" />
            <span className="text-sm text-orange-700">Chamber Heating Supported</span>
          </div>
        )}

        {/* Lifespan Progress */}
        {printer.estimated_lifespan_hours > 0 && (
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">Lifespan Used</span>
              <span className="font-medium">{lifespanUsed.toFixed(1)}%</span>
            </div>
            <Progress value={Math.min(lifespanUsed, 100)} className="h-2" />
            <p className="text-xs text-gray-500">
              {totalPrintHours} / {printer.estimated_lifespan_hours}h
              {deprecationPerHour > 0 && (
                <span className="ml-2 text-gray-400">
                  ({currencySymbol}{deprecationPerHour}/hr depreciation)
                </span>
              )}
            </p>
          </div>
        )}

        {/* Depreciation Progress */}
        {printer.purchase_price > 0 && (
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">Depreciation</span>
              <span className="font-medium">{depreciationProgress.toFixed(1)}%</span>
            </div>
            <Progress value={Math.min(depreciationProgress, 100)} className="h-2" />
            <p className="text-xs text-gray-500">
              {currencySymbol}{totalDepreciation.toFixed(2)} / {currencySymbol}{printer.purchase_price.toFixed(2)}
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}