"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Building2, Hospital, Truck, Package } from "lucide-react";
import { api } from "@/utils/api";

export default function Dashboard() {
  const [stats, setStats] = useState({
    vendors: 0,
    hospitals: 0,
    allocations: 0,
    resources: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const [vendors, hospitals, allocation] = await Promise.all([
          api.getAllVendors(),
          api.getAllHospitals(),
          api.getAllocation(),
        ]);

        setStats({
          vendors: vendors.length || 0,
          hospitals: hospitals.length || 0,
          allocations: allocation.length || 0,
          resources: 6, // Number of resource types
        });
      } catch (error) {
        console.error("Error fetching stats:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  const statCards = [
    {
      title: "Total Vendors",
      value: stats.vendors,
      icon: Building2,
      color: "text-blue-600",
      bgColor: "bg-blue-100",
    },
    {
      title: "Total Hospitals",
      value: stats.hospitals,
      icon: Hospital,
      color: "text-green-600",
      bgColor: "bg-green-100",
    },
    {
      title: "Allocations Made",
      value: stats.allocations,
      icon: Truck,
      color: "text-purple-600",
      bgColor: "bg-purple-100",
    },
    {
      title: "Resource Types",
      value: stats.resources,
      icon: Package,
      color: "text-orange-600",
      bgColor: "bg-orange-100",
    },
  ];

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="text-gray-500">Loading dashboard...</div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold text-gray-800 mb-8">Dashboard</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {statCards.map((stat) => {
          const Icon = stat.icon;
          return (
            <Card key={stat.title}>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-gray-500">
                  {stat.title}
                </CardTitle>
                <div className={`${stat.bgColor} p-2 rounded-full`}>
                  <Icon className={`h-4 w-4 ${stat.color}`} />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stat.value}</div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>System Overview</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-gray-600">
              The Pandemic Supply Management System helps coordinate resource allocation 
              between vendors and hospitals during health emergencies. It optimizes 
              distribution based on hospital urgency levels and proximity to vendors.
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2 text-gray-600">
              <li>• Add new vendors and their inventory</li>
              <li>• Register hospitals with demand requirements</li>
              <li>• Run allocation algorithm to distribute resources</li>
              <li>• Check resource availability for citizens</li>
            </ul>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}