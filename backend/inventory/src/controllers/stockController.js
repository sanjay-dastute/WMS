const Inventory = require('../models/Inventory');

// @desc Get stock levels (optionally filtered by SKU or Warehouse)
// @route GET /api/inventory/stock
const getStock = async (req, res) => {
    const { warehouseId, sku } = req.query;
    const filter = { tenantId: req.headers['x-tenant-id'] };

    if (warehouseId) filter.warehouseId = warehouseId;
    // Note: To filter by SKU string, we'd need to look up the Product ID first
    // For now, this assumes the client passes productId or we enhance this later.

    try {
        const stock = await Inventory.find(filter)
            .populate('productId', 'sku name')
            .populate('locationId', 'code zone');
        res.json(stock);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = { getStock };
