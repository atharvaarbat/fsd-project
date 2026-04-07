"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { MapPin, AlertTriangle, Activity, Edit, Plus, X } from "lucide-react";
import { api } from "@/utils/api";

const HospitalList = ({ hospitals, onHospitalUpdate }) => {
  const [selectedHospital, setSelectedHospital] = useState(null);
  const [showDemandForm, setShowDemandForm] = useState(false);
  const [demandData, setDemandData] = useState({
    ventilator: "",
    oxygen: "",
    beds: "",
    mask: "",
    vaccine: "",
  });

  const handleUpdateDemand = async (hospitalId) => {
    try {
      const demand = {};
      Object.keys(demandData).forEach(key => {
        if (demandData[key] && demandData[key] !== "") {
          demand[key] = parseInt(demandData[key]);
        }
      });
      
      if (Object.keys(demand).length === 0) {
        alert("Please enter at least one demand item");
        return;
      }
      
      await api.updateHospitalDemand(hospitalId, demand);
      setDemandData({
        ventilator: "", oxygen: "", beds: "", mask: "", vaccine: ""
      });
      setShowDemandForm(false);
      setSelectedHospital(null);
      if (onHospitalUpdate) onHospitalUpdate();
    } catch (error) {
      console.error("Error updating demand:", error);
      alert("Error updating demand. Please try again.");
    }
  };

  const getUrgencyColor = (level) => {
    if (level >= 8) return "text-red-600 bg-red-50";
    if (level >= 5) return "text-orange-600 bg-orange-50";
    return "text-yellow-600 bg-yellow-50";
  };

  const getTotalDemand = (demand) => {
    if (!demand) return 0;
    return Object.values(demand).reduce((sum, val) => sum + (val || 0), 0);
  };

  if (!hospitals || hospitals.length === 0) {
    return (
      <div className="text-center py-8 text-gray-500">
        No hospitals found. Click "Add Hospital" to register one.
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      {hospitals.map((hospital) => (
        <Card key={hospital.id} className="hover:shadow-lg transition-shadow">
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span className="truncate">{hospital.name}</span>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setSelectedHospital(selectedHospital === hospital.id ? null : hospital.id);
                  setShowDemandForm(false);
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
                <span>Lat: {hospital.latitude}, Lon: {hospital.longitude}</span>
              </div>
              
              <div className={`flex items-center justify-between p-2 rounded-lg ${getUrgencyColor(hospital.urgencyLevel)}`}>
                <div className="flex items-center">
                  <AlertTriangle className="h-4 w-4 mr-2" />
                  <span className="text-sm font-medium">Urgency Level:</span>
                </div>
                <span className="font-bold">{hospital.urgencyLevel}/10</span>
              </div>

              <div className="flex items-center justify-between text-sm">
                <div className="flex items-center text-gray-600">
                  <Activity className="h-4 w-4 mr-2" />
                  <span>Total Demand:</span>
                </div>
                <span className="font-semibold">{getTotalDemand(hospital.demand)}</span>
              </div>

              {hospital.demand && Object.keys(hospital.demand).length > 0 && (
                <div className="bg-gray-50 rounded-lg p-3">
                  <h4 className="text-xs font-semibold text-gray-600 mb-2">Current Demand:</h4>
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    {Object.entries(hospital.demand).map(([key, value]) => (
                      <div key={key} className="capitalize flex justify-between">
                        <span className="text-gray-600">{key}:</span>
                        <span className="font-medium text-red-600">{value}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {selectedHospital === hospital.id && (
                <div className="mt-4 pt-4 border-t">
                  {!showDemandForm ? (
                    <Button 
                      onClick={() => setShowDemandForm(true)} 
                      variant="outline" 
                      className="w-full"
                    >
                      <Plus className="h-4 w-4 mr-2" />
                      Update Demand
                    </Button>
                  ) : (
                    <div className="space-y-3">
                      <h4 className="font-semibold text-sm">Add/Update Demand</h4>
                      <div className="grid grid-cols-2 gap-2">
                        {Object.keys(demandData).map((item) => (
                          <div key={item}>
                            <Label className="capitalize text-xs">{item}</Label>
                            <Input
                              type="number"
                              className="h-8 text-sm"
                              value={demandData[item]}
                              onChange={(e) =>
                                setDemandData({ ...demandData, [item]: e.target.value })
                              }
                              placeholder={`0`}
                            />
                          </div>
                        ))}
                      </div>
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          onClick={() => handleUpdateDemand(hospital.id)}
                          className="flex-1"
                        >
                          Save
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            setShowDemandForm(false);
                            setDemandData({
                              ventilator: "", oxygen: "", beds: "", mask: "", vaccine: ""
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

export default HospitalList;