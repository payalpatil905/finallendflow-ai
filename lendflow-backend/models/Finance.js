const mongoose = require('mongoose');

const FinanceSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },

    type: {
      type: String,
      enum: ['income', 'expense'],
      required: [true, 'Type must be income or expense']
    },

    amount: {
      type: Number,
      required: [true, 'Amount is required'],
      min: [1, 'Amount must be greater than 0']
    },

    category: {
      type: String,
      required: [true, 'Category is required'],
      enum: [
        // Income categories
        'salary', 'freelance', 'business', 'investment', 'other_income',
        // Expense categories
        'food', 'rent', 'travel', 'shopping', 'medical',
        'utilities', 'education', 'entertainment', 'other_expense'
      ]
    },

    description: {
      type: String,
      trim: true,
      default: null
    },

    date: {
      type: Date,
      default: Date.now
    },

    month: {
      type: Number,  // 1-12
      required: true
    },

    year: {
      type: Number,
      required: true
    }
  },
  { timestamps: true }
);

// Index for fast monthly queries
FinanceSchema.index({ user: 1, month: 1, year: 1 });
FinanceSchema.index({ user: 1, type: 1 });

module.exports = mongoose.model('Finance', FinanceSchema);