import { mockSwiggyAdapter } from './mockSwiggyAdapter.js';
import { swiggyMcpClient } from './swiggyMcpClient.js';

/**
 * Unified Food Discovery Service.
 * Clearly separates live Swiggy Food MCP data (when authorized & enabled)
 * from the Demo Data Adapter. Never fabricates live availability or discounts.
 */
export const foodService = {
  async discoverMeals(filters = {}) {
    const mcpStatus = swiggyMcpClient.getStatus();

    // Currently, unless OAuth + MCP tools are connected and mapped, we serve the Demo Adapter
    // with explicit provenance flags so the UI never misleads users.
    const items = mockSwiggyAdapter.searchMenuItems(filters);
    const nearbyHotels = mockSwiggyAdapter.getRestaurants(filters.college || '').map((hotel) => {
      const matchingItems = items.filter((i) => i.restaurantId === hotel.restaurantId);
      return {
        ...hotel,
        matchingItemsCount: matchingItems.length,
        lowestTotalPayable: matchingItems.length > 0 ? matchingItems[0].totalPayable : null,
      };
    });

    return {
      items,
      nearbyHotels,
      meta: {
        dataSource: mcpStatus.mode,
        isLiveSwiggy: false,
        college: filters.college || '',
        disclaimer:
          mcpStatus.mode === 'swiggy-mcp'
            ? 'Connected to Swiggy MCP session.'
            : 'Demo catalog data: nearby hotels, menu prices, fees, and availability are sample estimates until Swiggy Food MCP OAuth is connected.',
        totalCount: items.length,
      },
    };
  },

  getRestaurants(college = '') {
    return {
      restaurants: mockSwiggyAdapter.getRestaurants(college),
      dataSource: swiggyMcpClient.getStatus().mode,
      isLiveSwiggy: false,
    };
  },

  getItemById(itemId) {
    return mockSwiggyAdapter.getItemById(itemId);
  },
};
