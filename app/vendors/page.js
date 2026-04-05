"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Plus, Edit, MapPin, Package } from "lucide-react";
import { api } from "@/utils/api";

export default function VendorsPage() {
  const [vendors, setVendors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [selectedVendor, setSelectedVendor] = useState(null);
  const [formData, setFormData] = useState({
    name: "",
    latitude: "",
    longitude: "",
  });
  const [inventoryData, setInventoryData] = useState({
    ventilator: "",
    oxygen: "",
    beds: "",
    mask: "",
    vaccine: "",
    ppe: "",
    medicine: "",
  });

  useEffect(() => {
    fetchVendors();
  }, []);

  const fetchVendors = async () => {
    try {
      const data = await api.getAllVendors();
      setVendors(data);
    } catch (error) {
      console.error("Error fetching vendors:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateVendor = async (e) => {
    e.preventDefault();
    try {
      await api.createVendor({
        name: formData.name,
        latitude: parseFloat(formData.latitude),
        longitude: parseFloat(formData.longitude),
      });
      setFormData({ name: "", latitude: "", longitude: "" });
      setShowForm(false);
      fetchVendors();
    } catch (error) {
      console.error("Error creating vendor:", error);
    }
  };

  const handleUpdateInventory = async (vendorId) => {
    try {
      const inventory = {};
      Object.keys(inventoryData).forEach(key => {
        if (inventoryData[key]) {
          inventory[key] = parseInt(inventoryData[key]);
        }
      });
      await api.updateVendorInventory(vendorId, inventory);
      setInventoryData({
        ventilator: "", oxygen: "", beds: "", mask: "", vaccine: "", ppe: "", medicine: ""
      });
      setSelectedVendor(null);
      fetchVendors();
    } catch (error) {
      console.error("Error updating inventory:", error);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="text-gray-500">Loading vendors...</div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-gray-800">Vendor Management</h1>
        <Button onClick={() => setShowForm(!showForm)}>
          <Plus className="h-4 w-4 mr-2" />
          Add Vendor
        </Button>
      </div>

      {showForm && (
        <Card className="mb-8">
          <CardHeader>
            <CardTitle>Create New Vendor</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleCreateVendor} className="space-y-4">
              <div>
                <Label htmlFor="name">Vendor Name</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                />
              </div>
              <div>
                <Label htmlFor="latitude">Latitude</Label>
                <Input
                  id="latitude"
                  type="number"
                  step="any"
                  value={formData.latitude}
                  onChange={(e) => setFormData({ ...formData, latitude: e.target.value })}
                  required
                />
              </div>
              <div>
                <Label htmlFor="longitude">Longitude</Label>
                <Input
                  id="longitude"
                  type="number"
                  step="any"
                  value={formData.longitude}
                  onChange={(e) => setFormData({ ...formData, longitude: e.target.value })}
                  required
                />
              </div>
              <Button type="submit">Create Vendor</Button>
            </form>
          </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {vendors.map((vendor) => (
          <Card key={vendor.id}>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                {vendor.name}
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setSelectedVendor(selectedVendor === vendor.id ? null : vendor.id)}
                >
                  <Edit className="h-4 w-4 mr-1" />
                  Update Inventory
                </Button>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <div className="flex items-center text-gray-600">
                  <MapPin className="h-4 w-4 mr-2" />
                  <span>Lat: {vendor.latitude}, Lon: {vendor.longitude}</span>
                </div>
                <div className="flex items-center text-gray-600">
                  <Package className="h-4 w-4 mr-2" />
                  <span>Inventory:</span>
                </div>
                <div className="grid grid-cols-2 gap-2 text-sm">
                  {vendor.inventory && Object.entries(vendor.inventory).map(([key, value]) => (
                    <div key={key} className="capitalize">
                      {key}: {value}
                    </div>
                  ))}
                </div>
              </div>

              {selectedVendor === vendor.id && (
                <div className="mt-4 pt-4 border-t">
                  <h4 className="font-semibold mb-3">Update Inventory</h4>
                  <div className="grid grid-cols-2 gap-3">
                    {Object.keys(inventoryData).map((item) => (
                      <div key={item}>
                        <Label className="capitalize text-sm">{item}</Label>
                        <Input
                          type="number"
                          value={inventoryData[item]}
                          onChange={(e) =>
                            setInventoryData({ ...inventoryData, [item]: e.target.value })
                          }
                          placeholder={`Enter ${item} count`}
                        />
                      </div>
                    ))}
                  </div>
                  <Button
                    className="mt-3 w-full"
                    onClick={() => handleUpdateInventory(vendor.id)}
                  >
                    Save Inventory
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}