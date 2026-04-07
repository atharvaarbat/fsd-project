"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Plus, MapPin, AlertTriangle, Edit } from "lucide-react";
import { api } from "@/utils/api";

export default function HospitalsPage() {
  const [hospitals, setHospitals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [selectedHospital, setSelectedHospital] = useState(null);
  const [formData, setFormData] = useState({
    name: "",
    latitude: "",
    longitude: "",
    urgencyLevel: "",
  });
  const [demandData, setDemandData] = useState({
    ventilator: "",
    oxygen: "",
    beds: "",
    mask: "",
    vaccine: "",
  });

  useEffect(() => {
    fetchHospitals();
  }, []);

  const fetchHospitals = async () => {
    try {
      const data = await api.getAllHospitals();
      setHospitals(data);
    } catch (error) {
      console.error("Error fetching hospitals:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateHospital = async (e) => {
    e.preventDefault();
    try {
      await api.createHospital({
        name: formData.name,
        latitude: parseFloat(formData.latitude),
        longitude: parseFloat(formData.longitude),
        urgencyLevel: parseInt(formData.urgencyLevel),
      });
      setFormData({ name: "", latitude: "", longitude: "", urgencyLevel: "" });
      setShowForm(false);
      fetchHospitals();
    } catch (error) {
      console.error("Error creating hospital:", error);
    }
  };

  const handleUpdateDemand = async (hospitalId) => {
    try {
      const demand = {};
      Object.keys(demandData).forEach(key => {
        if (demandData[key]) {
          demand[key] = parseInt(demandData[key]);
        }
      });
      await api.updateHospitalDemand(hospitalId, demand);
      setDemandData({
        ventilator: "", oxygen: "", beds: "", mask: "", vaccine: ""
      });
      setSelectedHospital(null);
      fetchHospitals();
    } catch (error) {
      console.error("Error updating demand:", error);
    }
  };

  const getUrgencyColor = (level) => {
    if (level >= 8) return "text-red-600";
    if (level >= 5) return "text-orange-600";
    return "text-yellow-600";
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="text-gray-500">Loading hospitals...</div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-gray-800">Hospital Management</h1>
        <Button onClick={() => setShowForm(!showForm)}>
          <Plus className="h-4 w-4 mr-2" />
          Add Hospital
        </Button>
      </div>

      {showForm && (
        <Card className="mb-8">
          <CardHeader>
            <CardTitle>Register New Hospital</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleCreateHospital} className="space-y-4">
              <div>
                <Label htmlFor="name">Hospital Name</Label>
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
              <div>
                <Label htmlFor="urgencyLevel">Urgency Level (1-10)</Label>
                <Input
                  id="urgencyLevel"
                  type="number"
                  min="1"
                  max="10"
                  value={formData.urgencyLevel}
                  onChange={(e) => setFormData({ ...formData, urgencyLevel: e.target.value })}
                  required
                />
              </div>
              <Button type="submit">Register Hospital</Button>
            </form>
          </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {hospitals.map((hospital) => (
          <Card key={hospital.id}>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                {hospital.name}
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setSelectedHospital(selectedHospital === hospital.id ? null : hospital.id)}
                >
                  <Edit className="h-4 w-4 mr-1" />
                  Update Demand
                </Button>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <div className="flex items-center text-gray-600">
                  <MapPin className="h-4 w-4 mr-2" />
                  <span>Lat: {hospital.latitude}, Lon: {hospital.longitude}</span>
                </div>
                <div className="flex items-center">
                  <AlertTriangle className={`h-4 w-4 mr-2 ${getUrgencyColor(hospital.urgencyLevel)}`} />
                  <span className={`font-semibold ${getUrgencyColor(hospital.urgencyLevel)}`}>
                    Urgency Level: {hospital.urgencyLevel}/10
                  </span>
                </div>
                <div className="mt-3">
                  <h4 className="font-semibold mb-2">Current Demand:</h4>
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    {hospital.demand && Object.entries(hospital.demand).map(([key, value]) => (
                      <div key={key} className="capitalize">
                        {key}: {value}
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {selectedHospital === hospital.id && (
                <div className="mt-4 pt-4 border-t">
                  <h4 className="font-semibold mb-3">Update Demand</h4>
                  <div className="grid grid-cols-2 gap-3">
                    {Object.keys(demandData).map((item) => (
                      <div key={item}>
                        <Label className="capitalize text-sm">{item}</Label>
                        <Input
                          type="number"
                          value={demandData[item]}
                          onChange={(e) =>
                            setDemandData({ ...demandData, [item]: e.target.value })
                          }
                          placeholder={`Enter ${item} demand`}
                        />
                      </div>
                    ))}
                  </div>
                  <Button
                    className="mt-3 w-full"
                    onClick={() => handleUpdateDemand(hospital.id)}
                  >
                    Save Demand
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