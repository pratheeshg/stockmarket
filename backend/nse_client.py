import yfinance as yf
import pandas as pd
import logging
import time

logger = logging.getLogger(__name__)

class NSEClient:
    def __init__(self):
        # Nifty 50 Symbols
        self.nifty50_symbols = [
            "ADANIENT", "ADANIPORTS", "APOLLOHOSP", "ASIANPAINT", "AXISBANK",
            "BAJAJ-AUTO", "BAJFINANCE", "BAJAJFINSV", "BPCL", "BHARTIARTL",
            "BRITANNIA", "CIPLA", "COALINDIA", "DIVISLAB", "DRREDDY",
            "EICHERMOT", "GRASIM", "HCLTECH", "HDFCBANK", "HDFCLIFE",
            "HEROMOTOCO", "HINDALCO", "HINDUNILVR", "ICICIBANK", "ITC",
            "INDUSINDBK", "INFY", "JSWSTEEL", "KOTAKBANK", "LTIM",
            "LT", "M&M", "MARUTI", "NTPC", "NESTLEIND",
            "ONGC", "POWERGRID", "RELIANCE", "SBILIFE", "SBIN",
            "SUNPHARMA", "TCS", "TATACONSUM", "TATAMOTORS", "TATASTEEL",
            "TECHM", "TITAN", "ULTRACEMCO", "UPL", "WIPRO"
        ]

    def get_most_active_equities(self):
        """
        Fetches Nifty 50 data via yfinance and returns top 10 by value.
        """
        try:
            tickers = [f"{sym}.NS" for sym in self.nifty50_symbols]
            
            # Download 1 day data
            # group_by='ticker' ensures we can access data[TICKER]
            data = yf.download(tickers, period="2d", group_by='ticker', progress=False)
            
            summary = []
            
            for sym in self.nifty50_symbols:
                ticker = f"{sym}.NS"
                try:
                    df = data[ticker]
                    if df.empty:
                        continue
                    
                    # Drop NaNs
                    df = df.dropna()
                    if df.empty:
                        continue

                    # Get last row (latest data)
                    last_row = df.iloc[-1]
                    
                    # Check if we have volume
                    if 'Volume' not in last_row:
                        continue

                    close = float(last_row['Close'])
                    open_p = float(last_row['Open'])
                    volume = int(last_row['Volume'])
                    
                    # Approx Turnover
                    value = close * volume
                    
                    # % Change
                    # Use Open as base for intraday change approximation
                    if open_p > 0:
                        pChange = ((close - open_p) / open_p) * 100
                    else:
                        pChange = 0.0
                    
                    summary.append({
                        "symbol": sym,
                        "lastPrice": round(close, 2),
                        "pChange": round(pChange, 2),
                        "totalTradedVolume": volume,
                        "turnover": value,
                        "identifier": sym
                    })
                except Exception as e:
                    # Skip if data missing
                    continue
            
            # Sort by turnover (value) descending
            summary.sort(key=lambda x: x['turnover'], reverse=True)
            
            return summary[:10]
            
        except Exception as e:
            logger.error(f"Error fetching most active (yfinance): {e}")
            return []

    def get_stock_history(self, symbol):
        try:
            ticker = f"{symbol}.NS"
            # Get 1 month to ensure 10 trading days
            hist = yf.Ticker(ticker).history(period="1mo")
            
            # Sort descending by Date
            hist = hist.sort_index(ascending=False)
            
            data = []
            for date, row in hist.iterrows():
                data.append({
                    "date": date.strftime("%Y-%m-%d"),
                    "close": round(row['Close'], 2),
                    "open": round(row['Open'], 2),
                    "high": round(row['High'], 2),
                    "low": round(row['Low'], 2),
                    "volume": int(row['Volume'])
                })
                
            return data[:10]
        except Exception as e:
            logger.error(f"Error fetching history for {symbol}: {e}")
            return []
