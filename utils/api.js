// Use relative paths with proxy instead of direct backend URL
const API_BASE_URL = ""; // Empty string means use same origin with proxy

export const api = {
  // Vendors
  async createVendor(vendorData) {
    const response = await fetch(`/api/vendors`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(vendorData),
    });
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    return response.json();
  },

  async getAllVendors() {
    const response = await fetch(`/api/vendors`);
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    return response.json();
  },

  async updateVendorInventory(vendorId, inventoryData) {
    const response = await fetch(`/api/vendors/${vendorId}/inventory`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(inventoryData),
    });
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    return response.json();
  },

  // Hospitals
  async createHospital(hospitalData) {
    const response = await fetch(`/api/hospitals`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(hospitalData),
    });
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    return response.json();
  },

  async getAllHospitals() {
    const response = await fetch(`/api/hospitals`);
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    return response.json();
  },

  async updateHospitalDemand(hospitalId, demandData) {
    const response = await fetch(`/api/hospitals/${hospitalId}/demand`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(demandData),
    });
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    return response.json();
  },

  // Allocation
  async runAllocation() {
    const response = await fetch(`/api/allocate`, {
      method: "POST",
    });
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    return response.json();
  },

  async getAllocation() {
    const response = await fetch(`/api/allocate`);
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    return response.json();
  },

  // Citizen
  async getResourceAvailability(lat, lon, type) {
    const response = await fetch(
      `/api/resource-availability?lat=${lat}&lon=${lon}&type=${type}`
    );
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    return response.json();
  },

  async getNearestHospitals(lat, lon) {
    const response = await fetch(
      `/api/nearest-hospitals?lat=${lat}&lon=${lon}`
    );
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    return response.json();
  },
};