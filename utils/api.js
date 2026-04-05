const API_BASE_URL = "http://localhost:8080";

export const api = {
  // Vendors
  async createVendor(vendorData) {
    const response = await fetch(`${API_BASE_URL}/vendors`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(vendorData),
    });
    return response.json();
  },

  async getAllVendors() {
    const response = await fetch(`${API_BASE_URL}/vendors`);
    return response.json();
  },

  async updateVendorInventory(vendorId, inventoryData) {
    const response = await fetch(`${API_BASE_URL}/vendors/${vendorId}/inventory`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(inventoryData),
    });
    return response.json();
  },

  // Hospitals
  async createHospital(hospitalData) {
    const response = await fetch(`${API_BASE_URL}/hospitals`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(hospitalData),
    });
    return response.json();
  },

  async getAllHospitals() {
    const response = await fetch(`${API_BASE_URL}/hospitals`);
    return response.json();
  },

  async updateHospitalDemand(hospitalId, demandData) {
    const response = await fetch(`${API_BASE_URL}/hospitals/${hospitalId}/demand`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(demandData),
    });
    return response.json();
  },

  // Allocation
  async runAllocation() {
    const response = await fetch(`${API_BASE_URL}/allocate`, {
      method: "POST",
    });
    return response.json();
  },

  async getAllocation() {
    const response = await fetch(`${API_BASE_URL}/allocate`);
    return response.json();
  },

  // Citizen
  async getResourceAvailability(lat, lon, type) {
    const response = await fetch(
      `${API_BASE_URL}/resource-availability?lat=${lat}&lon=${lon}&type=${type}`
    );
    return response.json();
  },

  async getNearestHospitals(lat, lon) {
    const response = await fetch(
      `${API_BASE_URL}/nearest-hospitals?lat=${lat}&lon=${lon}`
    );
    return response.json();
  },
};