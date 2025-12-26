import React, { useEffect, useState } from 'react';
import { fetchMostActive, fetchStockHistory } from '../services/api';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { ArrowUp, ArrowDown, TrendingUp, Activity } from 'lucide-react';

const Dashboard = () => {
    const [stocks, setStocks] = useState([]);
    const [selectedStock, setSelectedStock] = useState(null);
    const [history, setHistory] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadStocks();
    }, []);

    useEffect(() => {
        if (selectedStock) {
            loadHistory(selectedStock.symbol);
        }
    }, [selectedStock]);

    const loadStocks = async () => {
        try {
            const data = await fetchMostActive();
            setStocks(data);
            if (data.length > 0) setSelectedStock(data[0]);
            setLoading(false);
        } catch (error) {
            console.error(error);
            setLoading(false);
        }
    };

    const loadHistory = async (symbol) => {
        try {
            const data = await fetchStockHistory(symbol);
            // Reverse to chronological order for chart
            setHistory([...data].reverse());
        } catch (error) {
            console.error(error);
        }
    };

    if (loading) return <div className="text-center p-10 font-medium text-emerald-600">Loading Market Data...</div>;

    return (
        <div className="min-h-screen p-8">
            <header className="mb-10 flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900 mb-2">
                        NSE Nifty 50 Intraday
                    </h1>
                    <p className="text-gray-500 text-sm">Top 10 Most Active Stocks</p>
                </div>
                <div className="flex items-center space-x-2 bg-emerald-50 px-4 py-2 rounded-lg border border-emerald-200">
                    <Activity className="w-5 h-5 text-emerald-600" />
                    <span className="text-emerald-800 font-mono text-sm">LIVE MARKET DATA</span>
                </div>
            </header>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Left: Stock List */}
                <div className="lg:col-span-1 space-y-4">
                    <div className="card p-4">
                        <h2 className="text-xl font-semibold mb-4 text-gray-800 border-b border-gray-200 pb-2">Top Movers</h2>
                        <div className="space-y-2 max-h-[600px] overflow-y-auto pr-2 custom-scrollbar">
                            {stocks.map((stock) => (
                                <div
                                    key={stock.identifier}
                                    onClick={() => setSelectedStock(stock)}
                                    className={`p-4 rounded-xl cursor-pointer transition-all duration-200 border ${selectedStock?.identifier === stock.identifier
                                        ? 'bg-blue-50 border-blue-200 shadow-md transform scale-[1.02]'
                                        : 'bg-white border-transparent hover:bg-gray-50 hover:border-gray-200'
                                        }`}
                                >
                                    <div className="flex justify-between items-start mb-1">
                                        <span className="font-bold text-gray-900">{stock.symbol}</span>
                                        <span className="font-mono text-sm text-gray-600">₹{stock.lastPrice.toLocaleString()}</span>
                                    </div>
                                    <div className="flex justify-between items-center text-xs">
                                        <span className="text-gray-500">Vol: {(stock.totalTradedVolume / 1000000).toFixed(2)}M</span>
                                        <span className={`flex items-center px-2 py-0.5 rounded-full font-medium ${stock.pChange >= 0 ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'}`}>
                                            {stock.pChange >= 0 ? <ArrowUp className="w-3 h-3 mr-1" /> : <ArrowDown className="w-3 h-3 mr-1" />}
                                            {Math.abs(stock.pChange)}%
                                        </span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Right: Chart */}
                <div className="lg:col-span-2">
                    {selectedStock && (
                        <div className="card p-6 h-full">
                            <div className="flex justify-between items-center mb-6">
                                <div>
                                    <h2 className="text-2xl font-bold text-gray-900 mb-1">{selectedStock.symbol}</h2>
                                    <p className="text-gray-500 text-sm">10 Trading Days Performance</p>
                                </div>
                                <div className="text-right">
                                    <p className="text-2xl font-mono text-gray-900">₹{selectedStock.lastPrice.toLocaleString()}</p>
                                </div>
                            </div>

                            <div className="h-[400px] w-full">
                                <ResponsiveContainer width="100%" height="100%">
                                    <LineChart data={history}>
                                        <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" vertical={false} />
                                        <XAxis
                                            dataKey="date"
                                            stroke="#6b7280"
                                            tick={{ fill: '#4b5563', fontSize: 12 }}
                                            tickFormatter={(str) => str.split('-').slice(2).join('')}
                                        />
                                        <YAxis
                                            stroke="#6b7280"
                                            tick={{ fill: '#4b5563', fontSize: 12 }}
                                            domain={['auto', 'auto']}
                                        />
                                        <Tooltip
                                            contentStyle={{ backgroundColor: '#ffffff', borderColor: '#e5e7eb', color: '#111827', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}
                                            itemStyle={{ color: '#059669' }}
                                            labelStyle={{ color: '#6b7280' }}
                                        />
                                        <Line
                                            type="monotone"
                                            dataKey="close"
                                            stroke="#059669"
                                            strokeWidth={3}
                                            dot={{ fill: '#047857', stroke: '#059669', strokeWidth: 2, r: 4 }}
                                            activeDot={{ r: 8, fill: '#059669' }}
                                        />
                                    </LineChart>
                                </ResponsiveContainer>
                            </div>

                            <div className="mt-6 grid grid-cols-4 gap-4 text-center">
                                <div className="bg-gray-50 p-3 rounded-lg border border-gray-100">
                                    <p className="text-xs text-gray-500 uppercase font-semibold">Volume</p>
                                    <p className="text-sm font-mono text-gray-900">{selectedStock.totalTradedVolume.toLocaleString()}</p>
                                </div>
                                <div className="bg-gray-50 p-3 rounded-lg border border-gray-100">
                                    <p className="text-xs text-gray-500 uppercase font-semibold">Turnover</p>
                                    <p className="text-sm font-mono text-gray-900">₹{(selectedStock.turnover / 10000000).toFixed(2)} Cr</p>
                                </div>
                                <div className="bg-gray-50 p-3 rounded-lg border border-gray-100">
                                    <p className="text-xs text-gray-500 uppercase font-semibold">Change</p>
                                    <p className={`text-sm font-mono font-bold ${selectedStock.pChange >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>{selectedStock.pChange}%</p>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
