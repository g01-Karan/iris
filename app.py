import os
import pandas as pd
import numpy as np
import joblib

# Ensure Keras runs with the PyTorch backend
os.environ["KERAS_BACKEND"] = "torch"
import keras

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

# Initialize FastAPI App
app = FastAPI(title="IrisSense Backend", description="Inference and dataset service for Iris classification")

# CORS middleware configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Allow all origins for dev simplicity, can restrict to http://localhost:5173 later
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Load machine learning artifacts at startup
try:
    print("Loading models and preprocessors...")
    model = keras.models.load_model('iris_model.keras')
    scaler = joblib.load('scaler.pkl')
    encoder = joblib.load('encoder.pkl')
    print("All artifacts loaded successfully.")
except Exception as e:
    print(f"Error loading artifacts: {e}")
    raise RuntimeError(f"Startup failure: {e}")

# Pydantic schema for inputs
class PredictionRequest(BaseModel):
    sepal_length: float = Field(..., description="Sepal length in cm", ge=0.1, le=15.0)
    sepal_width: float = Field(..., description="Sepal width in cm", ge=0.1, le=15.0)
    petal_length: float = Field(..., description="Petal length in cm", ge=0.1, le=15.0)
    petal_width: float = Field(..., description="Petal width in cm", ge=0.1, le=15.0)

# Prediction response schema
class PredictionResponse(BaseModel):
    species: str
    confidence: float
    probabilities: dict

@app.post("/predict", response_model=PredictionResponse)
def predict(payload: PredictionRequest):
    try:
        # Prepare input features
        features = np.array([[
            payload.sepal_length,
            payload.sepal_width,
            payload.petal_length,
            payload.petal_width
        ]])
        
        # Scale features
        features_scaled = scaler.transform(features)
        
        # Perform inference
        preds = model.predict(features_scaled, verbose=0)
        probabilities = preds[0]
        
        # Find index with max probability
        predicted_idx = int(np.argmax(probabilities))
        
        # Map class probabilities
        class_probabilities = {}
        for idx, class_name in enumerate(encoder.classes_):
            class_probabilities[str(class_name)] = float(probabilities[idx])
            
        # Decode predicted species name
        predicted_species = str(encoder.inverse_transform([predicted_idx])[0])
        confidence = float(probabilities[predicted_idx])
        
        return PredictionResponse(
            species=predicted_species,
            confidence=confidence,
            probabilities=class_probabilities
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Prediction error: {str(e)}")

@app.get("/dataset")
def get_dataset():
    try:
        # Load training dataset
        df = pd.read_csv('iris.csv')
        # Return records as a JSON list
        return df.to_dict(orient='records')
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Dataset loading error: {str(e)}")

if __name__ == '__main__':
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8080)
