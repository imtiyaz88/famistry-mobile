export const homeService = {
  async getDashboardStats() {
    // This would call your backend endpoint if needed
    // For now, return mock data
    return {
      totalPersons: 65,
      totalFamilies: 1,
      recentlyAdded: 5,
    };
  },
};
