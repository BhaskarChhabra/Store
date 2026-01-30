import mongoose from 'mongoose';

const logSchema = new mongoose.Schema({
  // Action type for icons and colors
  type: { 
    type: String, 
    enum: ['SALE', 'RESERVE', 'STOCK', 'CUSTOMER', 'ALERT', 'UDHAAR'], 
    required: true 
  },
  
  // The actual activity message
  msg: { type: String, required: true },
  
  // JSON metadata to store IDs or extra info (e.g., { productId: '...', amount: 500 })
  metadata: { type: Object, default: {} },

  // Optional: Direct link to product for faster image fetching
  productRef: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' }

}, { 
  // ✅ CRITICAL: This auto-generates 'createdAt' and 'updatedAt'
  // Controller ka .getTime() ab isi field ko use karega
  timestamps: true 
});

// Indexing for faster live streaming
logSchema.index({ createdAt: -1 });

const Log = mongoose.model('Log', logSchema);
export default Log;