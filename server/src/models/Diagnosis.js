import mongoose from 'mongoose';

const recommendationSchema = new mongoose.Schema(
  {
    category: String,
    level: String,
    title: String,
    titleHi: String,
    message: String,
    messageHi: String,
    reason: String,
  },
  { _id: false },
);

const diagnosisSchema = new mongoose.Schema(
  {
    farmerName: { type: String, trim: true, maxlength: 80, default: 'Guest Farmer' },
    crop: { type: String, default: 'Tomato' },
    imageName: String,
    prediction: { type: String, required: true },
    confidence: { type: Number, required: true },
    modelMode: String,
    nutrientIssue: String,
    nutrientConfidence: Number,
    visualEvidence: mongoose.Schema.Types.Mixed,
    probabilities: { type: Map, of: Number },
    farmerAnswers: mongoose.Schema.Types.Mixed,
    weather: mongoose.Schema.Types.Mixed,
    recommendations: [recommendationSchema],
  },
  { timestamps: true },
);

export const Diagnosis = mongoose.model('Diagnosis', diagnosisSchema);
