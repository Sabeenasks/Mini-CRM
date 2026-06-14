const Campaign =
  require("../models/Campaign");

exports.getCampaigns =
  async (req, res) => {

    const campaigns =
      await Campaign.find();

    res.json(campaigns);

};

exports.createCampaign =
  async (req, res) => {

    const campaign =
      await Campaign.create(
        req.body
      );

    res.status(201).json(
      campaign
    );

};