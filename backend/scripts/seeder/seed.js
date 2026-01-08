
const mongoose = require('mongoose');
const { faker } = require('@faker-js/faker');
const bcrypt = require('bcryptjs');

// --- CONFIGURATION ---
const MONGO_URI = 'mongodb://localhost:27017/wms'; // User provided connection
const TENANT_ID = 'tenant-123';
const START_DATE = new Date();
START_DATE.setFullYear(START_DATE.getFullYear() - 1); // 1 year ago

// All services now point to the same DB
const DBS = {
    AUTH: MONGO_URI,
    INVENTORY: MONGO_URI,
    ORDERS: MONGO_URI,
    ADMIN: MONGO_URI,
    ANALYTICS: MONGO_URI,
    LABOR: MONGO_URI,
    INBOUND: MONGO_URI
};

// --- SCHEMAS (Simplified for Seeding) ---
// We define them inline to avoid importing from different service directories and dealing with path issues.

const userSchema = new mongoose.Schema({
    name: String,
    email: { type: String, unique: true },
    password: String,
    role: { type: String, enum: ['admin', 'manager', 'picker', 'packer'] },
    tenantId: String,
    createdAt: { type: Date, default: Date.now }
});

const tenantSchema = new mongoose.Schema({
    name: String,
    tenantId: { type: String, unique: true },
    settings: Object
});

const productSchema = new mongoose.Schema({
    name: String,
    sku: { type: String, unique: true },
    category: String,
    price: Number,
    costPrice: Number,
    quantity: {
        onHand: Number,
        allocated: Number,
        available: Number
    },
    location: String,
    tenantId: String,
    createdAt: Date
});

const orderSchema = new mongoose.Schema({
    orderNumber: { type: String, unique: true },
    customer: {
        name: String,
        email: String,
        address: String,
        city: String, // Added for analytics
        country: String
    },
    items: [{
        productId: String,
        sku: String,
        name: String,
        quantity: Number,
        price: Number
    }],
    status: { type: String, enum: ['PENDING', 'PROCESSING', 'SHIPPED', 'DELIVERED', 'CANCELLED'] },
    totalAmount: Number,
    tenantId: String,
    createdAt: Date,
    updatedAt: Date
});

const laborTaskSchema = new mongoose.Schema({
    type: { type: String, enum: ['PICKING', 'PUTAWAY', 'PACKING'] },
    status: { type: String, enum: ['PENDING', 'ASSIGNED', 'IN_PROGRESS', 'COMPLETED'] },
    assignedTo: String, // User ID
    relatedReference: String, // Order ID or PO ID
    tenantId: String,
    createdAt: Date,
    completedAt: Date
});

const metricSnapshotSchema = new mongoose.Schema({
    date: Date,
    type: { type: String, default: 'daily' },
    metrics: {
        totalOrders: Number,
        totalRevenue: Number,
        activeWorkers: Number,
        pendingTasks: Number,
        lowStockItems: Number
    },
    tenantId: String
});

const supplierSchema = new mongoose.Schema({
    name: String,
    email: String,
    phone: String,
    address: String,
    tenantId: String
});

const purchaseOrderSchema = new mongoose.Schema({
    poNumber: String,
    supplierId: mongoose.Schema.Types.ObjectId,
    status: String,
    items: Array,
    totalAmount: Number,
    tenantId: String,
    createdAt: Date,
    receivedAt: Date
});


// --- SEED LOGIC ---

async function seed() {
    console.log('🌱 Starting Seed Process...');

    // 1. Connect to All DBs
    const connAuth = await mongoose.createConnection(DBS.AUTH).asPromise();
    const connInventory = await mongoose.createConnection(DBS.INVENTORY).asPromise();
    const connOrders = await mongoose.createConnection(DBS.ORDERS).asPromise();
    const connAdmin = await mongoose.createConnection(DBS.ADMIN).asPromise();
    const connLabor = await mongoose.createConnection(DBS.LABOR).asPromise();
    const connAnalytics = await mongoose.createConnection(DBS.ANALYTICS).asPromise();
    const connInbound = await mongoose.createConnection(DBS.INBOUND).asPromise();

    console.log('✅ Connected to MongoDB instances');

    // Register Models on Connections
    const User = connAuth.model('User', userSchema);
    const Tenant = connAdmin.model('Tenant', tenantSchema);
    const Product = connInventory.model('Product', productSchema);
    const Order = connOrders.model('Order', orderSchema);
    const LaborTask = connLabor.model('Task', laborTaskSchema);
    const MetricSnapshot = connAnalytics.model('MetricSnapshot', metricSnapshotSchema);
    const Supplier = connInbound.model('Supplier', supplierSchema);
    const PurchaseOrder = connInbound.model('PurchaseOrder', purchaseOrderSchema);

    // 2. Clear Existing Data (Optional - be careful)
    console.log('🧹 Clearing old data...');
    await User.deleteMany({});
    await Tenant.deleteMany({});
    await Product.deleteMany({});
    await Order.deleteMany({});
    await LaborTask.deleteMany({});
    await MetricSnapshot.deleteMany({});
    await Supplier.deleteMany({});
    await PurchaseOrder.deleteMany({});

    // 3. Create Tenant
    console.log('🏢 Creating Tenant...');
    await Tenant.create({
        name: 'TechLogistics Inc.',
        tenantId: TENANT_ID,
        settings: {
            themeColor: '#2563eb',
            timezone: 'UTC',
            currency: 'USD'
        }
    });

    // 4. Create Users
    console.log('👥 Creating Users...');
    const hashedPassword = await bcrypt.hash('password123', 10);

    const adminUser = await User.create({
        name: 'Admin User',
        email: 'admin@wms.com',
        password: hashedPassword,
        role: 'admin',
        tenantId: TENANT_ID
    });

    const managerUser = await User.create({
        name: 'Warehouse Manager',
        email: 'manager@wms.com',
        password: hashedPassword,
        role: 'manager',
        tenantId: TENANT_ID
    });

    const pickers = [];
    for (let i = 0; i < 5; i++) {
        pickers.push(await User.create({
            name: faker.person.fullName(),
            email: `picker${i}@wms.com`,
            password: hashedPassword,
            role: 'picker',
            tenantId: TENANT_ID
        }));
    }

    // 5. Create Products & Suppliers
    console.log('📦 Creating Inventory & Suppliers...');
    const suppliers = [];
    for (let i = 0; i < 5; i++) {
        suppliers.push(await Supplier.create({
            name: faker.company.name(),
            email: faker.internet.email(),
            tenantId: TENANT_ID
        }));
    }

    const CATEGORIES = ['Electronics', 'Home', 'Apparel', 'Toys', 'Sports'];
    const products = [];

    for (let i = 0; i < 50; i++) {
        const price = parseFloat(faker.commerce.price({ min: 10, max: 500 }));
        const product = await Product.create({
            name: faker.commerce.productName(),
            sku: `SKU-${faker.string.alphanumeric(6).toUpperCase()}`,
            category: faker.helpers.arrayElement(CATEGORIES),
            price: price,
            costPrice: price * 0.6,
            quantity: {
                onHand: faker.number.int({ min: 0, max: 500 }), // Initial stock
                allocated: 0,
                available: 0 // Will calc below
            },
            location: `A-${faker.number.int({ min: 1, max: 20 })}-${faker.number.int({ min: 1, max: 5 })}`,
            tenantId: TENANT_ID,
            createdAt: new Date(START_DATE)
        });
        product.quantity.available = product.quantity.onHand;
        await product.save();
        products.push(product);
    }

    // 6. Simulate 1 Year of Activity
    console.log('📅 Simulating 1 Year of History (This may take a moment)...');

    let currentDate = new Date(START_DATE);
    const today = new Date();
    const ONE_DAY = 24 * 60 * 60 * 1000;

    let totalRevenueAccumulated = 0;
    let totalOrdersAccumulated = 0;

    while (currentDate <= today) {
        // Generate daily volume (Ramp up from 10 to 50 orders/day)
        const progress = (currentDate - START_DATE) / (today - START_DATE);
        const dailyOrderCount = Math.floor(10 + (progress * 40)) + faker.number.int({ min: -5, max: 5 });

        let dailyRevenue = 0;

        // Create Daily Orders
        for (let i = 0; i < Math.max(0, dailyOrderCount); i++) {
            const isPast = currentDate < today;
            const hoursAgo = (today - currentDate) / (1000 * 60 * 60);

            let status = 'PENDING';
            if (hoursAgo > 48) status = 'DELIVERED';
            else if (hoursAgo > 24) status = 'SHIPPED';
            else if (hoursAgo > 2) status = 'PROCESSING';

            // Pick random items
            const orderItems = faker.helpers.arrayElements(products, faker.number.int({ min: 1, max: 5 }))
                .map(p => ({
                    productId: p._id,
                    sku: p.sku,
                    name: p.name,
                    quantity: faker.number.int({ min: 1, max: 3 }),
                    price: p.price
                }));

            const orderTotal = orderItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
            dailyRevenue += orderTotal;

            const order = await Order.create({
                orderNumber: `ORD-${currentDate.getTime()}-${i}`,
                customer: {
                    name: faker.person.fullName(),
                    email: faker.internet.email(),
                    address: faker.location.streetAddress(),
                    city: faker.location.city(),
                    country: faker.location.country()
                },
                items: orderItems,
                status: status,
                totalAmount: orderTotal,
                tenantId: TENANT_ID,
                createdAt: new Date(currentDate.getTime() + Math.random() * ONE_DAY), // Random time in day
                updatedAt: new Date(currentDate.getTime() + ONE_DAY)
            });

            // Create Labor Task if needed
            if ((status === 'SHIPPED' || status === 'DELIVERED') && Math.random() > 0.1) {
                await LaborTask.create({
                    type: 'PICKING',
                    status: 'COMPLETED',
                    assignedTo: faker.helpers.arrayElement(pickers)._id,
                    relatedReference: order.orderNumber,
                    tenantId: TENANT_ID,
                    createdAt: order.createdAt,
                    completedAt: new Date(order.createdAt.getTime() + 1000 * 60 * 30) // 30 mins later
                });
            }
        }

        totalOrdersAccumulated += Math.max(0, dailyOrderCount);
        totalRevenueAccumulated += dailyRevenue;

        // Daily Snapshot (for Analytics)
        // We create a snapshot for every day to populate the charts nicely
        if (Math.random() > 0.0) { // Always create for smooth charts
            await MetricSnapshot.create({
                date: new Date(currentDate),
                type: 'daily',
                metrics: {
                    totalOrders: totalOrdersAccumulated, // Needs to be daily delta or cumulative? 
                    // Usually snapshots are point-in-time or daily aggregations. 
                    // Let's store DAILY totals for charts.
                    dailyOrders: Math.max(0, dailyOrderCount),
                    dailyRevenue: dailyRevenue,
                    totalRevenue: totalRevenueAccumulated,
                    activeWorkers: pickers.length,
                    pendingTasks: faker.number.int({ min: 0, max: 20 }),
                    lowStockItems: faker.number.int({ min: 0, max: 5 })
                },
                tenantId: TENANT_ID
            });
        }

        // Advance Day
        currentDate = new Date(currentDate.getTime() + ONE_DAY);
    }

    // 7. Update Inventory (Approximation)
    // Instead of complex decrement logic, we just randomize final quantities for realism
    for (const p of products) {
        const newQty = faker.number.int({ min: 0, max: 200 });
        await Product.updateOne({ _id: p._id }, {
            'quantity.onHand': newQty,
            'quantity.available': newQty,
            'quantity.allocated': 0
        });
    }


    console.log('✅ Seeding Complete!');
    console.log(`Summary:
    - 1 Main Tenant
    - ${pickers.length + 2} Users
    - ${products.length} Products
    - ~${totalOrdersAccumulated} Orders Generated over 1 year
  `);

    process.exit(0);
}

seed().catch(err => {
    console.error('❌ Seeding Failed:', err);
    process.exit(1);
});
