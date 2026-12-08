require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const Hub = require('./models/Hub');
const Customer = require('./models/Customer');

const seedData = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB for seeding...');

    // Seed Hubs (at least 3 hubs, one with isOperational: false)
    const hubCount = await Hub.countDocuments();
    if (hubCount === 0) {
      await Hub.insertMany([
        {
          name: 'Ahmedabad Central Hub',
          city: 'Ahmedabad',
          pincode: '380001',
          isOperational: true,
        },
        {
          name: 'Vadodara Express Hub',
          city: 'Vadodara',
          pincode: '390001',
          isOperational: true,
        },
        {
          name: 'Surat South Hub',
          city: 'Surat',
          pincode: '395001',
          isOperational: false,
        },
        {
          name: 'Rajkot Regional Hub',
          city: 'Rajkot',
          pincode: '360001',
          isOperational: true,
        },
      ]);
      console.log('Seeded 4 hubs (including 1 non-operational hub).');
    } else {
      console.log(`Hubs already exist (${hubCount}), skipping hub seed.`);
    }

    // Seed an Agent account directly in MongoDB (role: 'agent')
    const agentEmail = 'agent@swiftparcel.in';
    const existingAgent = await Customer.findOne({ email: agentEmail });
    if (!existingAgent) {
      const hashedPassword = await bcrypt.hash('agent123', 10);
      await Customer.create({
        name: 'SwiftParcel Agent',
        email: agentEmail,
        password: hashedPassword,
        phone: '9876543210',
        role: 'agent',
      });
      console.log('Seeded agent account: agent@swiftparcel.in / agent123');
    } else {
      console.log('Agent account already exists.');
    }

    // Seed a sample Customer account
    const customerEmail = 'customer@swiftparcel.in';
    const existingCustomer = await Customer.findOne({ email: customerEmail });
    if (!existingCustomer) {
      const hashedPassword = await bcrypt.hash('cust123', 10);
      await Customer.create({
        name: 'Aarav Patel',
        email: customerEmail,
        password: hashedPassword,
        phone: '9898989898',
        role: 'customer',
      });
      console.log('Seeded customer account: customer@swiftparcel.in / cust123');
    } else {
      console.log('Customer account already exists.');
    }

    console.log('Seeding completed successfully.');
    process.exit(0);
  } catch (err) {
    console.error('Seeding failed:', err.message);
    process.exit(1);
  }
};

seedData();
