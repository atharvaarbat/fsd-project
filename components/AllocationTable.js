"use client";

import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Truck, CheckCircle, Clock, AlertCircle } from "lucide-react";

const AllocationTable = ({ allocations, loading }) => {
  const getStatusIcon = (status) => {
    switch(status) {
      case "completed":
        return <CheckCircle className="h-4 w-4 text-green-600" />;
      case "in_progress":
        return <Clock className="h-4 w-4 text-blue-600" />;
      case "pending":
        return <AlertCircle className="h-4 w-4 text-yellow-600" />;
      default:
        return <Truck className="h-4 w-4 text-gray-600" />;
    }
  };

  const getStatusColor = (status) => {
    switch(status) {
      case "completed":
        return "bg-green-100 text-green-700";
      case "in_progress":
        return "bg-blue-100 text-blue-700";
      case "pending":
        return "bg-yellow-100 text-yellow-700";
      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  if (loading) {
    return (
      <div className="text-center py-8">
        <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        <p className="mt-2 text-gray-500">Loading allocations...</p>
      </div>
    );
  }

  if (!allocations || allocations.length === 0) {
    return (
      <div className="text-center py-12 bg-gray-50 rounded-lg">
        <Truck className="h-12 w-12 text-gray-400 mx-auto mb-3" />
        <p className="text-gray-500">No allocations found.</p>
        <p className="text-sm text-gray-400 mt-1">Click "Run Allocation Algorithm" to start distributing resources.</p>
      </div>
    );
  }

  // Group allocations by hospital for better visualization
  const groupedAllocations = allocations.reduce((acc, allocation) => {
    const hospitalKey = allocation.hospitalName || `Hospital ${allocation.hospitalId}`;
    if (!acc[hospitalKey]) {
      acc[hospitalKey] = [];
    }
    acc[hospitalKey].push(allocation);
    return acc;
  }, {});

  return (
    <div className="space-y-6">
      {/* Summary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-blue-50 p-4 rounded-lg">
          <div className="text-sm text-blue-600 mb-1">Total Allocations</div>
          <div className="text-2xl font-bold text-blue-700">{allocations.length}</div>
        </div>
        <div className="bg-green-50 p-4 rounded-lg">
          <div className="text-sm text-green-600 mb-1">Completed</div>
          <div className="text-2xl font-bold text-green-700">
            {allocations.filter(a => a.status === "completed").length}
          </div>
        </div>
        <div className="bg-yellow-50 p-4 rounded-lg">
          <div className="text-sm text-yellow-600 mb-1">In Progress</div>
          <div className="text-2xl font-bold text-yellow-700">
            {allocations.filter(a => a.status === "in_progress").length}
          </div>
        </div>
        <div className="bg-purple-50 p-4 rounded-lg">
          <div className="text-sm text-purple-600 mb-1">Total Units</div>
          <div className="text-2xl font-bold text-purple-700">
            {allocations.reduce((sum, a) => sum + (a.quantity || 0), 0)}
          </div>
        </div>
      </div>

      {/* Detailed Table */}
      <div className="border rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-gray-50">
                <TableHead className="font-semibold">Resource Type</TableHead>
                <TableHead className="font-semibold">Quantity</TableHead>
                <TableHead className="font-semibold">From Vendor</TableHead>
                <TableHead className="font-semibold">To Hospital</TableHead>
                <TableHead className="font-semibold">Status</TableHead>
                <TableHead className="font-semibold">Allocated At</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {allocations.map((allocation, index) => (
                <TableRow key={index} className="hover:bg-gray-50">
                  <TableCell className="capitalize font-medium">
                    <div className="flex items-center">
                      {getStatusIcon(allocation.status)}
                      <span className="ml-2">{allocation.resourceType}</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <span className="font-semibold">{allocation.quantity}</span>
                  </TableCell>
                  <TableCell className="text-gray-600">
                    {allocation.vendorName || `Vendor ${allocation.vendorId}`}
                  </TableCell>
                  <TableCell className="text-gray-600">
                    {allocation.hospitalName || `Hospital ${allocation.hospitalId}`}
                  </TableCell>
                  <TableCell>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(allocation.status)}`}>
                      {allocation.status || "Pending"}
                    </span>
                  </TableCell>
                  <TableCell className="text-sm text-gray-500">
                    {allocation.createdAt ? new Date(allocation.createdAt).toLocaleString() : "-"}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </div>

      {/* Grouped View (Optional) */}
      {Object.keys(groupedAllocations).length > 1 && (
        <div className="mt-6">
          <h3 className="font-semibold text-gray-700 mb-3">Allocations by Hospital</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {Object.entries(groupedAllocations).map(([hospital, allocs]) => (
              <div key={hospital} className="bg-gray-50 p-4 rounded-lg">
                <h4 className="font-semibold text-gray-800 mb-2">{hospital}</h4>
                <div className="space-y-1">
                  {allocs.map((alloc, idx) => (
                    <div key={idx} className="text-sm flex justify-between">
                      <span className="capitalize text-gray-600">{alloc.resourceType}:</span>
                      <span className="font-medium">{alloc.quantity} units</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default AllocationTable;