import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";

const defaultPrinter = {
  brand: "",
  model: "",
  alias: "",
  purchase_price: "",
  estimated_lifespan_hours: "",
  supports_chamber_heating: false,
  power_consumption_print: "",
  power_consumption_heating_bed: "",
  power_consumption_heating_chamber: "",
  status: "idle",
  total_print_hours: 0,
  notes: "",
};

export default function PrinterForm({ open, onClose, onSubmit, printer, currencySymbol = "$" }) {
  const [formData, setFormData] = useState(defaultPrinter);

  useEffect(() => {
    if (printer) {
      setFormData(printer);
    } else {
      setFormData(defaultPrinter);
    }
  }, [printer, open]);

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const data = {
      ...formData,
      purchase_price: parseFloat(formData.purchase_price) || 0,
      estimated_lifespan_hours: parseFloat(formData.estimated_lifespan_hours) || 0,
      power_consumption_print: parseFloat(formData.power_consumption_print) || 0,
      power_consumption_heating_bed: parseFloat(formData.power_consumption_heating_bed) || 0,
      power_consumption_heating_chamber: parseFloat(formData.power_consumption_heating_chamber) || 0,
      total_print_hours: parseFloat(formData.total_print_hours) || 0,
    };
    onSubmit(data);
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {printer ? "Edit Printer" : "Add New Printer"}
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Basic Info */}
          <div className="space-y-4">
            <h3 className="font-semibold text-sm text-gray-500 uppercase tracking-wide">
              Basic Information
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="brand">Brand *</Label>
                <Input
                  id="brand"
                  value={formData.brand}
                  onChange={(e) => handleChange("brand", e.target.value)}
                  placeholder="e.g., Bambu Lab"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="model">Model *</Label>
                <Input
                  id="model"
                  value={formData.model}
                  onChange={(e) => handleChange("model", e.target.value)}
                  placeholder="e.g., X1 Carbon"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="alias">Alias *</Label>
                <Input
                  id="alias"
                  value={formData.alias}
                  onChange={(e) => handleChange("alias", e.target.value)}
                  placeholder="e.g., Printer-01"
                  required
                />
              </div>
            </div>
          </div>

          {/* Financial Info */}
          <div className="space-y-4">
            <h3 className="font-semibold text-sm text-gray-500 uppercase tracking-wide">
              Financial & Lifespan
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="purchase_price">Purchase Price ({currencySymbol})</Label>
                <Input
                  id="purchase_price"
                  type="number"
                  step="0.01"
                  value={formData.purchase_price}
                  onChange={(e) => handleChange("purchase_price", e.target.value)}
                  placeholder="0.00"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="estimated_lifespan_hours">
                  Estimated Lifespan (hours)
                </Label>
                <Input
                  id="estimated_lifespan_hours"
                  type="number"
                  value={formData.estimated_lifespan_hours}
                  onChange={(e) =>
                    handleChange("estimated_lifespan_hours", e.target.value)
                  }
                  placeholder="e.g., 5000"
                />
              </div>
            </div>
          </div>

          {/* Power Consumption */}
          <div className="space-y-4">
            <h3 className="font-semibold text-sm text-gray-500 uppercase tracking-wide">
              Power Consumption (Watts)
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="power_consumption_print">Printing</Label>
                <Input
                  id="power_consumption_print"
                  type="number"
                  value={formData.power_consumption_print}
                  onChange={(e) =>
                    handleChange("power_consumption_print", e.target.value)
                  }
                  placeholder="e.g., 150"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="power_consumption_heating_bed">Bed Heating</Label>
                <Input
                  id="power_consumption_heating_bed"
                  type="number"
                  value={formData.power_consumption_heating_bed}
                  onChange={(e) =>
                    handleChange("power_consumption_heating_bed", e.target.value)
                  }
                  placeholder="e.g., 200"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="power_consumption_heating_chamber">
                  Chamber Heating
                </Label>
                <Input
                  id="power_consumption_heating_chamber"
                  type="number"
                  value={formData.power_consumption_heating_chamber}
                  onChange={(e) =>
                    handleChange("power_consumption_heating_chamber", e.target.value)
                  }
                  placeholder="e.g., 300"
                  disabled={!formData.supports_chamber_heating}
                />
              </div>
            </div>
          </div>

          {/* Chamber Heating Support */}
          <div className="flex items-center space-x-3 p-4 bg-gray-50 rounded-lg">
            <Switch
              id="supports_chamber_heating"
              checked={formData.supports_chamber_heating}
              onCheckedChange={(checked) =>
                handleChange("supports_chamber_heating", checked)
              }
            />
            <Label htmlFor="supports_chamber_heating" className="cursor-pointer">
              Supports Chamber Heating
            </Label>
          </div>

          {/* Notes */}
          <div className="space-y-2">
            <Label htmlFor="notes">Notes</Label>
            <Textarea
              id="notes"
              value={formData.notes}
              onChange={(e) => handleChange("notes", e.target.value)}
              placeholder="Additional notes about this printer..."
              rows={3}
            />
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit">
              {printer ? "Update Printer" : "Add Printer"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}