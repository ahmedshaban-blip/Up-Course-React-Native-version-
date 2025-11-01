import Constants from 'expo-constants';

const API_URL =
  Constants?.expoConfig?.extra?.MANUFACTURING_API_URL ||
  Constants?.manifest?.extra?.MANUFACTURING_API_URL ||
  'http://localhost:5000/api';

async function handleResponse(response) {
  if (!response.ok) {
    const errorData = await response.json().catch(() => ({ message: response.statusText }));
    const message = errorData.error || errorData.message || 'حدث خطأ غير متوقع';
    throw new Error(message);
  }
  const data = await response.json();
  return data.data;
}

function buildQuery(params = {}) {
  const searchParams = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      searchParams.append(key, value);
    }
  });
  const queryString = searchParams.toString();
  return queryString ? `?${queryString}` : '';
}

export const manufacturingApi = {
  getSummary: () => fetch(`${API_URL}/dashboard/summary`).then(handleResponse),
  getSuppliers: (params) => fetch(`${API_URL}/suppliers${buildQuery(params)}`).then(handleResponse),
  getSupplier: (id) => fetch(`${API_URL}/suppliers/${id}`).then(handleResponse),
  getRolls: (params) => fetch(`${API_URL}/rolls${buildQuery(params)}`).then(handleResponse),
  getProducts: () => fetch(`${API_URL}/products`).then(handleResponse),
  getMachines: () => fetch(`${API_URL}/machines`).then(handleResponse),
  getEmployees: () => fetch(`${API_URL}/employees`).then(handleResponse),
  getRollCapacity: (rollId, productId) =>
    fetch(`${API_URL}/metrics/roll/${rollId}/capacity${buildQuery({ product_id: productId })}`).then(handleResponse),
  getEmployeeCommission: (employeeId) =>
    fetch(`${API_URL}/metrics/employee/${employeeId}/commission`).then(handleResponse),
  createProductionOrder: (payload) =>
    fetch(`${API_URL}/production-orders`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    }).then(handleResponse),
};

export default manufacturingApi;
