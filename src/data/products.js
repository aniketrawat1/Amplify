const products = [
  {
    id: 1,
    title: "Wireless Headphones",
    price: 1999,
    category: "Audio",
    finish: "Slate blue",
    image: "/images/headphone.png",
    description:
      "Soft over-ear cushions and a mesh headband for long listening sessions, from the morning commute to the last track.",
  },
  {
    id: 2,
    title: "Smart Watch",
    price: 2999,
    category: "Wearables",
    finish: "Carbon black",
    image: "/images/watch.webp",
    description:
      "A sculpted black case, a soft strap and a simple dial with a gold second hand. A striking companion for everyday wear.",
  },
  {
    id: 3,
    title: "Bluetooth Speaker",
    price: 1499,
    category: "Audio",
    finish: "Black & brass",
    image: "/images/speaker.webp",
    description:
      "A compact wireless speaker with a woven grille, brass accents and tactile controls for a desk or bookshelf.",
  },
];

const rupees = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});
export const money = (value) => rupees.format(value);
export default products;
