const mongoose = require('mongoose');

const LoanSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },

    applicantName: {
      type: String,
      required: [true, 'Applicant name is required'],
      trim: true
    },

    applicantEmail: {
      type: String,
      trim: true,
      lowercase: true,
      default: null
    },

    applicantPhone: {
      type: String,
      trim: true,
      default: null
    },

    amount: {
      type: Number,
      required: [true, 'Loan amount is required'],
      min: [1000, 'Minimum loan amount is 1000']
    },

    monthlyIncome: {
      type: Number,
      required: [true, 'Monthly income is required'],
      min: [0, 'Income cannot be negative']
    },

    existingDebt: {
      type: Number,
      default: 0,
      min: [0, 'Debt cannot be negative']
    },

    creditScore: {
      type: Number,
      min: 300,
      max: 900,
      default: null
    },

    employmentType: {
      type: String,
      trim: true,
      default: null
    },

    employerName: {
      type: String,
      trim: true,
      default: null
    },

    workExperience: {
      type: Number,
      min: 0,
      default: null
    },

    loanTenure: {
      type: Number,
      min: 1,
      default: null
    },

    purpose: {
      type: String,
      required: [true, 'Loan purpose is required'],
      enum: ['home', 'education', 'business', 'medical', 'personal', 'vehicle', 'other']
    },

    // AI Risk Engine Output
    riskScore: {
      type: Number,
      min: 0,
      max: 100,
      default: null
    },

    riskLevel: {
      type: String,
      enum: ['low', 'medium', 'high', null],
      default: null
    },

    approvalProbability: {
      type: Number,
      min: 0,
      max: 100,
      default: null
    },

    aiDecision: {
      type: mongoose.Schema.Types.Mixed,
      default: null
    },

    aiReason: {
      type: String,
      default: null
    },

  

    // Admin Decision
    status: {
      type: String,
      enum: ['pending', 'under_review', 'approved', 'rejected'],
      default: 'pending'
    },

    adminNote: {
      type: String,
      default: null
    },

    reviewedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null
    },

    reviewedAt: {
      type: Date,
      default: null
    }
  },
  { timestamps: true }
);

LoanSchema.index({ user: 1 });
LoanSchema.index({ status: 1 });
LoanSchema.index({ createdAt: -1 });

module.exports = mongoose.models.Loan || mongoose.model('Loan', LoanSchema);
