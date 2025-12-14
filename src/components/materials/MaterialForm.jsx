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

const defaultMaterial = {
  brand: "",
  type: "",
  color: "",
  requires_chamber_heating: false,
  waste_margin_percent: 10,
  notes: "",
};

export default function MaterialForm({ open, onClose, onSubmit, material }) {
  const [formData, setFormData] = useState(defaultMaterial);

  useEffect(() => {
    if (material) {
      setFormData(material);
    } else {
      setFormData(defaultMaterial);
    }
  }, [material, open]);

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            {material ? "Edit Material" : "Add New Material"}
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="brand">Brand *</Label>
            <Input
              id="brand"
              value={formData.brand}
              onChange={(e) => handleChange("brand", e.target.value)}
              placeholder="e.g., Prusament"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="type">Type *</Label>
            <Input
              id="type"
              value={formData.type}
              onChange={(e) => handleChange("type", e.target.value)}
              placeholder="e.g., PLA, ABS, PETG"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="color">Color *</Label>
            <Input
              id="color"
              value={formData.color}
              onChange={(e) => handleChange("color", e.target.value)}
              placeholder="e.g., Galaxy Black"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="waste_margin_percent">Waste Margin (%)</Label>
            <Input
              id="waste_margin_percent"
              type="number"
              min="0"
              max="100"
              value={formData.waste_margin_percent ?? 10}
              onChange={(e) => handleChange("waste_margin_percent", parseFloat(e.target.value) || 0)}
              placeholder="e.g., 10"
            />
            <p className="text-xs text-gray-500">Extra material percentage for waste/support</p>
          </div>

          <div className="flex items-center space-x-3 p-4 bg-orange-50 rounded-lg border border-orange-100">
            <Switch
              id="requires_chamber_heating"
              checked={formData.requires_chamber_heating}
              onCheckedChange={(checked) =>
                handleChange("requires_chamber_heating", checked)
              }
            />
            <Label htmlFor="requires_chamber_heating" className="cursor-pointer">
              Requires Chamber Heating
            </Label>
          </div>

          <div className="space-y-2">
            <Label htmlFor="notes">Notes</Label>
            <Textarea
              id="notes"
              value={formData.notes}
              onChange={(e) => handleChange("notes", e.target.value)}
              placeholder="Additional notes..."
              rows={2}
            />
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit">
              {material ? "Update Material" : "Add Material"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}