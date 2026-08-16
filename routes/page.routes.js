const express = require("express");
const router = express.Router();
const { User } = require("../models");

// guard kecil khusus buat halaman (bukan API), redirect biasa bukan JSON 401
function redirectIfLoggedIn(req, res, next) {
  if (req.session && req.session.userId) {
    return res.redirect("/dashboard");
  }
  next();
}

function redirectIfNotLoggedIn(req, res, next) {
  if (!req.session || !req.session.userId) {
    return res.redirect("/login");
  }
  next();
}

router.get("/", (req, res) => {
  res.redirect(req.session && req.session.userId ? "/dashboard" : "/login");
});

router.get("/login", redirectIfLoggedIn, (req, res) => {
  res.render("login", { title: "Masuk" });
});

router.get("/register", redirectIfLoggedIn, (req, res) => {
  res.render("register", { title: "Daftar" });
});

router.get("/dashboard", redirectIfNotLoggedIn, async (req, res) => {
  const user = await User.findByPk(req.session.userId, {
    attributes: ["id", "username"],
  });
  res.render("dashboard", {
    title: "Dashboard",
    username: user ? user.username : "",
  });
});

module.exports = router;
