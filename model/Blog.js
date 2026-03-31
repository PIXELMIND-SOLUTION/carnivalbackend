const mongoose = require('mongoose');

const blogSchema = new mongoose.Schema({
  slug: {
    type: String,
    
  },
  title: {
    type: String,
  },
  author: {
    type: String,
  },
  date: {
    type: String,
  },
  excerpt: {
    type: String,
  },
  content: {
    type: String,
  },
  featuredImage: {
    type: String,
  },
  status: {
    type: String,
    enum: ['draft', 'published'],
    default: 'published'
  },
  metaTitle: {
    type: String,
    trim: true
  },
  metaDescription: {
    type: String,
    trim: true
  },
  tags: [{
    type: String,
    trim: true
  }],
  type: {
  type: String,
},
  readTime: {
    type: String,
    default: '5 min read'
  },
  views: {
    type: Number,
    default: 0
  }
}, {
  timestamps: true
});

// Index for better search performance
blogSchema.index({ slug: 1 });
blogSchema.index({ status: 1, createdAt: -1 });

module.exports = mongoose.model('Blog', blogSchema);