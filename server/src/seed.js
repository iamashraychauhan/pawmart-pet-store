import 'dotenv/config';
import mongoose from 'mongoose';
import { connectDB } from './config/db.js';
import Product from './models/Product.js';
import User from './models/User.js';
import Order from './models/Order.js';

// Photos from Unsplash (free to use). Change any of them from the admin panel.
const u = (id) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=700&q=80`;
const IMAGES = [
  '1714068691210-073dc52c6c1d', '1764249453874-46864677b10e', '1568640347023-a616a30bc3bd',
  '1627323721367-94128c3fa0f7', '1535294435445-d7249524ef2e', '1518020382113-a7e8fc38eac9',
  '1757400118231-d1fd5cf83537', '1781336541742-497caa97663f', '1537151625747-768eb6cf92b2',
  '1616668983570-a971956d8928', '1573865526739-10659fec78a5', '1574144611937-0df059b5ef3e',
  '1596854407944-bf87f6fdd49e', '1495360010541-f48722b34f7d', '1514888286974-6c03e2ca1dba',
  '1592194996308-7b43878e84a6', '1552728089-57bdde30beb3', '1555169062-013468b47731',
  '1452570053594-1b985d6ea890', '1522069169874-c58ec4b76be5', '1535591273668-578e31182c4f',
  '1524704654690-b56c05c78a00', '1612267168669-679c961c5b31', '1588331086909-9861b6e15a30',
  '1676918555382-fcd06a483e25',
];
const products = [
  ['Royal Chicken & Rice Adult Dog Food 3kg', 'Dog', 'Food', 'Pedigree', 1299, 1499, 40, true,
    'Complete and balanced nutrition for adult dogs with real chicken as the first ingredient, brown rice for steady energy and omega fatty acids for a shiny coat.'],
  ['Puppy Starter Lamb Kibble 1.2kg', 'Dog', 'Food', 'Drools', 649, 749, 35, false,
    'Small, easy-to-chew kibble made for growing puppies, with DHA for brain development and calcium for strong bones.'],
  ['Chewy Dental Sticks (28 pack)', 'Dog', 'Treats', 'Dentastix', 399, 450, 80, true,
    'Daily dental chews with a unique X-shape that helps reduce tartar build-up and freshens breath.'],
  ['Rope Tug Toy – Extra Strong', 'Dog', 'Toys', 'The Barking Lounge', 249, 349, 60, false,
    'Braided cotton rope that is great for tug-of-war and fetch, and helps clean teeth while your dog plays.'],
  ['Squeaky Rubber Bone', 'Dog', 'Toys', 'Kong', 499, 599, 3, false,
    'Durable natural-rubber bone with a squeaker inside. Bouncy, floats in water and is dishwasher safe.'],
  ['Adjustable Nylon Harness – Medium', 'Dog', 'Accessories', 'Heads Up For Tails', 899, 1199, 25, true,
    'No-pull padded harness with reflective strips for night walks and quick-release buckles.'],
  ['Orthopedic Memory Foam Dog Bed – Large', 'Dog', 'Beds & Housing', 'The Barking Lounge', 2999, 3999, 10, true,
    'Supportive memory foam relieves joint pressure. Removable, machine-washable cover with non-slip base.'],
  ['Oatmeal & Aloe Dog Shampoo 500ml', 'Dog', 'Grooming', 'Wahl', 449, 525, 45, false,
    'Gentle, soap-free shampoo that soothes itchy skin and leaves a fresh coconut-lime scent.'],
  ['Tick & Flea Spot-On (3 doses)', 'Dog', 'Health', 'Frontline', 799, 899, 30, false,
    'Fast-acting monthly treatment that kills fleas and ticks. For dogs 10–20kg.'],

  ['Ocean Fish Adult Cat Food 1.2kg', 'Cat', 'Food', 'Whiskas', 549, 620, 50, true,
    'Crunchy pockets with a soft centre, packed with protein, vitamins and taurine for healthy eyes and heart.'],
  ['Tuna Gravy Pouches (12 x 85g)', 'Cat', 'Food', 'Sheba', 599, 660, 40, false,
    'Tender tuna chunks in gravy. Helps with hydration and is loved by picky eaters.'],
  ['Catnip Mouse Toys (Set of 3)', 'Cat', 'Toys', 'The Barking Lounge', 199, 299, 70, false,
    'Plush mice filled with organic catnip to encourage hunting play and exercise.'],
  ['Feather Wand Teaser', 'Cat', 'Toys', 'Petstages', 299, 349, 55, true,
    'Interactive wand with feathers and a bell. Great for bonding and burning off indoor energy.'],
  ['Cat Scratching Post Tower 90cm', 'Cat', 'Beds & Housing', 'The Barking Lounge', 2499, 3299, 8, true,
    'Three-level sisal scratching tower with a cosy cubby and a top perch for lounging.'],
  ['Clumping Bentonite Cat Litter 10kg', 'Cat', 'Accessories', 'Kitty Pride', 899, 999, 20, false,
    'Low-dust, fast-clumping litter with strong odour control. Lasts up to 4 weeks for one cat.'],
  ['Deshedding Brush', 'Cat', 'Grooming', 'Furminator', 649, 799, 4, false,
    'Removes loose undercoat hair and reduces hairballs. Suitable for cats and small dogs.'],

  ['Premium Seed Mix for Parrots 1kg', 'Bird', 'Food', 'Vitapol', 349, 399, 40, false,
    'Balanced mix of sunflower seeds, millet, dried fruit and nuts for medium and large parrots.'],
  ['Wooden Swing & Ladder Set', 'Bird', 'Toys', 'The Barking Lounge', 299, 399, 30, false,
    'Natural wood swing and ladder for budgies, cockatiels and lovebirds. Keeps birds active and entertained.'],
  ['Large Bird Cage with Stand', 'Bird', 'Beds & Housing', 'The Barking Lounge', 3499, 4299, 6, true,
    'Spacious powder-coated cage with feeders, perches and a removable tray for easy cleaning.'],

  ['Tropical Fish Flakes 100g', 'Fish', 'Food', 'TetraMin', 299, 340, 60, false,
    'Nutritionally complete flakes for all tropical fish, with clean-water formula.'],
  ['Aquarium Starter Kit 40L', 'Fish', 'Beds & Housing', 'The Barking Lounge', 4999, 5999, 5, true,
    'Glass tank with LED lid, filter and heater. Everything you need to start a community aquarium.'],
  ['Water Conditioner 250ml', 'Fish', 'Health', 'API', 349, 399, 35, false,
    'Removes chlorine and chloramine instantly, making tap water safe for fish.'],

  ['Timothy Hay for Rabbits 1kg', 'Small Pet', 'Food', 'Oxbow', 699, 799, 25, false,
    'High-fibre hay that supports healthy digestion and wears down growing teeth.'],
  ['Hamster Exercise Wheel 20cm', 'Small Pet', 'Toys', 'The Barking Lounge', 399, 499, 18, false,
    'Silent spinner wheel with a solid running surface that is safe for little feet.'],
  ['Small Animal Hideout Hut', 'Small Pet', 'Beds & Housing', 'The Barking Lounge', 349, 449, 2, false,
    'Chewable natural willow hut for hamsters, guinea pigs and rabbits to rest and hide.'],
];

async function seed() {
  await connectDB();
  await Promise.all([Product.deleteMany(), Order.deleteMany()]);

  const docs = products.map(([name, petType, category, brand, price, mrp, stock, featured, description], i) => ({
    name, petType, category, brand, price, mrp, stock, featured, description,
    image: u(IMAGES[i]),
    slug: name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') + '-' + i,
    rating: [4.5, 4.2, 4.8, 3.9, 4.6][i % 5],
    numReviews: [12, 34, 8, 21, 56][i % 5],
  }));
  await Product.insertMany(docs);

  const email = process.env.ADMIN_EMAIL || 'admin@The Barking Lounge.com';
  const password = process.env.ADMIN_PASSWORD || 'admin123';
  await User.deleteOne({ email });
  await User.create({ name: 'Store Admin', email, password, isAdmin: true });

  console.log(`Seeded ${docs.length} products. Admin login: ${email} / ${password}`);
  await mongoose.disconnect();
}

seed().catch((e) => {
  console.error(e);
  process.exit(1);
});
