const User = require("../models/User");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

exports.register = async (
  req,
  res
) => {

  try {

    const {
      brand,
      email,
      password
    } = req.body;

    const hashed =
      await bcrypt.hash(
        password,
        10
      );

    const user =
      await User.create({
        brand,
        email,
        password: hashed
      });

    res.status(201).json(user);

  } catch (error) {

    res.status(500).json({
      message: error.message
    });

  }

};

exports.login = async (
  req,
  res
) => {

  try {

    const {
      email,
      password
    } = req.body;

    const user =
      await User.findOne({
        email
      });

    if (!user) {
      return res.status(401).json({
        message: "Invalid Email"
      });
    }

    const valid =
      await bcrypt.compare(
        password,
        user.password
      );

    if (!valid) {
      return res.status(401).json({
        message: "Invalid Password"
      });
    }

    const token =
      jwt.sign(
        {
          id: user._id
        },
        process.env.JWT_SECRET
      );

    res.json({
      token,
      brand: user.brand,
      email: user.email
    });

  } catch (error) {

    res.status(500).json({
      message: error.message
    });

  }

};