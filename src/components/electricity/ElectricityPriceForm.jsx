import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { format } from "date-fns";

export default function ElectricityPriceForm({ open, onClose, onSubmit, currencySymbol = "$" }) {
  const [formData, setFormData] = useState({
    price_per_kwh: "",
    effective_date: format(new Date(), "yyyy-MM-dd"),
    notes: "",
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({
      ...formData,
      price_per_kwh: parseFloat(formData.price_per_kwh),
    });
    setFormData({
      price_per_kwh: "",
      effective_date: format(new Date(), "yyyy-MM-dd"),
      notes: "",
    });
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add New Electricity Price</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="price_per_kwh">Price per kWh ({currencySymbol})</Label>
            <Input
              id="price_per_kwh"
              type="number"
              step="0.0001"
              value={formData.price_per_kwh}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, price_per_kwh: e.target.value }))
              }
              placeholder="e.g., 0.12"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="effective_date">Effective Date</Label>
            <Input
              id="effective_date"
              type="date"
              value={formData.effective_date}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, effective_date: e.target.value }))
              }
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="notes">Notes (optional)</Label>
            <Textarea
              id="notes"
              value={formData.notes}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, notes: e.target.value }))
              }
              placeholder="e.g., New utility contract"
              rows={2}
            />
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit">Add Price</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}