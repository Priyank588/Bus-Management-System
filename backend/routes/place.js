const express = require("express");
const router = express.Router();
const placeController = require("../controllers/placeController");
const { auth, isAdmin } = require("../middlewares/auth");

router.get("/search", auth, placeController.searchPlaces);
router.get("/", auth, placeController.getAllPlaces);
router.post("/", auth, isAdmin, placeController.createPlace);
router.put("/:id", auth, isAdmin, placeController.updatePlace);
router.post("/import-json", auth, isAdmin, placeController.importFromJson);
router.post("/collect-from-routes", auth, isAdmin, placeController.collectFromRoutes);
router.post("/sync-routes", auth, isAdmin, placeController.syncRoutesFromPlaces);

module.exports = router;
