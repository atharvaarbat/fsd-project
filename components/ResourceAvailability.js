"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { MapPin, Search, Package, AlertCircle, Navigation, CheckCircle } from "lucide-react";
import { api } from "@/utils/api";

const ResourceAvailability = () => {
  const [location, setLocation] = useState({ lat: "40.7200", lon: "-74.0000" });
  const [resourceType, setResourceType] = useState("ventilator");
  const [availability, setAvailability] = useState(null);
  const [nearestHospitals, setNearestHospitals] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [activeTab, setActiveTab] = useState("availability");

  const resourceTypes = [
    { value: "ventilator", label: "Ventilator", icon: "🫁" },
    { value: "oxygen", label: "Oxygen", icon: "💨" },
    { value: "beds", label: "Hospital Beds", icon: "🛏️" },
    { value: "mask", label: "Masks", icon: "😷" },
    { value: "vaccine", label: "Vaccines", icon: "💉" },
    { value: "ppe", label: "PPE Kits", icon: "🥼" },
    { value: "medicine", label: "Medicine", icon: "💊" },
  ];

  const handleGetAvailability = async () => {
    setLoading(true);
    setError("");
    setNearestHospitals(null);
    try {
      const data = await api.getResourceAvailability(
        parseFloat(location.lat),
        parseFloat(location.lon),
        resourceType
      );
      setAvailability(data);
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
    setAvailability(null);
    try {
      const data = await api.getNearestHospitals(
        parseFloat(location.lat),
        parseFloat(location.lon)
      );
      setNearestHospitals(data);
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

  const getDistanceText = (distance) => {
    if (!distance) return "Unknown distance";
    if (distance < 1) return `${(distance * 1000).toFixed(0)} meters`;
    return `${distance.toFixed(2)} km`;
  };

  return (
    <div className="space-y-6">
      {/* Location Input */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <MapPin className="h-5 w-5 mr-2 text-blue-600" />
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
                  placeholder="e.g., 40.7128"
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
                  placeholder="e.g., -74.0060"
                />
              </div>
            </div>
            <Button onClick={handleGetCurrentLocation} variant="outline" className="w-full">
              <Navigation className="h-4 w-4 mr-2" />
              Use My Current Location
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Service Tabs */}
      <div className="border-b border-gray-200">
        <nav className="flex space-x-4">
          <button
            onClick={() => setActiveTab("availability")}
            className={`px-4 py-2 text-sm font-medium transition-colors ${
              activeTab === "availability"
                ? "border-b-2 border-blue-500 text-blue-600"
                : "text-gray-500 hover:text-gray-700"
            }`}
          >
            <Package className="h-4 w-4 inline mr-2" />
            Resource Availability
          </button>
          <button
            onClick={() => setActiveTab("hospitals")}
            className={`px-4 py-2 text-sm font-medium transition-colors ${
              activeTab === "hospitals"
                ? "border-b-2 border-blue-500 text-blue-600"
                : "text-gray-500 hover:text-gray-700"
            }`}
          >
            <MapPin className="h-4 w-4 inline mr-2" />
            Nearest Hospitals
          </button>
        </nav>
      </div>

      {/* Resource Availability Tab */}
      {activeTab === "availability" && (
        <Card>
          <CardHeader>
            <CardTitle>Check Resource Availability</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="resourceType">Select Resource Type</Label>
              <select
                id="resourceType"
                className="w-full mt-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                value={resourceType}
                onChange={(e) => setResourceType(e.target.value)}
              >
                {resourceTypes.map((type) => (
                  <option key={type.value} value={type.value}>
                    {type.icon} {type.label}
                  </option>
                ))}
              </select>
            </div>
            
            <Button onClick={handleGetAvailability} disabled={loading} className="w-full">
              {loading ? "Checking..." : "Check Availability"}
              <Search className="h-4 w-4 ml-2" />
            </Button>

            {error && (
              <div className="p-3 bg-red-100 text-red-700 rounded-lg flex items-center">
                <AlertCircle className="h-4 w-4 mr-2 flex-shrink-0" />
                <span className="text-sm">{error}</span>
              </div>
            )}

            {availability && (
              <div className="mt-4 p-4 bg-green-50 border border-green-200 rounded-lg">
                <div className="flex items-center mb-3">
                  <CheckCircle className="h-5 w-5 text-green-600 mr-2" />
                  <h3 className="font-semibold text-green-800">
                    {resourceTypes.find(t => t.value === resourceType)?.label} Availability
                  </h3>
                </div>
                
                {availability.available ? (
                  <>
                    <p className="text-green-700 mb-2">
                      ✓ This resource is available within {getDistanceText(availability.distance)} of your location.
                    </p>
                    {availability.vendors && availability.vendors.length > 0 && (
                      <div className="mt-3">
                        <p className="text-sm font-medium text-green-800 mb-2">Available from:</p>
                        <div className="space-y-2">
                          {availability.vendors.map((vendor, idx) => (
                            <div key={idx} className="bg-white p-2 rounded border border-green-200">
                              <div className="flex justify-between items-center">
                                <span className="font-medium text-gray-800">{vendor.name}</span>
                                <span className="text-green-600 font-semibold">{vendor.quantity} units</span>
                              </div>
                              <div className="text-xs text-gray-500 mt-1">
                                Distance: {getDistanceText(vendor.distance)}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </>
                ) : (
                  <p className="text-orange-700">
                    ⚠️ {resourceTypes.find(t => t.value === resourceType)?.label} is not available within a reasonable distance from your location.
                  </p>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Nearest Hospitals Tab */}
      {activeTab === "hospitals" && (
        <Card>
          <CardHeader>
            <CardTitle>Find Nearest Hospitals</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Button onClick={handleGetNearestHospitals} disabled={loading} className="w-full">
              {loading ? "Searching..." : "Find Nearest Hospitals"}
              <Search className="h-4 w-4 ml-2" />
            </Button>

            {error && (
              <div className="p-3 bg-red-100 text-red-700 rounded-lg flex items-center">
                <AlertCircle className="h-4 w-4 mr-2 flex-shrink-0" />
                <span className="text-sm">{error}</span>
              </div>
            )}

            {nearestHospitals && (
              <div className="mt-4 space-y-3">
                <h3 className="font-semibold text-gray-800 flex items-center">
                  <Hospital className="h-4 w-4 mr-2" />
                  Hospitals Near You
                </h3>
                {nearestHospitals.length === 0 ? (
                  <div className="text-center py-6 text-gray-500">
                    No hospitals found within a reasonable distance.
                  </div>
                ) : (
                  nearestHospitals.map((hospital, idx) => (
                    <div key={idx} className="p-4 bg-white border border-gray-200 rounded-lg hover:shadow-md transition-shadow">
                      <div className="flex justify-between items-start mb-2">
                        <h4 className="font-semibold text-gray-800">{hospital.name}</h4>
                        <span className={`text-xs px-2 py-1 rounded-full ${
                          hospital.urgencyLevel >= 8 ? "bg-red-100 text-red-700" :
                          hospital.urgencyLevel >= 5 ? "bg-orange-100 text-orange-700" :
                          "bg-yellow-100 text-yellow-700"
                        }`}>
                          Urgency: {hospital.urgencyLevel}/10
                        </span>
                      </div>
                      <p className="text-sm text-gray-600 mb-2">
                        📍 Distance: {getDistanceText(hospital.distance)}
                      </p>
                      {hospital.demand && Object.keys(hospital.demand).length > 0 && (
                        <div className="mt-2 pt-2 border-t border-gray-100">
                          <p className="text-xs text-gray-500 mb-1">Current demand:</p>
                          <div className="flex flex-wrap gap-2">
                            {Object.entries(hospital.demand).map(([key, value]) => (
                              <span key={key} className="text-xs bg-gray-100 px-2 py-1 rounded-full">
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
          </CardContent>
        </Card>
      )}
    </div>
  );
};

// Import Hospital icon if not already imported
import { Hospital } from "lucide-react";

export default ResourceAvailability;