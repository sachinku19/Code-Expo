const express = require("express");
const router = express.Router();
const auth_protect = require("../middleware/authMiddleware");
const { getIceServers } = require("../controllers/callController");

router.get("/ice-servers", auth_protect, getIceServers);

module.exports = router;
