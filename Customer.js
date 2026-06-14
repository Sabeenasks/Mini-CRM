const mongoose = require("mongoose");

const customerSchema =
  new mongoose.Schema(
    {
      name: String,
      city: String,
      spend: Number,
      lastOrderDays: Number,
      channel: String,
      orders: Number,
      tag: String
    },
    {
      timestamps: true
    }
  );

module.exports =
  mongoose.model(
    "Customer",
    customerSchema
  );