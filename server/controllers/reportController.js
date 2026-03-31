const supabase = require('../config/supabase');

const getReports = async (req, res) => {
  try {
    const { count: totalUsers } = await supabase
      .from('users')
      .select('*', { count: 'exact', head: true });

    const { count: activeSubscriptions } = await supabase
      .from('subscriptions')
      .select('*', { count: 'exact', head: true })
      .eq('status', 'active');

    const { count: totalDraws } = await supabase
      .from('draws')
      .select('*', { count: 'exact', head: true });

    const { count: totalWinners } = await supabase
      .from('winners')
      .select('*', { count: 'exact', head: true });

    const { data: charityData } = await supabase
      .from('users')
      .select('selected_charity_id, contribution_percentage, charities(name)')
      .not('selected_charity_id', 'is', null);

    const { data: recentDraws } = await supabase
      .from('draws')
      .select('*')
      .order('draw_date', { ascending: false })
      .limit(5);

    const prizePool = (activeSubscriptions || 0) * 10;
    const charityPool = prizePool * 0.3;

    const charityBreakdown = {};
    if (charityData) {
      charityData.forEach(u => {
        const name = u.charities?.name || 'Unknown';
        if (!charityBreakdown[name]) charityBreakdown[name] = 0;
        charityBreakdown[name]++;
      });
    }

    res.json({
      stats: {
        totalUsers: totalUsers || 0,
        activeSubscriptions: activeSubscriptions || 0,
        totalDraws: totalDraws || 0,
        totalWinners: totalWinners || 0,
        estimatedPrizePool: prizePool,
        charityContributions: charityPool
      },
      charityBreakdown,
      recentDraws: recentDraws || []
    });
  } catch (error) {
    console.error('Reports error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = { getReports };
