"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { MapPin, Package, Edit, Plus, X } from "lucide-react";
import { api } from "@/utils/api";

const VendorList = ({ vendors, onVendorUpdate }) => {
  const [selectedVendor, setSelectedVendor] = useState(null);
  const [showInventoryForm, setShowInventoryForm] = useState(false);
  const [inventoryData, setInventoryData] = useState({
    ventilator: "",
    oxygen: "",
    beds: "",
    mask: "",
    vaccine: "",
    ppe: "",
    medicine: "",
  });

  const handleUpdateInventory = async (vendorId) => {
    try {
      const inventory = {};
      Object.keys(inventoryData).forEach(key => {
        if (inventoryData[key] && inventoryData[key] !== "") {
          inventory[key] = parseInt(inventoryData[key]);
        }
      });
      
      if (Object.keys(inventory).length === 0) {
        alert("Please enter at least one inventory item");
        return;
      }
      
      await api.updateVendorInventory(vendorId, inventory);
      setInventoryData({
        ventilator: "", oxygen: "", beds: "", mask: "", vaccine: "", ppe: "", medicine: ""
      });
      setShowInventoryForm(false);
      setSelectedVendor(null);
      if (onVendorUpdate) onVendorUpdate();
    } catch (error) {
      console.error("Error updating inventory:", error);
      alert("Error updating inventory. Please try again.");
    }
  };

  const getTotalInventory = (inventory) => {
    if (!inventory) return 0;
    return Object.values(inventory).reduce((sum, val) => sum + (val || 0), 0);
  };

  if (!vendors || vendors.length === 0) {
    return (
      <div className="text-center py-8 text-gray-500">
        No vendors found. Click "Add Vendor" to create one.
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {vendors.map((vendor) => (
        <Card key={vendor.id} className="hover:shadow-lg transition-shadow">
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span className="truncate">{vendor.name}</span>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setSelectedVendor(selectedVendor === vendor.id ? null : vendor.id);
                  setShowInventoryForm(false);
                }}
              >
                <Edit className="h-4 w-4" />
              </Button>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex items-center text-gray-600 text-sm">
                <MapPin className="h-4 w-4 mr-2 flex-shrink-0" />
                <span>Lat: {vendor.latitude}, Lon: {vendor.longitude}</span>
              </div>
              
              <div className="flex items-center justify-between text-sm">
                <div className="flex items-center text-gray-600">
                  <Package className="h-4 w-4 mr-2" />
                  <span>Total Items:</span>
                </div>
                <span className="font-semibold">{getTotalInventory(vendor.inventory)}</span>
              </div>

              {vendor.inventory && Object.keys(vendor.inventory).length > 0 && (
                <div className="bg-gray-50 rounded-lg p-3">
                  <h4 className="text-xs font-semibold text-gray-600 mb-2">Inventory:</h4>
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    {Object.entries(vendor.inventory).map(([key, value]) => (
                      <div key={key} className="capitalize flex justify-between">
                        <span className="text-gray-600">{key}:</span>
                        <span className="font-medium">{value}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {selectedVendor === vendor.id && (
                <div className="mt-4 pt-4 border-t">
                  {!showInventoryForm ? (
                    <Button 
                      onClick={() => setShowInventoryForm(true)} 
                      variant="outline" 
                      className="w-full"
                    >
                      <Plus className="h-4 w-4 mr-2" />
                      Update Inventory
                    </Button>
                  ) : (
                    <div className="space-y-3">
                      <h4 className="font-semibold text-sm">Add/Update Inventory</h4>
                      <div className="grid grid-cols-2 gap-2 max-h-60 overflow-y-auto">
                        {Object.keys(inventoryData).map((item) => (
                          <div key={item}>
                            <Label className="capitalize text-xs">{item}</Label>
                            <Input
                              type="number"
                              className="h-8 text-sm"
                              value={inventoryData[item]}
                              onChange={(e) =>
                                setInventoryData({ ...inventoryData, [item]: e.target.value })
                              }
                              placeholder={`0`}
                            />
                          </div>
                        ))}
                      </div>
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          onClick={() => handleUpdateInventory(vendor.id)}
                          className="flex-1"
                        >
                          Save
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            setShowInventoryForm(false);
                            setInventoryData({
                              ventilator: "", oxygen: "", beds: "", mask: "", 
                              vaccine: "", ppe: "", medicine: ""
                            });
                          }}
                          className="flex-1"
                        >
                          <X className="h-4 w-4 mr-1" />
                          Cancel
                        </Button>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
};

export default VendorList;