const supabase = require('../config/supabase');

const generateNumbers = () => {
  const numbers = new Set();
  while (numbers.size < 5) {
    numbers.add(Math.floor(Math.random() * 45) + 1);
  }
  return Array.from(numbers).sort((a, b) => a - b);
};

const countMatches = (userScores, drawNumbers) => {
  const scoreSet = new Set(userScores.map(s => s.score));
  return drawNumbers.filter(n => scoreSet.has(n)).length;
};

const runDraw = async (req, res) => {
  try {
    const numbers = generateNumbers();
    const draw_date = new Date().toISOString();

    const { data: draw, error: drawError } = await supabase
      .from('draws')
      .insert([{ numbers, draw_date }])
      .select('*')
      .single();

    if (drawError) {
      console.error('Draw error:', drawError);
      return res.status(500).json({ message: 'Error creating draw' });
    }

    // Get all active subscribers with their scores
    const { data: activeSubscriptions } = await supabase
      .from('subscriptions')
      .select('user_id')
      .eq('status', 'active');

    if (!activeSubscriptions || activeSubscriptions.length === 0) {
      return res.json({ message: 'Draw created, no active subscribers', draw, winners: [] });
    }

    const userIds = activeSubscriptions.map(s => s.user_id);
    const winners = [];

    for (const userId of userIds) {
      const { data: scores } = await supabase
        .from('scores')
        .select('score')
        .eq('user_id', userId);

      if (!scores || scores.length === 0) continue;

      const matchCount = countMatches(scores, numbers);

      if (matchCount >= 3) {
        const { data: winner, error: winnerError } = await supabase
          .from('winners')
          .insert([{
            user_id: userId,
            draw_id: draw.id,
            match_count: matchCount,
            payment_status: 'pending'
          }])
          .select('*, users(name, email)')
          .single();

        if (!winnerError) winners.push(winner);
      }
    }

    res.status(201).json({
      message: 'Draw completed successfully',
      draw,
      numbers,
      winners
    });
  } catch (error) {
    console.error('Draw error:', error);
    res.status(500).json({ message: 'Server error during draw' });
  }
};

const getDrawResults = async (req, res) => {
  try {
    const { data: draws, error } = await supabase
      .from('draws')
      .select('*')
      .order('draw_date', { ascending: false });

    if (error) return res.status(500).json({ message: 'Error fetching draws' });

    const drawsWithWinners = await Promise.all(draws.map(async (draw) => {
      const { data: winners } = await supabase
        .from('winners')
        .select('*, users(name, email)')
        .eq('draw_id', draw.id);
      return { ...draw, winners: winners || [] };
    }));

    res.json({ draws: drawsWithWinners });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = { runDraw, getDrawResults };
