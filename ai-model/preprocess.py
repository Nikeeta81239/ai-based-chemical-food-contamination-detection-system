import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import LabelEncoder, StandardScaler
import numpy as np

def load_and_preprocess(path):

    df = pd.read_csv("dataset/Beef quality 4 classes.csv")

    # assume last column is label
    X = df.iloc[:, :-1]
    y = df.iloc[:, -1]

    # encode labels
    encoder = LabelEncoder()
    y_encoded = encoder.fit_transform(y)

    # scale features
    scaler = StandardScaler()
    X_scaled = scaler.fit_transform(X)

    # reshape for LSTM (samples, timesteps, features)
    X_scaled = np.reshape(X_scaled, (X_scaled.shape[0], 1, X_scaled.shape[1]))

    X_train, X_test, y_train, y_test = train_test_split(
        X_scaled, y_encoded, test_size=0.2, random_state=42
    )

    return X_train, X_test, y_train, y_test, scaler, encoder