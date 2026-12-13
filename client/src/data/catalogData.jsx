
export const products = [
  {
    id: 1,
    name: "Elegant Embroidered Suit",
    category: "Women",
    type: "Unstitched",
    price: 5990,
    oldPrice: 6990,
    image: "/images/product-1.jpg",
    description: "A beautifully designed outfit with elegant detailing, perfect for special occasions.",
    sizes: ["Unstitched", "Small", "Medium", "Large"],
    colors: ["Ivory", "Beige"],
    isNew: true
  },
  {
    id: 2,
    name: "Classic Summer Kurta",
    category: "Women",
    type: "Ready to Wear",
    price: 3990,
    oldPrice: 0,
    image: "/images/product-2.jpg",
    description: "A comfortable and stylish summer kurta for everyday elegance.",
    sizes: ["S", "M", "L", "XL"],
    colors: ["White", "Pink"],
    isNew: true
  },
  {
    id: 3,
    name: "Premium Men's Kurta",
    category: "Men",
    type: "Ready to Wear",
    price: 4490,
    oldPrice: 4990,
    image: "/images/product-3.jpg",
    description: "A timeless men's kurta crafted for a refined traditional look.",
    sizes: ["S", "M", "L", "XL"],
    colors: ["Black", "White"],
    isNew: false
  },
  {
    id: 4,
    name: "Kids Festive Outfit",
    category: "Kids",
    type: "Ready to Wear",
    price: 2990,
    oldPrice: 0,
    image: "/images/product-4.jpg",
    description: "A charming festive outfit designed for comfort and style.",
    sizes: ["2-3Y", "4-5Y", "6-7Y"],
    colors: ["Cream", "Pink"],
    isNew: true
  }
];

export const getProductById = (id) => {
  return products.find((product) => product.id === Number(id));
};
