from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from nse_client import NSEClient
import logging

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = FastAPI()

# Allow CORS for frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

nse = NSEClient()

@app.get("/api/most-active")
def get_most_active():
    """
    Fetches the top 10 most active equities from NSE.
    """
    try:
        data = nse.get_most_active_equities()
        # Return only top 10
        return data[:10]
    except Exception as e:
        logger.error(f"Error fetching most active data: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/api/history/{symbol}")
def get_history(symbol: str):
    """
    Fetches the last 10 trading days of history for a specific symbol.
    """
    try:
        data = nse.get_stock_history(symbol)
        # Return last 10 records
        return data[:10]
    except Exception as e:
        logger.error(f"Error fetching history for {symbol}: {e}")
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
