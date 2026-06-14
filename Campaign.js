const mongoose = require("mongoose");

const campaignSchema =
  new mongoose.Schema(
    {
      title: String,
      audience: Number,
      status: String
    },
    {
      timestamps: true
    }
  );

module.exports =
  mongoose.model(
    "Campaign",
    campaignSchema
  );