import dotenv from 'dotenv';
import connectDB from './config/db.js';
import { Product } from './models/Product.model.js';

dotenv.config();

const img = (id) => [{ url: `https://images.unsplash.com/${id}?auto=format&fit=crop&w=800&q=80` }];
const g = (name, category, brand, price, mrp, stock, tag, desc, photo) => ({
  name, description: desc, category, brand, price, compareAtPrice: mrp,
  costPrice: Math.round(price * 0.78), images: img(photo), stock, isPublished: true, rfidTags: [tag],
});

const sampleProducts = [
  g('Fresh Bananas (1 dozen)', 'Fruits & Veg', 'Farm Fresh', 60, 72, 80, 'TAG-BANANA-001', 'Ripe, naturally sweet bananas, sourced daily from local farms.', 'photo-1571771894821-ce9b6c11b08e'),
  g('Red Apples (1 kg)', 'Fruits & Veg', 'Kashmir Orchards', 180, 220, 60, 'TAG-APPLE-002', 'Crisp, juicy red apples picked at peak freshness.', 'photo-1560806887-1e4cd0b6cbd6'),
  g('Full Cream Milk (1 L)', 'Dairy', 'Nandini', 68, 72, 120, 'TAG-MILK-003', 'Pasteurised full cream milk, rich and fresh.', 'photo-1563636619-e9143da7973b'),
  g('Farm Eggs (12 pack)', 'Dairy', 'Happy Hens', 96, 110, 90, 'TAG-EGGS-004', 'Protein-rich farm eggs, packed fresh.', 'photo-1582722872445-44dc5f7e3c8f'),
  g('Whole Wheat Bread', 'Bakery', 'Daily Bake', 45, 50, 70, 'TAG-BREAD-005', 'Soft, freshly baked whole wheat loaf.', 'photo-1509440159596-0249088772ff'),
  g('Basmati Rice (5 kg)', 'Staples', 'India Gate', 620, 720, 40, 'TAG-RICE-006', 'Long-grain aged basmati rice with a rich aroma.', 'photo-1586201375761-83865001e31c'),
  g('Toor Dal (1 kg)', 'Staples', 'Tata Sampann', 165, 190, 55, 'TAG-DAL-007', 'Unpolished, protein-rich toor dal.', 'photo-1515543904379-3d757afe72e4'),
  g('Orange Juice (1 L)', 'Beverages', 'Real', 120, 140, 65, 'TAG-JUICE-008', 'Refreshing 100% orange juice, no added sugar.', 'photo-1600271886742-f049cd451bba'),
];

const seedDB = async () => {
  try {
    await connectDB();
    await Product.deleteMany({});
    const created = await Product.insertMany(sampleProducts);
    console.log(`Seeded ${created.length} grocery products with RFID tags into MongoDB.`);
    process.exit(0);
  } catch (error) {
    console.error('Seeding error:', error);
    process.exit(1);
  }
};

seedDB();
