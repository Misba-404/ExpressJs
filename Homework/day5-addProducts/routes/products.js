var express = require("express");
var router = express.Router();

router.get("/", (req, res) => {
  res.send("product routes");
});

// GET: Create Product
const Product = require("../models/productsModel");
router.get("/create_product", (req, res) => {
  res.render("./product/create", { error: null });
});

// POST: Create Product
router.post("/create_product", (req, res) => {
  const { name, description, price } = req.body;
  const product = new Product({
    name,
    description,
    price,
  });
  const validationError = product.validateSync();
  if (validationError) {
    res.render("./product/create", { error: validationError.errors });
  } else {
    product
      .save()
      .then(() => {
        res.redirect("/products");
      })
      .catch((error) => {
        console.error(error);
      });
  }
});

// GET:Read
router.get("/retrieve_product", (req, res) => {
  Product.find()
    .then((data) => {
      res.render("./product/retrieve", { data: data });
    })
    .catch((error) => {
      console.error(error);
    });
});


module.exports = router;
