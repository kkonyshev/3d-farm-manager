import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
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
import { Plus, Trash2 } from "lucide-react";

const defaultProject = {
  name: "",
  printer_id: "",
  materials: [],
  print_time_hours: "",
  requires_heating: false,
  heating_override: false,
  notes: "",
};

export default function ProjectForm({ open, onClose, onSubmit, project, printers, materials, isCopy = false }) {
  const [formData, setFormData] = useState(defaultProject);

  useEffect(() => {
    if (project) {
      // Clean materials - remove reserved_from_stock so they can be edited fresh
      const cleanedMaterials = (project.materials || []).map((m) => ({
        material_id: m.material_id,
        material_name: m.material_name,
        usage_grams: m.usage_grams,
      }));
      setFormData({
        name: project.name,
        printer_id: project.printer_id,
        materials: cleanedMaterials,
        print_time_hours: project.print_time_hours,
        requires_heating: project.requires_heating || false,
        heating_override: project.heating_override || false,
        notes: project.notes || "",
      });
    } else {
      setFormData(defaultProject);
    }
  }, [project, open]);

  // Check if any material requires heating
  const materialsRequireHeating = formData.materials.some((m) => {
    const material = materials.find((mat) => mat.id === m.material_id);
    return material?.requires_chamber_heating;
  });

  // Update heating requirement when materials change (unless manually overridden)
  useEffect(() => {
    if (!formData.heating_override) {
      setFormData((prev) => ({ ...prev, requires_heating: materialsRequireHeating }));
    }
  }, [materialsRequireHeating, formData.heating_override]);

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleHeatingToggle = (checked) => {
    setFormData((prev) => ({
      ...prev,
      requires_heating: checked,
      heating_override: true,
    }));
  };

  const addMaterial = () => {
    setFormData((prev) => ({
      ...prev,
      materials: [...prev.materials, { material_id: "", material_name: "", usage_grams: "" }],
    }));
  };

  const updateMaterial = (index, field, value) => {
    const updated = [...formData.materials];
    updated[index][field] = value;
    
    if (field === "material_id") {
      const material = materials.find((m) => m.id === value);
      updated[index].material_name = material
        ? `${material.brand} ${material.type} - ${material.color}`
        : "";
    }
    
    setFormData((prev) => ({ ...prev, materials: updated }));
  };

  const removeMaterial = (index) => {
    setFormData((prev) => ({
      ...prev,
      materials: prev.materials.filter((_, i) => i !== index),
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const selectedPrinter = printers.find((p) => p.id === formData.printer_id);
    
    const processedMaterials = formData.materials
      .filter((m) => m.material_id)
      .map((m) => ({
        ...m,
        usage_grams: parseFloat(m.usage_grams) || 0,
      }));

    onSubmit({
      ...formData,
      printer_name: selectedPrinter ? `${selectedPrinter.alias} (${selectedPrinter.brand} ${selectedPrinter.model})` : "",
      materials: processedMaterials,
      print_time_hours: Math.ceil(parseFloat(formData.print_time_hours) || 0),
      status: isCopy ? "draft" : (project?.status || "draft"),
    });
  };

  const selectedPrinter = printers.find((p) => p.id === formData.printer_id);

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {isCopy ? "Copy Project" : project ? "Edit Project" : "Add New Project"}
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Project Name */}
          <div className="space-y-2">
            <Label htmlFor="name">Project Name *</Label>
            <Input
              id="name"
              value={formData.name}
              onChange={(e) => handleChange("name", e.target.value)}
              placeholder="e.g., Phone Stand v2"
              required
            />
          </div>

          {/* Printer Selection */}
          <div className="space-y-2">
            <Label>Printer *</Label>
            <Select
              value={formData.printer_id}
              onValueChange={(value) => handleChange("printer_id", value)}
              required
            >
              <SelectTrigger>
                <SelectValue placeholder="Select printer" />
              </SelectTrigger>
              <SelectContent>
                {printers.map((printer) => (
                  <SelectItem key={printer.id} value={printer.id}>
                    {printer.alias} ({printer.brand} {printer.model})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {selectedPrinter && !selectedPrinter.supports_chamber_heating && formData.requires_heating && (
              <p className="text-xs text-red-600">⚠️ Selected printer does not support chamber heating</p>
            )}
          </div>

          {/* Materials */}
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <Label>Materials</Label>
              <Button type="button" variant="outline" size="sm" onClick={addMaterial}>
                <Plus className="h-4 w-4 mr-1" />
                Add Material
              </Button>
            </div>
            
            {formData.materials.length === 0 ? (
              <p className="text-sm text-gray-500 py-4 text-center border rounded-lg border-dashed">
                No materials added yet
              </p>
            ) : (
              <div className="space-y-2">
                {formData.materials.map((mat, index) => (
                  <div key={index} className="flex gap-2 items-start p-3 bg-gray-50 rounded-lg">
                    <div className="flex-1">
                      <Select
                        value={mat.material_id}
                        onValueChange={(value) => updateMaterial(index, "material_id", value)}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select material" />
                        </SelectTrigger>
                        <SelectContent>
                          {materials.map((material) => (
                            <SelectItem key={material.id} value={material.id}>
                              {material.brand} {material.type} - {material.color}
                              {material.requires_chamber_heating && " 🔥"}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="w-32">
                      <Input
                        type="number"
                        placeholder="Grams"
                        value={mat.usage_grams}
                        onChange={(e) => updateMaterial(index, "usage_grams", e.target.value)}
                      />
                    </div>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => removeMaterial(index)}
                      className="text-red-500 hover:text-red-700"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Print Time */}
          <div className="space-y-2">
            <Label htmlFor="print_time_hours">Print Time (hours) *</Label>
            <Input
              id="print_time_hours"
              type="number"
              step="0.1"
              value={formData.print_time_hours}
              onChange={(e) => handleChange("print_time_hours", e.target.value)}
              placeholder="e.g., 4.5"
              required
            />
            <p className="text-xs text-gray-500">
              Will be rounded up to {Math.ceil(parseFloat(formData.print_time_hours) || 0)} hour(s)
            </p>
          </div>

          {/* Chamber Heating */}
          <div className="flex items-center justify-between p-4 bg-orange-50 rounded-lg">
            <div>
              <Label htmlFor="requires_heating" className="cursor-pointer">
                Requires Chamber Heating
              </Label>
              {materialsRequireHeating && !formData.heating_override && (
                <p className="text-xs text-orange-600 mt-1">
                  Auto-enabled based on selected materials
                </p>
              )}
              {formData.heating_override && (
                <p className="text-xs text-gray-500 mt-1">
                  Manually overridden
                </p>
              )}
            </div>
            <Switch
              id="requires_heating"
              checked={formData.requires_heating}
              onCheckedChange={handleHeatingToggle}
            />
          </div>

          {/* Notes */}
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
            <Button type="submit" disabled={!formData.printer_id || !formData.name}>
              {isCopy ? "Create Copy" : project ? "Update Project" : "Add Project"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}