import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    username: { type: String, required: true, unique: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    avatar: {
      type: String,
      default: 'https://i.pinimg.com/originals/47/ba/71/47ba71f457434319819ac4a7cbd9988e.jpg',
    },
    status: {
      type: String,
      enum: ['Active', 'Restricted'],
      default: 'Active',
    },
    isRestricted: {
      type: Boolean,
      default: false,
    },
    isAdmin: { type: Boolean, default: false },
    savedProperties: {
      type: Array,
      default: [],
    },
    comparedProperties: {
      type: Array,
      default: [],
    },
    searches: [
      {
        query: String,
        createdAt: { type: Date, default: Date.now },
      },
    ],
  },
  { timestamps: true }
);

const User = mongoose.model('User', userSchema);
export default User;