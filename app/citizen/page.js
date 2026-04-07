"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { MapPin, Search, Hospital, Package, AlertCircle } from "lucide-react";
import { api } from "@/utils/api";

export default function CitizenPage() {
  const [location, setLocation] = useState({ lat: "40.7200", lon: "-74.0000" });
  const [resourceType, setResourceType] = useState("ventilator");
  const [availability, setAvailability] = useState(null);
  const [hospitals, setHospitals] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const resourceTypes = [
    "ventilator", "oxygen", "beds", "mask", "vaccine", "ppe", "medicine"
  ];

  const handleGetAvailability = async () => {
    setLoading(true);
    setError("");
    try {
      const data = await api.getResourceAvailability(
        parseFloat(location.lat),
        parseFloat(location.lon),
        resourceType
      );
      setAvailability(data);
      setHospitals(null);
    } catch (error) {
      setError("Error fetching resource availability. Please try again.");
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleGetNearestHospitals = async () => {
    setLoading(true);
    setError("");
    try {
      const data = await api.getNearestHospitals(
        parseFloat(location.lat),
        parseFloat(location.lon)
      );
      setHospitals(data);
      setAvailability(null);
    } catch (error) {
      setError("Error fetching nearest hospitals. Please try again.");
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleGetCurrentLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setLocation({
            lat: position.coords.latitude.toFixed(4),
            lon: position.coords.longitude.toFixed(4),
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

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold text-gray-800 mb-8">Citizen Services</h1>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Location Input Card */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <MapPin className="h-5 w-5 mr-2" />
              Your Location
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="lat">Latitude</Label>
                  <Input
                    id="lat"
                    type="number"
                    step="any"
                    value={location.lat}
                    onChange={(e) => setLocation({ ...location, lat: e.target.value })}
                  />
                </div>
                <div>
                  <Label htmlFor="lon">Longitude</Label>
                  <Input
                    id="lon"
                    type="number"
                    step="any"
                    value={location.lon}
                    onChange={(e) => setLocation({ ...location, lon: e.target.value })}
                  />
                </div>
              </div>
              <Button onClick={handleGetCurrentLocation} variant="outline" className="w-full">
                Use My Current Location
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Services Tabs */}
        <Card>
          <CardHeader>
            <CardTitle>Available Services</CardTitle>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue="availability">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="availability">Resource Availability</TabsTrigger>
                <TabsTrigger value="hospitals">Nearest Hospitals</TabsTrigger>
              </TabsList>

              <TabsContent value="availability" className="space-y-4 mt-4">
                <div>
                  <Label htmlFor="resourceType">Resource Type</Label>
                  <select
                    id="resourceType"
                    className="w-full mt-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    value={resourceType}
                    onChange={(e) => setResourceType(e.target.value)}
                  >
                    {resourceTypes.map((type) => (
                      <option key={type} value={type} className="capitalize">
                        {type.charAt(0).toUpperCase() + type.slice(1)}
                      </option>
                    ))}
                  </select>
                </div>
                <Button onClick={handleGetAvailability} disabled={loading} className="w-full">
                  {loading ? "Searching..." : "Check Availability"}
                  <Search className="h-4 w-4 ml-2" />
                </Button>

                {error && (
                  <div className="mt-4 p-3 bg-red-100 text-red-700 rounded-lg flex items-center">
                    <AlertCircle className="h-4 w-4 mr-2" />
                    {error}
                  </div>
                )}

                {availability && (
                  <div className="mt-4 p-4 bg-green-50 border border-green-200 rounded-lg">
                    <h3 className="font-semibold text-green-800 mb-2 flex items-center">
                      <Package className="h-4 w-4 mr-2" />
                      Resource Availability
                    </h3>
                    <p className="text-green-700">
                      {resourceType.charAt(0).toUpperCase() + resourceType.slice(1)} is available within{" "}
                      {availability.distance || "nearby"} radius.
                    </p>
                    {availability.vendors && availability.vendors.length > 0 && (
                      <div className="mt-3">
                        <p className="text-sm text-green-600">Available from:</p>
                        <ul className="list-disc list-inside text-sm text-green-600">
                          {availability.vendors.map((vendor, idx) => (
                            <li key={idx}>
                              {vendor.name} - {vendor.quantity} units available
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                )}
              </TabsContent>

              <TabsContent value="hospitals" className="space-y-4 mt-4">
                <Button onClick={handleGetNearestHospitals} disabled={loading} className="w-full">
                  {loading ? "Searching..." : "Find Nearest Hospitals"}
                  <Hospital className="h-4 w-4 ml-2" />
                </Button>

                {error && (
                  <div className="mt-4 p-3 bg-red-100 text-red-700 rounded-lg flex items-center">
                    <AlertCircle className="h-4 w-4 mr-2" />
                    {error}
                  </div>
                )}

                {hospitals && (
                  <div className="mt-4 space-y-3">
                    <h3 className="font-semibold text-gray-800">Nearest Hospitals</h3>
                    {hospitals.length === 0 ? (
                      <p className="text-gray-500">No hospitals found nearby.</p>
                    ) : (
                      hospitals.map((hospital, idx) => (
                        <div key={idx} className="p-3 bg-white border border-gray-200 rounded-lg">
                          <h4 className="font-semibold text-gray-800">{hospital.name}</h4>
                          <p className="text-sm text-gray-600">
                            Distance: {hospital.distance?.toFixed(2) || "Unknown"} km
                          </p>
                          <p className="text-sm text-gray-600">
                            Urgency Level: {hospital.urgencyLevel}/10
                          </p>
                          {hospital.demand && (
                            <div className="mt-2">
                              <p className="text-xs text-gray-500">Current demand:</p>
                              <div className="flex flex-wrap gap-2 mt-1">
                                {Object.entries(hospital.demand).map(([key, value]) => (
                                  <span key={key} className="text-xs bg-gray-100 px-2 py-1 rounded">
                                    {key}: {value}
                                  </span>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      ))
                    )}
                  </div>
                )}
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </div>

      {/* Information Card */}
      <Card className="mt-8">
        <CardHeader>
          <CardTitle>How to Use This System</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
            <div>
              <h4 className="font-semibold text-blue-600 mb-2">1. Check Resource Availability</h4>
              <p className="text-gray-600">
                Enter your location and select a resource type to see if it's available near you.
              </p>
            </div>
            <div>
              <h4 className="font-semibold text-blue-600 mb-2">2. Find Nearest Hospitals</h4>
              <p className="text-gray-600">
                Get a list of hospitals closest to your location with their current demand status.
              </p>
            </div>
            <div>
              <h4 className="font-semibold text-blue-600 mb-2">3. Use Your Location</h4>
              <p className="text-gray-600">
                Click "Use My Current Location" to automatically detect your coordinates.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}