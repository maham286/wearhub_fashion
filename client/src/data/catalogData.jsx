// WEARHUB FASHION - PRODUCT CATALOG

const createProduct = (
  id,
  name,
  category,
  type,
  price,
  oldPrice,
  description,
  sizes,
  colors,
  isNew = false
) => ({
  id,
  name,
  category,
  type,
  price,
  oldPrice,
  description,
  sizes,
  colors,
  isNew,
  image: `/images/product-${id}.png`
});

export const products = [

  // EXISTING PRODUCTS

  createProduct(
    1, "Elegant Embroidered Suit",
    "Women", "Unstitched", 5990, 6990,
    "Premium embroidered suit for special occasions.",
    ["Unstitched"], ["Ivory", "Beige"], true
  ),

  createProduct(
    2, "Classic Summer Kurta",
    "Women", "Ready to Wear", 3990, 4490,
    "Lightweight and comfortable summer kurta.",
    ["S", "M", "L", "XL"], ["White", "Pink"], true
  ),

  createProduct(
    3, "Premium Men's Kurta",
    "Men", "Ready to Wear", 4490, 4990,
    "Classic men's kurta for traditional occasions.",
    ["S", "M", "L", "XL"], ["Black", "White"], true
  ),

  createProduct(
    4, "Kids Festive Outfit",
    "Kids", "Ready to Wear", 2990, 3490,
    "Beautiful festive outfit with soft fabric.",
    ["2-3Y", "4-5Y", "6-7Y"], ["Cream", "Pink"], true
  ),

  createProduct(
    5, "Premium Floral Lawn Suit",
    "Women", "Unstitched", 3490, 4490,
    "Stylish three-piece floral lawn suit.",
    ["Unstitched"], ["Pink", "Green"], true
  ),

  createProduct(
    6, "Men's Casual Cotton Shirt",
    "Men", "Ready to Wear", 2190, 2990,
    "Comfortable cotton shirt for everyday wear.",
    ["S", "M", "L", "XL"], ["Black", "Blue", "White"], true
  ),

  createProduct(
    7, "Traditional Kids Kurta",
    "Kids", "Ready to Wear", 1890, 2490,
    "Traditional kurta made with soft cotton.",
    ["2-3Y", "4-5Y", "6-7Y"], ["Beige", "White"], true
  ),

  createProduct(
    8, "Luxury Evening Maxi",
    "Women", "Ready to Wear", 6990, 8990,
    "Elegant embroidered maxi for formal events.",
    ["S", "M", "L", "XL"], ["Black", "Maroon"], true
  ),

  createProduct(
    9, "Royal Classic Waistcoat",
    "Men", "Ready to Wear", 3990, 4990,
    "Premium waistcoat with traditional styling.",
    ["S", "M", "L", "XL"], ["Beige", "Black"]
  ),

  createProduct(
    10, "Girls Floral Party Dress",
    "Kids", "Ready to Wear", 2790, 3490,
    "Beautiful floral dress for special celebrations.",
    ["2-3Y", "4-5Y", "6-7Y"], ["Pink", "Purple"]
  ),

  createProduct(
    11, "Luxury Leather Handbag",
    "Accessories", "Handbags", 3490, 4490,
    "Stylish handbag with spacious compartments.",
    ["Standard"], ["Brown", "Black"]
  ),

  createProduct(
    12, "Men's Classic Denim Jacket",
    "Men", "Ready to Wear", 4990, 5990,
    "Premium denim jacket for casual styling.",
    ["S", "M", "L", "XL"], ["Blue", "Black"]
  ),

  // MEN UNSTITCHED COLLECTION

  createProduct(
    13, "Premium Cotton Unstitched",
    "Men", "Unstitched", 3490, 4490,
    "Premium cotton fabric with a soft finish.",
    ["4.5 Meter"], ["White", "Cream", "Beige"], true
  ),

  createProduct(
    14, "Royal Wash and Wear",
    "Men", "Unstitched", 3990, 4990,
    "Luxury wash and wear fabric with an elegant finish.",
    ["4 Meter"], ["Black", "Navy Blue", "Grey"], true
  ),

  createProduct(
    15, "Classic White Cotton",
    "Men", "Unstitched", 2990, 3790,
    "Breathable cotton fabric for traditional wear.",
    ["4.5 Meter"], ["White", "Off White"]
  ),

  createProduct(
    16, "Luxury Boski Collection",
    "Men", "Unstitched", 6490, 7990,
    "Elegant Boski fabric for weddings and occasions.",
    ["4.5 Meter"], ["Cream", "Golden Beige"], true
  ),

  createProduct(
    17, "Premium Winter Khaddar",
    "Men", "Unstitched", 4490, 5490,
    "Warm and comfortable fabric for winter.",
    ["4.5 Meter"], ["Brown", "Charcoal", "Black"]
  ),

  createProduct(
    18, "Executive Black Collection",
    "Men", "Unstitched", 4290, 5290,
    "Premium black fabric for formal occasions.",
    ["4 Meter"], ["Jet Black"]
  ),

  createProduct(
    19, "Summer Linen Collection",
    "Men", "Unstitched", 3790, 4790,
    "Lightweight linen fabric for summer wear.",
    ["4.5 Meter"], ["Sky Blue", "Grey", "Beige"]
  ),

  createProduct(
    20, "Signature Egyptian Cotton",
    "Men", "Unstitched", 5490, 6990,
    "Premium Egyptian cotton with a soft finish.",
    ["4.5 Meter"], ["Olive Green", "Navy Blue", "White"]
  ),

  // WOMEN UNSTITCHED COLLECTION

  createProduct(
    21, "Luxury Embroidered Chiffon",
    "Women", "Unstitched", 7490, 8990,
    "Elegant three-piece chiffon suit with embroidery.",
    ["Unstitched"], ["Maroon", "Black", "Gold"], true
  ),

  createProduct(
    22, "Digital Printed Lawn Suit",
    "Women", "Unstitched", 3290, 4290,
    "Beautiful digital printed lawn with matching dupatta.",
    ["Unstitched"], ["Pink", "Blue", "Green"], true
  ),

  createProduct(
    23, "Premium Winter Khaddar Suit",
    "Women", "Unstitched", 4990, 5990,
    "Warm three-piece khaddar suit for winter.",
    ["Unstitched"], ["Brown", "Purple", "Maroon"]
  ),

  createProduct(
    24, "Royal Silk Collection",
    "Women", "Unstitched", 8490, 9990,
    "Luxurious silk fabric for formal occasions.",
    ["Unstitched"], ["Gold", "Black", "Emerald"], true
  ),

  // WOMEN READY TO WEAR

  createProduct(
    25, "Elegant Pret Collection",
    "Women", "Ready to Wear", 5490, 6490,
    "Beautiful stitched outfit with modern embroidery.",
    ["XS", "S", "M", "L", "XL"], ["Beige", "White"], true
  ),

  createProduct(
    26, "Casual Printed Kurti",
    "Women", "Ready to Wear", 2490, 3290,
    "Comfortable printed kurti for everyday wear.",
    ["XS", "S", "M", "L"], ["Pink", "Blue"]
  ),

  createProduct(
    27, "Luxury Formal Three Piece",
    "Women", "Ready to Wear", 8990, 10990,
    "Premium formal outfit for weddings and events.",
    ["S", "M", "L", "XL"], ["Maroon", "Gold"], true
  ),

  createProduct(
    28, "Classic Black Abaya",
    "Women", "Ready to Wear", 4990, 5990,
    "Elegant black abaya with a comfortable fit.",
    ["S", "M", "L", "XL"], ["Black", "Navy Blue"]
  ),

  // KIDS READY TO WEAR COLLECTION

  createProduct(
    29, "Boys Casual Denim Set",
    "Kids", "Ready to Wear", 2490, 3290,
    "Comfortable denim outfit for active children.",
    ["3-4Y", "5-6Y", "7-8Y"], ["Blue", "Black"], true
  ),

  createProduct(
    30, "Girls Princess Frock",
    "Kids", "Ready to Wear", 3490, 4490,
    "Beautiful princess-style frock for parties.",
    ["2-3Y", "4-5Y", "6-7Y"], ["Pink", "Purple"], true
  ),

  createProduct(
    31, "Boys Festive Waistcoat Set",
    "Kids", "Ready to Wear", 3990, 4990,
    "Traditional kurta and waistcoat combination.",
    ["4-5Y", "6-7Y", "8-9Y"], ["Cream", "Brown"]
  ),

  createProduct(
    32, "Girls Embroidered Eid Dress",
    "Kids", "Ready to Wear", 4290, 5490,
    "Elegant embroidered dress for festive celebrations.",
    ["3-4Y", "5-6Y", "7-8Y"], ["Green", "Pink"], true
  ),

  createProduct(
    33, "Kids Winter Hoodie",
    "Kids", "Ready to Wear", 1990, 2790,
    "Warm and comfortable hoodie for winter.",
    ["4-5Y", "6-7Y", "8-9Y"], ["Grey", "Blue", "Black"]
  ),

  createProduct(
    34, "Boys Cotton T-Shirt",
    "Kids", "Ready to Wear", 1290, 1790,
    "Soft cotton T-shirt for everyday activities.",
    ["3-4Y", "5-6Y", "7-8Y"], ["White", "Red", "Blue"]
  ),

  createProduct(
    35, "Girls Summer Lawn Suit",
    "Kids", "Ready to Wear", 2290, 2990,
    "Lightweight lawn outfit for summer.",
    ["3-4Y", "5-6Y", "7-8Y"], ["Yellow", "Pink"], true
  ),

  createProduct(
    36, "Kids Premium Nightwear",
    "Kids", "Ready to Wear", 1790, 2290,
    "Soft and comfortable nightwear set.",
    ["2-3Y", "4-5Y", "6-7Y"], ["Blue", "Pink"]
  ),

  createProduct(
    37, "Boys Classic Shalwar Kameez",
    "Kids", "Ready to Wear", 2990, 3790,
    "Traditional shalwar kameez for special occasions.",
    ["4-5Y", "6-7Y", "8-9Y"], ["White", "Black"], true
  ),

  // KIDS UNSTITCHED COLLECTION

  createProduct(
    38, "Kids Premium Cotton Suit",
    "Kids", "Unstitched", 1890, 2490,
    "Soft cotton fabric for comfortable kids wear.",
    ["2 Meter", "3 Meter"],
    ["White", "Cream", "Blue"], true
  ),

  createProduct(
    39, "Girls Printed Lawn Suit",
    "Kids", "Unstitched", 2290, 2990,
    "Beautiful floral printed lawn fabric for girls.",
    ["2 Meter", "3 Meter"],
    ["Pink", "Yellow", "Green"], true
  ),

  createProduct(
    40, "Boys Wash and Wear Suit",
    "Kids", "Unstitched", 2490, 3290,
    "Premium wash and wear fabric for boys.",
    ["2 Meter", "3 Meter"],
    ["Black", "Navy Blue", "Grey"], true
  ),

  createProduct(
    41, "Girls Embroidered Chiffon",
    "Kids", "Unstitched", 3490, 4490,
    "Elegant embroidered chiffon for festive occasions.",
    ["2 Meter", "3 Meter"],
    ["Pink", "Maroon", "Purple"], true
  ),

  createProduct(
    42, "Kids Winter Khaddar",
    "Kids", "Unstitched", 2790, 3490,
    "Warm and comfortable khaddar fabric for winter.",
    ["2 Meter", "3 Meter"],
    ["Brown", "Grey", "Green"]
  ),

  createProduct(
    43, "Girls Digital Printed Suit",
    "Kids", "Unstitched", 1990, 2690,
    "Colorful digital printed fabric for everyday wear.",
    ["2 Meter", "3 Meter"],
    ["Pink", "Blue", "Orange"], true
  ),

  createProduct(
    44, "Boys Luxury Boski Suit",
    "Kids", "Unstitched", 3290, 4290,
    "Premium Boski fabric for traditional festive outfits.",
    ["2 Meter", "3 Meter"],
    ["Cream", "White", "Beige"]
  ),

  createProduct(
    45, "Kids Summer Linen Suit",
    "Kids", "Unstitched", 2190, 2990,
    "Lightweight and breathable linen fabric for summer.",
    ["2 Meter", "3 Meter"],
    ["Sky Blue", "White", "Yellow"]
  )

];

// FIND PRODUCT BY ID

export const getProductById = (id) => {
  return products.find(
    (product) => product.id === Number(id)
  );
};
