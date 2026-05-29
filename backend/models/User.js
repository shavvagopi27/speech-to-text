const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const crypto = require('crypto');

const UserSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      maxlength: [60, 'Name cannot exceed 60 characters'],
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Invalid email format'],
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [6, 'Password must be at least 6 characters'],
      select: false, // Never return password in queries
    },
    avatar: {
      type: String,
      default: null,
    },
    subscription: {
      type: String,
      enum: ['free', 'pro', 'enterprise'],
      default: 'free',
    },
    // Billing
    stripeCustomerId: { type: String, default: null },
    subscriptionEndsAt: { type: Date, default: null },

    // Monthly usage tracking
    usageMinutes: { type: Number, default: 0 },
    usageResetAt: { type: Date, default: () => new Date() },

    // Password reset
    resetPasswordToken: { type: String, select: false },
    resetPasswordExpires: { type: Date, select: false },

    // Email verification
    isVerified: { type: Boolean, default: false },
    verificationToken: { type: String, select: false },

    lastLoginAt: { type: Date, default: null },
    googleId: { type: String, default: null },
  },
  {
    timestamps: true, // adds createdAt and updatedAt
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// ── Hash password before save ────────────────────────────────────────────────
UserSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(12);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// ── Compare password ─────────────────────────────────────────────────────────
UserSchema.methods.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

// ── Generate password reset token ────────────────────────────────────────────
UserSchema.methods.createPasswordResetToken = function () {
  const token = crypto.randomBytes(32).toString('hex');
  this.resetPasswordToken = crypto.createHash('sha256').update(token).digest('hex');
  this.resetPasswordExpires = Date.now() + 15 * 60 * 1000; // 15 minutes
  return token; // return unhashed to send in email
};

// ── Monthly usage limit check ────────────────────────────────────────────────
UserSchema.methods.getUsageLimit = function () {
  const limits = { free: 30, pro: 600, enterprise: Infinity };
  return limits[this.subscription] || 30;
};

UserSchema.methods.hasUsageLeft = function () {
  // Reset usage counter if new month
  const now = new Date();
  const resetDate = new Date(this.usageResetAt);
  if (now.getMonth() !== resetDate.getMonth() || now.getFullYear() !== resetDate.getFullYear()) {
    this.usageMinutes = 0;
    this.usageResetAt = now;
  }
  return this.usageMinutes < this.getUsageLimit();
};

// ── Virtual: initials ─────────────────────────────────────────────────────────
UserSchema.virtual('initials').get(function () {
  return this.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
});

// ── Index ─────────────────────────────────────────────────────────────────────
UserSchema.index({ email: 1 });
UserSchema.index({ googleId: 1 }, { sparse: true });

module.exports = mongoose.model('User', UserSchema);
