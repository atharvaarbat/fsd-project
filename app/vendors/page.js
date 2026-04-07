"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Building2, Plus, MapPin, Package, Edit, X, Navigation } from "lucide-react";
import VendorForm from "@/components/VendorForm";
import FloatingActionButton from "@/components/FloatingActionButton";
import { api } from "@/utils/api";

export default function VendorsPage() {
  const [vendors, setVendors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [selectedVendor, setSelectedVendor] = useState(null);
  const [showInlineForm, setShowInlineForm] = useState(false);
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
  const [error, setError] = useState("");

  useEffect(() => {
    fetchVendors();
  }, []);

  const fetchVendors = async () => {
    try {
      const data = await api.getAllVendors();
      setVendors(data);
    } catch (error) {
      console.error("Error fetching vendors:", error);
      setError("Failed to load vendors");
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
      setShowInlineForm(false);
      fetchVendors();
    } catch (error) {
      console.error("Error creating vendor:", error);
      setError("Failed to create vendor");
    }
  };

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
      setSelectedVendor(null);
      fetchVendors();
    } catch (error) {
      console.error("Error updating inventory:", error);
      alert("Error updating inventory. Please try again.");
    }
  };

  const handleGetCurrentLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setFormData({
            ...formData,
            latitude: position.coords.latitude.toFixed(6),
            longitude: position.coords.longitude.toFixed(6),
          });
        },
        (error) => {
          setError("Unable to get your location. Please enter coordinates manually.");
        }
      );
    } else {
      setError("Geolocation is not supported by your browser.");
    }
  };

  const getTotalInventory = (inventory) => {
    if (!inventory) return 0;
    return Object.values(inventory).reduce((sum, val) => sum + (val || 0), 0);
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
      {/* Header with Stats */}
      <div className="mb-8">
        <div className="flex justify-between items-center mb-4">
          <h1 className="text-3xl font-bold text-gray-800">Vendor Management</h1>
          <Button onClick={() => setShowForm(true)}>
            <Plus className="h-4 w-4 mr-2" />
            Add Vendor
          </Button>
        </div>
        
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">Total Vendors</p>
                  <p className="text-2xl font-bold">{vendors.length}</p>
                </div>
                <Building2 className="h-8 w-8 text-blue-500" />
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">Active Vendors</p>
                  <p className="text-2xl font-bold">
                    {vendors.filter(v => v.inventory && Object.keys(v.inventory).length > 0).length}
                  </p>
                </div>
                <Package className="h-8 w-8 text-green-500" />
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">Total Inventory Items</p>
                  <p className="text-2xl font-bold">
                    {vendors.reduce((sum, v) => sum + getTotalInventory(v.inventory), 0)}
                  </p>
                </div>
                <Package className="h-8 w-8 text-purple-500" />
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Tabs for different views */}
      <Tabs defaultValue="list" className="mb-8">
        <TabsList>
          <TabsTrigger value="list">Vendor List</TabsTrigger>
          <TabsTrigger value="quick-add">Quick Add Vendor</TabsTrigger>
        </TabsList>

        <TabsContent value="list" className="mt-6">
          {vendors.length === 0 ? (
            <Card>
              <CardContent className="text-center py-12">
                <Building2 className="h-12 w-12 text-gray-400 mx-auto mb-3" />
                <p className="text-gray-500">No vendors found.</p>
                <Button onClick={() => setShowForm(true)} className="mt-4">
                  <Plus className="h-4 w-4 mr-2" />
                  Add Your First Vendor
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {vendors.map((vendor) => (
                <Card key={vendor.id} className="hover:shadow-lg transition-shadow">
                  <CardHeader>
                    <CardTitle className="flex items-center justify-between">
                      <span className="truncate">{vendor.name}</span>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setSelectedVendor(selectedVendor === vendor.id ? null : vendor.id)}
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
                          <h4 className="font-semibold text-sm mb-3">Update Inventory</h4>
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
                                  placeholder={`Enter ${item} count`}
                                />
                              </div>
                            ))}
                          </div>
                          <div className="flex gap-2 mt-3">
                            <Button
                              size="sm"
                              onClick={() => handleUpdateInventory(vendor.id)}
                              className="flex-1"
                            >
                              Save Inventory
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => {
                                setSelectedVendor(null);
                                setInventoryData({
                                  ventilator: "", oxygen: "", beds: "", mask: "", 
                                  vaccine: "", ppe: "", medicine: ""
                                });
                              }}
                              className="flex-1"
                            >
                              Cancel
                            </Button>
                          </div>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="quick-add" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Quick Add Vendor</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleCreateVendor} className="space-y-4">
                <div>
                  <Label htmlFor="name">Vendor Name</Label>
                  <Input
                    id="name"
                    placeholder="e.g., Central Medical Warehouse"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <Label>Location Coordinates</Label>
                  <div className="grid grid-cols-2 gap-3 mt-1">
                    <Input
                      type="number"
                      step="any"
                      placeholder="Latitude"
                      value={formData.latitude}
                      onChange={(e) => setFormData({ ...formData, latitude: e.target.value })}
                      required
                    />
                    <Input
                      type="number"
                      step="any"
                      placeholder="Longitude"
                      value={formData.longitude}
                      onChange={(e) => setFormData({ ...formData, longitude: e.target.value })}
                      required
                    />
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={handleGetCurrentLocation}
                    className="mt-2 w-full"
                  >
                    <Navigation className="h-4 w-4 mr-2" />
                    Use My Current Location
                  </Button>
                </div>
                {error && (
                  <div className="p-3 bg-red-100 text-red-700 rounded-lg text-sm">
                    {error}
                  </div>
                )}
                <Button type="submit" className="w-full">
                  <Plus className="h-4 w-4 mr-2" />
                  Create Vendor
                </Button>
              </form>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Modal Form */}
      <VendorForm 
        isOpen={showForm} 
        onClose={() => setShowForm(false)} 
        onVendorAdded={fetchVendors}
      />

      {/* Floating Action Button */}
      <FloatingActionButton onClick={() => setShowForm(true)} />
    </div>
  );
}