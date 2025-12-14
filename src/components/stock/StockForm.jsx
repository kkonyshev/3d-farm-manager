import React, { useState, useEffect } from "react";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const defaultStock = {
  title: "",
  material_id: "",
  weight_grams: "",
  purchase_price: "",
  notes: "",
};

export default function StockForm({ open, onClose, onSubmit, stock, materials, allStock = [], isRefill = false, currencySymbol = "$" }) {
  const [formData, setFormData] = useState(defaultStock);

  useEffect(() => {
    if (stock) {
      setFormData({
        title: stock.title || "",
        material_id: stock.material_id,
        weight_grams: stock.weight_grams,
        purchase_price: stock.purchase_price,
        notes: stock.notes || "",
      });
    } else {
      setFormData(defaultStock);
    }
  }, [stock, open]);

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const selectedMaterial = materials.find((m) => m.id === formData.material_id);
    const materialName = selectedMaterial
      ? `${selectedMaterial.brand} ${selectedMaterial.type} - ${selectedMaterial.color}`
      : "";

    const weightGrams = parseFloat(formData.weight_grams) || 0;

    // Generate title if not provided
    let title = formData.title;
    if (!title) {
      const existingCount = allStock.filter((s) => s.material_id === formData.material_id).length;
      title = `${materialName} #${existingCount + 1}`;
    }

    onSubmit({
      ...formData,
      title,
      material_name: materialName,
      weight_grams: weightGrams,
      remaining_grams: isRefill ? weightGrams : (stock ? stock.remaining_grams : weightGrams),
      purchase_price: parseFloat(formData.purchase_price) || 0,
      status: isRefill ? "in_stock" : (stock ? stock.status : "in_stock"),
    });
  };

  const selectedMaterial = materials.find((m) => m.id === formData.material_id);
  const pricePerGram = formData.weight_grams && formData.purchase_price
    ? (parseFloat(formData.purchase_price) / parseFloat(formData.weight_grams)).toFixed(4)
    : "0.0000";

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            {isRefill ? "Refill Stock" : stock ? "Edit Stock" : "Add New Stock"}
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="title">Title (optional)</Label>
            <Input
              id="title"
              value={formData.title}
              onChange={(e) => handleChange("title", e.target.value)}
              placeholder="Auto-generated if empty"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="material_id">Material *</Label>
            <Select
              value={formData.material_id}
              onValueChange={(value) => handleChange("material_id", value)}
              required
            >
              <SelectTrigger>
                <SelectValue placeholder="Select material" />
              </SelectTrigger>
              <SelectContent>
                {materials.map((material) => (
                  <SelectItem key={material.id} value={material.id}>
                    {material.brand} {material.type} - {material.color}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {selectedMaterial?.requires_chamber_heating && (
              <p className="text-xs text-orange-600">⚠️ Requires chamber heating</p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="weight_grams">Weight (grams) *</Label>
              <Input
                id="weight_grams"
                type="number"
                value={formData.weight_grams}
                onChange={(e) => handleChange("weight_grams", e.target.value)}
                placeholder="e.g., 1000"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="purchase_price">Purchase Price ({currencySymbol}) *</Label>
              <Input
                id="purchase_price"
                type="number"
                step="0.01"
                value={formData.purchase_price}
                onChange={(e) => handleChange("purchase_price", e.target.value)}
                placeholder="e.g., 25.00"
                required
              />
            </div>
          </div>

          {formData.weight_grams && formData.purchase_price && (
            <div className="p-3 bg-blue-50 rounded-lg text-sm">
              <span className="text-blue-700">
                Cost per gram: <strong>{currencySymbol}{pricePerGram}</strong>
              </span>
            </div>
          )}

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
            <Button type="submit" disabled={!formData.material_id}>
              {isRefill ? "Add Refill" : stock ? "Update Stock" : "Add Stock"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}