import os
import pandas as pd
import numpy as np
import joblib

# Set Keras backend to PyTorch
os.environ["KERAS_BACKEND"] = "torch"
import keras

from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler, LabelEncoder

def main():
    # Load dataset
    print("Loading dataset...")
    df = pd.read_csv('iris.csv')
    
    # Split features and target
    X = df.drop(columns=['species'])
    y = df['species']
    
    # Label encode target
    print("Encoding targets...")
    encoder = LabelEncoder()
    y_encoded = encoder.fit_transform(y)
    
    # Scale features
    print("Scaling features...")
    scaler = StandardScaler()
    X_scaled = scaler.fit_transform(X)
    
    # Split into train and test sets
    X_train, X_test, y_train, y_test = train_test_split(
        X_scaled, y_encoded, test_size=0.2, random_state=42, stratify=y_encoded
    )
    
    # Define Model
    print("Building model...")
    model = keras.Sequential([
        keras.layers.Input(shape=(4,)),
        keras.layers.Dense(16, activation='relu'),
        keras.layers.Dense(12, activation='relu'),
        keras.layers.Dense(3, activation='softmax')
    ])
    
    # Compile Model
    model.compile(
        optimizer=keras.optimizers.Adam(learning_rate=0.01),
        loss='sparse_categorical_crossentropy',
        metrics=['accuracy']
    )
    
    # Train Model
    print("Training model...")
    model.fit(
        X_train, y_train,
        epochs=50,
        batch_size=8,
        validation_split=0.1,
        verbose=1
    )
    
    # Evaluate Model
    print("Evaluating model...")
    loss, accuracy = model.evaluate(X_test, y_test, verbose=0)
    print(f"Test Accuracy: {accuracy:.4f}")
    
    # Save artifacts
    print("Saving scaler, encoder, and model...")
    joblib.dump(scaler, 'scaler.pkl')
    joblib.dump(encoder, 'encoder.pkl')
    model.save('iris_model.keras')
    print("All artifacts saved successfully!")

if __name__ == '__main__':
    main()
