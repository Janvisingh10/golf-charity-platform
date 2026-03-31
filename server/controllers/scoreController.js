const supabase = require('../config/supabase');

const getScores = async (req, res) => {
  try {
    const userId = req.query.userId || req.user.id;

    const { data: scores, error } = await supabase
      .from('scores')
      .select('*')
      .eq('user_id', userId)
      .order('date', { ascending: false });

    if (error) return res.status(500).json({ message: 'Error fetching scores' });

    res.json({ scores });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

const addScore = async (req, res) => {
  try {
    const { score, date } = req.body;

    if (!score || !date) {
      return res.status(400).json({ message: 'Score and date are required' });
    }

    const scoreNum = parseInt(score);
    if (isNaN(scoreNum) || scoreNum < 1 || scoreNum > 45) {
      return res.status(400).json({ message: 'Score must be between 1 and 45' });
    }

    // Count existing scores
    const { data: existingScores, error: countError } = await supabase
      .from('scores')
      .select('id, date')
      .eq('user_id', req.user.id)
      .order('date', { ascending: true });

    if (countError) return res.status(500).json({ message: 'Error checking scores' });

    // If already 5 scores, delete the oldest
    if (existingScores && existingScores.length >= 5) {
      const oldest = existingScores[0];
      await supabase.from('scores').delete().eq('id', oldest.id);
    }

    const { data: newScore, error } = await supabase
      .from('scores')
      .insert([{
        user_id: req.user.id,
        score: scoreNum,
        date
      }])
      .select('*')
      .single();

    if (error) {
      console.error('Score insert error:', error);
      return res.status(500).json({ message: 'Error adding score' });
    }

    res.status(201).json({ message: 'Score added successfully', score: newScore });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

const deleteScore = async (req, res) => {
  try {
    const { data: score } = await supabase
      .from('scores')
      .select('*')
      .eq('id', req.params.id)
      .single();

    if (!score) return res.status(404).json({ message: 'Score not found' });

    if (score.user_id !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized' });
    }

    await supabase.from('scores').delete().eq('id', req.params.id);
    res.json({ message: 'Score deleted' });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = { getScores, addScore, deleteScore };
