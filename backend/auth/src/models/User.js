const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
    },
    email: {
        type: String,
        required: true,
        unique: true,
    },
    password: {
        type: String,
        required: true,
    },
    role: {
        type: String,
        enum: [
            'Super Admin',
            'Tenant Admin',
            'Warehouse Manager',
            'Operations Manager',
            'Inventory Manager',
            'Receiving Supervisor',
            'Warehouse Associate',
            'Mobile Worker',
            'Carrier'
            // Add other roles from RBAC matrix as needed
        ],
        default: 'Warehouse Associate'
    },
    tenantId: {
        type: String,
        required: true,
        index: true
    },
    permissions: [{
        type: String // Granular permissions "inventory:read", etc.
    }]
}, {
    timestamps: true
});

// Password Hash Middleware
userSchema.pre('save', async function (next) {
    if (!this.isModified('password')) {
        next();
    }
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
});

// Compare Password
userSchema.methods.matchPassword = async function (enteredPassword) {
    return await bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model('User', userSchema);
