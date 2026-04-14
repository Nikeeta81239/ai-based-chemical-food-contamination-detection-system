import numpy as np
import tensorflow as tf

# Load your trained model
model = tf.keras.models.load_model("models/contamination_model.h5")

# Define your class labels
labels = [
    "Fresh",
    "Normal",
    "Slightly Spoiled",
    "Spoiled"
]

def predict_sample(values):
    # Convert input to NumPy array and reshape for LSTM: (1, timesteps, features)
    values = np.array(values).reshape(1, 1, len(values))  # 1 sample, 1 timestep, len(features)

    # Predict
    prediction = model.predict(values)

    # Ensure prediction shape
    # For multi-class softmax: prediction shape = (1, num_classes)
    predicted_class = np.argmax(prediction[0])  # pick first sample

    # Safety check
    if predicted_class >= len(labels):
        return "Unknown"

    return labels[predicted_class]


if __name__ == "__main__":
    # Example sensor values (13 features)
    sample = [5,6,7,8,9,4,3,2,1,6,5,4,3]

    result = predict_sample(sample)

    print("Prediction:", result)