import tensorflow as tf
from tensorflow.keras.models import Sequential
from tensorflow.keras.layers import LSTM, Dense, Dropout
from tensorflow.keras.utils import to_categorical
from preprocess import load_and_preprocess

dataset_path = "dataset/Beef quality 4 classes.csv"

X_train, X_test, y_train, y_test, scaler, encoder = load_and_preprocess(dataset_path)

# convert labels to categorical
y_train = to_categorical(y_train)
y_test = to_categorical(y_test)

model = Sequential()

model.add(LSTM(64, input_shape=(X_train.shape[1], X_train.shape[2])))
model.add(Dropout(0.3))
model.add(Dense(32, activation="relu"))
model.add(Dense(y_train.shape[1], activation="softmax"))

model.compile(
    loss="categorical_crossentropy",
    optimizer="adam",
    metrics=["accuracy"]
)

model.summary()

history = model.fit(
    X_train,
    y_train,
    epochs=50,
    batch_size=16,
    validation_data=(X_test, y_test)
)

loss, acc = model.evaluate(X_test, y_test)

print("Test Accuracy:", acc)

model.save("models/contamination_model.h5")

print("Model saved successfully")