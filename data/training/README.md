# Training Pipeline Scaffold

This folder starts the path from the Kaggle WLASL metadata to a real classifier.

## Files

- `wlasl-training-manifest.json`
  - generated from `WLASL_v0.3.json`
  - keeps the video URLs, timing offsets, splits, and bounding boxes for a smaller supported set of glosses
- `landmark-samples.example.json`
  - example schema for labeled hand-landmark samples
  - replace with a real `landmark-samples.json` file to train a centroid model

## Current pipeline

1. `npm run inspect:data`
   - inspects the downloaded WLASL JSON
2. `npm run build:manifest`
   - extracts a smaller training manifest from the WLASL metadata
3. collect hand landmarks externally or through a future in-app capture flow
4. save them as `data/training/landmark-samples.json`
5. `npm run train:model`
   - trains a centroid classifier and writes `public/models/signbridge-centroid-model.json`

## Why this exists

The Kaggle JSON is metadata, not a model. This scaffold turns it into something operational:

- metadata manifest
- normalized landmark feature vectors
- trainable classifier artifact
