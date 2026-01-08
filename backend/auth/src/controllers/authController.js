const jwt = require('jsonwebtoken');
const User = require('../models/User');

const generateToken = (id, role, tenantId) => {
    return jwt.sign({ id, role, tenantId }, process.env.JWT_SECRET, {
        expiresIn: '30d',
    });
};

/*
 * @desc    Register a new user
 * @route   POST /api/auth/register
 * @access  Public (or Admin Protected in future)
 */
const registerUser = async (req, res) => {
    const { name, email, password, role, tenantId } = req.body;

    // Validation
    if (!name || !email || !password || !tenantId) {
        return res.status(400).json({ message: 'Please include all fields (name, email, password, tenantId)' });
    }

    // Check if user exists
    const userExists = await User.findOne({ email });
    if (userExists) {
        return res.status(400).json({ message: 'User already exists' });
    }

    // Create User
    const user = await User.create({
        name,
        email,
        password,
        role: role || 'Warehouse Associate',
        tenantId,
        permissions: [] // Logic to seed permissions based on role goes here (later)
    });

    if (user) {
        res.status(201).json({
            _id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
            tenantId: user.tenantId,
            token: generateToken(user._id, user.role, user.tenantId),
        });
    } else {
        res.status(400).json({ message: 'Invalid user data' });
    }
};

/*
 * @desc    Authenticate user & get token
 * @route   POST /api/auth/login
 * @access  Public
 */
const authUser = async (req, res) => {
    const { email, password } = req.body;

    const user = await User.findOne({ email });

    if (user && (await user.matchPassword(password))) {
        res.json({
            _id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
            tenantId: user.tenantId,
            token: generateToken(user._id, user.role, user.tenantId),
        });
    } else {
        res.status(401).json({ message: 'Invalid credentials' });
    }
};

/*
 * @desc    Get user profile
 * @route   GET /api/auth/profile
 * @access  Private (Needs middleware)
 */
const getUserProfile = async (req, res) => {
    // req.user will be set by auth middleware
    const user = await User.findById(req.user.id);
    if (user) {
        res.json({
            _id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
            tenantId: user.tenantId,
            permissions: user.permissions
        });
    } else {
        res.status(404).json({ message: 'User not found' });
    }
};

module.exports = {
    registerUser,
    authUser,
    getUserProfile,
};
