const mongoose = require('mongoose');

const auditLogSchema = new mongoose.Schema(
  {
    projectId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Project',
      required: true,
      index: true
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true
    },
    modelId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'FinancialModel'
    },
    action: {
      type: String,
      enum: ['create', 'update', 'recalculate', 'approve', 'export', 'revert', 'delete'],
      required: true
    },
    field: {
      type: String
    },
    oldValue: {
      type: mongoose.Schema.Types.Mixed
    },
    newValue: {
      type: mongoose.Schema.Types.Mixed
    },
    source: {
      type: String,
      default: 'user_action'
    },
    timestamp: {
      type: Date,
      default: Date.now,
      index: true
    }
  },
  {
    timestamps: true
  }
);

auditLogSchema.index({ projectId: 1, timestamp: -1 });

const AuditLog = mongoose.model('AuditLog', auditLogSchema);
module.exports = AuditLog;
