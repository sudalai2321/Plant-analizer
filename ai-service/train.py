"""Train a tomato disease classifier using transfer learning.

Dataset layout:
dataset/
  Early Blight/*.jpg
  Healthy/*.jpg
  Late Blight/*.jpg
  Leaf Mold/*.jpg

Run: python train.py --dataset path/to/dataset --epochs 12
"""

from __future__ import annotations

import argparse
import json
from pathlib import Path


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--dataset", required=True, type=Path)
    parser.add_argument("--epochs", type=int, default=12)
    parser.add_argument("--output", type=Path, default=Path(__file__).parent / "model")
    args = parser.parse_args()

    import tensorflow as tf
    from tensorflow import keras

    image_size = (224, 224)
    train_data = keras.utils.image_dataset_from_directory(
        args.dataset,
        validation_split=0.2,
        subset="training",
        seed=42,
        image_size=image_size,
        batch_size=32,
    )
    validation_data = keras.utils.image_dataset_from_directory(
        args.dataset,
        validation_split=0.2,
        subset="validation",
        seed=42,
        image_size=image_size,
        batch_size=32,
    )
    class_names = train_data.class_names

    augmentation = keras.Sequential(
        [
            keras.layers.RandomFlip("horizontal"),
            keras.layers.RandomRotation(0.08),
            keras.layers.RandomZoom(0.1),
            keras.layers.RandomContrast(0.1),
        ]
    )
    base = keras.applications.MobileNetV2(
        input_shape=(224, 224, 3), include_top=False, weights="imagenet"
    )
    base.trainable = False

    inputs = keras.Input(shape=(224, 224, 3))
    x = augmentation(inputs)
    x = keras.applications.mobilenet_v2.preprocess_input(x)
    x = base(x, training=False)
    x = keras.layers.GlobalAveragePooling2D()(x)
    x = keras.layers.Dropout(0.25)(x)
    outputs = keras.layers.Dense(len(class_names), activation="softmax")(x)
    model = keras.Model(inputs, outputs)
    model.compile(
        optimizer=keras.optimizers.Adam(learning_rate=1e-3),
        loss="sparse_categorical_crossentropy",
        metrics=["accuracy"],
    )

    callbacks = [
        keras.callbacks.EarlyStopping(patience=3, restore_best_weights=True),
        keras.callbacks.ReduceLROnPlateau(patience=2, factor=0.3),
    ]
    model.fit(train_data, validation_data=validation_data, epochs=args.epochs, callbacks=callbacks)

    args.output.mkdir(parents=True, exist_ok=True)
    model.save(args.output / "plant_disease.keras")
    (args.output / "labels.json").write_text(json.dumps(class_names, indent=2), encoding="utf-8")
    loss, accuracy = model.evaluate(validation_data)
    print(f"Saved model. Validation accuracy: {accuracy:.3f}; loss: {loss:.3f}")


if __name__ == "__main__":
    main()
