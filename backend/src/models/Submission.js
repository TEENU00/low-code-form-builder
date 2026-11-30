const mongoose = require('mongoose');

const { Schema } = mongoose;

const STATUSES = ['Draft', 'Submitted', 'Approved'];

const SubmissionSchema = new Schema(
  {
    formId: { type: Schema.Types.ObjectId, ref: 'FormSchema', required: true, index: true },
    data: { type: Schema.Types.Mixed, default: {} },
    status: { type: String, enum: STATUSES, default: 'Draft' },
    statusHistory: [
      {
        from: { type: String, enum: STATUSES },
        to: { type: String, enum: STATUSES, required: true },
        at: { type: Date, default: Date.now },
      },
    ],
  },
  { timestamps: true }
);

SubmissionSchema.statics.STATUSES = STATUSES;

module.exports = mongoose.model('Submission', SubmissionSchema);
