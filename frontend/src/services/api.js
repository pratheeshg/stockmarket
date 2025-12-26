const API_BASE = 'http://localhost:8000/api';

export const fetchMostActive = async () => {
    const response = await fetch(`${API_BASE}/most-active`);
    if (!response.ok) {
        throw new Error('Failed to fetch most active stocks');
    }
    return response.json();
};

export const fetchStockHistory = async (symbol) => {
    const response = await fetch(`${API_BASE}/history/${symbol}`);
    if (!response.ok) {
        throw new Error(`Failed to fetch history for ${symbol}`);
    }
    return response.json();
};
