const Order = require("../../models/Order");
const Table = require("../../models/Table");
const MenuItem = require("../../models/MenuItem");
const asyncHandler = require("../../middlewares/asyncHandler");

/**
 * @desc    Get Owner Dashboard Overview Data
 * @route   GET /api/dashboard/stats
 * @access  Private (Owner/Staff)
 */
const getDashboardStats = asyncHandler(async (req, res) => {
  const userId = req.user._id;

  // 1. Define Time Ranges (Today)
  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);

  const todayEnd = new Date();
  todayEnd.setHours(23, 59, 59, 999);

  // 2. Fetch Metrics in Parallel
  const [
    totalOrdersToday,
    revenueData,
    activeTablesCount,
    pendingOrdersCount,
    recentOrders,
    totalMenuItems
  ] = await Promise.all([
    // Total orders placed today
    Order.countDocuments({ userId, createdAt: { $gte: todayStart, $lte: todayEnd } }),

    // Revenue stats for today
    Order.aggregate([
      { $match: { userId, createdAt: { $gte: todayStart, $lte: todayEnd }, status: "COMPLETED" } },
      { $group: { _id: null, totalRevenue: { $sum: "$totalAmount" } } }
    ]),

    // Active (Occupied) tables
    Table.countDocuments({ userId, status: "OCCUPIED" }),

    // Pending/Preparing orders
    Order.countDocuments({ userId, status: { $in: ["PLACED", "PREPARING"] } }),

    // Recent 5 orders for the dashboard list
    Order.find({ userId }).sort({ createdAt: -1 }).limit(5),

    // Total menu items count
    MenuItem.countDocuments({ userId })
  ]);

  // 3. Prepare response data
  const dashboardData = {
    overview: {
      todayOrders: totalOrdersToday,
      todayRevenue: revenueData.length > 0 ? revenueData[0].totalRevenue : 0,
      activeTables: activeTablesCount,
      pendingOrders: pendingOrdersCount
    },
    inventory: {
      totalItems: totalMenuItems
    },
    recentOrders: recentOrders
  };

  res.status(200).json({
    success: true,
    data: dashboardData
  });
});

module.exports = { getDashboardStats };